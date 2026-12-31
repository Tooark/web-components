// CSS do diagrama, injetado no <head> uma vez (o pacote não pede import de CSS). Todo seletor vai dentro de `:where()`:
// especificidade zero, então qualquer regra do app ganha. As cores são variáveis `--ark-diagram-*` com padrão nos
// tokens `--ark-color-*` e, sem os tokens na página, num par `light-dark()` próprio. O traço da conexão que falhou é
// mais curto que o do `dashed`: com o mesmo, uma tracejada e acesa só se distinguia dela pela cor.

/** Id do `<style>` injetado. */
export const DIAGRAM_STYLE_ID = "ark-diagram-styles";

const surface = "var(--ark-color-surface, light-dark(#ffffff, #0f172a))";
const fg = "var(--ark-color-fg, light-dark(#0f172a, #f1f5f9))";
const muted = "var(--ark-color-fg-muted, light-dark(#64748b, #94a3b8))";
const border = "var(--ark-color-border-strong, light-dark(#cbd5e1, #475569))";
const neutral = "var(--ark-color-neutral, light-dark(#3f3f46, #e4e4e7))";
const active = "var(--ark-diagram-active, var(--ark-color-primary, light-dark(#b45309, #f59e0b)))";
const failed = "var(--ark-diagram-failed, var(--ark-color-danger, light-dark(#e7000b, #fb2c36)))";
const ring = "var(--ark-diagram-selected, var(--ark-color-ring, #62748e))";

/** CSS base do diagrama. */
export const diagramCss = `
:where(ark-diagram:not([hidden]), ark-diagram[hidden="until-found"]) { display: block; }
/* O contêiner de um desenho que parou de encolher (min-scale). A largura mínima vem do engine. */
:where([data-ark-scrolls]) { overflow-x: auto; overscroll-behavior-x: contain; }
:where([data-ark-scrolls]:focus-visible) { outline: 2px solid ${ring}; outline-offset: 2px; }
:where([data-ark-scrolls] > .ark-diagram) { min-width: var(--_min-width); }
:where(.ark-diagram) {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  font-family: inherit;
  -webkit-user-select: none;
  user-select: none;
}
:where(.ark-diagram) :where(.ark-diagram__accent) { --_accent: var(--ark-diagram-accent, ${neutral}); }
:where(.ark-diagram) :where(.ark-diagram__dim) {
  opacity: var(--ark-diagram-dim-opacity, 0.35);
  transition: opacity var(--ark-duration-quick, 150ms);
}

:where(.ark-diagram) :where(.ark-diagram__zone-box) {
  fill: var(--ark-diagram-zone-bg, color-mix(in oklab, var(--_accent) 5%, transparent));
  stroke: var(--ark-diagram-zone-border, var(--_accent));
  stroke-width: 1;
  stroke-dasharray: var(--ark-diagram-zone-dash, 5 4);
}
:where(.ark-diagram) :where(.ark-diagram__zone-label) {
  fill: var(--ark-diagram-zone-fg, ${fg});
  font-size: 12px;
  font-weight: 600;
}
:where(.ark-diagram) :where(.ark-diagram__zone[data-state="active"] .ark-diagram__zone-box) {
  stroke: ${active};
  stroke-width: 2;
  stroke-dasharray: none;
}

:where(.ark-diagram) :where(.ark-diagram__node-box) {
  fill: var(--ark-diagram-node-bg, ${surface});
  stroke: var(--ark-diagram-node-border, ${border});
  stroke-width: 1;
}
:where(.ark-diagram) :where(.ark-diagram__node-stripe) { fill: var(--_accent); }
:where(.ark-diagram) :where(.ark-diagram__node-label) { fill: var(--ark-diagram-node-fg, ${fg}); font-size: 13px; font-weight: 600; }
:where(.ark-diagram) :where(.ark-diagram__node-sublabel) { fill: var(--ark-diagram-node-muted, ${muted}); font-size: 11px; }
:where(.ark-diagram) :where(.ark-diagram__tag-box) { fill: var(--_accent); }
:where(.ark-diagram) :where(.ark-diagram__tag-text) {
  fill: var(--ark-diagram-tag-fg, ${surface});
  font-size: 11px;
  font-weight: 700;
}
:where(.ark-diagram) :where(.ark-diagram__node[data-state="active"] .ark-diagram__node-box) { stroke: ${active}; stroke-width: 2.5; }
:where(.ark-diagram) :where(.ark-diagram__node[data-state="failed"] .ark-diagram__node-box) { stroke: ${failed}; stroke-width: 2.5; }
:where(.ark-diagram) :where(.ark-diagram__badge) { fill: ${failed}; }
:where(.ark-diagram) :where(.ark-diagram__badge-glyph) { stroke: ${surface}; stroke-width: 2; stroke-linecap: round; fill: none; }
:where(.ark-diagram) :where(.ark-diagram__ring) {
  fill: none;
  stroke: ${ring};
  stroke-width: 2;
  visibility: hidden;
}
:where(.ark-diagram) :where(.ark-diagram__node[data-selected] .ark-diagram__ring--selected) { visibility: visible; }
:where(.ark-diagram) :where(.ark-diagram__ring--focus) { stroke-dasharray: 3 3; }
:where(.ark-diagram) :where(.ark-diagram__node[role="button"]) { cursor: pointer; outline: none; }
:where(.ark-diagram) :where(.ark-diagram__node[role="button"]:focus-visible .ark-diagram__ring--focus) { visibility: visible; }
:where(.ark-diagram) :where(.ark-diagram__node[role="button"]:hover .ark-diagram__node-box) {
  fill: var(--ark-diagram-node-hover-bg, var(--ark-color-surface-muted, light-dark(#f8fafc, #1e293b)));
}

:where(.ark-diagram) :where(.ark-diagram__edge) { --_edge: var(--ark-diagram-edge, ${muted}); }
:where(.ark-diagram) :where(.ark-diagram__edge[data-category]) {
  --_edge: var(--ark-diagram-accent, var(--ark-diagram-edge, ${muted}));
}
:where(.ark-diagram) :where(.ark-diagram__edge[data-state="active"]) { --_edge: ${active}; }
:where(.ark-diagram) :where(.ark-diagram__edge[data-state="failed"]) { --_edge: ${failed}; }
:where(.ark-diagram) :where(.ark-diagram__edge-line) {
  fill: none;
  stroke: var(--_edge);
  stroke-width: 1.5;
  stroke-linejoin: round;
}
:where(.ark-diagram) :where(.ark-diagram__edge-head) { fill: var(--_edge); }
:where(.ark-diagram) :where(.ark-diagram__edge-halo) {
  fill: none;
  stroke: ${ring};
  stroke-linecap: round;
  stroke-linejoin: round;
  visibility: hidden;
}
:where(.ark-diagram) :where(.ark-diagram__edge-halo--selected) { stroke-width: 9; }
:where(.ark-diagram) :where(.ark-diagram__edge-halo--focus) { stroke-width: 13; stroke-dasharray: 4 4; }
:where(.ark-diagram) :where(.ark-diagram__edge-halo--core) { stroke: var(--ark-diagram-node-bg, ${surface}); stroke-width: 5; }
:where(.ark-diagram)
  :where(.ark-diagram__edge[data-selected] :is(.ark-diagram__edge-halo--selected, .ark-diagram__edge-halo--core)) {
  visibility: visible;
}
:where(.ark-diagram) :where(.ark-diagram__edge[role="button"]) { cursor: pointer; outline: none; }
:where(.ark-diagram) :where(.ark-diagram__edge[role="button"]:focus-visible .ark-diagram__edge-halo--focus) {
  visibility: visible;
}
:where(.ark-diagram) :where(.ark-diagram__edge[role="button"]:hover .ark-diagram__edge-line) { stroke-width: 2.5; }
:where(.ark-diagram) :where(.ark-diagram__edge-hit) {
  fill: none;
  stroke: transparent;
  stroke-width: 14;
  pointer-events: stroke;
}
:where(.ark-diagram) :where(.ark-diagram__edge-label-group[data-clickable]) { cursor: pointer; }
:where(.ark-diagram) :where(.ark-diagram__flows) { pointer-events: none; }
:where(.ark-diagram) :where(.ark-diagram__edge[data-dashed] .ark-diagram__edge-line) { stroke-dasharray: 6 4; }
:where(.ark-diagram) :where(.ark-diagram__edge[data-state="active"] .ark-diagram__edge-line) { stroke-width: 2.5; }
:where(.ark-diagram) :where(.ark-diagram__edge[data-state="failed"] .ark-diagram__edge-line) {
  stroke-width: 2.5;
  stroke-dasharray: 2 3;
}
:where(.ark-diagram) :where(.ark-diagram__edge-label-box) {
  fill: var(--ark-diagram-edge-label-bg, ${surface});
  stroke: var(--ark-diagram-node-border, ${border});
  stroke-width: 1;
}
:where(.ark-diagram) :where(.ark-diagram__edge-label) { fill: ${muted}; font-size: 11px; }
:where(.ark-diagram) :where(.ark-diagram__flow) { fill: ${active}; }

/* Cores forçadas (o alto contraste do Windows): o navegador não mexe num SVG, e o desenho ficava nas cores do tema. As
   das categorias continuam, porque são dado. */
@media (forced-colors: active) {
  :where(.ark-diagram) {
    --ark-diagram-node-bg: Canvas;
    --ark-diagram-node-hover-bg: Canvas;
    --ark-diagram-node-fg: CanvasText;
    --ark-diagram-node-muted: CanvasText;
    --ark-diagram-node-border: CanvasText;
    --ark-diagram-zone-border: CanvasText;
    --ark-diagram-edge: CanvasText;
    --ark-diagram-edge-label-bg: Canvas;
    --ark-diagram-active: Highlight;
    --ark-diagram-selected: Highlight;
  }
  :where(.ark-diagram) :where(.ark-diagram__zone-label, .ark-diagram__edge-label) { fill: CanvasText; }
  :where(.ark-diagram) :where(.ark-diagram__badge-glyph) { stroke: Canvas; }
  /* O selo é texto, e o texto fica nas cores do sistema; a categoria continua na faixa do nó. */
  :where(.ark-diagram) :where(.ark-diagram__tag-box) { fill: Canvas; stroke: CanvasText; }
  :where(.ark-diagram) :where(.ark-diagram__tag-text) { fill: CanvasText; }
}

/* No papel nada rola: o desenho volta a caber na página. */
@media print {
  :where([data-ark-scrolls]) { overflow: visible; }
  :where([data-ark-scrolls] > .ark-diagram) { min-width: 0; }
}
`;

/** Injeta o CSS base no <head> uma única vez. */
export function ensureDiagramStyles(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(DIAGRAM_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = DIAGRAM_STYLE_ID;
  style.textContent = diagramCss;
  document.head.appendChild(style);
}
