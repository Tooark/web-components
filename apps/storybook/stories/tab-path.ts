import { expect, waitFor } from "storybook/test";

/** Nome da parada: o rótulo ou o texto de quem tem o foco, também dentro de um shadow root aberto. */
function stopName(): string {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active?.getAttribute("aria-label") ?? active?.getAttribute("title") ?? active?.textContent?.trim() ?? "";
}

/**
 * Aperta Tab (Shift+Tab, com `back`) uma vez por nome e confere, a cada uma, onde o foco parou. A tecla é a de verdade,
 * pelo Playwright: o `userEvent.tab()` da Storybook escolhe o destino por conta própria e não conhece as paradas que só o
 * navegador vê (um iframe, um shadow root, uma área que rola). Ela só existe na suíte: na tela da Storybook não faz nada e
 * devolve `false`.
 */
export async function expectTabPath(names: string[], back = false): Promise<boolean> {
  if (!("__vitest_browser__" in globalThis)) return false;
  const { userEvent } = await import("vitest/browser");
  for (const name of names) {
    await userEvent.tab({ shift: back });
    await waitFor(() => expect(stopName()).toBe(name));
  }
  return true;
}
