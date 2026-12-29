// Os ark-time da página dividem um relógio: um timer e um ouvinte de visibilitychange, criados com o primeiro elemento
// conectado e desfeitos com o último. Com um timer por elemento, cem datas recentes acordavam a página cem vezes por
// segundo, cada uma na sua fração.

/** Espera mínima entre duas voltas do relógio. */
const SECOND = 1000;

/**
 * Quem acompanha o relógio, com o ponto em que o texto dele muda; `Infinity` se não muda sozinho. Em `performance.now()`,
 * que um acerto do relógio do computador não atrasa nem adianta.
 */
const due = new Map<() => void, number>();
let timer: number | null = null;
let wakeAt = Number.POSITIVE_INFINITY;

function stop(): void {
  if (timer !== null) window.clearTimeout(timer);
  timer = null;
  wakeAt = Number.POSITIVE_INFINITY;
}

// Com a aba oculta não agenda: a volta a ela atualiza todos.
function wake(at: number): void {
  if (at >= wakeAt || document.hidden) return;
  stop();
  wakeAt = at;
  timer = window.setTimeout(tick, Math.max(at - performance.now(), SECOND));
}

// Quem muda dentro do segundo seguinte entra na mesma volta, e a partir dela todos andam juntos.
function tick(): void {
  stop();
  const soon = performance.now() + SECOND;
  for (const [refresh, at] of due) {
    if (at < soon) refresh();
    else wake(at);
  }
}

function handleVisibility(): void {
  if (document.hidden) stop();
  else for (const refresh of due.keys()) refresh();
}

/** Chamado no `connectedCallback`: `refresh` passa a ser chamado na hora marcada e a cada volta à aba. */
export function followClock(refresh: () => void): void {
  if (due.size === 0) document.addEventListener("visibilitychange", handleVisibility);
  due.set(refresh, Number.POSITIVE_INFINITY);
}

/** Chamado no `disconnectedCallback`. */
export function unfollowClock(refresh: () => void): void {
  due.delete(refresh);
  if (due.size > 0) return;
  document.removeEventListener("visibilitychange", handleVisibility);
  stop();
}

/** Marca quando chamar `refresh` de novo, daqui a `ms`; `Infinity` desmarca. */
export function refreshIn(refresh: () => void, ms: number): void {
  if (!due.has(refresh)) return;
  const at = performance.now() + ms;
  due.set(refresh, at);
  wake(at);
}
