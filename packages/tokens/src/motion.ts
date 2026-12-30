// Valores canônicos dos motion tokens (espelham tokens.css).
// Servem de fallback em JS/WAAPI quando as custom properties --ark-* não
// estão disponíveis no elemento (ex.: CSS de tokens não importado).

import type { ArkDuration, ArkEasing } from "./types";

/** Durações em milissegundos — espelho de --ark-duration-*. */
export const ARK_DURATION_MS: Record<ArkDuration, number> = {
  none: 0,
  instant: 75,
  quick: 150,
  default: 250,
  moderate: 350,
  gentle: 500,
  slow: 700,
  long: 1000
};

/** Easings como strings CSS — espelho de --ark-ease-*. */
export const ARK_EASING_CSS: Record<ArkEasing, string> = {
  linear: "linear",
  standard: "cubic-bezier(0.2, 0, 0, 1)",
  in: "cubic-bezier(0.4, 0, 1, 1)",
  out: "cubic-bezier(0, 0, 0.2, 1)",
  "in-out": "cubic-bezier(0.4, 0, 0.2, 1)",
  overshoot: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  sheet: "cubic-bezier(0.32, 0.72, 0, 1)"
};

/** Deslocamento padrão de slides — espelho de --ark-motion-distance. */
export const ARK_MOTION_DISTANCE = "0.75rem";

/** Indica se o usuário pediu movimento reduzido no sistema (false fora do navegador). */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Converte uma duração do CSS ("200ms", "0.3s") em milissegundos, ou null se o texto não for uma. */
function parseCssDuration(value: string): number | null {
  const match = /^(-?\d*\.?\d+)(ms|s)$/.exec(value);
  if (!match) return null;
  const amount = Number(match[1]);
  return match[2] === "s" ? amount * 1000 : amount;
}

/**
 * Quanto dura de verdade um token de movimento num elemento, em milissegundos: 0 com movimento reduzido, senão o
 * `--ark-duration-<token>` que vale nele (o da lib ou o que o app pôs no lugar), senão o padrão de `ARK_DURATION_MS`.
 * Sem elemento vale o da raiz da página, e um nome fora da lista é o "default". Serve a quem espera o fim de uma
 * animação, no lugar de um número copiado.
 */
export function readArkDuration(element: Element | null | undefined, token: ArkDuration = "default"): number {
  if (prefersReducedMotion()) return 0;
  const name = Object.keys(ARK_DURATION_MS).includes(token) ? token : "default";
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") return ARK_DURATION_MS[name];
  const style = window.getComputedStyle(element ?? document.documentElement);
  const fromCss = parseCssDuration(style.getPropertyValue(`--ark-duration-${name}`).trim());
  return Math.max(0, fromCss ?? ARK_DURATION_MS[name]);
}
