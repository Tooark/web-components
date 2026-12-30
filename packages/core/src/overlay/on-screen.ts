// O app pode esconder a parte da página em que um painel está aberto: uma aba que só esconde o conteúdo, o <Suspense>
// do React, um roteador que guarda a tela anterior. O painel some com ela, continua aberto no top layer e continuava
// segurando o resto da página: a rolagem, o Tab e o primeiro clique. Interno ao core: a trava de rolagem e o focus trap
// esperam por aqui o painel voltar.

/** O elemento não é desenhado, por ele ou por um ancestral. Sem `checkVisibility` (jsdom) não há como saber: `false`. */
export function isOffScreen(el: HTMLElement): boolean {
  if (typeof el.checkVisibility !== "function" || el.checkVisibility()) return false;
  // `display: contents` não tem caixa própria, e o que está dentro aparece.
  return getComputedStyle(el).display !== "contents";
}

/** Chama `onChange` quando o elemento some da tela e quando volta, e já, se ele começa fora. Devolve quem para. */
export function watchScreen(el: HTMLElement, onChange: (offScreen: boolean) => void): () => void {
  if (typeof ResizeObserver === "undefined") return () => undefined;
  let offScreen = false;
  let frame = 0;
  const set = (next: boolean): void => {
    if (next === offScreen) return;
    offScreen = next;
    onChange(next);
  };
  const observer = new ResizeObserver(() => {
    // Vale o que o observer viu, e não o que houver no quadro seguinte: ele só volta a avisar do que mudar em relação a
    // isto, e um painel mostrado e escondido entre os dois ficaria anotado errado para sempre.
    const next = isOffScreen(el);
    cancelAnimationFrame(frame);
    // No quadro seguinte: travar a rolagem e mover o foco dentro do ResizeObserver levantaria na página o erro
    // "ResizeObserver loop".
    frame = requestAnimationFrame(() => set(next));
  });
  observer.observe(el);
  set(isOffScreen(el));
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}
