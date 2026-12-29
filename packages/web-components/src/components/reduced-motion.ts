/**
 * Chama `stop` quando a pessoa passa a preferir menos movimento com a página já aberta. Devolve a função que para de
 * observar.
 */
export function onReducedMotion(stop: () => void): () => void {
  // O jsdom não tem `matchMedia`, e os que os testes de um app põem no lugar às vezes vêm sem os ouvintes.
  const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const handleChange = (): void => {
    if (query.matches) stop();
  };
  query?.addEventListener?.("change", handleChange);
  return () => query?.removeEventListener?.("change", handleChange);
}
