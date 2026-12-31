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
- ECharts is a peer dependency: you pick the version. The main entry imports the whole `echarts` package, which is not tree-shaken; `@tooark/chart/core` takes the ECharts you assemble from `echarts/core` with only the charts and components you use (an app with one bar chart, made of `BarChart`, `GridComponent`, `TooltipComponent` and `CanvasRenderer`, went from 1,160 kB to 529 kB minified, 389 kB to 180 kB gzipped).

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

In React, Vue or Angular use the wrapper in the subpath of each package (`@tooark/react/chart`, `@tooark/vue/chart`, `@tooark/angular/chart`), which registers the element for you. The tag also works directly (the framework READMEs show how). In plain JavaScript and in Angular the order does not matter: an `option` assigned before this call is applied when the element upgrades. In React and Vue, call it before the app mounts: on a tag that is not registered yet they write the `option` as text, and the chart stays empty. On a server-rendered page, where the registration waits for the hydration, use the wrapper (or, in Vue, `:option.prop`, which works in any order).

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

An accessible chart takes three things from the app, and no automated check reports when they are missing:

1. A name: `aria-label` or `aria-labelledby`.
2. The numbers: `table="sr-only"` or `table="visible"` when the `option` has a shape the table reads (below), `option.aria: { enabled: true }` otherwise.
3. A button or link of your own for what `ark-chart-click` does, because the keyboard does not reach the drawing.

Reference:

- Attributes: `theme` (`auto` | `light` | `dark`, default `auto`), `palette` (`default` | `tokens`, default `default`; `tokens` builds the ECharts theme from the `--ark-color-*` tokens of the page, on the side `theme` resolves: series in the intents primary, info, success, warning, danger and neutral, text, axes and legend in `fg`/`fg-muted`, grid lines in `border`, tooltip in `surface-raised`, transparent background, and the same text and line colors on gauges and radars (radar bands in `surface-muted`); each color is converted to sRGB, since most tokens are `oklch()`, which ECharts does not parse; `option.color` still wins, and without the tokens CSS on the page, `@tooark/core` or `@tooark/web-components` styles, it falls back to `default`), `renderer` (`canvas` | `svg`), `height` (CSS length, default `320px`), `auto-resize` (`"false"` turns it off; where `ResizeObserver` does not exist, as in jsdom, the chart still renders, without following its size), `table` (`sr-only` | `visible`, see below), `lang`/`locale-json` (the table headers), `testid`, `aria-label`/`aria-labelledby` (the host becomes `role="img"` with that name, `role="figure"` while there is a table, unless you gave it a `role`; without them nothing changes, and ECharts' generated description, `option.aria`, stays available; with a name and `option.aria: { enabled: true }`, the host is also described by that generated text, the chart type, title, series and values, through `aria-describedby` to a hidden copy the component keeps in sync, since inside a `role="img"` the ECharts container would not be read; your own `aria-describedby` wins. The text is in English, ECharts' default locale: write `option.aria.label.description`, or the `option.aria.label` templates, in your language).
- Data table (`table`, opt-in): `sr-only` renders, after the canvas, a `<table>` read from the `option` that only assistive technology reaches (visually hidden in a box of its own); `visible` shows it under the chart (the text and border colors follow the page; while the table is wider than the chart, its box scrolls sideways, takes a Tab stop and is a `role="region"` with the name of the chart, or its title). For `bar` and `line` series on a category axis the categories are the rows and the series the columns: the axis is `xAxis` with its `data` (or `yAxis` with `type: "category"`, horizontal bars), and a value is a number, a numeric string, `{ value }` or a `[category, value]` pair, with `null` and `"-"` as an empty cell (a pair goes to the row of its category, given by name or by position on the axis); the same goes for a `dataset` with the default mapping (the first column is the category and each series takes the next one; no `encode`, `datasetIndex` or `seriesLayoutBy: "row"`). A single `pie` series with named slices gives the name, the value and the percent of the sum. The categories column is headed by the axis `name` (or the dataset header, else "Category"), a series without `name` is "Series 1", "Series 2"..., and the chart title (`option.title.text`) is the `<caption>`. With `baseOption` the table is read from it. Any other shape (scatter, gauge, radar, a time or value axis, pie mixed with bar, two pies, `encode`) leaves no table and the chart as before, and so does an `option` whose drawing one table cannot tell: `timeline` or `options`, a `media` rule that changes the data (of a series, an axis or the `dataset`), a category repeated in a series, pairs mixed with plain values, or series on two category axes with different names. While the table exists the canvas container is `aria-hidden` and a named host is `role="figure"`, not `role="img"`, whose children ARIA makes presentational; there is no generated description then. Your own `role` stays as it is (a `role="img"` of yours hides the table). Numbers go through `Intl.NumberFormat` in the element's language; the headers come from `lang` (`en`, `pt`, `es`, with or without a region, or `custom`) and `locale-json` (keys `category`, `series` with `{n}` for the position, `value`, `percent` and `table`, the name of the scrolling box when the chart has no name and no title, replaced key by key over the language; with words of your own, keep the real language in `lang`: `custom` is not a language tag, and axe reports it) and, without `lang`, from `setArkLocale()` (`@tooark/tokens`, re-exported by core and the wrappers), which mounted charts follow.
- Properties: `option` (the `EChartsOption`; assigning re-renders with `notMerge`), `table` (reflects the attribute; `null` removes it), `resolvedTheme`, `resolvedPalette` (`tokens` only when the tokens were found), `chart` (read-only: the ECharts instance, for exporting with `getDataURL()` or `renderToSVGString()` under `renderer="svg"`, `dispatchAction` and events other than the click; `null` before the first render and while disconnected, and a new instance whenever the chart is rebuilt, by `theme`, `palette`, `renderer` or, in `auto`, by the page changing its theme, so read it when you need it instead of keeping it; ECharts listeners you added go with the old instance).
- Events: `ark-chart-click` with the ECharts params in `detail`.
- Hooks: the chart container (`[part="canvas"]`) carries `data-ark="chart"` and the `testid` as `data-testid`; the hidden description copy, only with a name and `option.aria`, carries `data-ark="chart-description"` and `<testid>-description`; the data table carries `data-ark="chart-table"` and `<testid>-table`.
- Size: the chart takes the width of its container, growing and shrinking with it in flex and grid layouts too, and the height of the `height` attribute. In a container that shrinks to its content (a flex item without `flex: 1`, a centered layout) there is no width to take and the chart stays at 100px, so give the host a `width` there. When the chart renders inside a parent that is `display: none` (a closed tab, a collapsed section), ECharts cannot measure it and logs `Can't get DOM width or height` once; with `auto-resize` (the default) it redraws at the right size as soon as the parent shows. With `auto-resize="false"`, call `chart.chart?.resize()` yourself.
- Reduced motion: with `prefers-reduced-motion: reduce` on, the chart shows up ready, new data does not animate and the tooltip jumps instead of sliding. The package only fills in what the `option` leaves out, on a copy (`animation: false` and, inside a `tooltip` you already have, `transitionDuration: 0` and `axisPointer.animation: false`), so a value of yours wins. The element also follows a change of the preference with the page open. ECharts has animations that do not read `animation` and stay up to the app: the ripple of `effectScatter`, the `effect` of `lines`, the force layout of a `graph` and the `autoPlay` of a `timeline`.
- Forced colors (the contrast themes of Windows): with `palette="tokens"` each series keeps its color. The page takes the light or the dark side of the person's theme, whatever its `color-scheme`: `theme="auto"` goes along and a pinned `theme` does not, which can leave dark texts over a dark page. If you pin it, remove the attribute while `matchMedia("(forced-colors: active)").matches`.
- User data: the `option` is trusted configuration, handed to ECharts as it is, so what a user typed goes in only as a name, a value or a label, which ECharts draws as text. Three fields can run a script: `link` (of the title, and of `treemap` and `sunburst` items) accepts `javascript:`, so check the scheme of the URL; a `formatter` function of the tooltip and `dataView.optionToContent` return HTML, so escape the data with `format.encodeHTML` (exported by `echarts` and `echarts/core`) or return a DOM node. `tooltip.renderMode: "richText"` draws the tooltip without HTML.

### Engine

- `createChart(container, { option, theme?, palette?, renderer?, autoResize?, echarts? })` → `{ chart, setOption(option, { notMerge }), setTheme(theme), setPalette(palette), resize(), resolvedTheme(), resolvedPalette(), destroy() }`; `autoResize` (default `true`) resizes the chart with the container; the reduced motion preference is read when the chart is created, on a `setOption` with `notMerge: true` and on a theme or palette change; `echarts` is the ECharts to use (the whole package by default, required in `@tooark/chart/core`).
- `resolveChartTheme(theme, element)`.
- `resolveTokenColors(tokens, { theme?, element? })` → `{ [token]: "rgba(...)" }`: the colors of `--ark-color-*` tokens (names without the prefix: `success`, `danger`, `fg`, `surface-muted`) in sRGB, ready for the `option`, so a series can carry a given intent while `palette="tokens"` hands the intents out in a fixed order. `theme` (default `auto`, the `color-scheme` of `element`) picks the side, and `element` (default `document.body`) is where they are read, so a brand override on part of the page applies there. A name that is not a token comes back as `""`; outside the browser or without the tokens CSS on the page the result is `null`, as `palette="tokens"` falls back to `default`. Read the colors again when the theme changes (`ark-chart`'s `resolvedTheme`).
- `resolveChartLabels(lang, localeJson)` → the texts of the data table.
- `ArkChartElement`: the element class both entries share; `ArkChart` extends it with the whole package, and `document.createElement("ark-chart")` is typed as `ArkChartElement`.
- Types: `ArkChartOptions`, `ArkChartCoreOptions`, `ArkChartTheme`, `ArkChartRenderer`, `ArkChartTable`, `ArkChartLabels`, `ArkChartLang`, `ArkEChartsLib`, `ArkChartInstance`, `ArkTokenColorOptions`, `EChartsOption` (re-exported).

---

## 📝 Usage examples

### A bar chart that follows the page theme

```ts
const chart = document.createElement("ark-chart");
chart.setAttribute("aria-label", "Visits by weekday"); // without a name, a screen reader finds an empty drawing
chart.setAttribute("table", "sr-only"); // the same numbers as a table, for screen readers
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

### A narrow screen

With long names, ECharts' defaults do not fit a phone: the tooltip leaves the screen, the title is cut and the legend covers the axis. `tooltip.confine` and `media` solve it (`months` and `series` are yours, with four series and `height="380px"`):

```js
const chart = document.querySelector("ark-chart");
chart.option = {
  title: { text: "Revenue and cost by month" },
  tooltip: { trigger: "axis", confine: true },
  legend: {},
  xAxis: { type: "category", data: months },
  yAxis: { type: "value" },
  series,
  media: [
    {
      query: { maxWidth: 480 },
      option: {
        title: { textStyle: { fontSize: 14, lineHeight: 18, width: 260, overflow: "break" } },
        legend: { orient: "vertical", left: 0, bottom: 0, itemGap: 6 },
        grid: { bottom: 104 }
      }
    },
    {
      option: {
        title: { textStyle: { fontSize: 18, lineHeight: 24, width: null, overflow: "none" } },
        legend: { orient: "horizontal", left: "center", bottom: 0, itemGap: 10 },
        grid: { bottom: 60 }
      }
    }
  ]
};
```

- The query looks at the width of the chart, not of the window.
- The last rule, without `query`, is what undoes the narrow one when the chart grows again (a phone turned back): repeat in it every field a rule changes.
- `grid.bottom` makes room for the legend: 104px for four series, about 20px more for each extra one. `legend.type: "scroll"` also fits, showing one or two series at a time.
- Write `lineHeight` wherever text wraps: without it the lines can overlap in WebKit.
- A `dataZoom` of type `inside` holds the finger, and the page no longer scrolls from the chart: on a phone, prefer `slider`.

| Chart           | Narrow rule                                                                                          | Last rule                                                                                            |
| --------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Horizontal bars | `yAxis: { axisLabel: { width: 110, overflow: "break", lineHeight: 14 } }, xAxis: { splitNumber: 3 }` | `yAxis: { axisLabel: { width: null, overflow: "none", lineHeight: 14 } }, xAxis: { splitNumber: 5 }` |
| Pie             | `series: [{ radius: 80, center: ["50%", 120], label: { show: false } }]`, and the same legend        | `series: [{ radius: "60%", center: ["50%", "50%"], label: { show: true } }]`                         |

After a touch the tooltip stays open. To close it with a touch anywhere on the page:

```js
document.addEventListener("pointerdown", (event) => {
  if (!chart.contains(event.target)) chart.chart?.dispatchAction({ type: "hideTip" });
});
```

### The numbers of the tooltip in your format

```js
import { format } from "echarts/core";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Only the number: ECharts treats what comes back as text.
const valueTooltip = { valueFormatter: (value) => currency.format(value) };

// The whole tooltip: this is HTML, so escape what comes from data. With trigger: "axis", params is a list.
const customTooltip = {
  formatter: (params) => `<b>${format.encodeHTML(params.seriesName)}</b>: ${currency.format(params.value)}`
};

// The rest of the tooltip stays, such as confine and trigger.
chart.option = { ...chart.option, tooltip: { ...chart.option.tooltip, ...valueTooltip } };
```

### A Sankey, with its links in a table

Every ECharts series works, not only the ones in these examples. `table` does not read this one, so the same links go to an `ark-data-view` (`@tooark/web-components`) next to it, which is what a screen reader gets the values from:

```html
<ark-chart id="traffic" palette="tokens" aria-label="Where the visits go"></ark-chart>
<ark-data-view id="traffic-table" view="table" no-view-selector label="Where the visits go, as a table"></ark-data-view>
```

```js
const links = [
  { source: "Search", target: "Store", value: 1200 },
  { source: "Store", target: "Purchase", value: 900 }
];

// The table first: ECharts throws when the links make a cycle, and the values are already on the page.
const table = document.querySelector("#traffic-table");
table.columns = [
  { key: "source", label: "From", rowHeader: true },
  { key: "target", label: "To" },
  { key: "value", label: "Visits" }
];
table.rows = links;

const names = [...new Set(links.flatMap((link) => [link.source, link.target]))];
document.querySelector("#traffic").option = {
  tooltip: {},
  series: [{ type: "sankey", data: names.map((name) => ({ name })), links }]
};
```

In `ark-chart-click`, `event.detail.dataType` tells a `node` from an `edge`. With `@tooark/chart/core`, register `SankeyChart` (`echarts/charts`) in `echarts.use`.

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

### Series told apart without color

The `tokens` palette takes the colors of the states, and some of them have almost the same lightness, so a person who does not see the hue takes one series for another. `warning`, the fourth, has only 1.9:1 against a light background. In bars and pies, ECharts can draw a pattern over each color:

```js
chart.option = {
  ...option,
  // label off: on, it also writes a description of the chart, in English
  aria: { enabled: true, label: { enabled: false }, decal: { show: true } }
};
```

In a line chart the pattern only reaches the legend. Give each line a stroke and a symbol of its own, and its name at the end:

```js
const strokes = ["solid", "dashed", "dotted"];
const symbols = ["circle", "rect", "triangle"];

chart.option = {
  grid: { right: 72 }, // room for the names
  xAxis: { type: "category", data: ["Q1", "Q2", "Q3"] },
  yAxis: { type: "value" },
  series: regions.map(({ name, data }, index) => ({
    type: "line",
    name,
    data,
    lineStyle: { type: strokes[index % 3] },
    symbol: symbols[index % 3],
    symbolSize: 8,
    endLabel: { show: true, formatter: "{a}" }
  }))
};
```

A list in `option.color` puts your own colors in the place of the palette. With `@tooark/chart/core`, `aria` needs the `AriaComponent` (`echarts/components`).

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                          | Version    | Description                                               |
| ---------------------------------------------------------------- | ---------- | --------------------------------------------------------- |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.14.1    | Design tokens (colors, sizes, motion) and primitive types |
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
