import type { ArkButton, ArkDialog, ArkMenu } from "@tooark/web-components";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";

const meta = {
  title: "Core/Keyboard",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Teclas que valem uma vez só: Enter e Espaço clicam o elemento em que foram apertadas, como num `<button>` nativo, e as que ainda são da composição de texto (IME) não viram comando."
      }
    }
  }
};

export default meta;

function mount(html: string): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "grid justify-items-start gap-3";
  wrap.innerHTML = html;
  return wrap;
}

const isOpen = (el: Element): boolean => el.matches(":popover-open");

// O Espaço que escolhe um item devolve o foco ao gatilho (ou o leva ao diálogo que o item abre) com a tecla ainda
// apertada: soltar a tecla ali não pode clicar o botão que acabou de receber o foco.
export const SpaceOnMenuItemActsOnce = {
  render: () =>
    mount(`
      <ark-button id="kb-trigger">Ações</ark-button>
      <ark-menu for="kb-trigger">
        <ark-menu-item value="rename">Renomear</ark-menu-item>
        <ark-menu-item value="delete">Excluir</ark-menu-item>
      </ark-menu>
      <ark-dialog label="Excluir o projeto?" hide-close>
        <ark-button data-confirm>Excluir</ark-button>
        <ark-button>Cancelar</ark-button>
      </ark-dialog>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger = canvasElement.querySelector("ark-button") as ArkButton;
    const menu = canvasElement.querySelector("ark-menu") as ArkMenu;
    const dialog = canvasElement.querySelector("ark-dialog") as ArkDialog;
    const confirm = canvasElement.querySelector("[data-confirm]") as ArkButton;
    const [rename, remove] = Array.from(menu.querySelectorAll<HTMLElement>("ark-menu-item"));
    const log: string[] = [];
    menu.addEventListener("ark-select", (event) => {
      const { value } = (event as CustomEvent<{ value: string }>).detail;
      log.push(value);
      if (value === "delete") dialog.show();
    });
    trigger.addEventListener("click", () => log.push("trigger"));
    confirm.addEventListener("click", () => log.push("confirm"));

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(rename).toHaveFocus());
    await userEvent.keyboard(" ");
    await expect(trigger).toHaveFocus();
    await waitFor(() => expect(isOpen(menu)).toBe(false));
    await expect(log).toEqual(["rename"]);

    // No próprio gatilho o Espaço continua abrindo, com um clique só.
    await userEvent.keyboard(" ");
    await waitFor(() => expect(rename).toHaveFocus());
    await expect(log).toEqual(["rename", "trigger"]);

    await userEvent.keyboard("{ArrowDown}");
    await expect(remove).toHaveFocus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(confirm).toHaveFocus());
    await expect(isOpen(dialog)).toBe(true);
    await expect(log).toEqual(["rename", "trigger", "delete"]);
    dialog.close();
  }
};

// Um `onClick` do app vale também pelo teclado: Enter e Espaço geram um clique e um evento próprio por tecla.
export const EnterAndSpaceClickTheHost = {
  render: () =>
    mount(`
      <ark-button data-case="click">Botão</ark-button>
      <ark-toggle data-case="change">Alternar</ark-toggle>
      <ark-nav label="Principal"><ark-nav-item data-case="ark-navigate" id="kb-account" label="Conta"></ark-nav-item></ark-nav>
      <ark-tabs value="b"><ark-tab data-case="change" value="a">A</ark-tab><ark-tab value="b">B</ark-tab></ark-tabs>
      <ark-menu><ark-menu-item data-case="ark-select" value="x">Item</ark-menu-item></ark-menu>
      <ark-popover for="kb-account" label="Conta"><p>Detalhes da conta</p></ark-popover>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as ArkMenu;
    const tabs = canvasElement.querySelector("ark-tabs") as HTMLElement & { value: string };
    for (const el of Array.from(canvasElement.querySelectorAll<HTMLElement>("[data-case]"))) {
      const own = el.dataset.case as string;
      const log: string[] = [];
      el.addEventListener("click", () => log.push("click"));
      if (own !== "click") el.addEventListener(own, () => log.push(own));
      for (const key of ["{Enter}", " "]) {
        if (menu.contains(el)) menu.openAt(8, 8);
        if (tabs.contains(el)) tabs.value = "b";
        log.length = 0;
        el.focus();
        await expect(el).toHaveFocus();
        await userEvent.keyboard(key);
        await expect(log.filter((name) => name === "click")).toHaveLength(1);
        if (own !== "click") await expect(log.filter((name) => name === own)).toHaveLength(1);
      }
    }

    // Um painel com `for` num item sem link abre e fecha pelo teclado.
    const popover = canvasElement.querySelector("ark-popover") as HTMLElement;
    const item = canvasElement.querySelector("#kb-account") as HTMLElement;
    for (const key of ["{Enter}", " "]) {
      if (isOpen(popover)) popover.hidePopover();
      await waitFor(() => expect(isOpen(popover)).toBe(false));
      item.focus();
      await userEvent.keyboard(key);
      await waitFor(() => expect(isOpen(popover)).toBe(true));
    }
    popover.hidePopover();
  }
};

// Quem segura o Enter no botão que abre um menu ou a paleta não escolhe a primeira opção: a tecla repetida só vale onde
// ela começou. E soltar ali um Espaço apertado noutro lugar também não escolhe.
export const HeldKeyDoesNotChoose = {
  render: () =>
    mount(`
      <ark-button id="kb-held">Abrir</ark-button>
      <ark-menu for="kb-held"><ark-menu-item value="a">Primeiro</ark-menu-item></ark-menu>
      <ark-command-palette label="Comandos"><ark-command-item value="b">Primeiro comando</ark-command-item></ark-command-palette>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const button = canvasElement.querySelector("ark-button") as ArkButton;
    const menu = canvasElement.querySelector("ark-menu") as ArkMenu;
    const item = menu.querySelector("ark-menu-item") as HTMLElement;
    const palette = canvasElement.querySelector("ark-command-palette") as HTMLElement & { show(): void; close(): void };
    const chosen: string[] = [];
    canvasElement.addEventListener("ark-select", (event) =>
      chosen.push((event as CustomEvent<{ value: string }>).detail.value)
    );

    button.focus();
    fireEvent.keyDown(button, { key: "Enter" });
    await waitFor(() => expect(item).toHaveFocus());
    fireEvent.keyDown(item, { key: "Enter", repeat: true });
    fireEvent.keyUp(item, { key: " " });
    await expect(chosen).toEqual([]);
    await expect(isOpen(menu)).toBe(true);
    menu.hide();

    palette.show();
    const field = within(palette).getByRole("combobox");
    await waitFor(() => expect(field).toHaveFocus());
    fireEvent.keyDown(field, { key: "Enter", repeat: true });
    await expect(chosen).toEqual([]);
    fireEvent.keyDown(field, { key: "Enter" });
    await expect(chosen).toEqual(["b"]);
  }
};

// Quem escreve em japonês, chinês ou coreano confirma a palavra com Enter e a cancela com Esc: enquanto a composição
// não acaba, a tecla é do editor de texto. O Safari entrega esse Enter depois do fim dela, só com o `keyCode` 229.
export const ComposingKeysStayWithTheField = {
  render: () =>
    mount(`
      <ark-command-palette label="Comandos"><ark-command-item value="x">Primeiro</ark-command-item></ark-command-palette>
      <ark-dialog label="Diálogo"><input aria-label="No diálogo"></ark-dialog>
      <ark-drawer label="Gaveta"><input aria-label="Na gaveta"></ark-drawer>
      <ark-popover label="Painel"><input aria-label="No painel"></ark-popover>
      <ark-combobox label="Pessoa" options='[{"value":"ana","label":"Ana"}]'></ark-combobox>
      <ark-kv-editor label="Cabeçalhos" rows='[{"id":"1","key":"a","value":"b"}]'></ark-kv-editor>
      <ark-data-view label="Pedidos" searchable></ark-data-view>
      <ark-datepicker input mode="date" label="Data" value="2026-05-10" lang="pt"></ark-datepicker>
      <form><ark-input label="Nome"></ark-input><ark-input label="Cidade"></ark-input><ark-button type="submit">Enviar</ark-button></form>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const $ = <T extends Element>(selector: string): T => canvasElement.querySelector(selector) as T;
    /** Aperta a tecla e diz se algum componente a consumiu. */
    const press = (field: Element, key: string, composing?: "isComposing" | "keyCode"): boolean => {
      const event = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
        composed: true,
        isComposing: composing === "isComposing"
      });
      if (composing === "keyCode") Object.defineProperty(event, "keyCode", { value: 229 });
      return !field.dispatchEvent(event);
    };
    /** Com a composição em curso ninguém consome a tecla; fora dela, a mesma tecla faz o que sempre fez. */
    const check = async (field: Element, key: string, acted: () => boolean): Promise<void> => {
      const name = Array.from(canvasElement.querySelectorAll("*")).find(
        (el) => el.localName.startsWith("ark-") && el.contains(field)
      )?.localName;
      const taken = [press(field, key, "isComposing"), press(field, key, "keyCode"), acted()];
      await expect(`${name}: ${taken}`).toBe(`${name}: false,false,false`);
      press(field, key);
      await waitFor(() => expect(`${name}: ${acted()}`).toBe(`${name}: true`));
    };

    type Overlay = HTMLElement & { show(): void };
    for (const name of ["ark-command-palette", "ark-dialog", "ark-drawer", "ark-popover"]) {
      const overlay = $<Overlay>(name);
      overlay.show();
      const field = overlay.querySelector("input") as HTMLInputElement;
      await waitFor(() => expect(field).toBeVisible());
      field.focus();
      await check(field, "Escape", () => !isOpen(overlay));
    }

    const palette = $<Overlay>("ark-command-palette");
    let selected = 0;
    palette.addEventListener("ark-select", () => selected++);
    palette.show();
    await check(palette.querySelector("input") as HTMLInputElement, "Enter", () => selected > 0);

    const combobox = $<HTMLElement & { value: string; inputElement: HTMLInputElement }>("ark-combobox");
    await userEvent.type(combobox.inputElement, "an");
    await check(combobox.inputElement, "Enter", () => combobox.value === "ana");

    const editor = $<HTMLElement>("ark-kv-editor");
    let added = 0;
    editor.addEventListener("ark-add", () => added++);
    await check(editor.querySelector('[data-ark-field="value"] input') as HTMLInputElement, "Enter", () => added > 0);

    const view = $<HTMLElement>("ark-data-view");
    const search = view.querySelector('[data-ark-chrome="search"] input') as HTMLInputElement;
    let searches = 0;
    view.addEventListener("ark-query-change", () => searches++);
    fireEvent.input(search, { target: { value: "ab" } });
    await check(search, "Enter", () => searches > 0);

    const date = $<HTMLElement>("ark-datepicker").querySelector("input") as HTMLInputElement;
    fireEvent.input(date, { target: { value: "25/1" } });
    await check(date, "Enter", () => date.value === "10/05/2026");

    const form = $<HTMLFormElement>("form");
    let submits = 0;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits++;
    });
    await check(form.querySelector("input") as HTMLInputElement, "Enter", () => submits > 0);
  }
};
