import type { ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkCommandPalette",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Paleta de comandos sobre a Popover API. O host `ark-command-palette` é o painel (role=dialog, scrim, focus trap); o campo de busca é um `ark-input` próprio (combobox) e os filhos `ark-command-item` ficam onde estão, agrupados por `group` com cabeçalhos próprios ordenados por CSS. `filter` filtra localmente pelo label; `ark-query` sai com debounce para busca assíncrona. `hotkey` abre de qualquer lugar da página. As setas e o leitor de tela seguem a ordem da tela, e uma pausa na digitação anuncia quantas opções sobraram."
      }
    }
  },
  argTypes: withDocs(
    "ark-command-palette",
    {
      placeholder: { control: "text" },
      hotkey: { control: "text" },
      filter: { control: "boolean" },
      queryDelay: { control: "number" },
      lang: { control: "inline-radio", options: ["en", "pt", "es"] },
      theme: { control: "select", options: ["auto", "light", "dark"] }
    },
    { children: ["ark-command-item"] }
  ),
  args: {
    placeholder: "",
    hotkey: "mod+k",
    filter: true,
    queryDelay: 150,
    lang: "pt",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  placeholder: string;
  hotkey: string;
  filter: boolean;
  queryDelay: number;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
  testid?: string;
};

type PaletteEl = HTMLElement & { open: boolean; query: string; show: () => void; close: () => void };

type Command = { value: string; label: string; group?: string; shortcut?: string; disabled?: boolean };

const COMMANDS: Command[] = [
  { value: "new-request", label: "Nova requisição", group: "Requisições", shortcut: "Ctrl N" },
  { value: "duplicate", label: "Duplicar requisição", group: "Requisições" },
  { value: "send", label: "Enviar", group: "Requisições", shortcut: "Ctrl Enter" },
  { value: "switch-workspace", label: "Trocar de workspace", group: "Workspace", shortcut: "Ctrl K" },
  { value: "settings", label: "Configurações do workspace", group: "Workspace" },
  { value: "archive", label: "Arquivar workspace", group: "Workspace", disabled: true },
  { value: "docs", label: "Documentação", group: "Ajuda" }
];

function createItem(command: Command): HTMLElement {
  const item = document.createElement("ark-command-item");
  item.setAttribute("value", command.value);
  if (command.group) item.setAttribute("group", command.group);
  if (command.disabled) item.setAttribute("disabled", "");
  item.append(command.label);
  if (command.shortcut) {
    const trailing = document.createElement("span");
    trailing.setAttribute("slot", "trailing");
    for (const key of command.shortcut.split(" ")) {
      const kbd = document.createElement("ark-kbd");
      kbd.setAttribute("size", "sm");
      kbd.textContent = key;
      trailing.appendChild(kbd);
    }
    item.appendChild(trailing);
  }
  return item;
}

function createPalette(args: Partial<StoryArgs>, commands: Command[] = COMMANDS): PaletteEl {
  const palette = document.createElement("ark-command-palette") as PaletteEl;
  palette.setAttribute("label", "Comandos");
  if (args.placeholder) palette.setAttribute("placeholder", args.placeholder);
  if (args.hotkey) palette.setAttribute("hotkey", args.hotkey);
  if (args.filter) palette.setAttribute("filter", "");
  if (args.queryDelay !== undefined) palette.setAttribute("query-delay", String(args.queryDelay));
  if (args.lang) palette.setAttribute("lang", args.lang);
  if (args.theme) palette.setAttribute("theme", args.theme);
  if (args.testid) palette.setAttribute("testid", args.testid);
  for (const command of commands) palette.appendChild(createItem(command));
  return palette;
}

function createScene(palette: PaletteEl, hint: string): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col items-start gap-3 text-sm";
  const open = document.createElement("ark-button");
  open.setAttribute("variant", "outline");
  open.setAttribute("size", "sm");
  open.textContent = "Abrir paleta";
  open.addEventListener("click", () => palette.show());
  const text = document.createElement("p");
  text.style.color = "var(--ark-color-fg-muted)";
  text.textContent = hint;
  const result = document.createElement("p");
  result.setAttribute("data-result", "");
  palette.addEventListener("ark-select", (event) => {
    result.textContent = `Selecionado: ${(event as CustomEvent<{ value: string }>).detail.value}`;
  });
  wrap.append(open, text, result, palette);
  return wrap;
}

export const Playground = {
  render: (args: StoryArgs) =>
    createScene(createPalette(args), "Ou pressione Ctrl+K / Cmd+K em qualquer lugar da página.")
};

export const SlashHotkey = {
  render: () => {
    const wrap = createScene(
      createPalette({ hotkey: "/", filter: true, lang: "pt" }),
      'Pressione "/" fora de um campo de texto. No campo abaixo a tecla é digitada normalmente.'
    );
    const input = document.createElement("ark-input");
    input.setAttribute("label", "Um campo qualquer");
    input.setAttribute("size", "sm");
    wrap.insertBefore(input, wrap.lastElementChild);
    return wrap;
  }
};

// Busca assíncrona: sem `filter`, o app escuta ark-query e troca os itens (aqui com um timeout).
export const AsyncQuery = {
  render: () => {
    const palette = createPalette({ hotkey: "mod+k", lang: "pt", queryDelay: 200 }, [
      { value: "recent-1", label: "GET /users", group: "Recentes" },
      { value: "recent-2", label: "POST /login", group: "Recentes" }
    ]);
    palette.addEventListener("ark-query", (event) => {
      const query = (event as CustomEvent<{ query: string }>).detail.query.trim();
      window.setTimeout(() => {
        for (const item of Array.from(palette.querySelectorAll("ark-command-item"))) item.remove();
        const results: Command[] = query
          ? ["GET", "POST", "PUT"].map((method) => ({
              value: `${method}-${query}`,
              label: `${method} /${query}`,
              group: "Resultados"
            }))
          : [
              { value: "recent-1", label: "GET /users", group: "Recentes" },
              { value: "recent-2", label: "POST /login", group: "Recentes" }
            ];
        for (const command of results) palette.appendChild(createItem(command));
      }, 300);
    });
    return createScene(palette, "Digite um caminho: os resultados chegam 300 ms depois, como numa API.");
  }
};

// 3 s: a entrada dura uns 500 ms, mas com a suíte inteira rodando em paralelo o fim da animação passou de 1 s (o padrão
// do waitFor) e a story falhou só ali.
const settled = (el: HTMLElement) => waitFor(() => expect(el.getAnimations()).toHaveLength(0));

// Busca assíncrona com `hint` e `busy`: sem itens, o campo vazio mostra a dica do app; ao digitar o app liga `busy`
// (a mensagem vira "Buscando…" e o listbox fica aria-busy) e o desliga quando os resultados chegam.
export const HintAndBusy = {
  render: () => {
    const palette = createPalette({ lang: "pt", queryDelay: 50, testid: "busca" }, []);
    palette.setAttribute("hint", "Digite para buscar requisições e variáveis");
    const clearItems = () => {
      for (const item of Array.from(palette.querySelectorAll("ark-command-item"))) item.remove();
    };
    // O app liga busy já no input, para o intervalo do debounce não mostrar "Nenhum resultado".
    palette.addEventListener("input", () => {
      const pending = palette.query.trim() !== "";
      (palette as PaletteEl & { busy: boolean }).busy = pending;
      if (!pending) clearItems();
    });
    palette.addEventListener("ark-query", (event) => {
      const query = (event as CustomEvent<{ query: string }>).detail.query.trim();
      if (!query) return;
      window.setTimeout(() => {
        if (palette.query.trim() !== query) return;
        clearItems();
        if (query !== "zzz") {
          for (const method of ["GET", "POST"]) {
            palette.appendChild(
              createItem({ value: `${method}-${query}`, label: `${method} /${query}`, group: "Resultados" })
            );
          }
        }
        (palette as PaletteEl & { busy: boolean }).busy = false;
      }, 150);
    });
    return createScene(palette, 'Digite um caminho; "zzz" não encontra nada.');
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl & { busy: boolean };
    const empty = () => canvasElement.querySelector('[data-testid="busca-empty"]') as HTMLElement;
    const list = () => canvasElement.querySelector('[data-testid="busca-list"]') as HTMLElement;

    palette.show();
    await settled(palette);
    const combobox = canvas.getByRole("combobox");
    await expect(empty()).toBeVisible();
    await expect(empty().textContent).toBe("Digite para buscar requisições e variáveis");
    await expect(list()).not.toHaveAttribute("aria-busy");

    // Digitando: busy até os resultados chegarem.
    await userEvent.type(combobox, "users");
    await expect(palette.busy).toBe(true);
    await expect(empty().textContent).toBe("Buscando…");
    await expect(list()).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(palette.querySelectorAll("ark-command-item")).toHaveLength(2));
    await expect(empty()).not.toBeVisible();
    await expect(list()).not.toHaveAttribute("aria-busy");

    // Busca sem resultado: noResults, como antes.
    await userEvent.clear(combobox);
    await expect(empty().textContent).toBe("Digite para buscar requisições e variáveis");
    await userEvent.type(combobox, "zzz");
    await waitFor(() => expect(palette.busy).toBe(false));
    await expect(empty()).toBeVisible();
    await expect(empty().textContent).toBe("Nenhum resultado");

    // busy com resultados na tela: a lista fica aria-busy e a mensagem continua oculta.
    await userEvent.clear(combobox);
    palette.appendChild(createItem({ value: "recente", label: "GET /recente" }));
    palette.busy = true;
    await expect(list()).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(empty()).not.toBeVisible());

    // Sem hint, o campo vazio sem itens volta a mostrar noResults.
    palette.busy = false;
    palette.querySelector("ark-command-item")?.remove();
    palette.removeAttribute("hint");
    await waitFor(() => expect(empty().textContent).toBe("Nenhum resultado"));
    palette.close();
    await waitFor(() => expect(palette.matches(":popover-open")).toBe(false));
  }
};

// Diálogo em popover com o combobox focado; filtro por label com grupos que somem junto; setas movem a ativa
// (aria-activedescendant, pulando desabilitada, dando a volta); Enter seleciona e fecha; ark-query com
// debounce; hotkey abre de fora e e ignorado num campo de texto; Esc fecha.
export const Navigation = {
  render: () => {
    const wrap = createScene(
      createPalette({ hotkey: "mod+k", filter: true, lang: "pt", queryDelay: 10 }),
      "Teclado: setas, Home/End, Enter, Esc; Ctrl+K abre de fora, mas não dentro do campo acima."
    );
    const field = document.createElement("input");
    field.id = "campo-externo";
    field.setAttribute("aria-label", "Campo externo");
    wrap.prepend(field);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    const events: string[] = [];
    for (const name of ["ark-open", "ark-close", "ark-select", "ark-query"]) {
      palette.addEventListener(name, (event) => {
        const detail = (event as CustomEvent<{ value?: string; query?: string }>).detail;
        events.push(
          name +
            (detail?.value !== undefined ? `:${detail.value}` : detail?.query !== undefined ? `:${detail.query}` : "")
        );
      });
    }
    const items = () => Array.from(palette.querySelectorAll("ark-command-item")) as HTMLElement[];
    const visible = () =>
      items()
        .filter((item) => !item.hidden)
        .map((item) => item.getAttribute("value"));
    const groups = () =>
      Array.from(palette.querySelectorAll('[data-ark="command-palette-group"]')).map((el) => el.textContent);

    await expect(palette).not.toBeVisible();
    await userEvent.click(canvas.getByText("Abrir paleta"));
    await expect(palette.matches(":popover-open")).toBe(true);
    await expect(palette).toHaveAttribute("role", "dialog");
    await expect(palette).toHaveAccessibleName("Comandos");
    const combobox = canvas.getByRole("combobox");
    await expect(combobox).toHaveFocus();
    await expect(combobox).toHaveAttribute("aria-expanded", "true");
    await expect(combobox).toHaveAttribute("placeholder", "Buscar");
    await expect(groups()).toEqual(["Requisições", "Workspace", "Ajuda"]);
    await expect(visible()).toHaveLength(7);
    await expect(items()[0]).toHaveAttribute("aria-selected", "true");
    await expect(combobox).toHaveAttribute("aria-activedescendant", items()[0].id);
    await expect(events).toEqual(["ark-open"]);
    await settled(palette);

    // Ordem visual: cabeçalho de grupo antes dos itens do grupo.
    const header = palette.querySelector('[data-ark="command-palette-group"]') as HTMLElement;
    await expect(header.getBoundingClientRect().bottom).toBeLessThanOrEqual(items()[0].getBoundingClientRect().top + 1);
    await expect(combobox.getBoundingClientRect().top).toBeLessThan(header.getBoundingClientRect().top);

    // Filtro por label, sem acento nem caixa; grupos vazios somem; vazio mostra a mensagem.
    await userEvent.type(combobox, "WORKSPACE");
    await expect(visible()).toEqual(["switch-workspace", "settings", "archive"]);
    await expect(groups()).toEqual(["Workspace"]);
    await expect(items()[3]).toHaveAttribute("aria-selected", "true");
    await waitFor(() => expect(events.at(-1)).toBe("ark-query:WORKSPACE"));
    await userEvent.clear(combobox);
    await userEvent.type(combobox, "zzz");
    await expect(visible()).toHaveLength(0);
    await expect(palette.querySelector('[data-ark="command-palette-empty"]')).toBeVisible();
    await expect(palette.querySelector('[data-ark="command-palette-empty"]')?.textContent).toBe("Nenhum resultado");
    await userEvent.clear(combobox);
    await expect(visible()).toHaveLength(7);

    // Setas: pulam a desabilitada e dao a volta; Home/End.
    await userEvent.keyboard("{ArrowUp}");
    await expect(combobox).toHaveAttribute("aria-activedescendant", items()[6].id);
    await userEvent.keyboard("{ArrowUp}");
    await expect(combobox).toHaveAttribute("aria-activedescendant", items()[4].id);
    await userEvent.keyboard("{Home}");
    await expect(combobox).toHaveAttribute("aria-activedescendant", items()[0].id);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(combobox).toHaveAttribute("aria-activedescendant", items()[2].id);

    // Enter seleciona a ativa e fecha.
    await userEvent.keyboard("{Enter}");
    await expect(events).toContain("ark-select:send");
    await waitFor(() => expect(palette.matches(":popover-open")).toBe(false));
    await expect(events.at(-1)).toBe("ark-close");
    await expect((canvasElement.querySelector("[data-result]") as HTMLElement).textContent).toBe("Selecionado: send");

    // Hotkey de fora abre; num campo de texto e ignorado; Esc fecha.
    (document.getElementById("campo-externo") as HTMLInputElement).focus();
    await userEvent.keyboard("{Control>}k{/Control}");
    await expect(palette.open).toBe(false);
    (document.getElementById("campo-externo") as HTMLInputElement).blur();
    await userEvent.keyboard("{Control>}k{/Control}");
    await expect(palette.open).toBe(true);
    await waitFor(() => expect(palette.matches(":popover-open")).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(palette.matches(":popover-open")).toBe(false));

    // Clique num item seleciona.
    palette.show();
    await waitFor(() => expect(palette.matches(":popover-open")).toBe(true));
    await settled(palette);
    await userEvent.click(canvas.getByRole("option", { name: "Documentação" }));
    await expect(events.at(-2)).toBe("ark-select:docs");
    await waitFor(() => expect(palette.matches(":popover-open")).toBe(false));
  }
};

// Uma lista com `key` do React ou do Vue troca só parte dos itens. O que chegava ganhava o `id` de um que ficou: dois
// itens marcados, a seta não passava do primeiro, e o Enter executava o comando errado.
export const PartOfTheListChanges = {
  render: () =>
    createScene(
      createPalette({ lang: "pt" }, [
        { value: "a", label: "Abrir" },
        { value: "b", label: "Buscar" },
        { value: "c", label: "Copiar" }
      ]),
      "O primeiro item sai e outro entra no fim."
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    const chosen: string[] = [];
    palette.addEventListener("ark-select", (event) => {
      chosen.push((event as CustomEvent<{ value: string }>).detail.value);
    });
    const items = () => Array.from(palette.querySelectorAll("ark-command-item"));
    const active = () =>
      items()
        .filter((item) => item.getAttribute("aria-selected") === "true")
        .map((item) => item.getAttribute("value"));

    palette.show();
    await settled(palette);
    await expect(active()).toEqual(["a"]);
    items()[0].remove();
    palette.append(createItem({ value: "d", label: "Duplicar" }));
    await waitFor(() => expect(active()).toEqual(["b"]));
    await expect(new Set(items().map((item) => item.id)).size).toBe(3);

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(active()).toEqual(["d"]);
    await userEvent.keyboard("{Enter}");
    await expect(chosen).toEqual(["d"]);
  }
};

// Wrappers de framework (o `<ark-command-item-wrapper>` do Angular) ficam entre a paleta e o item, e o item pode
// entrar no wrapper depois de o wrapper entrar na paleta.
export const WrappedItems = {
  render: () => {
    const palette = createPalette({ filter: true, lang: "pt", queryDelay: 10 }, []);
    return createScene(palette, "Itens dentro de um elemento intermediário, como o wrapper do Angular.");
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    for (const command of COMMANDS) {
      const wrapper = document.createElement("ark-command-item-wrapper");
      wrapper.style.display = "contents";
      palette.appendChild(wrapper);
      wrapper.appendChild(createItem(command));
    }
    const items = () => Array.from(palette.querySelectorAll("ark-command-item")) as HTMLElement[];
    const visible = () =>
      items()
        .filter((item) => !item.hidden)
        .map((item) => item.getAttribute("value"));

    palette.show();
    await settled(palette);
    const combobox = canvas.getByRole("combobox");
    await expect(palette.querySelector('[data-ark="command-palette-empty"]')).not.toBeVisible();
    await expect(
      Array.from(palette.querySelectorAll('[data-ark="command-palette-group"]')).map((el) => el.textContent)
    ).toEqual(["Requisições", "Workspace", "Ajuda"]);
    await expect(items()[0]).toHaveAttribute("aria-selected", "true");

    await userEvent.type(combobox, "workspace");
    await expect(visible()).toEqual(["switch-workspace", "settings", "archive"]);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvasElement.querySelector("[data-result]")?.textContent).toBe("Selecionado: settings");
  }
};

// Como no ark-dialog: o foco no campo de busca e o `ark-open` saem num microtask depois de `open` mudar, o foco volta
// a quem o tinha antes de abrir, e abrir e fechar no mesmo passo publica o par de eventos inteiro e em ordem.
export const OpenSettlesAfterTheCurrentStep = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createScene(createPalette({ lang: "pt" }), "Abre e fecha pela API."),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    const opener = canvas.getByText("Abrir paleta");
    const closed = () => waitFor(() => expect(palette).not.toHaveAttribute("data-ark-state"));
    const events: string[] = [];
    palette.addEventListener("ark-open", () => events.push("open"));
    palette.addEventListener("ark-close", () => events.push("close"));

    opener.focus();
    palette.show();
    palette.close();
    expect(events).toEqual(["open", "close"]);
    await closed();
    await expect(opener).toHaveFocus();

    palette.show();
    palette.close();
    palette.show();
    await Promise.resolve();
    expect(events).toEqual(["open", "close", "open", "close", "open"]);
    await waitFor(() => expect(canvas.getByRole("combobox")).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(opener).toHaveFocus());
  }
};

const activeValue = (palette: HTMLElement) =>
  palette.querySelector("ark-command-item[data-ark-active]")?.getAttribute("value");

// Uma busca por relevância devolve os grupos misturados. Setas, Home, End, a primeira ativa e o `aria-owns` seguem a
// ordem da tela, e não a dos itens no DOM: a seta para baixo subia na lista.
export const MixedGroups = {
  tags: ["!autodocs"],
  render: () =>
    createScene(
      createPalette({ lang: "pt", testid: "mista" }, [
        { value: "ana", label: "Ana Lima", group: "Pessoas" },
        { value: "site", label: "Site novo", group: "Projetos" },
        { value: "bruno", label: "Bruno Reis", group: "Pessoas" },
        { value: "app", label: "Aplicativo", group: "Projetos" },
        { value: "ajuda", label: "Central de ajuda" }
      ]),
      "Pessoas e projetos misturados, e um item sem grupo no fim."
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    palette.show();
    await settled(palette);
    const nodes = Array.from(palette.querySelectorAll<HTMLElement>('ark-command-item, [data-ark-chrome="group"]')).sort(
      (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top
    );
    await expect(nodes.map((node) => node.getAttribute("value") ?? node.textContent)).toEqual([
      "ajuda",
      "Pessoas",
      "ana",
      "bruno",
      "Projetos",
      "site",
      "app"
    ]);
    // Uma sequência só: um grupo grande não invade o seguinte.
    await expect(nodes.map((node) => node.style.order)).toEqual(["1", "2", "3", "4", "5", "6", "7"]);

    const walked = [activeValue(palette)];
    for (let i = 0; i < 4; i++) {
      await userEvent.keyboard("{ArrowDown}");
      walked.push(activeValue(palette));
    }
    await expect(walked).toEqual(["ajuda", "ana", "bruno", "site", "app"]);
    await userEvent.keyboard("{Home}");
    await expect(activeValue(palette)).toBe("ajuda");
    await userEvent.keyboard("{End}");
    await expect(activeValue(palette)).toBe("app");
    // O leitor de tela percorre a mesma ordem, com uma seção nomeada por grupo.
    const list = palette.querySelector('[data-testid="mista-list"]') as HTMLElement;
    const owned = (el: Element): Element[] =>
      (el.getAttribute("aria-owns") ?? "").split(" ").flatMap((id) => document.getElementById(id) ?? []);
    await expect(list).toHaveAttribute("aria-label", "Comandos");
    await expect(owned(list).map((el) => el.getAttribute("value") ?? el.getAttribute("aria-label"))).toEqual([
      "ajuda",
      "Pessoas",
      "Projetos"
    ]);
    const heard = owned(list).flatMap((el) => (el.getAttribute("role") === "group" ? owned(el) : [el]));
    await expect(heard.map((el) => el.getAttribute("value"))).toEqual(walked);
    // Os itens de um grupo saem: a seção dele também.
    for (const value of ["site", "app"]) palette.querySelector(`[value="${value}"]`)?.remove();
    await waitFor(() => expect(owned(list).at(-1)).toHaveAttribute("aria-label", "Pessoas"));
    await expect(list.children).toHaveLength(1);
    palette.close();
  }
};

const press = (target: EventTarget, init: KeyboardEventInit): boolean =>
  target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, composed: true, cancelable: true, ...init }));

// Um atalho sem Ctrl, Cmd nem Alt é texto: num campo ele é digitado, também na busca da paleta aberta e dentro do
// shadow root de outra biblioteca. O sinal já traz o Shift que o teclado pediu, e a tecla segurada não alterna.
export const CharacterHotkey = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = createScene(createPalette({ hotkey: "/", lang: "pt" }), "Atalho de uma tecla só.");
    const foreign = document.createElement("div");
    foreign.setAttribute("data-foreign", "");
    const field = document.createElement("input");
    field.setAttribute("aria-label", "Campo de outra biblioteca");
    foreign.attachShadow({ mode: "open" }).append(field);
    wrap.append(foreign);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    const foreign = canvasElement.querySelector("[data-foreign]")?.shadowRoot?.querySelector("input") as HTMLElement;
    const opens = async (hotkey: string, init: KeyboardEventInit): Promise<boolean> => {
      palette.setAttribute("hotkey", hotkey);
      press(document.body, init);
      const opened = palette.open;
      palette.close();
      await waitFor(() => expect(palette).not.toHaveAttribute("data-ark-state"));
      return opened;
    };

    await expect(press(foreign, { key: "/" }), "campo em shadow root").toBe(true);
    await expect(palette.open).toBe(false);

    // Segurada: abre uma vez, e a repetição não fecha nem escreve na busca, que acabou de receber o foco.
    await expect(press(document.body, { key: "/" })).toBe(false);
    const search = await canvas.findByRole("combobox");
    await waitFor(() => expect(search).toHaveFocus());
    await expect(press(search, { key: "/", repeat: true })).toBe(false);
    await expect(palette.open).toBe(true);

    // Solta e apertada de novo, já na busca: é texto.
    await userEvent.keyboard("a/b");
    await expect(palette.query).toBe("a/b");
    await expect(press(search, { key: "/", repeat: true })).toBe(true);
    await expect(palette.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(palette).not.toHaveAttribute("data-ark-state"));

    // Com Ctrl o atalho continua fechando a paleta com o foco na busca, uma vez por aperto.
    palette.setAttribute("hotkey", "mod+k");
    press(document.body, { key: "k", ctrlKey: true });
    await waitFor(() => expect(search).toHaveFocus());
    press(search, { key: "k", ctrlKey: true, repeat: true });
    await expect(palette.open).toBe(true);
    await expect(press(search, { key: "k", ctrlKey: true })).toBe(false);
    press(search, { key: "k", ctrlKey: true, repeat: true });
    await expect(palette.open).toBe(false);
    await waitFor(() => expect(palette).not.toHaveAttribute("data-ark-state"));

    // "?" pede Shift em quase todo teclado; "/" pede no espanhol, no alemão e no francês. Numa letra o Shift conta.
    await expect(await opens("?", { key: "?", shiftKey: true })).toBe(true);
    await expect(await opens("shift+?", { key: "?", shiftKey: true })).toBe(true);
    await expect(await opens("/", { key: "/", shiftKey: true })).toBe(true);
    await expect(await opens("k", { key: "k" })).toBe(true);
    await expect(await opens("k", { key: "K", shiftKey: true })).toBe(false);
    await expect(await opens("shift+k", { key: "K", shiftKey: true })).toBe(true);
    await expect(await opens("f2", { key: "F2", shiftKey: true })).toBe(false);
  }
};

// Quem não vê a tela ouve o que a busca deixou: a contagem, "Nenhum resultado" ou, durante o `busy`, só "Buscando…".
export const AnnouncesResults = {
  tags: ["!autodocs"],
  render: () => createScene(createPalette({ filter: true, lang: "pt" }), "O resultado da busca é anunciado."),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl & { busy: boolean };
    const heard: string[] = [];
    // A região viva é uma só na página e nasce no primeiro anúncio.
    const listener = new MutationObserver((records) => {
      const region = document.querySelector('[data-ark="announcer-polite"]');
      if (region?.textContent && records.some((record) => record.target === region)) heard.push(region.textContent);
    });
    listener.observe(document.body, { childList: true, subtree: true });
    const pause = () => new Promise((resolve) => setTimeout(resolve, 600));

    palette.show();
    await settled(palette);
    await pause();
    await expect(heard, "abrir não anuncia").toEqual([]);

    const search = canvas.getByRole("combobox");
    await userEvent.type(search, "work");
    await waitFor(() => expect(heard).toEqual(["Resultados: 3"]));
    await userEvent.type(search, "s");
    await waitFor(() => expect(heard).toEqual(["Resultados: 3", "Resultados: 3"]));
    await userEvent.type(search, "zz");
    await waitFor(() => expect(heard.at(-1)).toBe("Nenhum resultado"));

    // Busca do app: a contagem espera o `busy` desligar.
    heard.length = 0;
    palette.removeAttribute("filter");
    palette.busy = true;
    await userEvent.type(search, "z");
    await waitFor(() => expect(heard).toEqual(["Buscando…"]));
    palette.querySelector("ark-command-item")?.remove();
    await pause();
    await expect(heard).toEqual(["Buscando…"]);
    palette.busy = false;
    await waitFor(() => expect(heard).toEqual(["Buscando…", "Resultados: 6"]));

    // Os itens mudam sem `busy`: a contagem nova também é dita, uma vez.
    palette.querySelector("ark-command-item")?.remove();
    await waitFor(() => expect(heard.at(-1)).toBe("Resultados: 5"));
    await userEvent.type(search, "y");
    palette.close();
    await pause();
    await expect(heard, "fechada não anuncia").toHaveLength(3);
    listener.disconnect();
  }
};

// Um campo e um botão do app dentro da paleta ficam com as teclas deles, e o foco que o app já pôs ali não é tirado.
export const AppControlsInside = {
  tags: ["!autodocs"],
  render: () => {
    const palette = createPalette({ filter: true, lang: "pt" });
    const team = document.createElement("input");
    team.setAttribute("aria-label", "Time");
    team.value = "Produto";
    const all = document.createElement("button");
    all.type = "button";
    all.textContent = "Ver todos os atalhos";
    palette.prepend(team, all);
    return createScene(palette, "Um campo e um botão do app dentro da paleta.");
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    const opener = canvas.getByText("Abrir paleta");
    const team = palette.querySelector('input[aria-label="Time"]') as HTMLInputElement;
    const events: string[] = [];
    palette.addEventListener("ark-select", () => events.push("select"));
    const closed = () => waitFor(() => expect(palette).not.toHaveAttribute("data-ark-state"));

    opener.focus();
    palette.show();
    team.focus();
    await settled(palette);
    await expect(team).toHaveFocus();
    const active = activeValue(palette);
    for (const key of ["ArrowDown", "End", "Home", "Enter"]) {
      await expect(press(team, { key }), `${key} fica com o campo`).toBe(true);
    }
    await expect(activeValue(palette)).toBe(active);

    const all = canvas.getByRole("button", { name: "Ver todos os atalhos" });
    all.addEventListener("click", () => events.push("click"));
    await userEvent.tab();
    await expect(all).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(events).toEqual(["click"]);
    await expect(palette.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(opener).toHaveFocus());

    // Com `autofocus` o navegador leva o foco ao campo assim que o painel aparece; ao fechar, volta a quem abriu.
    team.autofocus = true;
    palette.show();
    await waitFor(() => expect(team).toHaveFocus());
    palette.close();
    await closed();
    await waitFor(() => expect(opener).toHaveFocus());
    await expect(events).toEqual(["click"]);
  }
};

// No celular o leitor de tela não tem o Esc nem alcança o fundo: o botão de fechar existe só para ele, fora da tela e
// do Tab. E as opções só têm papel e nome no Chromium se a lista que é dona delas for desenhada.
export const ScreenReaderExit = {
  tags: ["!autodocs"],
  render: () => createScene(createPalette({ lang: "pt", testid: "saida" }), "Botão de fechar para o leitor de tela."),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    const opener = canvas.getByText("Abrir paleta");
    opener.focus();
    palette.show();
    await settled(palette);
    const list = palette.querySelector('[data-testid="saida-list"]') as HTMLElement;
    await expect(getComputedStyle(list).display).not.toBe("none");
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(1);

    const close = canvas.getByRole("button", { name: "Fechar" });
    await expect(close).toHaveAttribute("data-ark", "command-palette-close");
    await expect(close.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await expect(canvas.getByRole("combobox")).toHaveFocus();
    await userEvent.tab();
    await expect(close).not.toHaveFocus();
    close.click();
    await waitFor(() => expect(palette).not.toHaveAttribute("data-ark-state"));
    await waitFor(() => expect(opener).toHaveFocus());
    palette.setAttribute("lang", "es");
    await expect(close.textContent).toBe("Cerrar");
  }
};

// Mais comandos do que cabem, com descrição que quebra de linha: a coluna encolhia cada opção até 36 px, e o texto de
// uma saía por cima da seguinte.
export const LongDescriptions = {
  render: () => {
    const palette = createPalette({ lang: "pt" }, []);
    for (const name of [
      "Publicar",
      "Duplicar",
      "Arquivar",
      "Exportar",
      "Compartilhar",
      "Mover",
      "Renomear",
      "Bloquear"
    ]) {
      const item = createItem({ value: name.toLowerCase(), label: "", group: "Página" });
      const text = document.createElement("div");
      const title = document.createElement("div");
      title.textContent = `${name} esta página`;
      const detail = document.createElement("div");
      detail.style.color = "var(--ark-color-fg-muted)";
      detail.textContent =
        "Vale para a página aberta e para todas as que estão dentro dela, e quem tem acesso recebe um aviso por e-mail com o nome de quem fez a mudança.";
      text.append(title, detail);
      item.replaceChildren(text);
      item.setAttribute("label", title.textContent);
      palette.append(item);
    }
    return createScene(palette, "Cada opção tem a altura do próprio texto, e a lista rola.");
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    palette.show();
    await settled(palette);
    const items = Array.from(palette.querySelectorAll<HTMLElement>("ark-command-item"));
    await expect(palette.scrollHeight).toBeGreaterThan(palette.clientHeight);
    items.forEach((item, index) => {
      expect(item.scrollHeight, item.getAttribute("value") ?? "").toBeLessThanOrEqual(item.clientHeight);
      const next = items[index + 1]?.getBoundingClientRect().top;
      if (next !== undefined) expect(item.getBoundingClientRect().bottom).toBeLessThanOrEqual(next + 0.5);
    });
    palette.close();
  }
};

// O ícone do app ao lado de um texto que quebra em mais de uma linha não encolhe.
export const LongTextKeepsTheIcon = {
  render: () => {
    const palette = createPalette({ lang: "pt" }, [
      { value: "short", label: "Copiar" },
      {
        value: "long",
        label:
          "Duplicar o registro com todos os anexos, os comentários e o histórico de alterações, e avisar por e-mail quem acompanha o original"
      }
    ]);
    for (const item of palette.querySelectorAll("ark-command-item")) {
      item.insertAdjacentHTML(
        "afterbegin",
        '<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="7"></circle></svg>'
      );
    }
    return createScene(palette, "Os ícones têm o mesmo tamanho, e os textos começam na mesma coluna.");
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    palette.show();
    await settled(palette);
    const [short, long] = Array.from(palette.querySelectorAll<HTMLElement>("ark-command-item"));
    await expect(long.offsetHeight).toBeGreaterThan(short.offsetHeight);
    for (const item of [short, long]) {
      await expect(getComputedStyle(item.querySelector("svg")!).width).toBe("20px");
    }
    palette.close();
  }
};

export const TestHooks = {
  render: () =>
    createScene(createPalette({ lang: "pt", testid: "paleta" }), "Hooks: abra a paleta e inspecione os data-ark."),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const palette = canvasElement.querySelector("ark-command-palette") as PaletteEl;
    palette.show();
    await expect(palette).toHaveAttribute("data-testid", "paleta");
    for (const part of ["input", "close", "list", "group", "empty"]) {
      await expect(canvasElement.querySelector(`[data-ark="command-palette-${part}"]`)).toHaveAttribute(
        "data-testid",
        `paleta-${part}`
      );
    }
    await expect(canvasElement.querySelectorAll('[data-ark="command-item"]')).toHaveLength(7);
    palette.close();
  }
};
