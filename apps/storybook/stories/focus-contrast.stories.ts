import { expect } from "storybook/test";

const meta = {
  title: "Core/FocusContrast",
  // Verificação dos tokens, não um componente: roda na suíte, mas fica fora da barra lateral e das docs (o
  // comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Os anéis de foco (`--ark-color-<intent>-ring` dos sete intents e o `--ark-color-ring` genérico) têm contraste de pelo menos 3:1 contra `surface` e `surface-muted` nos dois temas (WCAG 1.4.11)."
      }
    }
  }
};

export default meta;

const RINGS = [
  "primary-ring",
  "secondary-ring",
  "success-ring",
  "warning-ring",
  "danger-ring",
  "info-ring",
  "neutral-ring",
  "ring"
] as const;

// Cor do token no lado pedido como o canvas a pinta (sRGB de 8 bits), lida num nó-sonda no `root`.
function tokenRgb(root: HTMLElement, token: string, side: "light" | "dark"): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color-scheme:${side};color:var(--ark-color-${token})`;
  root.appendChild(probe);
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = getComputedStyle(probe).color;
  context.fillRect(0, 0, 1, 1);
  probe.remove();
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

// Luminância relativa e razão de contraste da WCAG 2.
function luminance([r, g, b]: [number, number, number]): number {
  const linear = (value: number) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(a: [number, number, number], b: [number, number, number]): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export const RingsAgainstSurfaces = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const below: string[] = [];
    for (const side of ["light", "dark"] as const) {
      for (const surface of ["surface", "surface-muted"]) {
        const background = tokenRgb(canvasElement, surface, side);
        for (const ring of RINGS) {
          const ratio = contrast(tokenRgb(canvasElement, ring, side), background);
          if (ratio < 3) below.push(`${side} ${ring} / ${surface}: ${ratio.toFixed(2)}`);
        }
      }
    }
    await expect(below).toEqual([]);
  }
};
