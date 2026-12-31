import type { ArkMarkShape } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { OwnStyle } from "./own-style";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { WrittenAttrs } from "./written-attrs";

/** Um path por forma, no viewBox 0 0 24 24; o ark-shape-picker desenha as mesmas. */
export const ARK_MARK_PATHS: Record<ArkMarkShape, string> = {
  circle: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z",
  square: "M3 3h18v18H3Z",
  triangle: "M12 2 22 21H2Z",
  diamond: "M12 1 23 12 12 23 1 12Z",
  star: "M12 1.5 15.2 8.6 23 9.6l-5.7 5.3 1.5 7.6L12 18.8 5.2 22.5l1.5-7.6L1 9.6l7.8-1Z",
  hexagon: "M7 2h10l5 10-5 10H7L2 12Z",
  cross: "M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z",
  pentagon: "M12 2l10.5 7.6-4 12.3h-13l-4-12.3Z",
  moon: "M12 2a7.1 7.1 0 0 0 10 10 10 10 0 1 1-10-10Z",
  asterisk:
    "M9.9 1.5h4.2v6.86l5.94-3.43 2.1 3.64L16.2 12l5.94 3.43-2.1 3.64-5.94-3.43v6.86H9.9v-6.86l-5.94 3.43-2.1-3.64L7.8 12 1.86 8.57l2.1-3.64 5.94 3.43Z"
};

/** As dez formas, na ordem canônica (a de `shapes="all"` no ark-shape-picker). */
export const ARK_MARK_SHAPES: ArkMarkShape[] = [
  "circle",
  "square",
  "triangle",
  "diamond",
  "star",
  "hexagon",
  "cross",
  "pentagon",
  "moon",
  "asterisk"
];

/** Normaliza o valor de `shape`; inválido cai em "circle". */
export function normalizeMarkShape(value: string | null | undefined): ArkMarkShape {
  const shape = (value || "").toLowerCase() as ArkMarkShape;
  return ARK_MARK_SHAPES.includes(shape) ? shape : "circle";
}

/** Medida vinda de atributo: número sem unidade vira px; vazio vira null. */
function cssLength(value: string | null): string | null {
  const trimmed = (value || "").trim();
  if (!trimmed) return null;
  return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
}

/**
 * Marca de escopo: cor E forma, porque cor sozinha não distingue. O PRÓPRIO
 * host é a marca, com um SVG próprio (um path por forma) desenhado em `color`
 * (padrão currentColor) no lado `size`. Com `label` (ou um
 * `aria-label`/`aria-labelledby` do app) vira `role="img"` nomeado; sem nome é
 * decorativo (`aria-hidden`): o texto ao lado é o que conta.
 */
export class ArkMark extends HTMLElementBase {
  static readonly tagName = "ark-mark";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly ownAttrs = new WrittenAttrs(this);
  private svgEl: SVGSVGElement | null = null;
  private pathEl: SVGPathElement | null = null;
  private readonly ownStyle = new OwnStyle(this);

  static get observedAttributes(): string[] {
    return [
      "shape",
      "color",
      "size",
      "label",
      "aria-label",
      "aria-labelledby",
      "aria-hidden",
      "theme",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.svgEl) this.render();
    this.updateAppearance();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.ownAttrs.isOwnChange(name)) return;
    if (!this.svgEl || !this.isConnected) return;
    this.updateAppearance();
  }

  /** Forma desenhada. Padrão: "circle". */
  get shape(): ArkMarkShape {
    return normalizeMarkShape(this.getAttribute("shape"));
  }

  set shape(value: ArkMarkShape | null | undefined) {
    reflectAttr(this, "shape", value);
  }

  private render(): void {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("data-ark-chrome", "shape");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "currentColor");
    svg.appendChild(path);
    this.appendChild(svg);
    this.svgEl = svg;
    this.pathEl = path;
  }

  private applyOwnClasses(next: string[]): void {
    this.syncingClass = true;
    for (const cls of this.ownClasses) {
      if (!next.includes(cls)) this.classList.remove(cls);
    }
    for (const cls of next) {
      if (!this.classList.contains(cls)) this.classList.add(cls);
    }
    this.ownClasses = next;
    this.syncingClass = false;
  }

  private updateAppearance(): void {
    if (!this.svgEl || !this.pathEl) return;

    this.pathEl.setAttribute("d", ARK_MARK_PATHS[this.shape]);
    const size = cssLength(this.getAttribute("size")) ?? "16px";
    this.svgEl.style.width = size;
    this.svgEl.style.height = size;
    this.ownStyle.set("color", this.getAttribute("color")?.trim() ?? "");

    this.applyOwnClasses([
      "ark:inline-flex",
      "ark:shrink-0",
      "ark:items-center",
      "ark:justify-center",
      "ark:align-middle"
    ]);

    // O nome é o `label`, que vence, ou o que o app pôs em `aria-label` ou `aria-labelledby`. Sem nenhum a marca é
    // decorativa. O `aria-hidden` do app fica nos dois casos: ao lado de um texto que já diz o mesmo, não é para ler.
    this.ownAttrs.set("aria-label", this.getAttribute("label") || null);
    const named = Boolean(this.getAttribute("aria-label") || this.getAttribute("aria-labelledby"));
    this.ownAttrs.set("role", named ? "img" : null);
    this.ownAttrs.offer("aria-hidden", named ? null : "true");

    applyTestHooks(this, "mark", this);
  }
}

export default ArkMark;
