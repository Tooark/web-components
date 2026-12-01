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
- ECharts is a peer dependency: you pick the version (the engine imports the whole `echarts` package, so it is not tree-shaken).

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

---

## 📦 Components

### `ark-chart`

- Attributes: `theme` (`auto` | `light` | `dark`, default `auto`), `palette` (`default` | `tokens`, default `default`; `tokens` builds the ECharts theme from the `--ark-color-*` tokens of the page, on the side `theme` resolves: series in the intents primary, info, success, warning, danger and neutral, text, axes and legend in `fg`/`fg-muted`, grid lines in `border`, tooltip in `surface-raised`, transparent background, and the same text and line colors on gauges and radars (radar bands in `surface-muted`); each color is converted to sRGB, since most tokens are `oklch()`, which ECharts does not parse; `option.color` still wins, and without the tokens CSS on the page, `@tooark/core` or `@tooark/web-components` styles, it falls back to `default`), `renderer` (`canvas` | `svg`), `height` (CSS length, default `320px`), `auto-resize` (`"false"` turns it off; where `ResizeObserver` does not exist, as in jsdom, the chart still renders, without following its size), `testid`, `aria-label`/`aria-labelledby` (the host becomes `role="img"` with that name, unless you gave it a `role`; without them nothing changes, and ECharts' generated description, `option.aria`, stays available; with a name and `option.aria: { enabled: true }`, the host is also described by that generated text, the chart type, title, series and values, through `aria-describedby` to a hidden copy the component keeps in sync, since inside a `role="img"` the ECharts container would not be read; your own `aria-describedby` wins. The text is in English, ECharts' default locale: write `option.aria.label.description`, or the `option.aria.label` templates, in your language).
- Properties: `option` (the `EChartsOption`; assigning re-renders with `notMerge`), `resolvedTheme`, `resolvedPalette` (`tokens` only when the tokens were found), `chart` (read-only: the ECharts instance, for exporting with `getDataURL()` or `renderToSVGString()` under `renderer="svg"`, `dispatchAction` and events other than the click; `null` before the first render and while disconnected, and a new instance whenever `theme`, `palette` or `renderer` rebuild the chart, so read it when you need it instead of keeping it).
- Events: `ark-chart-click` with the ECharts params in `detail`.
- Hooks: the chart container (`[part="canvas"]`) carries `data-ark="chart"` and the `testid` as `data-testid`; the hidden description copy, only with a name and `option.aria`, carries `data-ark="chart-description"` and `<testid>-description`.
- Size: the chart takes the width of its container and the height of the `height` attribute. In a container that shrinks to its content (a flex item, a centered layout) a block with no width of its own collapses to a few pixels, so give the host a `width` there. When the chart renders inside a parent that is `display: none` (a closed tab, a collapsed section), ECharts cannot measure it and logs `Can't get DOM width or height` once; with `auto-resize` (the default) it redraws at the right size as soon as the parent shows.

### Engine

- `createChart(container, { option, theme?, palette?, renderer?, autoResize? })` → `{ chart, setOption(option, { notMerge }), setTheme(theme), setPalette(palette), resize(), resolvedTheme(), resolvedPalette(), destroy() }`; `autoResize` (default `true`) resizes the chart with the container.
- `resolveChartTheme(theme, element)`.
- `resolveTokenColors(tokens, { theme?, element? })` → `{ [token]: "rgba(...)" }`: the colors of `--ark-color-*` tokens (names without the prefix: `success`, `danger`, `fg`, `surface-muted`) in sRGB, ready for the `option`, so a series can carry a given intent while `palette="tokens"` hands the intents out in a fixed order. `theme` (default `auto`, the `color-scheme` of `element`) picks the side, and `element` (default `document.body`) is where they are read, so a brand override on part of the page applies there. A name that is not a token comes back as `""`; outside the browser or without the tokens CSS on the page the result is `null`, as `palette="tokens"` falls back to `default`. Read the colors again when the theme changes (`ark-chart`'s `resolvedTheme`).
- Types: `ArkChartOptions`, `ArkChartTheme`, `ArkChartRenderer`, `ArkChartInstance`, `ArkTokenColorOptions`, `EChartsOption` (re-exported).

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
