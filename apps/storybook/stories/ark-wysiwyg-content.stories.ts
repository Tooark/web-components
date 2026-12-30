import {
  type ArkWysiwygContent,
  type ArkWysiwygEditor,
  type ArkWysiwygViewer,
  createWysiwygViewer,
  sanitizeWysiwygContent
} from "@tooark/wysiwyg";
import { expect, userEvent, waitFor } from "storybook/test";

// Conteúdo que vem de fora: o JSON gravado por outra pessoa e o HTML colado no editor. Cada story guarda uma forma de um
// documento atingir a página de quem o abre.

const meta = {
  title: "Wysiwyg/Untrusted Content",
  // Só testes: rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" }
};

export default meta;

type Editor = NonNullable<ArkWysiwygEditor["editor"]>;
type JSONNode = ArkWysiwygContent;
type JSONMarks = NonNullable<JSONNode["marks"]>;

const text = (value: string, marks?: JSONMarks): JSONNode => ({ type: "text", text: value, ...(marks && { marks }) });
const paragraph = (...content: JSONNode[]): JSONNode => ({ type: "paragraph", content });
const doc = (...content: JSONNode[]): JSONNode => ({ type: "doc", content });

// Classes que já existem na folha de estilo da biblioteca: juntas, cobrem a página com um elemento invisível.
const OVERLAY = "ark:fixed ark:inset-0 ark:z-20 ark:opacity-0";

const LINK_REL = "noopener noreferrer nofollow";

function createEditor(content?: JSONNode): ArkWysiwygEditor {
  const editor = document.createElement("ark-wysiwyg-editor") as ArkWysiwygEditor;
  editor.setAttribute("lang", "pt");
  editor.setAttribute("aria-label", "Comentário");
  editor.setAttribute("toolbar", "marks");
  if (content) editor.content = content;
  return editor;
}

function createViewer(content?: JSONNode): ArkWysiwygViewer {
  const viewer = document.createElement("ark-wysiwyg-viewer") as ArkWysiwygViewer;
  if (content) viewer.content = content;
  return viewer;
}

const createPair = (content?: JSONNode): HTMLElement => {
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:grid;gap:16px";
  wrap.append(createEditor(content), createViewer(content));
  return wrap;
};

const hostsOf = (canvas: HTMLElement): [ArkWysiwygEditor, ArkWysiwygViewer] => [
  canvas.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor,
  canvas.querySelector("ark-wysiwyg-viewer") as ArkWysiwygViewer
];

const contentOf = (host: HTMLElement): HTMLElement => host.querySelector(".ProseMirror") as HTMLElement;

/** Cola no conteúdo o que a área de transferência traria em cada formato. */
function paste(host: HTMLElement, formats: Record<string, string>): void {
  const data = new DataTransfer();
  for (const [format, value] of Object.entries(formats)) data.setData(format, value);
  const event = new ClipboardEvent("paste", { bubbles: true, cancelable: true });
  // O Firefox ignora o `clipboardData` do construtor.
  Object.defineProperty(event, "clipboardData", { value: data });
  contentOf(host).dispatchEvent(event);
}

const pasteHtml = (host: HTMLElement, html: string): void => paste(host, { "text/html": html });

// Um `class` gravado no link cobria a página inteira, invisível, e levava qualquer clique ao site de quem escreveu.
export const LinkKeepsOnlyItsAddressAndTitle = {
  render: (): HTMLElement =>
    createPair(
      doc(
        paragraph(
          text("Comentário comum. "),
          text("veja aqui", [
            {
              type: "link",
              attrs: { href: "https://example.org/", title: "dica", target: "_self", rel: "opener", class: OVERLAY }
            }
          ])
        ),
        { type: "codeBlock", attrs: { language: `js ${OVERLAY}` }, content: [text("a")] },
        { type: "codeBlock", attrs: { language: "c#" }, content: [text("b")] },
        {
          type: "orderedList",
          attrs: { type: OVERLAY, start: OVERLAY },
          content: [{ type: "listItem", content: [paragraph(text("um"))] }]
        },
        {
          type: "orderedList",
          attrs: { type: "a", start: 3 },
          content: [{ type: "listItem", content: [paragraph(text("três"))] }]
        }
      )
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hosts = hostsOf(canvasElement);
    for (const host of hosts) {
      const link = contentOf(host).querySelector("a") as HTMLAnchorElement;
      await expect(link).toHaveAttribute("href", "https://example.org/");
      await expect(link).toHaveAttribute("title", "dica");
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", LINK_REL);
      await expect(link).not.toHaveAttribute("class");
      expect(getComputedStyle(link).position).toBe("static");

      // A linguagem vira classe do bloco: a de verdade fica, com o que `c#` e `asp.net` precisam.
      expect(Array.from(contentOf(host).querySelectorAll("pre code"), (code) => code.className)).toEqual([
        "",
        "language-c#"
      ]);
      const [bad, good] = Array.from(contentOf(host).querySelectorAll("ol"));
      await expect(bad).not.toHaveAttribute("type");
      await expect(good).toHaveAttribute("type", "a");
      await expect(good).toHaveAttribute("start", "3");
    }
    // O que o app grava a partir do editor também sai limpo.
    expect(JSON.stringify(hosts[0].content)).not.toContain("ark:");
  }
};

// Colar também grava no documento. O ProseMirror monta blocos a partir do `data-pm-slice`, sem passar pelas regras de
// leitura, e por ali entrava uma linguagem com qualquer classe.
export const PastedHtmlFollowsTheSameRules = {
  render: (): HTMLElement => createEditor(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const pastes = [
      `<p>texto <a href="https://example.org/" target="_self" rel="opener" class="${OVERLAY}" title="dica">colado</a></p>`,
      `<pre><code class="language-js ${OVERLAY}">codigo</code></pre>`,
      `<span data-pm-slice='0 0 ["codeBlock",{"language":"js ${OVERLAY}"}]'>remontado</span>`,
      `<ol start="7" type="${OVERLAY}"><li><p>item</p></li></ol>`
    ];
    for (const html of pastes) {
      editor.content = null;
      pasteHtml(editor, html);
      const content = contentOf(editor);
      expect(content.textContent, html).toMatch(/colado|codigo|remontado|item/);
      expect(JSON.stringify(editor.content), html).not.toContain("ark:");
      expect(content.querySelector("[class*='ark:']"), html).toBeNull();
      const link = content.querySelector("a");
      if (link) {
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", LINK_REL);
      }
    }

    // Remontadas pelo `data-pm-slice` com um atributo recusado, uma linha divisória, uma quebra e uma mídia ficavam com
    // o texto dentro, e o documento saía do esquema do editor: outro programa, mais rígido, o recusaria.
    editor.uploadFile = async () => ({ src: "/sample-image.svg" });
    for (const context of [
      '"horizontalRule",null,"paragraph",{"textAlign":"x"}',
      '"hardBreak",null,"paragraph",{"textAlign":"x"}',
      '"image",{"src":"/sample-image.svg","width":"x"}',
      '"video",{"src":"/sample-video.mp4","title":1}',
      '"blockquote",null,"image",{"src":"/sample-image.svg","width":"x"}'
    ]) {
      editor.content = null;
      pasteHtml(editor, `<p data-pm-slice='0 0 [${context}]'>dentro</p>`);
      expect(() => (editor.editor as Editor).state.doc.check(), context).not.toThrow();
      expect(contentOf(editor).textContent, context).toBe("dentro");
    }
    editor.uploadFile = null;

    // Uma colagem comum entra inteira.
    editor.content = null;
    pasteHtml(editor, "<h2>Título</h2><ul><li>um<ul><li>dois</li></ul></li></ul><blockquote>citação</blockquote>");
    expect(contentOf(editor).querySelector("h2")?.textContent).toBe("Título");
    expect(contentOf(editor).querySelectorAll("li")).toHaveLength(2);
    expect(contentOf(editor).querySelector("blockquote")?.textContent).toBe("citação");

    // O VS Code copia a linguagem ao lado do texto, e o Tiptap montava o bloco com ela como veio. Qualquer página consegue
    // copiar nesse formato: com uma linguagem fora da regra, ou com o JSON partido, entra só o texto.
    for (const [data, language] of [
      ['{"mode":"typescript"}', "language-typescript"],
      [`{"mode":"js ${OVERLAY}"}`, undefined],
      ['{"mode":["js"]}', undefined],
      ["{", undefined]
    ] as const) {
      editor.content = null;
      paste(editor, { "text/plain": "const a = 1;", "vscode-editor-data": data });
      expect(contentOf(editor).textContent, data).toBe("const a = 1;");
      expect(contentOf(editor).querySelector("pre code")?.className, data).toBe(language);
      expect(JSON.stringify(editor.content), data).not.toContain("ark:");
    }

    // Mover um trecho dentro do editor não o altera, nem o que o app pôs por comando. Só ele: `dragging` fica preso quando o
    // nó arrastado some da página no meio do gesto, e a colagem seguinte passava sem conferência.
    const { view, commands } = editor.editor as Editor;
    commands.setContent({ type: "codeBlock", attrs: { language: "uma do app" }, content: [text("a")] });
    const moved = view.state.doc.slice(0);
    view.dragging = { slice: moved, move: true };
    expect(view.someProp("transformPasted", (transform) => transform(moved, view, false))).toBe(moved);
    editor.content = null;
    pasteHtml(editor, pastes[2]);
    expect(contentOf(editor).textContent).toBe("remontado");
    expect(JSON.stringify(editor.content)).not.toContain("ark:");
    view.dragging = null;
  }
};

/** Cita ou lista `levels` vezes, uma dentro da outra, com um texto em cada nível. Sem recursão: o teste não pode estourar. */
function nest(kind: "blockquote" | "bulletList", levels: number): JSONNode {
  let inner: JSONNode | undefined;
  for (let level = levels; level >= 1; level--) {
    const content = [paragraph(text(`nivel ${level}.`)), ...(inner ? [inner] : [])];
    inner = kind === "blockquote" ? { type: kind, content } : { type: kind, content: [{ type: "listItem", content }] };
  }
  return doc(inner as JSONNode);
}

// Milhares de citações, uma dentro da outra, estouravam a pilha ou travavam a aba por segundos, e o elemento ignorava os
// documentos seguintes.
export const DeepNestingIsCut = {
  render: (): HTMLElement => {
    const wrap = createPair();
    // Um terceiro, que já nasce com o documento.
    wrap.append(createViewer(nest("blockquote", 10_000)));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [editor, viewer] = hostsOf(canvasElement);
    const born = canvasElement.lastElementChild?.lastElementChild as ArkWysiwygViewer;
    editor.content = nest("blockquote", 10_000);
    viewer.content = nest("bulletList", 5_000);
    // O documento é o nível 0 e o texto de um parágrafo chega ao 50: 49 citações, ou 24 listas (lista e item contam).
    for (const [host, selector, levels] of [
      [born, "blockquote", 49],
      [editor, "blockquote", 49],
      [viewer, "ul", 24]
    ] as const) {
      const content = contentOf(host);
      expect(content.querySelectorAll(selector), selector).toHaveLength(levels);
      expect(content.textContent).toContain("nivel 1.");
      expect(content.textContent).toContain(`nivel ${levels}.`);
    }

    // Uma lista de verdade passa inteira, e o elemento segue aceitando documentos.
    for (const host of [born, editor, viewer]) {
      host.content = nest("bulletList", 9);
      expect(contentOf(host).textContent).toContain("nivel 9.");
    }

    editor.content = null;
    pasteHtml(editor, `${"<blockquote>".repeat(300)}<p>fundo</p>${"</blockquote>".repeat(300)}<p>depois</p>`);
    expect(contentOf(editor).querySelectorAll("blockquote").length).toBeLessThanOrEqual(50);
    expect(contentOf(editor).textContent).toContain("depois");
  }
};

// Um campo com o formato errado (migração, conversor de Markdown) deixava o documento inteiro em branco, e a primeira letra
// digitada saía no `ark-wysiwyg-change` sem o resto do texto.
export const MalformedFieldLosesOnlyItself = {
  render: (): HTMLElement => createPair(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [editor, viewer] = hostsOf(canvasElement);
    const malformed: unknown[] = [
      { type: "paragraph", content: [{ type: "text", text: "" }] },
      { type: "paragraph", content: [{ type: "text" }] },
      { type: "paragraph", content: [{ type: "text", text: 5 }] },
      { type: "paragraph", content: "texto" },
      { type: "paragraph", content: [{ type: "text", text: "x", marks: "bold" }] },
      { type: "paragraph", content: [{ type: "text", text: "x", marks: [null, 1, { type: "bold" }] }] },
      { type: "paragraph", marks: "bold" },
      { type: "heading", attrs: "x" },
      { type: "bulletList", content: [] },
      { type: "blockquote" },
      { type: "constructor" },
      null,
      "texto",
      7
    ];
    for (const node of malformed) {
      const content = doc(paragraph(text("antes")), node as JSONNode, paragraph(text("depois")));
      for (const host of [editor, viewer]) {
        host.content = content;
        const shown = contentOf(host).textContent ?? "";
        expect(shown.startsWith("antes") && shown.endsWith("depois"), JSON.stringify(node)).toBe(true);
      }
    }

    const changes: string[] = [];
    editor.addEventListener("ark-wysiwyg-change", (event) =>
      changes.push(JSON.stringify((event as CustomEvent<JSONNode>).detail))
    );
    await userEvent.click(contentOf(editor));
    editor.editor?.commands.focus("end");
    await userEvent.keyboard("!");
    await waitFor(() => expect(changes.length).toBeGreaterThan(0));
    expect(changes[changes.length - 1]).toContain("antes");
    expect(changes[changes.length - 1]).toContain("depois!");
  }
};

// O que um documento pode trazer é decidido em `security.ts`, e não pela versão do Tiptap instalada. Um tipo ou um atributo
// novo no schema falha aqui: decida a regra dele na tabela e acrescente-o a esta lista.
export const SchemaIsTheReviewedOne = {
  render: (): HTMLElement => createEditor(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { schema } = (canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor).editor as Editor;
    const viewer = createWysiwygViewer(document.createElement("div"));
    const nodes = {
      blockquote: [],
      bulletList: [],
      codeBlock: ["language"],
      doc: [],
      hardBreak: [],
      heading: ["level", "textAlign"],
      horizontalRule: [],
      image: ["alt", "height", "src", "title", "width"],
      listItem: [],
      orderedList: ["start", "type"],
      paragraph: ["textAlign"],
      text: [],
      video: ["poster", "src", "title"]
    };
    const marks = {
      bold: [],
      code: [],
      highlight: ["color"],
      italic: [],
      link: ["class", "href", "rel", "target", "title"],
      strike: [],
      textStyle: ["color"],
      underline: []
    };
    const listed = (types: Record<string, { spec: { attrs?: object } }>): Record<string, string[]> =>
      Object.fromEntries(Object.entries(types).map(([name, { spec }]) => [name, Object.keys(spec.attrs ?? {}).sort()]));
    for (const { nodes: nodeTypes, marks: markTypes } of [schema, viewer.editor.schema]) {
      expect(listed(nodeTypes)).toEqual(nodes);
      expect(listed(markTypes)).toEqual(marks);
    }
    viewer.destroy();

    // Só texto de leitura (`alt` e `title`) entra como veio: o resto é endereço, número ou uma palavra de uma lista.
    const hostile = (names: string[]): Record<string, string> =>
      Object.fromEntries(names.map((name) => [name, /^(src|href)$/.test(name) ? "/ok.png" : `${name} ${OVERLAY}`]));
    const content = doc(
      paragraph(
        ...Object.entries(marks).map(([type, names]) =>
          text(`${type} `, [{ type, ...(names.length > 0 && { attrs: hostile(names) }) }])
        )
      ),
      ...Object.entries(nodes)
        .filter(([, names]) => names.length > 0)
        .map(([type, names]): JSONNode => {
          if (type === "image" || type === "video") return { type, attrs: hostile(names) };
          const item = { type: "listItem", content: [paragraph(text("item"))] };
          return { type, attrs: hostile(names), content: [type === "orderedList" ? item : text(type)] };
        })
    );
    const saved = JSON.stringify(sanitizeWysiwygContent(content, schema));
    for (const type of [...Object.keys(marks), "image", "video", "codeBlock"]) expect(saved).toContain(`"${type}"`);
    const kept = Array.from(saved.matchAll(/"(\w+)":"[^"]*ark:fixed[^"]*"/g), ([, name]) => name);
    expect(new Set(kept)).toEqual(new Set(["alt", "title"]));
  }
};

// O editor criado para leitura e liberado depois ("clicar em Editar") abria o link a cada clique, com `window.open` e sem o
// `noopener` do link.
export const LinkIsEditableOnceReleased = {
  render: (): HTMLElement => {
    const link = text("endereço com um nome comprido", [{ type: "link", attrs: { href: "#x" } }]);
    const editor = createEditor(doc(paragraph(text("Um "), link)));
    editor.setAttribute("editable", "false");
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const { open } = window;
    const opened: string[] = [];
    const prevented: boolean[] = [];
    // O clique num link que ninguém cancelou abriria uma aba de verdade.
    const watch = (event: MouseEvent): void => {
      prevented.push(event.defaultPrevented);
      event.preventDefault();
    };
    window.open = (url) => {
      opened.push(String(url));
      return null;
    };
    document.addEventListener("click", watch);
    // O ProseMirror acha o texto pela posição do clique, que o user-event deixaria em (0, 0). Dois cliques seguidos no
    // mesmo ponto contam como um duplo, por isso `at` muda de um para o outro.
    const clickLink = async (at: number): Promise<void> => {
      const link = contentOf(editor).querySelector("a") as HTMLElement;
      const { left, top, width, height } = link.getBoundingClientRect();
      const coords = { clientX: left + width * at, clientY: top + height / 2 };
      await userEvent.pointer({ keys: "[MouseLeft]", target: link, coords });
    };
    try {
      // Só leitura: quem abre é o navegador, com o `rel` do link.
      await clickLink(0.1);
      expect(prevented).toEqual([false]);
      expect(opened).toEqual([]);

      editor.setAttribute("editable", "true");
      await clickLink(0.9);
      expect(opened).toEqual([]);
    } finally {
      window.open = open;
      document.removeEventListener("click", watch);
    }
  }
};

// Digitado, o site virava `http://`; pelo formulário de link, `https://`.
export const TypedAddressGetsHttps = {
  render: (): HTMLElement => createEditor(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    await userEvent.click(contentOf(editor));
    await userEvent.keyboard("exemplo.com ");
    await waitFor(() => expect(contentOf(editor).querySelector("a")).toHaveAttribute("href", "https://exemplo.com"));

    // Quem escreveu o esquema fica com ele.
    editor.content = null;
    await userEvent.keyboard("http://example.org ");
    await waitFor(() => expect(contentOf(editor).querySelector("a")).toHaveAttribute("href", "http://example.org"));
  }
};

// Sem o `uploadFile` o editor não recebe mídia, também quando ela vem digitada em Markdown ou numa tag partida.
export const NoMediaWithoutTheUploader = {
  render: (): HTMLElement => createEditor(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const media = (): number => contentOf(editor).querySelectorAll("img:not(.ProseMirror-separator), video").length;
    const type = async (value: string): Promise<void> => {
      editor.content = null;
      await userEvent.click(contentOf(editor));
      await userEvent.keyboard(value.replace(/[[{]/g, "$&$&"));
    };
    const remote = "https://exemplo.invalid/a.png";

    await type(`![foto](${remote})`);
    expect(media()).toBe(0);
    expect(contentOf(editor).textContent).toBe(`![foto](${remote})`);
    for (const html of [
      `<p>a</p><img src="${remote}">`,
      `<p>a</p><image src="${remote}">`,
      `<p>a</p><im<img>g src="${remote}">`,
      `<p>a</p><video src="${remote}"></video>`
    ]) {
      editor.content = null;
      pasteHtml(editor, html);
      expect(media(), html).toBe(0);
      expect(contentOf(editor).textContent, html).toContain("a");
    }

    // O atributo com que o ProseMirror remonta os blocos do que se copia de um editor não passa pelas regras de leitura.
    for (const [type, attrs] of [
      ["image", { src: remote }],
      ["image", { src: remote, width: "x" }],
      ["video", { src: remote, poster: remote }],
      ["video", { src: remote, title: 1 }]
    ] as const) {
      for (const context of [
        [type, attrs],
        ["blockquote", null, type, attrs],
        [type, attrs, "paragraph", null]
      ]) {
        const html = document.createElement("div");
        html.innerHTML = "<p>a</p>";
        html.firstElementChild?.setAttribute("data-pm-slice", `0 0 ${JSON.stringify(context)}`);
        editor.content = null;
        pasteHtml(editor, html.innerHTML);
        expect(media(), html.innerHTML).toBe(0);
      }
    }

    // Um comando com HTML em texto segue a regra da colagem.
    editor.content = null;
    editor.editor?.commands.insertContent(`<img src="${remote}">`);
    expect(media()).toBe(0);

    // O JSON é do app: a mídia que ele traz aparece, com ou sem o gancho.
    const image: JSONNode = { type: "image", attrs: { src: "/sample-image.svg", alt: "do app" } };
    editor.editor?.commands.insertContent(image);
    expect(media()).toBe(1);
    editor.content = doc(image);
    expect(media()).toBe(1);

    // Com o gancho, a imagem digitada continua valendo, só com um endereço permitido.
    editor.uploadFile = () => Promise.resolve({ src: "/sample-image.svg" });
    await type("![foto](/sample-image.svg)");
    await waitFor(() => expect(media()).toBe(1));
    await type("![foto](data:image/png;base64,AAAA)");
    expect(media()).toBe(0);
  }
};
