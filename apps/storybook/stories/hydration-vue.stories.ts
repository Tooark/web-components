import * as wrappers from "@tooark/vue/elements";
import { expect, userEvent, waitFor } from "storybook/test";
import * as vue from "vue";
import { renderToString } from "vue/server-renderer";
import { openFreshPage } from "./fresh-page";
import type { VuePage } from "./fresh-page-vue";
import {
  casesPage,
  FORM_CARD,
  type HydrationNode,
  structures,
  WITH_CONTENT,
  WITHOUT_CONTENT,
  wrappersIn
} from "./hydration-cases";

// Hidratação dos wrappers Vue: o HTML do servidor já está na tela quando o Vue assume a página, e tem de sair dali
// inteiro. O Vue remove do elemento o que não esperava encontrar, inclusive os nós que o próprio elemento cria.
const meta = {
  title: "Integration/Hydration Vue",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const VUE_PAGE = "./fresh-page-vue.ts";

/** O caso em VNodes, com o Vue e os wrappers da página em que ele vai ser montado. */
function draw(page: VuePage, node: HydrationNode): vue.VNode | string {
  if (typeof node === "string") return node;
  const [name, props = {}, children] = node;
  const wrapper = (page.wrappers as unknown as Record<string, vue.Component>)[name];
  if (!wrapper)
    return page.vue.h(
      name,
      props,
      children?.map((child) => draw(page, child))
    );
  return page.vue.h(wrapper, props, children && { default: () => children.map((child) => draw(page, child)) });
}

/** O HTML que o servidor devolveria. O registro não interfere: o `renderToString` não toca no DOM. */
const serverHtml = (node: HydrationNode): Promise<string> =>
  renderToString(vue.createSSRApp({ render: () => draw({ vue, wrappers }, node) }));

/** Monta o nó em `container`, assumindo o HTML que estiver lá quando `hydrate`; devolve o app e os avisos do Vue. */
function mount(page: VuePage, container: Element, node: HydrationNode, hydrate: boolean) {
  const app = page.vue[hydrate ? "createSSRApp" : "createApp"]({ render: () => draw(page, node) });
  const warnings: string[] = [];
  app.config.warnHandler = (message) => warnings.push(message);
  app.mount(container);
  return { app, warnings };
}

/** Uma página sem nenhum elemento registrado, com o HTML do servidor já na tela. */
async function openWithServerHtml(canvasElement: HTMLElement, node: HydrationNode) {
  const page = await openFreshPage<VuePage>(canvasElement, new URL(VUE_PAGE, import.meta.url));
  const container = page.document.createElement("div");
  container.innerHTML = await serverHtml(node);
  page.document.body.append(container);
  return { page, container };
}

export const KeepsTheServerHtml = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const node = casesPage({ ...WITHOUT_CONTENT, ...WITH_CONTENT });
    // Nenhum wrapper da entrada fica sem caso.
    const exported = Object.keys(wrappers).filter((name) => name.startsWith("Ark"));
    const used = new Set(wrappersIn(node));
    await expect(exported.filter((name) => !used.has(name))).toEqual([]);

    const { page, container } = await openWithServerHtml(canvasElement, node);
    await expect(page.customElements.get("ark-input")).toBeUndefined();
    const fromServer = [...container.querySelectorAll("*")];

    const { app, warnings } = mount(page, container, node, true);
    await expect(page.customElements.get("ark-input")).toBeDefined();
    const hydrated = await structures(container);
    await expect(warnings).toEqual([]);
    await expect(fromServer.filter((element) => !element.isConnected).map((element) => element.outerHTML)).toEqual([]);

    // A mesma página montada só no cliente, que é o que quem chega por navegação vê.
    app.unmount();
    mount(page, container, node, false);
    await expect(hydrated).toEqual(await structures(container));
  }
};

// O que hidrata depois do primeiro registro (um componente assíncrono, um `<Suspense>` interno) encontra os elementos
// já montados. Aqui a página é a do Storybook, em que todos estão registrados antes de o Vue chegar.
export const KeepsWhatWasTypedBeforeHydration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const node = casesPage(WITHOUT_CONTENT);
    const container = document.createElement("div");
    container.innerHTML = await serverHtml(node);
    canvasElement.append(container);
    const input = container.querySelector<HTMLInputElement>('[data-case="input"] input') as HTMLInputElement;
    await userEvent.type(input, "Bia");

    const { app, warnings } = mount({ vue, wrappers }, container, node, true);
    await expect(warnings).toEqual([]);
    await expect(container.querySelector('[data-case="input"] input')).toBe(input);
    await expect(input.value).toBe("Bia");
    await expect(input).toHaveFocus();
    const hydrated = await structures(container);
    app.unmount();
    mount({ vue, wrappers }, container, node, false);
    await expect(hydrated).toEqual(await structures(container));
  }
};

// Um wrapper com conteúdo num trecho desses: o elemento já criou os próprios nós, e o Vue tira os que não esperava. Com
// `ArkDeferHydration` o servidor marca o host, e o elemento só se monta depois da hidratação.
export const DeferredPartKeepsTheServerHtml = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const node: HydrationNode = [
      "ArkDeferHydration",
      {},
      [casesPage({ ...WITHOUT_CONTENT, ...WITH_CONTENT, card: FORM_CARD })]
    ];
    const container = document.createElement("div");
    container.innerHTML = await serverHtml(node);
    const fromServer = [...container.querySelectorAll("*")];
    canvasElement.append(container);
    // Quem tem conteúdo espera; o campo, que não tem, já funciona dentro dele.
    await expect(container.querySelector('[data-ark="card-heading"]')).toBeNull();
    const [name, nickname] = container.querySelectorAll<HTMLInputElement>('[data-case="card"] input');
    await userEvent.type(name, "Bia");
    await userEvent.type(nickname, "Bi");

    const { app, warnings } = mount({ vue, wrappers }, container, node, true);
    await waitFor(() => expect(container.querySelector("[defer-hydration]")).toBeNull());
    const hydrated = await structures(container);
    await expect(warnings).toEqual([]);
    await expect(fromServer.filter((element) => !element.isConnected).map((element) => element.outerHTML)).toEqual([]);
    await expect(name).toHaveValue("Bia");
    await expect(nickname).toHaveValue("Bi");
    await expect(nickname).toHaveFocus();

    // Igual à página montada só no cliente, em que ninguém espera.
    app.unmount();
    mount({ vue, wrappers }, container, node, false);
    await expect(hydrated).toEqual(await structures(container));
  }
};

// Na página hidratada o Vue já escuta o host quando o elemento é registrado, então quem para um evento no host chega
// depois dele. Cada ação continua valendo um evento, e um item desabilitado não avisa o app.
export const EachActionOnce = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const seen: string[] = [];
    const heard = (name: string) => (event: Event) =>
      seen.push(`${name} ${JSON.stringify((event as CustomEvent).detail)}`);
    const clicked = (name: string) => () => seen.push(`click em ${name}`);
    const node: HydrationNode = [
      "main",
      {},
      [
        [
          "ArkTabs",
          { value: "a", label: "Abas", onChange: heard("tabs") },
          [
            ["ArkTab", { value: "a" }, ["A"]],
            ["ArkTab", { value: "b" }, ["B"]],
            ["ArkTab", { value: "c", disabled: true, onClick: clicked("ark-tab") }, ["C"]]
          ]
        ],
        [
          "ArkToggleGroup",
          { value: "a", onChange: heard("toggle-group") },
          [
            ["ArkToggle", { value: "a" }, ["A"]],
            ["ArkToggle", { value: "b" }, ["B"]],
            ["ArkToggle", { value: "c", disabled: true, onClick: clicked("ark-toggle") }, ["C"]]
          ]
        ],
        [
          "ArkRadioGroup",
          { value: "a", label: "Plano", onChange: heard("radio-group") },
          [
            ["ArkRadio", { value: "a" }, ["A"]],
            ["ArkRadio", { value: "b" }, ["B"]]
          ]
        ],
        ["ArkCheckbox", { onChange: heard("checkbox") }, ["Aceito"]],
        ["ArkKvEditor", { rows: [{ key: "a", value: "1" }], onChange: heard("kv-editor") }],
        ["ArkButton", { disabled: true, onClick: clicked("ark-button") }, ["Salvar"]],
        ["ArkNavItem", { label: "Pedidos", disabled: true, onClick: clicked("ark-nav-item") }],
        ["ArkMenuItem", { value: "a", disabled: true, onClick: clicked("ark-menu-item") }, ["Item"]],
        ["ArkCommandItem", { value: "a", disabled: true, onClick: clicked("ark-command-item") }, ["Comando"]]
      ]
    ];
    const { page, container } = await openWithServerHtml(canvasElement, node);
    mount(page, container, node, true);
    const find = (selector: string) => container.querySelector(selector) as HTMLElement;
    await waitFor(() => expect(find("ark-kv-editor input")).not.toBeNull());

    find('ark-tab[value="b"]').click();
    find('ark-toggle[value="b"]').click();
    find('ark-radio[value="b"] input, ark-radio[value="b"] [role="radio"]').click();
    find("ark-checkbox input, ark-checkbox [role='checkbox']").click();
    const field = find("ark-kv-editor input") as HTMLInputElement;
    field.value = "chave";
    field.dispatchEvent(new page.Event("input", { bubbles: true }));
    field.dispatchEvent(new page.Event("change", { bubbles: true }));
    await expect(seen.map((entry) => entry.split(" ")[0])).toEqual([
      "tabs",
      "toggle-group",
      "radio-group",
      "checkbox",
      "kv-editor"
    ]);

    seen.length = 0;
    for (const item of container.querySelectorAll<HTMLElement>("[disabled]")) item.click();
    await expect(seen).toEqual([]);
  }
};
