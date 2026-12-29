// Página nova para os testes de hidratação e de política de segurança: um iframe tem o próprio `customElements` e o
// próprio grafo de módulos, então nele nenhum elemento está registrado, como na página que acabou de chegar do servidor.
// A do Storybook registra todos no preview.

/**
 * Abre uma página vazia dentro de `parent`, executa nela o módulo de `url` e devolve o `window` dela. `prepare` recebe a
 * página antes do módulo.
 */
export async function openFreshPage<Page>(
  parent: HTMLElement,
  url: URL,
  prepare?: (page: Window & typeof globalThis) => void
): Promise<Window & typeof globalThis & Page> {
  const frame = document.createElement("iframe");
  frame.style.cssText = "width: 800px; height: 600px; border: 0";
  parent.append(frame);
  const page = frame.contentWindow as Window & typeof globalThis & Page;
  prepare?.(page);
  const script = page.document.createElement("script");
  script.type = "module";
  script.src = url.href;
  await new Promise<void>((resolve, reject) => {
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error(`a página nova não carregou ${url.href}`)));
    page.document.head.append(script);
  });
  return page;
}
