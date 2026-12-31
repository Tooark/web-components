import type { Attributes, EditorOptions, Extensions, JSONContent, Mark } from "@tiptap/core";
import { Editor, Extension, InputRule, isiOS, isMacOS, mergeAttributes, Node } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extension-placeholder";
import { TextAlign } from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { Fragment, Slice } from "@tiptap/pm/model";
import { AllSelection, NodeSelection, Plugin, PluginKey, TextSelection, type Transaction } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
// Pelo nome, e não pelo export padrão: no build CommonJS o padrão vira o módulo inteiro, sem `extend` nem `configure`.
import { StarterKit } from "@tiptap/starter-kit";
import { type ArkThemeSelected, resolveColorScheme } from "@tooark/tokens";
import { isSafeLanguage, isSafeUrl, looksLikeHostname, sanitizeNodes } from "../security";
import { WYSIWYG_STYLE_ID } from "../styles";
import type {
  ArkWysiwygEditorOptions,
  ArkWysiwygTheme,
  ArkWysiwygUploadError,
  ArkWysiwygUploadKind,
  ArkWysiwygViewerOptions
} from "../types";

/** Documento vazio do ProseMirror (um parágrafo). */
export const EMPTY_DOC: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

/** Tamanho máximo de arquivo aceito por padrão (10 MiB). */
export const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;

/** Níveis de título disponíveis no editor. */
export const HEADING_LEVELS = [1, 2, 3, 4] as const;

export type ArkWysiwygInstance = {
  /** Instância nativa do Tiptap (uso avançado: comandos, eventos, etc.). */
  readonly editor: Editor;
  /** Conteúdo atual como JSON do Tiptap. */
  getJSON(): JSONContent;
  /** Substitui o conteúdo (sanitizado) sem disparar `onChange`. `null` limpa para um documento vazio. */
  setContent(content: JSONContent | null): void;
  /** Indica se uma mark/node está ativo na seleção (ex.: "bold", "heading"). */
  isActive(name: string, attrs?: Record<string, unknown>): boolean;
  /** Habilita/desabilita a edição, sem disparar `onChange`. */
  setEditable(editable: boolean): void;
  /** Troca nome acessível, placeholder, gancho de upload e limite de tamanho com o editor no lugar. */
  setOptions(options: Pick<ArkWysiwygEditorOptions, "label" | "placeholder" | "uploadFile" | "maxFileSize">): void;
  /** Troca o tema (aplica data-attribute no elemento host). */
  setTheme(theme: ArkWysiwygTheme): void;
  /** Tema efetivamente aplicado (após resolver "auto"). */
  resolvedTheme(): ArkThemeSelected;
  /** Envia um arquivo pelo gancho de upload e insere a imagem/vídeo na posição dada (padrão: seleção). */
  insertFile(file: File, position?: number): Promise<boolean>;
  /** Uploads em andamento. */
  uploading(): number;
  /** Aplica um link à seleção (ou insere a URL como texto linkado); `false` se a URL é recusada. */
  setLink(href: string): boolean;
  /** Remove o link da seleção. */
  unsetLink(): void;
  /** Libera a instância do Tiptap. */
  destroy(): void;
};

/** Resolve "auto" para "light"/"dark" pelo color-scheme computado de `element`, ou pela preferência do sistema. */
export function resolveWysiwygTheme(theme: ArkWysiwygTheme | undefined, element?: Element | null): ArkThemeSelected {
  if (theme === "dark") return "dark";
  if (theme === "light") return "light";
  return resolveColorScheme(element);
}

function applyTheme(element: HTMLElement, theme: ArkThemeSelected): void {
  element.setAttribute("data-ark-theme", theme);
}

// --- Imagem e vídeo ---

/** Regra de leitura de uma mídia do HTML colado: só vira nó quando `accepts` deixa e com `src` permitido. */
function mediaRule(tag: string, accepts: () => boolean) {
  return {
    tag,
    getAttrs: (element: HTMLElement): null | false =>
      accepts() && isSafeUrl(element.getAttribute("src")) ? null : false
  };
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    video: {
      /** Insere um vídeo externo (`<video controls>`). */
      setVideo: (attrs: { src: string; poster?: string | null; title?: string | null }) => ReturnType;
    };
  }
}

/** Vídeo externo como bloco atômico: `src` (e `poster`) apontam para fora, nunca para base64. */
export const Video = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null },
      // HTML colado: um poster fora da lista de permissão cai, o vídeo fica.
      poster: {
        default: null,
        parseHTML: (element) => {
          const poster = element.getAttribute("poster");
          return isSafeUrl(poster) ? poster : null;
        }
      },
      title: { default: null }
    };
  },

  parseHTML() {
    // HTML colado: nada de data:/blob:, que a sanitização do JSON também barra.
    return [mediaRule("video[src]", () => true)];
  },

  renderHTML({ HTMLAttributes }) {
    return ["video", mergeAttributes({ controls: "true", preload: "metadata" }, HTMLAttributes)];
  },

  addCommands() {
    return {
      setVideo:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs })
    };
  }
});

// --- Extensões compartilhadas ---

/**
 * StarterKit com um link que só guarda o endereço e o título. `target`, `rel` e `class` são sempre os do pacote, nunca
 * os do documento: o HTML colado não os traz, e um valor gravado antes não chega à tela.
 */
const SafeStarterKit = StarterKit.extend({
  addExtensions() {
    return (this.parent?.() ?? []).map((extension) =>
      extension.name === "link"
        ? (extension as Mark).extend({
            addAttributes() {
              const attributes: Attributes = this.parent?.() ?? {};
              const fixed = (name: string) => ({ ...attributes[name], rendered: false, parseHTML: () => null });
              return { ...attributes, target: fixed("target"), rel: fixed("rel"), class: fixed("class") };
            }
          })
        : extension
    );
  }
});

/** Opções de `createWysiwygExtensions`. */
export type ArkWysiwygExtensionsOptions = {
  /** Se o editor é editável. As extensões são as mesmas nos dois casos. */
  editable: boolean;
  /** Texto do documento vazio. Padrão: nenhum. */
  placeholder?: string;
  /**
   * Se uma imagem digitada (`![alt](url)`) e a mídia do HTML colado viram nós. Uma função é lida a cada vez. O JSON de
   * `setContent` não passa por aqui. Padrão: `true`.
   */
  media?: boolean | (() => boolean);
};

/**
 * Extensões do editor e do viewer (o mesmo schema nos dois, senão o conteúdo salvo não renderiza): StarterKit
 * (títulos 1-4, sublinhado e link com URL validada), cor de texto, marca-texto, alinhamento, imagem sem base64
 * e vídeo externo. Clicar num link põe o cursor nele no editor e abre uma nova aba no viewer.
 */
export function createWysiwygExtensions(options: ArkWysiwygExtensionsOptions): Extensions {
  const { media = true } = options;
  const acceptsMedia = typeof media === "function" ? media : () => media;

  const extensions: Extensions = [
    SafeStarterKit.configure({
      heading: { levels: [...HEADING_LEVELS] },
      link: {
        // No modo de leitura quem abre o link é o navegador. O Tiptap abriria com `window.open`, que dá à outra página
        // o controle desta aba, e lê a opção uma vez só: um editor liberado depois abriria o link em vez de editá-lo.
        openOnClick: false,
        // Um site digitado sem esquema ganha https, como no formulário de link.
        defaultProtocol: "https",
        autolink: true,
        linkOnPaste: true,
        // A lista de permissão do pacote vale para o que o usuário digita, cola ou autolinka; um host sem
        // esquema ("exemplo.com") passa aqui porque o autolink grava o href já com https.
        isAllowedUri: (url) => isSafeUrl(url) || looksLikeHostname(url),
        HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow" }
      }
    }),
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right", "justify"] }),
    Image.extend({
      // O padrão do Tiptap só barra data:, não blob:.
      parseHTML: () => [mediaRule("img[src]", acceptsMedia)],
      addInputRules() {
        return (this.parent?.() ?? []).map(
          (rule) =>
            new InputRule({
              find: rule.find,
              undoable: rule.undoable,
              handler: (props) => (acceptsMedia() && isSafeUrl(props.match[3]) ? rule.handler(props) : null)
            })
        );
      }
    }).configure({ allowBase64: false, inline: false }),
    Video.extend({ parseHTML: () => [mediaRule("video[src]", acceptsMedia)] })
  ];
  if (options.placeholder) {
    extensions.push(Placeholder.configure({ placeholder: options.placeholder }));
  }
  return extensions;
}

// --- Extensões só do editor ---

/** Placeholder do Tiptap com o texto lido na hora: trocá-lo não recria o editor, e sem texto nada é marcado. */
function livePlaceholder(text: () => string | undefined): Extension {
  return Placeholder.extend({
    addProseMirrorPlugins() {
      return (this.parent?.() ?? []).map((plugin) => {
        const { decorations } = plugin.props;
        plugin.props.decorations = (state) => (text() ? decorations?.call(plugin, state) : null);
        return plugin;
      });
    }
  }).configure({ placeholder: () => text() ?? "" });
}

/**
 * Leva o cursor da mídia selecionada para o parágrafo seguinte, criado se não houver. Inserir ou colar deixa a mídia
 * selecionada, e a próxima letra a apagaria. `false` se a seleção não é uma imagem nem um vídeo.
 */
function leaveMedia(tr: Transaction): boolean {
  if (!(tr.selection instanceof NodeSelection)) return false;
  const { node, to } = tr.selection;
  if (node.type.name !== "image" && node.type.name !== "video") return false;
  if (!tr.doc.resolve(to).nodeAfter?.isTextblock) tr.insert(to, node.type.schema.nodes.paragraph.create());
  tr.setSelection(TextSelection.create(tr.doc, to + 1));
  return true;
}

/** HTML colado que termina em mídia: quem escolhe a seleção é o ProseMirror, que deixa a mídia selecionada. */
const PastedMediaCursor = Extension.create({
  name: "arkPastedMediaCursor",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("arkPastedMediaCursor"),
        appendTransaction: (transactions, _before, state) => {
          if (!transactions.some((transaction) => transaction.getMeta("paste"))) return null;
          const { tr } = state;
          return leaveMedia(tr) ? tr : null;
        }
      })
    ];
  }
});

/** Seleção da tela, também com o editor dentro de um shadow DOM: o ProseMirror garante o método na raiz dele. */
function screenSelection(view: EditorView): Selection | null {
  return (view.root as Document).getSelection();
}

/** Se a tecla é a de selecionar tudo: Cmd+A nos aparelhos da Apple, onde Ctrl+A é outra coisa, e Ctrl+A nos demais. */
function isSelectAll(event: KeyboardEvent): boolean {
  if (event.key.toLowerCase() !== "a" || event.shiftKey || event.altKey) return false;
  return isMacOS() || isiOS() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
}

/**
 * Conteúdo só de leitura. Nesse modo o ProseMirror não ouve o teclado, e a seleção que ele guarda para a cópia só
 * acompanha a da tela enquanto as duas pontas estão no texto. `field` é o editor com `editable="false"`, que continua
 * um campo; sem ele, é o viewer, um trecho da página. No modo editável nada disto age.
 */
function readOnlyContent(field: boolean): Extension {
  return Extension.create({
    name: "arkReadOnlyContent",
    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: new PluginKey("arkReadOnlyContent"),
          props: {
            // O modo muda com o editor no lugar: os atributos são lidos a cada vez. Só o editor recebe o Tab.
            attributes: (): Record<string, string> =>
              field && !this.editor.isEditable ? { "aria-readonly": "true", tabindex: "0" } : {},
            handleDOMEvents: {
              // `true` deixa a cópia com o navegador, que leva o que está na tela.
              copy: (view) => {
                const selection = screenSelection(view);
                const inside = (node: globalThis.Node | null | undefined): boolean => view.dom.contains(node ?? null);
                return !view.editable && !(inside(selection?.anchorNode) && inside(selection?.focusNode));
              },
              // Sem edição o navegador selecionaria a página inteira, e a cópia levaria o que está fora do campo.
              keydown: (view, event) => {
                if (!field || view.editable || !isSelectAll(event)) return false;
                event.preventDefault();
                // Primeiro a da tela: com ela fora do texto, o ProseMirror não mexe nela. A do ProseMirror vai por
                // cima, porque a lida da tela para na primeira e na última letra e deixaria a mídia das pontas de fora.
                screenSelection(view)?.selectAllChildren(view.dom);
                view.dispatch(view.state.tr.setSelection(new AllSelection(view.state.doc)));
                return true;
              }
            }
          }
        })
      ];
    }
  });
}

// --- Instância ---

type InternalOptions = {
  /** Um campo de edição, mesmo quando só de leitura (o editor), e não um trecho da página (o viewer). */
  field: boolean;
  content?: JSONContent | null;
  theme?: ArkWysiwygTheme;
  placeholder?: string;
  label?: string;
  editable: boolean;
  uploadFile?: ArkWysiwygEditorOptions["uploadFile"];
  maxFileSize?: number;
  onChange?: (content: JSONContent) => void;
  onUploadError?: (error: ArkWysiwygUploadError) => void;
  onUploadingChange?: (count: number) => void;
};

function kindOf(file: File): ArkWysiwygUploadKind | null {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  return null;
}

function filesOf(list: FileList | null | undefined): File[] {
  return Array.from(list ?? []);
}

/**
 * Quantos níveis o trecho pode ter abertos na ponta `side`. O `Slice.maxOpen` para numa linha divisória, numa quebra ou
 * numa imagem, que não têm filhos, mas um HTML preparado as traz com o texto dentro: fechadas, elas entravam assim no
 * documento, fora do esquema. Abertas, o ProseMirror tira o texto de dentro delas.
 */
function openLevels(content: Fragment, side: "firstChild" | "lastChild"): number {
  let levels = 0;
  for (let node = content[side]; node && (!node.isLeaf || node.childCount > 0); node = node[side]) levels++;
  return levels;
}

/**
 * O que é colado, ou arrastado de fora, passa pela mesma tabela do JSON. O ProseMirror remonta blocos por um atributo do
 * HTML (`data-pm-slice`), sem as regras de leitura, e por ali entraria qualquer valor, ou uma imagem num editor que não
 * aceita mídia (`media`).
 */
function sanitizePasted(slice: Slice, view: EditorView, media: boolean): Slice {
  // O próprio trecho que se move dentro do editor não perde nada. Só ele: `dragging` fica preso quando o nó arrastado some
  // no meio do gesto, e a colagem seguinte passaria sem conferência.
  if (slice === view.dragging?.slice) return slice;
  try {
    const { schema, selection } = view.state;
    const nodes: JSONContent[] = slice.content.toJSON() ?? [];
    const refused = media ? [] : ["image", "video"];
    const content = Fragment.fromJSON(
      schema,
      sanitizeNodes(nodes, schema, Math.max(1, selection.$from.depth), refused)
    );
    if (content.eq(slice.content)) return slice;
    return new Slice(
      content,
      Math.min(slice.openStart, openLevels(content, "firstChild")),
      Math.min(slice.openEnd, openLevels(content, "lastChild"))
    );
  } catch (error) {
    // Aninhamento que estoura a pilha antes de ser cortado: não entra nada, em vez de travar o editor.
    console.warn("[ark-wysiwyg-editor] pasted content refused:", error);
    return Slice.empty;
  }
}

/** Se a linguagem que o VS Code copia ao lado do texto (`{"mode":"typescript"}`) está fora da regra do documento. */
function hasUnsafeLanguage(vscode: string): boolean {
  try {
    const mode = (JSON.parse(vscode) as { mode?: unknown } | null)?.mode;
    return Boolean(mode) && !isSafeLanguage(mode);
  } catch {
    return true;
  }
}

function createInstance(element: HTMLElement, options: InternalOptions): ArkWysiwygInstance {
  let resolved = resolveWysiwygTheme(options.theme, element);
  let applying = false;
  let uploading = 0;

  const fail = (reason: ArkWysiwygUploadError["reason"], file: File, error?: unknown): false => {
    options.onUploadError?.({ reason, file, error });
    return false;
  };

  // Arquivos colados ou arrastados só entram pelo gancho; sem ele são consumidos (nada de base64 no JSON). Os que
  // não são imagem nem vídeo são recusados com o motivo (insertFile emite unsupported-type), em vez de sumir.
  const handleFiles = (files: File[], position?: number): boolean => {
    if (files.length === 0) return false;
    void insertFiles(files, position);
    return true;
  };

  const editorProps = (): EditorOptions["editorProps"] => ({
    handleDOMEvents: {
      // O ProseMirror cancela todo Esc dado no texto, também o que ninguém usou, e um Esc cancelado não fecha a paleta de
      // cor aberta pelo mouse nem o diálogo em volta. Aqui ele só é cancelado quando uma extensão o usa. Continuam com o
      // ProseMirror, que os ignora, o da leitura e o que encerra uma composição (IME; no Safari, só com o keyCode 229).
      keydown: (view, event) => {
        if (event.key !== "Escape" || !view.editable || event.isComposing || event.keyCode === 229) return false;
        if (view.someProp("handleKeyDown", (handle) => handle(view, event))) event.preventDefault();
        return true;
      }
    },
    // O Tiptap já põe role="textbox" no conteúdo editável, que sem o `aria-multiline` é um campo de uma linha só. O nome
    // acessível vai junto, quando o app dá um. O viewer troca os dois (createWysiwygViewer).
    attributes: { "aria-multiline": "true", ...(options.label ? { "aria-label": options.label } : {}) },
    handlePaste: (view, { clipboardData: data }) => {
      // O Tiptap monta o bloco de código com a linguagem do VS Code sem passar por `transformPasted`, e qualquer página
      // consegue copiar nesse formato. Fora da regra, entra só o texto.
      const vscode = data?.getData("vscode-editor-data");
      if (vscode && hasUnsafeLanguage(vscode)) return view.pasteText(data?.getData("text/plain") ?? "");
      const files = filesOf(data?.files);
      // Planilhas e editores copiam o texto junto de arquivos que não são mídia: aí o texto vence e cola normal.
      const hasText = Array.from(data?.types ?? []).some((type) => type.startsWith("text/"));
      if (hasText && !files.some((file) => kindOf(file))) return false;
      return handleFiles(files);
    },
    handleDrop: (view, event, _slice, moved) => {
      if (moved) return false;
      const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
      return handleFiles(filesOf(event.dataTransfer?.files), at?.pos);
    },
    transformPasted: (slice, view) => sanitizePasted(slice, view, Boolean(options.uploadFile))
  });

  const editor = new Editor({
    element,
    editable: options.editable,
    extensions: [
      ...createWysiwygExtensions({
        editable: options.editable,
        // Sem o gancho, a imagem digitada ou colada seria um endereço de fora que o app não controla.
        media: () => Boolean(options.uploadFile)
      }),
      livePlaceholder(() => options.placeholder),
      PastedMediaCursor,
      readOnlyContent(options.field)
    ],
    content: EMPTY_DOC,
    editorProps: editorProps(),
    // A folha do pacote já traz a base do ProseMirror. Quem usa o engine sem ela continua com o `<style>` do Tiptap.
    injectCSS: !document.getElementById(WYSIWYG_STYLE_ID)
  });

  // Fora do histórico: Ctrl+Z depois de o app trocar o conteúdo não pode voltar ao documento anterior.
  const replaceDocument = (doc: JSONContent): void => {
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(doc, { emitUpdate: false })
      // Um conteúdo que termina em mídia a deixaria selecionada para quem entra no texto com Tab.
      .command(({ tr }) => {
        leaveMedia(tr);
        return true;
      })
      .run();
  };

  const setContent = (content: JSONContent | null): void => {
    applying = true;
    try {
      replaceDocument(sanitizeNodes([content], editor.schema, 0)[0] ?? EMPTY_DOC);
    } catch (error) {
      // Sem isto o elemento ficaria preso no erro, e ignoraria também o documento seguinte.
      console.warn("[ark-wysiwyg] content refused, showing an empty document instead:", error);
      replaceDocument(EMPTY_DOC);
    } finally {
      applying = false;
    }
  };
  if (options.content) setContent(options.content);

  if (options.onChange) {
    editor.on("update", () => {
      if (!applying) options.onChange?.(editor.getJSON());
    });
  }

  const setUploading = (next: number): void => {
    uploading = next;
    options.onUploadingChange?.(next);
  };

  // Envia um arquivo e entrega o nó pronto a `place`; `false` se foi recusado ou se o envio falhou.
  const send = async (file: File, place: (node: JSONContent) => void): Promise<boolean> => {
    const kind = kindOf(file);
    if (!kind) return fail("unsupported-type", file);
    if (!options.uploadFile) return fail("no-uploader", file);
    if (file.size > (options.maxFileSize ?? DEFAULT_MAX_FILE_SIZE)) return fail("too-large", file);

    setUploading(uploading + 1);
    try {
      const result = await options.uploadFile(file, kind);
      if (!result || !isSafeUrl(result.src)) return fail("invalid-src", file);
      // O editor saiu da página durante o envio: a mídia não tem onde entrar, e o app precisa saber.
      if (editor.isDestroyed) return fail("failed", file, new Error("The editor was removed during the upload."));
      const attrs =
        kind === "image"
          ? { src: result.src, alt: result.alt ?? file.name, title: result.title ?? null }
          : { src: result.src, poster: isSafeUrl(result.poster) ? result.poster : null, title: result.title ?? null };
      place({ type: kind, attrs });
      return true;
    } catch (error) {
      return fail("failed", file, error);
    } finally {
      setUploading(uploading - 1);
    }
  };

  // Insere a mídia e devolve onde ela termina. O foco e o cursor só acompanham quem continua no ponto da inserção:
  // quem seguiu escrevendo, ali ou em outro campo, fica onde está.
  const insertMedia = (at: number, node: JSONContent, focused: Element | null): number => {
    const active = editor.view.root.activeElement;
    const { activeElement, body } = element.ownerDocument;
    const waiting =
      editor.state.selection.to === at && (active === focused || element.contains(active) || activeElement === body);
    let end = at;
    const chain = editor.chain();
    if (waiting) chain.focus();
    chain
      .insertContentAt(at, node, { updateSelection: waiting })
      .command(({ tr }) => {
        const { maps } = tr.mapping;
        maps[maps.length - 1]?.forEach((_oldStart, _oldEnd, newStart, newEnd) => {
          end = newEnd;
          // Fora deste trecho, uma mídia selecionada é escolha da pessoa, e não da inserção.
          if (tr.selection.from >= newStart && tr.selection.to <= newEnd) leaveMedia(tr);
        });
        return true;
      })
      .run();
    return end;
  };

  // Os envios correm juntos e cada mídia entra quando fica pronta, sempre na ordem da lista.
  const insertFiles = async (files: File[], position?: number): Promise<boolean> => {
    const focused = editor.view.root.activeElement;
    const points = files.map(() => position ?? editor.state.selection.to);
    // O ponto da inserção acompanha o que se escreve durante o envio. A troca de `content` pelo app fica de fora:
    // ela substitui o documento inteiro e levaria o ponto para o começo.
    const follow = ({ transaction }: { transaction: Transaction }): void => {
      if (applying) return;
      points.forEach((point, index) => {
        points[index] = transaction.mapping.map(point, -1);
      });
    };
    editor.on("transaction", follow);
    try {
      const sent = await Promise.all(
        files.map((file, index) =>
          send(file, (node) => {
            const end = insertMedia(Math.min(points[index], editor.state.doc.content.size), node, focused);
            // As seguintes da lista entram depois desta; as anteriores que ainda sobem continuam antes dela.
            for (let next = index + 1; next < points.length; next++) points[next] = Math.max(points[next], end);
          })
        )
      );
      return sent.every(Boolean);
    } finally {
      editor.off("transaction", follow);
    }
  };

  applyTheme(element, resolved);

  return {
    editor,
    getJSON: () => editor.getJSON(),
    setContent,
    isActive: (name, attrs) => editor.isActive(name, attrs),
    // Sem o segundo argumento o Tiptap avisa uma atualização, que sairia como uma edição da pessoa.
    setEditable: (editable) => editor.setEditable(editable, false),
    setOptions: (next) => {
      Object.assign(options, next);
      // O gancho e o limite são lidos a cada envio; o nome e o placeholder precisam redesenhar a view.
      if ("label" in next || "placeholder" in next) editor.setOptions({ editorProps: editorProps() });
    },
    setTheme: (theme) => {
      resolved = resolveWysiwygTheme(theme, element);
      applyTheme(element, resolved);
    },
    resolvedTheme: () => resolved,
    insertFile: (file, position) => insertFiles([file], position),
    uploading: () => uploading,
    setLink: (raw) => {
      const trimmed = raw.trim();
      const href = looksLikeHostname(trimmed) && !/^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? `https://${trimmed}` : trimmed;
      if (!isSafeUrl(href)) return false;
      const chain = editor.chain().focus().extendMarkRange("link");
      if (editor.state.selection.empty && !editor.isActive("link")) {
        chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
      } else {
        chain.setLink({ href }).run();
      }
      return true;
    },
    unsetLink: () => {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    },
    destroy: () => editor.destroy()
  };
}

/** Cria um editor WYSIWYG (editável) dentro de `element`. */
export function createWysiwygEditor(element: HTMLElement, options: ArkWysiwygEditorOptions = {}): ArkWysiwygInstance {
  return createInstance(element, {
    field: true,
    content: options.content,
    theme: options.theme,
    placeholder: options.placeholder,
    label: options.label,
    editable: options.editable ?? true,
    uploadFile: options.uploadFile,
    maxFileSize: options.maxFileSize,
    onChange: options.onChange,
    onUploadError: options.onUploadError,
    onUploadingChange: options.onUploadingChange
  });
}

/** Cria um viewer (somente leitura) que renderiza o mesmo JSON do editor. */
export function createWysiwygViewer(element: HTMLElement, options: ArkWysiwygViewerOptions = {}): ArkWysiwygInstance {
  const instance = createInstance(element, {
    field: false,
    content: options.content,
    theme: options.theme,
    editable: false
  });
  // O Tiptap trata todo conteúdo como um campo de edição (`role="textbox"`, `translate="no"`). Este é só para ler: o
  // leitor de tela recebe o texto como o de uma página, e a tradução do navegador o alcança.
  instance.editor.setOptions({
    editorProps: { ...instance.editor.options.editorProps, attributes: { role: "presentation", translate: "yes" } }
  });
  return instance;
}
