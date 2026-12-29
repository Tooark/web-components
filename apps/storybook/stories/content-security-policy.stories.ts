/// <reference types="vite/client" />
import { expect, waitFor } from "storybook/test";
import type { Component, VNode } from "vue";
import readme from "../../../README.md?raw";
import { openFreshPage } from "./fresh-page";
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

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const VUE_PAGE = "./fresh-page-vue.ts";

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

// A política `default` que o README manda copiar. Um ícone novo com uma forma ou um atributo de fora da lista dela
// quebraria o app de quem a copiou: aqui o componente dele deixa de montar, e a lista do README tem de crescer junto.
export const TrustedTypesPolicyOfTheReadme = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const url = new URL(VUE_PAGE, import.meta.url);
    const reference = await structures(mountCases(await openFreshPage<VuePage>(canvasElement, url)));

    const policy = readme.match(/```js\n((?:(?!```)[\s\S])*createPolicy\("default"[\s\S]*?)```/)?.[1] ?? "";
    await expect(policy).not.toBe("");
    const page = await openFreshPage<VuePage>(canvasElement, url, (page) => {
      const script = page.document.createElement("script");
      script.textContent = policy;
      page.document.head.append(script);
    });
    // Só depois do módulo: a proteção também recusaria o endereço dele, que a página de teste grava em texto.
    setPolicy(page, "require-trusted-types-for 'script'");
    const errors: string[] = [];
    page.addEventListener("error", (event) => errors.push(event.message));
    const container = mountCases(page, errors);
    const mounted = await structures(container);
    await openPanels(page, container);
    await expect(errors).toEqual([]);
    await expect(mounted).toEqual(reference);

    // O HTML do app continua recusado, com ou sem um ícone na frente.
    const own = page.document.createElement("div");
    for (const html of [
      "<b>x</b>",
      '<img src="x" onerror="alert(1)">',
      '<svg viewBox="0 0 1 1"><a href="#x"></a></svg>'
    ]) {
      await expect(() => {
        own.innerHTML = html;
      }, html).toThrow();
    }
  }
};
