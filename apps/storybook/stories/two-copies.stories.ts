import { closePopover, isScrollLocked, lockScroll, trapFocus, unlockScroll } from "@tooark/core";
import { ArkButton, type ArkElementClass, registerTooarkElements } from "@tooark/web-components";
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test";
import { openFreshPage } from "./fresh-page";

// Duas cópias da biblioteca na mesma página: duas versões instaladas, ou a mesma em ESM e em CJS. Um `?second` no
// endereço faz o navegador avaliar o módulo de novo, com variáveis próprias. O que ele importa continua sendo da
// primeira cópia, então cada story pega a segunda cópia do módulo que guarda o estado conferido.
const meta = {
  title: "Integration/Two Copies",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

type Overlay = Pick<
  typeof import("@tooark/core"),
  "closePopover" | "lockScroll" | "openPopover" | "trapFocus" | "unlockScroll"
>;

const overlay = import.meta.glob<Partial<Overlay>>(
  "../../../packages/core/src/overlay/{focus-trap,popover,scroll-lock}.ts",
  { query: "?second" }
);

/** A segunda cópia das funções de overlay do core. */
async function secondCopy(): Promise<Overlay> {
  const modules = await Promise.all(Object.values(overlay).map((load) => load()));
  return Object.assign({}, ...modules);
}

function button(text: string): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = text;
  return el;
}

/** Um painel do app, aberto como popover, com dois botões. */
function panel(name: string): HTMLElement {
  const el = document.createElement("div");
  el.popover = "manual";
  el.append(button(`${name} 1`), button(`${name} 2`));
  return el;
}

const renderPanels = (): HTMLElement => {
  const root = document.createElement("div");
  root.append(button("Abrir"), panel("Diálogo"), panel("Gaveta"));
  return root;
};

const panelsOf = (canvasElement: HTMLElement) => {
  const [dialog, drawer] = canvasElement.querySelectorAll<HTMLElement>("[popover]");
  return {
    opener: canvasElement.querySelector("button") as HTMLButtonElement,
    dialog,
    drawer,
    dialogButtons: Array.from(dialog.querySelectorAll("button")),
    drawerButtons: Array.from(drawer.querySelectorAll("button"))
  };
};

// Fechados fora de ordem, a página terminava sem rolar: cada cópia devolvia o que tinha encontrado ao travar.
export const OneScrollLock = {
  render: () => document.createElement("div"),
  play: async () => {
    const second = await secondCopy();
    await expect(second.lockScroll).not.toBe(lockScroll);
    const root = document.documentElement;
    const [dialog, drawer] = [{}, {}];
    try {
      lockScroll(dialog);
      second.lockScroll(drawer);
      unlockScroll(dialog);
      await expect(root.style.overflow).toBe("hidden");
      second.unlockScroll(drawer);
      await expect(root.style.overflow).toBe("");
      await expect(isScrollLocked()).toBe(false);

      // Trocados no mesmo passo: o que abre trava antes de o outro soltar.
      second.lockScroll(drawer);
      lockScroll(dialog);
      second.unlockScroll(drawer);
      await expect(isScrollLocked()).toBe(true);
      unlockScroll(dialog);
      await expect(root.style.overflow).toBe("");
    } finally {
      unlockScroll(dialog);
      second.unlockScroll(drawer);
      root.style.overflow = "";
    }
  }
};

// Com um painel de cada cópia aberto, os dois disputavam o foco até o navegador parar a recursão, o de baixo recebia o
// clique, e o Esc com o foco na página não era de nenhum.
export const OneFocusTrap = {
  render: renderPanels,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const second = await secondCopy();
    await expect(second.trapFocus).not.toBe(trapFocus);
    const { opener, dialog, drawer, dialogButtons, drawerButtons } = panelsOf(canvasElement);
    const escapes: HTMLElement[] = [];
    for (const el of [dialog, drawer]) {
      el.addEventListener("keydown", (event) => event.key === "Escape" && escapes.push(el));
    }
    const clicked = fn();
    dialogButtons[1].addEventListener("click", clicked);

    opener.focus();
    dialog.showPopover();
    const releaseDialog = trapFocus(dialog);
    await expect(dialogButtons[0]).toHaveFocus();
    drawer.showPopover();
    const releaseDrawer = second.trapFocus(drawer);
    try {
      await expect(drawerButtons[0]).toHaveFocus();

      // O de baixo não recebe o foco nem o clique.
      dialogButtons[0].focus();
      await expect(drawerButtons[0]).toHaveFocus();
      await userEvent.click(dialogButtons[1]);
      await expect(clicked).not.toHaveBeenCalled();

      // O Esc com o foco na página é do de cima.
      drawerButtons[0].blur();
      await userEvent.keyboard("{Escape}");
      await expect(escapes).toEqual([drawer]);

      // Liberado o de cima, o de baixo volta a prender o foco.
      drawerButtons[0].focus();
      drawer.hidePopover();
      releaseDrawer();
      await waitFor(() => expect(dialogButtons[0]).toHaveFocus());
      opener.focus();
      await expect(dialogButtons[0]).toHaveFocus();
    } finally {
      releaseDrawer();
      dialog.hidePopover();
      releaseDialog();
    }
    await waitFor(() => expect(opener).toHaveFocus());
  }
};

// Um painel na animação de saída ainda está aberto para o navegador, mas já não segura o foco.
export const ClosingPanel = {
  render: renderPanels,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const second = await secondCopy();
    await expect(second.closePopover).not.toBe(closePopover);
    const { dialog, drawer: menu, dialogButtons, drawerButtons: menuButtons } = panelsOf(canvasElement);
    dialog.showPopover();
    const release = trapFocus(dialog);
    try {
      menu.showPopover();
      menuButtons[0].focus();
      await expect(menuButtons[0]).toHaveFocus();
      const closed = second.closePopover(menu, "fade", { duration: 300 });
      menuButtons[1].focus();
      await expect(dialogButtons[0]).toHaveFocus();
      await closed;
      await expect(menu.matches(":popover-open")).toBe(false);
    } finally {
      dialog.hidePopover();
      release();
    }
  }
};

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const PAGE = "./fresh-page-two-copies.ts";

// A paleta reconhecia os itens pela classe, que em cada cópia é outra: não filtrava, e o Enter não escolhia nada.
export const PaletteWithItemsOfTheOtherCopy = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = await openFreshPage(canvasElement, new URL(PAGE, import.meta.url));
    const palette = page.document.createElement("ark-command-palette");
    palette.setAttribute("label", "Comandos");
    palette.toggleAttribute("filter", true);
    const items = ["Abrir projeto", "Baixar arquivo", "Criar tarefa"].map((label) => {
      const item = page.document.createElement("ark-command-item");
      item.setAttribute("value", label);
      item.textContent = label;
      return item;
    });
    palette.append(...items);
    page.document.body.append(palette);
    const { dependencies = [] } = page.customElements.get("ark-command-palette") as unknown as ArkElementClass;
    const itemClass = page.customElements.get("ark-command-item") as unknown as ArkElementClass;
    await expect(dependencies.some((element) => element.tagName === "ark-command-item")).toBe(true);
    await expect(dependencies.includes(itemClass)).toBe(false);

    const chosen: string[] = [];
    palette.addEventListener("ark-select", (event) => chosen.push((event as CustomEvent).detail.value));
    palette.setAttribute("open", "");
    const field = palette.querySelector("input") as HTMLInputElement;
    field.value = "arquivo";
    field.dispatchEvent(new page.Event("input", { bubbles: true }));
    await waitFor(() => expect(items.map((item) => item.hidden)).toEqual([true, false, true]));
    field.dispatchEvent(new page.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    await expect(chosen).toEqual(["Baixar arquivo"]);
  }
};

const VERSION_KEY = Symbol.for("tooark.version");

/** Registra `element` numa página em que a tag dele já é de `owner`. */
function registerOver(owner: unknown, element: ArkElementClass): void {
  // customElements é propriedade própria do window no Chromium: o descritor original volta no fim.
  const original = Object.getOwnPropertyDescriptor(window, "customElements");
  Object.defineProperty(window, "customElements", { value: { get: () => owner }, configurable: true });
  try {
    registerTooarkElements(element);
  } finally {
    if (original) Object.defineProperty(window, "customElements", original);
    else delete (window as unknown as { customElements?: unknown }).customElements;
  }
}

export const WarnsAboutAnotherVersion = {
  render: () => document.createElement("div"),
  play: async () => {
    const warn = spyOn(console, "warn").mockImplementation(() => undefined);
    const mark = Object.getOwnPropertyDescriptor(ArkButton, VERSION_KEY)?.value;
    await expect(mark).toBeTruthy();

    // A própria classe, uma subclasse do app e a outra cópia da mesma versão: nada a dizer.
    registerOver(ArkButton, ArkButton);
    registerOver(class extends ArkButton {}, ArkButton);
    registerOver(Object.assign(class {}, { [VERSION_KEY]: mark }), ArkButton);
    await expect(warn).not.toHaveBeenCalled();

    // Outra versão: um aviso só, com as duas.
    registerOver(Object.assign(class {}, { [VERSION_KEY]: "9.9.9" }), ArkButton);
    registerOver(Object.assign(class {}, { [VERSION_KEY]: "9.9.9" }), ArkButton);
    await expect(warn).toHaveBeenCalledTimes(1);
    await expect(warn.mock.calls[0][0]).toContain(
      `[ark-button] the page also has @tooark/web-components ${mark}, but version 9.9.9 defined this tag first.`
    );
    warn.mockRestore();
  }
};
