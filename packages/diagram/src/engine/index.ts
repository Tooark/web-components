import { type ArkThemeSelected, resolveColorScheme } from "@tooark/tokens";
import { DIAGRAM_LABELS_EN, format, mergeDiagramLabels } from "../i18n";
import { finite, isSafeIconUrl, sanitizeCategory, text } from "../security";
import { ensureDiagramStyles } from "../styles";
import type {
  ArkDiagramEdgeDirection,
  ArkDiagramEdgeRouting,
  ArkDiagramHighlight,
  ArkDiagramInstance,
  ArkDiagramItemKind,
  ArkDiagramLabels,
  ArkDiagramOptions,
  ArkDiagramSpec,
  ArkDiagramTheme
} from "../types";
import {
  type Box,
  type Direction,
  edgePath,
  midpoint,
  nearestInDirection,
  orthogonalPath,
  type Point,
  pathData
} from "./geometry";

const SVG_NS = "http://www.w3.org/2000/svg";

/** Tamanho do nó sem `width`/`height`. */
export const DIAGRAM_NODE_SIZE = { width: 128, height: 56 } as const;

/** Duração do ponto animado sem `--ark-diagram-flow-duration`, em ms. */
const FLOW_DURATION_MS = 1500;
/** Distância entre as linhas de texto de um nó. */
const LINE_HEIGHT = 15;
/** Altura do selo de texto e a menor largura dele. */
const TAG_SIZE = 22;
/** Quantos caracteres o selo mostra. */
const TAG_LENGTH = 4;
/** Quanto o anel de foco e o selo de falha passam da caixa de um nó. */
const RING_MARGIN = 8;
/** Comprimento da ponta da seta. */
const HEAD_LENGTH = 9;

// Os sete intents valem como categoria sem CSS do app: a cor vem do token, com um par próprio sem os tokens.
const INTENT_COLORS: Record<string, string> = {
  primary: "light-dark(#b45309, #f59e0b)",
  secondary: "light-dark(#0f172b, #e2e8f0)",
  success: "light-dark(#007a55, #34d399)",
  warning: "light-dark(#a65f00, #fdc700)",
  danger: "light-dark(#e7000b, #fb2c36)",
  info: "light-dark(#0369a1, #38bdf8)",
  neutral: "light-dark(#3f3f46, #e4e4e7)"
};

/** Contador dos ids gerados (descrição, descrições por item). */
let nextId = 0;

type ZoneModel = {
  id: string;
  label: string;
  box: Box;
  parent: string | null;
  category: string | null;
  description: string | null;
};

type NodeModel = {
  id: string;
  label: string;
  sublabel: string | null;
  box: Box;
  zone: string | null;
  category: string | null;
  icon: string | null;
  tag: string | null;
  description: string | null;
};

type EdgeModel = {
  id: string;
  from: string;
  to: string;
  label: string | null;
  direction: ArkDiagramEdgeDirection;
  dashed: boolean;
  category: string | null;
  description: string | null;
  /** Pontos da rota, como vieram no `spec`. */
  points: Point[];
  /** Rota própria da aresta; `null` segue a do diagrama. */
  routing: ArkDiagramEdgeRouting | null;
  /** Clique próprio da aresta; `null` segue o do diagrama. */
  selectable: boolean | null;
};

type Model = {
  width: number;
  height: number;
  zones: ZoneModel[];
  nodes: NodeModel[];
  edges: EdgeModel[];
  zoneById: Map<string, ZoneModel>;
  nodeById: Map<string, NodeModel>;
  edgeById: Map<string, EdgeModel>;
  /** As arestas de cada nó, na ordem do `spec`: a descrição de um nó não percorre a lista inteira. */
  edgesByNode: Map<string, EdgeModel[]>;
};

/** Um nó ou uma aresta: o que se seleciona, foca e passa o ponteiro. */
type ItemRef = { kind: ArkDiagramItemKind; id: string };

type NodeView = { group: SVGGElement; badge: SVGGElement | null; descriptionId: string | null };
/** Os textos de um nó, que mudam de lugar com a largura do selo e o número de linhas do rótulo. */
type NodeTexts = {
  node: NodeModel;
  tag: { box: SVGRectElement; text: SVGTextElement } | null;
  label: SVGTextElement;
  sublabel: SVGTextElement | null;
};
type EdgeView = {
  group: SVGGElement;
  label: SVGGElement | null;
  line: SVGPathElement;
  path: Point[];
  /** A aresta é um botão (com `interactive` e clique ligado para ela). */
  button: boolean;
  descriptionId: string | null;
};

const keyOf = (item: ItemRef | null): string | null => (item ? `${item.kind}:${item.id}` : null);
const sameItem = (a: ItemRef | null, b: ItemRef | null): boolean => keyOf(a) === keyOf(b);

// --- Modelo ---

/** Normaliza o `spec`: descarta o que não tem id, geometria finita ou referência válida; ids repetidos ficam no primeiro. */
function normalize(spec: ArkDiagramSpec | null | undefined): Model | null {
  if (!spec || typeof spec !== "object") return null;
  const width = finite(spec.width);
  const height = finite(spec.height);
  if (!width || !height || width <= 0 || height <= 0) return null;

  const zoneById = new Map<string, ZoneModel>();
  for (const raw of Array.isArray(spec.zones) ? spec.zones : []) {
    const id = text(raw?.id);
    const x = finite(raw?.x);
    const y = finite(raw?.y);
    const w = finite(raw?.width);
    const h = finite(raw?.height);
    if (!id || zoneById.has(id) || x === null || y === null || !w || !h || w <= 0 || h <= 0) continue;
    zoneById.set(id, {
      id,
      label: text(raw.label) ?? "",
      box: { x, y, width: w, height: h },
      parent: text(raw.parent),
      category: sanitizeCategory(raw.category),
      description: text(raw.description)
    });
  }
  // Pai desconhecido, ele mesmo ou num ciclo: a zona fica sem pai.
  for (const zone of zoneById.values()) {
    if (!zone.parent || !zoneById.has(zone.parent)) {
      zone.parent = null;
      continue;
    }
    const seen = new Set<string>([zone.id]);
    for (let p: string | null = zone.parent; p; p = zoneById.get(p)?.parent ?? null) {
      if (seen.has(p)) {
        zone.parent = null;
        break;
      }
      seen.add(p);
    }
  }
  const depth = (zone: ZoneModel): number => {
    let d = 0;
    for (let p = zone.parent; p; p = zoneById.get(p)?.parent ?? null) d++;
    return d;
  };
  const zones = [...zoneById.values()]
    .map((zone, index) => ({ zone, index, depth: depth(zone) }))
    .sort((a, b) => a.depth - b.depth || a.index - b.index)
    .map((entry) => entry.zone);

  const nodeById = new Map<string, NodeModel>();
  for (const raw of Array.isArray(spec.nodes) ? spec.nodes : []) {
    const id = text(raw?.id);
    const x = finite(raw?.x);
    const y = finite(raw?.y);
    if (!id || nodeById.has(id) || x === null || y === null) continue;
    const w = finite(raw.width);
    const h = finite(raw.height);
    const zone = text(raw.zone);
    nodeById.set(id, {
      id,
      label: text(raw.label) ?? "",
      sublabel: text(raw.sublabel),
      box: {
        x,
        y,
        width: w && w > 0 ? w : DIAGRAM_NODE_SIZE.width,
        height: h && h > 0 ? h : DIAGRAM_NODE_SIZE.height
      },
      zone: zone && zoneById.has(zone) ? zone : null,
      category: sanitizeCategory(raw.category),
      icon: isSafeIconUrl(raw.icon) ? raw.icon.trim() : null,
      tag: [...(text(raw.tag) ?? "").trim()].slice(0, TAG_LENGTH).join("") || null,
      description: text(raw.description)
    });
  }

  const edgeById = new Map<string, EdgeModel>();
  for (const raw of Array.isArray(spec.edges) ? spec.edges : []) {
    const id = text(raw?.id);
    const from = text(raw?.from);
    const to = text(raw?.to);
    if (!id || edgeById.has(id) || !from || !to || !nodeById.has(from) || !nodeById.has(to)) continue;
    const points: Point[] = [];
    for (const point of Array.isArray(raw.points) ? raw.points : []) {
      const px = finite(Array.isArray(point) ? point[0] : null);
      const py = finite(Array.isArray(point) ? point[1] : null);
      if (px !== null && py !== null) points.push({ x: px, y: py });
    }
    const direction: ArkDiagramEdgeDirection =
      raw.direction === "both" || raw.direction === "none" ? raw.direction : "forward";
    edgeById.set(id, {
      id,
      from,
      to,
      label: text(raw.label),
      direction,
      dashed: raw.dashed === true,
      category: sanitizeCategory(raw.category),
      description: text(raw.description),
      points,
      routing: raw.routing === "orthogonal" || raw.routing === "straight" ? raw.routing : null,
      selectable: typeof raw.selectable === "boolean" ? raw.selectable : null
    });
  }
  const edgesByNode = new Map<string, EdgeModel[]>();
  for (const edge of edgeById.values()) {
    // O `Set` conta uma vez só a aresta de um nó para ele mesmo.
    for (const id of new Set([edge.from, edge.to])) {
      const own = edgesByNode.get(id);
      if (own) own.push(edge);
      else edgesByNode.set(id, [edge]);
    }
  }

  return {
    width,
    height,
    zones,
    nodes: [...nodeById.values()],
    edges: [...edgeById.values()],
    zoneById,
    nodeById,
    edgeById,
    edgesByNode
  };
}

// --- DOM ---

function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  className?: string
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, String(value));
  if (className) el.setAttribute("class", className);
  return el;
}

/** Variável da cor da categoria: a do app, depois o token do intent; sem categoria, nada (cor neutra). */
function accentValue(category: string | null): string | null {
  if (!category) return null;
  // Só as chaves da tabela: "constructor", que todo objeto traz, é uma categoria do app como outra qualquer.
  const intent = Object.getOwnPropertyDescriptor(INTENT_COLORS, category)?.value;
  const own = `--ark-diagram-category-${category}`;
  // O amarelo do `warning` some no fundo claro (1,9:1); o do anel passa de 3:1 nos dois temas (WCAG 1.4.11).
  const token = category === "warning" ? "warning-ring" : category;
  return intent ? `var(${own}, var(--ark-color-${token}, ${intent}))` : `var(${own})`;
}

function setAccent(el: SVGElement, category: string | null): void {
  const value = accentValue(category);
  if (value) {
    el.style.setProperty("--ark-diagram-accent", value);
    el.setAttribute("data-category", category as string);
  }
}

// Ponta da seta em `tip`, apontando na direção de `from` para `tip`.
function headPath(from: Point, tip: Point): string {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  const back = { x: tip.x - Math.cos(angle) * HEAD_LENGTH, y: tip.y - Math.sin(angle) * HEAD_LENGTH };
  const half = HEAD_LENGTH / 2;
  const left = { x: back.x + Math.sin(angle) * half, y: back.y - Math.cos(angle) * half };
  const right = { x: back.x - Math.sin(angle) * half, y: back.y + Math.cos(angle) * half };
  return `M${tip.x} ${tip.y} L${left.x} ${left.y} L${right.x} ${right.y} Z`;
}

// Recua a ponta da linha para baixo da seta, para o traço grosso não passar da ponta.
function pullBack(from: Point, to: Point, amount: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length <= amount * 2) return to;
  const t = (length - amount) / length;
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

// Onde começa a linha seguinte de um texto que, a partir de `from`, cabe até `end`: depois do último espaço; sem espaço,
// depois do último hífen, barra, ponto ou sublinhado (`pedidos-internos`, `fila.entrada`); sem nenhum, no meio da palavra.
function lineBreak(value: string, from: number, end: number): number {
  // O espaço da ponta não ocupa lugar: vale também o que vem logo depois do que coube.
  const space = value.lastIndexOf(" ", end);
  if (space > from) return space + 1;
  const mark = value.slice(from, end).search(/[-/._:][^-/._:]*$/);
  return mark >= 0 ? from + mark + 1 : end;
}

/** Ids de uma lista do `highlight`, na ordem dela; o que não é texto fica de fora. */
const idsOf = (list: unknown): Set<string> =>
  new Set(Array.isArray(list) ? list.filter((id): id is string => typeof id === "string") : []);

/** Linhas do rótulo: um inteiro a partir de 1. */
const lineCount = (value: unknown): number => Math.max(1, Math.floor(finite(value) ?? 1));

/** Menor escala do desenho, acima de zero; qualquer outra coisa é sem limite. */
const scaleOf = (value: unknown): number | null => {
  const scale = finite(value);
  return scale && scale > 0 ? scale : null;
};

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/** Duração em ms de um tempo CSS (`1.5s`, `800ms`); vazio ou inválido devolve `fallback`. */
function parseDuration(value: string, fallback: number): number {
  const match = /^(-?[\d.]+)(ms|s)$/.exec(value.trim());
  if (!match) return fallback;
  const amount = Number.parseFloat(match[1]);
  if (!Number.isFinite(amount)) return fallback;
  return match[2] === "s" ? amount * 1000 : amount;
}

/**
 * Desenha um diagrama SVG dentro de `container` (zonas aninhadas, nós e arestas do `spec`), com o destaque do
 * `highlight`, a seleção e a interação por mouse e teclado. O contêiner não recebe papel nem nome: quem usa o engine
 * sem o elemento dá ao contêiner um nome, `aria-describedby={instance.descriptionId}` e `role="img"`, ou
 * `role="group"` com `interactive`.
 */
export function createDiagram(container: HTMLElement, options: ArkDiagramOptions = {}): ArkDiagramInstance {
  ensureDiagramStyles();
  const uid = `ark-diagram-${++nextId}`;

  let model = normalize(options.spec);
  let highlight: ArkDiagramHighlight | null = options.highlight ?? null;
  let selected: ItemRef | null = options.selectedEdge
    ? { kind: "edge", id: options.selectedEdge }
    : options.selected
      ? { kind: "node", id: options.selected }
      : null;
  let interactive = options.interactive === true;
  let clearable = options.clearable === true;
  let labelLines = lineCount(options.labelLines);
  let minScale = scaleOf(options.minScale);
  let followHighlight = options.followHighlight === true;
  let flow = options.flow !== false;
  let theme: ArkDiagramTheme = options.theme ?? "auto";
  let routing: ArkDiagramEdgeRouting = options.edgeRouting === "orthogonal" ? "orthogonal" : "straight";
  let selectableEdges = options.selectableEdges === true;
  let labels: ArkDiagramLabels = mergeDiagramLabels(DIAGRAM_LABELS_EN, options.labels);
  let testid: string | null = options.testid ?? null;
  let destroyed = false;

  const root = svg("svg", { xmlns: SVG_NS, preserveAspectRatio: "xMidYMid meet", focusable: "false" }, "ark-diagram");
  const description = document.createElement("div");
  description.id = `${uid}-description`;
  description.hidden = true;
  // Os textos dos botões (com `interactive`) ficam à parte: a descrição do contêiner não os inclui.
  const itemDescriptions = document.createElement("div");
  itemDescriptions.hidden = true;
  container.append(root, description, itemDescriptions);
  hooks(description, "description");
  hooks(itemDescriptions, "item-descriptions");

  const nodeViews = new Map<string, NodeView>();
  const edgeViews = new Map<string, EdgeView>();
  const zoneViews = new Map<string, SVGGElement>();
  let flowLayer: SVGGElement | null = null;
  const nodeTexts: NodeTexts[] = [];
  /** Rótulos de zona, que podem ser cortados: o texto inteiro e a largura disponível. */
  const fitted = new Map<SVGTextElement, { full: string; max: number }>();
  /** Rótulos de aresta: o texto e a caixa que o envolve. */
  const edgeLabels: Array<{ text: SVGTextElement; box: SVGRectElement; at: Point }> = [];
  /** O item com a parada de Tab. */
  let tabStop: ItemRef | null = null;
  /** O desenho está na menor escala, e o contêiner rola se ele não couber. */
  let scrolls = false;
  /** O `tabindex` do contêiner foi posto aqui, e não pelo app. */
  let ownsTabIndex = false;
  /** Há um destaque que ainda não foi trazido à vista. */
  let unfollowed = true;
  let pointerHover: ItemRef | null = null;
  let focusHover: ItemRef | null = null;
  let lastHover: ItemRef | null = null;
  /** Falta medir os textos com o SVG à vista. */
  let unmeasured = true;
  /** O foco está voltando ao mesmo item depois de um redesenho: a página não rola. */
  let restoringFocus = false;

  const motion =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  const onMotionChange = (): void => renderFlows();
  motion?.addEventListener?.("change", onMotionChange);

  function hooks(el: Element, part?: string): void {
    const suffix = part ? `-${part}` : "";
    el.setAttribute("data-ark", `diagram${suffix}`);
    if (testid) el.setAttribute("data-testid", `${testid}${suffix}`);
    else el.removeAttribute("data-testid");
  }

  function applyTheme(): void {
    root.style.colorScheme = theme === "auto" ? "" : theme;
  }

  function zonePath(zoneId: string | null): string[] {
    const names: string[] = [];
    for (let id = zoneId; id && model; id = model.zoneById.get(id)?.parent ?? null) {
      const zone = model.zoneById.get(id);
      if (zone?.label) names.push(zone.label);
    }
    return names;
  }

  function nodeName(node: NodeModel): string {
    const path = zonePath(node.zone);
    const parts = [node.label, node.sublabel ?? ""];
    if (path.length) parts.push(format(labels.inside, { zone: path.join(", ") }));
    return parts.filter(Boolean).join(", ");
  }

  function edgeName(edge: EdgeModel): string {
    const from = model?.nodeById.get(edge.from)?.label || edge.from;
    const to = model?.nodeById.get(edge.to)?.label || edge.to;
    const template =
      edge.direction === "both"
        ? labels.connectionBoth
        : edge.direction === "none"
          ? labels.connectionNone
          : labels.connection;
    return format(template, { from, to }) + (edge.label ? `: ${edge.label}` : "");
  }

  /** A rota da aresta: a dela, senão a do diagrama. */
  function routeOf(edge: EdgeModel): Point[] {
    const from = model?.nodeById.get(edge.from)?.box as Box;
    const to = model?.nodeById.get(edge.to)?.box as Box;
    const path =
      (edge.routing ?? routing) === "orthogonal"
        ? orthogonalPath(from, to, edge.points)
        : edgePath(from, to, edge.points);
    // Caixas sobrepostas podem dar um ponto só: a linha fica com as duas pontas no mesmo lugar.
    return path.length >= 2 ? path : [path[0], path[0]];
  }

  /** O clique (e o foco) da aresta: o dela, senão o do diagrama; só com `interactive`. */
  function edgeIsButton(edge: EdgeModel): boolean {
    return interactive && (edge.selectable ?? selectableEdges);
  }

  // --- Desenho ---

  function render(): void {
    const focused = focusedItem();
    root.replaceChildren();
    nodeViews.clear();
    edgeViews.clear();
    zoneViews.clear();
    nodeTexts.length = 0;
    fitted.clear();
    edgeLabels.length = 0;
    flowLayer = null;
    hooks(root);
    applyTheme();

    if (!model) {
      root.removeAttribute("viewBox");
      root.setAttribute("aria-hidden", "true");
      description.replaceChildren();
      itemDescriptions.replaceChildren();
      updateScroll();
      return;
    }
    if (interactive) {
      root.removeAttribute("aria-hidden");
      root.setAttribute("role", "none");
    } else {
      root.setAttribute("aria-hidden", "true");
      root.removeAttribute("role");
    }

    const zonesLayer = svg("g", { "aria-hidden": "true" });
    // Com alguma aresta clicável a camada fica na árvore de acessibilidade, e só as outras arestas saem dela.
    const anyEdgeButton = model.edges.some(edgeIsButton);
    const edgesLayer = svg("g", anyEdgeButton ? {} : { "aria-hidden": "true" });
    const labelsLayer = svg("g", { "aria-hidden": "true" });
    flowLayer = svg("g", { "aria-hidden": "true" }, "ark-diagram__flows");
    const nodesLayer = svg("g");

    for (const zone of model.zones) {
      const group = svg("g", { "data-id": zone.id }, "ark-diagram__zone ark-diagram__accent");
      setAccent(group, zone.category);
      hooks(group, "zone");
      const { x, y, width, height } = zone.box;
      group.append(svg("rect", { x, y, width, height, rx: 10 }, "ark-diagram__zone-box"));
      if (zone.label) {
        const label = svg("text", { x: x + 10, y: y + 18 }, "ark-diagram__zone-label");
        label.textContent = zone.label;
        fitted.set(label, { full: zone.label, max: Math.max(0, width - 20) });
        group.append(label);
      }
      zonesLayer.append(group);
      zoneViews.set(zone.id, group);
    }

    model.edges.forEach((edge, index) => {
      const path = routeOf(edge);
      const button = edgeIsButton(edge);
      const group = svg("g", { "data-id": edge.id }, "ark-diagram__edge");
      setAccent(group, edge.category);
      if (edge.dashed) group.setAttribute("data-dashed", "");
      hooks(group, "edge");
      const d = pathData(path);
      // A marca de selecionada (uma moldura opaca na cor do anel com o miolo na cor da superfície, para a linha
      // continuar visível no meio) e a de foco correm por baixo da linha, no traço inteiro.
      group.append(
        svg("path", { d }, "ark-diagram__edge-halo ark-diagram__edge-halo--selected"),
        svg("path", { d }, "ark-diagram__edge-halo ark-diagram__edge-halo--focus"),
        svg("path", { d }, "ark-diagram__edge-halo ark-diagram__edge-halo--core")
      );
      const points = path.slice();
      const last = points.length - 1;
      const headEnd = edge.direction !== "none";
      const headStart = edge.direction === "both";
      if (headEnd) points[last] = pullBack(points[last - 1], points[last], HEAD_LENGTH * 0.6);
      if (headStart) points[0] = pullBack(points[1], points[0], HEAD_LENGTH * 0.6);
      const line = svg("path", { d: pathData(points) }, "ark-diagram__edge-line");
      group.append(line);
      if (headEnd) group.append(svg("path", { d: headPath(path[last - 1], path[last]) }, "ark-diagram__edge-head"));
      if (headStart) group.append(svg("path", { d: headPath(path[1], path[0]) }, "ark-diagram__edge-head"));
      let descriptionId: string | null = null;
      if (button) {
        // Um traço de 1,5 é fino demais para o ponteiro: uma faixa larga e transparente recebe o clique.
        group.append(svg("path", { d }, "ark-diagram__edge-hit"));
        descriptionId = `${uid}-edge-${index}`;
        group.setAttribute("role", "button");
        group.setAttribute("aria-label", edgeName(edge));
        group.setAttribute("aria-describedby", descriptionId);
      } else if (anyEdgeButton) {
        group.setAttribute("aria-hidden", "true");
      }
      edgesLayer.append(group);

      let labelGroup: SVGGElement | null = null;
      if (edge.label) {
        const at = midpoint(path);
        labelGroup = svg("g", { "data-id": edge.id }, "ark-diagram__edge-label-group");
        // O rótulo é da aresta: um clique nele seleciona a aresta.
        if (button) labelGroup.setAttribute("data-clickable", "");
        hooks(labelGroup, "edge-label");
        const box = svg("rect", { rx: 4, height: 18, y: at.y - 9 }, "ark-diagram__edge-label-box");
        const label = svg("text", { x: at.x, y: at.y + 4, "text-anchor": "middle" }, "ark-diagram__edge-label");
        label.textContent = edge.label;
        labelGroup.append(box, label);
        labelsLayer.append(labelGroup);
        edgeLabels.push({ text: label, box, at });
      }
      edgeViews.set(edge.id, { group, label: labelGroup, line, path, button, descriptionId });
    });

    model.nodes.forEach((node, index) => {
      const group = svg("g", { "data-id": node.id }, "ark-diagram__node ark-diagram__accent");
      setAccent(group, node.category);
      hooks(group, "node");
      const { x, y, width, height } = node.box;
      group.append(
        svg(
          "rect",
          { x: x - 4, y: y - 4, width: width + 8, height: height + 8, rx: 11 },
          "ark-diagram__ring ark-diagram__ring--selected"
        ),
        svg(
          "rect",
          { x: x - 7, y: y - 7, width: width + 14, height: height + 14, rx: 13 },
          "ark-diagram__ring ark-diagram__ring--focus"
        ),
        svg("rect", { x, y, width, height, rx: 8 }, "ark-diagram__node-box"),
        svg(
          "rect",
          { x: x + 4, y: y + 8, width: 3, height: Math.max(0, height - 16), rx: 1.5 },
          "ark-diagram__node-stripe"
        )
      );
      let tag: NodeTexts["tag"] = null;
      if (node.tag) {
        const side = Math.min(TAG_SIZE, Math.max(0, height - 8));
        const mark = svg("g", { "aria-hidden": "true" });
        hooks(mark, "node-tag");
        const middle = y + height / 2;
        tag = {
          box: svg("rect", { x: x + 14, y: middle - side / 2, height: side, rx: 5 }, "ark-diagram__tag-box"),
          text: svg("text", { y: middle + 4, "text-anchor": "middle" }, "ark-diagram__tag-text")
        };
        tag.text.textContent = node.tag;
        mark.append(tag.box, tag.text);
        group.append(mark);
      } else if (node.icon) {
        const icon = svg("image", {
          x: x + 14,
          y: y + (height - 24) / 2,
          width: 24,
          height: 24,
          preserveAspectRatio: "xMidYMid meet"
        });
        icon.setAttribute("href", node.icon);
        group.append(icon);
      }
      const label = svg("text", {}, "ark-diagram__node-label");
      group.append(label);
      const sublabel = node.sublabel ? svg("text", {}, "ark-diagram__node-sublabel") : null;
      if (sublabel) group.append(sublabel);
      nodeTexts.push({ node, tag, label, sublabel });
      let descriptionId: string | null = null;
      if (interactive) {
        descriptionId = `${uid}-node-${index}`;
        group.setAttribute("role", "button");
        group.setAttribute("aria-label", nodeName(node));
        group.setAttribute("aria-describedby", descriptionId);
      }
      nodesLayer.append(group);
      nodeViews.set(node.id, { group, badge: null, descriptionId });
    });

    root.append(zonesLayer, edgesLayer, labelsLayer, flowLayer, nodesLayer);
    updateScroll();
    measure();
    applyState();
    if (focused && interactive) {
      restoringFocus = true;
      viewOf(focused)?.focus({ preventScroll: true });
      restoringFocus = false;
    }
  }

  // Corta com reticências o que não cabe (o nome acessível e o `<title>` ficam com o texto inteiro) e ajusta o selo de
  // cada nó e o fundo dos rótulos de aresta à largura do texto. Medir pede o SVG à vista: dentro de um pai
  // `display: none` (dialog fechado, aba inativa) o texto não tem largura, e a medida espera o SVG ganhar tamanho (o
  // ResizeObserver abaixo).
  function measure(): void {
    unmeasured = !root.isConnected || root.getBoundingClientRect().width === 0;
    // Sem medida, o rótulo fica numa linha só, e o selo, com uma largura estimada.
    nodeTexts.forEach(layoutNode);
    if (unmeasured) return;
    for (const [el, { full, max }] of fitted) fit(el, full, max);
    for (const { text: label, box, at } of edgeLabels) {
      const width = widthOf(label, 6.2);
      box.setAttribute("x", String(at.x - width / 2 - 6));
      box.setAttribute("width", String(width + 12));
    }
  }

  /** Largura de um texto, nas unidades do desenho; sem layout, uma estimativa. */
  function widthOf(el: SVGTextElement, perCharacter: number): number {
    const estimate = (el.textContent?.length ?? 0) * perCharacter;
    try {
      return el.getComputedTextLength() || estimate;
    } catch {
      return estimate;
    }
  }

  // Da esquerda para a direita, o selo (ou o ícone) e os textos; na altura, as linhas do rótulo e a segunda linha ficam
  // centradas no nó. O rótulo só quebra até onde a altura dá.
  function layoutNode({ node, tag, label, sublabel }: NodeTexts): void {
    const { x, y, width, height } = node.box;
    let start = x + 14;
    if (tag) {
      const tagWidth = Math.max(TAG_SIZE, widthOf(tag.text, 7.5) + 10);
      tag.box.setAttribute("width", String(tagWidth));
      tag.text.setAttribute("x", String(start + tagWidth / 2));
      start += tagWidth + 8;
    } else if (node.icon) start += 32;
    const max = Math.max(0, x + width - 10 - start);
    const below = sublabel ? 1 : 0;
    const lines = Math.max(1, Math.min(labelLines, Math.floor((height - 8) / LINE_HEIGHT) - below));
    label.setAttribute("x", String(start));
    const rows = fit(label, node.label, max, lines);
    const baseline = (row: number): string =>
      String(y + height / 2 + 4.5 + (row - (rows + below - 1) / 2) * LINE_HEIGHT);
    label.setAttribute("y", baseline(0));
    if (!sublabel) return;
    sublabel.setAttribute("x", String(start));
    sublabel.setAttribute("y", baseline(rows));
    fit(sublabel, node.sublabel ?? "", max);
  }

  /** Escreve o texto em até `lines` linhas de `max` de largura, corta o que sobra e devolve quantas linhas ele tomou. */
  function fit(el: SVGTextElement, value: string, max: number, lines = 1): number {
    // As posições contam os caracteres como o SVG os desenha, com um espaço no lugar de vários. Com o texto como veio, a
    // medida das reticências cairia fora dele, e o rótulo ficaria sem corte.
    const full = value.replace(/[ \t\r\n\f]+/g, " ").trim();
    el.textContent = full;
    try {
      if (el.getComputedTextLength() <= max) return 1;
      el.textContent = `${full}…`;
      const ellipsis = el.getSubStringLength(full.length, 1);
      /** Quantos caracteres cabem em `width` a partir de `from`. */
      const count = (from: number, width: number): number => {
        let low = 0;
        let high = full.length - from;
        while (low < high) {
          const mid = Math.ceil((low + high) / 2);
          if (el.getSubStringLength(from, mid) <= width) low = mid;
          else high = mid - 1;
        }
        // Não corta um par substituto (emoji) ao meio.
        return low > 0 && /[\uD800-\uDBFF]/.test(full[from + low - 1]) ? low - 1 : low;
      };
      const rows: string[] = [];
      let from = 0;
      while (rows.length < lines - 1) {
        const end = from + count(from, max);
        if (end === from || end === full.length) break;
        const next = lineBreak(full, from, end);
        rows.push(full.slice(from, next));
        from = next;
      }
      const cut = el.getSubStringLength(from, full.length - from) > max;
      rows.push(cut ? `${full.slice(from, from + count(from, max - ellipsis)).trimEnd()}…` : full.slice(from));
      el.textContent = rows[0];
      for (const row of rows.slice(1)) {
        const line = svg("tspan", { x: el.getAttribute("x") ?? 0, dy: LINE_HEIGHT });
        line.textContent = row;
        el.append(line);
      }
      // Fora do modo interativo o SVG é aria-hidden: o `<title>` é só a dica do texto inteiro para o mouse. Nos nós
      // interativos ele viraria descrição do botão, que já tem o nome inteiro.
      if (cut && !interactive) {
        const title = svg("title");
        title.textContent = full;
        el.append(title);
      }
      return rows.length;
    } catch {
      el.textContent = full;
      return 1;
    }
  }

  // --- Escala mínima ---

  /** Largura para o desenho dentro do contêiner; zero fora da página ou com ele escondido. */
  function roomWidth(): number {
    const { paddingLeft, paddingRight } = getComputedStyle(container);
    return container.clientWidth - (Number.parseFloat(paddingLeft) || 0) - (Number.parseFloat(paddingRight) || 0);
  }

  // Com `minScale`, o desenho que não cabe para de encolher na menor escala, e o contêiner rola na horizontal. Onde ele
  // cabe nada muda: sempre ligada, a rolagem cortaria o anel de um nó encostado na borda.
  function updateScroll(): void {
    const floor = model && minScale ? model.width * minScale : 0;
    const room = floor ? roomWidth() : 0;
    // Escondido (dialog fechado, aba inativa) não há o que medir: fica como está até aparecer.
    let next = room > 0 ? room < floor : floor > 0 && scrolls;
    const entered = next && !scrolls;
    if (scrolls && !next && floor) {
      // Num contêiner do tamanho do conteúdo é a largura mínima que abre o espaço: sem ela o desenho deixaria de caber,
      // e os dois estados se alternariam a cada quadro.
      applyScroll(false);
      next = roomWidth() < floor;
    }
    applyScroll(next);
    if (entered) unfollowed = true;
    follow(false);
  }

  function applyScroll(next: boolean): void {
    scrolls = next;
    if (container.hasAttribute("data-ark-scrolls") !== next) container.toggleAttribute("data-ark-scrolls", next);
    if (model) {
      // Quem rola corta o que passa da borda: o desenho leva junto o espaço dos anéis.
      const margin = next ? RING_MARGIN : 0;
      const width = model.width + margin * 2;
      root.setAttribute("viewBox", `${-margin} ${-margin} ${width} ${model.height + margin * 2}`);
      if (next) root.style.setProperty("--_min-width", `${width * (minScale ?? 0)}px`);
      else root.style.removeProperty("--_min-width");
    }
    // Sem botões dentro, o próprio contêiner entra no Tab, para o teclado rolar: o WebKit não dá foco sozinho a uma área
    // que rola. Um `tabindex` do app fica como está.
    const stop = next && focusables().length === 0 && container.scrollWidth > container.clientWidth + 1;
    if (stop && !container.hasAttribute("tabindex")) {
      container.setAttribute("tabindex", "0");
      ownsTabIndex = true;
    } else if (!stop && ownsTabIndex) {
      if (container.getAttribute("tabindex") === "0") container.removeAttribute("tabindex");
      ownsTabIndex = false;
    }
  }

  // Traz o passo à vista: rola o contêiner, nunca a página, e só o que falta para os nós acesos aparecerem, depois as
  // arestas. Pelos retângulos, porque o Firefox não rola até um grupo do SVG.
  function follow(smooth: boolean): void {
    if (!followHighlight || !scrolls || !unfollowed) return;
    const shapes = [
      ...[...idsOf(highlight?.nodes), ...idsOf(highlight?.failedNodes)].map((id) =>
        nodeViews.get(id)?.group.querySelector(".ark-diagram__ring--focus")
      ),
      ...[...idsOf(highlight?.edges), ...idsOf(highlight?.failedEdges)].map((id) => edgeViews.get(id)?.line)
    ];
    const boxes = shapes.flatMap((shape) => (shape ? [shape.getBoundingClientRect()] : []));
    if (!boxes.length) return;
    unfollowed = false;
    const view = container.getBoundingClientRect();
    /** Quanto rolar num eixo: `at` é onde começa a parte visível, e `size`, o tamanho dela. */
    const distance = (start: "left" | "top", end: "right" | "bottom", at: number, size: number): number => {
      let low = boxes[0][start];
      let high = boxes[0][end];
      for (const box of boxes) {
        const span = [Math.min(low, box[start]), Math.max(high, box[end])];
        // Este já não cabe com os de antes: eles encostam na borda oposta, para o caminho até ele aparecer.
        if (span[1] - span[0] > size) return span[0] < low ? high - at - size : low - at;
        [low, high] = span;
      }
      return low < at ? low - at : Math.max(0, high - at - size);
    };
    const left = distance("left", "right", view.left + container.clientLeft, container.clientWidth);
    const top = distance("top", "bottom", view.top + container.clientTop, container.clientHeight);
    // Menos de um pixel é resto de conta, e não algo fora da vista.
    if (Math.abs(left) >= 1 || Math.abs(top) >= 1) {
      container.scrollBy({ left, top, behavior: smooth && !prefersReducedMotion() ? "smooth" : "instant" });
    }
  }

  // --- Estados ---

  function applyState(): void {
    if (!model) return;
    const activeNodes = idsOf(highlight?.nodes);
    const activeEdges = idsOf(highlight?.edges);
    const activeZones = idsOf(highlight?.zones);
    const failedNodes = idsOf(highlight?.failedNodes);
    const failedEdges = idsOf(highlight?.failedEdges);
    const any = activeNodes.size + activeEdges.size + activeZones.size + failedNodes.size + failedEdges.size > 0;

    for (const [id, group] of zoneViews) {
      setState(group, activeZones.has(id) ? "active" : null);
      // As zonas são o contexto: só esmaecem quando o destaque escolhe zonas.
      setDim(group, activeZones.size > 0 && !activeZones.has(id));
    }
    for (const [id, view] of edgeViews) {
      const state = failedEdges.has(id) ? "failed" : activeEdges.has(id) ? "active" : null;
      setState(view.group, state);
      setDim(view.group, any && !state);
      if (view.label) {
        setState(view.label, state);
        setDim(view.label, any && !state);
      }
    }
    for (const [id, view] of nodeViews) {
      const state = failedNodes.has(id) ? "failed" : activeNodes.has(id) ? "active" : null;
      setState(view.group, state);
      setDim(view.group, any && !state);
      if (state === "failed" && !view.badge) view.badge = addBadge(view.group, model.nodeById.get(id) as NodeModel);
      else if (state !== "failed" && view.badge) {
        view.badge.remove();
        view.badge = null;
      }
    }
    applyInteraction();
    renderFlows();
    describe({ activeNodes, activeEdges, activeZones, failedNodes, failedEdges });
  }

  /** Os itens que recebem foco, na ordem de Home e End: os nós, depois as arestas clicáveis. */
  function focusables(): ItemRef[] {
    if (!model || !interactive) return [];
    return [
      ...model.nodes.map((node): ItemRef => ({ kind: "node", id: node.id })),
      ...model.edges
        .filter((edge) => edgeViews.get(edge.id)?.button)
        .map((edge): ItemRef => ({ kind: "edge", id: edge.id }))
    ];
  }

  function viewOf(item: ItemRef | null): SVGGElement | null {
    if (!item) return null;
    if (item.kind === "node") return nodeViews.get(item.id)?.group ?? null;
    const view = edgeViews.get(item.id);
    return view?.button ? view.group : null;
  }

  // Seleção e parada de Tab, sem refazer estados, pontos e descrição. A seleção aparece nos dois modos (o anel ou a
  // faixa vêm de `data-selected`); `aria-pressed` e a parada de Tab só existem com `interactive`. Uma seleção que não
  // existe no desenho fica guardada: o item pode chegar num `spec` seguinte.
  function applyInteraction(): void {
    if (!model) return;
    const mark = (group: SVGGElement, on: boolean): void => {
      if (group.hasAttribute("data-selected") !== on) group.toggleAttribute("data-selected", on);
    };
    for (const [id, view] of nodeViews) mark(view.group, sameItem(selected, { kind: "node", id }));
    for (const [id, view] of edgeViews) mark(view.group, sameItem(selected, { kind: "edge", id }));
    if (!interactive) return;
    const items = focusables();
    if (!tabStop || !viewOf(tabStop)) tabStop = selected && viewOf(selected) ? selected : (items[0] ?? null);
    for (const item of items) {
      const group = viewOf(item) as SVGGElement;
      const pressed = String(sameItem(selected, item));
      if (group.getAttribute("aria-pressed") !== pressed) group.setAttribute("aria-pressed", pressed);
      const tabIndex = sameItem(item, tabStop) ? "0" : "-1";
      if (group.getAttribute("tabindex") !== tabIndex) group.setAttribute("tabindex", tabIndex);
    }
  }

  function setState(el: Element, state: string | null): void {
    if (state) {
      if (el.getAttribute("data-state") !== state) el.setAttribute("data-state", state);
    } else if (el.hasAttribute("data-state")) el.removeAttribute("data-state");
  }

  function setDim(el: Element, dim: boolean): void {
    el.classList.toggle("ark-diagram__dim", dim);
  }

  // Selo de falha no canto superior direito: um X desenhado, para a falha não ser só a cor.
  function addBadge(group: SVGGElement, node: NodeModel): SVGGElement {
    const cx = node.box.x + node.box.width;
    const cy = node.box.y;
    const badge = svg("g", {}, "ark-diagram__badge-group");
    badge.append(
      svg("circle", { cx, cy, r: 8 }, "ark-diagram__badge"),
      svg(
        "path",
        { d: `M${cx - 3} ${cy - 3} L${cx + 3} ${cy + 3} M${cx + 3} ${cy - 3} L${cx - 3} ${cy + 3}` },
        "ark-diagram__badge-glyph"
      )
    );
    group.append(badge);
    return badge;
  }

  // Um ponto percorre cada aresta acesa (as com falha não), na duração de `--ark-diagram-flow-duration`; nada com
  // movimento reduzido, com `flow` desligado ou com a duração zerada.
  function renderFlows(): void {
    if (!flowLayer || !model) return;
    flowLayer.replaceChildren();
    if (!flow || prefersReducedMotion()) return;
    const duration = root.isConnected
      ? parseDuration(getComputedStyle(root).getPropertyValue("--ark-diagram-flow-duration"), FLOW_DURATION_MS)
      : FLOW_DURATION_MS;
    if (duration <= 0) return;
    for (const [id, view] of edgeViews) {
      if (view.group.getAttribute("data-state") !== "active") continue;
      const dot = svg("circle", { r: 4, "data-id": id }, "ark-diagram__flow");
      hooks(dot, "flow");
      const motionEl = svg("animateMotion", {
        dur: `${duration}ms`,
        repeatCount: "indefinite",
        path: view.line.getAttribute("d") ?? ""
      });
      dot.append(motionEl);
      flowLayer.append(dot);
    }
  }

  // --- Descrição ---

  function describe(
    state: Record<"activeNodes" | "activeEdges" | "activeZones" | "failedNodes" | "failedEdges", Set<string>>
  ): void {
    if (!model) return;
    const current = model;
    const stateOf = (failed: boolean, active: boolean): string =>
      failed ? labels.failed : active ? labels.active : "";
    const edgeState = (edge: EdgeModel): string =>
      stateOf(state.failedEdges.has(edge.id), state.activeEdges.has(edge.id));
    const blocks: HTMLElement[] = [];
    const block = (title: string, items: string[]): void => {
      if (!items.length) return;
      const p = document.createElement("p");
      p.textContent = `${title}: ${items.join("; ")}.`;
      blocks.push(p);
    };

    // Com `interactive` os nós e as arestas se descrevem nos botões, e o nome de cada nó já traz as zonas dele: sobram
    // as zonas com estado ou texto extra, que nenhum botão conta.
    const zones = interactive
      ? current.zones.filter((zone) => state.activeZones.has(zone.id) || zone.description)
      : current.zones;
    block(
      labels.zones,
      zones.map((zone) => {
        const parent = interactive ? [] : zonePath(zone.parent);
        const parts = [zone.label || zone.id];
        if (parent.length) parts.push(format(labels.inside, { zone: parent.join(", ") }));
        const s = stateOf(false, state.activeZones.has(zone.id));
        if (s) parts.push(s);
        if (zone.description) parts.push(zone.description);
        return parts.join(", ");
      })
    );
    if (!interactive) {
      block(
        labels.nodes,
        current.nodes.map((node) => {
          const parts = [nodeName(node)];
          const s = stateOf(state.failedNodes.has(node.id), state.activeNodes.has(node.id));
          if (s) parts.push(s);
          // Com `interactive` o `aria-pressed` diz isso; sem ele, só o texto.
          if (sameItem(selected, { kind: "node", id: node.id })) parts.push(labels.selected);
          if (node.description) parts.push(node.description);
          return parts.join(", ");
        })
      );
      block(
        labels.connections,
        current.edges.map((edge) => {
          const parts = [edgeName(edge)];
          const s = edgeState(edge);
          if (s) parts.push(s);
          if (sameItem(selected, { kind: "edge", id: edge.id })) parts.push(labels.selected);
          if (edge.description) parts.push(edge.description);
          return parts.join(", ");
        })
      );
    }
    description.replaceChildren(...blocks);
    hooks(description, "description");

    // Com `interactive`, cada nó e cada aresta clicável tem a própria descrição: estado, texto extra e, no nó, para quem
    // envia, de quem recebe e a quem se liga sem seta.
    const items: HTMLElement[] = [];
    const describeItem = (id: string, parts: string[]): void => {
      const span = document.createElement("span");
      span.id = id;
      span.textContent = parts.filter(Boolean).join(". ");
      items.push(span);
    };
    const list = (template: string, names: string[]): string =>
      names.length ? format(template, { list: names.join(", ") }) : "";
    if (interactive) {
      for (const node of current.nodes) {
        const view = nodeViews.get(node.id);
        if (!view?.descriptionId) continue;
        const sends: string[] = [];
        const receives: string[] = [];
        const connects: string[] = [];
        for (const edge of current.edgesByNode.get(node.id) ?? []) {
          const leaves = edge.from === node.id;
          const other = leaves ? edge.to : edge.from;
          // O texto extra de uma aresta clicável está no botão dela.
          const extra = edgeViews.get(edge.id)?.button ? null : edge.description;
          const details = [edge.label, edgeState(edge), extra].filter(Boolean).join(", ");
          const entry = (current.nodeById.get(other)?.label || other) + (details ? ` (${details})` : "");
          if (edge.direction === "none") connects.push(entry);
          else {
            if (leaves || edge.direction === "both") sends.push(entry);
            if (!leaves || edge.direction === "both") receives.push(entry);
          }
        }
        describeItem(view.descriptionId, [
          stateOf(state.failedNodes.has(node.id), state.activeNodes.has(node.id)),
          node.description ?? "",
          list(labels.sendsTo, sends),
          list(labels.receivesFrom, receives),
          list(labels.connectsTo, connects)
        ]);
      }
      for (const edge of current.edges) {
        const view = edgeViews.get(edge.id);
        if (view?.descriptionId) describeItem(view.descriptionId, [edgeState(edge), edge.description ?? ""]);
      }
    }
    itemDescriptions.replaceChildren(...items);
  }

  // --- Interação ---

  // O item sob o alvo: um nó, uma aresta clicável ou o rótulo de uma (o rótulo é da aresta). O ponto animado não
  // recebe o ponteiro (CSS), então não conta.
  function itemOf(target: EventTarget | null): ItemRef | null {
    if (!(target instanceof Element) || !root.contains(target)) return null;
    const node = target.closest<SVGGElement>(".ark-diagram__node");
    if (node && root.contains(node)) return { kind: "node", id: node.getAttribute("data-id") as string };
    const edge = target.closest<SVGGElement>(".ark-diagram__edge, .ark-diagram__edge-label-group");
    if (!edge || !root.contains(edge)) return null;
    const id = edge.getAttribute("data-id") as string;
    return edgeViews.get(id)?.button ? { kind: "edge", id } : null;
  }

  function focusedItem(): ItemRef | null {
    const active = typeof document === "undefined" ? null : document.activeElement;
    return active && root.contains(active) ? itemOf(active) : null;
  }

  function select(item: ItemRef | null, fromUser: boolean): void {
    if (sameItem(item, selected)) return;
    const previous = selected;
    selected = item;
    if (item && viewOf(item)) tabStop = item;
    // Sem `interactive` a seleção também está na descrição gerada, que se refaz com os estados.
    if (interactive) applyInteraction();
    else applyState();
    if (fromUser)
      options.onSelect?.(item ? { id: item.id, kind: item.kind } : { id: null, kind: previous?.kind ?? null });
  }

  // Ao focar um elemento de dentro do SVG, o Firefox não rola, e os outros deixam cortado, na horizontal, um item que já
  // aparece em parte. Até a marca de foco dele, uma forma com caixa própria, os três rolam; com ela à vista nada se move.
  function reveal(item: ItemRef): void {
    viewOf(item)
      ?.querySelector(".ark-diagram__ring--focus, .ark-diagram__edge-halo--focus")
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }

  function moveFocus(item: ItemRef | null): void {
    if (!item) return;
    tabStop = item;
    applyInteraction();
    viewOf(item)?.focus();
    reveal(item);
  }

  function emitHover(): void {
    const item = pointerHover ?? focusHover;
    if (sameItem(item, lastHover)) return;
    lastHover = item;
    options.onHover?.(item ? { id: item.id, kind: item.kind } : { id: null, kind: null });
  }

  // Caixa de cada item para as setas: a do nó, ou um ponto no meio do trajeto da aresta.
  function boxOf(item: ItemRef): Box {
    const node = item.kind === "node" ? model?.nodeById.get(item.id) : undefined;
    if (node) return node.box;
    const at = midpoint(edgeViews.get(item.id)?.path ?? []);
    return { x: at.x, y: at.y, width: 0, height: 0 };
  }

  /** O usuário escolheu um item: seleciona ou, com `clearable`, limpa o que já estava selecionado. */
  function choose(item: ItemRef): void {
    select(clearable && sameItem(item, selected) ? null : item, true);
  }

  const onClick = (event: MouseEvent): void => {
    if (!interactive) return;
    const item = itemOf(event.target);
    if (item) choose(item);
    else if (clearable) select(null, true);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!interactive || !model || event.altKey || event.ctrlKey || event.metaKey) return;
    const item = itemOf(event.target);
    if (!item) return;
    const items = focusables();
    const index = items.findIndex((other) => sameItem(other, item));
    const arrows: Record<string, Direction> = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down"
    };
    const direction = arrows[event.key];
    if (direction) {
      event.preventDefault();
      const next = nearestInDirection(items.map(boxOf), index, direction);
      if (next >= 0) moveFocus(items[next]);
      return;
    }
    switch (event.key) {
      case "Home":
        event.preventDefault();
        moveFocus(items[0] ?? null);
        return;
      case "End":
        event.preventDefault();
        moveFocus(items[items.length - 1] ?? null);
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        // Segurada, a tecla se repete: com `clearable`, a seleção ficaria indo e voltando.
        if (!clearable || !event.repeat) choose(item);
        return;
      case "Escape":
        // Só com algo selecionado: sem seleção o Esc segue adiante (um dialog em volta fecha como sempre).
        if (selected === null) return;
        event.preventDefault();
        event.stopPropagation();
        select(null, true);
        return;
    }
  };

  // O ponteiro vale nos dois modos para os nós (o app pode mostrar detalhes de um diagrama só de leitura) e para as
  // arestas clicáveis; o foco, só com `interactive`, que é quando os itens recebem foco.
  const onPointerOver = (event: PointerEvent): void => {
    pointerHover = itemOf(event.target);
    emitHover();
  };

  // Saída do SVG pelo `pointerout`, que borbulha do item com o destino em `relatedTarget`: dentro do SVG o
  // `pointerover` do destino já respondeu.
  const onPointerOut = (event: PointerEvent): void => {
    const to = event.relatedTarget;
    if (to instanceof Node && root.contains(to)) return;
    pointerHover = null;
    emitHover();
  };

  const onFocusIn = (event: FocusEvent): void => {
    if (!interactive) return;
    const item = itemOf(event.target);
    if (item && !sameItem(item, tabStop)) {
      tabStop = item;
      applyInteraction();
    }
    // O Tab não passa por moveFocus. No clique (sem `:focus-visible`) não se rola: o item sairia de baixo do ponteiro.
    if (item && !restoringFocus && (event.target as Element).matches(":focus-visible")) reveal(item);
    focusHover = item;
    emitHover();
  };

  const onFocusOut = (event: FocusEvent): void => {
    if (!interactive) return;
    focusHover = itemOf(event.relatedTarget);
    emitHover();
  };

  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("pointerover", onPointerOver);
  root.addEventListener("pointerout", onPointerOut);
  // No contêiner: o Chromium põe no Tab um `<svg>` que ouve `focusin` ou `focusout`, mesmo sem `tabindex`.
  container.addEventListener("focusin", onFocusIn);
  container.addEventListener("focusout", onFocusOut);

  const resizeObserver =
    typeof ResizeObserver === "function"
      ? new ResizeObserver((entries) => {
          if (unmeasured && entries.some((entry) => entry.contentRect.width > 0)) measure();
        })
      : null;
  resizeObserver?.observe(root);

  // No quadro seguinte: entrar ou sair da menor escala muda a altura do contêiner, e dentro do ResizeObserver isso
  // levantaria na página o erro "ResizeObserver loop".
  let scrollFrame = 0;
  const roomObserver =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          cancelAnimationFrame(scrollFrame);
          scrollFrame = requestAnimationFrame(updateScroll);
        })
      : null;
  if (minScale) roomObserver?.observe(container);

  render();
  // As fontes da página podem chegar depois do primeiro desenho e mudar a largura dos textos.
  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!destroyed) measure();
    });
  }

  const resetPointer = (): void => {
    pointerHover = null;
    focusHover = null;
    lastHover = null;
  };

  return {
    svg: root,
    descriptionId: description.id,
    setSpec(spec) {
      model = normalize(spec);
      render();
    },
    setHighlight(next) {
      highlight = next ?? null;
      applyState();
      unfollowed = true;
      follow(true);
    },
    setSelected(id) {
      select(id ? { kind: "node", id } : selected?.kind === "node" ? null : selected, false);
    },
    setSelectedEdge(id) {
      select(id ? { kind: "edge", id } : selected?.kind === "edge" ? null : selected, false);
    },
    setInteractive(next) {
      if (next === interactive) return;
      interactive = next;
      resetPointer();
      render();
    },
    setFlow(next) {
      if (next === flow) return;
      flow = next;
      renderFlows();
    },
    setTheme(next) {
      theme = next;
      applyTheme();
    },
    setEdgeRouting(next) {
      const value: ArkDiagramEdgeRouting = next === "orthogonal" ? "orthogonal" : "straight";
      if (value === routing) return;
      routing = value;
      render();
    },
    setSelectableEdges(next) {
      if (next === selectableEdges) return;
      selectableEdges = next;
      resetPointer();
      render();
    },
    setClearable(next) {
      clearable = next;
    },
    setLabelLines(next) {
      const value = lineCount(next);
      if (value === labelLines) return;
      labelLines = value;
      measure();
    },
    setMinScale(next) {
      const value = scaleOf(next);
      if (value === minScale) return;
      minScale = value;
      if (value) roomObserver?.observe(container);
      else roomObserver?.disconnect();
      updateScroll();
    },
    setFollowHighlight(next) {
      followHighlight = next;
      follow(false);
    },
    setLabels(next) {
      labels = mergeDiagramLabels(DIAGRAM_LABELS_EN, next);
      render();
    },
    setTestId(next) {
      testid = next;
      root.querySelectorAll("[data-ark]").forEach((el) => {
        const part = (el.getAttribute("data-ark") ?? "").replace(/^diagram-?/, "");
        hooks(el, part || undefined);
      });
      hooks(root);
      hooks(description, "description");
      hooks(itemDescriptions, "item-descriptions");
    },
    resolvedTheme(): ArkThemeSelected {
      return theme === "auto" ? resolveColorScheme(root) : theme;
    },
    focusNode(id) {
      const item: ItemRef = { kind: "node", id };
      if (!interactive || !viewOf(item)) return false;
      moveFocus(item);
      return true;
    },
    focusEdge(id) {
      const item: ItemRef = { kind: "edge", id };
      if (!viewOf(item)) return false;
      moveFocus(item);
      return true;
    },
    destroy() {
      destroyed = true;
      resizeObserver?.disconnect();
      roomObserver?.disconnect();
      cancelAnimationFrame(scrollFrame);
      applyScroll(false);
      motion?.removeEventListener?.("change", onMotionChange);
      root.removeEventListener("click", onClick);
      root.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("pointerout", onPointerOut);
      container.removeEventListener("focusin", onFocusIn);
      container.removeEventListener("focusout", onFocusOut);
      root.remove();
      description.remove();
      itemDescriptions.remove();
    }
  };
}
