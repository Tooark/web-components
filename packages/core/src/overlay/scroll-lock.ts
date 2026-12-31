// Trava de rolagem da página enquanto um overlay modal está aberto: overflow
// hidden no elemento raiz mais a compensação da barra de rolagem que some,
// para o conteúdo não pular. Contada por dono: a página só destrava quando o
// último dono libera, então dialog sobre dialog não solta a trava cedo.

import { watchScreen } from "./on-screen";
import { pageState } from "./page-state";

type ScrollLock = {
  owners: Set<object>;
  /** Donos que são um painel escondido com a parte da página em que está: a trava deles espera ele voltar à tela. */
  waiting: Set<object>;
  /** Quem para de observar cada painel. */
  watches: Map<object, () => void>;
  /** Solta a página; `null` com ela solta. */
  restore: (() => void) | null;
};

const lock = /* @__PURE__ */ pageState<ScrollLock>("scroll-lock", () => ({
  owners: new Set(),
  waiting: new Set(),
  watches: new Map(),
  restore: null
}));

/** Trava a página enquanto há um dono que não está esperando, e a solta quando não há. */
function sync(): void {
  const locked = Array.from(lock.owners).some((owner) => !lock.waiting.has(owner));
  if (locked === (lock.restore !== null)) return;
  if (locked) {
    apply();
  } else {
    lock.restore?.();
    lock.restore = null;
  }
}

function apply(): void {
  const root = document.documentElement;
  const previous = {
    overflow: root.style.overflow,
    paddingRight: root.style.paddingRight,
    gap: root.style.getPropertyValue("--ark-scroll-lock-gap")
  };

  const before = window.innerWidth - root.clientWidth;
  root.style.overflow = "hidden";
  // Só compensa o que de fato sumiu: com scrollbar-gutter stable a calha fica e nada muda.
  const gap = Math.max(0, before - (window.innerWidth - root.clientWidth));
  // Sem nada para compensar (barra sobreposta, a do celular) a variável não é gravada: uma variável no elemento raiz é
  // herdada por todos, e gravar `0px` recalculava o estilo da página inteira antes de pintar o overlay.
  if (gap > 0) {
    root.style.paddingRight = `${gap}px`;
    root.style.setProperty("--ark-scroll-lock-gap", `${gap}px`);
  }

  lock.restore = () => {
    root.style.overflow = previous.overflow;
    root.style.paddingRight = previous.paddingRight;
    if (previous.gap) {
      root.style.setProperty("--ark-scroll-lock-gap", previous.gap);
    } else {
      root.style.removeProperty("--ark-scroll-lock-gap");
    }
  };
}

/**
 * Trava a rolagem da página em nome de `owner` (em geral o host do overlay): `overflow: hidden` no elemento raiz e
 * um `padding-right` do tamanho da barra que sumiu, também exposto em `--ark-scroll-lock-gap` para elementos
 * fixos do app compensarem (só enquanto há o que compensar: `var(--ark-scroll-lock-gap, 0px)`). Idempotente por dono;
 * várias travas se acumulam. No-op sem DOM.
 */
export function lockScroll(owner: object): void {
  if (typeof document === "undefined" || lock.owners.has(owner)) return;
  lock.owners.add(owner);
  sync();
}

/** A trava de `host` só vale com ele na tela. Interno ao core: o `openPopover` chama depois de mostrá-lo. */
export function unlockOffScreen(host: HTMLElement): void {
  if (!lock.owners.has(host) || lock.watches.has(host)) return;
  const unwatch = watchScreen(host, (offScreen) => {
    if (offScreen) lock.waiting.add(host);
    else lock.waiting.delete(host);
    sync();
  });
  lock.watches.set(host, unwatch);
}

/** Libera a trava de `owner`; a página volta a rolar quando o último dono libera. No-op para quem não travou. */
export function unlockScroll(owner: object): void {
  lock.watches.get(owner)?.();
  lock.watches.delete(owner);
  lock.waiting.delete(owner);
  if (lock.owners.delete(owner)) sync();
}

/** Indica se alguma trava de rolagem está ativa. */
export function isScrollLocked(): boolean {
  return lock.restore !== null;
}
