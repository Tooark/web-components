import type { ArkIntent } from "@tooark/core";

const INTENTS: ArkIntent[] = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"];

/**
 * Devolve um ArkIntent válido a partir de um atributo ou do campo de um evento, caindo no fallback quando não reconhece
 * (um valor que não é texto, vindo de uma API, também).
 */
export function normalizeIntent(value: string | null | undefined, fallback: ArkIntent = "primary"): ArkIntent {
  const intent = (typeof value === "string" ? value : "").toLowerCase() as ArkIntent;
  return INTENTS.includes(intent) ? intent : fallback;
}

// Preto ou branco pela luminância da cor (o `y` do XYZ é a da conta de contraste do WCAG). Em 0,179 os dois empatam, em
// 4,58:1: escolhendo assim, o texto passa de 4,5:1 sobre qualquer cor opaca. O `/ 1` descarta a transparência da cor.
const onColor = (color: string): string =>
  `color(from ${color} xyz-d65 clamp(0, (0.179 - y) * 1e6, 0.95046) clamp(0, (0.179 - y) * 1e6, 1) clamp(0, (0.179 - y) * 1e6, 1.08906) / 1)`;

/**
 * Texto sobre um fundo cheio na `color` do app: preto ou branco, o que se lê sobre ela. Em CSS, então acompanha uma cor
 * que muda com o tema (`var()`, `light-dark()`). Num navegador sem cor relativa fica branco.
 */
export function textOnColor(color: string): string {
  // A cor literal responde pelo navegador: com um `var()` no meio, supports() aceita qualquer fórmula.
  const supported =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("color", onColor("red")) &&
    CSS.supports("color", onColor(color));
  return supported ? onColor(color) : "#fff";
}

/**
 * Texto na `color` do app sobre a página ou sobre um fundo suave dela: puxado para o preto no lado claro e para o
 * branco no escuro, porque pura ela fica abaixo de 4,5:1 na maioria dos casos. A cor continua reconhecível.
 */
export function textInColor(color: string): string {
  return `light-dark(color-mix(in oklab, ${color} 50%, black), color-mix(in oklab, ${color} 45%, white))`;
}

/**
 * Cores de um item colorido por intent (eventos do calendário/agenda), como
 * valores CSS para uso em `style`. Apontam para os tokens semânticos, então
 * seguem o tema (light-dark) e a marca do consumidor. Uma `color` custom tem
 * precedência e recebe texto preto ou branco, o que se lê sobre ela.
 */
export function intentColors(
  intent: string | null | undefined,
  customColor?: string | null,
  fallback: ArkIntent = "primary"
): { bg: string; fg: string } {
  if (customColor && typeof customColor === "string") return { bg: customColor, fg: textOnColor(customColor) };
  const name = normalizeIntent(intent, fallback);
  return { bg: `var(--ark-color-${name})`, fg: `var(--ark-color-${name}-fg)` };
}
