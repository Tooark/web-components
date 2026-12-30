import type { ArkChart, ArkChartInstance, ArkChartOptions, EChartsOption } from "@tooark/chart";
import { createChart, ArkChartElement as MainChartElement, resolveTokenColors } from "@tooark/chart";
import {
  ArkChartElement as CoreChartElement,
  createChart as createCoreChart,
  registerTooarkChart as registerCoreChart
} from "@tooark/chart/core";
import { setArkLocale } from "@tooark/tokens";
import { BarChart, SankeyChart } from "echarts/charts";
import { GridComponent } from "echarts/components";
import * as echartsCore from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Chart/ArkChart",
  parameters: {
    docs: {
      description: {
        component:
          "Gráfico baseado em ECharts exposto como Custom Element <ark-chart>. As opções do ECharts são passadas pela propriedade `option` (objeto). Atributos: theme, palette, renderer, height e auto-resize. O desenho é mudo para o leitor de tela: dê um nome a ele com `aria-label` e, quando a forma da `option` permite, os números com `table`. Funciona em projetos puros e nos frameworks via DOM nativo."
      }
    }
  },
  argTypes: withDocs("ark-chart", {
    type: { control: "select", options: ["bar", "line", "pie", "scatter"] },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    palette: { control: "radio", options: ["default", "tokens"] },
    renderer: { control: "radio", options: ["canvas", "svg"] },
    height: { control: "text" },
    autoResize: { control: "boolean" }
  }),
  args: {
    type: "bar",
    theme: "light",
    palette: "default",
    renderer: "canvas",
    height: "360px",
    autoResize: true
  }
};

export default meta;

type ChartType = "bar" | "line" | "pie" | "scatter";

type StoryArgs = {
  type: ChartType;
  theme: "auto" | "light" | "dark";
  palette: "default" | "tokens";
  renderer: "canvas" | "svg";
  height: string;
  autoResize: boolean;
};

const categories = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
const revenue = [820, 932, 901, 1290, 1330, 1520];
const cost = [620, 700, 680, 910, 980, 1100];

function buildOption(type: ChartType): EChartsOption {
  const base: EChartsOption = {
    tooltip: { trigger: type === "pie" ? "item" : "axis" },
    legend: { top: 0 },
    grid: { left: 48, right: 24, top: 40, bottom: 32 }
  };

  if (type === "pie") {
    return {
      ...base,
      grid: undefined,
      series: [
        {
          name: "Receita por mês",
          type: "pie",
          radius: ["40%", "70%"],
          itemStyle: { borderRadius: 8, borderWidth: 2 },
          data: categories.map((name, i) => ({ name, value: revenue[i] }))
        }
      ]
    };
  }

  if (type === "scatter") {
    return {
      ...base,
      xAxis: { type: "value", name: "Custo" },
      yAxis: { type: "value", name: "Receita" },
      series: [
        {
          name: "Custo x Receita",
          type: "scatter",
          symbolSize: 16,
          data: cost.map((c, i) => [c, revenue[i]])
        }
      ]
    };
  }

  return {
    ...base,
    xAxis: { type: "category", data: categories },
    yAxis: { type: "value" },
    series: [
      { name: "Receita", type, data: revenue, smooth: type === "line" },
      { name: "Custo", type, data: cost, smooth: type === "line" }
    ]
  };
}

// O layout centralizado da Storybook encolhe um bloco sem largura ao conteúdo, e o gráfico, que ocupa 100% do pai,
// ficaria com poucos pixels: toda story dá uma largura ao gráfico ou à caixa dele.
function sized<T extends HTMLElement>(el: T, width = 640): T {
  el.style.display = el.style.display || "block";
  el.style.width = `${width}px`;
  el.style.maxWidth = "100%";
  return el;
}

// Um canvas é mudo para o leitor de tela: todo gráfico leva um nome e, quando a forma da `option` permite, a tabela.
const chartNames: Record<ChartType, string> = {
  bar: "Receita e custo por mês",
  line: "Receita e custo por mês",
  pie: "Receita por mês",
  scatter: "Receita em função do custo"
};

function renderChart(args: StoryArgs): HTMLElement {
  const el = document.createElement("ark-chart") as ArkChart;
  el.setAttribute("aria-label", chartNames[args.type]);
  if (args.type !== "scatter") el.setAttribute("table", "sr-only");
  el.setAttribute("theme", args.theme);
  if (args.palette === "tokens") el.setAttribute("palette", "tokens");
  el.setAttribute("renderer", args.renderer);
  el.setAttribute("height", args.height);
  el.setAttribute("auto-resize", String(args.autoResize));

  el.style.display = "block";
  el.style.width = "640px";
  el.style.maxWidth = "100%";

  el.option = buildOption(args.type);

  el.addEventListener("ark-chart-click", (event) => {
    console.log("ark-chart-click", (event as CustomEvent).detail);
  });

  return el;
}

export const Playground = {
  render: renderChart
};

export const LineDark = {
  args: {
    type: "line",
    theme: "dark"
  },
  render: renderChart
};

export const Pie = {
  args: {
    type: "pie"
  },
  render: renderChart
};

export const ScatterSvg = {
  args: {
    type: "scatter",
    renderer: "svg"
  },
  render: renderChart
};

const trafficLinks = [
  { source: "Busca", target: "Loja", value: 1200 },
  { source: "Busca", target: "Blog", value: 400 },
  { source: "Redes", target: "Loja", value: 500 },
  { source: "Loja", target: "Compra", value: 900 }
];
const trafficOption: EChartsOption = {
  tooltip: {},
  series: [
    {
      type: "sankey",
      data: ["Busca", "Redes", "Loja", "Blog", "Compra"].map((name) => ({ name })),
      links: trafficLinks
    }
  ]
};

export const Sankey = {
  parameters: {
    docs: {
      description: {
        story:
          "Qualquer série do ECharts vale na `option`, não só as dos exemplos acima. O atributo `table` não lê este tipo, então os mesmos `links` vão também para um `ark-data-view` ao lado: é por ele que os valores chegam ao leitor de tela."
      }
    }
  },
  render: () => {
    const wrap = sized(document.createElement("div"));
    wrap.className = "grid gap-4";
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "240px");
    chart.setAttribute("palette", "tokens");
    chart.setAttribute("aria-label", "Origem do tráfego");
    chart.option = trafficOption;
    const table = document.createElement("ark-data-view");
    table.setAttribute("view", "table");
    table.setAttribute("no-view-selector", "");
    table.setAttribute("label", "Origem do tráfego, em tabela");
    table.columns = [
      { key: "source", label: "Origem", rowHeader: true },
      { key: "target", label: "Destino" },
      { key: "value", label: "Visitas" }
    ];
    table.rows = trafficLinks;
    wrap.append(chart, table);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    await waitFor(() => expect(sankeyLabels(chart)).toEqual(["Blog", "Busca", "Compra", "Loja", "Redes"]));
    await expect(chart).toHaveAttribute("role", "img");
    await expect(await within(canvasElement).findByRole("row", { name: /Busca Loja 1200/ })).toBeTruthy();
  }
};

// Os nomes dos nós que o ECharts desenhou no canvas.
function sankeyLabels(chart: ArkChart): string[] {
  const shapes = chart.chart?.getZr().storage.getDisplayList() ?? [];
  const names = shapes.map((shape) =>
    shape.type === "tspan" ? (shape as { style?: { text?: string } }).style?.text : ""
  );
  return names.filter((name): name is string => Boolean(name)).sort();
}

export const FollowsPageTheme = {
  args: {
    theme: "auto"
  },
  parameters: {
    docs: {
      description: {
        story:
          'Em `theme="auto"` o gráfico resolve o color-scheme da página e acompanha a troca em tempo de execução (`observeColorScheme` de @tooark/tokens observa html/body e a preferência do sistema). `resolvedTheme` expõe o lado aplicado.'
      }
    }
  },
  render: renderChart,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const root = document.documentElement;
    const before = root.style.colorScheme;
    try {
      root.style.colorScheme = "light";
      await waitFor(() => expect(chart.resolvedTheme).toBe("light"));
      root.style.colorScheme = "dark";
      await waitFor(() => expect(chart.resolvedTheme).toBe("dark"));
      // Tema fixo ignora a página.
      chart.setAttribute("theme", "light");
      await waitFor(() => expect(chart.resolvedTheme).toBe("light"));
      root.style.colorScheme = "light";
      chart.setAttribute("theme", "auto");
      await waitFor(() => expect(chart.resolvedTheme).toBe("light"));
    } finally {
      root.style.colorScheme = before;
    }
  }
};

// Clique no meio da barra de uma categoria (a `option` precisa de uma série só e sem animação): o ECharts acha a barra
// pelas coordenadas dos eventos no canvas.
function clickBar(chart: ArkChart, category: string, value: number): void {
  const [x, y] = chart.chart!.convertToPixel({ seriesIndex: 0 }, [category, value / 2]) as number[];
  const canvas = chart.querySelector("canvas")!;
  const { left, top } = canvas.getBoundingClientRect();
  const init = { bubbles: true, clientX: left + x, clientY: top + y };
  canvas.dispatchEvent(new PointerEvent("pointerdown", init));
  canvas.dispatchEvent(new MouseEvent("mousedown", init));
  canvas.dispatchEvent(new PointerEvent("pointerup", init));
  canvas.dispatchEvent(new MouseEvent("mouseup", init));
  canvas.dispatchEvent(new MouseEvent("click", init));
}

// A troca de tema da página refaz o ECharts em `theme="auto"`: o clique tem de continuar saindo, e a tabela, que não
// muda, tem de continuar a mesma, porque quem a lê ou rola perderia o lugar.
export const ClickAfterPageThemeChange = {
  tags: ["!autodocs"],
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "240px");
    chart.setAttribute("table", "visible");
    chart.setAttribute("aria-label", "Receita por mês");
    sized(chart);
    chart.option = {
      animation: false,
      xAxis: { type: "category", data: categories },
      yAxis: { type: "value" },
      series: [{ name: "Receita", type: "bar", data: revenue }]
    };
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const clicks: string[] = [];
    chart.addEventListener("ark-chart-click", (event) => clicks.push((event as CustomEvent).detail.name));
    const root = document.documentElement;
    const before = root.style.colorScheme;
    try {
      root.style.colorScheme = "light";
      await waitFor(() => expect(chart.resolvedTheme).toBe("light"));
      const table = chart.querySelector("table");
      clickBar(chart, "Fev", revenue[1]);
      await expect(clicks).toEqual(["Fev"]);

      root.style.colorScheme = "dark";
      await waitFor(() => expect(chart.resolvedTheme).toBe("dark"));
      clickBar(chart, "Abr", revenue[3]);
      await expect(clicks).toEqual(["Fev", "Abr"]);
      await expect(chart.querySelector("table") === table).toBe(true);
      await expect(table?.parentElement?.previousElementSibling).toBe(chart.querySelector('[part="canvas"]'));
      await expect(chart.querySelector('[part="canvas"]')).toHaveAttribute("aria-hidden", "true");

      // Sem `option` o gráfico que ficou na tela continua seguindo o tema da página.
      chart.option = null;
      root.style.colorScheme = "light";
      await waitFor(() => expect(chart.resolvedTheme).toBe("light"));
    } finally {
      root.style.colorScheme = before;
    }
  }
};

// Monta o engine (sem o elemento) quando o contêiner entra no DOM, porque o ECharts precisa do tamanho dele, e o
// destrói quando ele sai: assim a story mostra o gráfico também na Docs, onde o `play` não roda, e ele continua na
// tela depois do teste.
const engines = new WeakMap<HTMLElement, ArkChartInstance>();
function mountEngine(box: HTMLElement, options: ArkChartOptions): void {
  let tries = 0;
  const start = (): void => {
    if (!box.isConnected) {
      if (++tries < 600) requestAnimationFrame(start);
      return;
    }
    const instance = createChart(box, options);
    engines.set(box, instance);
    const watch = new MutationObserver(() => {
      if (box.isConnected) return;
      watch.disconnect();
      instance.destroy();
    });
    watch.observe(document.body, { childList: true, subtree: true });
  };
  start();
}

async function engineOf(box: HTMLElement): Promise<ArkChartInstance> {
  return waitFor(() => {
    const instance = engines.get(box);
    if (!instance) throw new Error("o engine ainda não montou");
    return instance;
  });
}

// `option` antes de entrar no DOM só fica guardada: o gráfico nasce ao conectar, já com a largura do contêiner. O
// gráfico da tela é esse caso (o `render` dá a `option` a um elemento ainda fora do DOM).
export const OptionBeforeConnect = {
  parameters: {
    docs: {
      description: {
        story:
          "A `option` atribuída antes de o elemento entrar no DOM fica guardada, e o gráfico nasce ao conectar, já com a largura do contêiner. É o caso de um framework que cria o elemento, passa as propriedades e só depois o insere."
      }
    }
  },
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("theme", "light");
    chart.setAttribute("height", "240px");
    sized(chart);
    chart.option = buildOption("bar");
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Fora do DOM, nada é criado.
    const detached = document.createElement("ark-chart") as ArkChart;
    detached.option = buildOption("bar");
    await expect(detached.querySelector('[part="canvas"]')).toBeNull();
    await expect(detached.resolvedTheme).toBeNull();

    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const canvas = await waitFor(() => {
      const found = chart.querySelector<HTMLElement>('[part="canvas"]');
      if (!found) throw new Error("o gráfico ainda não montou");
      return found;
    });
    await expect(canvas.getBoundingClientRect().width).toBeGreaterThan(0);
    await expect(chart.resolvedTheme).toBe("light");
  }
};

// Cor do token como o canvas a pinta, para comparar com o que o tema de tokens entregou ao ECharts.
function tokenRgba(token: string, side: "light" | "dark"): string {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color-scheme:${side};color:var(--ark-color-${token})`;
  document.body.appendChild(probe);
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = getComputedStyle(probe).color;
  context.fillRect(0, 0, 1, 1);
  probe.remove();
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 1000) / 1000})`;
}

export const TokensPalette = {
  parameters: {
    docs: {
      description: {
        story:
          '`palette="tokens"` monta o tema a partir dos tokens `--ark-color-*`: séries nos intents (primary, info, success, warning, danger, neutral), texto, eixos e legenda em `fg`/`fg-muted`, grade em `border`, tooltip em `surface-raised`, e fundo transparente, que mostra a superfície do card. O lado segue `theme` (o escuro abaixo está numa caixa escura de uma página clara). Sem o CSS dos tokens na página cai no padrão do ECharts; `resolvedPalette` diz qual valeu, e `option.color` do app continua vencendo.'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    sized(wrap);
    const make = (palette: "default" | "tokens", theme: "light" | "dark"): HTMLElement => {
      const box = document.createElement("div");
      box.className = "rounded-lg border p-3";
      box.style.borderColor = "var(--ark-color-border)";
      box.style.colorScheme = theme;
      box.style.background = "var(--ark-color-surface)";
      const title = document.createElement("p");
      title.className = "text-sm mb-2";
      title.style.color = "var(--ark-color-fg-muted)";
      title.textContent = `palette="${palette}" theme="${theme}"`;
      const chart = document.createElement("ark-chart") as ArkChart;
      chart.setAttribute("theme", theme);
      if (palette === "tokens") chart.setAttribute("palette", "tokens");
      chart.setAttribute("height", "240px");
      chart.dataset.case = `${palette}-${theme}`;
      chart.option = buildOption("bar");
      box.append(title, chart);
      return box;
    };
    wrap.append(make("default", "light"), make("tokens", "light"), make("tokens", "dark"));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const byCase = (name: string): ArkChart =>
      canvasElement.querySelector(`ark-chart[data-case="${name}"]`) as ArkChart;
    await waitFor(() => expect(byCase("tokens-light").resolvedPalette).toBe("tokens"));
    await expect(byCase("default-light").resolvedPalette).toBe("default");
    await expect(byCase("tokens-dark").resolvedPalette).toBe("tokens");

    // O engine direto, numa caixa só do teste (sai no fim, para não deixar um quadro vazio na tela).
    const box = document.createElement("div");
    box.style.cssText = "width: 320px; height: 200px;";
    canvasElement.appendChild(box);
    const instance = createChart(box, { option: buildOption("bar"), theme: "light", palette: "tokens" });
    try {
      const option = (): { color: string[]; backgroundColor: unknown } =>
        instance.chart.getOption() as unknown as { color: string[]; backgroundColor: unknown };
      await expect(instance.resolvedPalette()).toBe("tokens");
      // Séries nos intents, em rgba (o info é oklch nos tokens e chega convertido), e fundo transparente.
      await expect(option().color.slice(0, 6)).toEqual(
        ["primary", "info", "success", "warning", "danger", "neutral"].map((token) => tokenRgba(token, "light"))
      );
      await expect(option().color[1]).toMatch(/^rgba\(\d+, \d+, \d+, 1\)$/);
      await expect(option().backgroundColor).toBe("transparent");

      // O lado escuro vem do theme, mesmo numa página clara.
      instance.setTheme("dark");
      await expect(option().color[0]).toBe(tokenRgba("primary", "dark"));
      await expect(option().color[0]).not.toBe(tokenRgba("primary", "light"));

      // option.color do app vence o tema.
      instance.setOption({ ...buildOption("bar"), color: ["#123456"] }, { notMerge: true });
      await expect(option().color).toEqual(["#123456"]);

      // De volta ao padrão: paleta do ECharts e tema dark embutido.
      instance.setPalette("default");
      await expect(instance.resolvedPalette()).toBe("default");
    } finally {
      instance.destroy();
    }

    // Sem os tokens na página (aqui, anulados no contêiner) o tema de tokens não monta e vale o padrão.
    box.style.setProperty("--ark-color-primary", "initial");
    const bare = createChart(box, { option: buildOption("bar"), theme: "light", palette: "tokens" });
    try {
      await expect(bare.resolvedPalette()).toBe("default");
    } finally {
      bare.destroy();
      box.remove();
    }

    // O atributo troca em tempo de execução, e a sonda não fica no DOM.
    const chart = byCase("tokens-light");
    chart.removeAttribute("palette");
    await waitFor(() => expect(chart.resolvedPalette).toBe("default"));
    chart.setAttribute("palette", "tokens");
    await waitFor(() => expect(chart.resolvedPalette).toBe("tokens"));
    await expect(chart.querySelectorAll("span[aria-hidden]").length).toBe(0);
  }
};

// Contraste WCAG entre duas cores `rgb()`/`rgba()` opacas.
function contrast(a: string, b: string): number {
  const luminance = (color: string): number => {
    const [r, g, b] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((part) => {
      const v = Number(part) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// Gauge e radar em `palette="tokens"`: os textos e as linhas deles não seguem os eixos do tema, e no lado escuro
// ficavam nos cinzas do tema claro do ECharts, quase invisíveis sobre a superfície escura. Agora seguem os tokens, e as
// cores que o app dá na `option` continuam vencendo.
const gaugeAndRadarOption: EChartsOption = {
  radar: {
    center: ["74%", "55%"],
    radius: "60%",
    indicator: [
      { name: "Velocidade", max: 100 },
      { name: "Custo", max: 100 },
      { name: "Qualidade", max: 100 }
    ]
  },
  series: [
    {
      type: "gauge",
      center: ["26%", "55%"],
      radius: "80%",
      title: { offsetCenter: [0, "78%"] },
      detail: { offsetCenter: [0, "42%"], fontSize: 22 },
      data: [{ value: 72, name: "Cobertura" }]
    },
    { type: "radar", data: [{ value: [80, 40, 65], name: "Sprint" }] }
  ]
};

export const TokensPaletteGaugeAndRadar = {
  parameters: {
    docs: {
      description: {
        story:
          'Medidor e radar em `palette="tokens"` no lado escuro: rótulos, marcas e título em `fg-muted`, o valor em `fg`, trilha e linhas em `border`, faixas do radar em `surface-muted`. As cores que o app dá na `option` continuam vencendo. Montado pelo engine (`createChart`), sem o elemento.'
      }
    }
  },
  render: () => {
    const box = document.createElement("div");
    box.className = "rounded-lg border p-3";
    box.style.cssText =
      "width: 560px; max-width: 100%; height: 260px; color-scheme: dark; background: var(--ark-color-surface); border-color: var(--ark-color-border);";
    mountEngine(box, { option: gaugeAndRadarOption, theme: "dark", palette: "tokens" });
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = canvasElement.firstElementChild as HTMLElement;
    const option = gaugeAndRadarOption;
    const instance = await engineOf(box);
    try {
      type Line = { lineStyle: { color: unknown } };
      const read = () => {
        const merged = instance.chart.getOption() as unknown as {
          series: ({ axisLabel: { color: string }; title: { color: string }; detail: { color: string } } & Record<
            "axisLine" | "axisTick" | "splitLine",
            Line
          >)[];
          radar: ({ axisName: { color: string }; splitArea: { areaStyle: { color: unknown } } } & Record<
            "axisLine" | "splitLine",
            Line
          >)[];
        };
        return { gauge: merged.series[0], radar: merged.radar[0] };
      };
      const fg = tokenRgba("fg", "dark");
      const muted = tokenRgba("fg-muted", "dark");
      const border = tokenRgba("border", "dark");
      const surface = tokenRgba("surface", "dark");
      const { gauge, radar } = read();
      // Antes: rótulos e título em #54555a (2,4:1 sobre a superfície), o valor em #3c3c41 (1,6:1), trilha e faixas
      // claras do tema claro.
      await expect(gauge.axisLabel.color).toBe(muted);
      await expect(gauge.title.color).toBe(muted);
      await expect(gauge.detail.color).toBe(fg);
      await expect(gauge.axisTick.lineStyle.color).toBe(muted);
      await expect(gauge.splitLine.lineStyle.color).toBe(muted);
      await expect(gauge.axisLine.lineStyle.color).toEqual([[1, border]]);
      await expect(radar.axisName.color).toBe(muted);
      await expect(radar.axisLine.lineStyle.color).toBe(border);
      await expect(radar.splitLine.lineStyle.color).toBe(border);
      await expect(radar.splitArea.areaStyle.color).toEqual([tokenRgba("surface-muted", "dark"), "transparent"]);
      // Texto legível sobre a superfície escura.
      await expect(contrast(muted, surface)).toBeGreaterThanOrEqual(4.5);

      // As cores da `option` vencem o tema: as faixas do medidor e o nome dos eixos do radar.
      const bands: [number, string][] = [
        [0.5, "#16a34a"],
        [1, "#dc2626"]
      ];
      instance.setOption(
        {
          ...option,
          radar: { ...(option.radar as object), axisName: { color: "#123456" } },
          series: [
            {
              type: "gauge",
              center: ["26%", "55%"],
              axisLine: { lineStyle: { color: bands } },
              data: [{ value: 72, name: "Cobertura" }]
            },
            { type: "radar", data: [{ value: [80, 40, 65], name: "Sprint" }] }
          ]
        },
        { notMerge: true }
      );
      await expect(read().gauge.axisLine.lineStyle.color).toEqual(bands);
      await expect(read().radar.axisName.color).toBe("#123456");
      await expect(read().gauge.axisLabel.color).toBe(muted);
    } finally {
      // De volta ao exemplo só com os tokens, que é o que fica na tela.
      instance.setOption(option, { notMerge: true });
    }
  }
};

// resolveTokenColors: as cores dos tokens prontas para a `option` (a série "Aprovado" no intent success), no lado pedido
// ou no da página, lidas onde o app manda (um override de marca vale ali), sem deixar sonda na página; `null` onde o
// CSS dos tokens não chega, e "" para um nome que não é token.
export const ResolveTokenColors = {
  parameters: {
    docs: {
      description: {
        story:
          '`resolveTokenColors(tokens, { theme, element })` devolve as cores dos tokens em `rgba()` para a `option` do ECharts (a série "Aprovado" no intent `success`, um rótulo em `fg`). As amostras abaixo são o que a função devolveu para cada lado.'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-3";
    const tokens = ["primary", "info", "success", "warning", "danger", "neutral", "fg", "surface-muted"] as const;
    for (const side of ["light", "dark"] as const) {
      const colors = resolveTokenColors(tokens, { theme: side });
      const row = document.createElement("div");
      row.className = "rounded-lg border p-3";
      row.style.cssText = `color-scheme: ${side}; background: var(--ark-color-surface); border-color: var(--ark-color-border); color: var(--ark-color-fg);`;
      const title = document.createElement("p");
      title.className = "text-sm mb-2";
      title.textContent = colors ? `theme: "${side}"` : `theme: "${side}" (sem o CSS dos tokens na página: null)`;
      const list = document.createElement("div");
      list.className = "flex flex-wrap gap-3";
      for (const token of colors ? tokens : []) {
        const item = document.createElement("div");
        item.className = "flex items-center gap-2 text-xs";
        const swatch = document.createElement("div");
        swatch.style.cssText = `width: 20px; height: 20px; border-radius: 4px; border: 1px solid var(--ark-color-border); background: ${colors![token]};`;
        const label = document.createElement("code");
        label.textContent = `${token}: ${colors![token]}`;
        item.append(swatch, label);
        list.appendChild(item);
      }
      row.append(title, list);
      wrap.appendChild(row);
    }
    const branded = document.createElement("div");
    branded.dataset.case = "branded";
    branded.style.setProperty("--ark-color-success", "rgb(1, 2, 3)");
    const bare = document.createElement("div");
    bare.dataset.case = "bare";
    // Um custom property `initial` fica vazio, como numa página sem o CSS dos tokens.
    bare.style.setProperty("--ark-color-primary", "initial");
    wrap.append(branded, bare);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const spans = document.querySelectorAll("span").length;
    const tokens = ["success", "danger", "fg", "surface-muted"] as const;
    for (const side of ["light", "dark"] as const) {
      const colors = resolveTokenColors(tokens, { theme: side });
      await expect(colors).not.toBeNull();
      for (const token of tokens) await expect(colors![token]).toBe(tokenRgba(token, side));
    }
    await expect(document.querySelectorAll("span").length).toBe(spans);

    // Sem `theme`, o lado da página (a Storybook segue o sistema, então compara com o lado que a página resolve).
    const pageSide = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    await expect(resolveTokenColors(["success"])?.success).toBe(tokenRgba("success", pageSide));

    const branded = canvasElement.querySelector<HTMLElement>('[data-case="branded"]')!;
    await expect(resolveTokenColors(["success"], { theme: "light", element: branded })?.success).toBe(
      "rgba(1, 2, 3, 1)"
    );
    await expect(resolveTokenColors(["nao-existe", "fg"], { theme: "light" })).toEqual({
      "nao-existe": "",
      fg: tokenRgba("fg", "light")
    });

    const bare = canvasElement.querySelector<HTMLElement>('[data-case="bare"]')!;
    await expect(resolveTokenColors(["success"], { element: bare })).toBeNull();
    await expect(bare.childElementCount).toBe(0);
  }
};

// `chart` entrega a instância do ECharts, para exportar (PNG no canvas, SVG no svg) e para o resto da API; `null` antes
// de renderizar e fora do DOM, e a instância nova depois de uma troca que recria o gráfico.
export const ChartInstance = {
  parameters: {
    docs: {
      description: {
        story:
          "A propriedade `chart` entrega a instância do ECharts: aqui o botão exporta a imagem com `chart.getDataURL()` (PNG no `canvas`, SVG no `svg`). É `null` antes de renderizar e fora do DOM, e passa a ser a instância nova depois de uma troca que recria o gráfico (`renderer`, `theme`, `palette`)."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-3";
    sized(wrap);
    const el = document.createElement("ark-chart") as ArkChart;
    el.setAttribute("height", "200px");
    el.setAttribute("theme", "light");
    el.option = buildOption("bar");
    const button = document.createElement("ark-button");
    button.setAttribute("variant", "outline");
    button.setAttribute("size", "sm");
    button.textContent = "Exportar imagem";
    button.style.justifySelf = "start";
    const image = document.createElement("img");
    image.alt = "Imagem exportada do gráfico";
    image.hidden = true;
    image.style.cssText = "max-width: 320px; border: 1px solid var(--ark-color-border); border-radius: 8px;";
    button.addEventListener("click", () => {
      const instance = el.chart;
      if (!instance) return;
      image.src = instance.getDataURL();
      image.hidden = false;
    });
    wrap.append(el, button, image);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Fora do DOM não há instância, com ou sem `option`.
    const detached = document.createElement("ark-chart") as ArkChart;
    await expect(detached.chart).toBeNull();
    detached.option = buildOption("bar");
    await expect(detached.chart).toBeNull();

    const el = canvasElement.querySelector("ark-chart") as ArkChart;
    const first = await waitFor(() => {
      if (!el.chart) throw new Error("o gráfico ainda não montou");
      return el.chart;
    });
    await expect(Boolean(first.isDisposed())).toBe(false);
    await expect(first.getDom()).toBe(el.querySelector('[data-ark="chart"]'));
    await expect(first.getDataURL({ type: "png" })).toMatch(/^data:image\/png;base64,/);

    const image = canvasElement.querySelector("img") as HTMLImageElement;
    await userEvent.click(within(canvasElement).getByText("Exportar imagem"));
    await expect(image.hidden).toBe(false);
    await expect(image.src).toMatch(/^data:image\/png;base64,/);

    el.setAttribute("renderer", "svg");
    await expect(first.isDisposed()).toBe(true);
    await expect(el.chart!.renderToSVGString()).toMatch(/^<svg/);

    el.setAttribute("theme", "dark");
    await expect(Boolean(el.chart!.isDisposed())).toBe(false);
    await expect(el.chart!.getDom()).toBe(el.querySelector('[data-ark="chart"]'));

    // Ao sair do DOM a instância é liberada; ao voltar, nasce outra.
    const parent = el.parentElement!;
    const next = el.nextSibling;
    el.remove();
    await expect(el.chart).toBeNull();
    el.setAttribute("renderer", "canvas");
    el.setAttribute("theme", "light");
    parent.insertBefore(el, next);
    await waitFor(() => expect(el.chart).not.toBeNull());
  }
};

// Engine sem o elemento: autoResize (padrão) acompanha o tamanho do container.
export const EngineAutoResize = {
  parameters: {
    docs: {
      description: {
        story:
          "O engine (`createChart(container, options)`) sem o elemento: com `autoResize` (padrão) o gráfico acompanha o tamanho do contêiner. O teste alarga a caixa de 320 para 480 px."
      }
    }
  },
  render: () => {
    const box = document.createElement("div");
    box.style.width = "320px";
    box.style.height = "200px";
    mountEngine(box, { option: buildOption("line") });
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = canvasElement.firstElementChild as HTMLElement;
    const instance = await engineOf(box);
    await expect(instance.chart.getWidth()).toBe(320);
    box.style.width = "480px";
    await waitFor(() => expect(instance.chart.getWidth()).toBe(480));
  }
};

// O desenho tem a largura em px. Dentro de um item de flex ou de grade, que não encolhe abaixo do conteúdo, ele segurava
// a coluna aberta: o gráfico crescia com a página e não voltava mais, e a página rolava de lado. A tabela visível fazia
// o mesmo sem precisar crescer antes.
export const ShrinksWithColumn = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = sized(document.createElement("div"), 360);
    wrap.className = "grid gap-4";
    // Só a caixa de fora tem largura: a grade de cada caso não passa do que a story manda.
    wrap.style.gridTemplateColumns = "minmax(0, 1fr)";
    const make = (table: boolean): ArkChart => {
      const chart = document.createElement("ark-chart") as ArkChart;
      chart.setAttribute("height", "120px");
      chart.setAttribute("aria-label", "Receita e custo por mês");
      if (table) chart.setAttribute("table", "visible");
      chart.option = buildOption("bar");
      return chart;
    };
    const box = (id: string, css: string, ...children: HTMLElement[]): void => {
      const el = document.createElement("div");
      el.dataset.case = id;
      el.style.cssText = css;
      el.append(...children);
      wrap.append(el);
    };
    const content = document.createElement("div");
    content.style.flex = "1";
    content.append(make(false));
    const menu = document.createElement("div");
    menu.style.cssText = "width: 56px; flex: none; background: var(--ark-color-surface-muted);";
    box("grid", "display: grid;", make(false));
    box("columns", "display: grid; grid-template-columns: 1fr 1fr;", make(false), make(false));
    box("menu", "display: flex;", menu, content);
    box("table", "display: grid;", make(true));
    // Um item de flex sem `flex` nem largura fica com os 100px que o ECharts dá a um contêiner sem largura.
    box("bare", "display: flex;", make(false));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const boxes = Array.from(wrap.children) as HTMLElement[];
    const drawn = (): Record<string, number | undefined> =>
      Object.fromEntries(
        boxes.map((box) => [box.dataset.case, (box.querySelector("ark-chart") as ArkChart).chart?.getWidth()])
      );
    const narrow = { grid: 360, columns: 180, menu: 304, table: 360, bare: 100 };
    await waitFor(() => expect(drawn()).toEqual(narrow));
    wrap.style.width = "600px";
    await waitFor(() => expect(drawn()).toEqual({ grid: 600, columns: 300, menu: 544, table: 600, bare: 100 }));
    wrap.style.width = "360px";
    await waitFor(() => expect(drawn()).toEqual(narrow));
    for (const box of boxes) await expect(box.scrollWidth, box.dataset.case).toBeLessThanOrEqual(box.clientWidth);
  }
};

// Uma `option` com `media`: a consulta olha a largura do gráfico, e a última regra, sem `query`, devolve o que a estreita
// mudou.
const responsiveOption: EChartsOption = {
  ...buildOption("bar"),
  title: { text: "Receita e custo por mês" },
  tooltip: { trigger: "axis", confine: true },
  legend: {},
  media: [
    {
      query: { maxWidth: 480 },
      option: {
        title: { textStyle: { fontSize: 14, lineHeight: 18, width: 260, overflow: "break" } },
        legend: { orient: "vertical", left: 0, top: "auto", bottom: 0, itemGap: 6 },
        grid: { bottom: 72 }
      }
    },
    {
      option: {
        title: { textStyle: { fontSize: 18, lineHeight: 24, width: null, overflow: "none" } },
        legend: { orient: "horizontal", left: "center", top: "auto", bottom: 0, itemGap: 10 },
        grid: { bottom: 60 }
      }
    }
  ]
} as EChartsOption;

export const ResponsiveMedia = {
  parameters: {
    docs: {
      description: {
        story:
          "Um gráfico que muda com a largura usa o `media` do ECharts: com até 480 px a legenda vai para baixo, em coluna. A consulta olha a largura do gráfico, e não a da janela, e a última regra, sem `query`, é a que devolve o desenho largo quando ele volta a crescer. A tabela de dados continua, porque nenhuma regra troca os dados."
      }
    }
  },
  render: () => {
    const wrap = sized(document.createElement("div"));
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "360px");
    chart.setAttribute("aria-label", "Receita e custo por mês");
    chart.setAttribute("table", "sr-only");
    chart.option = responsiveOption;
    wrap.append(chart);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const chart = wrap.querySelector("ark-chart") as ArkChart;
    const layout = (): unknown[] => {
      const option = chart.chart?.getOption() as { legend: { orient: string }[]; grid: { bottom: number }[] };
      return [chart.chart?.getWidth(), option.legend[0].orient, option.grid[0].bottom];
    };
    await waitFor(() => expect(layout()).toEqual([640, "horizontal", 60]));
    wrap.style.width = "360px";
    await waitFor(() => expect(layout()).toEqual([360, "vertical", 72]));
    await expect(tableOf(chart)[1]).toEqual(["Jan", "820", "620"]);
    wrap.style.width = "640px";
    await waitFor(() => expect(layout()).toEqual([640, "horizontal", 60]));
  }
};

const regions = [
  { name: "Norte", data: [12, 18, 15] },
  { name: "Sul", data: [9, 11, 16] },
  { name: "Leste", data: [5, 8, 7] }
];

export const SeriesWithoutColor = {
  parameters: {
    docs: {
      description: {
        story:
          "Séries que se distinguem sem a cor. Com `aria.decal`, o ECharts desenha um padrão por cima de cada barra ou fatia. Nas linhas ele só chega à legenda, então cada uma leva o próprio traço e símbolo, e o nome no fim."
      }
    }
  },
  render: () => {
    const wrap = sized(document.createElement("div"));
    wrap.className = "grid gap-4";
    const axes: EChartsOption = { xAxis: { type: "category", data: ["T1", "T2", "T3"] }, yAxis: { type: "value" } };
    const options: Record<string, EChartsOption> = {
      "Pedidos por região, em barras": {
        ...axes,
        legend: {},
        aria: { enabled: true, label: { enabled: false }, decal: { show: true } },
        series: regions.map((region) => ({ type: "bar", ...region }))
      },
      "Pedidos por região, em linhas": {
        ...axes,
        grid: { right: 72 },
        series: regions.map((region, index) => ({
          type: "line",
          ...region,
          lineStyle: { type: (["solid", "dashed", "dotted"] as const)[index % 3] },
          symbol: ["circle", "rect", "triangle"][index % 3],
          symbolSize: 8,
          endLabel: { show: true, formatter: "{a}" }
        }))
      }
    };
    for (const [name, option] of Object.entries(options)) {
      const chart = document.createElement("ark-chart") as ArkChart;
      chart.setAttribute("aria-label", name);
      chart.setAttribute("palette", "tokens");
      chart.setAttribute("renderer", "svg");
      chart.setAttribute("height", "260px");
      chart.setAttribute("table", "sr-only");
      chart.option = option;
      wrap.append(chart);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [bars, lines] = Array.from(canvasElement.querySelectorAll<ArkChart>("ark-chart"));
    await waitFor(() => expect(bars.querySelectorAll("svg pattern").length).toBeGreaterThanOrEqual(regions.length));
    await expect(bars.querySelector('[data-ark="chart-description"]')).toBeNull();
    await waitFor(() => {
      const strokes = Array.from(lines.querySelectorAll('svg path[fill="none"]'))
        .filter((path) => path.getAttribute("stroke-width") === "2")
        .map((path) => path.getAttribute("stroke-dasharray") ?? "");
      expect(new Set(strokes).size).toBe(regions.length);
    });
    const names = Array.from(lines.querySelectorAll("svg text"), (text) => text.textContent);
    await expect(regions.filter(({ name }) => !names.includes(name))).toEqual([]);
  }
};

// A preferência de movimento reduzido do sistema, trocada só dentro do teste; `change()` avisa quem a escuta.
function stubReducedMotion(): { change: (matches: boolean) => void; listeners: () => number; restore: () => void } {
  const original = window.matchMedia;
  const listeners = new Set<() => void>();
  let matches = true;
  window.matchMedia = (query: string): MediaQueryList => {
    const list = original.call(window, query);
    if (!query.includes("prefers-reduced-motion")) return list;
    return Object.defineProperties(Object.create(list) as MediaQueryList, {
      matches: { get: () => matches },
      addEventListener: { value: (_: string, listener: () => void) => listeners.add(listener) },
      removeEventListener: { value: (_: string, listener: () => void) => listeners.delete(listener) }
    });
  };
  return {
    change: (next) => {
      matches = next;
      for (const listener of listeners) listener();
    },
    listeners: () => listeners.size,
    restore: () => {
      window.matchMedia = original;
    }
  };
}

// Com movimento reduzido no sistema, o gráfico aparece pronto, a troca de dados não anima e a dica salta de um ponto ao
// outro. O ECharts não consulta a preferência, então o que a `option` não diz sobre animação vai desligado; o que o app
// escreveu vale, e o objeto dele não muda.
export const ReducedMotion = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = sized(document.createElement("div"));
    wrap.className = "grid gap-2";
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const make = (option: EChartsOption): ArkChart => {
      const chart = document.createElement("ark-chart") as ArkChart;
      chart.setAttribute("height", "120px");
      chart.setAttribute("aria-label", "Receita e custo por mês");
      chart.option = option;
      wrap.append(chart);
      return chart;
    };
    type Tooltip = { transitionDuration: number; axisPointer: { animation: unknown } };
    const motion = (chart: { chart: ArkChart["chart"] }): unknown[] => {
      const { animation, tooltip } = chart.chart!.getOption() as { animation: unknown; tooltip?: Tooltip[] };
      return [animation, tooltip?.[0]?.transitionDuration, tooltip?.[0]?.axisPointer.animation];
    };
    const still = [false, 0, false];

    // Sem a preferência (o Chromium dos testes roda sem ela) o gráfico anima como sempre.
    const option = buildOption("bar");
    const written = JSON.stringify(option);
    const chart = make(option);
    const animated = motion(chart);
    await expect(animated[0]).not.toBe(false);
    await expect(animated[1]).toBeGreaterThan(0);

    const preference = stubReducedMotion();
    try {
      // Montado com a preferência ligada, também com `baseOption`, onde o que está ao lado dela é ignorado.
      const quiet = make(option);
      await expect(motion(quiet)).toEqual(still);
      await expect(motion(make({ baseOption: buildOption("line") }))).toEqual(still);
      // Sem `tooltip` na `option`, nenhum: a chave sozinha faria o balão aparecer.
      await expect(motion(make({ ...option, tooltip: undefined }))).toEqual([false, undefined, undefined]);
      // O objeto do app volta igual pelo getter, e o que ele escreveu vence.
      await expect(quiet.option === option).toBe(true);
      await expect(JSON.stringify(option)).toBe(written);
      const own = { animation: true, tooltip: { transitionDuration: 1, axisPointer: { animation: true } } };
      await expect(motion(make({ ...option, ...own }))).toEqual([true, 1, true]);
      // Os dados novos entram pelo mesmo caminho, e a troca de tema também.
      quiet.option = { ...option };
      await expect(motion(quiet)).toEqual(still);
      quiet.setAttribute("theme", "dark");
      await expect(motion(quiet)).toEqual(still);

      // A preferência que muda com a página aberta vale na hora, sem trocar a instância do ECharts.
      const instance = quiet.chart;
      preference.change(false);
      await expect(motion(quiet)).toEqual(animated);
      preference.change(true);
      await expect(motion(quiet)).toEqual(still);
      await expect(quiet.chart === instance).toBe(true);
      const listeners = preference.listeners();
      quiet.remove();
      await expect(preference.listeners()).toBe(listeners - 1);

      // O engine sem o elemento: ao criar e ao substituir a `option`; uma mescla vai como o app a escreveu.
      const box = document.createElement("div");
      box.style.height = "120px";
      wrap.append(box);
      const engine = createChart(box, { option });
      try {
        await expect(motion(engine)).toEqual(still);
        engine.setOption({ animation: true });
        await expect(motion(engine)).toEqual([true, 0, false]);
        engine.setOption({ ...option }, { notMerge: true });
        await expect(motion(engine)).toEqual(still);
      } finally {
        engine.destroy();
        box.remove();
      }
    } finally {
      preference.restore();
    }
  }
};

// Sem ResizeObserver (jsdom e outros ambientes de teste) o elemento monta e troca de tema como sempre, só sem
// acompanhar o tamanho; antes a primeira `option` lançava ReferenceError e o tema `auto` ficava sem observador.
export const WithoutResizeObserver = {
  parameters: {
    docs: {
      description: {
        story:
          "Num ambiente sem `ResizeObserver` (jsdom e outros ambientes de teste) o gráfico monta e troca de tema como sempre, só sem acompanhar o tamanho. O teste tira o `ResizeObserver` da página, monta o gráfico abaixo e troca o tema para o escuro."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    sized(wrap);
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "200px");
    chart.setAttribute("theme", "light");
    chart.option = buildOption("bar");
    wrap.appendChild(chart);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "200px");
    chart.setAttribute("theme", "light");
    const seen = { mounted: null as string | null, canvas: false, switched: null as string | null };
    // Nenhum `await` enquanto o ResizeObserver está fora da página: o runtime da Storybook também o usa (um
    // MutationObserver dela lançaria "ResizeObserver is not a constructor"), e as microtarefas só rodam depois deste
    // bloco. As leituras ficam em `seen` e são conferidas com ele de volta.
    const original = Object.getOwnPropertyDescriptor(window, "ResizeObserver");
    Object.defineProperty(window, "ResizeObserver", { value: undefined, configurable: true, writable: true });
    try {
      wrap.replaceChildren(chart);
      // Conectado e sem instância: a primeira `option` monta o gráfico aqui mesmo, e um erro sairia nesta linha.
      chart.option = buildOption("bar");
      seen.mounted = chart.resolvedTheme;
      seen.canvas = chart.querySelector('[data-ark="chart"] canvas') !== null;

      chart.setAttribute("auto-resize", "false");
      chart.setAttribute("auto-resize", "true");
      chart.setAttribute("theme", "dark");
      seen.switched = chart.resolvedTheme;
    } finally {
      if (original) Object.defineProperty(window, "ResizeObserver", original);
    }
    await expect(seen.mounted).toBe("light");
    await expect(seen.canvas).toBe(true);
    await expect(seen.switched).toBe("dark");
  }
};

// Hooks de E2E: o contêiner do gráfico leva `data-ark="chart"` e o `testid` como `data-testid`.
export const TestHooks = {
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "200px");
    sized(chart);
    chart.setAttribute("testid", "vendas");
    chart.option = buildOption("bar");
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const container = await waitFor(() => within(canvasElement).getByTestId("vendas"));
    await expect(container).toHaveAttribute("data-ark", "chart");
    await expect(container).toBe(chart.querySelector('[part="canvas"]'));

    chart.setAttribute("testid", "receita");
    await expect(container).toHaveAttribute("data-testid", "receita");
    chart.removeAttribute("testid");
    await expect(container.hasAttribute("data-testid")).toBe(false);
    await expect(container).toHaveAttribute("data-ark", "chart");
  }
};

// Nome acessível: com `aria-label` o host vira `role="img"` com esse nome (o canvas não tem semântica própria); sem ele
// nada muda, e um `role` do app fica como está.
export const AccessibleName = {
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "200px");
    sized(chart);
    chart.setAttribute("aria-label", "Vendas por dia da semana");
    chart.option = buildOption("bar");
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    await expect(canvas.getByRole("img", { name: "Vendas por dia da semana" })).toBe(chart);

    chart.setAttribute("aria-label", "Receita");
    await expect(canvas.getByRole("img", { name: "Receita" })).toBe(chart);
    chart.removeAttribute("aria-label");
    await expect(chart.hasAttribute("role")).toBe(false);

    // O `role` que o app deu fica, com ou sem nome.
    chart.setAttribute("role", "figure");
    chart.setAttribute("aria-label", "Receita");
    await expect(chart).toHaveAttribute("role", "figure");
    chart.removeAttribute("aria-label");
    await expect(chart).toHaveAttribute("role", "figure");
  }
};

// Com nome e `option.aria`, o host fica com o nome do app e a descrição que o ECharts gera (tipo, título, séries e
// valores, em inglês, o idioma padrão do ECharts); sem `option.aria` ou sem nome, nada muda, e um `aria-describedby`
// do app fica como está.
// Gráfico com título: a legenda desce uma linha e a grade começa mais abaixo, para o título não cair sobre ela.
function titledOption(type: ChartType, text: string, aria: boolean): EChartsOption {
  return {
    ...buildOption(type),
    title: { text, left: "center", top: 0, textStyle: { fontSize: 14 } },
    legend: { top: 24 },
    grid: { left: 48, right: 24, top: 60, bottom: 32 },
    aria: { enabled: aria }
  } as EChartsOption;
}

export const GeneratedDescription = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    sized(wrap);
    const make = (id: string, attrs: Record<string, string>, aria: boolean): ArkChart => {
      const chart = document.createElement("ark-chart") as ArkChart;
      chart.dataset.case = id;
      chart.setAttribute("height", "200px");
      for (const [name, value] of Object.entries(attrs)) chart.setAttribute(name, value);
      chart.option = titledOption("bar", "Vendas", aria);
      return chart;
    };
    const note = document.createElement("p");
    note.id = "nota-vendas";
    note.textContent = "Valores em milhares.";
    wrap.append(
      make("described", { "aria-label": "Vendas por dia" }, true),
      make("plain", { "aria-label": "Vendas por dia" }, false),
      make("own", { "aria-label": "Vendas por dia", "aria-describedby": "nota-vendas" }, true),
      make("unnamed", {}, true),
      note
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = (id: string) => canvasElement.querySelector(`ark-chart[data-case="${id}"]`) as ArkChart;

    const described = chart("described");
    await expect(described).toHaveAccessibleName("Vendas por dia");
    await waitFor(() => expect(described).toHaveAccessibleDescription(/This is a chart about "Vendas"/));
    // A referência é uma cópia oculta do texto que o ECharts grava no contêiner, e acompanha a troca de dados.
    const copy = described.querySelector('[data-ark="chart-description"]') as HTMLElement;
    await expect(described.getAttribute("aria-describedby")).toBe(copy.id);
    await expect(copy.hidden).toBe(true);
    const canvasLabel = () => described.querySelector('[part="canvas"]')!.getAttribute("aria-label")?.trim();
    await expect(copy.textContent).toBe(canvasLabel());
    described.option = titledOption("bar", "Pedidos", true);
    await waitFor(() => expect(described).toHaveAccessibleDescription(/This is a chart about "Pedidos"/));
    await expect(copy.textContent).toBe(canvasLabel());

    // Sem option.aria o ECharts não gera texto e o host não ganha descrição.
    await expect(chart("plain").hasAttribute("aria-describedby")).toBe(false);
    // O aria-describedby do app vence.
    await expect(chart("own")).toHaveAttribute("aria-describedby", "nota-vendas");
    await expect(chart("own")).toHaveAccessibleDescription("Valores em milhares.");
    // Sem nome o contêiner do ECharts já é a imagem descrita, e o host fica como estava.
    await expect(chart("unnamed").hasAttribute("role")).toBe(false);
    await expect(chart("unnamed").hasAttribute("aria-describedby")).toBe(false);

    // Tirar o nome tira a descrição posta pelo componente; recolocar devolve, também depois de um tema que recria.
    described.removeAttribute("aria-label");
    await expect(described.hasAttribute("aria-describedby")).toBe(false);
    await expect(described.querySelector('[data-ark="chart-description"]')).toBeNull();
    described.setAttribute("aria-label", "Vendas por dia");
    described.setAttribute("theme", "dark");
    await waitFor(() => expect(described).toHaveAccessibleDescription(/This is a chart about "Pedidos"/));

    // Um aria-describedby gravado pelo app depois passa a ser dele.
    described.setAttribute("aria-describedby", "nota-vendas");
    described.option = titledOption("line", "Receita", true);
    await expect(described).toHaveAttribute("aria-describedby", "nota-vendas");
  }
};

// Oito filiais: a tabela fica mais larga do que uma coluna estreita.
const branchesOption: EChartsOption = {
  xAxis: { type: "category", data: categories },
  yAxis: { type: "value" },
  series: Array.from({ length: 8 }, (_, branch) => ({
    name: `Filial ${branch + 1}`,
    type: "bar" as const,
    data: revenue.map((value) => value + branch * 25)
  }))
};

// Tabela de dados (opt-in): `table="visible"` desenha ao lado do gráfico uma tabela lida da `option`, com as categorias
// nas linhas e as séries nas colunas, os números no idioma do `lang` e o título do gráfico como `caption`. Com ela o
// host nomeado vira `role="figure"` (o ARIA torna apresentacionais os filhos de uma imagem) e o canvas sai da árvore de acessibilidade.
export const DataTable = {
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "240px");
    chart.setAttribute("table", "visible");
    chart.setAttribute("lang", "pt-BR");
    chart.setAttribute("aria-label", "Receita e custo por mês");
    sized(chart);
    chart.option = titledOption("bar", "Primeiro semestre", false);
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const table = await waitFor(() => canvas.getByRole("table", { name: "Primeiro semestre" }));
    await expect(canvas.getByRole("figure", { name: "Receita e custo por mês" })).toBe(chart);
    await expect(chart.querySelector('[part="canvas"]')).toHaveAttribute("aria-hidden", "true");
    await expect(Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent)).toEqual([
      "Categoria",
      "Receita",
      "Custo"
    ]);
    const april = Array.from(table.querySelectorAll("tbody tr"))[3];
    await expect(april.querySelector("th")).toHaveAttribute("scope", "row");
    await expect(Array.from(april.children).map((cell) => cell.textContent)).toEqual(["Abr", "1.290", "910"]);
    // A tabela fica numa caixa própria logo depois do canvas, dentro do host.
    await expect(table.parentElement?.previousElementSibling).toBe(chart.querySelector('[part="canvas"]'));
  }
};

// Tabela visível mais larga que o gráfico: a caixa que rola entra na ordem do Tab e vira uma região com nome, porque o
// WebKit não dá foco a uma área rolável por conta própria. Quando a tabela cabe, a caixa volta a ser uma caixa.
export const DataTableScrollRegion = {
  render: () => {
    const wrap = sized(document.createElement("div"), 360);
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "200px");
    chart.setAttribute("table", "visible");
    chart.setAttribute("lang", "pt-BR");
    chart.setAttribute("aria-label", "Receita por filial");
    chart.option = branchesOption;
    wrap.append(chart);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const chart = wrap.querySelector("ark-chart") as ArkChart;
    const box = await waitFor(() => canvas.getByRole("region", { name: "Receita por filial" }));
    await expect(box).toBe(chart.querySelector("table")?.parentElement);
    await expect(box).toHaveAttribute("tabindex", "0");
    box.focus();
    await expect(document.activeElement).toBe(box);

    // O nome acompanha o do gráfico; sem ele, o título e, por fim, um texto no idioma da tabela.
    const name = (): string | null => box.getAttribute("aria-label");
    chart.setAttribute("aria-label", "Filiais");
    await expect(name()).toBe("Filiais");
    chart.setAttribute("aria-labelledby", "titulo-das-filiais");
    await expect(box).toHaveAttribute("aria-labelledby", "titulo-das-filiais");
    await expect(name()).toBeNull();
    chart.removeAttribute("aria-labelledby");
    chart.removeAttribute("aria-label");
    await expect(name()).toBe("Tabela de dados");
    chart.setAttribute("lang", "es");
    await expect(name()).toBe("Tabla de datos");
    chart.setAttribute("locale-json", '{"table":"Números"}');
    await expect(name()).toBe("Números");
    chart.setAttribute("lang", "en");
    chart.removeAttribute("locale-json");
    await expect(name()).toBe("Data table");
    chart.option = { ...branchesOption, title: { text: "Primeiro semestre" } };
    await expect(name()).toBe("Primeiro semestre");

    // Cabe: nada de parada de Tab nem de região. A largura também muda sem o app tocar no gráfico.
    const plain = (): boolean => ["tabindex", "role", "aria-label"].every((attr) => !box.hasAttribute(attr));
    chart.option = buildOption("bar");
    await expect(plain()).toBe(true);
    wrap.style.width = "120px";
    await waitFor(() => expect(box).toHaveAttribute("role", "region"));
    wrap.style.width = "360px";
    await waitFor(() => expect(plain()).toBe(true));

    // Fora da tela a caixa tem 1px e não é parada de Tab.
    chart.option = branchesOption;
    await expect(box).toHaveAttribute("tabindex", "0");
    chart.setAttribute("table", "sr-only");
    await expect(plain()).toBe(true);

    chart.setAttribute("table", "visible");
    chart.setAttribute("aria-label", "Receita por filial");
    await waitFor(() => expect(canvas.getByRole("region", { name: "Receita por filial" })).toBe(box));
  }
};

// `table="sr-only"`: a mesma tabela, fora da tela e dentro da árvore de acessibilidade. Tirar o atributo volta ao
// gráfico de sempre: `role="img"`, canvas visível para a tecnologia assistiva e a descrição gerada pelo ECharts.
export const DataTableScreenReaderOnly = {
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "200px");
    chart.setAttribute("table", "sr-only");
    chart.setAttribute("aria-label", "Vendas por mês");
    sized(chart);
    chart.option = titledOption("line", "Vendas", true);
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const container = chart.querySelector('[part="canvas"]') as HTMLElement;
    const table = await waitFor(() => canvas.getByRole("table", { name: "Vendas" }));
    // Fora da tela pela caixa própria, que encolhe de fato (a largura de uma tabela é só um mínimo).
    const box = table.parentElement as HTMLElement;
    await expect(getComputedStyle(box).position).toBe("absolute");
    await expect(box.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await expect(box.previousElementSibling).toBe(container);
    await expect(chart).toHaveAttribute("role", "figure");
    await expect(container).toHaveAttribute("aria-hidden", "true");
    // Com a tabela não há descrição: a figura e a tabela já dizem os valores.
    await waitFor(() => expect(container.getAttribute("aria-label")).toBeTruthy());
    await expect(chart.hasAttribute("aria-describedby")).toBe(false);
    await expect(chart.table).toBe("sr-only");

    chart.table = null;
    await expect(chart.hasAttribute("table")).toBe(false);
    await expect(chart.querySelector("table")).toBeNull();
    await expect(chart).toHaveAttribute("role", "img");
    await expect(container.hasAttribute("aria-hidden")).toBe(false);
    await waitFor(() => expect(chart).toHaveAccessibleDescription(/This is a chart about "Vendas"/));

    // E de volta, pela propriedade, com o mesmo texto que um wrapper gravaria no atributo.
    chart.table = "visible";
    await expect(chart).toHaveAttribute("table", "visible");
    await expect(chart).toHaveAttribute("role", "figure");
    await expect(chart.hasAttribute("aria-describedby")).toBe(false);
    await expect(getComputedStyle(chart.querySelector("table")?.parentElement as HTMLElement).position).not.toBe(
      "absolute"
    );

    // O `role` do app fica como está; sem nome o host não ganha papel nenhum.
    chart.setAttribute("role", "region");
    chart.removeAttribute("aria-label");
    await expect(chart).toHaveAttribute("role", "region");
    chart.removeAttribute("role");
    chart.setAttribute("aria-label", "Vendas");
    await expect(chart).toHaveAttribute("role", "figure");
    chart.removeAttribute("aria-label");
    await expect(chart.hasAttribute("role")).toBe(false);
    await expect(canvas.getByRole("table", { name: "Vendas" })).toBeTruthy();
  }
};

// Pizza: uma linha por fatia, com o valor e o percentual sobre a soma, como a pizza desenha.
export const DataTablePie = {
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "240px");
    chart.setAttribute("table", "visible");
    chart.setAttribute("lang", "en");
    chart.setAttribute("aria-label", "Revenue by month");
    sized(chart);
    chart.option = buildOption("pie");
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const table = await waitFor(() => chart.querySelector("table") as HTMLTableElement);
    await expect(table.caption).toBeNull();
    await expect(Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent)).toEqual([
      "Receita por mês",
      "Value",
      "Percent"
    ]);
    const rows = Array.from(table.querySelectorAll("tbody tr")).map((tr) =>
      Array.from(tr.children).map((cell) => cell.textContent)
    );
    await expect(rows[0]).toEqual(["Jan", "820", "12.1%"]);
    await expect(rows[5]).toEqual(["Jun", "1,520", "22.4%"]);
  }
};

const tableOf = (chart: HTMLElement): string[][] =>
  Array.from(chart.querySelectorAll("table tr")).map((tr) =>
    Array.from(tr.children).map((cell) => cell.textContent ?? "")
  );

// As formas da `option` que a tabela lê, e as que ela deixa sem tabela (o gráfico continua a imagem de sempre).
export const DataTableShapes = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = sized(document.createElement("div"));
    wrap.className = "grid gap-2";
    const make = (id: string, option: EChartsOption): void => {
      const chart = document.createElement("ark-chart") as ArkChart;
      chart.dataset.case = id;
      chart.setAttribute("height", "120px");
      chart.setAttribute("table", "sr-only");
      chart.setAttribute("lang", "en");
      chart.setAttribute("aria-label", id);
      chart.option = option;
      wrap.append(chart);
    };
    make("dataset-arrays", {
      dataset: {
        source: [
          ["month", "Revenue", "Cost"],
          ["Jan", 10, 4],
          ["Feb", 12, "-"]
        ]
      },
      xAxis: { type: "category" },
      yAxis: {},
      series: [{ type: "bar" }, { type: "bar" }]
    });
    make("dataset-objects", {
      dataset: {
        source: [
          { day: "Mon", visits: 3 },
          { day: "Tue", visits: 5 }
        ]
      },
      xAxis: { type: "category" },
      yAxis: {},
      series: [{ type: "line", name: "Visits" }]
    });
    make("horizontal", {
      xAxis: { type: "value" },
      yAxis: { type: "category", name: "Team", data: ["A", { value: "B" }] },
      series: [{ type: "bar", data: [{ value: 7 }, null] }]
    } as EChartsOption);
    make("pairs", {
      xAxis: { type: "category", data: ["Q1", "Q2"] },
      yAxis: {},
      series: [
        {
          type: "line",
          data: [
            ["Q1", 1.5],
            ["Q2", 2.25]
          ]
        },
        { type: "bar", data: [3, 4] }
      ]
    });
    make("scatter", { xAxis: { type: "value" }, yAxis: {}, series: [{ type: "scatter", data: [[1, 2]] }] });
    make("pie-and-bar", {
      xAxis: { type: "category", data: ["a"] },
      yAxis: {},
      series: [
        { type: "bar", data: [1] },
        { type: "pie", data: [{ name: "x", value: 1 }] }
      ]
    });
    make("two-pies", {
      series: [
        { type: "pie", data: [{ name: "x", value: 1 }] },
        { type: "pie", data: [{ name: "y", value: 2 }] }
      ]
    });
    make("encode", {
      dataset: {
        source: [
          ["m", "a"],
          ["Jan", 1]
        ]
      },
      xAxis: { type: "category" },
      yAxis: {},
      series: [{ type: "bar", encode: { x: "m", y: "a" } }]
    });
    make("time-axis", { xAxis: { type: "time" }, yAxis: {}, series: [{ type: "line", data: [[0, 1]] }] });
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = (id: string) => canvasElement.querySelector(`ark-chart[data-case="${id}"]`) as ArkChart;
    await waitFor(() => expect(chart("dataset-arrays").querySelector("table")).not.toBeNull());
    await expect(tableOf(chart("dataset-arrays"))).toEqual([
      ["month", "Revenue", "Cost"],
      ["Jan", "10", "4"],
      ["Feb", "12", ""]
    ]);
    await expect(tableOf(chart("dataset-objects"))).toEqual([
      ["day", "Visits"],
      ["Mon", "3"],
      ["Tue", "5"]
    ]);
    await expect(tableOf(chart("horizontal"))).toEqual([
      ["Team", "Series 1"],
      ["A", "7"],
      ["B", ""]
    ]);
    await expect(tableOf(chart("pairs"))).toEqual([
      ["Category", "Series 1", "Series 2"],
      ["Q1", "1.5", "3"],
      ["Q2", "2.25", "4"]
    ]);
    for (const id of ["scatter", "pie-and-bar", "two-pies", "encode", "time-axis"]) {
      const unsupported = chart(id);
      await expect(unsupported.querySelector("table"), id).toBeNull();
      await expect(unsupported, id).toHaveAttribute("role", "img");
      await expect(unsupported.querySelector('[part="canvas"]')?.hasAttribute("aria-hidden"), id).toBe(false);
    }
    // Uma `option` nova que a tabela sabe ler a cria; a que ela não sabe ler a tira.
    const scatter = chart("scatter");
    scatter.option = buildOption("bar");
    await expect(scatter.querySelector("table")).not.toBeNull();
    await expect(scatter).toHaveAttribute("role", "figure");
    scatter.option = buildOption("scatter");
    await expect(scatter.querySelector("table")).toBeNull();
    await expect(scatter).toHaveAttribute("role", "img");
  }
};

// Um gráfico com tabela para cada `option`, achado depois pelo `data-case`.
function tableCases(cases: Record<string, unknown>): HTMLElement {
  const wrap = sized(document.createElement("div"));
  wrap.className = "grid gap-2";
  for (const [id, option] of Object.entries(cases)) {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.dataset.case = id;
    chart.setAttribute("height", "120px");
    chart.setAttribute("table", "sr-only");
    chart.setAttribute("lang", "en");
    chart.setAttribute("aria-label", id);
    chart.option = option as EChartsOption;
    wrap.append(chart);
  }
  return wrap;
}

// Sem tabela o gráfico continua a imagem com nome de sempre, e o canvas não é escondido.
async function expectNoTable(root: HTMLElement, ids: string[]): Promise<void> {
  for (const id of ids) {
    const chart = root.querySelector(`ark-chart[data-case="${id}"]`) as ArkChart;
    await expect(chart.querySelector("table"), id).toBeNull();
    await expect(chart, id).toHaveAttribute("role", "img");
    await expect(chart.querySelector('[part="canvas"]')?.hasAttribute("aria-hidden"), id).toBe(false);
  }
}

const months = ["Jan", "Fev", "Mar", "Abr"];
const byMonth = (...series: unknown[][]): unknown => ({
  xAxis: { type: "category", data: months },
  yAxis: {},
  series: series.map((data) => ({ type: "bar", data }))
});
const twoAxes = (second: string[], axis: object): unknown => ({
  grid: [{ bottom: "60%" }, { top: "60%" }],
  xAxis: [
    { type: "category", data: months },
    { type: "category", id: "baixo", gridIndex: 1, data: second }
  ],
  yAxis: [{}, { gridIndex: 1 }],
  series: [
    { type: "bar", data: [10, 20, 30, 40] },
    { type: "bar", yAxisIndex: 1, data: [1, 2, 3, 4], ...axis }
  ]
});

// Pares `[categoria, valor]`: a tabela põe cada valor na categoria que o par diz, como o desenho, e não pela ordem da
// lista. Antes, com um mês faltando ou os pares fora de ordem, o leitor de tela ouvia o número certo no mês errado.
export const DataTablePairs = {
  tags: ["!autodocs"],
  render: () =>
    tableCases({
      missing: byMonth([
        ["Fev", 20],
        ["Abr", 40]
      ]),
      shuffled: byMonth([
        ["Mar", 30],
        ["Jan", 10],
        ["Abr", 40],
        ["Fev", 20]
      ]),
      position: byMonth([
        [1, 20],
        [3, 40]
      ]),
      wrapped: byMonth([null, { value: ["Fev", 20] }, { value: ["Abr", 40] }]),
      "off-axis": byMonth([
        ["Mai", 50],
        ["Abr", 40],
        [9, 90]
      ]),
      mixed: byMonth(
        [10, 20, 30, 40],
        [
          ["Abr", 4],
          ["Fev", "-"]
        ]
      ),
      horizontal: {
        xAxis: { type: "value" },
        yAxis: { type: "category", data: months },
        series: [
          {
            type: "bar",
            data: [
              [20, "Fev"],
              [40, "Abr"]
            ]
          }
        ]
      },
      "same-names": twoAxes(months, { xAxisIndex: 1 }),
      "other-axis": twoAxes(["Norte", "Sul", "Leste", "Oeste"], { xAxisIndex: 1 }),
      "other-axis-id": twoAxes(["Norte", "Sul", "Leste", "Oeste"], { xAxisId: "baixo" }),
      repeated: byMonth([
        ["Fev", 20],
        ["Fev", 25],
        ["Abr", 40]
      ]),
      loose: byMonth([["Fev", 20], 40])
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const values = (id: string): string[][] =>
      tableOf(canvasElement.querySelector(`ark-chart[data-case="${id}"]`) as HTMLElement)
        .slice(1)
        .map((row) => row.slice(1));
    await waitFor(() => expect(values("shuffled")).toEqual([["10"], ["20"], ["30"], ["40"]]));
    for (const id of ["missing", "position", "wrapped", "horizontal"]) {
      await expect(values(id), id).toEqual([[""], ["20"], [""], ["40"]]);
    }
    // O par de uma categoria que não está no eixo não é desenhado, e não aparece na linha de outra.
    await expect(values("off-axis")).toEqual([[""], [""], [""], ["40"]]);
    await expect(values("mixed")).toEqual([
      ["10", ""],
      ["20", ""],
      ["30", ""],
      ["40", "4"]
    ]);
    // Dois painéis com os mesmos meses cabem numa tabela só.
    await expect(values("same-names")).toEqual([
      ["10", "1"],
      ["20", "2"],
      ["30", "3"],
      ["40", "4"]
    ]);
    await expectNoTable(canvasElement, ["other-axis", "other-axis-id", "repeated", "loose"]);
  }
};

const visits = (...data: number[]): object => ({
  title: { text: "Visitas" },
  xAxis: { type: "category", data: ["Jan", "Fev", "Mar"] },
  yAxis: {},
  series: [{ type: "bar", name: "Total", data }]
});
const narrowLayout = [
  { query: { maxWidth: 480 }, option: { grid: { bottom: 80 }, series: [{ barWidth: 8 }] } },
  { option: { grid: { bottom: 32 }, series: [{ barWidth: "auto" }] } }
];
const steps = {
  timeline: { data: ["2023", "2024"] },
  options: [{ series: [{ data: [71, 72, 73] }] }, { series: [{ data: [81, 82, 83] }] }]
};

// A tabela diz o que está desenhado: com `baseOption` o ECharts ignora o que está ao lado dela, e a tabela também. Com
// `timeline`, ou com uma regra de `media` que troca os dados, o desenho muda sozinho, e o gráfico fica sem tabela em vez
// de dizer outros números.
export const DataTableBaseOption = {
  tags: ["!autodocs"],
  render: () =>
    tableCases({
      root: visits(10, 20, 30),
      base: { baseOption: visits(10, 20, 30) },
      "base-and-root": { ...visits(1, 2, 3), baseOption: visits(10, 20, 30) },
      "media-layout": { ...visits(10, 20, 30), media: narrowLayout },
      "base-media-layout": { baseOption: visits(10, 20, 30), media: narrowLayout },
      timeline: { ...visits(10, 20, 30), ...steps },
      "timeline-in-base": { baseOption: { ...visits(10, 20, 30), timeline: steps.timeline }, options: steps.options },
      "media-series": {
        ...visits(10, 20, 30),
        media: [{ query: { minWidth: 10 }, option: { series: [{ data: [41, 42, 43] }] } }]
      },
      "media-axis": {
        ...visits(10, 20, 30),
        media: [{ query: { minWidth: 10 }, option: { xAxis: { data: ["J", "F", "M"] } } }]
      },
      "media-dataset": {
        ...visits(10, 20, 30),
        media: [{ query: { minWidth: 10 }, option: { dataset: { source: [["Jan", 1]] } } }]
      }
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = (id: string) => canvasElement.querySelector(`ark-chart[data-case="${id}"]`) as ArkChart;
    await waitFor(() => expect(chart("root").querySelector("table")).not.toBeNull());
    for (const id of ["root", "base", "base-and-root", "media-layout", "base-media-layout"]) {
      await expect(tableOf(chart(id)), id).toEqual([
        ["Category", "Total"],
        ["Jan", "10"],
        ["Fev", "20"],
        ["Mar", "30"]
      ]);
      await expect(chart(id).querySelector("caption"), id).toHaveTextContent("Visitas");
    }
    await expectNoTable(canvasElement, ["timeline", "timeline-in-base", "media-series", "media-axis", "media-dataset"]);
  }
};

// Textos da tabela: o `lang` próprio (com região), o `locale-json` por cima dele, `custom` sobre o inglês e, sem
// `lang`, o padrão de `setArkLocale()`, que os gráficos já montados seguem.
export const DataTableLocale = {
  tags: ["!autodocs"],
  // Um dos gráficos usa `lang="custom"`, que não é um idioma.
  parameters: { a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } },
  render: () => {
    const wrap = sized(document.createElement("div"));
    const make = (id: string, attrs: Record<string, string>): void => {
      const chart = document.createElement("ark-chart") as ArkChart;
      chart.dataset.case = id;
      chart.setAttribute("height", "120px");
      chart.setAttribute("table", "sr-only");
      for (const [name, value] of Object.entries(attrs)) chart.setAttribute(name, value);
      chart.option = {
        xAxis: { type: "category", data: ["a"] },
        yAxis: {},
        series: [{ type: "bar", data: [1234.5] }]
      };
      wrap.append(chart);
    };
    make("es", { lang: "es_419" });
    make("pt-json", { lang: "pt", "locale-json": '{"category":"Mês","unknown":"x","series":""}' });
    make("custom", { lang: "custom", "locale-json": '{"series":"S{n}"}' });
    make("invalid", { lang: "pt", "locale-json": "{nope" });
    make("default", {});
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const rows = (id: string) => tableOf(canvasElement.querySelector(`ark-chart[data-case="${id}"]`) as HTMLElement);
    const head = (id: string) => rows(id)[0] ?? [];
    const cell = (id: string) => rows(id)[1]?.[1];
    await waitFor(() => expect(head("es")).toEqual(["Categoría", "Serie 1"]));
    await expect(head("pt-json")).toEqual(["Mês", "Série 1"]);
    await expect(cell("pt-json")).toBe("1.234,5");
    await expect(head("custom")).toEqual(["Category", "S1"]);
    await expect(head("invalid")).toEqual(["Categoria", "Série 1"]);
    await expect(head("default")).toEqual(["Category", "Series 1"]);
    try {
      setArkLocale("pt");
      await waitFor(() => expect(head("default")).toEqual(["Categoria", "Série 1"]));
      await expect(cell("default")).toBe("1.234,5");
      // Quem tem `lang` próprio não muda.
      await expect(head("es")).toEqual(["Categoría", "Serie 1"]);
      setArkLocale("pt", { series: "Linha {n}" });
      await waitFor(() => expect(head("default")).toEqual(["Categoria", "Linha 1"]));
    } finally {
      setArkLocale(null);
    }
    await waitFor(() => expect(head("default")).toEqual(["Category", "Series 1"]));
  }
};

// Hooks de E2E da tabela: `data-ark="chart-table"` e o `testid` sufixado com `-table`.
export const DataTableTestHooks = {
  tags: ["!autodocs"],
  render: () => {
    const chart = document.createElement("ark-chart") as ArkChart;
    chart.setAttribute("height", "160px");
    chart.setAttribute("table", "sr-only");
    chart.setAttribute("testid", "vendas");
    sized(chart);
    chart.option = buildOption("bar");
    return chart;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const chart = canvasElement.querySelector("ark-chart") as ArkChart;
    const table = await waitFor(() => within(canvasElement).getByTestId("vendas-table"));
    await expect(table).toHaveAttribute("data-ark", "chart-table");
    chart.setAttribute("testid", "receita");
    await expect(table).toHaveAttribute("data-testid", "receita-table");
    chart.removeAttribute("testid");
    await expect(table.hasAttribute("data-testid")).toBe(false);
  }
};

// Entrada `@tooark/chart/core`: a mesma base (`ArkChartElement`) com o ECharts que o app monta com `echarts/core`. Na
// Storybook o pacote inteiro já está carregado (o `echarts/core` compartilha o registro com ele), então esta story
// confere a ligação; o tamanho e o que falta num ECharts montado só com parte dos gráficos são medidos nos tarballs.
export const CoreEntry = {
  tags: ["!autodocs"],
  render: () => {
    echartsCore.use([BarChart, SankeyChart, GridComponent, CanvasRenderer]);
    if (!customElements.get("ark-chart-core-probe")) {
      customElements.define(
        "ark-chart-core-probe",
        class extends CoreChartElement {
          static override echarts = echartsCore;
        }
      );
    }
    if (!customElements.get("ark-chart-core-empty")) {
      customElements.define("ark-chart-core-empty", class extends CoreChartElement {});
    }
    const wrap = sized(document.createElement("div"));
    for (const tag of ["ark-chart-core-probe", "ark-chart-core-empty"]) {
      const chart = document.createElement(tag) as ArkChart;
      chart.setAttribute("height", "160px");
      chart.setAttribute("table", "sr-only");
      chart.setAttribute("aria-label", "Vendas");
      chart.option = buildOption("bar");
      wrap.append(chart);
    }
    const box = document.createElement("div");
    box.dataset.case = "engine";
    box.style.height = "160px";
    wrap.append(box);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Uma classe só: a principal estende a base que a `core` exporta.
    await expect(MainChartElement === CoreChartElement).toBe(true);
    await expect(customElements.get("ark-chart")?.prototype instanceof CoreChartElement).toBe(true);
    // Com a tag já definida (pela entrada principal), registrar pela core não troca nada nem falha.
    const defined = customElements.get("ark-chart");
    registerCoreChart(echartsCore);
    await expect(customElements.get("ark-chart") === defined).toBe(true);

    const probe = canvasElement.querySelector("ark-chart-core-probe") as ArkChart;
    await waitFor(() => expect(probe.chart).not.toBeNull());
    await expect(probe.querySelector("canvas")).not.toBeNull();
    await expect(probe.querySelector("table")).not.toBeNull();
    await expect(probe).toHaveAttribute("role", "figure");
    // Um tipo sem tabela própria, com a série que o app registrou.
    probe.option = trafficOption;
    await expect(sankeyLabels(probe)).toEqual(["Blog", "Busca", "Compra", "Loja", "Redes"]);
    await expect(probe.querySelector("table")).toBeNull();
    await expect(probe).toHaveAttribute("role", "img");

    // Sem ECharts a classe não desenha (nem a tabela, que acompanha o gráfico) e não falha.
    const empty = canvasElement.querySelector("ark-chart-core-empty") as ArkChart;
    await expect(empty.chart).toBeNull();
    await expect(empty.querySelector('[part="canvas"]')).toBeNull();
    await expect(empty).toHaveAttribute("role", "img");

    // O engine da core recebe o ECharts nas opções.
    const box = canvasElement.querySelector('[data-case="engine"]') as HTMLElement;
    const instance = createCoreChart(box, { echarts: echartsCore, option: buildOption("bar"), autoResize: false });
    await expect(instance.chart.getOption()).toBeTruthy();
    instance.destroy();
  }
};
