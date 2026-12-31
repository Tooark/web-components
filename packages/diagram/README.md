# @tooark/diagram

[![npm](https://img.shields.io/npm/v/@tooark/diagram?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/diagram)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

`<ark-diagram>`: nested zones, nodes and edges drawn in SVG as a Custom Element, with a step highlight, selection by mouse and keyboard, and a generated text description — plus the imperative engine for use without the element. No third-party dependency.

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

The `@tooark/diagram` package provides:

- `ark-diagram`, a viewer: zones that nest (account › region › network › subnet), nodes with a label, a second line and an icon or a short text tag, and edges with a label, a route and arrows, all at the coordinates of a `spec` you pass as a JS property; the SVG scales to the host's width and keeps the `spec`'s aspect ratio;
- `highlight`, one step of a walkthrough: the ids it lists light up (an animated dot runs along each lit edge) or are marked as failed, and the rest fades;
- `interactive`: nodes become buttons with one Tab stop, arrow keys, Home/End, Enter/Space to select and Esc to clear, and with `selectable-edges` the connections too (the line or its label); `ark-select` and `ark-hover` tell the app;
- `edge-routing`: straight lines (the default) or right-angle lines, for the whole diagram, with each edge free to say its own;
- accessibility from the start: without `interactive` the diagram is one image (`role="img"`) described by a generated text (zones, nodes, connections and the highlight state); with it, each node is named by its label and zone path and described by its state and by its connections, with the direction of each one;
- colors from CSS variables (`--ark-diagram-*`) over the `--ark-color-*` tokens, so light and dark follow the page with no stylesheet to import;
- narrow screens, all of it opt-in: `min-scale` stops the drawing from shrinking until its text cannot be read, and the element scrolls sideways instead; `follow-highlight` brings the lit nodes into view; `label-lines` wraps a long node name; `clearable` clears the selection by touch;
- `createDiagram(container, options)`, the same drawing without the element.

Out of this version: dragging, connecting and resizing (an editor), automatic layout (right-angle routing only places the corners between fixed boxes), zoom and pan, export. The `spec` carries stable ids and absolute coordinates, so an app can compute the layout before handing it over: with a layout library, keep the ids stable, turn centers into corners (see `x`/`y` below) and put the points of each route in `points`.

The component is meant for drawings a person reads, up to a few hundred items. In Chromium, 200 nodes and 400 edges take about 0.2 s to draw, and each step of the highlight a few milliseconds; with thousands of nodes the first drawing takes several seconds.

---

## 🔧 Installation

```bash
pnpm add @tooark/diagram
```

---

## ⚙️ Configuration

Register the element once (browser only). The package injects its own small stylesheet on first use (`<style id="ark-diagram-styles">`, every selector inside `:where()`, so any rule of yours wins); the colors read the `--ark-color-*` tokens when the page has them (`@tooark/web-components/styles.css` or `@tooark/core/styles.css`) and fall back to a built-in light/dark pair otherwise:

```ts
import { registerTooarkDiagram } from "@tooark/diagram";

registerTooarkDiagram();
```

In React, Vue or Angular use the wrapper in the subpath of each package (`@tooark/react/diagram`, `@tooark/vue/diagram`, `@tooark/angular/diagram`), which registers the element for you. The tag also works directly. In plain JavaScript and in Angular the order does not matter: a `spec` or `highlight` assigned before this call is applied when the element upgrades. In React and Vue, call it before the app mounts: on a tag that is not registered yet they write the `spec` as text, and nothing is drawn. On a server-rendered page, where the registration waits for the hydration, use the wrapper (or, in Vue, `:spec.prop`, which works in any order).

Under a Content-Security-Policy that blocks inline styles, the injected `<style>` is not applied. Serve the same CSS yourself: write `diagramCss` (exported) to a file at build time and link it with `id="ark-diagram-styles"` (`DIAGRAM_STYLE_ID`); the package skips the injection when an element with that id is already on the page.

---

## 📦 Components

### `ark-diagram`

- `spec` (JS property): `{ width, height, zones?, nodes, edges? }`. Coordinates are absolute, in `viewBox` units (`0 0 width height`); `x`/`y` is the top-left corner; from a center, `cx - width / 2` and `cy - height / 2`, with `DIAGRAM_NODE_SIZE` for a node without a size of its own.
  - **Zone**: `{ id, label, x, y, width, height, parent?, category?, description? }`. `parent` (a zone id) gives the hierarchy to the accessible text and draws this zone over that one. Zones without `parent` are drawn in list order: list the outer ones first, or let `inferDiagramZones(spec)` fill in the `parent` and the `zone` of each node from the coordinates.
  - **Node**: `{ id, label, sublabel?, x, y, width? (128), height? (56), zone?, category?, icon?, tag?, description? }`. A label that does not fit is cut with an ellipsis (with `label-lines` it wraps first); the full text stays in the accessible name and, without `interactive`, in a tooltip. `icon` is an image URL: http(s), a relative path or `data:image/*`, anything else is ignored. `tag` is a short text (at most 4 characters, "ALB", "ECS") in a box with the category color, in place of the `icon`, and it wins when both are given. It is decoration, which screen readers do not read: what it says must be in the `label`, the `sublabel` or the `description` too. Its hook is `diagram-node-tag`.
  - **Edge**: `{ id, from, to, label?, points?, direction? ("forward" | "both" | "none", default "forward"), dashed?, category?, routing?, selectable?, description? }`. Straight (`routing: "straight"`), without `points` it joins the two node centers, cut at each border, and with `points` (`[[x, y], …]`) it goes through them in order in straight lines. Right-angle (`routing: "orthogonal"`), it only has horizontal and vertical segments and leaves and arrives at the middle of a side: two boxes side by side (or one above the other) that share at least half of the smaller one are joined by one straight line in the middle of the shared band; otherwise the edge leaves by the side facing the target and turns twice halfway across the gap, at least 20 units from each border (halfway across a gap narrower than 40). With `points` it goes 20 units out before the first corner (straight to the first point when it lines up with the box), goes through them with one corner between two points that are not aligned (horizontal first), and makes the last corner 20 units from the target. Without `routing` the edge follows the diagram's `edge-routing`, and without `selectable` its `selectable-edges`. The label sits at the middle of the path on a background.
  - What has no id, finite geometry or a valid reference is left out without breaking the rest: an edge to an unknown node is not drawn, a node in an unknown zone has no zone, a repeated id keeps the first.
- `highlight` (JS property): `{ nodes?, edges?, zones?, failedNodes?, failedEdges? }`, arrays of ids. Lit items take the active color (`--ark-diagram-active`, default the primary token) with a thicker outline; failed nodes take the danger color plus a badge with an X, failed edges take that color and dashes shorter than the ones of `dashed`, never color alone. With any id listed, the other nodes and edges fade (`--ark-diagram-dim-opacity`, default `0.35`); zones fade only when the step lists zones.
- Attributes:
  - `selected` — id of the selected node (a string here, not a boolean), drawn with a ring in both modes and named in the generated description without `interactive`. With `interactive`, click, Enter and Space rewrite it and Esc removes it; an id that is not in the `spec` is kept and applies when the node arrives.
  - `interactive` — nodes become `role="button"` with `aria-pressed`, the host `role="group"`. A node is described by its state and by its connections in each direction ("Sends to … Receives from …"), each one with its label, state and `description` (the one of a clickable edge is on its own button); the host, by the zones that are lit or have a `description`. One Tab stop (the selected node, else the first), arrows move to the nearest node in that direction, Home/End to the first/last. Esc clears the selection and is consumed only when there is one: inside an `ark-dialog` the first Esc clears and the second closes the dialog.
  - `selected-edge` — id of the selected edge, drawn in both modes as an opaque casing along the line in the ring color (at least 3:1 against the surface), with the line still visible in the middle. There is one selection: writing `selected-edge` removes `selected`, and the other way around; an element that connects with both (HTML, or properties set before registration) keeps the edge.
  - `selectable-edges` — with `interactive`, the edges are buttons too (`role="button"` with `aria-pressed`, named by the connection, "Load balancer to Application: :8080"): a click on the line (a wide transparent band takes it) or on its label selects, they join the arrow keys (by the middle of the path; the ones that share that point take turns, in `spec` order) after the nodes for Home/End, and focus shows a dashed band along the line. An edge with `selectable` in the `spec` wins over the attribute either way. Two edges back and forth between the same nodes lie on top of each other, and the mouse only reaches the one above: give one of them `points`, or use a single edge with `direction: "both"`.
  - `clearable` — with `interactive`, choosing the selected item again (click, Enter or Space) clears the selection, and so does a click on the empty area; `ark-select` comes with `id: null`, as with Esc. It is the way out on a touch screen, which has no Esc.
  - `edge-routing` — `straight` (default) or `orthogonal` (right-angle lines), for the edges without their own `routing`.
  - `no-flow` — no animated dot on lit edges. The dot also stops under `prefers-reduced-motion`, and with `--ark-diagram-flow-duration: 0ms`. It never stops by itself: a page that lights edges needs a pause button (WCAG 2.2.2), as in the walkthrough below.
  - `theme` — `auto` (default, follows the page's `color-scheme`), `light` or `dark`.
  - `min-scale` (property `minScale`) — the smallest scale of the drawing: with `0.8` it is never narrower than 80% of the `width` of the `spec`. Where it does not fit, the element scrolls sideways and, without `interactive`, takes a Tab stop, so that the arrow keys can scroll it; where it fits, nothing changes. Without the attribute the drawing shrinks until it fits. See "On a narrow screen" below.
  - `follow-highlight` (property `followHighlight`) — with `min-scale`, a new `highlight` scrolls the element, never the page, to the lit nodes: all of them when they fit together, else as many as fit from the first one in the list. No animation under `prefers-reduced-motion`.
  - `label-lines` (property `labelLines`) — how many lines the `label` of a node may take before it is cut (default `1`), as far as the height of the node goes: two, plus the `sublabel`, in the default height of 56.
  - `lang`, `locale-json` — language of the default name and of the generated description (`en`, `pt`, `es`, also with a region, or `custom`, which starts from English; without `lang`, the default of `setArkLocale()`), and a JSON that replaces those texts key by key over any of them.
  - `aria-label` / `aria-labelledby` — the diagram's name; without them, "Diagram" in the element's language. A `role` or an `aria-describedby` of yours stays as it is.
  - `testid`.
- Properties: `spec`, `highlight`, `selected`, `selectedEdge`, `interactive`, `selectableEdges`, `edgeRouting`, `noFlow`, `theme`, `localeJson`, `resolvedTheme` (read-only), `focusNode(id)` (focuses a node with `interactive`; `false` when it does not exist), `focusEdge(id)` (focuses a clickable edge; `false` when it does not exist or is not clickable).
- Events (`bubbles`, `composed`): `ark-select`, only with `interactive`, with `detail: { id, kind }` (`kind` is `node` or `edge`) when the user selects a node or an edge (`id: null` when Esc clears, with the `kind` of what was cleared; `selected` or `selected-edge` is already updated), never for a change made by the app or for the item already selected; `ark-hover` with `detail: { id, kind }` when the item under the pointer changes (nodes in both modes, edges when clickable) or the item with the focus, with `interactive` (both `null` when none). A controlled app writes the id back by its `kind`: `selected` for a node, `selectedEdge` for an edge. The menu and the command palette also emit `ark-select`: in a listener on an ancestor, check `event.target`.
- Hooks: `data-ark="diagram"` on the `<svg>` (with the `testid` as `data-testid`), and `diagram-zone`, `diagram-node`, `diagram-edge`, `diagram-edge-label`, `diagram-flow`, `diagram-description` and, for the texts of the buttons with `interactive`, `diagram-item-descriptions` on the parts (with `<testid>-<part>`). Zones, nodes, edges, labels and dots carry the `spec` id in `data-id`: `[data-ark="diagram-node"][data-id="db"]`. Zones, nodes and edges carry the highlight in `data-state` (`active`, or `failed` on nodes and edges) and the category in `data-category`; the selected node or edge, `data-selected`.
- Colors: `category` is your own name (letters, numbers and hyphen) and takes its color from the CSS variable `--ark-diagram-category-<name>` that you define; the seven intents (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`) work without CSS (`warning` takes the color of its focus ring: the yellow itself does not reach 3:1 on a light background). The category is only a color: when it says something the reader needs, write it in the `sublabel` or in the `description` too. Other variables, each with a default over the tokens: `--ark-diagram-zone-bg`, `--ark-diagram-zone-border`, `--ark-diagram-node-bg`, `--ark-diagram-node-hover-bg`, `--ark-diagram-node-border`, `--ark-diagram-node-fg`, `--ark-diagram-node-muted`, `--ark-diagram-edge`, `--ark-diagram-edge-label-bg`, `--ark-diagram-active`, `--ark-diagram-failed`, `--ark-diagram-selected`, `--ark-diagram-dim-opacity`, `--ark-diagram-flow-duration`.
- Size: the host is a block with the width of its container; the height follows the `spec`'s aspect ratio. In a container that shrinks to its content, give the host a `width`.
- More colors and lines, each with a default too: `--ark-diagram-zone-dash` (the dashes of the zone outline, `5 4`; `none` draws it solid), `--ark-diagram-zone-fg` (the zone name) and `--ark-diagram-tag-fg` (the text of the `tag`, in the surface color). With a category of yours, check that text against its color: it needs 4.5:1.

### Engine

- `createDiagram(container, { spec?, highlight?, selected?, selectedEdge?, interactive?, selectableEdges?, edgeRouting?, flow? (true), theme?, labels?, testid?, onSelect?, onHover? })` → `{ svg, descriptionId, setSpec, setHighlight, setSelected, setSelectedEdge, setInteractive, setSelectableEdges, setEdgeRouting, setFlow, setTheme, setLabels, setTestId, resolvedTheme(), focusNode(id), focusEdge(id), destroy() }`. It draws the `<svg>` and the hidden descriptions into `container` and gives the container no role or name: give it a name, `aria-describedby={instance.descriptionId}` and `role="img"`, or `role="group"` with `interactive`.
- `resolveDiagramLabels(lang, localeJson?)`, `isSafeIconUrl(url)`, `DIAGRAM_NODE_SIZE`, `diagramCss` and `DIAGRAM_STYLE_ID`.
- Types: `ArkDiagramSpec`, `ArkDiagramZone`, `ArkDiagramNode`, `ArkDiagramEdge`, `ArkDiagramEdgeDirection`, `ArkDiagramEdgeRouting`, `ArkDiagramItemKind`, `ArkDiagramHighlight`, `ArkDiagramSelectDetail`, `ArkDiagramHoverDetail`, `ArkDiagramLabels`, `ArkDiagramLang`, `ArkDiagramTheme`, `ArkDiagramOptions`, `ArkDiagramInstance`.

The attributes for narrow screens and touch are options with setters here: `clearable` / `setClearable`, `labelLines` / `setLabelLines`, `minScale` (`null` for no limit) / `setMinScale` and `followHighlight` / `setFollowHighlight`. With `minScale` the `container` is what scrolls: it gets `data-ark-scrolls` and, while the drawing overflows with no button inside, `tabindex="0"` (one of yours stays as it is). `destroy()` takes both away.

`inferDiagramZones(spec)` returns a copy of the `spec` with the `parent` of each zone and the `zone` of each node filled in from the coordinates: the smallest zone that contains the whole box. What you declare wins, `""` keeps an item out of every zone, and two zones that only cross are not nested. Call it when the data changes, not on every render (`useMemo` in React, `computed` in Vue): a new `spec` draws the diagram again.

---

## 📝 Usage examples

### A network walkthrough

```ts
import { registerTooarkDiagram } from "@tooark/diagram";

registerTooarkDiagram();
const diagram = document.createElement("ark-diagram");
diagram.setAttribute("aria-label", "Request path");
diagram.spec = {
  width: 640,
  height: 300,
  zones: [
    { id: "vpc", label: "Main network", x: 160, y: 20, width: 460, height: 260, category: "info" },
    { id: "public", label: "Public subnet", x: 180, y: 60, width: 200, height: 200, parent: "vpc", category: "success" }
  ],
  nodes: [
    { id: "internet", label: "Internet", x: 10, y: 120 },
    { id: "lb", label: "Load balancer", sublabel: "HTTPS :443", x: 200, y: 120, zone: "public" },
    { id: "app", label: "Application", x: 440, y: 120, zone: "vpc", category: "primary" }
  ],
  edges: [
    { id: "e1", from: "internet", to: "lb", label: "0.0.0.0/0" },
    { id: "e2", from: "lb", to: "app", label: ":8080" }
  ]
};
document.body.append(diagram);

const steps = [
  { text: "Step 1 of 2: the request reaches the load balancer.", nodes: ["internet", "lb"], edges: ["e1"] },
  { text: "Step 2 of 2: the load balancer picks the application.", nodes: ["lb", "app"], edges: ["e2"] }
];
const status = document.querySelector("#step")!; // <p id="step" role="status"></p>
let current = 0;
function show(): void {
  diagram.highlight = steps[current];
  status.textContent = steps[current].text;
}
show();
document.querySelector("#next")!.addEventListener("click", () => {
  current = (current + 1) % steps.length;
  show();
});
const pause = document.querySelector("#pause")!; // <button id="pause" aria-pressed="false">Pause the animation</button>
pause.addEventListener("click", () => {
  diagram.noFlow = !diagram.noFlow;
  pause.setAttribute("aria-pressed", String(diagram.noFlow));
});
```

The `role="status"` is what tells screen readers that the step changed; an app that has `@tooark/core` can call `announce(text)` instead.

### Selecting a node or a connection

```ts
diagram.setAttribute("interactive", "");
diagram.setAttribute("selectable-edges", ""); // the connections can be clicked too
diagram.setAttribute("edge-routing", "orthogonal"); // right-angle lines
diagram.addEventListener("ark-select", (event) => {
  const { id, kind } = (event as CustomEvent<{ id: string | null; kind: "node" | "edge" | null }>).detail;
  showDetails(kind, id); // the app decides what a selected node or edge means
});
diagram.selected = "app"; // from the app: no event
diagram.selectedEdge = "e2"; // one selection: this removes `selected`
```

An edge can say its own: `{ id: "e3", from: "lb", to: "app", routing: "straight", selectable: false }` stays straight and not clickable in a right-angle diagram with `selectable-edges`.

A touch screen has no Esc to clear the selection, and touching the selected node again emits nothing. Turn on `clearable`, so that this second touch clears it, or offer a button that does. When the selection opens a drawer with the details, clear it as the drawer closes, so that the same node opens the drawer again:

```ts
clearButton.addEventListener("click", () => {
  diagram.selected = null;
  diagram.selectedEdge = null;
});
drawer.addEventListener("ark-close", (event) => {
  // The `ark-close` of a component inside the drawer reaches the drawer too.
  if (event.target === drawer) diagram.selected = null;
});
```

### On a narrow screen

By default the whole drawing shrinks to the width it has. On a phone, 328 px are left for a drawing 900 units wide, and the node names, of 13 px, show at 4.7 px. `min-scale` stops the shrinking, and from there on the element scrolls sideways:

```html
<ark-diagram aria-label="Request path" min-scale="0.8" follow-highlight label-lines="2"></ark-diagram>
```

- With `0.8` those names have 10.4 px, and with `1` the whole 13 px, with more to scroll. Where the drawing fits, the attribute changes nothing.
- `follow-highlight` brings the nodes of each step into view, so that a walkthrough does not light something off screen.
- A finger moves the drawing sideways and the page up and down. On paper nothing scrolls: the drawing fits the page.
- A name that is still cut only shows whole in the tooltip of a mouse, without `interactive`. For touch, give the node more `width`, let the name wrap (`label-lines`) or, with `interactive`, show the whole name on `ark-select`.
- While it scrolls, what goes past the `width` or the `height` of the `spec` by more than 8 units is cut: keep the zones and the points of each route inside them.

### Your own categories

```css
ark-diagram {
  --ark-diagram-category-network: light-dark(#7c3aed, #a78bfa);
  --ark-diagram-category-database: light-dark(#be185d, #f472b6);
}
```

### A blocked connection

`failedEdges` belongs to one step. For a connection that is blocked in every step, put the state in the `label` (screen readers hear it), the color in a category of yours and a prefix in the `id`, which lets the CSS reach the line, the label and the dot:

```ts
const edge = { id: "blocked-app-db", from: "app", to: "db", label: "blocked", category: "blocked", dashed: true };
```

```css
ark-diagram {
  --ark-diagram-category-blocked: var(--ark-color-danger, #dc2626);
}
ark-diagram [data-ark^="diagram-edge"][data-id^="blocked-"] {
  opacity: 1;
  --ark-diagram-active: var(--ark-diagram-category-blocked);
}
ark-diagram [data-ark="diagram-flow"][data-id^="blocked-"] {
  display: none;
}
```

With a port in the label, write both: `":5432, blocked"`. If the app uses `failedEdges` too, pick a color other than the danger one, so that the two states do not look the same.

### The engine without the element

```ts
import { createDiagram } from "@tooark/diagram";

const host = document.querySelector<HTMLElement>("#map")!;
const instance = createDiagram(host, { spec, highlight, theme: "auto" });
host.setAttribute("role", "img");
host.setAttribute("aria-label", "Network map");
host.setAttribute("aria-describedby", instance.descriptionId);
instance.setHighlight(nextStep);
instance.destroy();
```

---

## 📋 Dependencies

Installed automatically; the package has no peer dependency.

| Package                                                          | Version | Description                                               |
| ---------------------------------------------------------------- | ------- | --------------------------------------------------------- |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.14.1 | Design tokens (colors, sizes, motion) and primitive types |
| [`tslib`](https://www.npmjs.com/package/tslib)                   | ^2.9.1  | TypeScript runtime helpers                                |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/diagram` is released in lockstep with every other `@tooark/*` package.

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
