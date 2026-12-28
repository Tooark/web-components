import { prefersReducedMotion } from "@tooark/core";
import { inView } from "motion";
import { resolveTargets } from "./internal";
import { arkStaggerEnter } from "./stagger";
import type { ArkMotionTargets, ArkRevealOptions } from "./types";

/** Fração da tela que o pedaço pedido em `amount` pode ocupar antes de o alvo passar a entrar pelo meio dela. */
const TALL_VIEWPORT_FRACTION = 0.8;

/**
 * Scroll reveal: esconde os alvos e anima a entrada quando cada um aparece
 * na viewport. Retorna uma função de cleanup que para a observação.
 */
export function arkReveal(targets: ArkMotionTargets, options: ArkRevealOptions = {}): () => void {
  // Resolve os elementos de destino para garantir que estamos lidando com uma lista de elementos.
  const elements = resolveTargets(targets);

  // Retorna imediatamente se não houver elementos para observar ou se o usuário preferir animações reduzidas.
  if (elements.length === 0 || prefersReducedMotion()) {
    return () => undefined;
  }

  // Define se a animação deve ocorrer apenas uma vez e a fração do alvo que precisa aparecer.
  const once = options.once ?? true;
  const amount = options.amount ?? 0.25;
  const fraction = amount === "all" ? 1 : amount === "some" ? 0 : amount;
  const stops: Array<() => void> = [];

  // Inicializa a lista de funções de cleanup para cada elemento observado.
  for (const el of elements) {
    el.style.opacity = "0";
    el.style.willChange = "opacity, transform";

    // Dois observadores olham o alvo: ele entra com o primeiro que o vê e, com `once: false`, sai com o último.
    let watching = 0;
    const show = (): (() => void) | undefined => {
      watching += 1;
      if (watching === 1) {
        el.style.opacity = "";
        void arkStaggerEnter([el], { ...options, interval: 0 });
      }

      if (once) {
        stopElement();
        return undefined;
      }

      // Cleanup ao sair da viewport: re-esconde para animar de novo
      return () => {
        watching -= 1;
        if (watching === 0) {
          el.style.opacity = "0";
        }
      };
    };

    // O pedaço pedido do alvo apareceu.
    const stopAmount = inView(el, show, { amount, margin: options.margin as never });

    // Num alvo alto, esse pedaço pode nunca caber na tela, e ele ficaria escondido para sempre: aí basta o começo dele
    // passar do meio. Devolver uma função mantém a observação do alvo que ainda vai crescer.
    const stopTall = inView(
      el,
      (_target, entry) =>
        entry.boundingClientRect.height * fraction > window.innerHeight * TALL_VIEWPORT_FRACTION
          ? show()
          : () => undefined,
      { amount: "some", margin: "0px 0px -50% 0px" }
    );

    const stopElement = (): void => {
      stopAmount();
      stopTall();
    };

    // Adiciona a função de cleanup do elemento à lista de stops.
    stops.push(stopElement);
  }

  // Retorna uma função de cleanup que chama todas as funções de stop armazenadas.
  return () => {
    for (const stop of stops) stop();
  };
}
