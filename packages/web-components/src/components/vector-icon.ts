// Os ícones são montados nó a nó, e não com `innerHTML`: sob Trusted Types (`require-trusted-types-for 'script'`), o
// navegador recusa um texto ali, e o app teria de criar uma política só para eles.

const SVG_NS = "http://www.w3.org/2000/svg";

/** Cada ícone é montado uma vez, e os seguintes são cópias dele. */
const icons = new Map<string, SVGSVGElement>();

/** Lê só o que um ícone tem: formas dentro de um `<svg>`, com os atributos entre aspas. */
function build(markup: string): SVGSVGElement {
  const root = document.createElementNS(SVG_NS, "svg");
  let parent: Element = root;
  for (const [, end, tag, attributes, closed] of markup.matchAll(/<(\/?)([a-z]+)([^>]*?)(\/?)>/gi)) {
    if (end) {
      parent = parent.parentElement ?? root;
      continue;
    }
    const el = tag === "svg" ? root : document.createElementNS(SVG_NS, tag);
    for (const [, name, value] of attributes.matchAll(/([\w-]+)="([^"]*)"/g)) el.setAttribute(name, value);
    if (el === root) continue;
    parent.append(el);
    if (!closed) parent = el;
  }
  return root;
}

/** Um ícone novo a partir da constante do módulo que o desenha. */
export function svgIcon(markup: string): SVGSVGElement {
  let icon = icons.get(markup);
  if (!icon) {
    icon = build(markup);
    icons.set(markup, icon);
  }
  return icon.cloneNode(true) as SVGSVGElement;
}

/** Troca o que há em `el` pelo ícone; sem ele, esvazia. */
export function setIcon(el: Element, markup: string): void {
  el.replaceChildren(...(markup ? [svgIcon(markup)] : []));
}
