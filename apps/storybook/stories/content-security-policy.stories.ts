/// <reference types="vite/client" />
import type { EChartsType } from "echarts";
import { expect, waitFor } from "storybook/test";
import type { Component, VNode } from "vue";
import { SAMPLE_SPEC } from "./diagram-sample";
import { openFreshPage } from "./fresh-page";
import type { SidePackagesPage } from "./fresh-page-side-packages";
import type { VuePage } from "./fresh-page-vue";
import { casesPage, type HydrationNode, structures, WITH_CONTENT, WITHOUT_CONTENT } from "./hydration-cases";

// Os componentes sob a política de segurança de conteúdo (CSP) do app, como a seção do README promete. Um `style="…"`
// dentro de um innerHTML, um `setAttribute("style")` ou um <style> criado por um componente passam em todas as outras
// stories: só o navegador de quem usa a política os recusa.
const meta = {
  title: "Integration/Content Security Policy",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

type Page = Window & typeof globalThis & VuePage;
type SidePage = Window & typeof globalThis & SidePackagesPage;

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const VUE_PAGE = "./fresh-page-vue.ts";
const SIDE_PAGE = "./fresh-page-side-packages.ts";

// Trusted Types com um nome só liberado, o do ProseMirror (a colagem no wysiwyg): nada mais pode criar uma política.
const TRUSTED_TYPES = "require-trusted-types-for 'script'; trusted-types ProseMirrorClipboard";

/** Todos os wrappers, com o que os casos de hidratação não usam e grava estilo ou ícone. */
const CASES = casesPage({
  ...WITHOUT_CONTENT,
  ...WITH_CONTENT,
  avatarWithColor: ["ArkAvatar", { name: "Ana Silva", color: "#0f766e" }],
  badgeWithColor: ["ArkBadge", { color: "#0f766e" }, ["Novo"]],
  datepickerWithField: ["ArkDatepicker", { label: "Data", input: true }],
  password: ["ArkInput", { label: "Senha", type: "password", reveal: true }],
  progressRing: ["ArkProgress", { value: 50, label: "Envio", variant: "ring" }],
  switchWithIcons: ["ArkSwitch", { icons: true, checked: true }, ["Notificar"]]
});

const setPolicy = (page: Window, policy: string): void => {
  const tag = page.document.createElement("meta");
  tag.httpEquiv = "Content-Security-Policy";
  tag.content = policy;
  page.document.head.append(tag);
};

/** Monta os casos com o Vue e os wrappers da página nova; os erros que ele pega entram em `errors`. */
function mountCases(page: Page, errors: string[] = []): HTMLElement {
  const draw = (node: HydrationNode): VNode | string => {
    if (typeof node === "string") return node;
    const [name, props = {}, children = []] = node;
    const wrapper = (page.wrappers as unknown as Record<string, Component>)[name];
    if (!wrapper) return page.vue.h(name, props, children.map(draw));
    return page.vue.h(wrapper, props, { default: () => children.map(draw) });
  };
  const container = page.document.createElement("div");
  page.document.body.append(container);
  const app = page.vue.createApp({ render: () => draw(CASES) });
  app.config.errorHandler = (error) => errors.push(String(error));
  app.mount(container);
  return container;
}

/** Abre os painéis: posição, altura e trava de rolagem são estilos que os componentes só gravam nessa hora. */
async function openPanels(page: Page, container: HTMLElement): Promise<void> {
  const toggles = "[data-ark='combobox-toggle'], [data-ark='datepicker-toggle']";
  for (const toggle of container.querySelectorAll<HTMLElement>(toggles)) toggle.click();
  const panels = "ark-tooltip, ark-popover, ark-menu, ark-command-palette, ark-drawer, ark-dialog";
  for (const panel of container.querySelectorAll<HTMLElement & { show(): void }>(panels)) panel.show();
  page.wrappers.toast("Salvo");
  await structures(container);
}

export const NoInlineStyleNorScript = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const refused: string[] = [];
    // A origem por extenso, junto do 'self': numa página em branco, como a desta story, o Firefox não o entende.
    const own = `'self' ${location.origin}`;
    const page = await openFreshPage<VuePage>(canvasElement, new URL(VUE_PAGE, import.meta.url), (page) => {
      page.document.addEventListener("securitypolicyviolation", (event) => refused.push(event.effectiveDirective));
      setPolicy(page, `default-src ${own}; script-src ${own}; style-src ${own}`);
    });
    const container = mountCases(page);
    await structures(container);
    await openPanels(page, container);

    // O controle vai por último: os avisos chegam na ordem, então com o dele na lista não falta nenhum dos anteriores.
    container.insertAdjacentHTML("beforeend", '<p style="color: red">Controle</p>');
    await waitFor(() => expect(refused).toContain("style-src-attr"));
    await expect(refused).toEqual(["style-src-attr"]);
  }
};

// Sob `require-trusted-types-for 'script'` o navegador recusa um texto em `innerHTML`, até vazio: os ícones entram nó a
// nó, e o app não precisa criar política nenhuma.
export const TrustedTypesWithNoPolicyOfTheApp = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const url = new URL(VUE_PAGE, import.meta.url);
    const reference = await structures(mountCases(await openFreshPage<VuePage>(canvasElement, url)));

    const page = await openFreshPage<VuePage>(canvasElement, url);
    // Só depois do módulo: a proteção também recusaria o endereço dele, que a página de teste grava em texto.
    setPolicy(page, TRUSTED_TYPES);
    const errors: string[] = [];
    page.addEventListener("error", (event) => errors.push(event.message));
    const container = mountCases(page, errors);
    const mounted = await structures(container);
    await openPanels(page, container);
    await expect(errors).toEqual([]);
    await expect(mounted).toEqual(reference);

    // O HTML do app continua recusado.
    const own = page.document.createElement("div");
    await expect(() => {
      own.innerHTML = "<b>x</b>";
    }).toThrow();
  }
};

/** Um elemento de cada pacote lateral, com `nonce` para o CSS do CodeMirror. */
function mountSidePackages(page: SidePage, nonce?: string): void {
  const make = (tag: string, props: object): void => {
    const el = Object.assign(page.document.createElement(tag), props);
    el.setAttribute("aria-label", tag);
    page.document.body.append(el);
  };
  const content = {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2, textAlign: "center" }, content: [{ type: "text", text: "Título" }] },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Dois  espaços e uma " },
          { type: "text", text: "cor", marks: [{ type: "textStyle", attrs: { color: "#b91c1c" } }] }
        ]
      },
      { type: "codeBlock", content: [{ type: "text", text: "const a = 1;" }] }
    ]
  };
  make("ark-wysiwyg-editor", { content });
  make("ark-wysiwyg-viewer", { content });
  // Dois, cada um num tema: o CodeMirror guarda o CSS de todos no mesmo `<style>`.
  for (const theme of ["light", "dark"]) {
    make("ark-code-editor", {
      value: '{\n  "a": 1\n}',
      language: "json",
      theme,
      extensions: nonce ? [page.EditorView.cspNonce.of(nonce)] : []
    });
  }
  make("ark-diagram", { spec: SAMPLE_SPEC });
  make("ark-chart", {
    option: {
      animation: false,
      tooltip: { renderMode: "richText" },
      xAxis: { type: "category", data: ["jan", "fev"] },
      yAxis: { type: "value" },
      series: [{ type: "bar", data: [3, 5] }]
    }
  });
}

/** O que só aparece com os pacotes desenhados: as linhas dos dois editores de código, o diagrama e o gráfico. */
const DRAWN = "ark-code-editor .cm-line, ark-diagram svg, ark-chart canvas";

const LOOK = "display padding border-width white-space font-family font-size color background-color fill".split(" ");

/** O tamanho e a aparência de cada nó da página. */
const lookOf = (page: Window & typeof globalThis): string[][] =>
  [...page.document.body.querySelectorAll("*")].map((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    const style = page.getComputedStyle(el);
    const name = `${el.localName}.${el.classList[0] ?? ""}`;
    const box = `box: ${[x, y, width, height].map(Math.round)}`;
    return [name, box, ...LOOK.map((key) => `${key}: ${style.getPropertyValue(key)}`)];
  });

/** O que muda de uma página para a outra. */
const differences = (one: string[][], other: string[][]): string[] =>
  one.flatMap((node, at) =>
    node.flatMap((part, index) => (part === other[at]?.[index] ? [] : [`${node[0]} ${part} (${other[at]?.[index]})`]))
  );

function pasteHtml(page: Window & typeof globalThis, html: string): string | undefined {
  const text = page.document.querySelector("ark-wysiwyg-editor .ProseMirror");
  const data = new page.DataTransfer();
  data.setData("text/html", html);
  const event = new page.ClipboardEvent("paste", { bubbles: true, cancelable: true });
  // O Firefox ignora o `clipboardData` do construtor.
  Object.defineProperty(event, "clipboardData", { value: data });
  text?.dispatchEvent(event);
  return text?.innerHTML;
}

// Os pacotes laterais trazem o CSS num `<style>` e usam bibliotecas que escrevem HTML. O `<style>` recusado entra como
// folha adotada: sob a política a página sai igual à que não tem nenhuma, também depois de trocar o tema.
export const SidePackagesUnderTheStrictestPolicy = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const url = new URL(SIDE_PAGE, import.meta.url);
    const free = await openFreshPage<SidePackagesPage>(canvasElement, url);
    const strict = await openFreshPage<SidePackagesPage>(canvasElement, url);
    const refused = new Set<string>();
    strict.document.addEventListener("securitypolicyviolation", (event) => refused.add(event.effectiveDirective));
    const errors: string[] = [];
    strict.addEventListener("error", (event) => errors.push(event.message));
    setPolicy(strict, `style-src 'self'; ${TRUSTED_TYPES}`);

    const pages = [free, strict];
    const sameLook = (): Promise<void> =>
      waitFor(() => {
        const [reference, look] = pages.map(lookOf);
        expect(differences(look, reference)).toEqual([]);
        expect(look).toHaveLength(reference.length);
        for (const page of pages) expect(page.document.querySelectorAll(DRAWN)).toHaveLength(8);
      });
    for (const page of pages) mountSidePackages(page);
    await sameLook();
    // O tema escuro troca o CSS do CodeMirror e refaz o gráfico, que o ECharts esvazia com `innerHTML`.
    for (const page of pages) {
      for (const el of page.document.body.querySelectorAll(":scope > *:not(iframe)")) el.setAttribute("theme", "dark");
    }
    await sameLook();
    const chart = strict.document.querySelector("ark-chart") as HTMLElement & { chart: EChartsType };
    chart.chart.dispatchAction({ type: "showTip", seriesIndex: 0, dataIndex: 1 });
    chart.remove();
    await expect(pasteHtml(strict, "<p>colado <b>aqui</b></p>")).toBe(pasteHtml(free, "<p>colado <b>aqui</b></p>"));

    // O aviso do navegador chega numa tarefa depois.
    await waitFor(() => expect([...refused]).toEqual(["style-src-elem"]));
    await expect(errors).toEqual([]);
  }
};

// O navegador avisa cada `<style>` que recusa. O README diz como não ter o aviso: o CSS dos pacotes já na página, com o
// nonce da política, e o mesmo nonce para o CodeMirror.
export const SidePackagesWithTheNonceOfThePolicy = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = await openFreshPage<SidePackagesPage>(canvasElement, new URL(SIDE_PAGE, import.meta.url));
    const refused: string[] = [];
    page.document.addEventListener("securitypolicyviolation", (event) => refused.push(event.effectiveDirective));
    setPolicy(page, `style-src 'nonce-abc'; ${TRUSTED_TYPES}`);
    const addStyle = (css: string, props: Partial<HTMLStyleElement>): void =>
      page.document.head.append(Object.assign(page.document.createElement("style"), { textContent: css, ...props }));
    for (const [id, css] of Object.entries(page.packageCss)) addStyle(css, { id, nonce: "abc" });
    mountSidePackages(page, "abc");
    await waitFor(() => expect(page.document.querySelectorAll(DRAWN)).toHaveLength(8));
    await expect(page.document.adoptedStyleSheets.filter(({ cssRules }) => cssRules.length > 2)).toEqual([]);

    // O controle vai por último: com o aviso dele na lista, não falta nenhum dos anteriores.
    addStyle("p { color: red }", {});
    await waitFor(() => expect(refused).not.toEqual([]));
    await expect(refused).toEqual(["style-src-elem"]);
  }
};

// O `createWysiwygEditor` não põe a folha do pacote na página. Sem ela, a base do ProseMirror continua vindo do Tiptap:
// sem espaços preservados, digitar dois seguidos gravaria um `nbsp` no documento.
export const WysiwygEngineWithoutThePackageStyles = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = await openFreshPage<SidePackagesPage>(canvasElement, new URL(SIDE_PAGE, import.meta.url));
    const whiteSpace = (): string => {
      const box = page.document.body.appendChild(page.document.createElement("div"));
      const instance = page.createWysiwygEditor(box);
      const { whiteSpace: value } = page.getComputedStyle(box.querySelector(".ProseMirror") as Element);
      instance.destroy();
      return value;
    };
    await expect(whiteSpace()).toBe("break-spaces");
    await expect(page.document.getElementById("ark-wysiwyg-styles")).toBeNull();

    // Com um elemento na página, a folha é a dele, e o Tiptap não põe outra.
    page.document.body.append(page.document.createElement("ark-wysiwyg-viewer"));
    await expect(whiteSpace()).toBe("break-spaces");
    await expect(page.document.querySelectorAll("style[data-tiptap-style]")).toHaveLength(0);
  }
};

const sources = import.meta.glob<string>(
  "../../../packages/{web-components,core,chart,code,diagram,wysiwyg}/src/**/*.ts",
  { query: "?raw", import: "default" }
);
// O ponto antes do nome deixa de fora quem só cita o `innerHTML`: os comentários e o desvio feito para o ECharts.
const HTML_TEXT = /\.(?:(?:inner|outer)HTML\s*\+?=(?!=)|(?:insertAdjacentHTML|createContextualFragment)\()/;

// O ícone de um estado que as stories acima não desenham também seria recusado: aqui quem responde é o fonte inteiro.
export const NoPackageWritesHtmlText = {
  render: () => document.createElement("div"),
  play: async () => {
    const files = await Promise.all(
      Object.entries(sources).map(async ([file, load]) => ({ file, text: await load() }))
    );
    await expect(files.length).toBeGreaterThan(150);
    await expect(files.filter(({ text }) => HTML_TEXT.test(text)).map(({ file }) => file)).toEqual([]);
  }
};
