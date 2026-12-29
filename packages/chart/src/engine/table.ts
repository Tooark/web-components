// Modelo da tabela de dados lida da `option` (não do modelo interno do ECharts, que a entrada `core` pode nem ter):
// categorias nas linhas e séries nas colunas para `bar` e `line` num eixo de categorias; nome, valor e percentual para
// uma `pie`. Qualquer outra forma devolve `null`, e o gráfico fica sem tabela (e sem ser escondido): a tabela é tudo o
// que o leitor de tela recebe, então na dúvida ela não existe, em vez de dizer um número que não está no desenho.
import type { ArkChartLabels } from "../types";

/** Uma linha: o cabeçalho (categoria ou nome da fatia) e os valores, `null` na célula vazia. */
export type ChartTableRow = { header: string; values: Array<number | null> };

/** A tabela pronta para desenhar; `percent` marca a última coluna como percentual (pizza). */
export type ChartTableModel = {
  caption: string | null;
  columns: string[];
  rows: ChartTableRow[];
  percent: boolean;
};

type Rec = Record<string, unknown>;

const isRec = (value: unknown): value is Rec => typeof value === "object" && value !== null && !Array.isArray(value);

/** O primeiro de um campo que o ECharts aceita como objeto ou lista (`xAxis`, `title`, `dataset`). */
function first(value: unknown): Rec | null {
  if (Array.isArray(value)) return isRec(value[0]) ? value[0] : null;
  return isRec(value) ? value : null;
}

function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (isRec(value) && "value" in value) return text(value.value);
  return "";
}

/** Um valor numérico do ECharts: número, texto numérico, `{ value }`; `null`, `"-"` e o resto viram célula vazia. */
function numeric(value: unknown, pick: number): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "" && value.trim() !== "-") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  // Par [categoria, valor] (ou [valor, categoria] no eixo vertical de categorias).
  if (Array.isArray(value)) return numeric(value[pick], pick);
  if (isRec(value) && "value" in value) return numeric(value.value, pick);
  return null;
}

/** Uma regra de `media` que troca os dados: o que está desenhado passa a depender da largura do gráfico. */
function changesData(rule: unknown): boolean {
  const option = isRec(rule) && isRec(rule.option) ? rule.option : {};
  const parts = [option.series, option.xAxis, option.yAxis].flat();
  return option.dataset !== undefined || parts.some((part) => isRec(part) && part.data !== undefined);
}

// A parte da `option` que o ECharts desenha: com `baseOption` ele ignora o que está ao lado dela. Com `timeline` (ou
// `options`) e com uma regra de `media` que troca os dados, o desenho muda sem a `option` mudar.
function drawnOption(option: unknown): Rec | null {
  if (!isRec(option)) return null;
  const base = isRec(option.baseOption) ? option.baseOption : option;
  if (option.timeline || option.options || base.timeline) return null;
  return Array.isArray(option.media) && option.media.some(changesData) ? null : base;
}

/** Linhas de um `dataset.source`: lista de listas (a primeira é o cabeçalho) ou lista de objetos. */
function datasetTable(option: Rec): { header: string[]; rows: unknown[][] } | null {
  const dataset = first(option.dataset);
  const source = dataset?.source;
  if (!Array.isArray(source) || source.length === 0) return null;
  if (Array.isArray(source[0])) {
    const [head, ...rest] = source as unknown[][];
    if (!rest.every(Array.isArray)) return null;
    return { header: head.map(text), rows: rest };
  }
  if (!source.every(isRec)) return null;
  const dims = Array.isArray(dataset?.dimensions)
    ? (dataset.dimensions as unknown[]).map((dim) => (isRec(dim) ? text(dim.name) : text(dim)))
    : Object.keys(source[0] as Rec);
  return { header: dims, rows: (source as Rec[]).map((row) => dims.map((dim) => row[dim])) };
}

function seriesList(option: Rec): Rec[] | null {
  const list = Array.isArray(option.series) ? option.series : isRec(option.series) ? [option.series] : [];
  return list.length > 0 && list.every(isRec) ? list : null;
}

// Uma série que muda o mapeamento do dataset (`encode`, outro dataset, layout por linha) fica fora: a tabela leria
// as colunas erradas.
const mapsDefault = (series: Rec): boolean =>
  series.encode === undefined &&
  (series.datasetIndex === undefined || series.datasetIndex === 0) &&
  (series.seriesLayoutBy === undefined || series.seriesLayoutBy === "column");

function pieModel(option: Rec, series: Rec, labels: ArkChartLabels, caption: string | null): ChartTableModel | null {
  let rows: ChartTableRow[];
  if (Array.isArray(series.data)) {
    rows = [];
    for (const item of series.data) {
      // Uma fatia sem nome não tem como ser lida.
      const name = isRec(item) ? text(item.name) : "";
      if (!name) return null;
      rows.push({ header: name, values: [numeric(item, 1)] });
    }
  } else {
    const table = mapsDefault(series) ? datasetTable(option) : null;
    if (!table) return null;
    rows = table.rows.map((row) => ({ header: text(row[0]), values: [numeric(row[1], 1)] }));
  }
  if (rows.length === 0) return null;
  // O percentual de cada fatia sobre a soma das positivas, como a pizza desenha.
  const total = rows.reduce((sum, row) => sum + Math.max(row.values[0] ?? 0, 0), 0);
  for (const row of rows) {
    const value = row.values[0];
    row.values.push(value === null || total <= 0 ? null : Math.max(value, 0) / total);
  }
  return {
    caption,
    columns: [text(series.name) || labels.category, labels.value, labels.percent],
    rows,
    percent: true
  };
}

/** O eixo de uma série, pelo `xAxisIndex` ou `xAxisId` dela (ou os do y); sem nenhum dos dois, o primeiro. */
function axisOf(option: Rec, dim: "xAxis" | "yAxis", series: Rec): unknown {
  const axes = [option[dim]].flat();
  const index = series[`${dim}Index`];
  const id = series[`${dim}Id`];
  return index == null && id != null ? axes.find((axis) => isRec(axis) && axis.id === id) : axes[Number(index ?? 0)];
}

/**
 * Os valores de uma série na ordem das categorias do eixo, onde o ECharts os desenha: pelo lugar na lista ou, quando o
 * primeiro item é um par, pela categoria dele (texto procura o nome, número é a posição). O par de fora do eixo não é
 * desenhado e fica de fora. `null` quando uma célula por categoria não basta: a mesma categoria com dois valores, ou
 * pares misturados com valores soltos.
 */
function cellsByCategory(data: unknown[], categories: unknown[], pick: number): Array<number | null> | null {
  const unwrap = (item: unknown): unknown => (isRec(item) ? item.value : item);
  if (!Array.isArray(unwrap(data.find((item) => item != null)))) {
    return categories.map((_, index) => numeric(data[index], pick));
  }
  // Um nome repetido no eixo vale pelo último, como no ECharts.
  const positions = new Map(
    categories.map((item, index) => [isRec(item) && item.value != null ? item.value : String(item), index])
  );
  const cells: Array<number | null> = categories.map(() => null);
  for (const item of data) {
    const pair = unwrap(item);
    if (pair == null) continue;
    if (!Array.isArray(pair)) return null;
    const category = pair[1 - pick];
    const index = typeof category === "number" ? Math.round(category) : positions.get(category);
    const value = numeric(pair[pick], pick);
    if (value === null || index === undefined || cells[index] === undefined) continue;
    if (cells[index] !== null) return null;
    cells[index] = value;
  }
  return cells;
}

function axisModel(option: Rec, series: Rec[], labels: ArkChartLabels, caption: string | null): ChartTableModel | null {
  // O eixo de categorias: o x (cujo tipo padrão é `category`) ou, nas barras deitadas, o y.
  const xAxis = first(option.xAxis);
  const yAxis = first(option.yAxis);
  const xIsCategory = xAxis !== null && (xAxis.type === undefined || xAxis.type === "category");
  const yIsCategory = yAxis !== null && yAxis.type === "category";
  const axis = xIsCategory ? xAxis : yIsCategory ? yAxis : null;
  if (!axis) return null;
  // No par [x, y] o valor é o segundo com o x de categorias, o primeiro com o y.
  const pick = xIsCategory ? 1 : 0;
  const names = series.map((item, index) => text(item.name) || labels.series.replace("{n}", String(index + 1)));
  const columns = [text(axis.name) || labels.category, ...names];

  if (Array.isArray(axis.data) && axis.data.length > 0 && series.every((item) => Array.isArray(item.data))) {
    const categories = axis.data as unknown[];
    const headers = categories.map(text);
    // A tabela tem uma coluna de categorias só: uma série noutro eixo entra quando ele tem os mesmos nomes, como em dois
    // painéis com os mesmos meses.
    const sharesNames = (item: Rec): boolean => {
      const own = axisOf(option, xIsCategory ? "xAxis" : "yAxis", item);
      if (own === axis) return true;
      return isRec(own) && Array.isArray(own.data) && own.data.map(text).join("\n") === headers.join("\n");
    };
    const columnsOfValues: Array<Array<number | null>> = [];
    for (const item of series) {
      const values = sharesNames(item) ? cellsByCategory(item.data as unknown[], categories, pick) : null;
      if (!values) return null;
      columnsOfValues.push(values);
    }
    const rows = headers.map((header, row) => ({ header, values: columnsOfValues.map((values) => values[row]) }));
    return { caption, columns, rows, percent: false };
  }

  // Sem `data` nas séries: o dataset, com a categoria na primeira coluna e cada série na seguinte.
  if (series.some((item) => item.data !== undefined) || !series.every(mapsDefault)) return null;
  const table = datasetTable(option);
  if (!table || table.header.length < series.length + 1) return null;
  const datasetNames = series.map((item, index) => text(item.name) || table.header[index + 1] || names[index]);
  return {
    caption,
    columns: [text(axis.name) || table.header[0] || labels.category, ...datasetNames],
    rows: table.rows.map((row) => ({
      header: text(row[0]),
      values: series.map((_, index) => numeric(row[index + 1], pick))
    })),
    percent: false
  };
}

/**
 * Lê a tabela da `option`: séries `bar`/`line` num eixo de categorias (`xAxis.data`, ou `yAxis` com
 * `type: "category"`) ou num `dataset` com o mapeamento padrão, e uma única série `pie` com fatias nomeadas. Com
 * `baseOption`, lê o que está nela. O título do gráfico vira o `caption`. `null` para qualquer outra forma.
 */
export function chartTableModel(source: unknown, labels: ArkChartLabels): ChartTableModel | null {
  const option = drawnOption(source);
  const series = option && seriesList(option);
  if (!option || !series) return null;
  const caption = text(first(option.title)?.text) || null;
  if (series.length === 1 && series[0].type === "pie") return pieModel(option, series[0], labels, caption);
  if (series.every((item) => item.type === "bar" || item.type === "line")) {
    return axisModel(option, series, labels, caption);
  }
  return null;
}
