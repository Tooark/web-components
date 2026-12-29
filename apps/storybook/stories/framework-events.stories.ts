import type { ArkSelectOption } from "@tooark/core";
import {
  ArkAlert as ReactArkAlert,
  ArkButton as ReactArkButton,
  ArkCheckbox as ReactArkCheckbox,
  ArkCommandItem as ReactArkCommandItem,
  ArkCommandPalette as ReactArkCommandPalette,
  ArkDialog as ReactArkDialog,
  ArkDrawer as ReactArkDrawer,
  ArkInput as ReactArkInput,
  ArkMenu as ReactArkMenu,
  ArkMenuItem as ReactArkMenuItem,
  ArkNav as ReactArkNav,
  ArkNavItem as ReactArkNavItem,
  ArkPopover as ReactArkPopover,
  ArkRadio as ReactArkRadio,
  ArkSelect as ReactArkSelect,
  ArkSwitch as ReactArkSwitch,
  ArkTab as ReactArkTab,
  ArkTabs as ReactArkTabs,
  ArkTime as ReactArkTime,
  ArkToggle as ReactArkToggle,
  ArkToggleGroup as ReactArkToggleGroup
} from "@tooark/react";
import {
  ArkAlert as VueArkAlert,
  ArkButton as VueArkButton,
  ArkCheckbox as VueArkCheckbox,
  ArkCommandItem as VueArkCommandItem,
  ArkCommandPalette as VueArkCommandPalette,
  ArkInput as VueArkInput,
  ArkMenu as VueArkMenu,
  ArkMenuItem as VueArkMenuItem,
  ArkNav as VueArkNav,
  ArkNavItem as VueArkNavItem,
  ArkRadio as VueArkRadio,
  ArkSelect as VueArkSelect,
  ArkSwitch as VueArkSwitch,
  ArkTab as VueArkTab,
  ArkTabs as VueArkTabs,
  ArkTime as VueArkTime,
  ArkToggle as VueArkToggle,
  ArkToggleGroup as VueArkToggleGroup
} from "@tooark/vue";
import { createElement, type ReactNode, StrictMode, Suspense, use, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expectOwnFieldEvents } from "./field-events";

// O que os wrappers React e Vue entregam ao app: só o evento do próprio elemento, uma vez, também com a tela escondida
// por um <Suspense>; e uma prop que volta a `undefined` some, como numa tag nativa. Também a tag crua montada antes do
// registro. O par do Angular está em framework-angular.stories.ts.
const meta = {
  title: "Integration/Framework Events",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

const OPTIONS: ArkSelectOption[] = [
  { value: "dias", label: "dias" },
  { value: "semanas", label: "semanas" }
];

/** O handler de cada elemento da cena de field-events.ts. O `detail` de um evento nativo é `undefined`. */
function logger(log: string[]) {
  return (tag: string) =>
    (event: Event): void => {
      if (event.type === "ark-navigate") event.preventDefault();
      log.push(`${tag}:${JSON.stringify((event as CustomEvent).detail)}`);
    };
}

function mountPoint(canvasElement: HTMLElement): HTMLElement {
  const host = document.createElement("div");
  canvasElement.append(host);
  return host;
}

function reactRoot(host: HTMLElement, errors: unknown[]): (node: ReactNode) => Root {
  const root = createRoot(host, {
    onUncaughtError: (error) => errors.push(error),
    onCaughtError: (error) => errors.push(error)
  });
  return (node) => {
    flushSync(() => root.render(node));
    return root;
  };
}

// Um ArkSelect no rótulo de um ArkCheckbox chamava o onChange do checkbox com o `detail` do select, e num app que guarda
// `event.detail.checked` a opção se desmarcava; nas ações das abas, o painel aberto sumia.
export const ReactFieldEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const on = logger(log);
    const child = createElement("span", { key: "child", "data-child": "" }, "a cada");
    const select = createElement(ReactArkSelect, { key: "select", "aria-label": "Unidade", options: OPTIONS });
    const input = createElement(ReactArkInput, { key: "input", "aria-label": "Quantidade" });
    const label = [child, select, input];

    const root = reactRoot(
      mountPoint(canvasElement),
      errors
    )([
      createElement(ReactArkCheckbox, { key: "checkbox", onChange: on("ark-checkbox") }, label),
      createElement(ReactArkSwitch, { key: "switch", onChange: on("ark-switch") }, label),
      createElement(ReactArkRadio, { key: "radio", value: "r", onChange: on("ark-radio") }, label),
      createElement(
        ReactArkToggleGroup,
        { key: "group", "aria-label": "Vista", value: "a", onChange: on("ark-toggle-group") },
        createElement(ReactArkToggle, { value: "a" }, child),
        createElement(ReactArkToggle, { value: "b" }, "B"),
        input
      ),
      createElement(ReactArkToggle, { key: "toggle", onChange: on("ark-toggle") }, child),
      createElement(
        ReactArkTabs,
        { key: "tabs", label: "Seções", value: "a", onChange: on("ark-tabs") },
        createElement(ReactArkTab, { value: "a" }, child),
        createElement(ReactArkTab, { value: "b" }, "B"),
        createElement("div", { slot: "actions" }, createElement(ReactArkSwitch, { label: "Tudo" }), select, input)
      ),
      createElement(
        ReactArkAlert,
        { key: "alert", dismissible: true, onDismiss: on("ark-alert") },
        child,
        createElement(ReactArkAlert, { dismissible: true, onDismiss: () => log.push("inner") }, "Interno")
      ),
      createElement(
        ReactArkNav,
        { key: "nav", label: "Principal", onNavigate: on("ark-nav") },
        createElement(ReactArkNavItem, { label: "Início", value: "inicio", href: "#inicio" }),
        createElement(ReactArkButton, { href: "#novo" }, "Novo")
      ),
      createElement("button", { key: "more", type: "button", id: "react-field-events-more" }, "Mais"),
      createElement(
        ReactArkMenu,
        { key: "menu", htmlFor: "react-field-events-more", "aria-label": "Mais", onSelect: on("ark-menu") },
        createElement(ReactArkMenuItem, { value: "copy" }, "Duplicar")
      ),
      createElement(
        ReactArkCommandPalette,
        { key: "palette", label: "Comandos", onSelect: on("ark-command-palette") },
        createElement(ReactArkCommandItem, { value: "a" }, "Alpha")
      )
    ]);
    await expect(errors).toEqual([]);
    await expectOwnFieldEvents(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueFieldEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const on = logger(log);
    const child = () => h("span", { "data-child": "" }, "a cada");
    const select = () => h(VueArkSelect, { "aria-label": "Unidade", options: OPTIONS });
    const input = () => h(VueArkInput, { "aria-label": "Quantidade" });
    const label = () => [child(), select(), input()];

    const app = createApp({
      render: () =>
        h("div", [
          h(VueArkCheckbox, { onChange: on("ark-checkbox") }, label),
          h(VueArkSwitch, { onChange: on("ark-switch") }, label),
          h(VueArkRadio, { value: "r", onChange: on("ark-radio") }, label),
          h(VueArkToggleGroup, { "aria-label": "Vista", value: "a", onChange: on("ark-toggle-group") }, () => [
            h(VueArkToggle, { value: "a" }, child),
            h(VueArkToggle, { value: "b" }, () => "B"),
            input()
          ]),
          h(VueArkToggle, { onChange: on("ark-toggle") }, child),
          h(VueArkTabs, { label: "Seções", value: "a", onChange: on("ark-tabs") }, () => [
            h(VueArkTab, { value: "a" }, child),
            h(VueArkTab, { value: "b" }, () => "B"),
            h("div", { slot: "actions" }, [h(VueArkSwitch, { label: "Tudo" }), select(), input()])
          ]),
          h(VueArkAlert, { dismissible: true, onArkDismiss: on("ark-alert") }, () => [
            child(),
            h(VueArkAlert, { dismissible: true, onArkDismiss: () => log.push("inner") }, () => "Interno")
          ]),
          h(VueArkNav, { label: "Principal", onArkNavigate: on("ark-nav") }, () => [
            h(VueArkNavItem, { label: "Início", value: "inicio", href: "#inicio" }),
            h(VueArkButton, { href: "#novo" }, () => "Novo")
          ]),
          h("button", { type: "button", id: "vue-field-events-more" }, "Mais"),
          h(VueArkMenu, { for: "vue-field-events-more", "aria-label": "Mais", onArkSelect: on("ark-menu") }, () => [
            h(VueArkMenuItem, { value: "copy" }, () => "Duplicar")
          ]),
          h(VueArkCommandPalette, { label: "Comandos", onArkSelect: on("ark-command-palette") }, () => [
            h(VueArkCommandItem, { value: "a" }, () => "Alpha")
          ])
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectOwnFieldEvents(host, log);
    app.unmount();
    await expect(problems).toEqual([]);
  }
};

// A primeira tela de um app: o React cria a tag e liga o listener antes de o elemento ser registrado, e a ordem dos
// listeners se inverte (o do wrapper vem antes do que consolida o evento do item). Cada escolha chegava em dobro. Um
// documento sem janela não tem registro de elementos: o que nasce nele só é registrado ao entrar na página.
export const ReactSelectOnceBeforeRegistration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const on = logger(log);
    const onMenu = on("ark-menu");
    const onPalette = on("ark-command-palette");
    const host = document.implementation.createHTMLDocument("").createElement("div");
    const root = reactRoot(
      host,
      errors
    )([
      createElement("button", { key: "more", type: "button", id: "react-first-screen-more" }, "Mais"),
      createElement(
        ReactArkMenu,
        { key: "menu", htmlFor: "react-first-screen-more", "aria-label": "Mais", onSelect: onMenu },
        createElement(ReactArkMenuItem, { value: "copy" }, "Duplicar")
      ),
      createElement(
        ReactArkCommandPalette,
        { key: "palette", label: "Comandos", onSelect: onPalette },
        createElement(ReactArkCommandItem, { value: "a" }, "Alpha")
      )
    ]);
    const menu = host.querySelector("ark-menu") as HTMLElement;
    await expect(menu instanceof (customElements.get("ark-menu") as CustomElementConstructor)).toBe(false);
    canvasElement.append(host);
    await expect(menu instanceof (customElements.get("ark-menu") as CustomElementConstructor)).toBe(true);

    await userEvent.click(within(canvasElement).getByRole("button", { name: "Mais" }));
    await userEvent.click(await within(canvasElement).findByRole("menuitem", { name: "Duplicar" }));
    await expect(log).toEqual(['ark-menu:{"value":"copy"}']);
    log.length = 0;
    (host.querySelector("ark-command-palette") as HTMLElement & { show(): void }).show();
    await userEvent.click(await within(canvasElement).findByRole("option", { name: "Alpha" }));
    await waitFor(() => expect(log).toEqual(['ark-command-palette:{"value":"a"}']));
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

/** Uma tag ainda sem registro, com a classe de uma já registrada. Uma classe só se registra uma vez: daí a subclasse. */
function lateTag(tag: string): { name: string; define(): void } {
  let run = 1;
  while (customElements.get(`${tag}-late-${run}`)) run++;
  const name = `${tag}-late-${run}`;
  const Registered = customElements.get(tag) as CustomElementConstructor;
  return { name, define: () => customElements.define(name, class extends Registered {}) };
}

// A mesma primeira tela com a tag crua, sem o wrapper, que é o que o README da raiz promete a quem registra depois de
// montar: a lista gravada como propriedade (JavaScript direto e `.prop` do Vue) ou como texto JSON (React) aparece, e o
// diálogo com `open` falso fica fechado. O binding comum dos dois grava texto numa tag desconhecida, e aí a lista já se
// perdeu quando o elemento chega.
export const RawTagBeforeRegistration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const select = lateTag("ark-select");
    const dialog = lateTag("ark-dialog");

    const plain = mountPoint(canvasElement);
    const plainSelect = document.createElement(select.name);
    const plainDialog = document.createElement(dialog.name);
    Object.assign(plainSelect, { ariaLabel: "Unidade", options: OPTIONS });
    Object.assign(plainDialog, { ariaLabel: "Aviso", open: false });
    plain.append(plainSelect, plainDialog);

    const vue = mountPoint(canvasElement);
    const app = createApp({
      render: () => [
        h(select.name, { "aria-label": "Unidade", ".options": OPTIONS }),
        h(dialog.name, { "aria-label": "Aviso", ".open": false })
      ]
    });
    app.config.warnHandler = (message) => errors.push(message);
    app.mount(vue);

    const react = mountPoint(canvasElement);
    const root = reactRoot(
      react,
      errors
    )([
      createElement(select.name, { key: "select", "aria-label": "Unidade", options: JSON.stringify(OPTIONS) }),
      createElement(dialog.name, { key: "dialog", "aria-label": "Aviso", open: false })
    ]);

    await expect(canvasElement.querySelector("select")).toBeNull();
    select.define();
    dialog.define();
    for (const [way, host] of Object.entries({ plain, vue, react })) {
      const values = Array.from(host.querySelectorAll("option"), (option) => option.value);
      const open = host.querySelector(dialog.name)?.matches(":popover-open");
      await expect({ way, values, open }).toEqual({ way, values: ["dias", "semanas"], open: false });
    }
    app.unmount();
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

const PANELS = ["dialog", "drawer", "palette", "popover", "menu"] as const;

/** Os cinco painéis dentro de um <Suspense>; `data` pendente faz a tela voltar a esperar. */
function PanelsScreen({ data, log }: { data: Promise<string>; log: string[] }): ReactNode {
  const [open, setOpen] = useState<string | null>(null);
  const panel = (name: string) => ({
    key: name,
    open: open === name,
    onOpen: (): void => {
      log.push(`${name}:open`);
      setOpen(name);
    },
    onClose: (): void => {
      log.push(`${name}:close`);
      setOpen(null);
    }
  });
  return createElement("div", null, [
    createElement("output", { key: "data" }, use(data)),
    ...PANELS.map((name) =>
      createElement("button", { key: `open-${name}`, type: "button", onClick: () => setOpen(name) }, `abrir ${name}`)
    ),
    createElement(ReactArkDialog, { ...panel("dialog"), label: "Diálogo" }, "Corpo"),
    createElement(ReactArkDrawer, { ...panel("drawer"), label: "Gaveta" }, "Corpo"),
    createElement(
      ReactArkCommandPalette,
      { ...panel("palette"), label: "Comandos" },
      createElement(ReactArkCommandItem, { value: "a" }, "Alpha")
    ),
    createElement("button", { key: "for-popover", type: "button", id: "react-suspense-popover" }, "NAT"),
    createElement(ReactArkPopover, { ...panel("popover"), htmlFor: "react-suspense-popover" }, "Verbete"),
    createElement("button", { key: "for-menu", type: "button", id: "react-suspense-menu" }, "Ações"),
    createElement(
      ReactArkMenu,
      { ...panel("menu"), htmlFor: "react-suspense-menu", "aria-label": "Ações" },
      createElement(ReactArkMenuItem, { value: "copy" }, "Duplicar")
    )
  ]);
}

// Um <Suspense> que volta a esperar esconde a tela, mas deixa os elementos na página: o Esc fecha o painel escondido, e
// o app precisa saber, senão o estado fica em "aberto" e o botão de abrir não faz mais nada.
export const ReactPanelClosedWhileSuspended = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const render = reactRoot(mountPoint(canvasElement), errors);
    const screen = (data: Promise<string>): ReactNode =>
      createElement(
        StrictMode,
        null,
        createElement(
          Suspense,
          { fallback: createElement("p", null, "Carregando") },
          createElement(PanelsScreen, { data, log })
        )
      );
    const canvas = within(canvasElement);
    // O popover e o menu são do navegador, que os fecha com o Esc ou um clique fora; uma tecla simulada não chega nele.
    const dismiss = async (name: string): Promise<void> => {
      if (name === "popover" || name === "menu") {
        canvasElement.querySelector<HTMLElement>(`ark-${name}`)?.hidePopover();
      } else await userEvent.keyboard("{Escape}");
    };
    let root = render(screen(Promise.resolve("dados 0")));
    await canvas.findByText("dados 0");

    for (const [index, name] of PANELS.entries()) {
      const text = `dados ${index + 1}`;
      log.length = 0;
      await userEvent.click(canvas.getByRole("button", { name: `abrir ${name}` }));
      await waitFor(() => expect(log, name).toEqual([`${name}:open`]));

      let resolve: (value: string) => void = () => {};
      root = render(screen(new Promise<string>((done) => (resolve = done))));
      await canvas.findByText("Carregando");
      await dismiss(name);
      await waitFor(() =>
        expect(log, `${name}: fechado com a tela escondida`).toEqual([`${name}:open`, `${name}:close`])
      );

      resolve(text);
      await canvas.findByText(text);
      await userEvent.click(canvas.getByRole("button", { name: `abrir ${name}` }));
      await waitFor(() =>
        expect(log, `${name}: abre de novo`).toEqual([`${name}:open`, `${name}:close`, `${name}:open`])
      );
      await dismiss(name);
      await waitFor(() => expect(log.length, `${name}: fecha uma vez`).toBe(4));
    }
    await expect(errors).toEqual([]);
    root.unmount();
  }
};

// O handler chamado é o do último render, e nenhum depois de desmontar.
export const ReactPanelCallsTheLatestHandler = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const render = reactRoot(mountPoint(canvasElement), errors);
    const dialog = (onClose?: () => void): ReactNode => createElement(ReactArkDialog, { label: "Editar", onClose });
    render(dialog(() => log.push("primeiro")));
    render(dialog(() => log.push("segundo")));
    const el = canvasElement.querySelector("ark-dialog") as HTMLElement & { show(): void; close(): void };
    el.show();
    el.close();
    await waitFor(() => expect(log).toEqual(["segundo"]));
    render(dialog());
    el.show();
    el.close();
    await waitFor(() => expect(el).not.toHaveAttribute("data-ark-state"));
    const root = render(dialog(() => log.push("terceiro")));
    root.unmount();
    el.dispatchEvent(new CustomEvent("ark-close"));
    await expect(log).toEqual(["segundo"]);
    await expect(errors).toEqual([]);
  }
};

// O React 19 grava `undefined` na propriedade, e as do navegador transformam o valor em texto: a dica do botão virava
// "undefined", o idioma também, e `translate="no"` virava "yes" já na montagem. Como numa tag nativa, a prop ausente
// não deixa atributo.
export const ReactGlobalPropsBackToUndefined = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(mountPoint(canvasElement), errors);
    const props = {
      id: "salvar",
      title: "Preencha o nome",
      lang: "pt-BR",
      dir: "rtl",
      slot: "footer",
      accessKey: "s",
      inputMode: "numeric",
      enterKeyHint: "send",
      translate: "no",
      draggable: true
    } as const;
    const read = (el: Element) => Object.keys(props).map((name) => `${name}=${el.getAttribute(name)}`);
    const pair = (on: boolean, gone = false): void => {
      const values = on ? props : gone ? {} : Object.fromEntries(Object.keys(props).map((name) => [name, undefined]));
      render([
        createElement(ReactArkButton, { key: "ark", ...values }, "Salvar"),
        createElement("button", { key: "native", type: "button", ...values }, "Salvar")
      ]);
    };

    pair(true);
    const ark = canvasElement.querySelector("ark-button") as HTMLElement;
    const native = canvasElement.querySelector("button") as HTMLElement;
    await expect(read(ark)).toEqual(read(native));
    await expect(ark).toHaveAttribute("translate", "no");
    for (const gone of [false, true]) {
      pair(false, gone);
      await expect(read(ark).filter((entry) => !entry.endsWith("=null"))).toEqual([]);
      pair(true);
      await expect(read(ark)).toEqual(read(native));
    }
    // Com a dica de volta a `undefined` o nome continua sendo o do conteúdo.
    pair(false);
    await expect(within(canvasElement).getAllByRole("button", { name: "Salvar" })).toHaveLength(2);
    await expect(ark.title).toBe("");
    await expect(errors).toEqual([]);
  }
};

// `null` é o que uma API devolve para a data que ainda não existe: virava 1970 ("há 57 anos").
export const TimeWithoutDate = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(mountPoint(canvasElement), errors);
    const instant = new Date(Date.now() - 2 * 3600000);
    const vueDate = shallowRef<Date | null>(null);
    const app = createApp({ render: () => h(VueArkTime, { datetime: vueDate.value, lang: "pt-BR" }) });
    app.config.warnHandler = (message) => errors.push(message);
    const react = (datetime: Date | null): Root =>
      render(createElement(ReactArkTime, { datetime, lang: "pt-BR" }) as ReactNode);
    let root = react(null);
    app.mount(mountPoint(canvasElement));
    const texts = () => Array.from(canvasElement.querySelectorAll("ark-time")).map((el) => el.textContent?.trim());

    await expect(texts()).toEqual(["", ""]);
    root = react(instant);
    vueDate.value = instant;
    await nextTick();
    await expect(texts()).toEqual(["há 2 horas", "há 2 horas"]);
    root = react(null);
    vueDate.value = null;
    await nextTick();
    await expect(texts()).toEqual(["", ""]);
    await expect(canvasElement.querySelector("ark-time[datetime]")).toBeNull();
    await expect(errors).toEqual([]);
    root.unmount();
    app.unmount();
  }
};
