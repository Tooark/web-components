// Geometria das arestas e da navegação por setas, sem DOM.

/** Ponto nas unidades do `viewBox`. */
export type Point = { x: number; y: number };

/** Retângulo nas unidades do `viewBox`. */
export type Box = { x: number; y: number; width: number; height: number };

/** Centro do retângulo. */
export function center(box: Box): Point {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Onde o segmento do centro de `box` até `toward` cruza a borda; `toward` dentro da caixa devolve o centro. */
export function clipToBorder(box: Box, toward: Point): Point {
  const c = center(box);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const halfW = box.width / 2;
  const halfH = box.height / 2;
  const t = Math.min(
    dx === 0 ? Number.POSITIVE_INFINITY : halfW / Math.abs(dx),
    dy === 0 ? Number.POSITIVE_INFINITY : halfH / Math.abs(dy)
  );
  if (t >= 1) return c;
  return { x: c.x + dx * t, y: c.y + dy * t };
}

/** Trajeto da aresta: sai da borda da origem, passa pelos pontos da rota e chega à borda do destino. */
export function edgePath(from: Box, to: Box, points: Point[]): Point[] {
  const first = points[0] ?? center(to);
  const last = points[points.length - 1] ?? center(from);
  return [clipToBorder(from, first), ...points, clipToBorder(to, last)];
}

/** Distância entre a borda do nó e a primeira (ou a última) quina de uma rota em ângulo reto. */
export const ORTHOGONAL_STUB = 20;

/** Fração da menor caixa que as duas precisam dividir (de altura, lado a lado; de largura, uma sobre a outra) para a rota ser uma reta só. */
const ALIGNED_FRACTION = 0.5;

/** Meio de um lado da caixa e a direção que sai dele. */
type Side = { point: Point; dx: number; dy: number };

// O lado de `box` que encara `toward`, pela direção dominante a partir do centro (a proporção da caixa conta: um
// alvo na diagonal de uma caixa larga sai pela lateral).
function sideToward(box: Box, toward: Point): Side {
  const c = center(box);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (Math.abs(dx) * box.height >= Math.abs(dy) * box.width) {
    return dx >= 0
      ? { point: { x: box.x + box.width, y: c.y }, dx: 1, dy: 0 }
      : { point: { x: box.x, y: c.y }, dx: -1, dy: 0 };
  }
  return dy >= 0
    ? { point: { x: c.x, y: box.y + box.height }, dx: 0, dy: 1 }
    : { point: { x: c.x, y: box.y }, dx: 0, dy: -1 };
}

// Um ponto de rota na faixa de um lado (com margem da quina): a aresta sai (ou chega) direto na altura ou na coluna
// dele, sem degrau; perto da quina, ou fora da faixa, vale o meio do lado.
function alignedSide(box: Box, toward: Point): Side | null {
  const margin = ORTHOGONAL_STUB / 2;
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  if (toward.x >= box.x + margin && toward.x <= right - margin && (toward.y > bottom || toward.y < box.y)) {
    return toward.y > bottom
      ? { point: { x: toward.x, y: bottom }, dx: 0, dy: 1 }
      : { point: { x: toward.x, y: box.y }, dx: 0, dy: -1 };
  }
  if (toward.y >= box.y + margin && toward.y <= bottom - margin && (toward.x > right || toward.x < box.x)) {
    return toward.x > right
      ? { point: { x: right, y: toward.y }, dx: 1, dy: 0 }
      : { point: { x: box.x, y: toward.y }, dx: -1, dy: 0 };
  }
  return null;
}

const away = (side: Side, distance: number): Point => ({
  x: side.point.x + side.dx * distance,
  y: side.point.y + side.dy * distance
});

// Tira pontos repetidos e os do meio de três alinhados: sem trecho de comprimento zero (a seta usa o ângulo e o
// comprimento do último trecho) nem quina falsa.
function simplify(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.x - p.x) < 0.01 && Math.abs(last.y - p.y) < 0.01) continue;
    out.push(p);
  }
  for (let i = out.length - 2; i > 0; i--) {
    const a = out[i - 1];
    const b = out[i];
    const c = out[i + 1];
    const sameX = Math.abs(a.x - b.x) < 0.01 && Math.abs(b.x - c.x) < 0.01;
    const sameY = Math.abs(a.y - b.y) < 0.01 && Math.abs(b.y - c.y) < 0.01;
    if (sameX || sameY) out.splice(i, 1);
  }
  return out;
}

/**
 * Trajeto só com trechos horizontais e verticais, de quina em ângulo reto, saindo e chegando pelo meio de um lado.
 * Sem `points`: caixas lado a lado (ou uma sobre a outra) que dividem pelo menos metade da menor se ligam por uma reta
 * no meio da faixa em comum; senão a aresta sai pelo lado que encara o destino e faz duas quinas no meio do vão (a
 * pelo menos `ORTHOGONAL_STUB` da borda, ou na metade de um vão menor que o dobro disso). Com `points`, anda
 * `ORTHOGONAL_STUB` para fora antes da primeira quina, passa pelos pontos (uma quina entre dois desalinhados, primeiro na
 * horizontal) e faz a última quina à mesma distância do destino.
 */
export function orthogonalPath(from: Box, to: Box, points: Point[]): Point[] {
  const a = center(from);
  const b = center(to);
  if (points.length === 0) {
    const fromRight = from.x + from.width;
    const fromBottom = from.y + from.height;
    const toRight = to.x + to.width;
    const toBottom = to.y + to.height;
    const gapX = Math.max(to.x - fromRight, from.x - toRight);
    const gapY = Math.max(to.y - fromBottom, from.y - toBottom);
    if (gapX > 0 && (gapY <= 0 || gapX >= gapY)) {
      const ahead = b.x >= a.x;
      const band = Math.min(fromBottom, toBottom) - Math.max(from.y, to.y);
      if (band >= Math.min(from.height, to.height) * ALIGNED_FRACTION) {
        const y = (Math.max(from.y, to.y) + Math.min(fromBottom, toBottom)) / 2;
        return [
          { x: ahead ? fromRight : from.x, y },
          { x: ahead ? to.x : toRight, y }
        ];
      }
      const start = { x: ahead ? fromRight : from.x, y: a.y };
      const end = { x: ahead ? to.x : toRight, y: b.y };
      const mid = (start.x + end.x) / 2;
      return simplify([start, { x: mid, y: start.y }, { x: mid, y: end.y }, end]);
    }
    if (gapY > 0) {
      const below = b.y >= a.y;
      const band = Math.min(fromRight, toRight) - Math.max(from.x, to.x);
      if (band >= Math.min(from.width, to.width) * ALIGNED_FRACTION) {
        const x = (Math.max(from.x, to.x) + Math.min(fromRight, toRight)) / 2;
        return [
          { x, y: below ? fromBottom : from.y },
          { x, y: below ? to.y : toBottom }
        ];
      }
      const start = { x: a.x, y: below ? fromBottom : from.y };
      const end = { x: b.x, y: below ? to.y : toBottom };
      const mid = (start.y + end.y) / 2;
      return simplify([start, { x: start.x, y: mid }, { x: end.x, y: mid }, end]);
    }
    // Caixas sobrepostas: sai e chega pelo lado que encara o outro centro, com a distância de cada lado.
    const exit = sideToward(from, b);
    const entry = sideToward(to, a);
    const out1 = away(exit, ORTHOGONAL_STUB);
    const in1 = away(entry, ORTHOGONAL_STUB);
    const corner = exit.dx !== 0 ? { x: out1.x, y: in1.y } : { x: in1.x, y: out1.y };
    return simplify([exit.point, out1, corner, in1, entry.point]);
  }

  const first = points[0];
  const last = points[points.length - 1];
  const exit = alignedSide(from, first) ?? sideToward(from, first);
  const entry = alignedSide(to, last) ?? sideToward(to, last);
  const out1 = away(exit, ORTHOGONAL_STUB);
  const in1 = away(entry, ORTHOGONAL_STUB);
  // Sai `ORTHOGONAL_STUB` para fora e só então vira em direção ao primeiro ponto.
  const out: Point[] = [exit.point, out1, exit.dx !== 0 ? { x: out1.x, y: first.y } : { x: first.x, y: out1.y }, first];
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1];
    const q = points[i];
    if (p.x !== q.x && p.y !== q.y) out.push({ x: q.x, y: p.y });
    out.push(q);
  }
  // A última quina fica a `ORTHOGONAL_STUB` do destino, e o último trecho chega reto no meio do lado.
  out.push(entry.dx !== 0 ? { x: in1.x, y: last.y } : { x: last.x, y: in1.y }, in1, entry.point);
  return simplify(out);
}

/** Atributo `d` de uma linha que passa pelos pontos. */
export function pathData(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${round(p.x)} ${round(p.y)}`).join(" ");
}

/** O ponto no meio do comprimento do trajeto. */
export function midpoint(points: Point[]): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const length = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    lengths.push(length);
    total += length;
  }
  let remaining = total / 2;
  for (let i = 1; i < points.length; i++) {
    const length = lengths[i - 1];
    if (remaining <= length && length > 0) {
      const t = remaining / length;
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * t,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * t
      };
    }
    remaining -= length;
  }
  return points[points.length - 1];
}

/** Direção de uma seta do teclado. */
export type Direction = "left" | "right" | "up" | "down";

/** Distância abaixo da qual dois centros contam como o mesmo ponto. */
const SAME_POINT = 0.5;

/**
 * O índice do item para onde a seta leva a partir de `fromIndex`, ou `-1`. Itens no mesmo ponto (arestas que se cruzam
 * no meio, a volta em cima da ida) andam um a um, na ordem da lista: direita e abaixo vão ao próximo, esquerda e acima
 * ao anterior. Na ponta deles vale o mais próximo na direção pedida, de centro a centro: só conta quem está à frente (no
 * semiplano da direção), e o desvio para o lado pesa o dobro da distância à frente.
 */
export function nearestInDirection(boxes: Box[], fromIndex: number, direction: Direction): number {
  const centers = boxes.map(center);
  const origin = centers[fromIndex];
  const isHere = (c: Point): boolean => Math.hypot(c.x - origin.x, c.y - origin.y) < SAME_POINT;
  const here = centers.flatMap((c, index) => (isHere(c) ? [index] : []));
  const sibling = here[here.indexOf(fromIndex) + (direction === "right" || direction === "down" ? 1 : -1)];
  if (sibling !== undefined) return sibling;
  let best = -1;
  let bestScore = Number.POSITIVE_INFINITY;
  centers.forEach((c, index) => {
    if (isHere(c)) return;
    const dx = c.x - origin.x;
    const dy = c.y - origin.y;
    const ahead = direction === "right" ? dx : direction === "left" ? -dx : direction === "down" ? dy : -dy;
    const aside = direction === "right" || direction === "left" ? Math.abs(dy) : Math.abs(dx);
    if (ahead <= 0) return;
    const score = ahead + aside * 2;
    if (score < bestScore) {
      bestScore = score;
      best = index;
    }
  });
  return best;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
