import { expect, waitFor } from "storybook/test";

// Conferências comuns às stories do `overflow` no ark-tabs e no ark-nav (não é uma story: o nome do arquivo fica fora
// do glob).

type Edge = "start" | "end";
const EDGES: Edge[] = ["start", "end"];

/** O nó próprio de uma ponta da faixa. */
export function edgeOf(strip: Element, edge: Edge): HTMLElement {
  return strip.querySelector<HTMLElement>(`[data-ark-chrome="edge-${edge}"]`)!;
}

/** Espera que só as pontas de `shown` apareçam, cada uma encostada na borda em que ela fica. */
export async function expectEdges(strip: HTMLElement, shown: Edge[]): Promise<void> {
  const visible = () => EDGES.filter((edge) => getComputedStyle(edgeOf(strip, edge)).visibility === "visible");
  await waitFor(() => expect(visible()).toEqual(shown), { timeout: 3000 });
  await measured();
  const rtl = getComputedStyle(strip).direction === "rtl";
  for (const edge of shown) {
    const side = (edge === "start") === rtl ? "right" : "left";
    const gap = edgeOf(strip, edge).getBoundingClientRect()[side] - strip.getBoundingClientRect()[side];
    await expect(Math.abs(gap), `${edge}, na borda`).toBeLessThan(1);
  }
}

/** Espera que `item` esteja inteiro à vista, fora das pontas que estão aparecendo. */
export async function expectClearOfEdges(strip: HTMLElement, item: Element): Promise<void> {
  await waitFor(() => {
    const [box, around] = [item.getBoundingClientRect(), strip.getBoundingClientRect()];
    const covered = (edge: Edge) => {
      const node = edgeOf(strip, edge);
      return node.hasAttribute("data-ark-more") ? node.offsetWidth : 0;
    };
    const [left, right] = getComputedStyle(strip).direction === "rtl" ? ["end", "start"] : ["start", "end"];
    expect(box.left - around.left, "à esquerda").toBeGreaterThanOrEqual(covered(left as Edge) - 1);
    expect(around.right - box.right, "à direita").toBeGreaterThanOrEqual(covered(right as Edge) - 1);
  });
  await measured();
}

/** A largura da rolagem e o lugar de cada item: a opção não pode mudar nenhum. */
export function layoutOf(strip: HTMLElement, items: string): number[] {
  const { left } = strip.getBoundingClientRect();
  const places = Array.from(strip.querySelectorAll(items), (item) => item.getBoundingClientRect().left - left);
  return [strip.scrollWidth, ...places.map(Math.round)];
}

/**
 * Dois quadros: o ResizeObserver já mediu a faixa. Também depois de um `waitFor`, que acorda com o que ele grava: quem
 * mexe na faixa ainda dentro da entrega dele faz o navegador avisar de um laço.
 */
export async function measured(): Promise<void> {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

/** Se o ponto do meio de `node` responde por ele: é quem um clique de verdade acertaria. */
export function isHit(node: Element): boolean {
  const box = node.getBoundingClientRect();
  return node.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
}
