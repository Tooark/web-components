// A preferência por menos movimento que a story liga com a página já aberta (não é uma story: o nome do arquivo fica
// fora do glob). A página não consegue trocar a do navegador, então o `matchMedia` dela passa a responder por aqui
// enquanto `run` executa, com o `change` que o navegador mandaria.
export async function withMotionPreference(run: (setReduced: (next: boolean) => void) => Promise<void>): Promise<void> {
  const original = window.matchMedia;
  let reduced = false;
  const list = Object.defineProperty(new EventTarget(), "matches", { get: () => reduced }) as MediaQueryList;
  window.matchMedia = (query: string): MediaQueryList =>
    query.includes("prefers-reduced-motion") ? list : original.call(window, query);
  try {
    await run((next) => {
      reduced = next;
      list.dispatchEvent(new Event("change"));
    });
  } finally {
    window.matchMedia = original;
  }
}
