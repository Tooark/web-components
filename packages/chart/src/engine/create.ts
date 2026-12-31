// O engine sem o ECharts: quem chama passa o `init` (o pacote inteiro na entrada principal, o `echarts/core` montado
// pelo app na `core`). Nenhum import de valor do `echarts` aqui, ou a entrada `core` levaria o pacote inteiro.
import { type ArkThemeSelected, resolveColorScheme } from "@tooark/tokens";
import type { EChartsOption, EChartsType } from "echarts";
import type { ArkChartOptions, ArkChartPalette, ArkChartTheme, ArkEChartsLib, ArkTokenColorOptions } from "../types";
import { createTokenReader, hasTokens, tokensChartTheme } from "./tokens-theme";

export type ArkChartInstance = {
  /** Instância nativa do ECharts (para uso avançado: on/off, dispatchAction, etc.). */
  readonly chart: EChartsType;
  /** Aplica novas opções. `notMerge` substitui ao invés de mesclar. */
  setOption(option: EChartsOption, opts?: { notMerge?: boolean }): void;
  /** Troca o tema (re-inicializa o ECharts preservando a opção atual). */
  setTheme(theme: ArkChartTheme): void;
  /** Troca a paleta (re-inicializa o ECharts preservando a opção atual). */
  setPalette(palette: ArkChartPalette): void;
  /** Redimensiona o gráfico ao tamanho atual do container. */
  resize(): void;
  /** Tema efetivamente aplicado (após resolver "auto"). */
  resolvedTheme(): ArkThemeSelected;
  /** Paleta efetivamente aplicada: "tokens" só com o CSS dos tokens na página. */
  resolvedPalette(): ArkChartPalette;
  /** Libera a instância do ECharts. */
  destroy(): void;
};

/** Resolve "auto" para "light"/"dark" pelo color-scheme computado de `element`, ou pela preferência do sistema. */
export function resolveChartTheme(theme: ArkChartTheme | undefined, element?: Element | null): ArkThemeSelected {
  if (theme === "dark") return "dark";
  if (theme === "light") return "light";
  return resolveColorScheme(element);
}

/**
 * Cores dos tokens `--ark-color-*` prontas para a `option` do ECharts, em `rgba()` sRGB (a maioria dos tokens é
 * `oklch()`, que o ECharts não lê): a cor de uma série pelo intent dela (`success`, `danger`), a de um rótulo (`fg`).
 * Os nomes vão sem o prefixo e o resultado traz uma chave por nome; um nome que não é token volta como "". O lado vem
 * de `theme` (em "auto", o color-scheme de `element`, como o gráfico resolve). `null` fora do navegador ou sem o CSS dos
 * tokens na página, como a `palette="tokens"` cai no padrão.
 */
export function resolveTokenColors<T extends string>(
  tokens: readonly T[],
  options: ArkTokenColorOptions = {}
): Record<T, string> | null {
  if (typeof document === "undefined") return null;
  const element = options.element ?? document.body ?? document.documentElement;
  if (!hasTokens(element)) return null;

  const style = getComputedStyle(element);
  const { read, dispose } = createTokenReader(element, resolveChartTheme(options.theme, element));
  try {
    const colors = {} as Record<T, string>;
    for (const token of tokens) {
      // Sem o token, o `var()` da sonda seria inválido e a cor herdada do elemento passaria por cor do token.
      colors[token] = style.getPropertyValue(`--ark-color-${token}`).trim() ? read(token) : "";
    }
    return colors;
  } finally {
    dispose();
  }
}

type Tooltip = { transitionDuration?: number; axisPointer?: object };

// O ECharts desenha fora do alcance dos tokens de duração e não consulta a preferência de movimento reduzido: com ela,
// o que a `option` não diz sobre animação vai desligado, numa cópia rasa, porque o objeto é do app. A dica desliza por
// conta própria (o balão por uma transição de CSS, a linha do eixo por outro `animation`), e só ganha as chaves quando já
// existe, porque uma chave sozinha a criaria.
function withoutMotion(option: EChartsOption): EChartsOption {
  if (typeof window.matchMedia !== "function") return option;
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return option;
  const still = (tooltip: Tooltip): Tooltip => ({
    transitionDuration: 0,
    ...tooltip,
    axisPointer: { animation: false, ...tooltip.axisPointer }
  });
  // Com `baseOption` o ECharts ignora o que está ao lado dela.
  const base = option.baseOption ?? option;
  const quiet = { ...base, animation: base.animation ?? false };
  if (base.tooltip) quiet.tooltip = Array.isArray(base.tooltip) ? base.tooltip.map(still) : still(base.tooltip);
  return option.baseOption ? { ...option, baseOption: quiet } : quiet;
}

/**
 * O ECharts esvazia o container com `innerHTML = ""` ao criar e ao encerrar o gráfico, e sob Trusted Types o navegador
 * recusa até o texto vazio. Enquanto `run` roda, essa escrita passa pelo DOM.
 */
function emptying<T>(container: HTMLElement, run: () => T): T {
  Object.defineProperty(container, "innerHTML", { configurable: true, set: () => container.replaceChildren() });
  try {
    return run();
  } finally {
    Reflect.deleteProperty(container, "innerHTML");
  }
}

/** Cria o gráfico com o ECharts dado (`lib`); `createChart` das duas entradas chega aqui. */
export function createChartWith(
  lib: ArkEChartsLib,
  container: HTMLElement,
  options: ArkChartOptions
): ArkChartInstance {
  const renderer = options.renderer ?? "canvas";
  let currentOption = options.option;
  let resolved = resolveChartTheme(options.theme, container);
  let palette: ArkChartPalette = options.palette === "tokens" ? "tokens" : "default";
  let applied: ArkChartPalette = "default";

  // Com "tokens" o tema sai das cores da página no lado resolvido (a cada init, então a troca de tema relê); sem os
  // tokens, ou com "default", o tema dark embutido ou nenhum.
  const themeFor = (): string | object | undefined => {
    const tokens = palette === "tokens" ? tokensChartTheme(container, resolved) : null;
    applied = tokens ? "tokens" : "default";
    return tokens ?? (resolved === "dark" ? "dark" : undefined);
  };

  const init = (): EChartsType => {
    const instance = emptying(container, () => lib.init(container, themeFor(), { renderer }));
    instance.setOption(withoutMotion(currentOption));
    return instance;
  };
  const dispose = (): void => emptying(container, () => chart.dispose());

  let chart = init();

  // autoResize (padrão): acompanha o tamanho do container; o ark-chart desliga e usa o seu, controlado por atributo.
  const resizeObserver =
    options.autoResize !== false && typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          if (!chart.isDisposed()) chart.resize();
        })
      : null;
  resizeObserver?.observe(container);

  return {
    get chart() {
      return chart;
    },
    setOption: (option, opts) => {
      currentOption = option;
      // Uma mescla vai como veio: o que ela não diz já está decidido no gráfico.
      const notMerge = opts?.notMerge ?? false;
      chart.setOption(notMerge ? withoutMotion(option) : option, { notMerge });
    },
    setTheme: (theme) => {
      const next = resolveChartTheme(theme, container);
      if (next === resolved && !chart.isDisposed()) return;
      resolved = next;
      dispose();
      chart = init();
    },
    setPalette: (next) => {
      const value: ArkChartPalette = next === "tokens" ? "tokens" : "default";
      if (value === palette && !chart.isDisposed()) return;
      palette = value;
      dispose();
      chart = init();
    },
    resize: () => {
      if (!chart.isDisposed()) chart.resize();
    },
    resolvedTheme: () => resolved,
    resolvedPalette: () => applied,
    destroy: () => {
      resizeObserver?.disconnect();
      if (!chart.isDisposed()) dispose();
    }
  };
}
