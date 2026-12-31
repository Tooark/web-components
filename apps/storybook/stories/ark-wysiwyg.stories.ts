import { setArkLocale } from "@tooark/core";
import type { ArkDialog } from "@tooark/web-components";
import {
  type ArkWysiwygContent,
  type ArkWysiwygEditor,
  type ArkWysiwygUploadError,
  type ArkWysiwygUploadResult,
  type ArkWysiwygViewer,
  wysiwygCss
} from "@tooark/wysiwyg";
import { expect, spyOn, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { colorContrast, textContrast } from "./contrast";
import { waitForElement } from "./wait-for-element";

const meta = {
  title: "Wysiwyg/ArkWysiwyg",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Editor e viewer WYSIWYG (Custom Elements) baseados em Tiptap. O conteúdo trafega como JSON (não HTML cru) pela propriedade `content` e é sanitizado ao entrar: nós e marcas fora do schema caem, `href`/`src` só em http(s), mailto, tel ou caminho relativo, cores só em formato de cor. A toolbar é montada por grupos opt-in (`toolbar="style,marks,color,align,lists,link,media,blocks,clear,history"` ou `all`); `media` só aparece com a propriedade `uploadFile`, que recebe o arquivo e devolve a URL externa (nunca base64). O editor dispara `ark-wysiwyg-change` com o JSON e `ark-wysiwyg-upload-error` quando um arquivo é recusado; o viewer renderiza o mesmo JSON em modo somente-leitura.'
      }
    }
  },
  argTypes: withDocs(
    "ark-wysiwyg-editor",
    {
      theme: { control: "select", options: ["auto", "light", "dark"] },
      lang: { control: "select", options: ["en", "pt", "es"] },
      toolbar: {
        control: "text",
        description:
          "Grupos e/ou itens separados por vírgula, `all`, ou `none`. Padrão: style,marks,lists,link,blocks,clear,history"
      },
      placeholder: { control: "text" }
    },
    { children: ["ark-wysiwyg-viewer"] }
  ),
  args: {
    theme: "light",
    lang: "pt",
    toolbar: "",
    placeholder: "Escreva alguma coisa..."
  }
};

export default meta;

type StoryArgs = {
  theme: "auto" | "light" | "dark";
  lang: "en" | "pt" | "es";
  toolbar: string;
  placeholder: string;
};

const SAMPLE_CONTENT: ArkWysiwygContent = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Bem-vindo ao ArkWysiwyg" }] },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Edite este texto: " },
        { type: "text", marks: [{ type: "bold" }], text: "negrito" },
        { type: "text", text: ", " },
        { type: "text", marks: [{ type: "italic" }], text: "itálico" },
        { type: "text", text: ", " },
        { type: "text", marks: [{ type: "underline" }], text: "sublinhado" },
        { type: "text", text: " e um " },
        { type: "text", marks: [{ type: "link", attrs: { href: "https://tooark.com" } }], text: "link" },
        { type: "text", text: "." }
      ]
    },
    {
      type: "bulletList",
      content: [
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Conteúdo em JSON" }] }] },
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Seguro contra XSS" }] }] }
      ]
    }
  ]
};

// Uploader de exemplo: devolve uma URL estática do Storybook, como um app devolveria a URL do seu storage.
const fakeUploader = async (file: File): Promise<ArkWysiwygUploadResult> => {
  await new Promise((resolve) => setTimeout(resolve, 50));
  return file.type.startsWith("image/")
    ? { src: "/sample-image.svg", alt: file.name }
    : { src: "/sample-video.mp4", title: file.name };
};

function makeEditor(args: Partial<StoryArgs>, content: ArkWysiwygContent | null = SAMPLE_CONTENT): ArkWysiwygEditor {
  const editor = document.createElement("ark-wysiwyg-editor") as ArkWysiwygEditor;
  if (args.theme) editor.setAttribute("theme", args.theme);
  if (args.lang) editor.setAttribute("lang", args.lang);
  if (args.toolbar) editor.setAttribute("toolbar", args.toolbar);
  if (args.placeholder) editor.setAttribute("placeholder", args.placeholder);
  editor.setAttribute("aria-label", "Texto");
  editor.style.display = "block";
  editor.style.maxWidth = "720px";
  editor.content = content;
  return editor;
}

function makeViewer(args: Partial<StoryArgs>, content: ArkWysiwygContent | null = SAMPLE_CONTENT): ArkWysiwygViewer {
  const viewer = document.createElement("ark-wysiwyg-viewer") as ArkWysiwygViewer;
  if (args.theme) viewer.setAttribute("theme", args.theme);
  viewer.style.display = "block";
  viewer.style.maxWidth = "720px";
  viewer.content = content;
  return viewer;
}

function buttonsOf(editor: ArkWysiwygEditor): string[] {
  return Array.from(
    editor.querySelectorAll<HTMLElement>('[role="toolbar"] button[aria-label], [role="toolbar"] select')
  ).map((control) => control.getAttribute("aria-label") ?? "");
}

function selectAll(editor: ArkWysiwygEditor): void {
  editor.editor?.chain().focus().selectAll().run();
}

const contentOf = (editor: ArkWysiwygEditor): HTMLElement => editor.querySelector<HTMLElement>(".ProseMirror")!;

const nextFrame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));

const pngFile = (name: string): File => new File([new Uint8Array([137, 80, 78, 71])], name, { type: "image/png" });

// O Firefox ignora o `clipboardData` passado ao construtor do evento: ele entra por cima.
function pasteInto(content: HTMLElement, fill: (data: DataTransfer) => void): void {
  const clipboardData = new DataTransfer();
  fill(clipboardData);
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: clipboardData });
  content.dispatchEvent(event);
}

/** A cópia de uma seleção que começa em `content`: se foi o editor que a montou, e com o quê. */
function copyFrom(content: HTMLElement): { byEditor: boolean; text: string; images: number } {
  const clipboardData = new DataTransfer();
  const event = new Event("copy", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: clipboardData });
  content.dispatchEvent(event);
  return {
    byEditor: event.defaultPrevented,
    text: clipboardData.getData("text/plain"),
    images: clipboardData.getData("text/html").split("<img").length - 1
  };
}

const paragraph = (text: string): ArkWysiwygContent => ({ type: "paragraph", content: [{ type: "text", text }] });

const PHOTO: ArkWysiwygContent = { type: "image", attrs: { src: "/sample-image.svg", alt: "Foto" } };

const LONG_URL = "https://exemplo.com.br/projetos/2026/relatorio-final-v2";

/** Blocos do documento em texto: o de uma imagem é o `alt` entre colchetes. */
const blocksOf = (editor: ArkWysiwygEditor): string[] =>
  (editor.content?.content ?? []).map((node) =>
    node.type === "image" ? `[${node.attrs?.alt}]` : (node.content ?? []).map((child) => child.text ?? "").join("")
  );

/** Uploader que só responde quando a story manda, para o envio terminar no momento certo. */
function heldUploader(): {
  uploadFile: (file: File) => Promise<ArkWysiwygUploadResult>;
  finish: (name: string) => void;
} {
  const waiting = new Map<string, () => void>();
  return {
    uploadFile: (file) =>
      new Promise((resolve) => {
        waiting.set(file.name, () => resolve({ src: "/sample-image.svg", alt: file.name }));
      }),
    finish: (name) => waiting.get(name)?.()
  };
}

export const Editor = {
  render: (args: StoryArgs): HTMLElement => {
    const editor = makeEditor(args);
    editor.addEventListener("ark-wysiwyg-change", (event) => {
      console.log("ark-wysiwyg-change", (event as CustomEvent).detail);
    });
    return editor;
  }
};

export const AllGroups = {
  args: { toolbar: "all" },
  parameters: {
    docs: {
      description: {
        story:
          '`toolbar="all"` com o gancho `uploadFile` configurado: estilo (select), marcas, cor e marca-texto (paletas em popover), alinhamento, listas com recuo, link (popover com URL), imagem e vídeo (upload pelo app), blocos, limpar formatação e histórico.'
      }
    }
  },
  render: (args: StoryArgs): HTMLElement => {
    const editor = makeEditor(args);
    editor.uploadFile = fakeUploader;
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    // O texto é um campo de várias linhas, e sem este atributo o `role="textbox"` é o de uma só.
    await waitFor(() => expect(contentOf(editor)).toHaveAttribute("aria-multiline", "true"));
    // Os botões de cor e de link abrem uma caixa, e o navegador diz se ela está aberta. O nome de um menu ou de um diálogo
    // mandaria o leitor de tela atrás do que não existe.
    await expect(editor.querySelectorAll("button[popovertarget]")).toHaveLength(3);
    await expect(editor.querySelectorAll("[aria-haspopup]")).toHaveLength(0);
  }
};

export const ToolbarGroups = {
  args: { toolbar: "marks,history" },
  parameters: {
    docs: {
      description: {
        story:
          "Cada grupo liga ou desliga um conjunto de botões; itens soltos também valem (`bold,italic,undo`). `media` só entra quando `uploadFile` existe, mesmo com `all`."
      }
    }
  },
  render: (args: StoryArgs): HTMLElement => makeEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    expect(buttonsOf(editor)).toEqual(["Negrito", "Itálico", "Sublinhado", "Tachado", "Código", "Desfazer", "Refazer"]);
    expect(editor.querySelectorAll('[role="separator"]').length).toBe(1);

    // Itens soltos, na ordem pedida; `all` sem uploader não mostra imagem/vídeo.
    editor.setAttribute("toolbar", "undo,bold");
    expect(buttonsOf(editor)).toEqual(["Desfazer", "Negrito"]);
    editor.setAttribute("toolbar", "all");
    const all = buttonsOf(editor);
    expect(all).not.toContain("Imagem");
    expect(all).toContain("Cor do texto");
    expect(all).toContain("Alinhar à esquerda");
    expect(all[0]).toBe("Estilo do texto");

    editor.uploadFile = fakeUploader;
    expect(buttonsOf(editor)).toContain("Imagem");
    expect(buttonsOf(editor)).toContain("Vídeo");
    editor.uploadFile = null;
    expect(buttonsOf(editor)).not.toContain("Imagem");

    editor.setAttribute("toolbar", "none");
    expect(editor.querySelector('[role="toolbar"]')).toBeNull();

    // Rótulos em inglês por padrão e por JSON.
    editor.removeAttribute("toolbar");
    editor.setAttribute("lang", "en");
    expect(buttonsOf(editor)[1]).toBe("Bold");
    editor.setAttribute("locale-json", JSON.stringify({ bold: "Strong" }));
    expect(buttonsOf(editor)[1]).toBe("Strong");
  }
};

export const Formatting = {
  args: { toolbar: "all" },
  render: (args: StoryArgs): HTMLElement => makeEditor(args, null),
  // Estilo pelo select, sublinhado e tachado, cores pela paleta, alinhamento, listas com recuo e limpar formatação.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const changes: ArkWysiwygContent[] = [];
    editor.addEventListener("ark-wysiwyg-change", (event) => changes.push((event as CustomEvent).detail));

    const content = editor.querySelector<HTMLElement>(".ProseMirror")!;
    await userEvent.click(content);
    await userEvent.keyboard("Título");
    const select = canvas.getByRole("combobox", { name: "Estilo do texto" }) as HTMLSelectElement;
    expect(select.value).toBe("paragraph");
    await userEvent.selectOptions(select, "2");
    expect(editor.editor?.isActive("heading", { level: 2 })).toBe(true);
    expect(select.value).toBe("2");
    expect(editor.content?.content?.[0]).toMatchObject({ type: "heading", attrs: { level: 2 } });

    // Marcas: sublinhado e tachado são independentes.
    selectAll(editor);
    await userEvent.click(canvas.getByRole("button", { name: "Sublinhado" }));
    await userEvent.click(canvas.getByRole("button", { name: "Tachado" }));
    expect(canvas.getByRole("button", { name: "Sublinhado" })).toHaveAttribute("aria-pressed", "true");
    expect(content.querySelector("u")).not.toBeNull();
    expect(content.querySelector("s")).not.toBeNull();

    // Cor do texto pela paleta: o botão mostra a cor na barra; "Sem cor" limpa.
    await userEvent.click(canvas.getByRole("button", { name: "Cor do texto" }));
    const palette = await waitFor(() => canvas.getByRole("group", { name: "Cor do texto" }));
    await userEvent.click(within(palette).getByRole("button", { name: "#3b82f6" }));
    expect(editor.editor?.getAttributes("textStyle").color).toBe("#3b82f6");
    expect(canvas.getByRole("button", { name: "Cor do texto" }).style.getPropertyValue("--ark-wysiwyg-swatch")).toBe(
      "#3b82f6"
    );
    await userEvent.click(canvas.getByRole("button", { name: "Marca-texto" }));
    const highlights = await waitFor(() => canvas.getByRole("group", { name: "Marca-texto" }));
    await userEvent.click(within(highlights).getByRole("button", { name: "#fde047" }));
    expect(content.querySelector("mark")).not.toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Cor do texto" }));
    await userEvent.click(
      within(canvas.getByRole("group", { name: "Cor do texto" })).getByRole("button", { name: "Sem cor" })
    );
    expect(editor.editor?.getAttributes("textStyle").color ?? null).toBeNull();

    // Alinhamento.
    await userEvent.click(canvas.getByRole("button", { name: "Centralizar" }));
    expect(editor.editor?.isActive({ textAlign: "center" })).toBe(true);
    expect(canvas.getByRole("button", { name: "Centralizar" })).toHaveAttribute("aria-pressed", "true");

    // Listas: recuo só entra depois do segundo item; sair de lista desabilita de novo.
    editor.editor?.chain().focus("end").setParagraph().insertContent("\nUm").run();
    // Com o mouse pressionado (antes do click) o foco continua no editor: o botão cancela o mousedown, então o
    // Enter a seguir chega ao editor, não ao botão (o focus() do Tiptap só voltaria no frame seguinte).
    const bulletList = canvas.getByRole("button", { name: "Lista com marcadores" });
    const mouse = userEvent.setup();
    await mouse.pointer({ keys: "[MouseLeft>]", target: bulletList });
    expect(content).toHaveFocus();
    await mouse.pointer({ keys: "[/MouseLeft]", target: bulletList });
    await waitFor(() => expect(canvas.getByRole("button", { name: "Aumentar recuo" })).toBeDisabled());
    // O ProseMirror lê a digitação pelo MutationObserver do DOM, então o estado da barra chega um tick depois.
    await userEvent.keyboard("{Enter}Dois");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Aumentar recuo" })).toBeEnabled());
    await userEvent.click(canvas.getByRole("button", { name: "Aumentar recuo" }));
    expect(content.querySelectorAll("ul ul").length).toBe(1);
    await userEvent.click(canvas.getByRole("button", { name: "Diminuir recuo" }));
    expect(content.querySelectorAll("ul ul").length).toBe(0);

    // Limpar formatação tira marcas e volta os blocos a parágrafo.
    selectAll(editor);
    await userEvent.click(canvas.getByRole("button", { name: "Limpar formatação" }));
    expect(content.querySelector("h2, u, s, mark, ul")).toBeNull();
    expect(changes.length).toBeGreaterThan(0);
  }
};

export const Links = {
  args: { toolbar: "marks,link" },
  parameters: {
    docs: {
      description: {
        story:
          "O popover de link aplica a URL à seleção (ou insere a URL como texto linkado); um host sem esquema ganha `https://`; `javascript:`/`data:` são recusados com mensagem. Links renderizam com `target=_blank` e `rel=noopener noreferrer nofollow`."
      }
    }
  },
  render: (args: StoryArgs): HTMLElement => makeEditor(args, null),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = editor.querySelector<HTMLElement>(".ProseMirror")!;

    await userEvent.click(content);
    await userEvent.keyboard("Tooark");
    selectAll(editor);
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    const url = await waitFor(() => canvas.getByRole("textbox", { name: "URL" }));
    await waitFor(() => expect(document.activeElement).toBe(url));

    // Esquema perigoso: recusado, o popover fica aberto com a mensagem.
    await userEvent.type(url, "javascript:alert(1){Enter}");
    await expect(url).toHaveAttribute("aria-invalid", "true");
    expect(canvas.getByText("Informe um endereço http(s), mailto ou tel válido")).toBeVisible();
    expect(content.querySelector("a")).toBeNull();

    // Host sem esquema ganha https e vira link.
    await userEvent.clear(url);
    await userEvent.type(url, "tooark.com{Enter}");
    const anchor = await waitForElement<HTMLAnchorElement>(content, "a");
    expect(anchor).toHaveAttribute("href", "https://tooark.com");
    expect(anchor).toHaveAttribute("target", "_blank");
    expect(anchor).toHaveAttribute("rel", "noopener noreferrer nofollow");
    expect(canvas.getByRole("button", { name: "Link" })).toHaveAttribute("aria-pressed", "true");

    // Reabrir mostra a URL atual; Remover tira o link.
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    await waitFor(() =>
      expect((canvas.getByRole("textbox", { name: "URL" }) as HTMLInputElement).value).toBe("https://tooark.com")
    );
    await userEvent.click(canvas.getByRole("button", { name: "Remover" }));
    await waitFor(() => expect(content.querySelector("a")).toBeNull());

    // Sem seleção, a URL é inserida como texto linkado.
    editor.editor?.chain().focus("end").run();
    await nextFrame();
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "URL" }), "https://example.org/docs{Enter}");
    await waitFor(() => expect(content.querySelector("a")?.textContent).toBe("https://example.org/docs"));
  }
};

// No celular em pé o painel de link quebra a linha e fica inteiro na tela, com o "Remover" à vista já na primeira vez.
export const LinkPanelOnAPhone = {
  tags: ["!autodocs"],
  args: { toolbar: "marks,link" },
  globals: { viewport: { value: "story" } },
  parameters: {
    layout: "fullscreen",
    viewport: { options: { story: { name: "320 × 568", styles: { width: "320px", height: "568px" } } } }
  },
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.append(makeEditor(args));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const panel = editor.querySelector<HTMLElement>(".ark-wysiwyg__popover--link")!;
    const openPanel = async (): Promise<HTMLElement> => {
      await userEvent.click(canvas.getByRole("button", { name: "Link" }));
      const url = await waitFor(() => canvas.getByRole("textbox", { name: "URL" }));
      await waitFor(() => expect(url).toHaveFocus());
      return url;
    };
    /** O que passa da margem de 8 px da tela, no painel e dentro dele. */
    const cutOff = (): string[] =>
      [panel, ...panel.querySelectorAll<HTMLElement>("input, button:not([hidden]), p:not([hidden])")]
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return box.left < 8 || box.right > window.innerWidth - 8;
        })
        .map((el) => el.textContent || el.localName);

    await expect(window.innerWidth).toBe(320);
    editor.editor?.state.doc.descendants((node, pos) => {
      if (node.marks.some((mark) => mark.type.name === "link")) editor.editor?.commands.setTextSelection(pos + 1);
    });
    const url = await openPanel();
    const remove = canvas.getByRole("button", { name: "Remover" });
    await expect(remove).toBeVisible();
    await expect(cutOff()).toEqual([]);

    await userEvent.clear(url);
    await userEvent.type(url, "javascript:alert(1){Enter}");
    await expect(canvas.getByText("Informe um endereço http(s), mailto ou tel válido")).toBeVisible();
    await expect(cutOff()).toEqual([]);
    await userEvent.click(remove);
    await waitFor(() => expect(contentOf(editor).querySelector("a")).toBeNull());
    // O Tiptap repete o foco no quadro seguinte; sem esperar por ele, tiraria o foco do campo do painel reaberto.
    await nextFrame();
    await expect(contentOf(editor)).toHaveFocus();

    // Um link novo não tem o que remover.
    editor.editor?.commands.setTextSelection(1);
    await openPanel();
    await expect(canvas.queryByRole("button", { name: "Remover" })).toBeNull();
    await expect(cutOff()).toEqual([]);
    panel.hidePopover();

    // Também numa página sem reset, onde o `display` do botão venceria o `hidden`.
    const bare = document.createElement("iframe");
    bare.title = "Página sem reset";
    bare.srcdoc = `<style>${wysiwygCss}</style><button class="ark-wysiwyg__btn" hidden></button>`;
    const loaded = new Promise((resolve) => bare.addEventListener("load", resolve, { once: true }));
    canvasElement.append(bare);
    await loaded;
    const hidden = bare.contentDocument!.querySelector("button")!;
    await expect(bare.contentWindow!.getComputedStyle(hidden).display).toBe("none");
    bare.remove();
  }
};

// Rolar a página ou girar o celular com o painel aberto: ele acompanha o botão e nunca sai da tela com o que se digitou.
export const LinkPanelFollowsTheButton = {
  tags: ["!autodocs"],
  args: { toolbar: "marks,link" },
  render: (args: StoryArgs): HTMLElement => {
    const page = document.createElement("div");
    page.style.padding = "150px 0 2000px 300px";
    page.append(makeEditor(args));
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const page = canvasElement.firstElementChild as HTMLElement;
    const button = canvas.getByRole("button", { name: "Link" });
    const panel = editor.querySelector<HTMLElement>(".ark-wysiwyg__popover--link")!;
    /** Distância entre o painel e o canto de baixo do botão. */
    const gap = (): number[] => {
      const [from, to] = [button.getBoundingClientRect(), panel.getBoundingClientRect()];
      return [Math.round(to.left - from.left), Math.round(to.top - from.bottom)];
    };

    await userEvent.click(button);
    const url = await waitFor(() => canvas.getByRole("textbox", { name: "URL" }));
    await waitFor(() => expect(url).toHaveFocus());
    await expect(gap()).toEqual([0, 4]);
    await userEvent.type(url, "tooark.com");

    window.scrollTo(0, 100);
    await waitFor(() => expect(gap()).toEqual([0, 4]));
    page.style.paddingLeft = "0";
    window.dispatchEvent(new Event("resize"));
    await expect(gap()).toEqual([0, 4]);

    // O botão saiu por cima: o painel para na borda.
    window.scrollTo(0, 1500);
    await waitFor(() => expect(button.getBoundingClientRect().bottom).toBeLessThan(0));
    await waitFor(() => expect(panel.getBoundingClientRect().top).toBe(8));
    await expect(url).toHaveValue("tooark.com");

    // Refazer a barra tira da página o painel aberto, sem evento de fechamento: a janela deixa de o seguir.
    const stopped = spyOn(window, "removeEventListener");
    editor.setAttribute("lang", "en");
    window.dispatchEvent(new Event("resize"));
    const names = stopped.mock.calls.map(([name]) => name);
    stopped.mockRestore();
    await expect(names).toEqual(["resize", "scroll"]);
    window.scrollTo(0, 0);
  }
};

export const Media = {
  args: { toolbar: "media,history" },
  parameters: {
    docs: {
      description: {
        story:
          "Imagem e vídeo entram pelo gancho `uploadFile(file, kind)`: o app envia o arquivo para onde quiser e devolve `{ src }`; o JSON guarda só a URL. Sem gancho o botão não existe e arquivos colados/arrastados são recusados (`ark-wysiwyg-upload-error`). URLs `data:`/`blob:` devolvidas pelo gancho também são recusadas."
      }
    }
  },
  render: (args: StoryArgs): HTMLElement => {
    const editor = makeEditor(args, null);
    editor.uploadFile = fakeUploader;
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = editor.querySelector<HTMLElement>(".ProseMirror")!;
    const errors: ArkWysiwygUploadError[] = [];
    editor.addEventListener("ark-wysiwyg-upload-error", (event) => errors.push((event as CustomEvent).detail));

    const png = new File([new Uint8Array([137, 80, 78, 71])], "foto.png", { type: "image/png" });
    await expect(editor.insertFile(png)).resolves.toBe(true);
    const image = await waitForElement<HTMLImageElement>(content, "img");
    expect(image).toHaveAttribute("src", "/sample-image.svg");
    expect(image).toHaveAttribute("alt", "foto.png");
    expect(JSON.stringify(editor.content)).not.toContain("data:");

    const mp4 = new File([new Uint8Array([0, 0, 0, 24])], "clipe.mp4", { type: "video/mp4" });
    await expect(editor.insertFile(mp4)).resolves.toBe(true);
    await waitFor(() => expect(content.querySelector("video")).toHaveAttribute("src", "/sample-video.mp4"));
    expect(content.querySelector("video")).toHaveAttribute("controls");

    // Tipo fora de imagem/vídeo e tamanho acima do limite são recusados com motivo.
    await expect(editor.insertFile(new File(["x"], "nota.txt", { type: "text/plain" }))).resolves.toBe(false);
    editor.setAttribute("max-file-size", "2");
    await expect(editor.insertFile(png)).resolves.toBe(false);
    expect(errors.map((error) => error.reason)).toEqual(["unsupported-type", "too-large"]);

    // Gancho que devolve base64: o nó não entra.
    editor.removeAttribute("max-file-size");
    editor.uploadFile = async () => ({ src: "data:image/png;base64,AAAA" });
    await expect(editor.insertFile(png)).resolves.toBe(false);
    expect(errors.at(-1)?.reason).toBe("invalid-src");
    expect(content.querySelectorAll("img").length).toBe(1);

    // Sem gancho: botões somem e o arquivo é recusado.
    editor.uploadFile = null;
    expect(canvas.queryByRole("button", { name: "Imagem" })).toBeNull();
    await expect(editor.insertFile(png)).resolves.toBe(false);
    expect(errors.at(-1)?.reason).toBe("no-uploader");
  }
};

// Colar: mídia de HTML só entra com src permitido, e arquivo que não é mídia é recusado com o motivo.
export const PastedMedia = {
  args: { toolbar: "media,history" },
  render: (args: StoryArgs): HTMLElement => {
    const editor = makeEditor(args, null);
    editor.uploadFile = fakeUploader;
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = editor.querySelector<HTMLElement>(".ProseMirror")!;
    const errors: ArkWysiwygUploadError[] = [];
    editor.addEventListener("ark-wysiwyg-upload-error", (event) => errors.push((event as CustomEvent).detail));
    const paste = (fill: (data: DataTransfer) => void): void => pasteInto(content, fill);
    await userEvent.click(content);

    paste((data) =>
      data.setData(
        "text/html",
        '<p>Colado</p><img src="https://exemplo.com/a.png" alt="Planta"><img src="blob:https://exemplo.com/1">' +
          '<video src="data:video/mp4;base64,AAAA"></video>' +
          '<video src="https://exemplo.com/v.mp4" poster="data:image/png;base64,AAAA"></video>'
      )
    );
    await waitFor(() => expect(content.textContent).toContain("Colado"));
    expect(Array.from(content.querySelectorAll("img")).map((img) => img.getAttribute("src"))).toEqual([
      "https://exemplo.com/a.png"
    ]);
    expect(Array.from(content.querySelectorAll("video")).map((video) => video.getAttribute("src"))).toEqual([
      "https://exemplo.com/v.mp4"
    ]);
    expect(content.querySelector("video")?.hasAttribute("poster")).toBe(false);
    expect(JSON.stringify(editor.content)).not.toMatch(/data:|blob:/);

    // Só um arquivo que não é mídia: recusado com o motivo, em vez de sumir em silêncio.
    paste((data) => data.items.add(new File(["%PDF"], "contrato.pdf", { type: "application/pdf" })));
    await waitFor(() => expect(errors.map((error) => error.reason)).toEqual(["unsupported-type"]));

    // Texto junto de um arquivo que não é mídia (planilhas fazem isso): cola o texto, sem erro.
    paste((data) => {
      data.setData("text/plain", "Linha da planilha");
      data.items.add(new File(["x"], "celula.bin", { type: "application/octet-stream" }));
    });
    await waitFor(() => expect(content.textContent).toContain("Linha da planilha"));
    expect(errors).toHaveLength(1);
  }
};

export const SanitizedContent = {
  args: { toolbar: "marks" },
  parameters: {
    docs: {
      description: {
        story:
          "O JSON que entra pela propriedade `content` (editor e viewer) é sanitizado: link `javascript:` cai, imagem `data:` cai, cor com `;` cai, alinhamento inválido cai e nó desconhecido cai sem derrubar o resto."
      }
    }
  },
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";
    const hostile: ArkWysiwygContent = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          attrs: { textAlign: "expression(1)" },
          content: [
            { type: "text", text: "Seguro: " },
            { type: "text", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }], text: "link perigoso" },
            { type: "text", text: ", " },
            { type: "text", marks: [{ type: "link", attrs: { href: "https://tooark.com" } }], text: "link bom" },
            { type: "text", text: ", " },
            {
              type: "text",
              marks: [{ type: "textStyle", attrs: { color: "red; background: url(https://x)" } }],
              text: "cor injetada"
            },
            { type: "text", text: " e " },
            { type: "text", marks: [{ type: "highlight", attrs: { color: "#fde047" } }], text: "marca boa" }
          ]
        },
        { type: "image", attrs: { src: "data:image/svg+xml,<svg onload=alert(1)>" } },
        { type: "image", attrs: { src: "/sample-image.svg", alt: "boa" } },
        { type: "script", content: [{ type: "text", text: "alert(1)" }] } as ArkWysiwygContent
      ]
    };
    wrap.append(makeEditor(args, hostile), makeViewer(args, hostile));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const viewer = canvasElement.querySelector("ark-wysiwyg-viewer") as ArkWysiwygViewer;
    for (const host of [editor, viewer]) {
      const content = host.querySelector<HTMLElement>(".ProseMirror")!;
      const anchors = Array.from(content.querySelectorAll("a")).map((a) => a.getAttribute("href"));
      expect(anchors).toEqual(["https://tooark.com"]);
      expect(content.textContent).toContain("link perigoso");
      const images = Array.from(content.querySelectorAll("img")).map((img) => img.getAttribute("src"));
      expect(images).toEqual(["/sample-image.svg"]);
      expect(content.querySelector("span[style]")).toBeNull();
      expect(content.querySelector("[style*='url(']")).toBeNull();
      expect(content.querySelector("[style*='text-align']")).toBeNull();
      expect(content.querySelector("mark")).not.toBeNull();
      expect(content.textContent).not.toContain("alert(1)");
    }
    expect(JSON.stringify(editor.content)).not.toContain("javascript:");
    expect(JSON.stringify(editor.content)).not.toContain("data:");
  }
};

export const ToolbarKeyboard = {
  args: { toolbar: "marks,history" },
  render: (args: StoryArgs): HTMLElement => makeEditor(args),
  // Um tab stop na toolbar: setas circulam entre os botões habilitados, Home/End vão às pontas.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const bold = canvas.getByRole("button", { name: "Negrito" });
    const code = canvas.getByRole("button", { name: "Código" });
    expect(canvas.getByRole("toolbar")).not.toBeNull();
    expect(bold).toHaveAttribute("tabindex", "0");
    expect(code).toHaveAttribute("tabindex", "-1");

    bold.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(canvas.getByRole("button", { name: "Itálico" }));
    await userEvent.keyboard("{End}");
    // Desfazer e refazer estão desabilitados sem histórico: End para no último habilitado.
    expect(document.activeElement).toBe(code);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(bold);
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(bold);
    expect(code).toHaveAttribute("tabindex", "-1");
  }
};

// WCAG: 4,5:1 no texto, 3:1 na borda que diz o estado e no anel de foco, nos dois temas.
export const ContrastAndFocusRing = {
  tags: ["!autodocs"],
  args: { toolbar: "bold,link" },
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    for (const theme of ["light", "dark"] as const) {
      const side = document.createElement("div");
      side.style.cssText = `padding: 16px; color-scheme: ${theme}; background: ${theme === "dark" ? "#0f172a" : "#fff"}`;
      side.append(makeEditor({ ...args, theme }, null), makeViewer({ theme }));
      wrap.append(side);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    for (const side of Array.from(wrap.children) as HTMLElement[]) {
      const canvas = within(side);
      const editor = side.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
      const content = contentOf(editor);
      const empty = content.querySelector("p")!;
      await expect(colorContrast(getComputedStyle(empty, "::before").color, empty)).toBeGreaterThanOrEqual(4.5);

      const box = getComputedStyle(editor.querySelector(".ark-wysiwyg__content")!);
      await expect(box.outlineStyle).toBe("none");
      content.focus();
      await expect(box.outlineStyle).toBe("solid");
      await expect(colorContrast(box.outlineColor, side)).toBeGreaterThanOrEqual(3);

      const bold = canvas.getByRole("button", { name: "Negrito" });
      await userEvent.click(bold);
      await expect(bold).toHaveAttribute("aria-pressed", "true");
      const toolbar = canvas.getByRole("toolbar");
      await waitFor(() =>
        expect(colorContrast(getComputedStyle(bold).borderTopColor, toolbar)).toBeGreaterThanOrEqual(3)
      );

      await userEvent.click(canvas.getByRole("button", { name: "Link" }));
      const url = await waitFor(() => canvas.getByRole("textbox", { name: "URL" }));
      await waitFor(() => expect(url).toHaveFocus());
      await userEvent.type(url, "javascript:alert(1){Enter}");
      const message = canvas.getByText("Informe um endereço http(s), mailto ou tel válido");
      await expect(textContrast(message)).toBeGreaterThanOrEqual(4.5);
      const panel = editor.querySelector<HTMLElement>(".ark-wysiwyg__popover--link")!;
      await expect(colorContrast(getComputedStyle(url).borderTopColor, panel)).toBeGreaterThanOrEqual(3);
      panel.hidePopover();

      // O viewer não é um campo: o foco num link do texto fica no link.
      const viewer = side.querySelector("ark-wysiwyg-viewer")!;
      viewer.querySelector("a")!.focus();
      await expect(getComputedStyle(viewer.querySelector(".ark-wysiwyg__content")!).outlineStyle).toBe("none");
    }
  }
};

// O leitor de tela recebe o texto como o de uma página, e não como um campo de edição sem nome.
export const Viewer = {
  render: (args: StoryArgs): HTMLElement => makeViewer(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("textbox")).toBeNull();
    await expect(canvas.getByRole("heading")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await expect(canvas.getByRole("link", { name: "link" })).toBeVisible();
    // A tradução do navegador pula um editor; o texto de leitura ela alcança.
    await expect(canvasElement.querySelector(".ProseMirror")).toHaveAttribute("translate", "yes");
    await expect(canvasElement.querySelector(".ProseMirror")).not.toHaveAttribute("aria-multiline");
  }
};

// Comentários em sequência: a cópia que sai de um deles leva o que está selecionado na tela, e não só a parte de dentro
// ou um trecho selecionado antes.
export const CopyOutsideTheText = {
  tags: ["!autodocs"],
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    const locked = makeEditor({ ...args, toolbar: "none" }, { type: "doc", content: [paragraph("Bia"), PHOTO] });
    locked.setAttribute("editable", "false");
    const footer = document.createElement("p");
    footer.textContent = "Rodapé";
    wrap.append(makeViewer(args, { type: "doc", content: [paragraph("Ana"), PHOTO] }), locked, footer);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const footer = canvasElement.firstElementChild!.lastElementChild!.firstChild!;
    const select = (from: Node, to: Node): void =>
      document.getSelection()!.setBaseAndExtent(from, 0, to, to.textContent!.length);

    for (const content of canvasElement.querySelectorAll<HTMLElement>(".ProseMirror")) {
      const name = content.querySelector("p")!.firstChild!;
      // Toda dentro do texto, a cópia é do editor, que guarda a seleção um pouco depois da tela.
      select(name, name);
      await waitFor(() => expect(copyFrom(content)).toEqual({ byEditor: true, text: name.textContent, images: 0 }));
      // Com uma ponta fora, nos dois sentidos, é do navegador.
      for (const [from, to] of [
        [name, footer],
        [footer, name]
      ]) {
        select(from, to);
        await nextFrame();
        await expect(copyFrom(content)).toEqual({ byEditor: false, text: "", images: 0 });
      }
      // E leva as imagens: o Chromium tira da cópia o que é arrastável.
      await expect(getComputedStyle(content.querySelector("img")!).userSelect).not.toBe("none");
    }

    // No editor liberado, a imagem volta a ser arrastável como outra qualquer.
    const locked = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    locked.removeAttribute("editable");
    const probe = document.createElement("span");
    probe.draggable = true;
    canvasElement.append(probe);
    const image = contentOf(locked).querySelector("img")!;
    await expect(getComputedStyle(image).userSelect).toBe(getComputedStyle(probe).userSelect);
    probe.remove();
    document.getSelection()!.removeAllRanges();
  }
};

export const FollowsPageTheme = {
  args: {
    theme: "auto"
  },
  parameters: {
    docs: {
      description: {
        story:
          'Em `theme="auto"` editor e viewer resolvem o color-scheme da página e acompanham a troca em tempo de execução (`observeColorScheme` de @tooark/tokens). `resolvedTheme` expõe o lado aplicado; o wrapper leva `data-ark-theme`.'
      }
    }
  },
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";
    wrap.style.maxWidth = "720px";
    wrap.append(makeEditor(args), makeViewer(args));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const viewer = canvasElement.querySelector("ark-wysiwyg-viewer") as ArkWysiwygViewer;
    const root = document.documentElement;
    const before = root.style.colorScheme;
    try {
      root.style.colorScheme = "light";
      await waitFor(() => expect(editor.resolvedTheme).toBe("light"));
      root.style.colorScheme = "dark";
      await waitFor(() => expect(editor.resolvedTheme).toBe("dark"));
      await waitFor(() => expect(viewer.resolvedTheme).toBe("dark"));
      expect(editor.querySelector(".ark-wysiwyg")).toHaveAttribute("data-ark-theme", "dark");
      root.style.colorScheme = "light";
      await waitFor(() => expect(viewer.querySelector(".ark-wysiwyg")).toHaveAttribute("data-ark-theme", "light"));
    } finally {
      root.style.colorScheme = before;
    }
  }
};

export const EditorAndViewer = {
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "24px";
    wrap.style.maxWidth = "720px";

    const editorLabel = document.createElement("strong");
    editorLabel.textContent = "Editor (usuário cria/formata)";
    const viewerLabel = document.createElement("strong");
    viewerLabel.textContent = "Viewer (renderiza o que foi criado)";

    const editor = makeEditor({ ...args, toolbar: "all" });
    editor.uploadFile = fakeUploader;
    const viewer = makeViewer(args);
    editor.addEventListener("ark-wysiwyg-change", (event) => {
      viewer.content = (event as CustomEvent<ArkWysiwygContent>).detail;
    });

    wrap.append(editorLabel, editor, viewerLabel, viewer);
    return wrap;
  }
};

// Um pai que renderiza a cada tecla (React, Vue) entrega uma função nova em `uploadFile` a cada mudança.
export const NewUploadFileOnEveryChange = {
  args: { toolbar: "marks,media,history" },
  render: (args: StoryArgs): HTMLElement => {
    const editor = makeEditor(args, null);
    const used: string[] = [];
    let render = 0;
    const assign = (): void => {
      const turn = ++render;
      editor.uploadFile = async (file) => {
        used.push(`${file.name} no render ${turn}`);
        return fakeUploader(file);
      };
    };
    assign();
    editor.addEventListener("ark-wysiwyg-change", assign);
    Object.assign(editor, { used, renders: () => render });
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor & {
      used: string[];
      renders: () => number;
    };
    const tiptap = editor.editor;
    const content = contentOf(editor);
    await userEvent.click(content);
    await userEvent.keyboard("Uma frase inteira");
    await waitFor(() => expect(content.textContent).toBe("Uma frase inteira"));
    expect(editor.renders()).toBeGreaterThan(10);
    expect(content).toHaveFocus();
    expect(editor.editor).toBe(tiptap);

    // O próximo envio usa a função do último render.
    const last = editor.renders();
    await expect(editor.insertFile(pngFile("planta.png"))).resolves.toBe(true);
    expect(editor.used).toEqual([`planta.png no render ${last}`]);

    // O histórico continua: desfazer volta até o documento vazio.
    while (editor.editor?.can().undo()) editor.editor.commands.undo();
    expect(content.textContent).toBe("");
  }
};

// Rótulos, grupos, paletas, limite, nome e placeholder mudam com o editor no lugar: foco, cursor e desfazer ficam.
export const AttributesKeepCursorAndUndo = {
  args: { toolbar: "marks,history", lang: undefined },
  render: (args: StoryArgs): HTMLElement => makeEditor(args, null),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const tiptap = editor.editor!;
    const content = contentOf(editor);
    expect(content.querySelector("p")).toHaveAttribute("data-placeholder", "Escreva alguma coisa...");
    editor.setAttribute("placeholder", "Conte o que mudou");
    expect(content.querySelector("p")).toHaveAttribute("data-placeholder", "Conte o que mudou");
    editor.removeAttribute("placeholder");
    expect(content.querySelector("p")?.hasAttribute("data-placeholder")).toBe(false);

    await userEvent.click(content);
    await userEvent.keyboard("Uma frase");
    await waitFor(() => expect(content.textContent).toBe("Uma frase"));
    tiptap.commands.setTextSelection(4);

    const changes: Array<[string, () => void]> = [
      ["aria-label", () => editor.setAttribute("aria-label", "Ata")],
      ["placeholder", () => editor.setAttribute("placeholder", "Escreva")],
      ["max-file-size", () => editor.setAttribute("max-file-size", "2048")],
      ["toolbar", () => editor.setAttribute("toolbar", "all")],
      ["colors", () => editor.setAttribute("colors", '["#dc2626"]')],
      ["locale-json", () => editor.setAttribute("locale-json", '{"bold":"Forte"}')],
      ["setArkLocale", () => setArkLocale("es")],
      ["lang", () => editor.setAttribute("lang", "pt")],
      [
        "uploadFile",
        () => {
          editor.uploadFile = fakeUploader;
        }
      ]
    ];
    try {
      for (const [name, change] of changes) {
        change();
        expect([name, editor.editor === tiptap, document.activeElement === content]).toEqual([name, true, true]);
        expect([name, tiptap.state.selection.from]).toEqual([name, 4]);
      }
    } finally {
      setArkLocale(null);
    }
    expect(canvas.getByRole("textbox", { name: "Ata" })).toBe(content);
    expect(canvas.getByRole("button", { name: "Forte" })).toBeVisible();
    expect(canvas.getByRole("button", { name: "Imagem" })).toBeVisible();
    editor.removeAttribute("aria-label");
    expect(content.hasAttribute("aria-label")).toBe(false);
    editor.setAttribute("aria-label", "Ata");

    await userEvent.keyboard("!");
    await waitFor(() => expect(content.textContent).toBe("Uma! frase"));
    while (tiptap.can().undo()) tiptap.commands.undo();
    expect(content.textContent).toBe("");

    // Com o foco na barra, ele fica no mesmo item da barra nova; se ela sai, vai para o texto.
    canvas.getByRole("button", { name: "Itálico" }).focus();
    editor.setAttribute("lang", "en");
    expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus();
    expect(canvas.getByRole("button", { name: "Italic" })).toHaveAttribute("tabindex", "0");
    editor.setAttribute("toolbar", "none");
    expect(content).toHaveFocus();
  }
};

// Quem insere a mídia e segue escrevendo continua no parágrafo de baixo: a letra não apaga a imagem.
export const TypingAfterMediaKeepsIt = {
  args: { toolbar: "media" },
  render: (args: StoryArgs): HTMLElement => {
    const editor = makeEditor(args, null);
    editor.uploadFile = fakeUploader;
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = contentOf(editor);
    const start = async (text: string): Promise<void> => {
      editor.content = null;
      await userEvent.click(content);
      if (text) await userEvent.keyboard(text);
      await waitFor(() => expect(content.textContent).toBe(text));
    };

    for (const text of ["Veja:", ""]) {
      await start(text);
      await editor.insertFile(pngFile("planta.png"));
      await userEvent.keyboard("legenda");
      await waitFor(() => expect(blocksOf(editor)).toEqual([...(text ? [text] : []), "[planta.png]", "legenda"]));
    }

    // HTML colado que termina em imagem.
    await start("Veja:");
    pasteInto(content, (data) =>
      data.setData("text/html", '<p>Colado</p><img src="/sample-image.svg" alt="planta.png">')
    );
    await waitFor(() => expect(content.querySelector("img")).not.toBeNull());
    await userEvent.keyboard("legenda");
    await waitFor(() => expect(blocksOf(editor)).toEqual(["Veja:Colado", "[planta.png]", "legenda"]));

    // Conteúdo do app que termina em imagem, para quem entra no texto pelo teclado.
    editor.content = {
      type: "doc",
      content: [{ type: "image", attrs: { src: "/sample-image.svg", alt: "capa.png" } }]
    };
    content.focus();
    await userEvent.keyboard("legenda");
    await waitFor(() => expect(blocksOf(editor)).toEqual(["[capa.png]", "legenda"]));

    // No meio do parágrafo o cursor já fica depois da imagem, sem linha em branco sobrando.
    editor.content = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "AntesDepois" }] }]
    };
    editor.editor?.chain().focus().setTextSelection(6).run();
    await editor.insertFile(pngFile("planta.png"));
    await userEvent.keyboard("legenda ");
    await waitFor(() => expect(blocksOf(editor)).toEqual(["Antes", "[planta.png]", "legenda Depois"]));
  }
};

// Antes de uma imagem não há onde escrever: ali o cursor é um traço, na cor do texto. Preto, sumia no tema escuro.
export const CursorBetweenBlocks = {
  args: { toolbar: "none", theme: "dark" },
  render: (args: StoryArgs): HTMLElement => makeEditor(args, { type: "doc", content: [PHOTO, paragraph("Texto")] }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = contentOf(editor);
    editor.editor?.chain().focus().setNodeSelection(0).run();
    // O `focus()` do Tiptap só chega no quadro seguinte.
    await waitFor(() => expect(content).toHaveFocus());
    await userEvent.keyboard("{ArrowLeft}");
    const cursor = content.querySelector(".ProseMirror-gapcursor") as Element;
    await expect(cursor).toBeVisible();
    await expect(getComputedStyle(cursor, "::after").borderTopColor).toBe(getComputedStyle(content).color);
  }
};

// O envio termina quando a pessoa já seguiu: a mídia entra no lugar dela, sem levar o cursor nem o foco.
export const UploadLeavesWritingAlone = {
  args: { toolbar: "media" },
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    const title = document.createElement("input");
    title.setAttribute("aria-label", "Título da nota");
    wrap.append(title, makeEditor(args, null));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const title = canvas.getByRole("textbox", { name: "Título da nota" }) as HTMLInputElement;
    const content = contentOf(editor);
    const upload = heldUploader();
    editor.uploadFile = upload.uploadFile;

    // Em outro campo: o texto e o foco ficam nele.
    await userEvent.click(content);
    await userEvent.keyboard("Veja:");
    await waitFor(() => expect(content.textContent).toBe("Veja:"));
    let sent = editor.insertFile(pngFile("planta.png"));
    // Durante o envio o editor consta como ocupado: vazio, o atributo valia como `false`.
    await expect(editor.querySelector(".ark-wysiwyg")).toHaveAttribute("aria-busy", "true");
    await userEvent.type(title, "Obra da r");
    upload.finish("planta.png");
    await sent;
    await expect(editor.querySelector(".ark-wysiwyg")).not.toHaveAttribute("aria-busy");
    await userEvent.keyboard("ua");
    expect(title).toHaveValue("Obra da rua");
    expect(title).toHaveFocus();
    expect(blocksOf(editor).slice(0, 2)).toEqual(["Veja:", "[planta.png]"]);

    // No próprio texto, antes do ponto da inserção: a frase sai inteira e a imagem continua depois de "Veja:".
    editor.content = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Veja:" }] }] };
    editor.editor?.chain().focus().setTextSelection(6).run();
    await waitFor(() => expect(content).toHaveFocus());
    sent = editor.insertFile(pngFile("planta.png"));
    editor.editor?.commands.setTextSelection(1);
    await userEvent.keyboard("Oi, tu");
    await waitFor(() => expect(content.textContent).toBe("Oi, tuVeja:"));
    upload.finish("planta.png");
    await sent;
    await userEvent.keyboard("do bem? ");
    await waitFor(() => expect(blocksOf(editor).slice(0, 2)).toEqual(["Oi, tudo bem? Veja:", "[planta.png]"]));

    // Três arquivos de uma vez, o primeiro mais lento: cada um entra ao ficar pronto, na ordem em que vieram.
    editor.content = null;
    await userEvent.click(content);
    pasteInto(content, (data) => {
      for (const name of ["1.png", "2.png", "3.png"]) data.items.add(pngFile(name));
    });
    upload.finish("2.png");
    await waitFor(() => expect(blocksOf(editor)).toEqual(["[2.png]", ""]));
    upload.finish("1.png");
    await waitFor(() => expect(blocksOf(editor)).toEqual(["[1.png]", "[2.png]", ""]));
    upload.finish("3.png");
    await waitFor(() => expect(blocksOf(editor)).toEqual(["[1.png]", "[2.png]", "[3.png]", ""]));
    await userEvent.keyboard("legenda");
    await waitFor(() => expect(blocksOf(editor)).toEqual(["[1.png]", "[2.png]", "[3.png]", "legenda"]));

    // O editor sai da página com um envio em andamento: o app fica sabendo que a mídia não entrou.
    const errors: ArkWysiwygUploadError[] = [];
    editor.addEventListener("ark-wysiwyg-upload-error", (event) => errors.push((event as CustomEvent).detail));
    sent = editor.insertFile(pngFile("perdida.png"));
    editor.remove();
    upload.finish("perdida.png");
    await expect(sent).resolves.toBe(false);
    expect(errors.map((error) => `${error.file.name}: ${error.reason}`)).toEqual(["perdida.png: failed"]);
  }
};

const SAFARI_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";

// O seletor de estilo no Safari, onde o foco volta ao texto na hora, e pelo teclado com a lista fechada.
export const StyleSelect = {
  args: { toolbar: "style" },
  render: (args: StoryArgs): HTMLElement => makeEditor(args, null),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = contentOf(editor);
    const select = canvas.getByRole("combobox", { name: "Estilo do texto" }) as HTMLSelectElement;
    await userEvent.click(content);
    await userEvent.keyboard("Título");
    await waitFor(() => expect(content.textContent).toBe("Título"));

    // O Tiptap lê o navegador a cada chamada: com o de um Safari, ele foca na hora.
    Object.defineProperty(navigator, "userAgent", { configurable: true, get: () => SAFARI_UA });
    try {
      await userEvent.selectOptions(select, "2");
    } finally {
      delete (navigator as { userAgent?: string }).userAgent;
    }
    expect(editor.editor?.isActive("heading", { level: 2 })).toBe(true);
    // O Tiptap repete o foco no quadro seguinte; sem esperar por ele, tiraria o foco do seletor mais abaixo.
    await nextFrame();
    expect(content).toHaveFocus();

    // Cada seta é uma escolha (a tecla simulada não troca a opção, então a story troca): o foco fica no seletor.
    select.focus();
    for (const level of [3, 4]) {
      await userEvent.keyboard("{ArrowDown}");
      select.value = String(level);
      select.dispatchEvent(new Event("change", { bubbles: true }));
      await nextFrame();
      expect(editor.editor?.isActive("heading", { level })).toBe(true);
      expect(select).toHaveFocus();
    }
  }
};

// O @tailwindcss/forms tira a aparência nativa de todo `<select>` da página, e com ela a seta deste.
export const StyleSelectKeepsItsArrow = {
  tags: ["!autodocs"],
  args: { toolbar: "style" },
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    const plugin = document.createElement("style");
    plugin.textContent = "@layer base { select { appearance: none; } }";
    wrap.append(plugin, makeEditor(args));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const plain = document.createElement("select");
    canvasElement.append(plain);
    await expect(getComputedStyle(plain).appearance).toBe("none");
    plain.remove();
    const select = within(canvasElement).getByRole("combobox", { name: "Estilo do texto" });
    await expect(getComputedStyle(select).appearance).not.toBe("none");
  }
};

// Travar e destravar a edição não é uma edição: um app que salva a cada `ark-wysiwyg-change` entraria em laço.
export const EditableEmitsNoChange = {
  args: { toolbar: "marks" },
  render: (args: StoryArgs): HTMLElement => makeEditor(args, null),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = contentOf(editor);
    let changes = 0;
    editor.addEventListener("ark-wysiwyg-change", () => changes++);
    editor.setAttribute("editable", "false");
    expect(content).toHaveAttribute("contenteditable", "false");
    expect(within(canvasElement).getByRole("button", { name: "Negrito" })).toBeDisabled();
    editor.removeAttribute("editable");
    expect(content).toHaveAttribute("contenteditable", "true");
    expect(within(canvasElement).getByRole("button", { name: "Negrito" })).toBeEnabled();
    expect(changes).toBe(0);

    await userEvent.click(content);
    await userEvent.keyboard("a");
    await waitFor(() => expect(changes).toBe(1));
  }
};

// `editable="false"` é um campo só de leitura: o leitor de tela diz isso, o Tab chega ao texto, e Ctrl+A com Ctrl+C
// levam o documento inteiro e nada da página.
export const ReadOnlyEditor = {
  args: { toolbar: "none" },
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    const before = document.createElement("button");
    before.textContent = "Antes";
    const editor = makeEditor(args, { type: "doc", content: [PHOTO, paragraph("Contrato"), PHOTO] });
    editor.setAttribute("editable", "false");
    const after = document.createElement("p");
    after.textContent = "Depois";
    wrap.append(before, editor, after);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = canvas.getByRole("textbox", { name: "Texto" });
    const selectAllKeys = /Mac|iP/.test(navigator.platform) ? "{Meta>}a{/Meta}" : "{Control>}a{/Control}";
    await expect(content).toHaveAttribute("aria-readonly", "true");

    canvas.getByRole("button", { name: "Antes" }).focus();
    await userEvent.tab();
    await expect(content).toHaveFocus();
    await userEvent.keyboard(selectAllKeys);
    // O Firefox conta também o texto alternativo das imagens.
    await expect(document.getSelection()!.toString().replaceAll("Foto", "").trim()).toBe("Contrato");
    await expect(copyFrom(content)).toEqual({ byEditor: true, text: expect.stringContaining("Contrato"), images: 2 });
    // O `selectionchange` chega depois, e não pode encolher a seleção de volta ao texto.
    await nextFrame();
    await nextFrame();
    await expect(copyFrom(content).images).toBe(2);

    editor.removeAttribute("editable");
    await expect(content).not.toHaveAttribute("aria-readonly");
    await expect(content).toHaveAttribute("tabindex", "0");
    editor.setAttribute("editable", "false");
    await expect(content).toHaveAttribute("aria-readonly", "true");
    // O viewer é um trecho da página: nada disso vale nele.
    const viewer = makeViewer({});
    canvasElement.append(viewer);
    await expect(viewer.querySelector(".ProseMirror")).not.toHaveAttribute("aria-readonly");
    await expect(viewer.querySelector(".ProseMirror")).not.toHaveAttribute("tabindex");
    viewer.remove();
  }
};

// `focus()` no elemento leva ao texto, como num campo nativo: a página rola até ele, e a digitação segue do cursor.
export const FocusMethod = {
  tags: ["!autodocs"],
  args: { toolbar: "marks" },
  render: (args: StoryArgs): HTMLElement => {
    const page = document.createElement("div");
    const before = document.createElement("button");
    before.textContent = "Antes";
    before.style.cssText = "display: block; margin-bottom: 2000px";
    page.append(before, makeEditor(args, { type: "doc", content: [paragraph("abc")] }));
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const before = within(canvasElement).getByRole("button", { name: "Antes" });
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const content = contentOf(editor);
    editor.editor?.commands.setTextSelection(3);
    before.focus();
    window.scrollTo(0, 0);

    editor.focus({ preventScroll: true });
    await expect(content).toHaveFocus();
    await expect(window.scrollY).toBe(0);
    before.focus();
    editor.focus();
    await userEvent.keyboard("X");
    await waitFor(() => expect(content).toHaveTextContent("abXc"));
    await expect(content.getBoundingClientRect().top).toBeLessThan(window.innerHeight);

    // Com `autofocus` num diálogo, a primeira palavra entra no texto. No botão de fechar, o espaço fecharia tudo.
    const dialog = document.createElement("ark-dialog") as ArkDialog;
    dialog.setAttribute("label", "Nota");
    const note = makeEditor({}, null);
    note.setAttribute("autofocus", "");
    dialog.append(note);
    canvasElement.append(dialog);
    dialog.show();
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("uma nota");
    await waitFor(() => expect(contentOf(note)).toHaveTextContent("uma nota"));
    await expect(dialog.open).toBe(true);
    dialog.close();
    await waitFor(() => expect(dialog).not.toHaveAttribute("data-ark-state"));
    dialog.remove();
    window.scrollTo(0, 0);
  }
};

// Traduções que ainda não chegaram (`localeJson={null}` vira o texto "null") e nomes que todo objeto do JS traz.
export const InvalidAttributesKeepTheEditor = {
  render: (args: StoryArgs): HTMLElement => {
    const wrap = document.createElement("div");
    const pending = makeEditor({ ...args, lang: "pt" }, null);
    pending.setAttribute("locale-json", "null");
    const unknown = makeEditor({ ...args, lang: "pt", toolbar: "constructor,__proto__,toString,bold" }, null);
    wrap.append(pending, unknown);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [pending, unknown] = Array.from(canvasElement.querySelectorAll<ArkWysiwygEditor>("ark-wysiwyg-editor"));
    expect(contentOf(pending)).toBeVisible();
    expect(buttonsOf(pending)[1]).toBe("Negrito");
    pending.setAttribute("locale-json", JSON.stringify({ bold: "Forte" }));
    expect(buttonsOf(pending)[1]).toBe("Forte");

    expect(contentOf(unknown)).toBeVisible();
    expect(buttonsOf(unknown)).toEqual(["Negrito"]);
    unknown.setAttribute("toolbar", "constructor");
    expect(unknown.querySelector('[role="toolbar"]')).toBeNull();
    unknown.setAttribute("toolbar", "bold,italic");
    expect(buttonsOf(unknown)).toEqual(["Negrito", "Itálico"]);
  }
};

export const KeepsEditsOnRebuild = {
  args: { toolbar: "marks" },
  render: (args: StoryArgs): HTMLElement => makeEditor(args, null),
  // Trocar toolbar/lang/paletas/gancho refaz a barra, e mover o nó desconecta e reconecta: o texto fica.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const typed = (): string => editor.querySelector(".ProseMirror")?.textContent ?? "";

    await userEvent.click(editor.querySelector<HTMLElement>(".ProseMirror")!);
    await userEvent.keyboard("Rascunho importante");
    await expect(typed()).toBe("Rascunho importante");

    editor.setAttribute("toolbar", "all");
    await expect(typed()).toBe("Rascunho importante");
    editor.setAttribute("lang", "pt");
    editor.colors = ["#dc2626"];
    editor.uploadFile = fakeUploader;
    await expect(typed()).toBe("Rascunho importante");

    const holder = document.createElement("div");
    canvasElement.append(holder);
    holder.append(editor);
    await expect(typed()).toBe("Rascunho importante");
    await expect(JSON.stringify(editor.content)).toContain("Rascunho importante");
  }
};

// Hooks de E2E e nome acessível: raiz, toolbar e conteúdo editável marcados; `aria-label` vai para o `role="textbox"`.
export const TestHooksAndLabel = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    const editor = makeEditor({ lang: "pt" });
    editor.setAttribute("testid", "nota");
    editor.setAttribute("aria-label", "Nota da reunião");
    const viewer = makeViewer({});
    viewer.setAttribute("testid", "leitura");
    wrap.append(editor, viewer);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const viewer = canvasElement.querySelector("ark-wysiwyg-viewer") as ArkWysiwygViewer;

    await expect(canvas.getByTestId("nota")).toHaveAttribute("data-ark", "wysiwyg-editor");
    await expect(canvas.getByTestId("nota-toolbar")).toHaveAttribute("role", "toolbar");
    const content = canvas.getByTestId("nota-content");
    await expect(content).toBe(editor.editor?.view.dom);
    await expect(canvas.getByRole("textbox", { name: "Nota da reunião" })).toBe(content);
    await expect(canvas.getByTestId("leitura")).toHaveAttribute("data-ark", "wysiwyg-viewer");
    await expect(canvas.getByTestId("leitura-content")).toBe(viewer.querySelector(".ProseMirror"));

    // Trocar o testid não reconstrói o editor; o conteúdo digitado continua.
    editor.setAttribute("testid", "ata");
    await expect(canvas.getByTestId("ata-content")).toBe(content);
    editor.removeAttribute("testid");
    await expect(content.hasAttribute("data-testid")).toBe(false);
    await expect(content).toHaveAttribute("data-ark", "wysiwyg-editor-content");
  }
};

// Os hosts são `display: block` pela folha de estilo do pacote: um `width` neles vale.
export const HostWidth = {
  render: () => {
    const box = document.createElement("div");
    box.style.width = "640px";
    const editor = document.createElement("ark-wysiwyg-editor");
    editor.setAttribute("aria-label", "Editor");
    editor.style.width = "420px";
    const viewer = document.createElement("ark-wysiwyg-viewer");
    viewer.style.width = "420px";
    box.append(editor, viewer);
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const tag of ["ark-wysiwyg-editor", "ark-wysiwyg-viewer"]) {
      const el = canvasElement.querySelector(tag) as HTMLElement;
      await waitFor(() => expect(getComputedStyle(el).display).toBe("block"));
      await expect(Math.round(el.getBoundingClientRect().width)).toBe(420);
    }
  }
};

// Ao lado de um avatar o host é o item da linha: um link comprido quebra dentro dele, e a página não rola de lado.
export const ShrinksInARow = {
  render: (): HTMLElement => {
    const wrap = document.createElement("div");
    const layer = document.createElement("style");
    layer.textContent = "@layer utilities { .coluna-minima { min-width: 200px; } }";
    wrap.append(layer);
    const content: ArkWysiwygContent = { type: "doc", content: [paragraph(LONG_URL)] };
    for (const host of [makeViewer({}, content), makeEditor({ toolbar: "none" }, content)]) {
      const row = document.createElement("div");
      row.style.cssText = "display: flex; gap: 12px; width: 280px; margin-bottom: 16px";
      const avatar = document.createElement("span");
      avatar.style.cssText = "flex: none; width: 40px; height: 40px; border-radius: 50%; background: #cbd5e1";
      host.style.flex = "1";
      row.append(avatar, host);
      wrap.append(row);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const host of canvasElement.querySelectorAll<HTMLElement>("ark-wysiwyg-viewer, ark-wysiwyg-editor")) {
      const row = host.parentElement!;
      await expect(host).toHaveTextContent(LONG_URL);
      await expect(row.scrollWidth).toBe(row.clientWidth);
      // Uma classe do app continua mandando na largura mínima.
      host.className = "coluna-minima";
      await expect(getComputedStyle(host).minWidth).toBe("200px");
      host.className = "";
    }
  }
};
