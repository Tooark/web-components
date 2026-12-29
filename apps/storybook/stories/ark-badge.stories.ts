import type { ArkBadgeSize, ArkBadgeVariant, ArkIntent, ArkRounded, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { colorContrast, textContrast } from "./contrast";

const INTENTS: ArkIntent[] = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"];
const VARIANTS: ArkBadgeVariant[] = ["soft", "solid", "outline"];
const SIZES: ArkBadgeSize[] = ["xs", "sm", "md"];

const meta = {
  title: "Core/ArkBadge",
  parameters: {
    docs: {
      description: {
        component:
          "Rótulo curto de status ou categoria. O próprio host é o badge: ícone e texto entram como filhos e ficam onde estão. `intent` (padrão neutral), `variant` soft/solid/outline, `size` xs/sm/md, `rounded` (padrão full) e `color` para cores do app (métodos HTTP, tags) com fundo suave por color-mix. Não é interativo: um badge clicável é um ark-button pequeno."
      }
    }
  },
  argTypes: withDocs("ark-badge", {
    intent: { control: "select", options: INTENTS },
    variant: { control: "inline-radio", options: VARIANTS },
    size: { control: "inline-radio", options: SIZES },
    rounded: { control: "select", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
    color: { control: "color", description: "Cor própria; vence o intent" },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    label: { control: "text" }
  }),
  args: {
    intent: "neutral",
    variant: "soft",
    size: "md",
    rounded: "full",
    color: "",
    theme: "auto",
    label: "Badge"
  }
};

export default meta;

type StoryArgs = {
  intent: ArkIntent;
  variant: ArkBadgeVariant;
  size: ArkBadgeSize;
  rounded: ArkRounded;
  color: string;
  theme: ArkTheme;
  label: string;
};

function createBadge(
  label: string,
  options: {
    intent?: string;
    variant?: string;
    size?: string;
    rounded?: string;
    color?: string;
    theme?: string;
    testid?: string;
  } = {}
): HTMLElement {
  const el = document.createElement("ark-badge");
  if (options.intent) el.setAttribute("intent", options.intent);
  if (options.variant) el.setAttribute("variant", options.variant);
  if (options.size) el.setAttribute("size", options.size);
  if (options.rounded) el.setAttribute("rounded", options.rounded);
  if (options.color) el.setAttribute("color", options.color);
  if (options.theme) el.setAttribute("theme", options.theme);
  if (options.testid) el.setAttribute("testid", options.testid);
  el.textContent = label;
  return el;
}

function createRow(): HTMLElement {
  const row = document.createElement("div");
  row.className = "flex flex-wrap items-center gap-2";
  return row;
}

function createColumn(): HTMLElement {
  const column = document.createElement("div");
  column.className = "flex flex-col gap-3";
  return column;
}

export const Playground = {
  render: ({ label, ...options }: StoryArgs) => createBadge(label, options)
};

export const Intents = {
  render: () => {
    const column = createColumn();
    for (const variant of VARIANTS) {
      const row = createRow();
      for (const intent of INTENTS) row.appendChild(createBadge(intent, { intent, variant }));
      column.appendChild(row);
    }
    return column;
  }
};

export const Sizes = {
  render: () => {
    const row = createRow();
    for (const size of SIZES) row.appendChild(createBadge(size, { size, intent: "primary" }));
    return row;
  }
};

export const Rounded = {
  render: () => {
    const row = createRow();
    for (const rounded of ["none", "sm", "md", "lg", "full"]) {
      row.appendChild(createBadge(rounded, { rounded, intent: "info", variant: "outline" }));
    }
    return row;
  }
};

// Cores do app, não da lib: métodos HTTP de um cliente de API.
const HTTP_METHODS: Array<[string, string]> = [
  ["GET", "#2563eb"],
  ["POST", "#16a34a"],
  ["PUT", "#d97706"],
  ["PATCH", "#7c3aed"],
  ["DELETE", "#dc2626"]
];

/** Cores de categoria comuns num app, das muito claras às muito escuras, e duas que mudam com o tema. */
const APP_COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#16a34a",
  "#0d9488",
  "#0ea5e9",
  "#2563eb",
  "#8b5cf6",
  "#db2777",
  "#64748b",
  "#111827",
  "#fde68a",
  "light-dark(#bae6fd, #4c1d95)",
  "var(--brand)"
];

export const CustomColors = {
  render: () => {
    const column = createColumn();
    for (const variant of VARIANTS) {
      const row = createRow();
      for (const [method, color] of HTTP_METHODS) {
        row.appendChild(createBadge(method, { color, variant, rounded: "sm", size: "sm" }));
      }
      column.appendChild(row);
    }
    return column;
  }
};

export const WithIcon = {
  render: () => {
    const row = createRow();
    for (const intent of ["success", "warning", "danger"]) {
      const badge = createBadge("", { intent });
      // Ícone do usuário: qualquer SVG, sem biblioteca embutida.
      badge.innerHTML =
        '<svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="currentColor"></circle></svg>';
      badge.appendChild(
        document.createTextNode(intent === "success" ? "Online" : intent === "warning" ? "Degradado" : "Offline")
      );
      row.appendChild(badge);
    }
    return row;
  }
};

export const DarkTheme = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.style.borderRadius = "12px";
    wrap.style.background = "#0f172a";
    const column = createColumn();
    for (const variant of VARIANTS) {
      const row = createRow();
      for (const intent of INTENTS) row.appendChild(createBadge(intent, { intent, variant, theme: "dark" }));
      column.appendChild(row);
    }
    wrap.appendChild(column);
    return wrap;
  }
};

export const HostIsTheBadge = {
  render: () => createBadge("Ativo", { intent: "success" }),
  // O host carrega as classes; um framework que reescreve `class` não as apaga, e mudar o atributo troca a paleta.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const badge = canvasElement.querySelector<HTMLElement>("ark-badge")!;

    await expect(badge).toHaveAttribute("data-ark", "badge");
    await expect(badge).toHaveClass("ark:inline-flex");
    await expect(badge).toHaveClass("ark:bg-success-soft");
    await expect(badge.textContent).toBe("Ativo");

    badge.className = "custom";
    await waitFor(() => expect(badge).toHaveClass("custom"));
    await expect(badge).toHaveClass("ark:bg-success-soft");

    badge.setAttribute("variant", "solid");
    await expect(badge).toHaveClass("ark:bg-success");
    await expect(badge).not.toHaveClass("ark:bg-success-soft");

    badge.setAttribute("size", "xs");
    await expect(badge).toHaveClass("ark:px-1.5");
    await expect(badge).not.toHaveClass("ark:px-2.5");
  }
};

export const CustomColorUsesVariables = {
  render: () => createBadge("GET", { color: "#2563eb" }),
  // Com `color` as classes apontam para variáveis inline e o intent sai de cena; sem `color` tudo volta.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const badge = canvasElement.querySelector<HTMLElement>("ark-badge")!;

    await expect(badge).toHaveClass("ark:text-(--ark-badge-fg)");
    await expect(badge).not.toHaveClass("ark:bg-neutral-soft");
    // O texto é a cor puxada para o preto (lado claro), não a cor pura.
    await expect(badge.style.getPropertyValue("--ark-badge-fg")).toContain("#2563eb");
    await expect(badge.style.getPropertyValue("--ark-badge-bg")).toContain("color-mix");
    await expect(getComputedStyle(badge).color).not.toBe("rgb(37, 99, 235)");

    // Sólido: o fundo é a cor, e o texto é o que se lê sobre ela, aqui o branco.
    badge.setAttribute("variant", "solid");
    await expect(getComputedStyle(badge).backgroundColor).toBe("rgb(37, 99, 235)");
    await expect(textContrast(badge)).toBeCloseTo(colorContrast("rgb(255, 255, 255)", badge), 2);

    badge.removeAttribute("color");
    await expect(badge.style.getPropertyValue("--ark-badge-fg")).toBe("");
    await expect(badge).toHaveClass("ark:bg-neutral");
  }
};

// Texto do badge numa cor qualquer do app: ao menos 4,5:1 nas três variantes e nos dois temas, também com uma cor que
// muda com o tema. A cor pura como texto, e o branco sobre uma cor clara, reprovavam na maioria das cores médias.
export const CustomColorContrast = {
  render: () => {
    const wrap = createColumn();
    wrap.style.setProperty("--brand", "light-dark(#fde68a, #1e3a8a)");
    for (const theme of ["light", "dark"]) {
      // Cada bloco sobre a superfície do próprio lado: o fundo suave é translúcido e conta com a página por baixo.
      const block = createColumn();
      block.style.colorScheme = theme;
      block.style.background = "var(--ark-color-surface)";
      block.style.padding = "0.75rem";
      for (const variant of VARIANTS) {
        const row = createRow();
        for (const color of APP_COLORS) row.append(createBadge("Tag", { color, variant, theme, size: "sm" }));
        block.append(row);
      }
      wrap.append(block);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const badges = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-badge"));
    await expect(badges).toHaveLength(2 * VARIANTS.length * APP_COLORS.length);
    for (const badge of badges) {
      const name = ["variant", "color", "theme"].map((attr) => badge.getAttribute(attr)).join(" ");
      await expect(textContrast(badge), name).toBeGreaterThanOrEqual(4.5);
    }
  }
};

// O `style` do host também é do app: a variável que ele pôs lá volta quando `color` sai, e nenhum desenho a apaga.
export const AppVariablesStay = {
  render: () => {
    const badge = createBadge("Beta");
    badge.style.setProperty("--ark-badge-bg", "rebeccapurple");
    return badge;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const badge = canvasElement.querySelector<HTMLElement>("ark-badge")!;
    const variable = (): string => badge.style.getPropertyValue("--ark-badge-bg");
    await expect(variable()).toBe("rebeccapurple");
    badge.setAttribute("size", "xs");
    await expect(variable()).toBe("rebeccapurple");
    badge.setAttribute("color", "#16a34a");
    await expect(variable()).toContain("#16a34a");
    badge.removeAttribute("color");
    await expect(variable()).toBe("rebeccapurple");
  }
};

// Um selo mais largo que o lugar dele quebra a linha, em vez de sair da borda. Só entre palavras: o contador sobre um
// ícone fica inteiro. Numa tabela, que rola por dentro, e num pai `nowrap`, o texto segue numa linha só.
export const WrapsWhenNarrow = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col items-start gap-4";
    const status = '<ark-badge size="sm" intent="warning">Aguardando documentação</ark-badge>';
    wrap.innerHTML = `
      <ark-badge size="sm" intent="success">Ativo</ark-badge>
      <div data-case="box" style="width: 8rem">${status}</div>
      <div data-case="row" class="flex items-start gap-2" style="width: 20rem">
        <span>Contrato de aluguel do galpão</span>${status}
      </div>
      <div data-case="counter" class="relative" style="width: 1.5rem; height: 1.5rem">
        <ark-badge class="absolute left-3" size="sm" variant="solid" intent="danger">99+</ark-badge>
      </div>
      <div data-case="table" style="width: 8rem; overflow-x: auto" tabindex="0">
        <table><tbody><tr><td>${status}</td></tr></tbody></table>
      </div>
      <div data-case="nowrap" style="width: 8rem; overflow: hidden; white-space: nowrap">${status}</div>
      <div data-case="pre" style="white-space: pre-wrap"><ark-badge size="sm">\n    Ativo\n  </ark-badge></div>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const line = canvasElement.querySelector("ark-badge")!.getBoundingClientRect().height;
    const place = (name: string) => canvasElement.querySelector<HTMLElement>(`[data-case="${name}"]`)!;
    const badge = (name: string) => place(name).querySelector("ark-badge")!.getBoundingClientRect();

    await expect(badge("box").right).toBeLessThanOrEqual(place("box").getBoundingClientRect().right);
    await expect(badge("box").height).toBeGreaterThan(line * 1.5);
    // Ao lado de um título, quem cede é o título.
    await expect(badge("row").right).toBeLessThanOrEqual(place("row").getBoundingClientRect().right);
    for (const name of ["row", "counter", "table", "nowrap", "pre"]) {
      await expect(Math.round(badge(name).height), name).toBe(Math.round(line));
    }
  }
};

export const TestHooks = {
  render: () => createBadge("Novo", { testid: "status-badge" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const badge = canvasElement.querySelector<HTMLElement>("ark-badge")!;
    await expect(badge).toHaveAttribute("data-ark", "badge");
    await expect(badge).toHaveAttribute("data-testid", "status-badge");
  }
};

// removable, opt-in: um botão próprio de remover, nomeado com o texto do badge, que emite ark-remove; tirar o badge da
// tela é do app (aqui, o listener o remove).
export const Removable = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex gap-2";
    for (const text of ["TypeScript", "Rust"]) {
      const badge = document.createElement("ark-badge");
      badge.setAttribute("removable", "");
      badge.setAttribute("intent", "primary");
      badge.textContent = text;
      badge.addEventListener("ark-remove", () => badge.remove());
      wrap.appendChild(badge);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const remove = await canvas.findByRole("button", { name: "Remove TypeScript" });
    await expect(remove).toHaveAttribute("data-ark", "badge-remove");

    // O nome segue o texto do badge e o idioma.
    const rust = canvasElement.querySelectorAll("ark-badge")[1] as HTMLElement;
    rust.firstChild!.nodeValue = "Go";
    await waitFor(() => expect(canvas.getByRole("button", { name: "Remove Go" })).toBeInTheDocument());
    rust.setAttribute("lang", "pt");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Remover Go" })).toBeInTheDocument());

    await userEvent.click(remove);
    await expect(canvasElement.querySelectorAll("ark-badge")).toHaveLength(1);
    rust.removeAttribute("removable");
    await waitFor(() => expect(rust.querySelector("button")).toBeNull());
  }
};
