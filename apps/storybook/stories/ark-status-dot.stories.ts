import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { expect, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkStatusDot",
  parameters: {
    docs: {
      description: {
        component:
          'Ponto de status: o host é o ponto na cor do `intent` (padrão `neutral`). `label` (ou um `aria-label`/`aria-labelledby` seu) o torna um `role="img"` com esse nome; sem nome é decorativo, para quando o texto ao lado já diz o estado. Não deve ser o único sinal de um estado, porque para quem enxerga é só uma cor: ponha um texto ao lado ou use o `ark-mark`. `size` de 0,375 a 1 rem. Estático por desenho: nunca pulsa (WCAG 2.2.2).'
      }
    }
  },
  argTypes: withDocs("ark-status-dot", {
    intent: { control: "select", options: ["neutral", "success", "warning", "danger", "info", "primary", "secondary"] },
    label: { control: "text" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    intent: "success",
    label: "Conectado",
    size: "md",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  intent: ArkIntent;
  label: string;
  size: ArkSize;
  theme: ArkTheme;
  testid?: string;
};

function createDot(args: Partial<StoryArgs>): HTMLElement {
  const el = document.createElement("ark-status-dot");
  if (args.intent) el.setAttribute("intent", args.intent);
  if (args.label) el.setAttribute("label", args.label);
  if (args.size) el.setAttribute("size", args.size);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createDot(args)
};

// O caso do app: ponto decorativo (sem label) ao lado do texto que diz o estado.
export const WithText = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-2 text-sm";
    for (const [intent, text] of [
      ["neutral", "Verificando conexão"],
      ["success", "Conectado"],
      ["warning", "Instavel"],
      ["danger", "Sem conexão"]
    ] as [ArkIntent, string][]) {
      const line = document.createElement("div");
      line.className = "flex items-center gap-2";
      line.appendChild(createDot({ intent }));
      line.append(text);
      wrap.appendChild(line);
    }
    return wrap;
  }
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-center gap-4";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[])
      wrap.appendChild(createDot({ size, intent: "success", label: size }));
    return wrap;
  }
};

export const Intents = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-center gap-4";
    for (const intent of ["neutral", "success", "warning", "danger", "info", "primary", "secondary"] as ArkIntent[]) {
      wrap.appendChild(createDot({ intent, size: "lg", label: intent }));
    }
    return wrap;
  }
};

// Com label vira role="img" nomeado; sem label é decorativo. Estático: nenhuma animação.
export const Semantics = {
  render: () => createDot({ intent: "success", label: "Conectado" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dot = canvasElement.querySelector("ark-status-dot") as HTMLElement;

    await expect(canvas.getByRole("img", { name: "Conectado" })).toBe(dot);
    await expect(dot.getAnimations()).toHaveLength(0);
    await expect(Math.round(dot.getBoundingClientRect().width)).toBe(10);
    // rounded-full do Tailwind v4 é calc(infinity * 1px): basta ser maior que o raio do ponto.
    await expect(Number.parseFloat(getComputedStyle(dot).borderRadius)).toBeGreaterThanOrEqual(5);

    dot.removeAttribute("label");
    await expect(dot).toHaveAttribute("aria-hidden", "true");
    await expect(dot).not.toHaveAttribute("role");
    dot.setAttribute("size", "xl");
    await expect(Math.round(dot.getBoundingClientRect().width)).toBe(16);
  }
};

export const TestHooks = {
  render: () => createDot({ intent: "danger", label: "Erro", testid: "meu-ponto" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="status-dot"]')).toHaveAttribute("data-testid", "meu-ponto");
  }
};
