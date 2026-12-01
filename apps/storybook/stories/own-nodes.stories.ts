import * as components from "@tooark/web-components";
import { expect, waitFor } from "storybook/test";

// O React troca um filho único de texto por `textContent` quando o elemento tem outros filhos, e o Vue faz o mesmo
// com uma interpolação única numa tag crua: todos os filhos saem, inclusive os nós do componente. Estas stories
// trocam o texto direto, elemento por elemento, e conferem que os nós próprios voltaram (os mesmos nós, não cópias),
// que o texto novo ficou e que nenhum elemento entra em laço ao reagir.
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

// Todos os atributos que algum elemento usa para criar nós próprios, de uma vez, na varredura de laços.
const ALL_ATTRS: Record<string, string> = {
  label: "Rótulo",
  heading: "Título",
  description: "Descrição",
  content: "Dica",
  helper: "Ajuda",
  href: "#destino"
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
      host.textContent = "Novo";
      await settle();
      const lost = own.filter((node) => node.parentNode !== host).length;
      const after = [...host.querySelectorAll("[data-ark]")].map((node) => node.getAttribute("data-ark")).sort();
      if (own.length === 0) problems.push(`${describe(item)}: sem nós próprios para conferir`);
      if (lost) problems.push(`${describe(item)}: ${lost} de ${own.length} nós próprios fora do host`);
      if (after.join() !== parts.join())
        problems.push(`${describe(item)}: partes ${parts.join(" ")} -> ${after.join(" ")}`);
      if (!host.textContent?.includes("Novo")) problems.push(`${describe(item)}: o texto novo sumiu`);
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

// Num dialog aberto, o botão de fechar focado volta com o cabeçalho e continua com o foco; a armadilha de foco não o
// troca pelo painel depois.
export const DialogCloseButtonKeepsFocus = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await mount(canvasElement, { tag: "ark-dialog", attrs: { label: "Título" } });
    (dialog as HTMLElement & { show(): void }).show();
    const close = dialog.querySelector<HTMLButtonElement>('[data-ark="dialog-close"]')!;
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    close.focus();
    dialog.textContent = "Novo";
    await waitFor(() => expect(document.activeElement).toBe(close));
    await settle();
    expect(document.activeElement).toBe(close);
    expect(close.isConnected).toBe(true);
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
