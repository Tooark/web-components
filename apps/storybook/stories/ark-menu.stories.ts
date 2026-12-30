import type { ArkIntent, ArkMenuAlign, ArkMenuDirection, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/ArkMenu",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Menu suspenso e de contexto: o host `ark-menu` é o próprio painel (`role="menu"`), aberto como `popover="auto"` (top layer, light dismiss e Esc nativos), e cada `ark-menu-item` é o próprio item (ícone e texto como filhos, `slot="trailing"` ao fim). `ark-menu-group label` agrupa itens com um rótulo (`role="group"`), e as setas atravessam os grupos. O gatilho é referenciado por `for`: o menu escreve aria-* nele, alterna no clique e abre com as setas. `align` e `direction` posicionam a partir do gatilho, com flip quando não cabe; `openAt(x, y)` abre num ponto. Setas, Home, End, a primeira letra de um item, Enter/Espaço e Esc; `disabled-focusable` põe os itens desabilitados no caminho das setas. Emite `ark-select` com `detail: { value }`, `ark-open` e `ark-close`.'
      }
    }
  },
  argTypes: withDocs(
    "ark-menu",
    {
      align: { control: "inline-radio", options: ["start", "end"] },
      direction: { control: "inline-radio", options: ["down", "up"] },
      size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
      theme: { control: "select", options: ["auto", "light", "dark"] }
    },
    { children: ["ark-menu-item", "ark-menu-group"] }
  ),
  args: {
    align: "start",
    direction: "down",
    size: "md",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  align: ArkMenuAlign;
  direction: ArkMenuDirection;
  size: ArkSize;
  theme: ArkTheme;
  testid?: string;
};

type MenuEl = HTMLElement & { show(): void; hide(): void; openAt(x: number, y: number): void };

type ItemSpec = {
  value?: string;
  label?: string;
  intent?: ArkIntent;
  disabled?: boolean;
  checked?: boolean;
  divider?: boolean;
  static?: boolean;
  trailing?: string;
  testid?: string;
};

const USER_MENU: ItemSpec[] = [
  { static: true, label: "Paulo Freitas" },
  { divider: true },
  { value: "rename", label: "Renomear", trailing: "F2", testid: "item-rename" },
  { value: "duplicate", label: "Duplicar", trailing: "Ctrl+D" },
  { value: "share", label: "Compartilhar", disabled: true },
  { value: "pinned", label: "Fixar no topo", checked: true },
  { divider: true },
  { value: "delete", label: "Excluir", intent: "danger", testid: "item-delete" }
];

const ICON =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="7"></circle></svg>';

let seq = 0;

function createItem(spec: ItemSpec): HTMLElement {
  const item = document.createElement("ark-menu-item");
  if (spec.value) item.setAttribute("value", spec.value);
  if (spec.intent) item.setAttribute("intent", spec.intent);
  if (spec.disabled) item.setAttribute("disabled", "");
  if (spec.checked !== undefined) item.setAttribute("checked", spec.checked ? "" : "false");
  if (spec.divider) item.setAttribute("divider", "");
  if (spec.static) item.setAttribute("static", "");
  if (spec.testid) item.setAttribute("testid", spec.testid);
  if (spec.label) {
    if (spec.static) {
      const name = document.createElement("span");
      // Conteúdo do usuário: cor pelo token, que segue o color-scheme do host (tema escuro incluso).
      name.className = "font-medium";
      name.style.color = "var(--ark-color-fg)";
      name.textContent = spec.label;
      const mail = document.createElement("span");
      mail.textContent = "paulo@exemplo.com";
      item.append(name, mail);
    } else {
      item.appendChild(document.createTextNode(spec.label));
    }
  }
  if (spec.trailing) {
    const trailing = document.createElement("kbd");
    trailing.setAttribute("slot", "trailing");
    trailing.textContent = spec.trailing;
    item.appendChild(trailing);
  }
  return item;
}

function createTrigger(id: string, text = "Ações"): HTMLElement {
  const button = document.createElement("ark-button");
  button.id = id;
  button.setAttribute("variant", "outline");
  button.setAttribute("size", "sm");
  button.textContent = text;
  return button;
}

function createMenu(args: Partial<StoryArgs>, forId: string | null, items: ItemSpec[] = USER_MENU): MenuEl {
  const menu = document.createElement("ark-menu") as MenuEl;
  if (forId) menu.setAttribute("for", forId);
  if (args.align) menu.setAttribute("align", args.align);
  if (args.direction) menu.setAttribute("direction", args.direction);
  if (args.size) menu.setAttribute("size", args.size);
  if (args.theme) menu.setAttribute("theme", args.theme);
  if (args.testid) menu.setAttribute("testid", args.testid);
  for (const spec of items) menu.appendChild(createItem(spec));
  return menu;
}

function createScene(args: Partial<StoryArgs>, items?: ItemSpec[], triggerText?: string): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-wrap items-center gap-3";
  const id = `menu-trigger-${++seq}`;
  wrap.append(createTrigger(id, triggerText), createMenu(args, id, items));
  return wrap;
}

function popoverOpen(el: Element): boolean {
  return el.matches(":popover-open");
}

export const Playground = {
  render: (args: StoryArgs) => createScene(args)
};

export const DirectionsAndAlign = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    for (const [direction, align] of [
      ["down", "start"],
      ["down", "end"],
      ["up", "start"],
      ["up", "end"]
    ] as [ArkMenuDirection, ArkMenuAlign][]) {
      const id = `menu-trigger-${++seq}`;
      wrap.append(createTrigger(id, `${direction} / ${align}`), createMenu({ direction, align }, id));
    }
    return wrap;
  }
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      const id = `menu-trigger-${++seq}`;
      wrap.append(createTrigger(id, size), createMenu({ size }, id));
    }
    return wrap;
  }
};

export const ContextMenu = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    const area = document.createElement("div");
    area.className =
      "flex h-40 w-80 select-none items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500";
    area.textContent = "Clique com o botão direito";
    area.setAttribute("data-area", "");
    const menu = createMenu({}, null, USER_MENU.slice(2));
    area.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      menu.openAt(event.clientX, event.clientY);
    });
    wrap.append(area, menu);
    return wrap;
  },
  // openAt abre no ponto, troca para popover manual enquanto aberto e fecha no clique fora.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const area = canvasElement.querySelector("[data-area]") as HTMLElement;
    const rect = area.getBoundingClientRect();
    const x = Math.round(rect.left + 40);
    const y = Math.round(rect.top + 30);

    await userEvent.pointer({ keys: "[MouseRight]", target: area, coords: { x, y } });
    await expect(menu).toHaveAttribute("open");
    await expect(menu).toHaveAttribute("popover", "manual");
    expect(popoverOpen(menu)).toBe(true);
    expect(menu.style.left).toBe(`${x}px`);
    expect(menu.style.top).toBe(`${y}px`);
    await expect(menu).toHaveAttribute("data-ark-side", "bottom");
    expect(menu.contains(document.activeElement)).toBe(true);

    // Reaberto noutro ponto sem fechar: só reposiciona.
    menu.openAt(x + 20, y + 10);
    expect(menu.style.left).toBe(`${x + 20}px`);

    await userEvent.pointer({ keys: "[MouseLeft]", target: canvasElement });
    await expect(menu).not.toHaveAttribute("open");
    await expect(menu).toHaveAttribute("popover", "auto");
    expect(popoverOpen(menu)).toBe(false);
  }
};

// O menu de contexto devolve o foco à linha em que a pessoa estava, com Esc ou ao escolher um item: ninguém mais o faria,
// porque não há gatilho. Na árvore, o botão direito leva antes o foco à linha clicada.
export const ContextMenuReturnsTheFocus = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex max-w-xs flex-col gap-3";
    const tree = document.createElement("ark-tree");
    tree.setAttribute("label", "Arquivos");
    for (const name of ["index.ts", "menu.ts", "tree.ts"]) {
      const item = document.createElement("ark-tree-item");
      item.setAttribute("value", name);
      item.setAttribute("label", name);
      tree.append(item);
    }
    const menu = createMenu({}, null, USER_MENU.slice(2));
    menu.setAttribute("aria-label", "Ações do arquivo");
    tree.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      menu.openAt(event.clientX, event.clientY);
    });
    wrap.append(tree, menu);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const [first, second, third] = Array.from(canvasElement.querySelectorAll("ark-tree-item"));
    const focused = (): Element | null | undefined => document.activeElement?.closest("ark-tree-item");
    const rightClick = (item: Element): void => {
      const { left, top } = item.getBoundingClientRect();
      const at = { clientX: left + 30, clientY: top + 10 };
      item.lastElementChild!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, ...at }));
    };

    await userEvent.click(within(canvasElement).getByText("index.ts"));
    await expect(focused()).toBe(first);
    for (const [item, key] of [
      [second, "{Escape}"],
      [third, "{Enter}"]
    ] as const) {
      rightClick(item);
      await expect(menu).toHaveAttribute("popover", "manual");
      expect(menu.contains(document.activeElement)).toBe(true);
      await userEvent.keyboard(key);
      await expect(menu).not.toHaveAttribute("open");
      await expect(focused()).toBe(item);
    }
    // A árvore continua respondendo ao teclado dali.
    await userEvent.keyboard("{ArrowUp}");
    await expect(focused()).toBe(second);
  }
};

export const DarkTheme = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "rounded-xl p-4";
    wrap.style.background = "oklch(20.8% 0.042 265.755)";
    const id = `menu-trigger-${++seq}`;
    const trigger = createTrigger(id);
    trigger.setAttribute("theme", "dark");
    wrap.append(trigger, createMenu({ theme: "dark" }, id));
    return wrap;
  }
};

export const OpensSelectsAndCloses = {
  render: () => createScene({}),
  // Clique no gatilho abre com a semântica de menu e foca o primeiro item; escolher um item emite ark-select,
  // fecha e devolve o foco ao gatilho; o gatilho alterna.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const trigger = canvas.getByText("Ações");
    const events: string[] = [];
    menu.addEventListener("ark-open", () => events.push("open"));
    menu.addEventListener("ark-close", () => events.push("close"));
    menu.addEventListener("ark-select", (event) => {
      events.push(`select:${(event as CustomEvent<{ value: string }>).detail.value}`);
    });

    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveAttribute("aria-controls", menu.id);
    await expect(menu).toHaveAttribute("role", "menu");
    await expect(menu).toHaveAttribute("aria-labelledby", trigger.id);
    await expect(menu).toHaveAttribute("popover", "auto");

    await userEvent.click(trigger);
    await expect(menu).toHaveAttribute("open");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(popoverOpen(menu)).toBe(true);
    await expect(menu).toHaveAttribute("data-ark-side", "bottom");
    await expect(menu).toHaveAttribute("data-ark-align", "start");
    const rename = menu.querySelector('[data-testid="item-rename"]') as HTMLElement;
    expect(document.activeElement).toBe(rename);
    expect(events).toEqual(["open"]);

    await userEvent.click(rename);
    expect(events).toEqual(["open", "select:rename", "close"]);
    await expect(menu).not.toHaveAttribute("open");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(popoverOpen(menu)).toBe(false);
    expect(document.activeElement).toBe(trigger);

    // O gatilho alterna: abre e fecha.
    await userEvent.click(trigger);
    await expect(menu).toHaveAttribute("open");
    await userEvent.click(trigger);
    await expect(menu).not.toHaveAttribute("open");
    expect(events).toEqual(["open", "select:rename", "close", "open", "close"]);
  }
};

export const KeyboardNavigation = {
  render: () => createScene({}),
  // Setas no gatilho abrem com o foco no primeiro/último item; setas ciclam pulando desabilitados, divisores e
  // estáticos; Home/End; Enter seleciona; Esc fecha e devolve o foco ao gatilho.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const trigger = canvas.getByText("Ações");
    const byValue = (value: string): HTMLElement => menu.querySelector(`[value="${value}"]`) as HTMLElement;
    const selected: string[] = [];
    menu.addEventListener("ark-select", (event) =>
      selected.push((event as CustomEvent<{ value: string }>).detail.value)
    );

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(menu).toHaveAttribute("open");
    expect(document.activeElement).toBe(byValue("rename"));

    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("duplicate"));
    // "share" está desabilitado: pulado.
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("pinned"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("delete"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("rename"));
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(byValue("delete"));
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(byValue("rename"));
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(byValue("delete"));

    await userEvent.keyboard("{Enter}");
    expect(selected).toEqual(["delete"]);
    await expect(menu).not.toHaveAttribute("open");
    expect(document.activeElement).toBe(trigger);

    await userEvent.keyboard("{ArrowUp}");
    await expect(menu).toHaveAttribute("open");
    expect(document.activeElement).toBe(byValue("delete"));
    await userEvent.keyboard("{Escape}");
    await expect(menu).not.toHaveAttribute("open");
    expect(popoverOpen(menu)).toBe(false);
    expect(document.activeElement).toBe(trigger);
  }
};

/** Espera a pausa que encerra uma busca por letra. */
const pause = (): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, 600));

const FILE_MENU: ItemSpec[] = [
  { value: "rename", label: "Renomear", trailing: "F2" },
  { value: "duplicate", label: "Duplicar", trailing: "Ctrl+D" },
  { value: "last", label: "Última versão" },
  { value: "restore", label: "Restaurar" },
  { value: "share", label: "Compartilhar", disabled: true },
  { divider: true },
  { value: "favorite", label: "Favoritar" }
];

// As letras levam ao item cujo texto começa com elas: em sequência, com a mesma letra repetida, sem depender do acento.
export const TypeAhead = {
  render: () => {
    const scene = createScene({}, FILE_MENU);
    const menu = scene.querySelector("ark-menu")!;
    // O que o leitor não lê e o que vai ao fim não contam como começo do texto, estejam onde estiverem.
    const glyph = document.createElement("span");
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = "A";
    menu.querySelector('[value="favorite"]')?.prepend(glyph);
    const rename = menu.querySelector('[value="rename"]')!;
    rename.prepend(rename.querySelector('[slot="trailing"]')!);
    return scene;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const focused = (): string | null => document.activeElement?.getAttribute("value") ?? null;
    const selected: string[] = [];
    menu.addEventListener("ark-select", (event) =>
      selected.push((event as CustomEvent<{ value: string }>).detail.value)
    );

    within(canvasElement).getByText("Ações").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(focused()).toBe("rename");

    await userEvent.keyboard("d");
    expect(focused()).toBe("duplicate");
    // Em sequência: "r" e "re" param no Restaurar, o próximo, e "ren" só serve ao Renomear.
    await pause();
    await userEvent.keyboard("re");
    expect(focused()).toBe("restore");
    await userEvent.keyboard("n");
    expect(focused()).toBe("rename");
    // A mesma letra repetida percorre os que começam com ela.
    await pause();
    await userEvent.keyboard("r");
    expect(focused()).toBe("restore");
    await userEvent.keyboard("r");
    expect(focused()).toBe("rename");
    // O texto do item, com ou sem acento e maiúscula; o "F2" do Renomear e o desenho do Favoritar não contam.
    for (const [key, value] of [
      ["u", "last"],
      ["F", "favorite"],
      ["ú", "last"]
    ]) {
      await pause();
      await userEvent.keyboard(key);
      expect(focused()).toBe(value);
    }

    // Sem nenhum que comece assim (o Compartilhar está desabilitado), o foco fica.
    for (const key of ["c", "a", "x"]) {
      await pause();
      await userEvent.keyboard(key);
      expect(focused()).toBe("last");
    }

    // Um atalho com Ctrl, Alt ou Meta é do navegador ou do app.
    await pause();
    for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
      const shortcut = new KeyboardEvent("keydown", { key: "d", [modifier]: true, bubbles: true, cancelable: true });
      document.activeElement?.dispatchEvent(shortcut);
      expect(shortcut.defaultPrevented, modifier).toBe(false);
      expect(focused()).toBe("last");
    }

    // A letra que o app já usa num item (um atalho dele) não move o foco.
    const last = menu.querySelector<HTMLElement>('[value="last"]')!;
    const own = (event: KeyboardEvent): void => event.preventDefault();
    last.addEventListener("keydown", own);
    await userEvent.keyboard("d");
    expect(focused()).toBe("last");
    last.removeEventListener("keydown", own);

    // Um campo que o app pôs dentro do menu fica com as letras dele.
    const input = document.createElement("input");
    menu.append(input);
    await userEvent.click(input);
    await userEvent.keyboard("dr");
    expect(document.activeElement).toBe(input);
    await expect(input).toHaveValue("dr");
    input.remove();

    // O Espaço aciona, como o Enter: não entra na busca. Reaberto o menu, a busca começa do zero.
    last.focus();
    await userEvent.keyboard("d ");
    expect(selected).toEqual(["duplicate"]);
    await expect(menu).not.toHaveAttribute("open");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("r");
    expect(focused()).toBe("restore");
  }
};

// `disabled-focusable`: o teclado passa também pelos itens desabilitados, que continuam sem acionar.
export const DisabledFocusable = {
  parameters: {
    docs: {
      description: {
        story:
          "`disabled-focusable` faz as setas, Home, End e a busca por letras pararem também nos itens desabilitados: quem navega pelo teclado ou por leitor de tela fica sabendo que a ação existe e está indisponível. Enter, Espaço e clique seguem sem efeito neles."
      }
    }
  },
  render: () => {
    const scene = createScene({}, [
      { value: "undo", label: "Desfazer", disabled: true },
      { value: "cut", label: "Recortar" },
      { value: "paste", label: "Colar", disabled: true }
    ]);
    scene.querySelector("ark-menu")?.setAttribute("disabled-focusable", "");
    return scene;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl & { disabledFocusable: unknown };
    const trigger = within(canvasElement).getByText("Ações");
    const item = (value: string): HTMLElement => menu.querySelector(`[value="${value}"]`) as HTMLElement;
    const selected: string[] = [];
    menu.addEventListener("ark-select", (event) =>
      selected.push((event as CustomEvent<{ value: string }>).detail.value)
    );

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(item("undo"));
    await expect(item("undo")).toHaveAttribute("aria-disabled", "true");
    // O contorno do foco não fica esmaecido com o resto do item.
    await expect(getComputedStyle(item("undo")).opacity).toBe("1");
    await expect(getComputedStyle(item("undo")).outlineWidth).toBe("2px");
    await expect(getComputedStyle(item("paste")).opacity).toBe("0.5");
    await expect(textContrast(item("undo"))).toBeGreaterThanOrEqual(4.5);

    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(item("paste"));
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(item("undo"));
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(item("paste"));
    await userEvent.keyboard("d");
    expect(document.activeElement).toBe(item("undo"));

    // Continuam desabilitados, e o Espaço não rola a página.
    for (const key of ["Enter", " "]) {
      const press = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      item("undo").dispatchEvent(press);
      if (key === " ") expect(press.defaultPrevented).toBe(true);
    }
    item("undo").click();
    expect(selected).toEqual([]);
    await expect(menu).toHaveAttribute("open");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(selected).toEqual(["cut"]);
    await expect(menu).not.toHaveAttribute("open");

    // Tirado o atributo, as setas voltam a passar direto por eles.
    menu.disabledFocusable = false;
    await expect(menu).not.toHaveAttribute("disabled-focusable");
    await userEvent.keyboard("{ArrowDown}");
    for (const key of ["", "{ArrowDown}", "{End}", "d"]) {
      if (key) await userEvent.keyboard(key);
      expect(document.activeElement).toBe(item("cut"));
    }
  }
};

export const ItemKinds = {
  render: () => createScene({}),
  // Papéis por tipo: menuitem, menuitemcheckbox com aria-checked e check, separator e conteúdo estático sem role.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const items = Array.from(menu.querySelectorAll("ark-menu-item"));
    const [user, divider, rename, , share, pinned] = items;

    await expect(user).toHaveAttribute("role", "presentation");
    expect(user.hasAttribute("tabindex")).toBe(false);
    await expect(divider).toHaveAttribute("role", "separator");
    await expect(rename).toHaveAttribute("role", "menuitem");
    await expect(rename).toHaveAttribute("tabindex", "-1");
    await expect(share).toHaveAttribute("aria-disabled", "true");
    await expect(pinned).toHaveAttribute("role", "menuitemcheckbox");
    await expect(pinned).toHaveAttribute("aria-checked", "true");
    expect(rename.querySelector('[slot="trailing"]')?.textContent).toBe("F2");

    // O check tem o tamanho do ícone de cada size, sem perder largura para o recuo que o separa do texto.
    menu.show();
    for (const [size, width] of [
      ["xs", "14px"],
      ["md", "16px"],
      ["xl", "20px"]
    ]) {
      menu.setAttribute("size", size);
      const icon = pinned.querySelector('[data-ark="menu-item-check"] svg')!;
      await expect(getComputedStyle(icon).width).toBe(width);
    }
    menu.removeAttribute("size");
    menu.hide();

    pinned.setAttribute("checked", "false");
    await expect(pinned).toHaveAttribute("aria-checked", "false");
    expect(pinned.querySelector('[data-ark="menu-item-check"]')).toBeNull();

    // Itens desabilitados não selecionam.
    menu.show();
    const selected: string[] = [];
    menu.addEventListener("ark-select", (event) =>
      selected.push((event as CustomEvent<{ value: string }>).detail.value)
    );
    share.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(selected).toEqual([]);
    await expect(menu).toHaveAttribute("open");
    menu.hide();
  }
};

// Quando o texto quebra em mais de uma linha, o ícone do app ao lado dele não encolhe.
export const LongTextKeepsTheIcon = {
  render: () => {
    const wrap = createScene({}, [
      { value: "copy", label: "Copiar" },
      { value: "duplicate", label: "Duplicar o registro com todos os anexos e o histórico de alterações" }
    ]);
    for (const item of wrap.querySelectorAll("ark-menu-item")) item.insertAdjacentHTML("afterbegin", ICON);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const [short, long] = Array.from(menu.querySelectorAll("ark-menu-item"));
    menu.show();
    await expect(long.offsetHeight).toBeGreaterThan(short.offsetHeight);
    for (const item of [short, long]) {
      await expect(getComputedStyle(item.querySelector("svg")!).width).toBe("20px");
    }
    menu.hide();
  }
};

export const LateTriggerAndNativeClose = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    const menu = createMenu({}, "late-trigger");
    // O gatilho só entra no DOM ao clicar aqui: o menu já existe e o encontra quando ele aparece.
    const mount = document.createElement("ark-button");
    mount.setAttribute("size", "sm");
    mount.textContent = "Montar gatilho";
    mount.addEventListener("click", () => {
      if (!wrap.querySelector("#late-trigger")) wrap.insertBefore(createTrigger("late-trigger", "Tardio"), menu);
    });
    wrap.append(mount, menu);
    return wrap;
  },
  // O gatilho pode montar depois do menu; fechar pelo navegador (light dismiss, popovertarget) sincroniza o estado.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const events: string[] = [];
    menu.addEventListener("ark-open", () => events.push("open"));
    menu.addEventListener("ark-close", () => events.push("close"));

    await userEvent.click(within(canvasElement).getByText("Montar gatilho"));
    const trigger = canvasElement.querySelector("#late-trigger") as HTMLElement;
    await waitFor(() => expect(trigger).toHaveAttribute("aria-haspopup", "menu"));

    await userEvent.click(trigger);
    await expect(menu).toHaveAttribute("open");
    expect(events).toEqual(["open"]);

    // Escondido pelo navegador, como no light dismiss: o toggle nativo fecha o estado e avisa.
    menu.hidePopover();
    await waitFor(() => expect(menu).not.toHaveAttribute("open"));
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(events).toEqual(["open", "close"]);

    // O atributo open também abre e fecha.
    menu.setAttribute("open", "");
    expect(popoverOpen(menu)).toBe(true);
    menu.removeAttribute("open");
    expect(popoverOpen(menu)).toBe(false);
    expect(events).toEqual(["open", "close", "open", "close"]);
  }
};

// Num menu que entra na página já aberto, os itens se montam depois dele, e só então aceitam o foco. Aberto pelo gatilho,
// um openAt() o leva ao ponto como menu de contexto, e não só o muda de lugar.
export const InsertedOpen = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.append(createTrigger("inserted-trigger", "Abrir"));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.querySelector("div")!;
    const trigger = canvasElement.querySelector("#inserted-trigger") as HTMLElement;
    trigger.focus();
    wrap.insertAdjacentHTML(
      "beforeend",
      '<ark-menu for="inserted-trigger" open><ark-menu-item value="a">Editar</ark-menu-item><ark-menu-item value="b">Copiar</ark-menu-item></ark-menu>'
    );
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const [edit, copy] = Array.from(menu.children);
    await waitFor(() => expect(document.activeElement).toBe(edit));
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(copy);

    menu.openAt(60, 70);
    await expect(menu).toHaveAttribute("popover", "manual");
    await expect(menu.style.left).toBe("60px");
    await userEvent.keyboard("{Escape}");
    await expect(menu).not.toHaveAttribute("open");
    await expect(document.activeElement).toBe(trigger);

    // O app que leva o foco para fora do menu no `ark-open` fica com ele.
    menu.addEventListener("ark-open", () => trigger.focus(), { once: true });
    menu.show();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await expect(document.activeElement).toBe(trigger);
    menu.hide();
  }
};

export const FlipsWhenThereIsNoRoom = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-center gap-3";
    // Colado no fundo da viewport: não há espaço embaixo, o menu vira para cima.
    wrap.style.cssText = "position: fixed; bottom: 8px; left: 8px;";
    const id = `menu-trigger-${++seq}`;
    wrap.append(createTrigger(id, "No fundo"), createMenu({ direction: "down", align: "start" }, id));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const trigger = canvas.getByText("No fundo");

    await userEvent.click(trigger);
    await expect(menu).toHaveAttribute("data-ark-side", "top");
    // O Firefox acrescenta a profundidade ao ler: `left bottom 0px`.
    expect(menu.style.transformOrigin).toMatch(/^left bottom/);
    const menuRect = menu.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    expect(menuRect.bottom).toBeLessThanOrEqual(triggerRect.top);
    menu.hide();
  }
};

/** Menu com dois grupos rotulados, um divisor entre eles e um item solto ao fim. */
function createGroupedMenu(forId: string, size?: ArkSize): MenuEl {
  const menu = createMenu(size ? { size } : {}, forId, []);
  const file = document.createElement("ark-menu-group");
  file.setAttribute("label", "Arquivo");
  file.setAttribute("testid", "group-file");
  file.append(
    createItem({ value: "new", label: "Novo", trailing: "Ctrl+N" }),
    createItem({ value: "open", label: "Abrir…" })
  );
  const exporting = document.createElement("ark-menu-group");
  exporting.setAttribute("label", "Exportar");
  exporting.append(
    createItem({ value: "pdf", label: "PDF" }),
    createItem({ value: "csv", label: "CSV", disabled: true }),
    createItem({ value: "json", label: "JSON" })
  );
  menu.append(
    file,
    createItem({ divider: true }),
    exporting,
    createItem({ divider: true }),
    createItem({ value: "close", label: "Fechar" })
  );
  return menu;
}

export const Groups = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    const id = `menu-trigger-${++seq}`;
    wrap.append(createTrigger(id, "Arquivo"), createGroupedMenu(id));
    return wrap;
  },
  // `ark-menu-group` é `role="group"` nomeado pelo rótulo próprio; as setas atravessam os grupos como se os itens
  // estivessem soltos, e size/theme chegam propagados do menu, também a um grupo inserido depois.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    const trigger = canvasElement.querySelector("ark-button") as HTMLElement;
    const byValue = (value: string): HTMLElement => menu.querySelector(`[value="${value}"]`) as HTMLElement;
    const [file, exporting] = Array.from(menu.querySelectorAll("ark-menu-group")) as HTMLElement[];
    const selected: string[] = [];
    menu.addEventListener("ark-select", (event) =>
      selected.push((event as CustomEvent<{ value: string }>).detail.value)
    );

    const label = file.querySelector('[data-ark-chrome="label"]') as HTMLElement;
    await expect(file).toHaveAttribute("role", "group");
    await expect(file).toHaveAttribute("aria-labelledby", label.id);
    await expect(label).toHaveAttribute("aria-hidden", "true");
    expect(file.firstElementChild).toBe(label);

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(menu).toHaveAttribute("open");
    expect(within(menu).getByRole("group", { name: "Arquivo" })).toBe(file);
    expect(within(menu).getByRole("group", { name: "Exportar" })).toBe(exporting);
    expect(document.activeElement).toBe(byValue("new"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("open"));
    // Do último item de um grupo ao primeiro do seguinte, pulando o divisor e o rótulo.
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("pdf"));
    // "csv" está desabilitado: pulado.
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("json"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("close"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(byValue("new"));
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(byValue("close"));
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(document.activeElement).toBe(byValue("pdf"));

    // A escolha dentro de um grupo sai uma vez só, do menu, que fecha.
    await userEvent.keyboard("{Enter}");
    expect(selected).toEqual(["pdf"]);
    await expect(menu).not.toHaveAttribute("open");
    expect(document.activeElement).toBe(trigger);

    // size e theme do menu chegam ao grupo, que dimensiona o rótulo, e a um grupo inserido depois.
    menu.setAttribute("size", "lg");
    menu.setAttribute("theme", "dark");
    await expect(file).toHaveAttribute("size", "lg");
    await expect(file).toHaveAttribute("theme", "dark");
    expect(label.classList.contains("ark:text-sm")).toBe(true);
    const late = document.createElement("ark-menu-group");
    late.setAttribute("label", "Recentes");
    late.appendChild(createItem({ value: "recent", label: "relatorio.pdf" }));
    menu.appendChild(late);
    await waitFor(() => expect(late).toHaveAttribute("size", "lg"));
    await expect(byValue("recent")).toHaveAttribute("size", "lg");

    // Sem `label` o rótulo sai e o aria-labelledby do componente também; um aria-label no host nomeia.
    exporting.removeAttribute("label");
    expect(exporting.querySelector('[data-ark-chrome="label"]')).toBeNull();
    expect(exporting.hasAttribute("aria-labelledby")).toBe(false);
    exporting.setAttribute("aria-label", "Formatos");
    menu.show();
    expect(within(menu).getByRole("group", { name: "Formatos" })).toBe(exporting);
    // Trocar o texto reaproveita o mesmo nó.
    file.setAttribute("label", "Documento");
    expect(file.querySelector('[data-ark-chrome="label"]')).toBe(label);
    expect(within(menu).getByRole("group", { name: "Documento" })).toBe(file);
    menu.hide();
  }
};

// `align` só posiciona o painel. O Chromium trata o atributo `align` de qualquer elemento HTML como text-align, e
// com align="end" o rótulo dos grupos e o conteúdo livre iam para a direita.
export const AlignEndKeepsTextAtStart = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex justify-end";
    const id = `menu-trigger-${++seq}`;
    const menu = createGroupedMenu(id);
    menu.setAttribute("align", "end");
    wrap.append(createTrigger(id, "Arquivo"), menu);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu") as MenuEl;
    menu.show();
    await waitFor(() => expect(popoverOpen(menu)).toBe(true));

    await expect(getComputedStyle(menu).textAlign).toBe("start");
    const label = menu.querySelector('[data-ark="menu-group-label"]') as HTMLElement;
    const range = document.createRange();
    range.selectNodeContents(label);
    // O texto do rótulo começa junto da borda esquerda dele (só o padding), e não encostado na direita.
    await expect(range.getBoundingClientRect().left - label.getBoundingClientRect().left).toBeLessThan(20);
    menu.hide();
  }
};

export const GroupSizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      const id = `menu-trigger-${++seq}`;
      wrap.append(createTrigger(id, size), createGroupedMenu(id, size));
    }
    return wrap;
  }
};

export const TestHooks = {
  render: () => {
    const scene = createScene({ testid: "user-menu" });
    const group = document.createElement("ark-menu-group");
    group.setAttribute("label", "Exportar");
    group.setAttribute("testid", "group-export");
    group.appendChild(createItem({ value: "pdf", label: "PDF" }));
    scene.querySelector("ark-menu")?.appendChild(group);
    return scene;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector("ark-menu")!;

    await expect(menu).toHaveAttribute("data-ark", "menu");
    await expect(menu).toHaveAttribute("data-testid", "user-menu");
    const rename = menu.querySelector('[data-testid="item-rename"]')!;
    await expect(rename).toHaveAttribute("data-ark", "menu-item");
    await expect(menu.querySelector('[data-testid="item-delete"]')).toHaveAttribute("data-ark", "menu-item");
    await expect(menu.querySelector("ark-menu-item[divider]")).toHaveAttribute("data-ark", "menu-divider");
    await expect(menu.querySelector("ark-menu-item[static]")).toHaveAttribute("data-ark", "menu-static");
    await expect(menu.querySelector("ark-menu-item[checked] > [data-ark-chrome]")).toHaveAttribute(
      "data-ark",
      "menu-item-check"
    );
    const group = menu.querySelector("ark-menu-group")!;
    await expect(group).toHaveAttribute("data-ark", "menu-group");
    await expect(group).toHaveAttribute("data-testid", "group-export");
    const label = group.querySelector('[data-ark-chrome="label"]')!;
    await expect(label).toHaveAttribute("data-ark", "menu-group-label");
    await expect(label).toHaveAttribute("data-testid", "group-export-label");
  }
};
