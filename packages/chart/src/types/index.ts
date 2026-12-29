import type { ArkThemeSelected } from "@tooark/tokens";
import type * as echarts from "echarts";
import type { EChartsOption } from "echarts";

/** Tema do gráfico. "auto" segue o color-scheme do host, ou a preferência do sistema sem lado fixo. */
export type ArkChartTheme = "auto" | ArkThemeSelected;

/**
 * Cores do gráfico: "default" é a paleta do ECharts (e o tema dark embutido); "tokens" monta o tema a partir dos
 * tokens `--ark-color-*` da página, com fundo transparente.
 */
export type ArkChartPalette = "default" | "tokens";

/** Renderer usado pelo ECharts. */
export type ArkChartRenderer = "canvas" | "svg";

/** Tipos de gráfico de conveniência (atalhos sobre as series do ECharts). */
export type ArkChartType = "line" | "bar" | "pie" | "scatter" | "radar" | "gauge" | "candlestick" | "custom";

/**
 * O ECharts que o gráfico usa: o pacote inteiro (`import * as echarts from "echarts"`) ou o montado pelo app com
 * `echarts/core` e `echarts.use([...])`. Só o `init` é lido.
 */
export type ArkEChartsLib = Pick<typeof echarts, "init">;

/** Tabela de dados ao lado do gráfico: "sr-only" só para a tecnologia assistiva, "visible" na tela também. */
export type ArkChartTable = "sr-only" | "visible";

/** Idiomas com tabela própria; `custom` usa só o `locale-json`, por cima do inglês. */
export type ArkChartLang = "en" | "pt" | "es" | "custom";

/** Textos da tabela de dados. */
export type ArkChartLabels = {
  /** Cabeçalho da coluna das categorias, quando o eixo não tem `name`. */
  category: string;
  /** Nome de uma série sem `name`; `{n}` vira a posição dela (1, 2...). */
  series: string;
  /** Cabeçalho da coluna dos valores do gráfico de pizza. */
  value: string;
  /** Cabeçalho da coluna dos percentuais do gráfico de pizza. */
  percent: string;
  /** Nome da área que rola em volta da tabela visível, quando o gráfico não tem nome nem título. */
  table?: string;
};

export type ArkChartOptions = {
  /** Opções nativas do ECharts (fonte da verdade da renderização). */
  option: EChartsOption;
  /** Tema visual. Default: "auto". */
  theme?: ArkChartTheme;
  /**
   * Cores: "tokens" segue os tokens `--ark-color-*` (séries nos intents, texto, eixos, grade e tooltip) com fundo
   * transparente, e cai no padrão sem o CSS dos tokens na página. Default: "default".
   */
  palette?: ArkChartPalette;
  /** Renderer do ECharts. Default: "canvas". */
  renderer?: ArkChartRenderer;
  /** Redimensiona o gráfico junto com o container. Default: true. */
  autoResize?: boolean;
  /**
   * O ECharts a usar. Na entrada `@tooark/chart/core` é obrigatório (o montado pelo app); na principal, o padrão é o
   * pacote `echarts` inteiro.
   */
  echarts?: ArkEChartsLib;
};

/** Opções de `createChart` na entrada `@tooark/chart/core`: o `echarts` montado pelo app é obrigatório. */
export type ArkChartCoreOptions = ArkChartOptions & { echarts: ArkEChartsLib };

/** Opções de `resolveTokenColors`. */
export type ArkTokenColorOptions = {
  /** Lado das cores: "auto" segue o color-scheme de `element`. Padrão: "auto". */
  theme?: ArkChartTheme;
  /** Onde ler os tokens (um override de marca num trecho da página vale ali). Padrão: `document.body`. */
  element?: HTMLElement;
};

/** Re-export do tipo nativo do ECharts para conveniência dos consumidores. */
export type { EChartsOption };
