import { DIAGRAM_NODE_SIZE } from "./engine";
import type { Box } from "./engine/geometry";
import type { ArkDiagramSpec } from "./types";

// Uma medida que falta ou não é número dá sempre falso: o item fica sem zona, como o engine o deixa fora do desenho.
const inside = (box: Box, zone: Box): boolean =>
  box.x >= zone.x &&
  box.y >= zone.y &&
  box.x + box.width <= zone.x + zone.width &&
  box.y + box.height <= zone.y + zone.height;

const size = (value: number | undefined, fallback: number): number => (value && value > 0 ? value : fallback);

// O `spec` pode vir de um banco: uma lista que falta ou um item vazio não derruba o resto, como no engine.
const listOf = <T>(value: T[] | undefined): T[] => (Array.isArray(value) ? value.filter(Boolean) : []);

/**
 * Copia o `spec` com o `parent` de cada zona e o `zone` de cada nó preenchidos pela geometria: a menor zona que contém
 * a caixa inteira. O que o `spec` já declara fica como está, e um `""` deixa o item fora de toda zona. Duas zonas que
 * só se cruzam não viram mãe e filha, e entre caixas iguais a listada depois é a de dentro.
 */
export function inferDiagramZones(spec: ArkDiagramSpec): ArkDiagramSpec {
  const listed = listOf(spec.zones);
  // Da menor para a maior. O `sort` é estável: com a lista invertida, entre iguais a que veio depois fica antes.
  const zones = [...listed].reverse().sort((a, b) => a.width * a.height - b.width * b.height);
  const around = (box: Box, from = 0): string | undefined => zones.slice(from).find((zone) => inside(box, zone))?.id;
  return {
    ...spec,
    // Só entre as maiores que ela: uma zona nunca fica dentro de outra que está dentro dela.
    zones: listed.map((zone) => ({ ...zone, parent: zone.parent ?? around(zone, zones.indexOf(zone) + 1) })),
    nodes: listOf(spec.nodes).map((node) => {
      const width = size(node.width, DIAGRAM_NODE_SIZE.width);
      const height = size(node.height, DIAGRAM_NODE_SIZE.height);
      return { ...node, zone: node.zone ?? around({ x: node.x, y: node.y, width, height }) };
    })
  };
}
