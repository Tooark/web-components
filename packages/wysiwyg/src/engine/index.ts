import type { Attributes, Extensions, JSONContent, Mark } from "@tiptap/core";
import { Editor, InputRule, mergeAttributes, Node } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extension-placeholder";
import { TextAlign } from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { Fragment, Slice } from "@tiptap/pm/model";
import type { EditorView } from "@tiptap/pm/view";
// Pelo nome, e não pelo export padrão: no build CommonJS o padrão vira o módulo inteiro, sem `extend` nem `configure`.
import { StarterKit } from "@tiptap/starter-kit";
import { type ArkThemeSelected, resolveColorScheme } from "@tooark/tokens";
import { isSafeLanguage, isSafeUrl, looksLikeHostname, sanitizeNodes } from "../security";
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
  /** Habilita/desabilita a edição. */
  setEditable(editable: boolean): void;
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

// --- Instância ---

type InternalOptions = {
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
 * O que é colado, ou arrastado de fora, passa pela mesma tabela do JSON. O ProseMirror remonta blocos por um atributo do
 * HTML (`data-pm-slice`), sem as regras de leitura, e por ali entraria qualquer valor.
 */
function sanitizePasted(slice: Slice, view: EditorView): Slice {
  // O próprio trecho que se move dentro do editor não perde nada. Só ele: `dragging` fica preso quando o nó arrastado some
  // no meio do gesto, e a colagem seguinte passaria sem conferência.
  if (slice === view.dragging?.slice) return slice;
  try {
    const { schema, selection } = view.state;
    const nodes: JSONContent[] = slice.content.toJSON() ?? [];
    const content = Fragment.fromJSON(schema, sanitizeNodes(nodes, schema, Math.max(1, selection.$from.depth)));
    if (content.eq(slice.content)) return slice;
    const { openStart, openEnd } = Slice.maxOpen(content);
    return new Slice(content, Math.min(slice.openStart, openStart), Math.min(slice.openEnd, openEnd));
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

  const maxFileSize = options.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
  const fail = (reason: ArkWysiwygUploadError["reason"], file: File, error?: unknown): false => {
    options.onUploadError?.({ reason, file, error });
    return false;
  };

  // Arquivos colados ou arrastados só entram pelo gancho; sem ele são consumidos (nada de base64 no JSON). Os que
  // não são imagem nem vídeo são recusados com o motivo (insertFile emite unsupported-type), em vez de sumir.
  const handleFiles = (files: File[], position?: number): boolean => {
    if (files.length === 0) return false;
    for (const file of files) void insertFile(file, position);
    return true;
  };

  const editor = new Editor({
    element,
    editable: options.editable,
    extensions: createWysiwygExtensions({
      editable: options.editable,
      placeholder: options.placeholder,
      // Sem o gancho, a imagem digitada ou colada seria um endereço de fora que o app não controla.
      media: () => Boolean(options.uploadFile)
    }),
    content: EMPTY_DOC,
    editorProps: {
      // O Tiptap já põe role="textbox" no conteúdo editável; o nome acessível vai junto, só quando o app dá um.
      ...(options.label ? { attributes: { "aria-label": options.label } } : {}),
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
      transformPasted: sanitizePasted
    }
  });

  // Fora do histórico: Ctrl+Z depois de o app trocar o conteúdo não pode voltar ao documento anterior.
  const replaceDocument = (doc: JSONContent): void => {
    editor.chain().setMeta("addToHistory", false).setContent(doc, { emitUpdate: false }).run();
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

  const insertFile = async (file: File, position?: number): Promise<boolean> => {
    const kind = kindOf(file);
    if (!kind) return fail("unsupported-type", file);
    if (!options.uploadFile) return fail("no-uploader", file);
    if (file.size > maxFileSize) return fail("too-large", file);

    const at = position ?? editor.state.selection.to;
    setUploading(uploading + 1);
    try {
      const result = await options.uploadFile(file, kind);
      if (!result || !isSafeUrl(result.src)) return fail("invalid-src", file);
      if (editor.isDestroyed) return false;
      const pos = Math.min(at, editor.state.doc.content.size);
      const attrs =
        kind === "image"
          ? { src: result.src, alt: result.alt ?? file.name, title: result.title ?? null }
          : { src: result.src, poster: isSafeUrl(result.poster) ? result.poster : null, title: result.title ?? null };
      editor.chain().focus().insertContentAt(pos, { type: kind, attrs }).run();
      return true;
    } catch (error) {
      return fail("failed", file, error);
    } finally {
      setUploading(uploading - 1);
    }
  };

  applyTheme(element, resolved);

  return {
    editor,
    getJSON: () => editor.getJSON(),
    setContent,
    isActive: (name, attrs) => editor.isActive(name, attrs),
    setEditable: (editable) => editor.setEditable(editable),
    setTheme: (theme) => {
      resolved = resolveWysiwygTheme(theme, element);
      applyTheme(element, resolved);
    },
    resolvedTheme: () => resolved,
    insertFile,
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
  return createInstance(element, {
    content: options.content,
    theme: options.theme,
    editable: false
  });
}
