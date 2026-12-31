// Abertura e fechamento animados de um host com atributo `popover`: a Popover
// API dá top layer e ::backdrop; arkEnter/arkExit dão o motion pelos tokens.

import { arkEnter, arkExit } from "../motion/animate";
import type { ArkMotionOptions, ArkMotionPreset } from "../motion/types";
import { pageState } from "./page-state";
import { lockScroll, unlockOffScreen, unlockScroll } from "./scroll-lock";

/** Opções de `openPopover`: as da animação de entrada mais a trava de rolagem. */
export type ArkPopoverOptions = ArkMotionOptions & {
  /** Trava a rolagem da página enquanto o popover está aberto (liberada no `closePopover`). Padrão: false. */
  lockScroll?: boolean;
};

// Saídas em andamento por host: uma reabertura no meio da animação invalida o hidePopover() pendente.
const closing = /* @__PURE__ */ pageState("closing", () => new WeakMap<HTMLElement, object>());

/** Indica se o host está aberto como popover (no top layer). `false` sem suporte à Popover API. */
export function isPopoverOpen(host: Element): boolean {
  try {
    return host.matches(":popover-open");
  } catch {
    return false;
  }
}

/**
 * Indica se o host está na saída de um `closePopover`: ainda no top layer, só até a animação acabar. Interno ao
 * core (o focus trap deixa de tratá-lo como popover aberto por cima).
 */
export function isPopoverClosing(host: Element): boolean {
  return closing.has(host as HTMLElement);
}

function cancelAnimations(host: HTMLElement): void {
  if (typeof host.getAnimations !== "function") return;
  for (const animation of host.getAnimations()) animation.cancel();
}

/**
 * Mostra o host como popover (top layer) e anima a entrada com `arkEnter`; resolve ao fim da entrada, imediato
 * com movimento reduzido. O host precisa do atributo `popover` e de estar conectado. Uma saída ainda em curso é
 * cancelada. Com `lockScroll`, a página para de rolar até o `closePopover` (ou `unlockScroll(host)`) do mesmo
 * host, e rola enquanto o app esconde a parte dela em que o host está. Sem suporte à Popover API só anima.
 */
export function openPopover(
  host: HTMLElement,
  preset: ArkMotionPreset = "fade",
  options: ArkPopoverOptions = {}
): Promise<void> {
  closing.delete(host);
  // A saída anterior fica com fill forwards (opacidade 0) até ser cancelada.
  cancelAnimations(host);
  if (options.lockScroll) lockScroll(host);

  if (!isPopoverOpen(host) && typeof host.showPopover === "function") {
    try {
      host.showPopover();
    } catch {
      // Já aberto ou desconectado: nada a fazer.
    }
  }
  // Depois de mostrar: antes disso o painel não está na tela.
  if (options.lockScroll) unlockOffScreen(host);

  return arkEnter(host, preset, options);
}

/**
 * Anima a saída com `arkExit` e só então tira o host do top layer com `hidePopover()`, para a animação rodar
 * visível, e libera a trava de rolagem que o host tiver; resolve depois de escondido. Se `openPopover` for
 * chamado no meio, a saída é abandonada e o host continua aberto.
 */
export function closePopover(
  host: HTMLElement,
  preset: ArkMotionPreset = "fade",
  options: ArkMotionOptions = {}
): Promise<void> {
  const token = {};
  closing.set(host, token);

  return arkExit(host, preset, options).then(() => {
    if (closing.get(host) !== token) return;
    closing.delete(host);

    if (isPopoverOpen(host) && typeof host.hidePopover === "function") {
      try {
        host.hidePopover();
      } catch {
        // Já escondido ou desconectado: nada a fazer.
      }
    }
    unlockScroll(host);
  });
}
