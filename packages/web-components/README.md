# @tooark/web-components

[![npm](https://img.shields.io/npm/v/@tooark/web-components?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/web-components)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

The native Custom Elements (`ark-*`) of the Tooark design system, styled with Tailwind v4 on top of design tokens — accessibility, keyboard support and motion built in, one stylesheet, no framework required.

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

The `@tooark/web-components` package provides:

- 67 elements: buttons and toggles, form fields (input, textarea, select, combobox, checkbox, radio, switch, file input, datepicker, key/value editor), overlays on the Popover API (dialog, drawer, menu, popover, tooltip, command palette, toaster), layout (card, tabs, accordion, split pane, carousel), data (data view as table or cards, pagination, tree), feedback (alert, badge, progress, spinner, skeleton, empty, status dot) the calendar/clock/scheduler family, relative time (`ark-time`) and a read-only code block (`ark-code-block`);
- light DOM: components never move or wrap your children; the host is the control or container;
- `styles.css` is the only stylesheet you need: tokens, motion presets and component styles, all prefixed (`ark:*`, `--ark-*`), with no global reset;
- themes by `color-scheme` (`theme="light|dark"` per element), sizes `xs…xl`, intents `primary…neutral`, `rounded`;
- events as `CustomEvent`s (`change`, `ark-change`, `ark-select`, …), `testid` forwarded as `data-testid` on every internal part for E2E.

---

## 🔧 Installation

```bash
pnpm add @tooark/web-components   # brings @tooark/core and @tooark/tokens as its own dependencies
```

Those dependencies are transitive: with pnpm (isolated `node_modules`) your code cannot import them. When it imports `toast` or `announce` from `@tooark/core` (as in the examples below), install the core too:

```bash
pnpm add @tooark/web-components @tooark/core
```

Using React, Vue or Angular? Install `@tooark/react`, `@tooark/vue` or `@tooark/angular` instead: they depend on this package, add typed wrappers and re-export `toast`.

**Browsers:** Chrome and Edge 123, Firefox 128 and Safari 17.5 (macOS and iOS), or newer. [What is missing below that](https://github.com/Tooark/web-components#browser-support).

---

## ⚙️ Configuration

Import the stylesheet once and register the elements before using them:

```ts
import { registerTooarkComponents } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

registerTooarkComponents(); // idempotent
```

A JS property assigned to a raw tag before this call is applied when the element upgrades, so in plain JavaScript and in Angular (`[options]`) the order does not matter. React and Vue write text on a tag that is not registered yet, and a list, an object or a function is lost: there, call it before the app mounts. The READMEs of [`@tooark/react`](https://www.npmjs.com/package/@tooark/react) and [`@tooark/vue`](https://www.npmjs.com/package/@tooark/vue) have the way out for a server-rendered page, where the registration waits for the hydration.

**Smaller bundles: `registerTooarkElements`.** `registerTooarkComponents()` registers every element, so the bundle carries all of them, used or not: about 565 kB minified and before compression (133 kB gzip), `@tooark/core` not counted. `registerTooarkElements` registers only the classes you pass, and what each one creates inside or coordinates (the items of a menu, the input and calendar of a datepicker): about 20 kB for `ArkButton`, 31 kB for `ArkButton` and `ArkDialog`.

```ts
import { ArkButton, ArkDialog, registerTooarkElements } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

registerTooarkElements(ArkButton, ArkDialog); // the ones your page writes
```

The stylesheet does not shrink with it: it is one file for every component, about 128 kB minified (19 kB gzip).

Declare the page's `color-scheme` to pick the theme (`light`, `dark` or `light dark` to follow the system); set `theme="light|dark"` on an element to force one side, and `lang="en|pt|es"` on the elements that show text; a tag with a region (`pt-BR`, `es-419`) uses its base language. `locale-json` replaces strings key by key over the language of `lang` (`lang="pt" locale-json='{"close":"Sair"}'`), and `lang="custom"` starts from English. To set the language once for the app, call `setArkLocale("pt-BR")` from `@tooark/core`: every element without its own `lang` follows it, mounted ones included.

On an iPhone, Safari zooms the page in when a field with letters under 16 px gets the focus. One line of your CSS avoids it, `--ark-field-font-min: 16px` in `:root` inside `@media (pointer: coarse)`; it is in the root README, with the other options for [fields on a phone](https://github.com/Tooark/web-components#fields-on-a-phone).

Two cases need a line in your app, both in the [root README](https://github.com/Tooark/web-components#theming-and-design-tokens): a global reset, or the base styles of Tailwind v3, goes into `@layer base.app`, because CSS outside any layer beats the components; and a production build with Vite 8 only honors `theme` on an element with `css: { lightningcss: { exclude: Features.LightDark } }`.

---

## 📦 Components

- `ark-accordion` / `ark-accordion-item` — Sections that open and close: each item builds its own heading with a `<button aria-expanded>`, `slot="actions"` outside the button, the other children are the panel; one open at a time or `multiple`, arrows/Home/End between the headers, `ark-toggle` with `{ open, value }`.
- `ark-alert` — Alert/banner: the host is the box in the intent's soft color, your children are the message (free text or elements), `slot="icon"` left, `slot="action"` right, `heading`, `dismissible` with animated exit, `live` region (`status`/`alert`).
- `ark-avatar` — Avatar (`role="img"` named by `name`): initials from `name`, `src` image that falls back to the initials on load error, `size`, `shape` circle/square, custom `color`, `variant` soft/solid.
- `ark-badge` — Short status/category label: intents, `soft`/`solid`/`outline`, `xs`–`md`, `rounded`, custom `color` via `color-mix`. The host is the badge; icon and text stay as its children.
- `ark-breadcrumb` / `ark-breadcrumb-item` — Breadcrumb trail: the `navigation` landmark, items with a stretched link and a cancelable `ark-navigate`, the current page with `aria-current="page"` (the last item by default), separators out of the reading order.
- `ark-button` — Intents, sizes, style variants (solid/outline/ghost/soft), `rounded` (up to `full`), `loading`/`icon-only`/`full-width` states, `status` feedback (success/error glyph + announcement), link mode (`href`), forms (`type="submit"` is the form's default button, so Enter in its text fields submits).
- `ark-button-group` — Group of `ark-button`s (`role="group"`): joined by default (one outline, a divider between the buttons) or `spaced`; `orientation`, `full-width`; `variant`/`intent`/`size`/`rounded`/`theme`/`disabled` apply to every button. A split button is this group plus an `ark-menu`.
- `ark-calendar` — Inline month grid (MUI DateCalendar-style): localized, WAI-ARIA keyboard navigation, motion, month/year views from the title and colored events (`dots`/`count`/`list`).
- `ark-card` — Card: the host is the box (`surface`, `border`, `rounded`) and a grid: `heading` (h2) or `slot="header"` with `slot="actions"` on the top row, unslotted children as the body, `slot="footer"` last with a divider; `padding` none–lg.
- `ark-carousel` — Native CSS scroll snap (touch/trackpad scroll natively, mouse drag emulated), autoplay, loop, dots and arrows. Slides stay as your direct children.
- `ark-checkbox` — Checkbox drawn by the component (`role="checkbox"` button + hidden native input for forms and `<fieldset disabled>`): `checked`, `indeterminate`, `label`/`aria-label`/free children as the label, `helper` hint below it, sizes, intents. Emits `change`.
- `ark-clock` — Time selection with scrollable digital columns (hours/minutes/seconds), 24h/12h, minute step, localized.
- `ark-code-block` — Read-only code block from `code` (text, never HTML), with optional line numbers, highlighted lines, wrap, max height, file name and copy; highlighting comes from a `highlight` function (`@tooark/code/highlight` builds one from lezer parsers, without bringing CodeMirror into the bundle). Inside a flex or grid item of yours, that item needs `min-width: 0` (a grid column, `minmax(0, 1fr)`), or a long line makes the page scroll sideways on a phone.
- `ark-color-swatches` — Color palette as a `radiogroup`: swatches from `colors` (`{ name, value }[]`, JSON attribute or JS property), `value`, arrows navigate, `disabled`, `size`. Emits `change` with the value.
- `ark-command-item` — Command palette item (the host is the `role="option"`): free children, `slot="trailing"` for a shortcut, `value`, `group`, `label` (filter text), `disabled`. Emits `ark-select`.
- `ark-combobox` — Field with search and list (WAI-ARIA combobox): typing filters the options (case and accent insensitive) and the value can only be one of them; arrows, Enter, Esc, `clearable`, `mode="server"` with `ark-query`, a hidden input for the form, `change` with `{ value, option }`.
- `ark-command-palette` — Command palette on the Popover API: search field (an `ark-input` of its own), `ark-command-item` children grouped and filtered (`filter`) or searched by the app (`ark-query`), arrows + Enter, `hotkey` (`/`, `mod+k`), `hint` and `busy` for the empty message. Emits `ark-select`, `ark-query`, `ark-open`, `ark-close`.
- `ark-copy-button` — Copy button: extends `ark-button` (same variants, sizes, `icon-only`, forms, hooks); copies `value` or the `for` element, swaps the icon for a check and the text/`title` for "copied" for `feedback-ms`, announces it. Emits `ark-copy`.
- `ark-data-view` — Records as a table or as cards from `rows` + `columns` (JS properties): `view` auto by the component's own width, search, sortable headers, pagination, `client`/`server` mode, custom cell `render`, opt-in `selectable`/`reorderable`/`clickable`. Emits `ark-query-change`, `ark-row-click`, `ark-selection-change`, `ark-reorder`.
- `ark-datepicker` — Date/time picker composing `ark-input` + `ark-calendar` + `ark-clock`: `mode` datetime (default)/date/time, inline or `input` mode with field + popup, localized formatting, typed input parsing, forms (Enter in the field submits once the popup is closed).
- `ark-dialog` — Modal dialog on the Popover API (top layer, `::backdrop` scrim, no portal): the host is the panel, your children are the body, `slot="footer"` is the footer; header from `label`, focus trap, Esc/scrim, `sm`–`xl` or `full`.
- `ark-drawer` — Drawer anchored to an edge: `overlay` (Popover API, scrim, focus trap, Esc) or `inline` (in the page flow, e.g. a bottom console); `side`, `size` preset or CSS length, header from `label` with a `slot="actions"` row, `slot="footer"`, slide with the `sheet` easing. Emits `ark-open`/`ark-close`.
- `ark-empty` — Empty state: dashed box with a dimmed `slot="icon"`, `heading` (h3), `description` and an optional `slot="action"` button; children stay in place, ordered by CSS.
- `ark-file-input` — File field with the `ark-input` grid (label, helper/error): hidden native `<input type="file">` for forms, drop zone with `dragover` highlight, keyboard-accessible choose button, list of selected names, `accept`/`multiple`, `directory` for a whole folder. Emits `change` with the files and announces them.
- `ark-input` — Standardized text field: label, helper/error with aria, prefix/suffix via `slot`, password `reveal`, native attributes passed through, sizes, intents, `rounded`.
- `ark-kbd` — Keyboard key: the host is the key (mono, border, `surface-muted`, bottom edge) around your text; `size`.
- `ark-kv-editor` — Key/value editor: rows `{ id, key, value, enabled }` (JS property) to enable, edit, delete and add, optional `types`/`secret`/`description` columns, bulk mode as `key:value` lines or JSON, opt-in `valueField` for a value cell of your own. Composes other ark-\* controls. Emits `change`, `ark-add`, `ark-delete`.
- `ark-mark` — Scope mark: one of ten shapes (`circle`, `square`, `triangle`, `diamond`, `star`, `hexagon`, `cross`, `pentagon`, `moon`, `asterisk`) in a `color`, color and shape together so identity never relies on color alone; `size`, `label`.
- `ark-menu` — Dropdown/context menu on the Popover API (`role="menu"`, `popover="auto"`): anchored to a trigger by `for`, `align`/`direction` with flip, keyboard, `openAt(x, y)`; items stay as children. Emits `ark-select`.
- `ark-menu-item` — Menu item (the host is the item): free children, `slot="trailing"`, `disabled`, `intent`, `checked` (checkbox item), `divider`, `static` (non-interactive content).
- `ark-menu-group` — Labelled group of menu items (`role="group"`, named by its own label); the menu's arrows cross groups.
- `ark-nav` — App navigation (`role="navigation"`): `sidebar` (collapses to an icon rail or, with `collapsible="hidden"`, to the logo alone), `navbar` or `tabbar` (mobile bottom tabs); `slot="header"`/`slot="footer"` ordered by CSS, `value` marks the current item, `size`/`intent` propagated. Emits `ark-collapse`.
- `ark-nav-group` — Navigation section (`role="group"` named by `label`): plain heading, or an `expandable` button (`open`, `aria-expanded`) that shows and hides the items; a separated band in the rail, inline items in the bars. Emits `ark-toggle`.
- `ark-nav-item` — Navigation item (the host is the row): `href` → a real stretched `<a>` (Ctrl+click, new tab), `label`, `slot="icon"`, `slot="trailing"`, `current` (`aria-current`), `disabled`, `divider`; without `href` a `role="button"`. Emits cancelable `ark-navigate`.
- `ark-otp-input` — One-time code (e-mail confirmation, 2FA): a single `<input autocomplete="one-time-code">` over `length` boxes, so paste and the phone's SMS suggestion fill it and a screen reader reads one field; `type` (`numeric`/`alphanumeric`), `name`. Emits `ark-complete`.
- `ark-pagination` — Pagination (`role="navigation"`): range summary, optional page-size select (`page-sizes`), page strip with ellipses, previous/next; `page`/`page-size`/`total` rewritten on click, localized, announced. Emits `ark-page-change`.
- `ark-popover` — Anchored panel of free content (a glossary entry with a link) on the Popover API (`popover="auto"`): the trigger of id `for` gets `aria-expanded`/`aria-controls`, a non-modal `role="dialog"` that takes the focus and gives it back; `side`, `trigger="hover"`. Emits `ark-open`/`ark-close`.
- `ark-progress` — Progress bar (`role="progressbar"` on the host): `value`/`max` with token-driven width transition, `show-value`, `indeterminate` loop exempt from reduced motion, `label`, sizes, intents.
- `ark-radio` — Radio drawn by the component (`role="radio"` button + hidden native input): groups by `name` in the same form, one tab stop per group, arrows move and check, `label`/children as the label, `helper` hint. Emits `change` on the one checked.
- `ark-radio-group` — Group of `ark-radio`s (`role="radiogroup"`): `value` synced with the checked radio, own legend (`label`), `helper`/`error-message`, `orientation`, `required`; `name`/`size`/`intent`/`theme`/`disabled` apply to every radio. Emits one `change`.
- `ark-scheduler` — Scheduler with `week`/`day` views (time grid with overlap resolved into columns), plus `month` and `agenda`; colored, clickable events.
- `ark-select` — Native `<select>` styled like `ark-input`: label, helper/error with aria, `placeholder`, options from data (`options` JSON attribute or JS property, `group` → `<optgroup>`), sizes, intents, `rounded`.
- `ark-shape-picker` — Shape picker as a `radiogroup`: the ten `ark-mark` shapes (or the ones `shapes` lists) drawn in `color`, `value`, arrows navigate, localized shape names, `disabled`, `size`. Emits `change` with the shape.
- `ark-skeleton` — Loading placeholder: the host is the block (`.ark-skeleton`, `aria-hidden`), sized by your class/style; `rows` renders bars, `animated` opts into the shimmer (a sweeping highlight), `rounded`.
- `ark-slider` — Slider (WAI-ARIA slider): one `role="slider"` thumb, or two with `range`, with arrows, PageUp/PageDown, Home/End and drag; `min`/`max`/`step`, `label`, `show-value`, `marks`, `format`, hidden inputs with `name`. Emits `input` and `change`.
- `ark-spinner` — Standalone loading indicator (`role="status"`): the button's spinner SVG on `.ark-animate-spin` (keeps spinning under reduced motion), screen-reader label by `lang` or `label`, `size`, optional `intent` (inherits the text color otherwise).
- `ark-split-pane` — Resizable panels: your children are the panels, the handles are the component's own nodes at the end of the host; `direction`, `sizes` (percentages, rewritten on every change), `data-min`/`data-max` per panel, keyboard and pointer-capture drag. Emits `ark-resize`.
- `ark-status-dot` — Status dot: the host is the circle in the intent color (default `neutral`); `label` makes it a named `role="img"`, without it it is decorative; `size`. Static, never pulses.
- `ark-step` — Step of an `ark-stepper`: a button with the indicator (number, check on `status="complete"`, "!" on `error`, a dot in `variant="dots"`) and the `label`; your children are a description.
- `ark-stepper` — Step indicator with navigation (`role="group"`): `value` is the current index, click/arrows/Home/End select with one tab stop, each step named "Step 3 of 7: VPC"; opt-in `linear`, `controls`, `autoplay-ms`. Emits `change` with `{ value, previous }` and announces.
- `ark-switch` — Accessible on/off switch (`role="switch"`): optional ON/OFF text and ✓/✕ icons, intents, children as a clickable label before or after the track (`label-position`), `helper` hint, form participation via hidden checkbox.
- `ark-tab` — Tab item (`role="tab"`, the host is the control): free children, `disabled`, `controls`, `closable` and `dirty` in the editor variant. Emits `ark-close`.
- `ark-tab-panel` — Opt-in panel of a tab strip, after the `ark-tabs` (or linked by `for`): shown for the active tab, `role="tabpanel"` named by the tab.
- `ark-tabs` — Tab strip (`role="tablist"`): `underline`/`chips`/`editor`, roving tabindex with arrows/Home/End, `slot="actions"` at the end, `change` with the active value. Panels stay with the app, or go in `ark-tab-panel`.
- `ark-textarea` — Multi-line field with the `ark-input` grid: `rows`, `autosize` (native `field-sizing`, JS fallback) up to `max-rows`, `monospace`, `resize`, helper/error with aria, sizes, intents, `rounded`.
- `ark-time` — Date and time through `Intl`: relative to now ("3 minutes ago", "yesterday") and updating itself, or absolute (`date`, `time`, `datetime`); a `<time datetime>` with the full date as `title`.
- `ark-timeline` — Timeline: the host is the list (`role="list"`) of your `ark-timeline-item` children; the line between the markers stops at the last one.
- `ark-timeline-item` — Event of a timeline (`role="listitem"`): a marker in the `intent` color (or your `slot="icon"`), `heading`, `datetime` shown by an `ark-time` (`time-format`), your children as the description.
- `ark-timer` — Timer (`role="timer"`): counts down from `duration` or to a `deadline` and stops at zero with `ark-expire`, or counts up; `running`, `warn-at` (color), `announce-at` (spoken milestones). Emits `ark-tick`.
- `ark-toaster` — Sonner-style toasts: programmatic API, positions, rich colors, actions, animated enter/exit, localized close button.
- `ark-toggle` — Pressed-state button (`aria-pressed`), standalone (outline/tinted per intent) or as a group item.
- `ark-toggle-group` — Segmented control: exclusive (default) or multiple selection, synced `value`, propagates `size`/`intent`/`theme`/`disabled` to items (`intent` only colors them with `variant="chip"`).
- `ark-tooltip` — Tooltip on the Popover API: wraps your trigger without moving it, text via `content` or rich `slot="content"`, `side` with flip, `delay`, hover/focus/Esc, `aria-describedby` on the trigger.
- `ark-tree` / `ark-tree-item` — Declarative tree: nested items stay in place; selection none / single / multiple, checkboxes with propagate, lazy loading, built-in folder/file icons (`icons`, `icon-color`), WAI-ARIA keyboard and typeahead.

Full attribute reference, theming guide and E2E hooks: [https://github.com/Tooark/web-components#readme](https://github.com/Tooark/web-components#readme) · live examples with interaction tests: [Storybook](https://tooark.com/web-components/).

Recipes: compositions of these components, with the HTML, the CSS and the JavaScript to copy, are in the [root README](https://github.com/Tooark/web-components#recipes): "Was this helpful?", a stat tile, the screens of a query, a list of fields to reorder, "Skip to content", the shell of an app, an account menu, a page header, the focus when the route changes, tabs that are routes, a remembered tab, uploads, pictures to choose from, a quiz answer corrected and locked, a group of checkboxes and code to fill in.

---

## 📝 Usage examples

### A form with a confirmation dialog and a toast

```html
<form id="profile">
  <ark-input name="name" label="Name" placeholder="Your full name" required></ark-input>
  <ark-select
    name="role"
    label="Role"
    options='[{"value":"dev","label":"Developer"},{"value":"ops","label":"Operations"}]'
  ></ark-select>
  <ark-datepicker input mode="date" lang="en" name="since" label="Member since"></ark-datepicker>
  <ark-button type="submit" intent="primary">Save</ark-button>
</form>

<ark-dialog id="confirm" label="Publish changes?">
  <p>Your profile will be visible to the whole team.</p>
  <div slot="footer">
    <ark-button variant="ghost" data-action="cancel">Cancel</ark-button>
    <ark-button intent="primary" data-action="publish">Publish</ark-button>
  </div>
</ark-dialog>

<ark-toaster position="bottom-right"></ark-toaster>
```

### Wiring it up

```ts
import { toast } from "@tooark/core";

const form = document.querySelector<HTMLFormElement>("#profile")!;
const dialog = document.querySelector("ark-dialog")!;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  dialog.show(); // top layer, focus trapped, Esc and the scrim close it
});

dialog.addEventListener("click", (event) => {
  const action = (event.target as HTMLElement).closest("[data-action]")?.getAttribute("data-action");
  if (action === "publish") {
    const data = Object.fromEntries(new FormData(form)); // { name, role, since }
    toast.success("Profile published", { description: `Welcome, ${data.name}.` });
  }
  if (action) dialog.close();
});
```

### Data through JS properties and consolidated events

```ts
const editor = document.querySelector("ark-kv-editor")!;
editor.rows = [{ id: "1", key: "Accept", value: "application/json", enabled: true }];
editor.addEventListener("change", (event) => save((event as CustomEvent<{ rows: unknown[] }>).detail.rows));

const menu = document.querySelector("ark-menu")!; // for="trigger-id"
menu.addEventListener("ark-select", (event) => run((event as CustomEvent<{ value: string }>).detail.value));
```

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                          | Version | Description                                                      |
| ---------------------------------------------------------------- | ------- | ---------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)     | ^1.14.1 | Types, i18n, toast/announce services, motion and overlay helpers |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.14.1 | Design tokens (colors, sizes, motion) and primitive types        |
| [`tslib`](https://www.npmjs.com/package/tslib)                   | ^2.9.1  | TypeScript runtime helpers                                       |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/web-components` is released in lockstep with every other `@tooark/*` package.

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
