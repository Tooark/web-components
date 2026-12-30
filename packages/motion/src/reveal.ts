import { prefersReducedMotion } from "@tooark/core";
import { resolveTargets } from "./internal";
import { enter } from "./stagger";
import type { ArkMotionTargets, ArkRevealOptions } from "./types";

/** Fração da área visível que o pedaço pedido em `amount` pode ocupar antes de o alvo contar como alto. */
const TALL_FRACTION = 0.8;

/** Quanto da área visível um alvo alto precisa ocupar para entrar. */
const TALL_ENTER_FRACTION = 0.5;

// Frações do alvo em que o observador avisa. Em progressão, e não em passos iguais: um alvo de centenas de telas mostra
// bem menos de 1% de si por vez, e mesmo assim passa por várias delas enquanto entra.
const THRESHOLDS = Array.from({ length: 90 }, (_, step) => 0.9 ** step);

/** As áreas que rolam em volta do alvo: cada uma limita quanto dele dá para ver. */
function scrollAreas(el: Element): Element[] {
  const areas: Element[] = [];
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) areas.push(parent);
  }
  return areas;
}

/** Quanto a janela de cima encolhe ou amplia esta página, quando ela está num iframe com escala (a prévia de um editor). */
function frameScale(): number {
  const frame = window.frameElement as HTMLElement | null;
  return frame?.offsetHeight ? frame.getBoundingClientRect().height / frame.offsetHeight : 1;
}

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
  const shown = new Set<Element>();
  const areas = new Map<Element, Element[]>();
  // Com `once: false`, a entrada em curso de cada alvo. Ela o desloca: medido no meio dela, ele parece sair e voltar, e
  // piscava sem parar perto do ponto de entrada. Até ela acabar, o observador não decide nada sobre ele.
  const entering = new Map<Element, object>();
  let stopped = false;

  // O pedaço pedido apareceu. Num alvo alto ele pode nunca caber na tela, ou na área que rola em volta, e o alvo ficaria
  // escondido para sempre: aí basta ele ocupar metade dessa área. Depois de entrar, só sai quando some de vista.
  const isSeen = (entry: IntersectionObserverEntry): boolean => {
    if (!entry.isIntersecting) return false;
    if (entry.intersectionRatio >= fraction) return true;
    const el = entry.target;
    const around = areas.get(el) ?? scrollAreas(el);
    areas.set(el, around);
    // O `rootBounds` já vem com o `margin` descontado, mas nas medidas da janela de cima; o resto está nas desta página.
    const root = (entry.rootBounds?.height ?? Number.POSITIVE_INFINITY) / frameScale();
    const room = Math.min(window.innerHeight, root, ...around.map((area) => area.clientHeight));
    if (entry.boundingClientRect.height * fraction <= room * TALL_FRACTION) return false;
    return shown.has(el) || entry.intersectionRect.height >= room * TALL_ENTER_FRACTION;
  };

  const reveal = (el: HTMLElement): void => {
    shown.add(el);
    el.style.opacity = "";
    const entrance = {};
    // Com o alvo no lugar, observar de novo traz a medida que vale, e o que saiu durante a entrada é escondido.
    const settle = (): void => {
      if (entering.get(el) !== entrance) return;
      entering.delete(el);
      if (stopped) return;
      observer.unobserve(el);
      observer.observe(el);
    };
    if (once) observer.unobserve(el);
    else entering.set(el, entrance);
    void enter([el], { ...options, interval: 0 }, settle).then(settle);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const seen = isSeen(entry);
        if (entering.has(el) || seen === shown.has(el)) continue;
        if (seen) {
          reveal(el);
        } else {
          // Saiu da viewport: re-esconde para animar de novo.
          shown.delete(el);
          el.style.opacity = "0";
        }
      }
    },
    { rootMargin: options.margin, threshold: [0, fraction, ...THRESHOLDS] }
  );

  for (const el of elements) {
    el.style.opacity = "0";
    el.style.willChange = "opacity, transform";
    observer.observe(el);
  }

  return () => {
    stopped = true;
    observer.disconnect();
  };
}
