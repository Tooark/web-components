import * as components from "@tooark/web-components";
import { expect, userEvent, waitFor } from "storybook/test";

// O React troca um filho único de texto por `textContent` quando o elemento tem outros filhos, e o Vue faz o mesmo
// com uma interpolação única numa tag crua: todos os filhos saem, inclusive os nós do componente. Estas stories
// trocam o texto direto, elemento por elemento, e conferem que os nós próprios voltaram (os mesmos nós, não cópias),
// que o texto novo ficou e que nenhum elemento entra em laço ao reagir. As últimas fazem o mesmo com os elementos cujo
// conteúdo são outros elementos (opções, passos, slides, o prefixo de um campo).
const meta = {
  title: "Core/OwnNodes",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

type Case = { tag: string; attrs?: Record<string, string> };

// Elementos que recebem texto do app como conteúdo, com os atributos que criam nós próprios ao lado dele.
const CASES: Case[] = [
  { tag: "ark-alert", attrs: { heading: "Título" } },
  { tag: "ark-alert", attrs: { dismissible: "" } },
  { tag: "ark-badge", attrs: { removable: "" } },
  { tag: "ark-card", attrs: { heading: "Título" } },
  { tag: "ark-card", attrs: { heading: "Título", href: "#destino" } },
  { tag: "ark-empty", attrs: { heading: "Título" } },
  { tag: "ark-empty", attrs: { description: "Descrição" } },
  { tag: "ark-empty", attrs: { heading: "Título", description: "Descrição" } },
  { tag: "ark-checkbox" },
  { tag: "ark-checkbox", attrs: { label: "Rótulo", helper: "Ajuda" } },
  { tag: "ark-radio" },
  { tag: "ark-radio", attrs: { label: "Rótulo", helper: "Ajuda" } },
  { tag: "ark-switch" },
  { tag: "ark-switch", attrs: { helper: "Ajuda" } },
  { tag: "ark-dialog" },
  { tag: "ark-dialog", attrs: { label: "Título" } },
  { tag: "ark-drawer" },
  { tag: "ark-drawer", attrs: { label: "Título" } },
  { tag: "ark-button", attrs: { href: "#destino" } },
  { tag: "ark-button", attrs: { loading: "" } },
  { tag: "ark-button", attrs: { status: "success", "status-label": "Feito" } },
  { tag: "ark-nav-item", attrs: { label: "Início" } },
  { tag: "ark-nav-item", attrs: { href: "#destino" } },
  { tag: "ark-menu-item", attrs: { checked: "true" } },
  { tag: "ark-tab", attrs: { dirty: "" } },
  { tag: "ark-timeline-item", attrs: { heading: "Título", datetime: "2026-11-20" } }
];

type ChildrenCase = Case & {
  /** Conteúdo do app, antes e depois da troca, com o mesmo número de filhos. */
  html: string;
  next: string;
  /** Elemento em volta, que também observa os filhos. */
  parent?: string;
  /** Controle próprio que recebe foco: o foco fica nele durante a troca. */
  control?: string;
};

// Elementos cujo conteúdo são outros elementos, com os atributos que criam nós próprios ao lado deles.
const CHILDREN_CASES: ChildrenCase[] = [
  {
    tag: "ark-command-palette",
    attrs: { label: "Comandos" },
    html: `<ark-command-item value="a">Abrir</ark-command-item>`,
    next: `<ark-command-item value="b">Salvar</ark-command-item>`
  },
  {
    tag: "ark-tooltip",
    attrs: { content: "Dica" },
    html: `<button type="button">Copiar</button>`,
    next: `<button type="button">Colar</button>`
  },
  {
    tag: "ark-tree-item",
    attrs: { label: "src", value: "src", icon: "folder", expanded: "" },
    html: `<ark-tree-item label="a.ts" value="a"></ark-tree-item>`,
    next: `<ark-tree-item label="b.ts" value="b"></ark-tree-item>`,
    parent: "ark-tree",
    control: "tree-item-row"
  },
  {
    tag: "ark-nav",
    attrs: { label: "Principal", collapsible: "", collapsed: "" },
    html: `<ark-nav-item label="Início" value="a"></ark-nav-item>`,
    next: `<ark-nav-item label="Projetos" value="b"></ark-nav-item>`,
    control: "nav-toggle"
  },
  {
    tag: "ark-nav",
    attrs: { label: "Principal", variant: "navbar", overflow: "arrows" },
    html: `<ark-nav-item label="Início" value="a"></ark-nav-item>`,
    next: `<ark-nav-item label="Projetos" value="b"></ark-nav-item>`
  },
  {
    tag: "ark-tabs",
    attrs: { label: "Arquivos", overflow: "arrows", "separate-actions": "" },
    html: `<ark-tab value="a">a.ts</ark-tab><ark-tab value="b">b.ts</ark-tab>`,
    next: `<ark-tab value="c">c.ts</ark-tab><ark-tab value="d">d.ts</ark-tab>`
  },
  {
    tag: "ark-nav-group",
    attrs: { label: "Projetos", expandable: "" },
    html: `<ark-nav-item label="Um" value="a"></ark-nav-item>`,
    next: `<ark-nav-item label="Dois" value="b"></ark-nav-item>`,
    parent: "ark-nav",
    control: "nav-group-heading"
  },
  {
    tag: "ark-radio-group",
    attrs: { label: "Plano", helper: "Ajuda" },
    html: `<ark-radio value="a" label="Mensal"></ark-radio>`,
    next: `<ark-radio value="b" label="Anual"></ark-radio>`
  },
  {
    tag: "ark-stepper",
    attrs: { controls: "", "autoplay-ms": "60000" },
    html: `<ark-step label="Conta"></ark-step><ark-step label="Fim"></ark-step>`,
    next: `<ark-step label="Rede"></ark-step><ark-step label="Resumo"></ark-step>`,
    control: "stepper-play"
  },
  {
    tag: "ark-carousel",
    html: "<div>Um</div><div>Dois</div>",
    next: "<div>Três</div><div>Quatro</div>",
    control: "carousel-arrow-next"
  },
  {
    tag: "ark-menu-group",
    attrs: { label: "Arquivo" },
    html: `<ark-menu-item value="a">Abrir</ark-menu-item>`,
    next: `<ark-menu-item value="b">Salvar</ark-menu-item>`
  },
  {
    tag: "ark-input",
    attrs: { label: "Senha", helper: "Ajuda", type: "password", reveal: "" },
    html: `<span slot="prefix">R$</span>`,
    next: `<span slot="prefix">US$</span>`,
    control: "input"
  },
  {
    tag: "ark-progress",
    attrs: { label: "Envio", value: "40", variant: "ring", "show-value": "" },
    html: `<span slot="center">Lote 1</span>`,
    next: `<span slot="center">Lote 2</span>`
  }
];

// Todos os atributos que algum elemento usa para criar nós próprios, de uma vez, na varredura de laços.
const ALL_ATTRS: Record<string, string> = {
  label: "Rótulo",
  heading: "Título",
  description: "Descrição",
  content: "Dica",
  helper: "Ajuda",
  href: "#destino",
  overflow: "arrows",
  "separate-actions": ""
};

const TAGS = (Object.values(components) as unknown[])
  .filter((value): value is { tagName: string } & CustomElementConstructor => {
    return typeof value === "function" && typeof (value as { tagName?: unknown }).tagName === "string";
  })
  .map((value) => value.tagName);

const settle = async (): Promise<void> => {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await new Promise((resolve) => setTimeout(resolve, 20));
};

// Conta as inserções no host e, passado o teto, deixa de inserir: um laço vira uma falha em vez de travar a suíte.
const CEILING = 50;
const countInsertions = (host: HTMLElement): { count: number } => {
  const state = { count: 0 };
  const insertBefore = host.insertBefore.bind(host);
  const appendChild = host.appendChild.bind(host);
  const append = host.append.bind(host);
  const prepend = host.prepend.bind(host);
  const over = (): boolean => ++state.count > CEILING;
  host.insertBefore = (<T extends Node>(node: T, child: Node | null): T =>
    over() ? node : insertBefore(node, child)) as typeof host.insertBefore;
  host.appendChild = (<T extends Node>(node: T): T => (over() ? node : appendChild(node))) as typeof host.appendChild;
  host.append = (...nodes: (Node | string)[]): void => (over() ? undefined : append(...nodes));
  host.prepend = (...nodes: (Node | string)[]): void => (over() ? undefined : prepend(...nodes));
  return state;
};

const mount = async (root: HTMLElement, { tag, attrs = {} }: Case): Promise<HTMLElement> => {
  const host = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) host.setAttribute(name, value);
  host.textContent = "Texto";
  root.append(host);
  await settle();
  return host;
};

const describe = ({ tag, attrs = {} }: Case): string => `${tag}[${Object.keys(attrs).join(",")}]`;

export const TextReplacedKeepsOwnNodes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const problems: string[] = [];
    for (const item of CASES) {
      const host = await mount(canvasElement, item);
      const own = [...host.children];
      const parts = [...host.querySelectorAll("[data-ark]")].map((node) => node.getAttribute("data-ark")).sort();
      const insertions = countInsertions(host);
      if (own.length === 0) problems.push(`${describe(item)}: sem nós próprios para conferir`);
      for (const text of ["Novo", "Fora da página"]) {
        const name = `${describe(item)}, ${text}`;
        // A segunda troca é com o elemento fora da página, e ele volta em seguida.
        if (text !== "Novo") host.remove();
        host.textContent = text;
        if (!host.isConnected) canvasElement.append(host);
        await settle();
        const lost = own.filter((node) => node.parentNode !== host).length;
        const after = [...host.querySelectorAll("[data-ark]")].map((node) => node.getAttribute("data-ark")).sort();
        if (lost) problems.push(`${name}: ${lost} de ${own.length} nós próprios fora do host`);
        if (after.join() !== parts.join()) problems.push(`${name}: partes ${parts.join(" ")} -> ${after.join(" ")}`);
        if (!host.textContent?.includes(text)) problems.push(`${name}: o texto novo sumiu`);
      }
      if (insertions.count > CEILING) problems.push(`${describe(item)}: laço (${insertions.count} inserções)`);
      host.remove();
    }
    expect(problems).toEqual([]);
  }
};

// Varredura de todas as tags exportadas, com e sem os atributos: trocar o texto nunca pode entrar em laço (o
// ark-empty com título e descrição travava a página). Um elemento novo entra sozinho.
export const NoElementLoopsOnTextReplacement = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    expect(TAGS.length).toBeGreaterThan(50);
    const loops: string[] = [];
    for (const tag of TAGS) {
      for (const attrs of [{}, ALL_ATTRS]) {
        const host = await mount(canvasElement, { tag, attrs });
        const insertions = countInsertions(host);
        host.textContent = "Novo";
        await settle();
        if (insertions.count > CEILING) loops.push(describe({ tag, attrs }));
        host.remove();
      }
    }
    expect(loops).toEqual([]);
  }
};

// O foco num nó próprio que sai com o texto volta para ele: a pessoa não perde o lugar.
export const FocusComesBackToTheRestoredNode = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert = await mount(canvasElement, { tag: "ark-alert", attrs: { dismissible: "" } });
    const dismiss = alert.querySelector<HTMLButtonElement>('[data-ark-chrome="dismiss"]')!;
    dismiss.focus();
    expect(document.activeElement).toBe(dismiss);
    alert.textContent = "Novo";
    await waitFor(() => expect(document.activeElement).toBe(dismiss));
    expect(dismiss.parentNode).toBe(alert);
  }
};

// Um foco que saiu antes, de propósito (para o <body>, com o nó ainda na página), não é puxado de volta.
export const FocusThatLeftIsNotPulledBack = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert = await mount(canvasElement, { tag: "ark-alert", attrs: { dismissible: "" } });
    const dismiss = alert.querySelector<HTMLButtonElement>('[data-ark-chrome="dismiss"]')!;
    dismiss.focus();
    dismiss.blur();
    expect(document.activeElement).toBe(document.body);
    // A pessoa saiu antes (um clique fora); o texto muda depois, em outra tarefa.
    await settle();
    alert.textContent = "Novo";
    await settle();
    expect(dismiss.parentNode).toBe(alert);
    expect(document.activeElement).toBe(document.body);
  }
};

// O rótulo de um switch que muda no clique que o focou (Ligado/Desligado): o trilho volta e continua focado, e o
// estado escolhido fica.
export const SwitchLabelChangeKeepsFocusAndState = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const toggle = await mount(canvasElement, { tag: "ark-switch" });
    toggle.addEventListener("change", () => {
      toggle.textContent = (toggle as HTMLElement & { checked: boolean }).checked ? "Ligado" : "Desligado";
    });
    const track = toggle.querySelector<HTMLButtonElement>('[role="switch"]')!;
    track.focus();
    track.click();
    await waitFor(() => expect(document.activeElement).toBe(track));
    expect(track.parentNode).toBe(toggle);
    expect(track).toHaveAttribute("aria-checked", "true");
    expect(toggle.textContent).toContain("Ligado");
  }
};

// Num dialog aberto, o botão de fechar focado volta com o cabeçalho e continua com o foco, na primeira troca do texto e
// nas seguintes; a armadilha de foco não o troca pelo painel depois.
export const DialogCloseButtonKeepsFocus = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await mount(canvasElement, { tag: "ark-dialog", attrs: { label: "Título" } });
    (dialog as HTMLElement & { show(): void }).show();
    const close = dialog.querySelector<HTMLButtonElement>('[data-ark="dialog-close"]')!;
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    close.focus();
    for (const text of ["Novo", "Outro"]) {
      dialog.textContent = text;
      await waitFor(() => expect(document.activeElement).toBe(close));
      await settle();
      expect(document.activeElement).toBe(close);
      expect(close.isConnected).toBe(true);
    }
    (dialog as HTMLElement & { close(): void }).close();
  }
};

// O link esticado de um ark-button com href, focado pelo teclado, volta e continua focado quando o rótulo muda
// (um "Ver 3 itens" que vira "Ver 4 itens").
export const LinkButtonKeepsFocusAndHref = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const button = await mount(canvasElement, { tag: "ark-button", attrs: { href: "#destino" } });
    const link = button.querySelector<HTMLAnchorElement>('[data-ark="button-link"]')!;
    link.focus();
    expect(document.activeElement).toBe(link);
    button.textContent = "Ver 4 itens";
    await waitFor(() => expect(document.activeElement).toBe(link));
    expect(link.parentNode).toBe(button);
    expect(link).toHaveAttribute("href", "#destino");
  }
};

const nodesOf = (html: string): Node[] => {
  const template = document.createElement("template");
  template.innerHTML = html;
  return Array.from(document.importNode(template.content, true).childNodes);
};

/** Monta o elemento com o conteúdo do app e devolve, à parte, os nós que ele criou. */
const mountChildren = async (
  root: HTMLElement,
  { tag, attrs = {}, html, parent }: ChildrenCase
): Promise<{ host: HTMLElement; own: Node[] }> => {
  const host = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) host.setAttribute(name, value);
  const app = nodesOf(html);
  host.append(...app);
  if (parent) {
    const around = document.createElement(parent);
    around.append(host);
    root.append(around);
  } else {
    root.append(host);
  }
  await settle();
  return { host, own: [...host.childNodes].filter((node) => !app.includes(node)) };
};

type Swap = {
  way: string;
  run(host: HTMLElement, html: string): void | Promise<void>;
  /** O elemento sai da página no meio da troca: o foco sai com ele, e não volta sozinho. */
  leaves?: boolean;
};

// Os jeitos de trocar todos os filhos de uma vez.
const replaceAll: Swap["run"] = (host, html) => host.replaceChildren(...nodesOf(html));
const SWAPS: Swap[] = [
  { way: "replaceChildren", run: replaceAll },
  {
    way: "innerHTML",
    run: (host, html) => {
      host.innerHTML = html;
    }
  },
  {
    way: "um por um",
    run: (host, html) => {
      while (host.firstChild) host.firstChild.remove();
      host.append(...nodesOf(html));
    }
  },
  {
    // O React e o Vue numa tag crua cujo conteúdo alterna entre "Carregando…" e os itens.
    way: "texto, e depois os itens",
    run: async (host, html) => {
      host.textContent = "Carregando…";
      await settle();
      host.textContent = "";
      host.append(...nodesOf(html));
    }
  },
  {
    way: "fora da página",
    leaves: true,
    run: (host, html) => {
      const around = host.parentNode;
      host.remove();
      replaceAll(host, html);
      around?.append(host);
    }
  },
  {
    way: "mudando de lugar em seguida",
    leaves: true,
    run: (host, html) => {
      replaceAll(host, html);
      host.parentNode?.append(host);
    }
  }
];

// Trocar os filhos de uma vez não leva o que o elemento desenhou: os mesmos nós voltam, na mesma ordem em volta do
// conteúdo novo, e o foco que estava num deles continua lá.
export const ChildrenReplacedKeepsOwnNodes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const problems: string[] = [];
    for (const item of CHILDREN_CASES) {
      for (const { way, run, leaves = false } of SWAPS) {
        const name = `${describe(item)}, ${way}`;
        const { host, own } = await mountChildren(canvasElement, item);
        const order = () => [...host.childNodes].map((node) => (own.includes(node) ? own.indexOf(node) : "app")).join();
        const before = order();
        const control = item.control ? host.querySelector<HTMLElement>(`[data-ark="${item.control}"]`) : null;
        control?.focus();
        if (item.control && document.activeElement !== control) problems.push(`${name}: o controle não recebeu foco`);
        const insertions = countInsertions(host);

        await run(host, item.next);
        await settle();

        if (own.length === 0) problems.push(`${name}: sem nós próprios para conferir`);
        if (order() !== before) problems.push(`${name}: ${before} -> ${order()}`);
        if (host.textContent?.includes(nodesOf(item.html)[0].textContent || "?")) {
          problems.push(`${name}: conteúdo velho`);
        }
        if (insertions.count > CEILING) problems.push(`${name}: laço (${insertions.count} inserções)`);
        if (control && (document.activeElement === control) === leaves) {
          problems.push(`${name}: foco em ${document.activeElement?.localName}`);
        }
        canvasElement.replaceChildren();
      }
    }
    expect(problems).toEqual([]);
  }
};

type Panel = HTMLElement & { show(): void; close(): void };

// Numa gaveta aberta, o focus trap dela põe no painel o foco de quem saiu da página, e num elemento criado depois de ela
// abrir faz isso antes de os nós voltarem. O foco termina no controle do mesmo jeito.
export const OpenDrawerDoesNotTakeTheFocus = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const drawer = document.createElement("ark-drawer") as Panel;
    drawer.setAttribute("label", "Gaveta");
    canvasElement.append(drawer);
    drawer.show();
    await settle();
    const problems: string[] = [];
    const label: ChildrenCase = { tag: "ark-switch", html: "Desligado", next: "Ligado", control: "switch" };
    for (const item of [label, ...CHILDREN_CASES]) {
      if (!item.control) continue;
      for (const { way, run, leaves } of SWAPS) {
        if (leaves) continue;
        const { host } = await mountChildren(drawer, item);
        const control = host.querySelector<HTMLElement>(`[data-ark="${item.control}"]`);
        control?.focus();
        await run(host, item.next);
        await settle();
        if (!control || document.activeElement !== control) {
          problems.push(`${describe(item)}, ${way}: foco em ${document.activeElement?.localName}`);
        }
        (item.parent ? host.parentElement : host)?.remove();
      }
    }
    drawer.close();
    expect(problems).toEqual([]);
  }
};

// A busca no servidor: a cada `ark-query` o app troca todas as opções de uma vez. O campo sai e volta no meio da
// digitação com o texto, o cursor e o foco, e o Enter escolhe na lista nova. O teclado é o de verdade porque é o
// navegador que decide onde o cursor fica.
export const PaletteKeepsTypingWhileOptionsAreSwapped = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { userEvent: keyboard } = await import("vitest/browser");
    const { host } = await mountChildren(canvasElement, {
      tag: "ark-command-palette",
      attrs: { label: "Comandos", "query-delay": "20" },
      html: `<ark-command-item value="recente" group="Recentes">Recente</ark-command-item>`,
      next: ""
    });
    const palette = host as Panel;
    const queries: string[] = [];
    const chosen: string[] = [];
    const routes = (query: string): string =>
      ["GET", "POST"]
        .map((verb) => `<ark-command-item value="${verb}-${query}" group="Rotas">${verb} /${query}</ark-command-item>`)
        .join("");
    palette.addEventListener("ark-query", (event) => {
      const { query } = (event as CustomEvent<{ query: string }>).detail;
      queries.push(query);
      replaceAll(palette, routes(query));
    });
    palette.addEventListener("ark-select", (event) => {
      chosen.push((event as CustomEvent<{ value: string }>).detail.value);
    });

    const field = palette.querySelector("input")!;
    palette.show();
    await waitFor(() => expect(document.activeElement).toBe(field));

    await keyboard.keyboard("usr");
    await waitFor(() => expect(queries.at(-1)).toBe("usr"));
    await settle();
    expect(document.activeElement).toBe(field);
    expect(palette.querySelector('[data-ark="command-palette-group"]')).toHaveTextContent("Rotas");

    // As respostas que chegam com o cursor no meio do texto não o tiram do lugar, seja qual for o jeito de trocar.
    await keyboard.keyboard("{ArrowLeft}");
    for (const { way, run, leaves } of SWAPS) {
      if (leaves) continue;
      await run(palette, routes("usr"));
      await settle();
      expect([way, document.activeElement]).toEqual([way, field]);
    }
    await keyboard.keyboard("e");
    expect(field.value).toBe("user");
    await waitFor(() => expect(queries.at(-1)).toBe("user"));
    await settle();

    await keyboard.keyboard("{ArrowDown}{Enter}");
    expect(chosen).toEqual(["POST-user"]);
  }
};

// O campo com a moeda no prefixo: trocar a moeda no meio da digitação não apaga o campo nem tira o cursor do lugar.
export const FieldKeepsTypingWhilePrefixIsSwapped = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { userEvent: keyboard } = await import("vitest/browser");
    const { host } = await mountChildren(canvasElement, {
      tag: "ark-input",
      attrs: { label: "Valor" },
      html: `<span slot="prefix">R$</span>`,
      next: ""
    });
    const field = host.querySelector("input")!;
    field.focus();
    await keyboard.keyboard("124{ArrowLeft}");
    replaceAll(host, `<span slot="prefix">US$</span>`);
    await settle();
    expect(document.activeElement).toBe(field);
    await keyboard.keyboard("3");
    expect(field.value).toBe("1234");
    expect(host.querySelector('[data-ark="input-prefix"]')).toHaveTextContent("US$");
  }
};

// A dica depois de o app trocar o gatilho: a que estava aberta fecha com o balão que saiu, em vez de ficar presa em
// `open`, e volta a abrir no gatilho novo, descrito por ela.
export const TooltipOpensOnTheSwappedTrigger = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { host } = await mountChildren(canvasElement, CHILDREN_CASES.find(({ tag }) => tag === "ark-tooltip")!);
    const bubble = host.querySelector<HTMLElement>('[data-ark="tooltip-bubble"]')!;
    // Pelo foco e sem ele, como a que o ponteiro abriu: no Chromium o gatilho focado que sai já a fecharia sozinho.
    const ways = [() => host.querySelector("button")!.focus(), () => (host as Panel).show()];
    for (const open of ways) {
      open();
      await waitFor(() => expect(bubble.matches(":popover-open")).toBe(true));
      host.innerHTML = `<button type="button">Colar</button>`;
      await settle();
      expect(host).not.toHaveAttribute("open");
      expect(bubble.matches(":popover-open")).toBe(false);
    }

    const trigger = host.querySelector("button")!;
    expect(trigger).toHaveAccessibleDescription("Dica");
    trigger.focus();
    await waitFor(() => expect(bubble.matches(":popover-open")).toBe(true));
    trigger.blur();
  }
};

// O ramo carregado ao abrir: a pessoa abre pelo teclado, os filhos chegam de uma vez no lugar do aviso e a linha segue
// com o foco, então a seta seguinte já entra no primeiro filho.
export const LoadedBranchKeepsTheRowFocused = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { host } = await mountChildren(canvasElement, {
      tag: "ark-tree-item",
      attrs: { label: "src", value: "src", lazy: "" },
      html: `<ark-tree-item label="Carregando…" value="aviso"></ark-tree-item>`,
      next: "",
      parent: "ark-tree"
    });
    host.parentElement!.addEventListener("ark-toggle", () => {
      replaceAll(
        host,
        `<ark-tree-item label="a.ts" value="a"></ark-tree-item><ark-tree-item label="b.ts" value="b"></ark-tree-item>`
      );
    });
    const row = host.querySelector<HTMLElement>('[data-ark="tree-item-row"]')!;
    row.focus();
    await userEvent.keyboard("{ArrowRight}");
    await settle();
    expect(document.activeElement).toBe(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.parentElement).toHaveAttribute("value", "a");
  }
};

// O anel pedido no mesmo passo da troca, com o texto do valor ainda fora do elemento.
export const RingAskedRightAfterTheSwap = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { host } = await mountChildren(canvasElement, {
      tag: "ark-progress",
      attrs: { label: "Envio", value: "40", "show-value": "" },
      html: `<span slot="center">Lote 1</span>`,
      next: ""
    });
    replaceAll(host, `<span slot="center">Lote 2</span>`);
    host.setAttribute("variant", "ring");
    await settle();
    const parts = [...host.children].map((node) => node.getAttribute("data-ark") ?? node.getAttribute("slot"));
    expect(parts).toEqual(["center", "progress-track", "progress-ring", "progress-value"]);
  }
};
