import * as wrappers from "@tooark/react/elements";
import * as react from "react";
import * as dom from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { openFreshPage } from "./fresh-page";
import type { ReactPage } from "./fresh-page-react";
import {
  casesPage,
  FORM_CARD,
  type HydrationNode,
  structures,
  WITH_CONTENT,
  WITHOUT_CONTENT,
  wrappersIn
} from "./hydration-cases";

// Hidratação dos wrappers React: o HTML do servidor já está na tela quando o React assume a página, e tem de sair dali
// inteiro. Um filho que o React não esperava encontrar faz ele descartar o HTML do trecho e refazer tudo no cliente.
const meta = {
  title: "Integration/Hydration React",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const REACT_PAGE = "./fresh-page-react.ts";
const HERE: ReactPage = { react, dom, wrappers };

/** O caso em elementos do React, com o React e os wrappers da página em que ele vai ser montado. */
function draw(page: ReactPage, node: HydrationNode, key?: number): react.ReactNode {
  if (typeof node === "string") return node;
  const [name, props = {}, children = []] = node;
  const wrapper = (page.wrappers as unknown as Record<string, react.ElementType>)[name];
  return page.react.createElement(wrapper ?? name, { ...props, key }, ...children.map((child) => draw(page, child)));
}

/** O HTML que o servidor devolveria. O registro não interfere: o `renderToString` não toca no DOM. */
const serverHtml = (node: HydrationNode): string => renderToString(draw(HERE, node));

/** Monta o nó em `container`, assumindo o HTML que estiver lá quando `hydrate`; devolve o que o React reclamou. */
function mount(page: ReactPage, container: Element, node: HydrationNode, hydrate: boolean) {
  const errors: string[] = [];
  const onRecoverableError = (error: unknown) => errors.push(String(error).split("\n")[0]);
  const root = hydrate
    ? page.dom.hydrateRoot(container, draw(page, node), { onRecoverableError })
    : page.dom.createRoot(container);
  if (!hydrate) root.render(draw(page, node));
  return { root, errors, update: (next: HydrationNode) => root.render(draw(page, next)) };
}

export const KeepsTheServerHtml = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const node = casesPage({ ...WITHOUT_CONTENT, ...WITH_CONTENT });
    // Nenhum wrapper da entrada fica sem caso.
    const exported = Object.keys(wrappers).filter((name) => name.startsWith("Ark"));
    const used = new Set(wrappersIn(node));
    await expect(exported.filter((name) => !used.has(name))).toEqual([]);

    // Uma página sem nenhum elemento registrado, com o HTML do servidor já na tela.
    const page = await openFreshPage<ReactPage>(canvasElement, new URL(REACT_PAGE, import.meta.url));
    const container = page.document.createElement("div");
    container.innerHTML = serverHtml(node);
    page.document.body.append(container);
    await expect(page.customElements.get("ark-input")).toBeUndefined();
    const fromServer = [...container.querySelectorAll("*")];

    const { root, errors } = mount(page, container, node, true);
    await waitFor(() => expect(page.customElements.get("ark-tree")).toBeDefined());
    const hydrated = await structures(container);
    await expect(errors).toEqual([]);
    await expect(fromServer.filter((element) => !element.isConnected).map((element) => element.outerHTML)).toEqual([]);

    // A mesma página montada só no cliente, que é o que quem chega por navegação vê.
    root.unmount();
    mount(page, container, node, false);
    await waitFor(() => expect(container.querySelector("ark-tree")).not.toBeNull());
    await expect(hydrated).toEqual(await structures(container));
  }
};

// O que hidrata depois do primeiro registro (o conteúdo de um `<Suspense>`, o segundo pedaço de um streaming) encontra
// os elementos já montados. Aqui a página é a do Storybook, em que todos estão registrados antes de o React chegar.
export const KeepsWhatWasTypedBeforeHydration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const node = casesPage(WITHOUT_CONTENT);
    const container = document.createElement("div");
    container.innerHTML = serverHtml(node);
    canvasElement.append(container);
    const field = () => container.querySelector('[data-case="input"] input') as HTMLInputElement;
    const input = field();
    await userEvent.type(input, "Bia");
    const hosts = [...container.querySelectorAll("[data-case] > *")];

    const { root, errors, update } = mount(HERE, container, node, true);
    const hydrated = await structures(container);
    await expect(errors).toEqual([]);
    await expect(hosts.filter((host) => !host.isConnected).map((host) => host.outerHTML)).toEqual([]);
    await expect(field()).toBe(input);
    await expect(input.value).toBe("Bia");
    await expect(input).toHaveFocus();

    // Um render depois da hidratação também não apaga o que os elementos desenharam.
    update(casesPage({ ...WITHOUT_CONTENT, input: ["ArkInput", { label: "Apelido", name: "nome" }] }));
    await waitFor(() => expect(container.querySelector('[data-case="input"] label')).toHaveTextContent("Apelido"));
    await expect(field()).toBe(input);
    await expect(input.value).toBe("Bia");
    update(node);
    await waitFor(() => expect(container.querySelector('[data-case="input"] label')).toHaveTextContent("Nome"));

    root.unmount();
    mount(HERE, container, node, false);
    await waitFor(() => expect(container.querySelector("ark-toaster")).not.toBeNull());
    await expect(hydrated).toEqual(await structures(container));
  }
};

// Um wrapper com conteúdo num trecho desses: o elemento já criou os próprios nós, e o React refaz o trecho inteiro. Com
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
    container.innerHTML = serverHtml(node);
    const fromServer = [...container.querySelectorAll("*")];
    canvasElement.append(container);
    // Quem tem conteúdo espera; o campo, que não tem, já funciona dentro dele.
    await expect(container.querySelector('[data-ark="card-heading"]')).toBeNull();
    const [name, nickname] = container.querySelectorAll<HTMLInputElement>('[data-case="card"] input');
    await userEvent.type(name, "Bia");
    await userEvent.type(nickname, "Bi");

    const { root, errors } = mount(HERE, container, node, true);
    await waitFor(() => expect(container.querySelector("[defer-hydration]")).toBeNull());
    const hydrated = await structures(container);
    await expect(errors).toEqual([]);
    await expect(fromServer.filter((element) => !element.isConnected).map((element) => element.outerHTML)).toEqual([]);
    await expect(name).toHaveValue("Bia");
    await expect(nickname).toHaveValue("Bi");
    await expect(nickname).toHaveFocus();

    // Igual à página montada só no cliente, em que ninguém espera.
    root.unmount();
    mount(HERE, container, node, false);
    await waitFor(() => expect(container.querySelector("ark-tree")).not.toBeNull());
    await expect(hydrated).toEqual(await structures(container));
  }
};

// Só os itens de um pai já montado hidratam depois (uma aba num <Suspense>): ele os encontra ainda esperando. Soltos, os de
// dentro primeiro, tudo fica como se ninguém tivesse esperado. É assunto dos elementos: o Vue e o React soltam igual.
export const LateItemsJoinALiveParent = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const html = serverHtml(casesPage({ ...WITHOUT_CONTENT, ...WITH_CONTENT }));
    const draw = async (late: boolean) => {
      const container = document.createElement("div");
      container.innerHTML = html;
      const items = [...container.querySelectorAll("[data-case] * *")].filter((el) => el.localName.startsWith("ark-"));
      if (late) for (const item of items) item.setAttribute("defer-hydration", "");
      canvasElement.append(container);
      await structures(container);
      for (const item of items.reverse()) item.removeAttribute("defer-hydration");
      const done = await structures(container);
      container.remove();
      return done;
    };
    await expect(await draw(true)).toEqual(await draw(false));
  }
};

// Os campos aceitam conteúdo (um ícone no começo, o rótulo da caixa). Se ele só chega depois da hidratação, entra ao lado
// do que o elemento já desenhou, e sai do mesmo jeito.
export const LateContentJoinsTheField = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = (prefix: boolean, label?: string): HydrationNode => [
      "main",
      {},
      [
        ["ArkInput", { label: "Preço", name: "preco" }, prefix ? [["span", { slot: "prefix" }, ["R$"]]] : []],
        ["ArkCheckbox", { name: "aceite" }, label ? [label] : []]
      ]
    ];
    const container = document.createElement("div");
    container.innerHTML = serverHtml(page(false));
    canvasElement.append(container);
    const input = container.querySelector("ark-input input") as HTMLInputElement;
    await userEvent.type(input, "10");
    const checkbox = container.querySelector("ark-checkbox") as HTMLElement;

    const { errors, update } = mount(HERE, container, page(false), true);
    await structures(container);
    await expect(errors).toEqual([]);
    await expect(container.querySelector("ark-input input")).toBe(input);

    for (const label of ["Aceito", "Aceito os termos"]) {
      update(page(true, label));
      await waitFor(() => expect(checkbox).toHaveTextContent(label));
      await expect(container.querySelector('ark-input [slot="prefix"]')).toHaveTextContent("R$");
      await expect(container.querySelector("ark-input input")).toBe(input);
      await expect(input.value).toBe("10");
    }
    update(page(false));
    await waitFor(() => expect(checkbox).toHaveTextContent(""));
    await expect(container.querySelector('ark-input [slot="prefix"]')).toBeNull();
    await expect(container.querySelector("ark-input input")).toBe(input);
  }
};

// Quem escreve o conteúdo por HTML continua dono dele depois da hidratação.
export const HtmlOfTheAppKeepsUpdating = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = (html: string): HydrationNode => ["ArkKbd", { dangerouslySetInnerHTML: { __html: html } }];
    const container = document.createElement("div");
    container.innerHTML = serverHtml(page("<b>Ctrl</b>"));
    canvasElement.append(container);
    const { errors, update } = mount(HERE, container, page("<b>Ctrl</b>"), true);
    await structures(container);
    await expect(errors).toEqual([]);
    update(page("<b>Alt</b>"));
    await waitFor(() => expect(container.querySelector("ark-kbd b")).toHaveTextContent("Alt"));
  }
};
