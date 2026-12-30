// Entry point for the diagram package
import "./tag-map";

// Custom Element
export { ArkDiagram } from "./components";
// Engine imperativo (uso avançado / sem Custom Element)
export { createDiagram, DIAGRAM_NODE_SIZE } from "./engine";
export { resolveDiagramLabels } from "./i18n";
export { inferDiagramZones } from "./infer-zones";
export { registerTooarkDiagram } from "./register";
export { isSafeIconUrl } from "./security";
export { DIAGRAM_STYLE_ID, diagramCss } from "./styles";
// Tipos
export type {
  ArkDiagramEdge,
  ArkDiagramEdgeDirection,
  ArkDiagramEdgeRouting,
  ArkDiagramHighlight,
  ArkDiagramHoverDetail,
  ArkDiagramInstance,
  ArkDiagramItemKind,
  ArkDiagramLabels,
  ArkDiagramLang,
  ArkDiagramNode,
  ArkDiagramOptions,
  ArkDiagramSelectDetail,
  ArkDiagramSpec,
  ArkDiagramTheme,
  ArkDiagramZone
} from "./types";
