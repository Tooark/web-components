import type { ArkChoiceVariant, ArkIntent } from "@tooark/core";

// Variante cartão do ark-checkbox e do ark-radio (`variant="card"`): o host vira um cartão com borda, a área inteira
// marca (o clique no host já alternava o controle) e o `helper` é a segunda linha, a descrição. Marcado, a borda e o
// fundo suave vêm do intent. As classes ficam inteiras aqui, porque o Tailwind só gera o que lê como literal.

/** Borda e fundo do cartão marcado, por intent. */
const CHECKED: Record<ArkIntent, string> = {
  primary: "ark:border-primary ark:bg-primary-soft",
  secondary: "ark:border-secondary ark:bg-secondary-soft",
  success: "ark:border-success ark:bg-success-soft",
  warning: "ark:border-warning ark:bg-warning-soft",
  danger: "ark:border-danger ark:bg-danger-soft",
  info: "ark:border-info ark:bg-info-soft",
  neutral: "ark:border-neutral ark:bg-neutral-soft"
};

/** Lê o `variant` de um checkbox ou radio: `card`, ou `default` para qualquer outro valor. */
export function choiceVariant(host: Element): ArkChoiceVariant {
  return (host.getAttribute("variant") || "").toLowerCase() === "card" ? "card" : "default";
}

/**
 * Classes do host em `variant="card"`: com `helper`, grid de duas colunas (controle | rótulo e descrição). `phrase` é o
 * arranjo de um rótulo que é uma frase, no lugar das colunas (ver phraseClasses). Em erro (`error`) a borda é a de
 * `danger` também no cartão desmarcado; no marcado ela vem do `intent`, que quem chama já troca por `danger`.
 */
export function choiceCardClasses(
  intent: ArkIntent,
  checked: boolean,
  withHelper: boolean,
  phrase?: string,
  error = false
): string {
  const layout =
    phrase ??
    (withHelper
      ? "ark:grid ark:grid-cols-[auto_minmax(0,1fr)] ark:content-start ark:items-start ark:gap-x-3 ark:gap-y-0.5"
      : "ark:flex ark:items-start ark:gap-3");
  const idle = error
    ? "ark:border-danger ark:bg-surface ark:hover:bg-surface-muted"
    : "ark:border-border ark:bg-surface ark:hover:bg-surface-muted";
  const state = checked ? CHECKED[intent] : idle;
  return [
    layout,
    "ark:cursor-pointer ark:rounded-lg ark:border ark:p-3 ark:transition-colors ark:duration-(--ark-duration-quick) ark:ease-(--ark-ease-out) ark:has-disabled:cursor-not-allowed ark:has-disabled:opacity-50",
    state
  ].join(" ");
}
