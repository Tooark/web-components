// Razão de contraste (WCAG 1.4.3) entre as cores computadas de dois nós, para as stories que provam um par de cores.
// Lê `rgb()`/`rgba()` como o Chromium devolve em getComputedStyle; um fundo transparente sobe pela árvore até achar cor.

let scratch: CanvasRenderingContext2D | null = null;

// `rgb()`/`rgba()` direto; qualquer outra cor computada (`oklch()` dos tokens, `oklab()` de um color-mix) passa por um
// canvas de 1 px, que a devolve em sRGB.
function parse(color: string): [number, number, number, number] | null {
  const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/.exec(color.trim());
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  if (!scratch) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    scratch = canvas.getContext("2d", { colorSpace: "srgb", willReadFrequently: true });
  }
  if (!scratch) return null;
  scratch.clearRect(0, 0, 1, 1);
  // Uma cor que o canvas recusa deixa o fillStyle como estava: partindo de duas cores, o resultado difere.
  scratch.fillStyle = "#fff";
  scratch.fillStyle = color;
  const accepted = scratch.fillStyle;
  scratch.fillStyle = "#000";
  scratch.fillStyle = color;
  if (scratch.fillStyle !== accepted) return null;
  scratch.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = scratch.getImageData(0, 0, 1, 1).data;
  return a === 0 ? [0, 0, 0, 0] : [r, g, b, a / 255];
}

function luminance([r, g, b]: [number, number, number]): number {
  const channel = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Fundo efetivo de `el`: as camadas translúcidas dele para cima, compostas sobre a primeira opaca (ou o branco). */
export function effectiveBackground(el: Element): [number, number, number] {
  const layers: [number, number, number, number][] = [];
  let node: Element | null = el;
  while (node) {
    const parsed = parse(getComputedStyle(node).backgroundColor);
    if (parsed && parsed[3] > 0) {
      layers.push(parsed);
      if (parsed[3] >= 1) break;
    }
    node = node.parentElement;
  }
  let result: [number, number, number] = [255, 255, 255];
  for (const [r, g, b, a] of layers.reverse()) {
    result = [r * a + result[0] * (1 - a), g * a + result[1] * (1 - a), b * a + result[2] * (1 - a)];
  }
  return result;
}

/** Contraste entre a cor do texto de `el` e o fundo efetivo (o do próprio `el`, senão o do ancestral). */
export function textContrast(el: Element): number {
  return colorContrast(getComputedStyle(el).color, el);
}

/** Contraste entre uma cor computada qualquer (a de um anel de foco, por exemplo) e o fundo efetivo de `el`. */
export function colorContrast(color: string, el: Element): number {
  const fg = parse(color);
  if (!fg) return 0;
  const bg = effectiveBackground(el);
  const l1 = luminance([fg[0], fg[1], fg[2]]);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
