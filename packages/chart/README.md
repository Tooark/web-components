# @tooark/chart

[![npm](https://img.shields.io/npm/v/@tooark/chart?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/chart)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

`<ark-chart>`: an ECharts chart as a Custom Element that follows the page's light/dark theme, with auto-resize and a click event — plus the imperative engine for use without the element.

🌍 **Languages:** ![USA Flag](https://flagcdn.com/w20/us.png) **English (this file)** · [![Brazil Flag](https://flagcdn.com/w20/br.png) Português](./README.pt-BR.md)

---

## 📑 Contents

- [Overview](#-overview)
- [Installation](#-installation)
- [Configuration](#️-configuration)
- [Components](#-components)
- [Usage examples](#-usage-examples)
- [Dependencies](#-dependencies)
- [Contributing](#-contributing)
- [Help & Security](#-help--security)
- [Support](#-support)
- [License](#-license)

---

## 📖 Overview

The `@tooark/chart` package provides:

- `ark-chart` with the native ECharts `option` as a JS property, `theme` (`auto` follows the page's `color-scheme`, including runtime toggles), `palette="tokens"` (the ECharts theme built from the `--ark-color-*` tokens), `renderer` (`canvas`/`svg`), `height` and `auto-resize`;
- `ark-chart-click` (`bubbles`, `composed`) with the native ECharts params as `detail`;
- `createChart(container, options)` engine: `setOption`, `setTheme`, `setPalette`, `resize`, `resolvedTheme`, `resolvedPalette`, `destroy` and the raw `chart` instance;
- `table` (`sr-only` | `visible`, opt-in): a data table read from the `option`, for assistive technology or on screen, with its headers in the element's language;
- ECharts is a peer dependency: you pick the version. The main entry imports the whole `echarts` package, which is not tree-shaken; `@tooark/chart/core` takes the ECharts you assemble from `echarts/core` with only the charts and components you use (a bar chart app went from 1,131 kB to 490 kB minified, 380 kB to 168 kB gzipped).

---

## 🔧 Installation

```bash
pnpm add @tooark/chart echarts   # echarts is a peer dependency (>= 5)
```

---

## ⚙️ Configuration

Register the element once (browser only); the chart draws its own colors with ECharts' default (light) or built-in `dark` theme, not the `--ark-color-*` tokens, so no stylesheet is required — the theme follows the page's `color-scheme` or the element's `theme` attribute:

```ts
import { registerTooarkChart } from "@tooark/chart";

registerTooarkChart();
```

In React, Vue or Angular use the tag directly (the framework READMEs show how); a JS property the framework assigns before this call, such as `option` bound on the tag, is applied when the element upgrades, so the order does not matter.

### With only the parts of ECharts you use

`@tooark/chart/core` (@tooark/chart 1.12+) is the same element and engine without the `echarts` import: register `<ark-chart>` with the ECharts you assemble.

```ts
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { registerTooarkChart } from "@tooark/chart/core";

echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, CanvasRenderer]);
registerTooarkChart(echarts);
```

- Attributes, properties, events and the data table are the same. Import nothing from `@tooark/chart` (the main entry) as a value in that app, or the whole package comes back; types are fine.
- What you do not register, ECharts does not draw: a series type left out of `use` logs `Series line is used but not imported` and draws nothing (the data table, read from the `option`, still renders), `renderer="svg"` without `SVGRenderer` falls back to the canvas, and the generated description of `option.aria` needs `AriaComponent`. `theme="dark"` and `palette="tokens"` work as they are.
- If `ark-chart` is already defined (the main entry registered it first), the call keeps it. A class of your own also works: `class MyChart extends ArkChartElement { static echarts = echarts }`.
- The engine takes it in the options: `createChart(container, { echarts, option })`.
- With a wrapper, use its `chart-core` subpath (`@tooark/react/chart-core`, `@tooark/vue/chart-core`, `@tooark/angular/chart-core`): the same component without the registration, so call `registerTooarkChart(echarts)` before it renders.

---

## 📦 Components

### `ark-chart`

- Attributes: `theme` (`auto` | `light` | `dark`, default `auto`), `palette` (`default` | `tokens`, default `default`; `tokens` builds the ECharts theme from the `--ark-color-*` tokens of the page, on the side `theme` resolves: series in the intents primary, info, success, warning, danger and neutral, text, axes and legend in `fg`/`fg-muted`, grid lines in `border`, tooltip in `surface-raised`, transparent background, and the same text and line colors on gauges and radars (radar bands in `surface-muted`); each color is converted to sRGB, since most tokens are `oklch()`, which ECharts does not parse; `option.color` still wins, and without the tokens CSS on the page, `@tooark/core` or `@tooark/web-components` styles, it falls back to `default`), `renderer` (`canvas` | `svg`), `height` (CSS length, default `320px`), `auto-resize` (`"false"` turns it off; where `ResizeObserver` does not exist, as in jsdom, the chart still renders, without following its size), `table` (`sr-only` | `visible`, see below), `lang`/`locale-json` (the table headers), `testid`, `aria-label`/`aria-labelledby` (the host becomes `role="img"` with that name, `role="figure"` while there is a table, unless you gave it a `role`; without them nothing changes, and ECharts' generated description, `option.aria`, stays available; with a name and `option.aria: { enabled: true }`, the host is also described by that generated text, the chart type, title, series and values, through `aria-describedby` to a hidden copy the component keeps in sync, since inside a `role="img"` the ECharts container would not be read; your own `aria-describedby` wins. The text is in English, ECharts' default locale: write `option.aria.label.description`, or the `option.aria.label` templates, in your language).
- Data table (`table`, opt-in): `sr-only` renders, after the canvas, a `<table>` read from the `option` that only assistive technology reaches (visually hidden in a box of its own); `visible` shows it under the chart (the box scrolls sideways when the table is wider, and the text and border colors follow the page). For `bar` and `line` series on a category axis the categories are the rows and the series the columns: the axis is `xAxis` with its `data` (or `yAxis` with `type: "category"`, horizontal bars), and a value is a number, a numeric string, `{ value }` or a `[category, value]` pair, with `null` and `"-"` as an empty cell; the same goes for a `dataset` with the default mapping (the first column is the category and each series takes the next one; no `encode`, `datasetIndex` or `seriesLayoutBy: "row"`). A single `pie` series with named slices gives the name, the value and the percent of the sum. The categories column is headed by the axis `name` (or the dataset header, else "Category"), a series without `name` is "Series 1", "Series 2"..., and the chart title (`option.title.text`) is the `<caption>`. Any other shape (scatter, gauge, radar, a time or value axis, pie mixed with bar, two pies, `encode`) leaves no table and the chart as before. While the table exists the canvas container is `aria-hidden` and a named host is `role="figure"`, not `role="img"`, whose children ARIA makes presentational; there is no generated description then. Your own `role` stays as it is (a `role="img"` of yours hides the table). Numbers go through `Intl.NumberFormat` in the element's language; the headers come from `lang` (`en`, `pt`, `es`, with or without a region, or `custom`) and `locale-json` (keys `category`, `series` with `{n}` for the position, `value` and `percent`, replaced key by key over the language) and, without `lang`, from `setArkLocale()` (`@tooark/tokens`, re-exported by core and the wrappers), which mounted charts follow.
- Properties: `option` (the `EChartsOption`; assigning re-renders with `notMerge`), `table` (reflects the attribute; `null` removes it), `resolvedTheme`, `resolvedPalette` (`tokens` only when the tokens were found), `chart` (read-only: the ECharts instance, for exporting with `getDataURL()` or `renderToSVGString()` under `renderer="svg"`, `dispatchAction` and events other than the click; `null` before the first render and while disconnected, and a new instance whenever `theme`, `palette` or `renderer` rebuild the chart, so read it when you need it instead of keeping it).
- Events: `ark-chart-click` with the ECharts params in `detail`.
- Hooks: the chart container (`[part="canvas"]`) carries `data-ark="chart"` and the `testid` as `data-testid`; the hidden description copy, only with a name and `option.aria`, carries `data-ark="chart-description"` and `<testid>-description`; the data table carries `data-ark="chart-table"` and `<testid>-table`.
- Size: the chart takes the width of its container and the height of the `height` attribute. In a container that shrinks to its content (a flex item, a centered layout) a block with no width of its own collapses to a few pixels, so give the host a `width` there. When the chart renders inside a parent that is `display: none` (a closed tab, a collapsed section), ECharts cannot measure it and logs `Can't get DOM width or height` once; with `auto-resize` (the default) it redraws at the right size as soon as the parent shows.

### Engine

- `createChart(container, { option, theme?, palette?, renderer?, autoResize?, echarts? })` → `{ chart, setOption(option, { notMerge }), setTheme(theme), setPalette(palette), resize(), resolvedTheme(), resolvedPalette(), destroy() }`; `autoResize` (default `true`) resizes the chart with the container; `echarts` is the ECharts to use (the whole package by default, required in `@tooark/chart/core`).
- `resolveChartTheme(theme, element)`.
- `resolveTokenColors(tokens, { theme?, element? })` → `{ [token]: "rgba(...)" }`: the colors of `--ark-color-*` tokens (names without the prefix: `success`, `danger`, `fg`, `surface-muted`) in sRGB, ready for the `option`, so a series can carry a given intent while `palette="tokens"` hands the intents out in a fixed order. `theme` (default `auto`, the `color-scheme` of `element`) picks the side, and `element` (default `document.body`) is where they are read, so a brand override on part of the page applies there. A name that is not a token comes back as `""`; outside the browser or without the tokens CSS on the page the result is `null`, as `palette="tokens"` falls back to `default`. Read the colors again when the theme changes (`ark-chart`'s `resolvedTheme`).
- `resolveChartLabels(lang, localeJson)` → the data table headers.
- `ArkChartElement`: the element class both entries share; `ArkChart` extends it with the whole package, and `document.createElement("ark-chart")` is typed as `ArkChartElement`.
- Types: `ArkChartOptions`, `ArkChartCoreOptions`, `ArkChartTheme`, `ArkChartRenderer`, `ArkChartTable`, `ArkChartLabels`, `ArkChartLang`, `ArkEChartsLib`, `ArkChartInstance`, `ArkTokenColorOptions`, `EChartsOption` (re-exported).

---

## 📝 Usage examples

### A bar chart that follows the page theme

```ts
const chart = document.createElement("ark-chart");
chart.setAttribute("height", "320px");
chart.option = {
  xAxis: { type: "category", data: ["Mon", "Tue", "Wed"] },
  yAxis: { type: "value" },
  series: [{ type: "bar", data: [120, 200, 150] }]
};
chart.addEventListener("ark-chart-click", (event) => {
  console.log((event as CustomEvent).detail.name, (event as CustomEvent).detail.value);
});
document.body.appendChild(chart);

// Later, to put it in a report: a PNG data URL (or the SVG text with renderer="svg").
const png = chart.chart?.getDataURL({ type: "png", pixelRatio: 2 });
```

### The engine without the element

```ts
import { createChart } from "@tooark/chart";

const instance = createChart(document.querySelector("#sales")!, { option, theme: "auto" });
instance.setOption(nextOption, { notMerge: true });
instance.chart.on("legendselectchanged", handler); // raw ECharts API
instance.destroy();
```

### A data table for screen readers

```html
<ark-chart table="sr-only" lang="en" aria-label="Revenue by month"></ark-chart>
```

The host becomes a `role="figure"` named "Revenue by month", the canvas leaves the accessibility tree, and the table reads the `option` again each time you assign it (`table="visible"` shows the same table under the chart).

### Only the parts of ECharts you use

```ts
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { registerTooarkChart } from "@tooark/chart/core";

echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, CanvasRenderer]);
registerTooarkChart(echarts);

const chart = document.createElement("ark-chart");
chart.option = { xAxis: { type: "category", data: ["Q1", "Q2"] }, yAxis: {}, series: [{ type: "bar", data: [5, 8] }] };
document.body.append(chart);
```

### A series in a given intent

```ts
import { resolveTokenColors } from "@tooark/chart";

const chart = document.querySelector("ark-chart")!;
const colors = resolveTokenColors(["success", "danger"], { theme: chart.resolvedTheme ?? "auto" });
chart.option = {
  xAxis: { type: "category", data: ["Q1", "Q2", "Q3"] },
  yAxis: {},
  series: [
    { name: "Approved", type: "bar", data: [12, 18, 15], color: colors?.success },
    { name: "Rejected", type: "bar", data: [3, 2, 4], color: colors?.danger }
  ]
};
```

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                          | Version    | Description                                               |
| ---------------------------------------------------------------- | ---------- | --------------------------------------------------------- |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.11.0    | Design tokens (colors, sizes, motion) and primitive types |
| [`tslib`](https://www.npmjs.com/package/tslib)                   | ^2.9.1     | TypeScript runtime helpers                                |
| [`echarts`](https://www.npmjs.com/package/echarts)               | >=5 (peer) | Chart engine                                              |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/chart` is released in lockstep with every other `@tooark/*` package.

---

## 🆘 Help & Security

- ❓ **Questions, bugs, feature ideas** — see [SUPPORT.md](https://github.com/Tooark/web-components/blob/main/SUPPORT.md) for the right channel
- 🔒 **Security vulnerabilities** — do **not** open a public issue; follow [SECURITY.md](https://github.com/Tooark/web-components/blob/main/SECURITY.md)

---

## 💖 Support

If this project helps your workflow, consider supporting its development:

- 💙 [GitHub Sponsors](https://github.com/sponsors/paulosfjunior)
- ☕ [Ko-fi](https://ko-fi.com/paulosfjunior)

Every contribution helps keep the project maintained and improving. Thank you! 🙏

---

## 📄 License

This project is licensed under the Apache License 2.0. See the [LICENSE](https://github.com/Tooark/web-components/blob/main/LICENSE) file for details.
