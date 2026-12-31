# Tooark Web Components

[![Tests](https://github.com/Tooark/web-components/actions/workflows/tests.yml/badge.svg)](https://github.com/Tooark/web-components/actions/workflows/tests.yml)
[![License](https://img.shields.io/github/license/Tooark/web-components?color=blue)](LICENSE)
[![Version](https://img.shields.io/github/package-json/v/Tooark/web-components?label=version&color=informational)](package.json)
[![Node](https://img.shields.io/badge/node-%E2%89%A522-339933?logo=node.js&logoColor=white)](package.json)
[![pnpm](https://img.shields.io/github/package-json/packageManager/Tooark/web-components?label=&logo=pnpm&logoColor=white&color=F69220)](package.json)
[![TypeScript](https://img.shields.io/github/package-json/dependency-version/Tooark/web-components/dev/typescript?label=TypeScript&logo=typescript&logoColor=white&color=3178C6)](tsconfig.base.json)
[![Tailwind CSS](https://img.shields.io/github/package-json/dependency-version/Tooark/web-components/dev/@tailwindcss/cli?label=Tailwind%20CSS&logo=tailwindcss&logoColor=white&color=06B6D4)](packages/tokens/tokens.css)
[![Storybook](https://img.shields.io/github/package-json/dependency-version/Tooark/web-components/dev/storybook?label=Storybook&logo=storybook&logoColor=white&color=FF4785)](https://tooark.com/web-components/)
[![npm](https://img.shields.io/npm/v/@tooark/web-components?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/web-components)

A framework-agnostic component library built on native **Web Components** (Custom Elements), with first-class wrappers for **React**, **Vue** and **Angular**. Components follow the **Ark** family naming convention (`ark-*` elements, `Ark*` types, `--ark-*` CSS tokens) and are styled with **Tailwind CSS v4** on top of a shared design-token layer.

📖 **Docs:** [Storybook (live examples)](https://tooark.com/web-components/) · [npm packages](https://www.npmjs.com/search?q=%40tooark) · [Changelog](CHANGELOG.md)

🌍 **Languages:** ![USA Flag](https://flagcdn.com/w20/us.png) **English (this file)** · [![Brazil Flag](https://flagcdn.com/w20/br.png) Português](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md)

---

## 🧱 Architecture

The monorepo is organized in layers — each package only depends on the layers below it:

```text
┌─────────────────────────────────────────────────────────┐
│                    Framework wrappers                   │
│   @tooark/react   ·   @tooark/vue   ·   @tooark/angular │
├─────────────────────────────────────────┬───────────────┤
│         @tooark/web-components          │@tooark/motion │
│         Native Custom Elements          │    opt-in     │
│           (ark-* components)            │ (Motion lib)  │
├──────────────┬──────────────────────────┼───────────────┤
│ @tooark/chart│      @tooark/core        │@tooark/wysiwyg│
│  (ECharts)   │ types · i18n · services  │   (Tiptap)    │
│ @tooark/code │   motion presets/WAAPI   │@tooark/diagram│
│ (CodeMirror) │                          │     (SVG)     │
├──────────────┴──────────────────────────┴───────────────┤
│                     @tooark/tokens                      │
│  @theme tokens (--color-*, --size-*) · --ark-* motion   │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Packages

Every package shares one version and is published together to npm under the [`@tooark` scope](https://www.npmjs.com/search?q=%40tooark).

| Package                  | Version                                                                                                                 | Downloads                                                                                                                  | Individual Install                |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `@tooark/tokens`         | [![npm](https://img.shields.io/npm/v/@tooark/tokens.svg)](https://www.npmjs.com/package/@tooark/tokens)                 | [![npm](https://img.shields.io/npm/d18m/@tooark/tokens.svg)](https://www.npmjs.com/package/@tooark/tokens)                 | `pnpm add @tooark/tokens`         |
| `@tooark/core`           | [![npm](https://img.shields.io/npm/v/@tooark/core.svg)](https://www.npmjs.com/package/@tooark/core)                     | [![npm](https://img.shields.io/npm/d18m/@tooark/core.svg)](https://www.npmjs.com/package/@tooark/core)                     | `pnpm add @tooark/core`           |
| `@tooark/web-components` | [![npm](https://img.shields.io/npm/v/@tooark/web-components.svg)](https://www.npmjs.com/package/@tooark/web-components) | [![npm](https://img.shields.io/npm/d18m/@tooark/web-components.svg)](https://www.npmjs.com/package/@tooark/web-components) | `pnpm add @tooark/web-components` |
| `@tooark/react`          | [![npm](https://img.shields.io/npm/v/@tooark/react.svg)](https://www.npmjs.com/package/@tooark/react)                   | [![npm](https://img.shields.io/npm/d18m/@tooark/react.svg)](https://www.npmjs.com/package/@tooark/react)                   | `pnpm add @tooark/react`          |
| `@tooark/vue`            | [![npm](https://img.shields.io/npm/v/@tooark/vue.svg)](https://www.npmjs.com/package/@tooark/vue)                       | [![npm](https://img.shields.io/npm/d18m/@tooark/vue.svg)](https://www.npmjs.com/package/@tooark/vue)                       | `pnpm add @tooark/vue`            |
| `@tooark/angular`        | [![npm](https://img.shields.io/npm/v/@tooark/angular.svg)](https://www.npmjs.com/package/@tooark/angular)               | [![npm](https://img.shields.io/npm/d18m/@tooark/angular.svg)](https://www.npmjs.com/package/@tooark/angular)               | `pnpm add @tooark/angular`        |
| `@tooark/chart`          | [![npm](https://img.shields.io/npm/v/@tooark/chart.svg)](https://www.npmjs.com/package/@tooark/chart)                   | [![npm](https://img.shields.io/npm/d18m/@tooark/chart.svg)](https://www.npmjs.com/package/@tooark/chart)                   | `pnpm add @tooark/chart`          |
| `@tooark/wysiwyg`        | [![npm](https://img.shields.io/npm/v/@tooark/wysiwyg.svg)](https://www.npmjs.com/package/@tooark/wysiwyg)               | [![npm](https://img.shields.io/npm/d18m/@tooark/wysiwyg.svg)](https://www.npmjs.com/package/@tooark/wysiwyg)               | `pnpm add @tooark/wysiwyg`        |
| `@tooark/code`           | [![npm](https://img.shields.io/npm/v/@tooark/code.svg)](https://www.npmjs.com/package/@tooark/code)                     | [![npm](https://img.shields.io/npm/d18m/@tooark/code.svg)](https://www.npmjs.com/package/@tooark/code)                     | `pnpm add @tooark/code`           |
| `@tooark/diagram`        | [![npm](https://img.shields.io/npm/v/@tooark/diagram.svg)](https://www.npmjs.com/package/@tooark/diagram)               | [![npm](https://img.shields.io/npm/d18m/@tooark/diagram.svg)](https://www.npmjs.com/package/@tooark/diagram)               | `pnpm add @tooark/diagram`        |
| `@tooark/motion`         | [![npm](https://img.shields.io/npm/v/@tooark/motion.svg)](https://www.npmjs.com/package/@tooark/motion)                 | [![npm](https://img.shields.io/npm/d18m/@tooark/motion.svg)](https://www.npmjs.com/package/@tooark/motion)                 | `pnpm add @tooark/motion`         |

The wrappers need `@tooark/web-components` next to them, and chart and code need their peer dependencies: see [Installation](#installation). What each package provides:

| Package                  | Description                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@tooark/tokens`         | Design primitives: `tokens.css`, a Tailwind v4 `@theme` block with the semantic colors (intents) and the size scale (`--color-*`, `--size-*`, compiled to `--ark-color-*`/`--ark-size-*` in the component stylesheet), plus the motion tokens as plain custom properties (`--ark-duration-*`, `--ark-ease-*`); the `Ark*` primitive types (`ArkRounded` types Tailwind's own radius scale) and the color-scheme helpers. |
| `@tooark/core`           | Shared foundation: TypeScript types (`ArkIntent`, `ArkSize`, …), i18n locales (`en`, `pt`, `es`), the toast and announce services, the dependency-free motion layer (CSS presets + WAAPI helpers `arkEnter`/`arkExit`) and the overlay helpers (`trapFocus`, `openPopover`/`closePopover`).                                                                                                                              |
| `@tooark/web-components` | The 67 native Custom Elements (`ark-accordion` … `ark-tree-item`, listed under [Components](#-components)).                                                                                                                                                                                                                                                                                                              |
| `@tooark/react`          | React wrappers with typed props.                                                                                                                                                                                                                                                                                                                                                                                         |
| `@tooark/vue`            | Vue 3 wrappers.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `@tooark/angular`        | Angular wrapper components.                                                                                                                                                                                                                                                                                                                                                                                              |
| `@tooark/chart`          | `ark-chart` — charts built on [ECharts](https://echarts.apache.org/) (peer dependency).                                                                                                                                                                                                                                                                                                                                  |
| `@tooark/wysiwyg`        | `ark-wysiwyg-editor` / `ark-wysiwyg-viewer` — rich-text editor and viewer built on [Tiptap](https://tiptap.dev/).                                                                                                                                                                                                                                                                                                        |
| `@tooark/code`           | `ark-code-editor` — code editor built on [CodeMirror 6](https://codemirror.net/) (peer dependencies): JSON, JavaScript and YAML, variable completions.                                                                                                                                                                                                                                                                   |
| `@tooark/diagram`        | `ark-diagram` — nested zones, nodes and edges drawn in SVG, with a step highlight and keyboard selection; no third-party dependency.                                                                                                                                                                                                                                                                                     |
| `@tooark/motion`         | **Opt-in** advanced animation helpers built on [Motion](https://motion.dev/): staggered list entrances, scroll reveal, FLIP reordering and swipe gestures with spring physics.                                                                                                                                                                                                                                           |

---

## 🧩 Components

| Element               | Package        | Highlights                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ark-accordion`       | web-components | Sections that open and close: your `ark-accordion-item`s stay in place; one open at a time (default) or `multiple`, arrows/Home/End between the headers, `variant` `outline`/`ghost`; `size`, `intent` and `heading-level` for every section.                                                                                                                                                                                                                                                                                                                                                                                           |
| `ark-accordion-item`  | web-components | Section: `heading` becomes an `<h3>` (or `heading-level`) holding a `<button aria-expanded>`, `slot="actions"` on the header row outside the button, the other children are the panel; `open`, `disabled`, `value`, `ark-toggle` with `{ open, value }`.                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-alert`           | web-components | Alert/banner: the host is the box in the intent's soft color, your children are the message (free text or elements), `slot="icon"` left, `slot="action"` right, `heading`, `dismissible` with animated exit, `live` region (`status`/`alert`).                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-avatar`          | web-components | Avatar (`role="img"` named by `name`): initials from `name`, `src` image that falls back to the initials on load error, `size`, `shape` circle/square, custom `color`, `variant` soft/solid.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ark-badge`           | web-components | Short status/category label: intents, `soft`/`solid`/`outline`, `xs`–`md`, `rounded`, custom `color` via `color-mix`. The host is the badge; icon and text stay as its children.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-breadcrumb`      | web-components | Breadcrumb trail: the host is the `navigation` landmark (named by `label` or the locale), your `ark-breadcrumb-item`s stay in place; the last item is the current page unless one has `current`; `size`, `intent`.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-breadcrumb-item` | web-components | Step: your children are the label; with `href` a stretched link named by them, a plain click emits a cancelable `ark-navigate` with `{ href, value }`; the current page has no link and `aria-current="page"`.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-button`          | web-components | Intents, sizes, style variants (solid/outline/ghost/soft), `rounded` (up to `full`), `loading`/`icon-only`/`full-width` states, `status` feedback (success/error glyph + announcement), link mode (`href`).                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-button-group`    | web-components | Group of `ark-button`s (`role="group"`): joined by default (one outline, a divider between the buttons) or `spaced`; `orientation`, `full-width`; `variant`/`intent`/`size`/`rounded`/`theme`/`disabled` apply to every button. A split button is this group plus an `ark-menu`.                                                                                                                                                                                                                                                                                                                                                        |
| `ark-calendar`        | web-components | Inline month grid (MUI DateCalendar-style): localized, WAI-ARIA keyboard navigation, motion, month/year views from the title and colored events (`dots`/`count`/`list`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-card`            | web-components | Card: the host is the box (`surface`, `border`, `rounded`) and a grid: `heading` (h2) or `slot="header"` with `slot="actions"` on the top row, unslotted children as the body, `slot="footer"` last with a divider; `padding` none–lg.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `ark-carousel`        | web-components | Native CSS scroll snap (touch/trackpad scroll natively, mouse drag emulated), autoplay, loop, dots and arrows. Slides stay as your direct children.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ark-checkbox`        | web-components | Checkbox drawn by the component (`role="checkbox"` button + hidden native input for forms and `<fieldset disabled>`): `checked`, `indeterminate`, `label`/`aria-label`/free children as the label, `helper` hint below it, sizes, intents. Emits `change`.                                                                                                                                                                                                                                                                                                                                                                              |
| `ark-clock`           | web-components | Time selection with scrollable digital columns (hours/minutes/seconds), 24h/12h, minute step, localized.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-code-block`      | web-components | Read-only code block from `code` (text, never HTML): line numbers, highlighted lines, wrap, max height, file name and copy; highlighting through a `highlight` function (`@tooark/code/highlight` builds one from lezer parsers).                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-color-swatches`  | web-components | Color palette as a `radiogroup`: swatches from `colors` (`{ name, value }[]`, JSON attribute or JS property), `value`, arrows navigate, `disabled`, `size`. Emits `change` with the value.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `ark-combobox`        | web-components | Field with search and list (WAI-ARIA combobox): typing filters the options (case and accent insensitive, label and description) and the value can only be one of them; arrows, Enter, Esc, `clearable`, `mode="server"` with `ark-query`, `change` with `{ value, option }`.                                                                                                                                                                                                                                                                                                                                                            |
| `ark-command-item`    | web-components | Command palette item (the host is the `role="option"`): free children, `slot="trailing"` for a shortcut, `value`, `group`, `label` (filter text), `disabled`. Emits `ark-select`.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-command-palette` | web-components | Command palette on the Popover API: search field (an `ark-input` of its own), `ark-command-item` children grouped and filtered (`filter`) or searched by the app (`ark-query`), arrows + Enter, `hotkey` (`mod+k`, `/`), `hint` and `busy` for the empty message. Emits `ark-select`, `ark-query`, `ark-open`, `ark-close`.                                                                                                                                                                                                                                                                                                             |
| `ark-copy-button`     | web-components | Copy button: extends `ark-button` (same variants, sizes, `icon-only`, forms, hooks); copies `value` or the `for` element, swaps the icon for a check and the text/`title` for "copied" for `feedback-ms`, announces it. Emits `ark-copy`.                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-data-view`       | web-components | Records as a table or as cards from `rows` + `columns` (JS properties): `view` auto by the component's own width, search, sortable headers, pagination, `client`/`server` mode, custom cell `render`, opt-in `selectable`/`reorderable`/`clickable`. Emits `ark-query-change`, `ark-row-click`, `ark-selection-change`, `ark-reorder`.                                                                                                                                                                                                                                                                                                  |
| `ark-datepicker`      | web-components | Date/time picker composing `ark-input` + `ark-calendar` + `ark-clock`: `mode` datetime (default)/date/time, inline or `input` mode with field + popup, localized formatting, typed input parsing, forms.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-dialog`          | web-components | Modal dialog on the Popover API (top layer, `::backdrop` scrim, no portal): the host is the panel, your children are the body, `slot="footer"` is the footer; header from `label`, focus trap, Esc/scrim, `sm`–`xl` or `full`.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-drawer`          | web-components | Drawer anchored to an edge: `overlay` (Popover API, scrim, focus trap, Esc) or `inline` (in the page flow, e.g. a bottom console); `side`, `size` preset or CSS length, header from `label` with a `slot="actions"` row, `slot="footer"`, slide with the `sheet` easing. Emits `ark-open`/`ark-close`.                                                                                                                                                                                                                                                                                                                                  |
| `ark-empty`           | web-components | Empty state: dashed box with a dimmed `slot="icon"`, `heading` (h3), `description` and an optional `slot="action"` button; children stay in place, ordered by CSS.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-file-input`      | web-components | File field with the `ark-input` grid (label, helper/error): hidden native `<input type="file">` for forms, drop zone with `dragover` highlight, keyboard-accessible choose button, list of selected names, `accept`/`multiple`, `directory` for a whole folder. Emits `change` with the files and announces them.                                                                                                                                                                                                                                                                                                                       |
| `ark-input`           | web-components | Standardized text field: label, helper/error with aria, prefix/suffix via `slot`, password `reveal`, native attributes passed through, sizes, intents, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-kbd`             | web-components | Keyboard key: the host is the key (mono, border, `surface-muted`, bottom edge) around your text; `size`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-kv-editor`       | web-components | Key/value editor: rows `{ id, key, value, enabled }` (JS property) to enable, edit, delete and add, optional `types`/`secret`/`description` columns, bulk mode as `key:value` lines or JSON, opt-in `valueField` for a value cell of your own (variable autocomplete, for instance). Composes other ark-\* controls. Emits `change`, `ark-add`, `ark-delete`.                                                                                                                                                                                                                                                                           |
| `ark-mark`            | web-components | Scope mark: one of ten shapes (`circle`, `square`, `triangle`, `diamond`, `star`, `hexagon`, `cross`, `pentagon`, `moon`, `asterisk`) in a `color`, color and shape together so identity never relies on color alone; `size`, `label`.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `ark-menu`            | web-components | Dropdown/context menu on the Popover API (`role="menu"`, `popover="auto"`): anchored to a trigger by `for`, `align`/`direction` with flip, keyboard, `openAt(x, y)`; items stay as children. Emits `ark-select`.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-menu-group`      | web-components | Labelled group of menu items (`role="group"`, named by its own label); the menu's arrows cross groups.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `ark-menu-item`       | web-components | Menu item (the host is the item): free children, `slot="trailing"`, `disabled`, `intent`, `checked` (checkbox item), `divider`, `static` (non-interactive content).                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ark-nav`             | web-components | App navigation (`role="navigation"`): `sidebar` (collapses to an icon rail or, with `collapsible="hidden"`, to the logo alone), `navbar` or `tabbar` (mobile bottom tabs); `slot="header"`/`slot="footer"` ordered by CSS, `value` marks the current item, `size`/`intent` propagated. Emits `ark-collapse`.                                                                                                                                                                                                                                                                                                                            |
| `ark-nav-group`       | web-components | Navigation section (`role="group"` named by `label`): plain heading, or an `expandable` button (`open`, `aria-expanded`) that shows and hides the items; a separated band in the rail, inline items in the bars. Emits `ark-toggle`.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-nav-item`        | web-components | Navigation item (the host is the row): `href` → a real stretched `<a>` (Ctrl+click, new tab), `label`, `slot="icon"`, `slot="trailing"`, `current` (`aria-current`), `disabled`, `divider`; without `href` a `role="button"`. Emits cancelable `ark-navigate`.                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-otp-input`       | web-components | One-time code (e-mail confirmation, 2FA): a single `<input autocomplete="one-time-code">` over `length` boxes, so paste and the phone's SMS suggestion fill it and a screen reader reads one field; `type` (`numeric`/`alphanumeric`), `name`. Emits `ark-complete`.                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-pagination`      | web-components | Pagination (`role="navigation"`): range summary, optional page-size select (`page-sizes`), page strip with ellipses, previous/next; `page`/`page-size`/`total` rewritten on click, localized, announced. Emits `ark-page-change`.                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-popover`         | web-components | Anchored panel of free content (a glossary entry with a link) on the Popover API (`popover="auto"`): the trigger of id `for` gets `aria-expanded`/`aria-controls`, a non-modal `role="dialog"` that takes the focus and gives it back; `side`, `trigger="hover"`. Emits `ark-open`/`ark-close`.                                                                                                                                                                                                                                                                                                                                         |
| `ark-progress`        | web-components | Progress bar (`role="progressbar"` on the host): `value`/`max` with token-driven width transition, `show-value`, `indeterminate` loop exempt from reduced motion, `label`, sizes, intents.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `ark-radio`           | web-components | Radio drawn by the component (`role="radio"` button + hidden native input): groups by `name` in the same form, one tab stop per group, arrows move and check, `label`/children as the label, `helper` hint. Emits `change` on the one checked.                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-radio-group`     | web-components | Group of `ark-radio`s (`role="radiogroup"`): `value` synced with the checked radio, own legend (`label`), `helper`/`error-message`, `orientation`, `required`; `name`/`size`/`intent`/`theme`/`disabled` apply to every radio. Emits one `change`.                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-scheduler`       | web-components | Scheduler with `week`/`day` views (time grid with overlap resolved into columns), plus `month` and `agenda`; colored, clickable events.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `ark-select`          | web-components | Native `<select>` styled like `ark-input`: label, helper/error with aria, `placeholder`, options from data (`options` JSON attribute or JS property, `group` → `<optgroup>`), sizes, intents, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-shape-picker`    | web-components | Shape picker as a `radiogroup`: the ten `ark-mark` shapes, or the ones `shapes` lists, drawn in `color`, `value`, arrows navigate, localized shape names, `disabled`, `size`. Emits `change` with the shape.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ark-skeleton`        | web-components | Loading placeholder: the host is the block (`.ark-skeleton`, `aria-hidden`), sized by your class/style; `rows` renders bars, `animated` opts into the shimmer, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-slider`          | web-components | Slider (WAI-ARIA slider): one `role="slider"` thumb, or two with `range`, with arrows, PageUp/PageDown, Home/End and drag; `min`/`max`/`step`, `label`, `show-value`, `marks`, `format`, hidden inputs with `name`. Emits `input` and `change`.                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-spinner`         | web-components | Standalone loading indicator (`role="status"`): the button's spinner SVG on `.ark-animate-spin` (keeps spinning under reduced motion), screen-reader label by `lang` or `label`, `size`, optional `intent` (inherits the text color otherwise).                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-split-pane`      | web-components | Resizable panels: your children are the panels, the handles are the component's own nodes at the end of the host; `direction`, `sizes` (percentages, rewritten on every change), `data-min`/`data-max` per panel, keyboard and pointer-capture drag. Emits `ark-resize`.                                                                                                                                                                                                                                                                                                                                                                |
| `ark-status-dot`      | web-components | Status dot: the host is the circle in the intent color (default `neutral`); `label` makes it a named `role="img"`, without it it is decorative; `size`. Static, never pulses.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ark-step`            | web-components | Step of an `ark-stepper`: a button with the indicator (number, check on `status="complete"`, "!" on `error`, a dot in `variant="dots"`) and the `label`; your children are a description.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-stepper`         | web-components | Step indicator with navigation (`role="group"`): `value` is the current index, click/arrows/Home/End select with one tab stop, each step named "Step 3 of 7: VPC"; opt-in `linear`, `controls`, `autoplay-ms`. Emits `change` with `{ value, previous }` and announces.                                                                                                                                                                                                                                                                                                                                                                 |
| `ark-switch`          | web-components | Accessible on/off switch (`role="switch"`): optional ON/OFF text and ✓/✕ icons, intents, children as a clickable label before or after the track (`label-position`), `helper` hint, form participation via hidden checkbox.                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-tab`             | web-components | Tab item (`role="tab"`, the host is the control): free children, `disabled`, `controls`, `closable` and `dirty` in the editor variant. Emits `ark-close`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-tab-panel`       | web-components | Opt-in panel of a tab strip, placed after the `ark-tabs` (or linked by `for`): the strip shows the panel of the active tab, hides the others and links `role="tabpanel"`, `aria-labelledby` and `aria-controls`.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-tabs`            | web-components | Tab strip (`role="tablist"`): `underline`/`chips`/`editor`, roving tabindex with arrows/Home/End, `slot="actions"` at the end, `change` with the active value. Panels stay with the app, or go in `ark-tab-panel`.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-textarea`        | web-components | Multi-line field with the `ark-input` grid: `rows`, `autosize` (native `field-sizing`, JS fallback) up to `max-rows`, `monospace`, `resize`, helper/error with aria, sizes, intents, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-time`            | web-components | Date and time through `Intl`: relative to now ("3 minutes ago", "yesterday") and updating itself, or absolute (`date`, `time`, `datetime`); a `<time datetime>` with the full date as `title`.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-timeline`        | web-components | Timeline: the host is the list (`role="list"`) of your `ark-timeline-item` children; the line between the markers stops at the last one.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-timeline-item`   | web-components | Event of a timeline (`role="listitem"`): a marker in the `intent` color (or your `slot="icon"`), `heading`, `datetime` shown by an `ark-time` (`time-format`), your children as the description.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-timer`           | web-components | Timer (`role="timer"`): counts down from `duration` or to a `deadline` and stops at zero with `ark-expire`, or counts up; `running`, `warn-at` (color), `announce-at` (spoken milestones). Emits `ark-tick`.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ark-toaster`         | web-components | Sonner-style toasts: programmatic API, positions, rich colors, actions, animated enter/exit, localized close button.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-toggle`          | web-components | Pressed-state button (`aria-pressed`), standalone (outline/tinted per intent) or as a group item.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-toggle-group`    | web-components | Segmented control: exclusive (default) or multiple selection, synced `value`, `orientation="vertical"`, propagates `size`/`intent`/`theme`/`disabled` to items (`intent` only colors them with `variant="chip"`).                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-tooltip`         | web-components | Tooltip on the Popover API: wraps your trigger without moving it, text via `content` or rich `slot="content"`, `side` with flip, `delay`, hover/focus/Esc, `aria-describedby` on the trigger.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ark-tree`            | web-components | Declarative tree (`role="tree"`): your nested `ark-tree-item`s stay in place; `selection` none (default) / single / multiple, `checkboxes` with `propagate`, `lazy` loading, built-in folder/file icons (`icons`, `icon-color`), WAI-ARIA keyboard and typeahead. Emits `ark-toggle`, `ark-selection-change`, `ark-activate`.                                                                                                                                                                                                                                                                                                           |
| `ark-tree-item`       | web-components | Tree node: `label`, `slot="icon"` or the built-in `icon`, `slot="trailing"`, nested items as children; `expanded`, `lazy`, `loading`, `selected`, `checked` (`mixed`), `disabled`.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-chart`           | chart          | ECharts-powered chart types with theme support, `palette="tokens"` for the `--ark-color-*` colors; `aria-label` names the chart as one image, described by ECharts' generated text with `option.aria`; `table` adds a data table read from the `option`; `@tooark/chart/core` takes an ECharts assembled from `echarts/core`.                                                                                                                                                                                                                                                                                                           |
| `ark-wysiwyg-editor`  | wysiwyg        | Tiptap-based rich-text editor: JSON content sanitized on the way in, opt-in toolbar groups (style, marks, color, align, lists, link, media, blocks, clear, history), external images/videos through an `uploadFile` hook (never base64).                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-wysiwyg-viewer`  | wysiwyg        | Read-only viewer sharing the editor's schema: the same sanitized JSON content, links opened in a new tab.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-code-editor`     | code           | CodeMirror 6 editor: `language` json/javascript/yaml/text, line numbers, folding, search, Tab indentation, LF/CRLF, `readonly`, `wrap`, `placeholder`, completions (`variableKeys` after `{{`, `completions`, `completionSource`), `format()`, token theme (`auto` follows the page), opt-in `variables`, `single-line`, `extensions`. Emits `change`, `ark-submit`, `ark-format-error`.                                                                                                                                                                                                                                                |
| `ark-diagram`         | diagram        | SVG diagram from a `spec` JS property (zones that nest, nodes, edges with label and route): `highlight` lights ids up or marks them as failed (an animated dot on lit edges, off under reduced motion) while the rest fades, `interactive` turns nodes into buttons (one Tab stop, arrows to the nearest node, Esc clears), and the connections too with `selectable-edges`, `edge-routing="orthogonal"` draws right-angle lines (each edge can say its own `routing` and `selectable`), `role="img"` with a generated description otherwise, colors from `--ark-diagram-*` variables over the tokens. Emits `ark-select`, `ark-hover`. |

### Key attributes

**`ark-accordion`** — the host is the frame (`variant="outline"`, the default: border, `rounded` corners, default `lg`, and the surface background; `ghost`: the dividers only) and your `ark-accordion-item` children stay in place, found by descent (behind a framework wrapper too; the sections of a nested accordion are its own). One section is open at a time: when the person opens one, the open one closes and emits its own `ark-toggle`, so an app that controls each `open` sees both changes; an `open` written by the app closes the others silently, and with several `open` in the HTML the first one stays. `multiple` lets several stay open. ArrowDown/ArrowUp move the focus between the headers of the enabled sections (wrapping), Home/End go to the first/last. `size` (header height through the `--ark-size-*` token, and the panel inset), `intent` (focus ring), `theme` and `heading-level` (1–6, default 3) are written on every section while the accordion has them. `animated` (opt-in) animates the height of the sections as they open and close, over `--ark-duration-default` (no animation under reduced motion): `open`, `aria-expanded` and `ark-toggle` change at once, a closing panel stays visible, without pointer events, until the height reaches the header, and a section rendered already open does not animate. JS: `multiple`, `animated`, `variant`, `items` (its sections, in document order). `testid`.

**`ark-accordion-item`** — the section: its own header goes first (an `<h3>`, or the level of `heading-level`, holding a `<button aria-expanded>` with `heading` as the text and a chevron), a child with `slot="actions"` sits on the header row outside the button (a control cannot live inside another), and the other children are the panel, where they are: closed, they leave the layout, the reading order and the Tab order (put the panel content in elements; bare text right in the host is not hidden). The button's `aria-controls` lists the panel children (an `id` is given to those without one and taken back when they leave the panel). A click, Enter or Space toggles `open` and emits `ark-toggle` (bubbles) with `detail: { open, value }`; `disabled` disables the button. Outside an accordion it works alone, as a disclosure without a divider. `animated` animates the height of a standalone section (inside an accordion it comes from the accordion's own `animated`). `size`, `intent`, `theme`, `heading-level`, `testid`. JS: `heading`, `open`, `animated`, `disabled`, `value`, `toggle()`, `focus()` (the header button).

**`ark-alert`** — the host is the box (`intent` soft background and border, default `info`; `variant` `box`, default, rounded, or `banner`, full width with a bottom border only) and your children are the message: free text or elements, flowing normally. `slot="icon"` sits on the left and `slot="action"` (your buttons) on the right of the first line, positioned by `components.css` without moving them (the icon and the dismiss button in space reserved by the padding, the action floated so long text wraps around it: put it before the text to keep it on the first line, since after a paragraph, or after text that wrapped, it drops to the last line, without covering the one above; put more than one button in a container, and they stack when they do not fit side by side). `heading` renders the component's own title at the start of the host. `dismissible` adds a dismiss button at the end (labelled by `lang`/`locale-json`, key `dismiss`); dismissing runs the exit (`slide-down`, `quick`), emits `ark-dismiss` and sets `hidden` on the host: removing it is up to the app, and removing `hidden` shows it again. Focus that was inside the alert goes back to where it was before entering it; to send it somewhere better, focus that element in `ark-dismiss`. `live` picks the live region: `polite` (`role="status"`), `assertive` (`role="alert"`) or `off` (no role); by default `warning` and `danger` are assertive and the rest polite. `theme`, `testid`. JS: `dismiss()`, `dismissible`.

**`ark-avatar`** — the host is the avatar (`role="img"` with `aria-label` from `name`; without `name`, and without an `aria-label` or `aria-labelledby` of yours, it is `aria-hidden` and shows a person glyph). An `aria-hidden` of yours stays, with or without `name` (an avatar next to the written name, which should not be read twice): the component only removes the one it wrote. `name` yields the initials: the first letter, or first plus last when there is a surname (`"Ana Lima"` → `AL`, `"Ana"` → `A`). `src` renders an `<img>` (`alt` equal to `name`, `object-cover`) and falls back to the initials when the image fails to load. `size` (`xs`–`xl`: 1.5 to 4 rem), `shape` (`circle`, default / `square`, rounded corners), `color` (any CSS color: initials in that color on a soft `color-mix` background instead of the `primary` tint), `variant` (`soft`, default, as above / `solid`: the background filled with `primary` and the initials in `primary-fg`, or with `color` and the initials in black or white, whichever reads on it), `theme`, `testid`. JS: `initials` (read-only). With a custom `color`, the `soft` initials darken on the light side (and lighten on the dark side) so they keep 4.5:1 on the soft background.

**`ark-badge`** — the host itself is the badge (`inline-flex`); put an icon and text as its children. `intent` (default `neutral`), `variant` (`soft`, default / `solid` / `outline`), `size` (`xs`/`sm`/`md`; the height comes from font and padding, not from the control size token), `rounded` (default `full`), `color` (any CSS color instead of the intent: text in that color, darkened on the light side and lightened on the dark side so it reads, over a soft background or an outline via `color-mix`; on `solid`, black or white text, whichever reads on the color), `theme`. Not interactive: a clickable badge is a small `ark-button`. A text wider than its place wraps, only between words (a counter over an icon stays whole), and next to a title it is the title that gives way; in a `<table>`, or under a parent with `white-space: nowrap`, it stays on one line. In the cards of an `ark-data-view`, `cardSpan: 2` gives a column of long statuses the whole row. Opt-in: `removable` adds a remove button of the component at the end, named with the badge text ("Remove TypeScript", the `removeItem` string through `lang`/`locale-json`), that emits `ark-remove` (bubbles); taking the badge off the screen is up to the app, since the badge belongs to its list. JS: `removable`.

**`ark-breadcrumb`** — the host is the landmark (`role="navigation"`, named by `label`, or by the `breadcrumb` string of the locale: "Breadcrumb", "Trilha de navegação", "Ruta de navegación"; an `aria-label` you set yourself wins, and one removed by a framework gets the name back) and a wrapping row; your `ark-breadcrumb-item` children stay in place, found by descent (behind a framework wrapper too). The first item gets no separator, and when no item has `current` the last one is the current page. `size` (text), `intent` (focus ring) and `separator` (the glyph between items: `chevron`, the default, `slash` or `dot`, opt-in) are written on every item while the breadcrumb has them. The links' `ark-navigate` bubbles from the items up to here. `theme`, `lang`/`locale-json`, `testid`. JS: `label`, `items`.

**`ark-breadcrumb-item`** — a step: your children are the label (text, an icon) and stay where they are. With `href` (and `target`), the component's own `<a>` is stretched over the host, takes the focus and is named by the host's content (`aria-labelledby`), as in `ark-nav-item`: Ctrl/Cmd+click and "open in new tab" work as on any link, and a plain click emits `ark-navigate` (bubbles, cancelable) with `detail: { href }` before the browser follows it, so a SPA calls `preventDefault()` and routes (modifier keys, another button, `target="_blank"` and a click your app already canceled emit nothing). On every `ark-*` link, `rel="noopener noreferrer"` is added for `target="_blank"` only: with the name of a window (`target="report"`) the link behaves as a native `<a>`, and the page opened there can reach yours through `window.opener`, so keep window names for pages you trust. The current page (`current`, or the breadcrumb's last item when none has it) has no link and carries `aria-current="page"`; a step without `href` is plain text. The separator before each item but the first is the component's own chevron, out of the reading order and above the link, so a click on it does not navigate. `size`, `intent`, `testid`. JS: `href`, `current`.

**`ark-button`** — the host element itself is the control (`role="button"`, focus, keyboard, form participation via ElementInternals), so `aria-label`, `class` and `id` on `<ark-button>` apply directly and its children are never moved. `variant` (`solid`/`outline`/`ghost`/`soft` or any intent, `neutral` included; `soft` is the intent's soft background with its text color, and its border only shows on hover, so the box keeps its size), `intent`, `size` (`xs`–`xl`), `rounded` (`none`/`xs`/`sm`/`md`/`lg`/`xl`/`full` — combined with `icon-only`, `full` yields a circular button), `loading` (spinner + `aria-busy` + blocked clicks), `icon-only` (square: `min-width` equals the size token), `full-width`, `href`/`target` (a stretched `<a>` covers the host, takes the focus, is named by the host content and described by the host's `aria-describedby`; `_blank` gets `rel="noopener noreferrer"`; a plain click emits a cancelable `ark-navigate` with `detail: { href, value }` (both the `href`) before the browser follows the link, so an SPA calls `preventDefault()` and routes, while modifier keys, the middle button, a `target` other than `_self`, `download` and a click your code already cancelled stay with the browser), `download` (passed to the `<a>`: empty keeps the URL's file name, a value names the file; with a `blob:` URL it saves generated content), `disabled`, `soft-disabled` (disabled for the action only: the button stays in the Tab order and under the pointer with `aria-disabled="true"`, so an `ark-tooltip` around it can say why, while click, Enter, Space and form submission stay blocked; on a link the `<a>` keeps `tabindex="0"`; `disabled`, `loading` and a `<fieldset disabled>` win over it; also the JS `softDisabled`; in all of them a link loses its `href` and gets `role="link"`, so a screen reader announces an unavailable link), `type` (`button`, default / `submit` / `reset`), `form` (the id of a form the button sits outside of, as on a native `<button form>`; also a JS property), `theme`, `color`/`text-color` (any CSS color; while present they win over the same colors in your `style`). The first `type="submit"` button of a form is its default button, as a native `<button type="submit">` would be (the browser never gives that role to a custom element, so a login form with two fields did not submit on Enter): Enter in a text field of the form (a native `<input>` of a text, search, email, url, tel, password, number or date/time type, or the one inside `ark-input` or `ark-datepicker`) clicks it, going through the same path as a click (your `click` listeners, `preventDefault()` cancels, then `requestSubmit()` with validation and the `submit` event). A native submit button in the form keeps that role, a default `ark-button` that is `disabled`, `soft-disabled` or `loading` blocks the submission, an Enter already cancelled by your code or by a component is left alone, `textarea` keeps the line break, and IME composition and Ctrl/Alt/Meta+Enter do nothing; a field outside the `<form>` linked by `form="id"` counts. `SubmitEvent.submitter` is `null`, since `requestSubmit()` does not accept a custom element. The button only triggers the submission or the reset: `formaction`, `formmethod`, `formtarget`, `formenctype` and `formnovalidate` have no effect on it, and its `name` and `value` are not sent. To know which button submitted, write to a hidden field in that button's `click` (the submission waits for every click listener) or use a native `<button type="submit" name="…" value="…">`; to skip the validation, put `novalidate` on the `<form>`, or call `form.submit()`, which fires no `submit` event, in the click of a `type="button"`. `status` (`idle`, default / `success` / `error`) swaps the leading glyph for a check or an alert circle with `.ark-animate-fade-in`; `loading` wins over it; the app clears it, the button only shows it (in a test, read the host's `status` or look for `[data-ark="button-status-icon"]`; `data-ark-status` is internal). When `status` becomes `success` or `error`, the button announces `status-label` to screen readers through the core `announce()` service (`polite` for success, `assertive` for error), so no live region ever enters the button's accessible name; without `status-label` nothing is announced, and neither is a `status` the button is mounted with, which is not a result. A label that wraps is centered line by line, as in a native button (`text-align: start` on the host brings it back to the left). There is no `tooltip` attribute; wrap the button instead: `<ark-tooltip content="No permission"><ark-button soft-disabled>Delete</ark-button></ark-tooltip>`. It takes `soft-disabled`, because `disabled` leaves the Tab order and the keyboard would never reach the tip, and on touch no tip comes before the tap, so do not leave only there what the person must know first. JS: `status`, `statusLabel`, `disabled`, `loading`, `type`, `form`.

**`ark-button-group`** — the host is the group (`role="group"`, named by `label` → `aria-label`, or by your own `aria-label`) and your `ark-button` children stay where you put them (`ark-copy-button` counts too, also behind a framework wrapper). Joined by default: the buttons share one outline, the outer corners follow `rounded` and the inner ones are square, and each button after the first overlaps the previous one by 1 px, so two borders become one line (the variants without a border, `solid`, `soft` and `ghost`, get a divider in the text color at 25%); the hovered or keyboard-focused button rises above its neighbours, so its border and focus ring are never covered. `spaced` keeps whole buttons separated by the gap of the `size` (4 / 6 / 8 / 10 / 12 px). `orientation` (`horizontal`, default / `vertical`: the buttons stretch to the widest one), `full-width` (the group fills its container and splits the width evenly; in a vertical group every button takes that width and the height of its own label). On a narrow screen a row of buttons does not wrap by itself, and `full-width` has nothing left to split: use `spaced` with `flex-wrap: wrap` on the host (your `class` or `style`; joined buttons are not made to wrap, since only the first and the last have round corners) or `orientation="vertical"`, and with more than three actions consider an `ark-menu` for the least used. `variant`, `intent`, `size`, `rounded`, `theme` and `disabled` on the group apply to every button and, while the group has them, win over the button's own attribute (the Vue and Angular wrappers always write a default on the button, so the opposite rule could never propagate through them); without the attribute on the group each button keeps its own, and what a button had comes back when the group loses the attribute or the button leaves the group. No event of its own: each button keeps emitting its click. Every button stays a tab stop (this is a group, not a toolbar with roving focus). JS: `orientation`, `spaced`, `disabled`, `label`, `buttons`. A split button needs no element of its own: join the main action to an icon-only button that opens an `ark-menu`:

```html
<ark-button-group label="Save">
  <ark-button>Save</ark-button>
  <ark-button icon-only aria-label="More save options" id="save-more">▾</ark-button>
</ark-button-group>
<ark-menu for="save-more" align="end">
  <ark-menu-item value="draft">Save draft</ark-menu-item>
  <ark-menu-item value="copy">Save a copy</ark-menu-item>
</ark-menu>
```

**`ark-calendar`** — `value` (`YYYY-MM-DD`, parsed in the LOCAL timezone), `min`/`max`, `lang` (`en`/`pt`/`es`/`custom` + `locale-json`), `theme`, `intent`, `accent-color`. Clickable title cycles days → months → years. Events: `events` attribute (JSON) or JS `events` property with `{ date, label?, color?, intent? }`, rendered per `event-display` (`dots` default, `count`, `list`). Emits `ark-change` with `detail: { value, date, events }`. The footer has Today and Clear buttons (labelled by `lang`): Today selects the current day, Clear empties the value and emits `ark-change` with `value` and `date` `null` and `events` `[]`. Keyboard navigation: arrows move between days (crossing months), `Home`/`End` jump to month start/end, `PageUp`/`PageDown` switch months, and every key stops at the nearest day allowed by `min` and `max`. Without a `value` the calendar opens on the month nearest to today that has a selectable day. A `value` that is not a real date (`2026-02-31`, `0000-00-00`) selects nothing, and such a `min` or `max` sets no limit. The accessible name of a day is its weekday and date plus how many events it has (`Friday, 12 June 2026, events: 5`); with `event-display="list"` it also has the first three labels. With `dots` and `count` the labels only reach your app through `ark-change`, so show them somewhere. In a test, find a day by `data-date` rather than by that name. Safari on iPhone may read quick taps on the same spot as a double tap and zoom the page: the month arrows, like the other buttons of `@tooark/web-components`, turn that off, and `html { touch-action: manipulation; }` in your CSS does it for the whole page, keeping scrolling and pinch zoom. The host is `display: block`, so a `width` on it sizes the calendar. JS: `focus()` goes to the day where Tab stops.

**`ark-checkbox`** — the visual box is a `<button role="checkbox">` drawn by the component and a hidden native `<input type="checkbox">` carries `name`/`value` to the form (submitted only when checked; `value` defaults to `on`); both are native controls, so `<fieldset disabled>` disables them with no attribute on the host, and the host dims box and label together. `checked`, `indeterminate` (`aria-checked="mixed"` with a dash; the next click clears it and toggles `checked`), `disabled`, `name`, `value`, `size` (`xs`–`xl`, box on the spacing scale), `intent`, `theme`, `testid`. Accessible name: `label` renders the component's own `<label for>` (clicking it toggles); without it put `aria-label` on the host (a box alone in a table row), or use free children as the label (text, links) — they name the box through `aria-labelledby` and clicking them toggles, while a link or control inside them keeps its own behavior. A phrase (text with a link in it) flows as text beside the box, which stays on the first line; the space for the box is the start padding of the host, so put a padding of your own on an element around it. An icon or a field beside a text is an item of a row, so a phrase that also has one goes in one element (a `<span>`). A word wider than the screen (an e-mail in large type) breaks in `label`, in `helper`, in a phrase and in a single element; put a lone text in a `<span>` for that. A `<label>` of your own wrapped around the element works too (the drawn button is the first labelable control inside it, so the label names the box and a click on its text toggles once), which lets a raw `<input type="checkbox">` inside a `<label>` be swapped for the element as is; a `<label for>` pointing at the host does not, since the host is not a form control. `helper` adds a hint below the label (the host becomes a grid: the box, then the label and the hint stacked) that describes the box through `aria-describedby`; when free children name the box, the hint is `aria-hidden` so it stays out of the name and is still read as the description, and a free label that is not a phrase should then be one element or one text. `variant="card"` (opt-in) makes the host a card with a border and padding, painted with the intent's border and soft background while checked, where `helper` reads as the description under the label and a click anywhere on the card toggles; without it the box and label render as before. Small checkboxes, radios, switches and color swatches are under 24 px: keep at least 24 px between their centers (WCAG 2.5.8). Space toggles, Enter does not. Emits `change` with `detail: { checked }`. JS: `checked`, `indeterminate`, `disabled`, `name`, `value`, `variant`, `toggle()`, `focus()`. With `name`, a form `reset` puts the `checked` of the HTML back, box and hidden input alike, without `change`; without `name` the box is not part of the form and stays as it is (the boxes inside `ark-data-view` and `ark-kv-editor` mirror the selection and the rows, which are the app's data and are not reset), its hidden input following it. The `defaultChecked` JS property (also on the wrappers) sets the state a reset brings back instead; `null` returns to the HTML one.

**`ark-clock`** — `value` (reads `HH:mm[:ss]`, always 24h; a pick writes it back as `HH:mm:ss`, with `:00` when there is no seconds column), `seconds` (seconds column), `step-minutes` (a value off the step, such as `10:07` every 15 minutes, stays as it is: no minute is marked, and the column stops at the closest option below), `hours-format` (`24` default or `12` with an AM/PM column, whose title and options come from the locale: `dayPeriod`, `am`, `pm`), `lang` (`en`/`pt`/`es`/`custom` + `locale-json`), `theme`, `intent`. Emits `ark-change` with `detail: { value }`, always `HH:mm:ss`. Each column opens with the chosen option in the middle, also inside a popup, dialog or tab that starts closed. The host is `display: inline-block`, so a `width` on it sizes the clock. JS: `focus()` goes to the chosen hour, else to the first one.

**`ark-file-input`** — the `ark-input` grid (`label`, `helper`, `error` (boolean, the error state without a message) / `error-message` with `aria-invalid`/`aria-describedby`) around a drop zone: a dashed box with the component's own choose button (`chooseFile`), the drop hint (`dropHint`) and the list of selected file names (or `noFile`). A hidden native `<input type="file">` (`hidden`, `tabindex="-1"`) carries `name`, `accept`, `multiple`, `required` and `disabled` to the form, so `<fieldset disabled>` and `FormData` work as usual. With `required` it leaves `hidden` and stays in the layout, out of sight, so that a submit (or a `reportValidity()`) without a file stops at this field: the browser's own message shows under the zone, and the button gets `aria-invalid` and the focus, until a file is chosen; `checkValidity()` alone shows nothing. The description of the button says that the field is required and which files are in it. The button opens the native picker and drag and drop onto the zone (highlighted with `data-ark-dragover`) sets the same input (only the first file without `multiple`; `accept` is enforced by the picker, not by the drop, unless `strict-accept` is set). A dropped folder is not a file (the browser hands it over as an empty `File` that cannot be read), so it is left out: the files dropped with it are kept, the list shows `foldersNotAccepted` and the announcement carries it, and a drop of folders alone changes nothing and emits no `change`. On every change it emits `change` with `detail: { files }` (an array of `File`) and announces the chosen names, or `noFile`, through core's `announce()`. `directory` (opt-in) turns the field into a folder picker: the hidden input gets `webkitdirectory` (plus `multiple`, so a browser without folder selection, as older mobile ones, falls back to choosing the folder's files), the button and the hint read `chooseFolder`/`dropFolderHint`, and a folder dropped on the zone is read to the end, subfolders included (loose files dropped with it are kept under their own name). While it is read the zone is `aria-busy`, the list says `readingFolder` and the previous selection stands; another selection, `clear()` or taking the field out of the page ends the reading, with no `change`. It was made for folders of up to a few thousand files: 5,000 take seconds, and a project dropped with its `node_modules` can take minutes. The list becomes one summary line (the folder name when there is a single one, `fileCount` and the total size; `noFolder` when empty) and so does the announcement, and `change` carries `detail: { files, paths }`, where `paths[i]` is the path of `files[i]` from the folder name down (`collection/auth/login.bru`); `accept` does not filter a folder's content, and a form submits a dropped folder's files under their plain names, so read `paths` when the structure matters. Refusals (opt-in, outside `directory`): `strict-accept` applies `accept` to dropped files too, and to a file chosen through the picker's "All files" option (an extension like `.png`, a MIME type like `image/jpeg` or `image/*`; some systems hand a file over with an empty type, so list the extensions as well), and `max-size` (bytes) refuses larger files on both paths. Each reason emits one `ark-reject` with `detail: { files, reason }` (`"accept"` or `"size"`), the list shows `typeNotAccepted`/`sizeExceeded` with the names until the next selection and the announcement carries them; when nothing is left, the selection stays as it was and no `change` is emitted. With many files the names show at once and `change` does not wait for the sizes, which the browser fetches from the disk one by one: they follow in the list (`max-size` has to read them first). `transient` hands the files over and empties itself (upload on select): `change` carries the files, then the field goes back to empty without a list of its own (only the refusal notices show up), so the list of uploaded files is yours (see [Recipes](#recipes)); with it the form does not submit the files. A `reset` of the form empties the list along with the hidden input, without `change`, as `clear()` does. `size` (button height by the `--ark-size-*` token and text sizes), `intent` (focus, button and drag highlight), `rounded` (zone corners, default `lg`), `theme`, `lang`/`locale-json`, `testid`. JS: `files` (array), `paths` (array, the path of each file), `multiple`, `directory`, `disabled`, `clear()`, `focus()`, `inputElement`.

**`ark-input`** — `type` (`text`, `password`, `email`, `number`, `tel`, `url`, `search`, `date`, `time`, `datetime-local`), `label` (becomes a real `<label for>`), `placeholder`, `value`, `name`, `size`, `intent`, `theme`, `rounded`, `helper`, `error`/`error-message` (with `aria-invalid`/`aria-describedby`; an empty `error-message` is not an error), `disabled`, `required`, `readonly`. Any other `type` becomes `text`: use `ark-slider` for a range, `ark-file-input` for files, `ark-color-swatches` for a color from a palette and `ark-datepicker` for a date or time with a calendar (`month` and `week` have no equivalent). Without `label` or `aria-label` the `placeholder` names the field, and it goes away as the person types: prefer one of the two. Prefix and suffix via children with `slot="prefix"`/`slot="suffix"`, positioned over the field's edges without being moved; the text starts after the prefix and ends before the suffix, whatever their width. A control of your own in one of them (a `<select>` for the unit, an `ark-select`) sends its `input`/`change` through the `ark-input` like the field's own, as any child does: a listener on the host checks `event.target`. `reveal` on a `type="password"` field adds a show/hide button that toggles the type and is named after what it does next ("Show password", "Hide password", in `lang`/`locale-json`); it coexists with a user suffix. A submit or a `reset` of the form hides the password again, and while it is shown the browser's autocorrect and spell check are off. Native attributes are mirrored onto the inner `<input>` as-is: `autocomplete`, `autofocus`, `inputmode`, `maxlength`, `minlength`, `pattern`, `min`, `max`, `step`, `spellcheck`, `list` (the id of a `<datalist>` on the page with the suggestions), `aria-label`. For composition: `focus()` and the `inputElement` getter. Stretched to a taller row (a flex row with the default `align-items: stretch`, or a grid row), label, field and message stay where they would be on their own and the extra height goes below; a field with neither label nor message stays centered in the row. The same holds for `ark-select`, `ark-file-input`, and `ark-checkbox`/`ark-radio` with `helper`. A form `reset` puts the `value` of the HTML back: the attribute is the field's default, as on the native `<input>`.

**`ark-code-block`** — a read-only code block without an editor: the text comes from `code` (attribute or property, always text, never HTML) and is drawn as one line node per line inside a `<pre>`. Highlighting is optional and comes from outside: the `highlight` JS property takes `(code, language) => [{ from, to, type }]`, with the roles of the `--ark-syntax-*` tokens (`keyword`, `string`, `number`, `property`, `comment`, `atom`, `punctuation`, `invalid`), and the block only draws those ranges through `textContent` (ranges outside the text, reversed or overlapping are dropped, an unknown role stays uncolored). `createCodeHighlighter` from `@tooark/code/highlight` builds one from the lezer parsers you install (`@lezer/json`, `@lezer/javascript`…), with the same colors the `ark-code-editor` paints, without bringing CodeMirror into the bundle (installing `@tooark/code` still installs its CodeMirror peers). `language` is passed to the highlighter. If the function throws, the text is drawn without colors, the error goes to the console and the next redraw tries again; writing the same `code` does not redraw, so assign a new function to `highlight` when a grammar finishes loading. A tab is 4 columns wide, with or without line numbers. Opt-in: `line-numbers` (outside the selection and the accessibility tree), `highlight-lines` (`"1,3-5"`, each such line a `<mark>`), `wrap` (long lines wrap instead of scrolling), `max-height` (CSS length), `filename` (one line, whose end is cut when it does not fit: for long paths, `ark-code-block [data-ark="code-block-filename"] { white-space: normal; overflow-wrap: anywhere; }` in your CSS wraps it) and `copy` (an `ark-copy-button` in the header that copies the whole code). When the block scrolls, the `<pre>` joins the Tab order so the keyboard can scroll it, as a `group` that the screen reader announces by the `aria-label` you give the block, by `filename` or by the `codeBlock` string ("Code"). `lang`/`locale-json` (this name and the copy button), `theme`, `testid`. JS: `code`, `language`, `filename`, `lineNumbers`, `highlightLines`, `wrap`, `maxHeight`, `copy`, `highlight`.

**`ark-color-swatches`** — the host is the `role="radiogroup"` (named by `label`, which becomes its `aria-label` and wins over the one you set; to use your own `aria-label`, leave `label` out) and every swatch is the component's own `role="radio"` button filled with the color, named by the swatch `name` (`aria-label`) and `aria-checked` when it is the `value`. `colors` is `{ name, value }[]` as a JSON attribute or as the JS property; `value` is the selected color (the swatch `value` string). Keyboard follows the native radio: one tab stop (the selected swatch, else the first), arrows move and select with wrap, Home/End jump to the first and last, Space or Enter selects. `disabled`, `size` (`xs`–`xl`: 1 to 2.5 rem swatches), `theme`, `testid`. Emits `change` with `detail: { value }` only when the selection changes. `name` (opt-in) puts the selected color in the `FormData` of the enclosing `<form>` (read when the form is submitted or `new FormData(form)` runs; nothing while `disabled` or inside a `<fieldset disabled>`), and a form `reset` brings back the `value` it connected with, without `change`; without `name` it stays out of the form. The `defaultValue` JS property (also on the wrappers) sets the value a reset brings back instead; `null` returns to the first one. The entries come after the form's native fields, the element is not in `form.elements`, and only an ancestor `<form>` counts (no `form="id"`). JS: `value`, `name`, `colors`, `disabled`, `select(value)` (selects as the user would, emitting `change`), `focus()` (the chosen swatch, else the first one).

**`ark-command-item`** — the host is the option (`role="option"`, never focused: the search field keeps focus and points at it with `aria-activedescendant`); icon and text are free children and a `slot="trailing"` child (an `ark-kbd` shortcut, a badge) goes to the right by CSS. `value` is what `ark-select` carries, `group` names the section it is listed under, `label` is the text used for filtering and for the option name (default: the text content; without `label`, an `aria-label` of yours stays as the name), `disabled` keeps it visible but unselectable. The palette sets `id`, `hidden`, `aria-selected` and the visual order; you own everything else. `testid`.

**`ark-combobox`** — a field with search and a list, for a value that must be one of the options (the `list` of `ark-input` only suggests): the `ark-select` grid (`label`, `helper`, `error` / `error-message` with `aria-invalid`/`aria-describedby`, `placeholder`, `required`, `disabled`, `size`, `intent`, `rounded`) around an `<input role="combobox">` that keeps the focus and points at the active option through `aria-activedescendant`; the list is a `role="listbox"` in the component's own `popover="manual"`, anchored below the field, at least as wide and never past the window (a long label wraps, a long list scrolls inside). `options` (JSON attribute or JS property, which wins): `{ value, label, description?, disabled?, lang? }`, the description being a second line (an e-mail, a code). Typing filters by label and description, case and accent insensitive (`joao` finds `João`), makes the first enabled option active, emits `ark-query` with `detail: { query }` on every key (the event of `ark-command-palette`, without its `query-delay` debounce) and announces the count after a pause (`resultCount`, or `noResults`); `mode` is `client` (default, the filter above) or `server`, which shows the options as they come, so the app fetches them from `ark-query` (with `loading`, the list shows `searching`, and that is what is announced). The chosen option keeps its label after a search that does not bring it, so a results list never needs it added back; only a `value` whose option was never in `options` leaves the field empty until it arrives. ArrowDown/ArrowUp open the list and move through the enabled options (Alt+ArrowDown only opens), Enter picks the active one (and does not submit the form while the list is open), Esc closes it and puts the chosen label back (consumed there, so it does not close a dialog around; with the list closed and nothing typed it goes on), a click picks, and the chevron opens and closes: a button named `showOptions`, with `aria-expanded`, that a screen reader reaches on a phone and Tab skips. When the focus leaves, typed text that is the label of an enabled option (case and accent insensitive) picks it, an empty field clears the choice, and anything else goes back to the chosen label. The browser's autofill picks too, by the label or by the `value` of the option (`SP`). `change` (bubbles) carries `detail: { value, option }` whenever the choice changes, never for a `value` the app writes. `clearable` adds a button that clears the choice (pointer only; the keyboard clears by emptying the field). A hidden `<input type="hidden">` carries `name` and the value to the form, `required` validates through the visible field, and a form `reset` goes back to the `value` of the HTML (the label follows), without `change`, as on the other fields. `theme`, `lang`/`locale-json`, `aria-label` (mirrored on the field and the list when there is no `label`), `testid`. JS: `value`, `options`, `selectedOption`, `clearable`, `loading`, `disabled`, `required`, `inputElement`, `focus()`.

**`ark-command-palette`** — the host is the panel (`popover="manual"`, `role="dialog"` named by `label`, which becomes the `aria-label` and wins over the one you set; scrim, focus trap, Esc, top-centered like a Spotlight), your `ark-command-item` children stay where they are, and the component adds its own chrome at the ends: the search field (an `ark-input` created by the component, `role="combobox"`, sticky at the top) and, at the end, one header per `group` plus the `noResults` message, all placed by CSS `order` so nothing is inserted between your items; a hidden `role="listbox"` owns the visible options through `aria-owns`, and the field points at the active one with `aria-activedescendant`. Ungrouped items come first and then each group, whatever the order of your children, and the arrows and the screen reader follow the order on the screen. Typing filters locally by each item's `label` when `filter` is set (case and accent insensitive) and always emits `ark-query` with `detail: { query }` debounced by `query-delay` (default 150 ms), so an app can replace the children with async results (all at once, with `replaceChildren()`, or one by one: the search field stays, with the text and the focus). With no visible option the palette shows the `noResults` string; `hint` replaces it while the field is empty ("Type to search…" on a palette that starts empty), and `busy` (JS `busy`) marks a search in progress: the message becomes the `searching` string and the hidden listbox gets `aria-busy`. Set `busy` on `input` or `ark-query` and clear it when the results arrive. After a pause in typing a screen reader hears how many options are left, or the message on the screen; while `busy` it hears only `searching`. Keyboard: with the focus in the search field, arrows move the active option (wrapping, skipping disabled), Home/End, Enter selects; a button or field of your own inside the palette keeps its keys, and an Esc that it does not use closes the palette from anywhere in it; hover also activates. A "Close" button outside the screen and the tab order is there for the screen reader of a phone, which has no Esc. `hotkey` toggles it from anywhere on the page (`mod+k`, `ctrl+shift+p`, `/`...; `mod` is Ctrl or Cmd): it opens the palette and, pressed while it is open, closes it; while closed it is ignored when the focus is in an `input`, `textarea`, `select` or `contenteditable`. Prefer `mod+k`. A shortcut without Ctrl, Cmd or Alt is a character: in a text field, the palette's own search included, it is typed, and Esc closes the palette; for a sign, Shift is not compared, since `?` and, on many keyboards, `/` need it; and the app has to let the person turn it off or change it (WCAG 2.1.4), by removing or rewriting `hotkey`. `open` is the source of truth (`show()`, `close()`); `placeholder` (default the `search` string), `no-scroll-lock` (the page stops scrolling while open unless set), `theme`, `lang`/`locale-json`, `testid`; override the scrim color with `--ark-command-palette-scrim` (falls back to `--ark-dialog-scrim`). JS: `query` (the search text), `queryDelay`, `noScrollLock`. Emits `ark-select` with `detail: { value }` (then closes), `ark-query`, `ark-open`, `ark-close`.

**`ark-copy-button`** — `ArkCopyButton extends ArkButton`: the host is the button itself, with every `ark-button` attribute that makes sense here (`variant`, `intent`, `size`, `rounded`, `icon-only`, `full-width`, `loading`, `disabled`, `soft-disabled`, `color`/`text-color`, `theme`, `testid`, form participation, keyboard), so your children (label, icon) stay where they are and nothing is nested. What to copy: `value` (the text) or `for` (the id of an element: its `value` when it has a string `value` — inputs, textareas, selects, `ark-*` fields —, its `textContent` otherwise). The component adds its own copy icon at the start and, when you give no children, its own label with the `copy` string; on click it writes to the clipboard (`navigator.clipboard.writeText`, falling back to `execCommand("copy")` on insecure contexts), swaps the icon for a check, the label and `title` for `copied` (and `aria-label` too with `icon-only`), announces `copied` through core's `announce()`, sets `data-ark-copied` on the host and reverts after `feedback-ms` (default 1500). With your own children only the icon, `title` and the announcement change. `lang`/`locale-json` (keys `copy`, `copied`). Emits `ark-copy` with `detail: { value }`. With `href` (and `target`/`download`) it is also a link, as an `ark-button` is: a click copies and follows the link, emitting the cancelable `ark-navigate` (`detail: { href }`) first. JS: `copy()` (async, resolves `true` when it copied), `value`, `feedbackMs`.

**`ark-data-view`** — a collection of records in two presentations, a real `<table>` and a list of cards, drawn from data: `rows` (your objects, kept by reference; after changing one in place, assign `rows` again) and `columns` (`{ key, label, sortable?, searchable?, align?, width?, rowHeader?, show?, cardSpan?, cardRole?, cardLabel?, render?, compare? }`), both JS properties (the `columns`/`rows` attributes take the JSON without functions). With nothing else set it is a plain table with the view selector in the corner, turning into cards when narrow; every other feature below is off until its attribute turns it on. `key` reads a field or a dotted path (`address.city`) and `row-key` (default `id`) names the field that identifies a record, which must be unique. A cell shows the field as text, or whatever the column's `render({ row, column, value, index, view })` returns: a DOM node (an `ark-avatar`, two lines of text in different sizes) or a string/number, inserted as text and never as HTML. A redraw keeps the focus on the same control of the same record, with the text cursor where it was; return the same node for the same record to also keep what the component cannot see, such as text typed in a field that `rows` does not hold yet. The wrappers draw that content in each framework's own terms, with the same result: JSX in React, a `cell-<key>` slot in Vue, an `ng-template` in Angular (see the sections below). `view` picks the presentation: `table`, `cards` or `auto` (default), which shows cards while the component itself is narrower than `breakpoint` (px, default 640; a `ResizeObserver` on the host, so a table inside a narrow panel on a desktop becomes cards too); the selector in the corner rewrites `view` and emits `ark-view-change`, `no-view-selector` hides it while `view` keeps deciding (`auto` still follows the width, `table` or `cards` pin one) and `resolvedView` reads the one in use. `show` (`both`/`table`/`cards`) puts a field in one presentation only. `rowHeader: true` makes that column's table cell the row header (`<th scope="row">`, with the look of a regular cell), so a screen reader announces which record a cell belongs to while moving across the other columns: give it to the column that identifies the record, such as the name. In a card, `cardRole: "title"` moves the field to the card header without a label and the rest fill a grid of `card-columns` (1–4, default 2), where `cardSpan` is how many columns a field takes and `cardLabel: false` keeps its label for screen readers only; `cardRender({ row, index })` (JS property) draws the whole card body instead, and cards are at least `--ark-data-view-card-min` (16rem) wide. Opt-in features: `searchable` (a search field debounced by `search-debounce`, default 300 ms, with `search-placeholder`; screen readers hear how many records it found), `page-size` (pagination through an `ark-pagination`, plus `page-sizes` for its page-size select), `selectable` (a checkbox per record and a select-all with a mixed state; `selected` is the JS property with the keys, and your `slot="selection"` child, the bulk-action buttons, shows only while something is selected), `reorderable` (a handle per record: pointer drag with a drop mark and auto-scroll near the edges of the scrolling area, arrow keys on the handle, and a click or Enter on it opens a move menu with up, down, to start and to end, which is the alternative to dragging and the way to send a record past the page in view; Esc cancels a drag; disabled while a sort or a search is active) `clickable` (rows and cards become focusable and emit `ark-row-click` on click, Enter or Space, except from a control inside them) and `rowIntent` (JS property, `(row) => intent | null`: the record's row or card takes the intent's `-soft` background and a 3 px stripe on its logical start side, drawn in the intent's `-soft-fg`, which keeps 3:1 against the background in every intent and theme, on the right under `dir="rtl"`; a selection paints over the background and the stripe stays; the row or card carries `data-ark-intent`, an unknown name or `null` highlights nothing, and over that background the card field labels switch from `fg-muted` to `fg-soft`, and so should the secondary text you draw in a cell: `fg-muted` drops to 4.35:1 over `danger` in the light theme). Color alone tells nothing to someone who cannot see it: keep the state visible in the row as text (a badge in a column) and give `rowIntentLabel` (`(row) => string`), which screen readers hear before the row header (the `rowHeader` column, else the first data column) or at the start of the card, followed by a comma, on highlighted records only. A new function redraws the content; in React keep both stable with `useCallback`. `mode` says who runs the query: `client` (default) searches ignoring case and accents, sorts (numbers, dates and booleans by value, `compare` for an order of your own, empty values last) and pages `rows`; `server` only publishes the query and shows `rows` as given, counting pages from `total`, with `loading` in between (skeletons when there are no rows, dimmed rows otherwise, `aria-busy`). The query lives in attributes you can set and read: `page` (from 1), `page-size`, `sort`, `search` (the text being searched, which is then in the HTML of the page: mask the element in a tool that records the session) and `view`. Every user change emits one `ark-query-change` with `detail: { page, pageSize, sort, search, reason }` and a new search, sort or page size goes back to page 1; `sort` is `key:asc`/`key:desc` (a header cycles ascending, descending, none, with `aria-sort`; in cards a select lists the sortable columns). `ark-selection-change` carries `{ selected, rows }` and `ark-reorder` carries `{ key, from, to, rows }` (positions in `rows`; the component reorders its own list, persisting is yours); setting `rows`, `selected` or any attribute from outside emits nothing, and `ark-render` (which does not bubble) follows every redraw of the content, for integrations that fill cells afterwards. Slots, children that stay in place and are positioned by the host grid: `slot="toolbar"` next to the search, `slot="selection"`, and `slot="empty"` instead of the built-in empty state when there are no records (a search with no result keeps the built-in `noResults` message); the component's own nodes fit around them, also when a framework adds one later, so the tab order follows the visual one. `label` names the table/list, `size` (`xs`–`xl`) sets the density, `lang`/`locale-json`, `theme`, `testid`. JS: `rows`, `columns`, `selected`, `cardRender`, `query`, `resolvedView`, `clearSelection()` and a setter for the attributes above. There is no virtualization: page long lists. E2E hooks beyond the ones in the table below: `data-view-selection-count`, `data-view-clear-selection`, `data-view-content`, `data-view-header`, `data-view-sort-button`, `data-view-card-body`, `data-view-footer`, `data-view-menu`, `data-view-move-{up,down,start,end}`, plus `data-view-toolbar`, `data-view-actions` and `data-view-empty` on your `toolbar`, `selection` and `empty` slot children.

**`ark-datepicker`** — composes `ark-input` + `ark-calendar` + `ark-clock`. `mode`: `datetime` (default, value `YYYY-MM-DDTHH:mm:ss`), `date` (`YYYY-MM-DD`) or `time` (`HH:mm:ss`). Without `input` it renders the panels inline; with `input`, field + popup: the popup is the component's own `popover="manual"` (top layer, so no `overflow` in your layout clips it and there is no `z-index`), anchored to the field by `positionAnchored` (opens below, flips above when there is no room, follows scroll and resize) and animated with `scale` from that origin. It never outgrows the window: with no room for everything, it scrolls inside. A touch beside the panels closes it and reaches what is there; while it scrolls inside, the touch only closes it. `format` with `YYYY`/`MM`/`DD`/`HH`/`mm`/`ss` tokens (case-sensitive; the default follows `mode` and `seconds`: the date part is `MM/DD/YYYY` for `en` and `en-US` and `DD/MM/YYYY` for any other tag, the time part `HH:mm`, or `HH:mm:ss` with `seconds`, and `datetime` joins both), `placeholder`, `seconds`, `name` (form submission with the ISO value via a hidden input, inline or with `input`), `disabled` (blocks the field and the panels in both modes). With `input`, the field attributes go to the inner `ark-input`: `label` (a real `<label for>`, the field's accessible name), `helper`, `error`/`error-message` (with `aria-invalid`/`aria-describedby`), `required` (native form validation of the visible field), `readonly` (the text cannot change and the popup does not open: the button is disabled and click and ArrowDown on the field do nothing), `size`, `rounded`, `autocomplete` and `aria-label` (for a field without a visible label); `name` stays on the hidden input and `intent` goes only to the panels, as before. The popup is anchored to the `<input>` itself, so it opens right below the field and not below the helper. `full-width` makes the host a block and the field fill the container's width; without it the field keeps its own width, as before. While the field has no `helper` and no error message, its accessible description is the expected format. It forwards `lang`, `locale-json`, `theme`, `intent`, `accent-color`, `min`, `max`, `events` and `event-display` to the calendar and `lang`, `locale-json`, `theme`, `intent`, `seconds`, `step-minutes` and `hours-format` to the clock. Emits `ark-change` with `detail: { value, date }` (`value` is `null` when cleared; the panels' own `ark-change` is consumed). Typed input is validated: text that is not a date in the field's `format`, or a date outside `min` and `max`, goes back to the last value, the reason is announced to screen readers and `ark-invalid` fires with `detail: { text, reason, message }` (`reason` is `format`, `min` or `max`; `message` is the announced sentence). With `keep-invalid` the refused text stays in the field, in the error state and with that message below it (your own `error-message` wins), until someone fixes it: `value` keeps the last valid date and the browser's form validation holds the submit. A `value` your app sets outside `min` and `max` is kept, and one that is not a real date or time (`2026-02-31`) counts as empty in the field, in the panels and in the form. Accepted text already counts when the field's native `change` reaches the form; picking in the calendar or the clock only emits `ark-change`, so a form that saves itself listens to both. Changing another attribute while someone types (clearing `error-message`, a new `min`) leaves the text alone. Enter in the field applies the typed text and, with the popup closed and the text valid, goes on to the form (implicit submission through its default button, as with `<input type="date">`), while an invalid entry or an open popup keeps the Enter; in `date` mode selecting closes the popup, in `datetime` it stays open to pick the time; `Esc`, an outside click, Tab from the field and the focus going to another control close it. A form `reset` goes back to the `value` of the HTML, field and panels included, without `ark-change`. The host is `display: block`, so a `width` on it sizes the field or the inline panels. In `datetime`, typing only the date keeps the time the value had (or `00:00`). JS: `focus()` goes to the field with `input`; without it, to the day (or the hour, in `time`) where Tab stops.

**`ark-dialog`** — the host is the panel, opened as `popover="manual"` (top layer, `::backdrop` as the scrim, no portal and no `z-index`); your children are the body and stay in place, and a child with `slot="footer"` becomes the footer (actions aligned to the end, sticky at the bottom of the scrolling panel, or at the bottom of the panel when it is taller than its content) by CSS only. In a window that is short for the size of the text (less than 16rem high, more when it is narrower than 26rem: a phone with the text at 200%), the header and the footer of `ark-dialog` and `ark-drawer` scroll with the body instead of covering it. The component adds the header (an `h2` from `label`, or the level set by `heading-level` plus the close button) as its first child, so reading starts at the title. `open` (reflected, the source of truth: `show()`, `close(reason)` and the `open` property only toggle it, so a framework removing the attribute still gets the exit animation), `size` (`sm` / `md`, default / `lg` / `xl` / `full`, which fills the viewport without corners), `width`/`height` (a CSS length, a bare number meaning px; each overrides the preset on its axis and stays capped by the viewport margin; without `height` the panel is as tall as its content), `label` (title and accessible name via `aria-labelledby`; without it give the host an `aria-label`, otherwise the component warns once), `no-close-button`, `persistent` (Esc and the scrim do not close), `no-scroll-lock` (by default the page stops scrolling while the dialog is open, see `lockScroll` in the overlay helpers), `theme`, `lang`/`locale-json` (close label), `testid`; JS: `persistent`, `noScrollLock`. Focus goes to the first child with `autofocus`, else the first focusable in the body, else the close button, else the panel, and returns to the opener on close. Only the dialog's own header is left out of that choice, so an `ark-checkbox`, `ark-radio` or `ark-file-input` at the top of the body gets the focus; when the first focusable is not the one you want (a dismissible `ark-alert` above a form), put `autofocus` on the field. The trap, the initial focus and `ark-open` come one microtask after `open` changes (in `ark-drawer` and `ark-command-palette` too): a framework that sets `open` inside its own update is done moving the focus by then (React refocuses the previously focused element at the end of the commit), the focus you put on a field of your own right after opening is kept, and the focus returns on close to the element that had it when `open` changed. When that element left the page with the close (the row whose button opened a confirmation), the focus goes to the overlay underneath when there is one, and otherwise ends on `<body>`, as with a native `<dialog>`: pick the destination after the close, right after `close()` or in the `ark-close` listener on the raw tag, and in React in an effect that runs when `open` turns `false` (a `focus()` inside the click or `onClose` handler is undone, React hands the focus back to the button at the end of the commit). A focused control that becomes `disabled` or leaves the page while the dialog is open (a field during a submit) hands the focus to the panel and does not get it back when it is enabled again (focus it yourself, or block the form with `readonly` on the field and `loading` on the button, which keep the focus), so Esc keeps closing and a repeated Enter activates nothing; with the focus on `<body>` (a `blur()` of yours, a click on the text of a toast) Esc still reaches the dialog. Closing in the same step still emits `ark-open` before `ark-close`. `ark-drawer` chooses the same way. Emits `ark-open` and `ark-close` with `detail: { reason: "escape" | "backdrop" | "close-button" | "api" }` when the close starts. Both bubble, like every `ark-*` event: a listener on the dialog also receives the `ark-open`/`ark-close` of an `ark-menu`, a closable `ark-tab` or another overlay inside it, so check `event.target` on the raw tag (the React, Vue and Angular wrappers deliver only the element's own). To clear the content only when the exit animation ends, with the panel already gone, listen to the native `toggle` of the element itself and check `event.newState === "closed"`: through a `ref` in React, where `onToggle` does not fire, on the wrapper's `element` in Angular, and with `@toggle` in Vue. `ark-drawer` and `ark-command-palette` do the same, except the drawer with `mode="inline"`, which is not a popover: there, watch `data-ark-state` leave the element with a `MutationObserver`. Motion: `scale` in, `fade` out (run before leaving the top layer), scrim by opacity; override the scrim color with `--ark-dialog-scrim`. **Limit:** the Popover API does not make the rest of the page `inert`. The trap keeps keyboard focus inside (focus taken out comes back to the element that had it) and cancels the clicks, the touches and the files dropped outside the panel, the dialog underneath included when one dialog opens another (popovers opened on top, such as a menu or the toaster, stay usable). The hover, the wheel over an area that scrolls on its own and the second click of a double click that closed the panel still reach the page behind, and so does a screen reader that does not honor `aria-modal`. When the app hides the part of the page the panel is in (a tab that only hides its content, a React `<Suspense>` back to its fallback), the panel stays `open`, emits nothing and lets go of the page, which scrolls and takes the focus and the clicks as with nothing open; once that part shows again, the panel takes the focus and holds the page as before (`ark-drawer` and `ark-command-palette` too). An `iframe` of the page takes neither the pointer nor the focus while the dialog is open. Inside an `iframe` of the dialog the keys belong to its own document: Tab goes back to the dialog when it leaves the frame, but an Esc pressed there does not close anything, so keep a close button on the screen. An area of yours that scrolls on its own needs `tabindex="0"`, `role="region"` and a name: without them WebKit does not stop Tab on it, and the keyboard cannot scroll it.

**`ark-drawer`** — the host is the panel and your children are its body; a `slot="footer"` child becomes the sticky footer and `label` renders the header (h2, or the `heading-level` you set, + close button, first child) exactly like `ark-dialog`. A `slot="actions"` container (a `<div>` with a console's filters and buttons, or an edit button) joins the header row between the title and the close button, centered on the title line and sticky with the header; the title reserves the actions' width, measured with a `ResizeObserver`, and when its longest word does not fit beside them it goes on the line below (on a narrow screen, prefer one action or a menu); the header exists even without `label`. `mode="overlay"` (default) opens it as `popover="manual"`: top layer, `::backdrop` scrim (`--ark-drawer-scrim`), `role="dialog"` with `aria-modal`, the core focus trap, Esc and scrim clicks close (unless `persistent`), the page stops scrolling (unless `no-scroll-lock`), and the panel slides in from its edge across its whole width or height. `mode="inline"` keeps the host in the page flow as a `role="region"` (the bottom console, a side panel): no popover, no scrim, no trap, Esc does nothing; `open` toggles it with a short slide. When its text scrolls and nothing inside takes the focus, the inline drawer itself becomes a Tab stop, with a focus outline, so the keyboard can scroll it; a `tabindex` of yours is kept, in either mode. `side` (`left`/`right`/`top`, default `right`, `bottom`) picks the edge, the slide direction and the drawn border; `size` is `sm`/`md`/`lg` (18/24/32 rem wide, 16/20/28 rem tall) or any CSS length on the drawer's axis (a number is px; `100%` is a full-width mobile sidebar; any other text is the default). Enter uses the `sheet` easing (`cubic-bezier(0.32, 0.72, 0, 1)`, a new motion token) on the `default` duration, exit `in` on `quick`. `open` is the source of truth (`show()`, `close(reason)`, tolerant `open` setter); `no-close-button`, `theme`, `lang`/`locale-json`, `testid`; JS: `side`, `mode`, `persistent`, `noScrollLock`. Emits `ark-open` and `ark-close` with `detail: { reason }` (`escape`, `backdrop`, `close-button`, `api`).

**The Back of Android in `ark-dialog`, `ark-drawer` and `ark-command-palette`** — with `close-on-back`, the Back of the device (the gesture or the button) closes the panel instead of leaving the page, as it already does with an `ark-menu`, an `ark-popover` or a `<dialog>`. It closes one layer at a time: what is open inside the panel (the calendar of an `ark-datepicker`, the list of an `ark-combobox`, a menu), then the panel on top, then the one below. In `ark-dialog` and `ark-drawer`, `ark-close` comes with `reason: "escape"`. A `persistent` panel, a drawer with `mode="inline"` and a panel without the attribute leave Back to the page, also with another panel below them: put the attribute on every panel that opens on top of another. Esc works the same with or without it. It needs `CloseWatcher` in the browser, and does nothing in one that lacks it. JS: `closeOnBack`.

**Esc, focus and name in `ark-dialog`, `ark-drawer` and `ark-command-palette`** — Esc closes one layer at a time. A popover open on top (an `ark-popover`, an `ark-menu`, one of your own with `popover="auto"`) closes first and the panel stays, a `persistent` one too; a popover that was already open when the panel opened is under it, and closes last. An Esc used inside the panel does not close it: the one that closes the suggestion list or the search of an `ark-code-editor` or clears its selection, or one that a listener of yours cancels with `preventDefault()`. On close the focus returns to what opened the panel, also when a field has `autofocus`; when that was an item of a menu or a button in a popover, gone by then, it goes to the trigger of that menu or popover. An inline drawer that closes with the focus inside returns it too. The field or option that takes the focus scrolls clear of the header, the footer and the search field, which stay in place. A panel that opens with no text in `label`, in `aria-label` or in the element that `aria-labelledby` points to warns once in the console.

**`ark-empty`** — the host is the dashed box; your children stay in place: a child with `slot="icon"` (dimmed, an `svg` inside is sized to 2.5rem) and one with `slot="action"` (an `ark-button`, or several). `heading` (an `h3`; `heading-level` 1–6 picks another level) and `description` (a `p`) are created by the component at the start of the host, so the reading order (the DOM's) starts with them, before your icon, content and action. The visual order is icon, heading, description, any other child, action, whatever the DOM order. `theme`, `testid`. Not interactive and without a role of its own.

**`ark-kbd`** — the host is the key cap (monospace, border, `surface-muted` background and a bottom edge) and your children are the key text (`Ctrl`, `K`, `⌘`); compose shortcuts with several of them. `size` (`xs`–`xl`: minimum height 1 to 2 rem on the spacing scale), `theme`, `testid`. Not interactive and no role: screen readers read it as plain text, like a `<kbd>`.

**`ark-kv-editor`** — the one component that composes others (`ark-checkbox`, `ark-input`, `ark-select`, `ark-textarea`, `ark-button`), because it renders everything from data: set the `rows` JS property (`{ id, key, value, enabled, type?, secret?, description? }[]`; a `rows` JSON attribute seeds it) and the component draws a toolbar (count, bulk toggle), one row per entry (enable checkbox, key and value fields, delete button) and an add button; disabled rows stay in the list, dimmed. Each row is a group named after its key (or its position while the key is empty), so a screen reader says which row a repeated button belongs to. Three optional columns: `types="string,number,date"` adds a select with the value type per row (the row's `type`, defaulting to the first type) and the value field follows it (`number`, `date`, `time`, `datetime`, `email`, `url` and `tel` become that input type, anything else is text); `secret` adds a padlock per row (`aria-pressed`, the `secret` string): closed, the value becomes a password field with the reveal eye of `ark-input`, open, it goes back to the row type; `description` adds a description field (`description-placeholder`). Every edit emits `change` with `detail: { rows }` (a copy), which you can hand back through `rows` on every keystroke (a controlled field): equal rows change nothing and changed ones are updated in place, by `id`, without losing the focus; adding emits `ark-add` with `detail: { id }`, focuses the new key and announces the count through core's `announce()`; deleting emits `ark-delete` with `detail: { id }`, moves focus to the next row and announces too. Enter in the last row's value adds a row. `bulk` (attribute/property, also the toolbar toggle) swaps the table for a monospace textarea in `bulk-format`: `lines` (default) is `key:value` per line with `#` in front of disabled rows, quick for headers, and keeps each row's type, secret and description by position; `json` is an array with every field but `id`, for the richer columns. Edits are parsed as you type (invalid JSON marks the field and leaves the rows alone) and `change` fires again when you leave the mode, reusing the ids of when it opened, by position. That text, which `bulkText` also returns, holds the values of the secret rows in clear, all at once, and leaves the field with the mode: where a shared screen or a session recording should not show them, hide the button of the mode (`hidden = true` on the part marked `data-ark="kv-editor-bulk-toggle"`). `key-placeholder`/`value-placeholder` (also the fields' accessible names, which otherwise come from the locale), `readonly`, `size` (of the composed controls), `theme`, `lang`/`locale-json` (`add`, `bulkEdit`, `tableEdit`, `entries`, `noEntries`, `deleteRow`, `rowNumber` with `{row}`, `entryKey`, `entryValue`, `entryDescription`, `type`, `secret`), `testid`. **Your own value cell** (opt-in): set the `valueField` JS property to a function `({ row, type, size }) => HTMLElement | null` and the element it returns replaces the row's value `ark-input` (a single-line `ark-code-editor` with `variables` gives `{{variable}}` autocomplete, for instance). The element exposes `value` (text) and emits `input` or `change` on each edit; the editor writes `value`, `placeholder`, `aria-label`, `size` and `readonly` on it, marks it `data-ark="kv-editor-value"` and adds a row on an Enter it did not cancel, or on an `ark-submit`, from the last row. Secret rows keep the password field (the function is not called for them), returning `null` keeps the `ark-input` in that row (a `number` row, say), and a row whose type or padlock changes gets a new cell. Keep the function stable (a new function rebuilds every cell); without `valueField` nothing changes. JS: `rows`, `bulk`, `bulkFormat`, `bulkText`, `types`, `secret`, `description`, `readonly`, `valueField`, `add(row?)`, `delete(id)`, `focus()` (the key of the first row; without rows, the add button; in bulk mode, the text).

**`ark-mark`** — the host is the mark: an inline SVG (`viewBox` 0 0 24 24, one path per shape) drawn in `color` (any CSS color; default the surrounding text color) with `shape` `circle` (default), `square`, `triangle`, `diamond`, `star`, `hexagon`, `cross`, `pentagon`, `moon` or `asterisk`, so a workspace or environment is told apart by color and shape at once. `size` is the SVG side in px (a number) or any CSS length (default 16). `label` makes it a `role="img"` with that name: it becomes the `aria-label` and wins over the one you set. Without `label`, an `aria-label` or `aria-labelledby` of yours names it the same way; with no name at all the mark is `aria-hidden`, for the usual case where the text beside it names the thing. An `aria-hidden` of yours always stays. `theme`, `testid`. JS: `shape`. `ark-color-swatches` and `ark-shape-picker` are the matching pickers.

**`ark-menu`** — the host is the panel (`role="menu"`), opened as `popover="auto"` (top layer, native light dismiss and Esc, no portal and no `z-index`); your `ark-menu-item` children stay in place. Wire a trigger with `for="<id>"`: the component only writes `aria-haspopup`, `aria-expanded` and `aria-controls` on it (and an `id` when missing), names the menu after it with `aria-labelledby`, toggles on click and opens with ArrowDown/ArrowUp; the trigger may mount after the menu, and when your app redraws it as another element with the same `id`, the menu follows the new one. `align` (`start`, default / `end`), `direction` (`down`, default / `up`; flips when there is no room), `open` (reflected from the popover state), `size` and `theme` (each goes to the items while the menu has it; without it an item keeps its own, and gets it back when it leaves the menu), `testid`. JS: `show()`, `hide()`, `openAt(x, y)` for a context menu at a point (the menu switches to `popover="manual"` while open at a point and dismisses on outside pointerdown itself; without a trigger, the focus returns to the element that had it when `openAt` was called). Inside: arrows with wrap skipping disabled, divider and static items, Home/End, Enter/Space select, Esc closes and returns focus to the trigger, Tab closes. Emits `ark-select` with `detail: { value }` (the item's own event is consumed; the menu closes right after), `ark-open` and `ark-close` (also when an open menu leaves the page: it comes back closed). One menu can serve many buttons, as described in `ark-popover`. Positioned by JS from `getBoundingClientRect()` (`positionAnchored`, see the overlay helpers); enter/exit are CSS transitions (`scale` plus fade from the origin corner, both in and out), so light dismiss animates too.

**`ark-menu-item`** — the host is the item (`role="menuitem"`, focus, keyboard: Enter and Space click it, as on a native button, so your `onClick` works from the keyboard too); put an icon and text as children and a shortcut or badge in a child with `slot="trailing"`. `value`, `disabled`, `intent` (`danger` for destructive actions; any intent colors the text, the hover and the outline of the focused item), `checked` (turns it into a `menuitemcheckbox` with `aria-checked` and a check at the end; `checked="false"` is an unchecked one), `divider` (`role="separator"`), `static` (non-interactive content such as the user's name and e-mail; `role="presentation"`, outside the arrow cycle; it inherits the muted text color, so color your own children with the tokens, e.g. `var(--ark-color-fg)` for the name). JS: `value`, `disabled`, `checked` (three states: `true`/`false` make a checked/unchecked checkbox item, `null`/`undefined` a plain item), `select()`.

**`ark-menu-group`** — the host is the group (`role="group"`) around your `ark-menu-item` children, which stay in place: `label` renders the component's own heading at the start of the host and names the group through `aria-labelledby` (without `label`, an `aria-label` on the host names it). The menu's arrows, Home and End cross groups as if the items were loose, a choice inside a group still comes out once as the menu's `ark-select`, and `size`/`theme` are propagated from the menu (also to a group added later). Separate groups with an `ark-menu-item divider` if you want a line between them. `testid`. JS: `label`.

**`ark-nav`** — the host is the `role="navigation"` (name it with `label`, which becomes the `aria-label` and wins over the one you set); your `ark-nav-item`/`ark-nav-group` children stay in place, a child with `slot="header"` (logo) goes first and one with `slot="footer"` (avatar, selector) last, by CSS only. `variant` (`sidebar`, default: a column where the header, the footer and the collapse button stay pinned to the ends and only the items scroll between them, with none hidden behind them when it takes the focus; `navbar`: a horizontal bar, header at the start and footer at the end, no visible scrollbar when the items overflow (it still scrolls by trackpad, touch and focus); `tabbar`: mobile bottom tabs, the icon above the label and nothing else (`slot="trailing"` is hidden), equal-width items that cut a name that does not fit with an ellipsis, so keep to about five short names), `side` (`left`, default / `right`: the drawn border and the collapse chevron, sidebar only), `collapsed` (reflected; the sidebar goes from `--ark-nav-width`, 16rem, to `--ark-nav-rail-width`, 3.5rem, with a token-driven width transition, and the header and footer are centered in the narrow column; redefine the custom properties on the host or `:root`; on the navbar it turns the items icon-only, no button), `collapsible` (`rail`, or the bare attribute: adds the component's collapse button and leaves an icon rail, the labels visually hidden but still naming the links, with a `title` on each item; `hidden`: only the header and the expand button remain, the rest leaves the layout and the tab order; `false` written in the attribute counts as absent), `value` (the `value`, or `href`, of the current item: the component writes `current` on the matching item and clears the others; without it each item keeps its own; when the current item changes, the nav scrolls to it, and the page does not), `size`, `intent` (current item and focus ring), `theme`, `lang`/`locale-json` (collapse/expand labels); `variant`, `size`, `intent` and `theme` are propagated to items and groups while the nav has them; without one of them on the nav the item keeps its own (`intent="danger"` on a "Sign out"), and gets it back when the nav loses it or the item leaves the nav. The component never positions itself: the app places it (a grid column, `position: fixed` for the tabbar) and hides what should not show in the rail (`ark-nav[collapsed] .wordmark { display: none }`). It does not change with the width of the screen either: below your breakpoint, render it as a `tabbar`, put it inside an `ark-drawer` (`ark-drawer ark-nav { --ark-nav-width: 100%; border: 0; padding-inline: 0 }`, closing the drawer on `ark-navigate`: the focus goes back to the button that opened it, unless your app moves it to the new page after closing) or, on a tablet, use `collapsible="hidden"` with `collapsed` set from a `matchMedia`. Emits `ark-collapse` with `detail: { collapsed }` when the button is used (not when the app sets the attribute); the items' `ark-navigate` bubbles through the host unconsolidated, so one listener on the nav routes every item, and also an `ark-button` or `ark-card` with `href` among them, whose `value` in the `detail` is the `href`. JS: `variant`, `side`, `value`, `collapsed`, `collapsible`, `label`, `toggle()`. In the navbar an item that sits past the edge of the strip is scrolled into view when it takes the focus; the tabbar does the same once your CSS makes it scroll (`ark-nav[variant="tabbar"] { overflow-x: auto }` and `ark-nav[variant="tabbar"] ark-nav-item { min-width: max-content }`). On a narrow screen the strip shows few items, and nothing says there are more. Three ways out: `flex-wrap: wrap` on the host, from a class of yours, shows all of them in as many lines as they take; `collapsed` leaves the icons, and about seven fit in 360 px; the `tabbar` holds about five short names.

**`ark-nav-item`** — the host is the row (hover, current colors, focus ring); `label` is drawn by the component, your icon goes in `slot="icon"` (sized after `size`) and a badge or shortcut in `slot="trailing"` (hidden in the `tabbar`, where a counter goes inside the icon, as below). With `href` a real `<a>` stretched over the host is the control (named by the host's content through `aria-labelledby`, `aria-current="page"` when `current`, `target` with `rel="noopener noreferrer"` for `_blank`), so Ctrl/Cmd+click, middle click and "open in new tab" work as in any link; without `href` the host is a `role="button"` that Enter and Space click, so a menu or popover with `for` opens from the keyboard as well. A click emits `ark-navigate` with `detail: { href, value }`, cancelable: call `preventDefault()` and route with your own router (modifier clicks and `target="_blank"` skip the event and stay with the browser, and so does a click your app already canceled). The wrapper READMEs have one-listener recipes for React Router and TanStack Router ([React](packages/react/README.md#routing-ark-navigate-through-your-router)), Vue Router and Nuxt ([Vue](packages/vue/README.md#routing-ark-navigate-through-your-router)) and the Angular Router ([Angular](packages/angular/README.md#routing-ark-navigate-through-your-router)), which also cover `ark-button`, `ark-card` and `ark-breadcrumb-item` links. `value` (identifier in the event and for the nav's `value`; defaults to `href`), `current`, `disabled` (the anchor loses its `href` and stays a link for a screen reader), `divider` (`role="separator"`). Trailing content sits under the stretched link, so keep it non-interactive (badge, kbd). JS: `href`, `target`, `label`, `value`, `current`, `disabled`, `divider`.

```html
<!-- In the tabbar: the counter over the icon, also part of the link's name ("Orders 12") -->
<ark-nav-item href="/orders" label="Orders">
  <span slot="icon" style="position: relative">
    <svg viewBox="0 0 24 24" aria-hidden="true"><!-- your icon --></svg>
    <ark-badge intent="danger" size="xs" style="position: absolute; inset-block-start: -6px; inset-inline-start: 14px">12</ark-badge>
  </span>
</ark-nav-item>
```

**`ark-otp-input`** — a single `<input>` of the component (`autocomplete="one-time-code"`, `inputmode` numeric or text) laid invisibly over `length` boxes (default 6, up to 24) that show the characters, with the next one to fill marked while focused. The boxes keep the size of the `size` token and sit in one line; `rows` (default 1) spreads them over at most that many lines of the same width, the last one shorter when the count does not divide, so a long code fits a narrow screen (`length="8" rows="2"` is two lines of four), still under the one input. Pasting the whole code fills every box (anything outside the `type` is dropped first, so "123-456" becomes "123456"), the phone keyboard offers the code from an SMS, and a screen reader reads one field named by `label` (or the host's `aria-label`). A click anywhere puts the caret at the end. `type` (`numeric`, default, digits only; `alphanumeric`, letters and digits) filters what is typed; `name` sends the code with the form through that input, and a form `reset` empties the boxes. The code goes to the `value` attribute as it is typed, and so to the HTML of the page: in a tool that records the session, mask the element. `value`, `disabled`, `size` (box size from the `--ark-size-*` token), `intent` (the active box), `theme`, `testid`. JS: `value`, `length`, `rows`, `type`, `disabled`, `focus()`. Emits `ark-complete` with `detail: { value }` when the code reaches `length`; `input` and `change` are the native events of the field.

**`ark-nav-group`** — the host is the `role="group"`, named by its heading; your items stay as children. `label` draws the heading: a title, or with `expandable` a `<button aria-expanded>` that shows and hides the items (`open`, reflected; emits `ark-toggle` with `detail: { open }`). In the rail the heading disappears and the group becomes a band separated by a line with all its items visible; in `navbar`/`tabbar` the group has no box of its own (`display: contents`) and the items flow into the bar. JS: `label`, `expandable`, `open`, `toggle()`.

**`ark-pagination`** — the host is the `role="navigation"` (named by `lang`, or by your own `aria-label`; with two paginations on the same page, above and below a list, give each one its own `aria-label`, since two landmarks with the same name cannot be told apart). `page` (from 1), `page-size` (default 10) and `total` are the source of truth: the component only counts pages, slicing the data is yours. It renders the range summary (`31–40 of 134`, hidden with no items), an optional page-size select (`page-sizes="10,25,50"`, an `ark-select`; changing it keeps the first visible item on screen) and the page strip: previous, numbers with `aria-current="page"`, ellipses and next, with `siblings` (default 1, at most 5) pages around the current one and a constant number of items, so the buttons do not move as you navigate. A click rewrites `page` (and `page-size`), emits `ark-page-change` with `detail: { page, pageSize, pageCount }` and announces the page; setting the attributes from outside emits nothing, and a `page` beyond the last one is clamped on read. When `disabled` turns on with the focus inside (a list loading the page just asked for), the focus comes back once it turns off. `disabled`, `size` (`xs`–`xl`), `intent` (the current page), `lang`/`locale-json`, `theme`, `testid`. JS: `page`, `pageSize`, `total`, `pageSizes`, `siblings`, `disabled`, `pageCount` (read-only).

**`ark-popover`** — the host is the panel, opened as `popover="auto"` (top layer, closes with Esc and a click outside, no portal), and your children are its free content. `for` names the trigger by id, which gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` (and an id when it has none); a click on it toggles the panel. The panel is a non-modal `role="dialog"` named by `label`, which becomes the `aria-label` and wins over the one you set, else by your own `aria-label` or `aria-labelledby`, else by the trigger. Opened by a click (or `show()`), the focus goes to the first tab stop of the content (a link, a button, the checked radio), else to the panel; if your app has already put it on something inside (`autofocus`, `focus()` after `show()` or on `ark-open`), it stays there. On close (Esc, a click outside, the trigger, `hide()`) it returns to the trigger when it was inside. Esc is consumed, so a dialog around it stays open. `side` (`bottom`, default, `top`, `left`, `right`; flips when there is no room) places it from the trigger by JS; `trigger="hover"` also opens it after a short pause with the pointer on the trigger, without moving the focus (a click on the trigger then moves it in; do not combine it with `autofocus`, which the browser honors as soon as the panel shows), and closes it when the pointer leaves both, unless the focus went inside; touch keeps the click. `open` (reflected, the source of truth), `theme`, `testid`. JS: `open`, `side`, `trigger`, `show()`, `hide()`, `toggle()`. Emits `ark-open` and `ark-close` (bubble, like the other overlays; `ark-close` also when an open panel leaves the page, and it comes back closed). One panel can serve many buttons (the details of each row): on the click, change what it shows and call `show()`. That click is outside the panel, so the browser has just closed it, and `show()` brings it back with no `ark-close` for your app. In a framework, changing only the state that names the row is not enough, because `open` did not change: call `show()` in the same handler, or give the panel a `key` per row. Unlike `ark-tooltip` its content takes the focus; unlike `ark-menu` it is not a list of items.

**`ark-progress`** — the host is the `role="progressbar"` (`aria-valuenow`/`aria-valuemin`/`aria-valuemax`): a row with the track (`bg-muted`, height by `size` `xs`–`xl`: 0.25 to 1 rem) and, with `show-value`, the rounded percentage beside it. `value` (0 to `max`, clamped; `max` defaults to 100) sets the bar width with a transition on the `default` duration and `out` easing tokens (instant under reduced motion). `indeterminate` removes `aria-valuenow`, hides the value and swaps the bar for a 40% segment sweeping the track in a loop; like the spinner it is a continuous loader, so it runs on a fixed duration and keeps moving under `prefers-reduced-motion` (it is the only sign of progress). Every bar needs a name that says what is in progress: `label`, which is not drawn, becomes the `aria-label` and wins over the one you set, or your own `aria-label`, `aria-labelledby` or `title`. With none of them the name is the `progress` string of `lang`/`locale-json` ("Progress"), which says nothing about your task. For N of M steps, write the text of the value yourself, `aria-valuetext="3 of 7 steps"`: without it a screen reader usually says a percentage, and it does not read a `slot="center"`. The attribute stays on the element, also through the React and Vue wrappers; in Angular set it on the wrapper's `element`, because an attribute written on the wrapper tag does not reach it. `intent` colors the bar. Opt-in: `segments` (2 or more) splits the track into blocks with a small gap, for N of M steps (the bar stays one, seen through the gaps); `variant="ring"` draws a ring instead, sized by `size` (2 to 6 rem), the arc in the intent color from the top, with the value of `show-value` in the center, or a `slot="center"` child of yours (a "3/8"); `indeterminate` turns a quarter of the ring like the spinner. Same role and ARIA in both. `theme`, `testid`. JS: `value`, `max`, `indeterminate`, `showValue`, `variant`, `segments`.

**`ark-radio`** — same construction as `ark-checkbox` (a `<button role="radio">` and a hidden native `<input type="radio">` that groups by `name` in the form; `<fieldset disabled>` works). The group is every `ark-radio` with the same `name` inside the same `<form>`, or in the same root when there is no form: checking one unchecks the others silently (also when you set `checked` from JS or the attribute), and `change` fires only on the one that gained the check, with `detail: { value }`; clicking the checked one emits nothing. Keyboard follows the native radio: a single tab stop per group (the checked option, else the first enabled one), arrows (all four) move focus and check, wrapping and skipping disabled options, Space checks the focused one, Enter does nothing. Put the options in a container with `role="radiogroup"` and a label. `checked`, `disabled`, `name`, `value` (default `on`), `label`/`aria-label`/free children/a wrapping `<label>` and `helper` and `variant="card"` as in `ark-checkbox`, `size`, `intent`, `theme`, `testid`. JS: `checked`, `disabled`, `name`, `value`, `variant`, `select()`, `focus()`. Inside an `ark-radio-group` the group is that host instead of the `name`. With `name`, a form `reset` puts the `checked` of the HTML back in every radio of the group, without `change` (inside an `ark-radio-group` the group does it). The `defaultChecked` JS property (also on the wrappers) sets the state a reset brings back instead; `null` returns to the HTML one.

**`ark-radio-group`** — the host is the `role="radiogroup"` and your `ark-radio` children stay where you put them. Inside it the radios are one group because they are in that host, with or without `name` (two groups without `name` on a page never uncheck each other); outside a group, radios keep grouping by `name` as before. `value` holds the `value` of the checked radio: the component rewrites it on every change, setting it checks the radio with that value without emitting `change` (a value with no matching radio waits for one that arrives later), removing it (or setting `""`) unchecks every radio, also without `change`, and `checked` written straight on a radio updates it. A group without `value` from the start adopts the radio you marked `checked`. In a Vue template, bind `value` on the raw tag only when you have one (`v-bind="plan ? { value: plan } : {}"`): Vue writes a bound `value` on every render and turns `undefined` into a removal, which unchecks the group; the `ArkRadioGroup` wrapper already does this. The group emits a single `change` with `detail: { value }`; the radio's own `change` stops at the group (a listener on the radio itself still gets it, before the group's). `label` renders the group's own legend and names the group through `aria-labelledby` (your `aria-label` or `aria-labelledby` on the host wins); `helper` and `error-message` render the message below, as on the fields (the error wins, sets `aria-invalid` and is the group's `aria-describedby`; `error` alone marks it invalid). `orientation` (`vertical`, default / `horizontal`: a row that wraps, legend above and message below), `required` (`aria-required`; the component does not validate, your form logic sets `error-message`), and `name` (for the form: the hidden input of each radio submits it), `size`, `intent`, `theme`, `variant` (`card` turns every option into a card) and `disabled` apply to every radio under the same rule as `ark-button-group`. The legend and the message are the component's own nodes at the start of the host, placed by CSS `order`, so a radio that a framework adds later still lands above the message. Keyboard and form participation are the radio's: one tab stop, arrows move and check. JS: `value`, `name`, `label`, `helper`, `error`, `orientation`, `required`, `disabled`, `radios`, `focus()` (the checked radio, else the first enabled one). With `name`, a form `reset` goes back to the `value` of the HTML (or, without one, to the `checked` the radios had), without `change`. The `defaultValue` JS property (also on the wrappers) sets the value a reset brings back instead; `null` returns to the first one.

**`ark-scheduler`** — `view` (`week` default, `day`, `month`, `agenda`), `date` (reference date, kept in sync while navigating), `events` (JSON attribute or JS property) with `{ id?, title, start, end?, allDay?, location?, color?, intent? }`, `views` (limits the switcher, e.g. `"day,week"`), `hour-start`/`hour-end`, `slot-minutes` (15–60), `hours-format`, `lang`/`locale-json`, `theme`, `intent`. JS: `events`, `view`, `date`. An event without a text `start` is skipped, and a field of the wrong type counts as absent, here and in `ark-calendar`: one bad record from an API does not empty the component. Emits `ark-event-click` (`{ event, id }`), `ark-slot-click` (`{ start, end, allDay }` — clicking an empty slot or a day; in the week and the day only the pointer reaches the slots, so also give your page a button to create an event), `ark-view-change` (`{ view }`) and `ark-range-change` (`{ start, end, view }`). Time views position events by time, resolve overlaps into side-by-side columns and mark the current time. When the period, the view or `events` change, the keyboard focus stays on the same button, event or day; an event that is gone gives it to the one in its place, and a control the new view does not have, to the button of that view. The host is `display: block`, so a `width` on it sizes the scheduler.

A block often has no room for the whole title, the time and the location. With a mouse they show on hover (the `title` of the block), but a touch screen shows no `title`: open them on `ark-event-click`. In the `agenda` view the title wraps, so only the location is left for the click.

```js
const details = document.querySelector("#event-details");
// <ark-dialog id="event-details"><ark-time format="datetime"></ark-time><p></p></ark-dialog>
document.querySelector("ark-scheduler").addEventListener("ark-event-click", ({ detail: { event } }) => {
  details.setAttribute("label", event.title);
  details.querySelector("ark-time").datetime = event.start;
  details.querySelector("p").textContent = event.location ?? "";
  details.show();
});
```

**`ark-select`** — a native `<select>` with the `ark-input` grid (label, field, message) and a chevron drawn by the component, so keyboard, screen reader and mobile pickers come for free. Options come from data, never from children: the `options` attribute (JSON) or JS property (`{ value, label, disabled?, group?, lang? }[]`; `group` renders an `<optgroup>`, and `lang` goes to the `<option>` when the label is in another language than the page, as in a language picker, so a screen reader reads it with the right pronunciation). `label`, `placeholder` (a disabled, hidden empty option shown until something is chosen), `value`, `name`, `size` (`xs`–`xl`), `intent`, `rounded`, `helper`, `error`/`error-message`, `disabled`, `required`, `theme`; `aria-label` on the host is mirrored onto the `<select>` for a field without a visible label. JS: `selectElement`, `value`, `options`, `focus()`. Emits `change` with `detail: { value }` (the native change does not bubble a second time) and `input`. A form `reset` goes back to the option of the `value` of the HTML (or to the placeholder), not to the first option. When the list or the placeholder changes, the field keeps what is selected. A `value` from the app with no option in the list waits for it: until the option arrives the field shows the placeholder (blank without one) and submits nothing.

**`ark-shape-picker`** — the host is the `role="radiogroup"` (named by `label`, which becomes its `aria-label` and wins over the one you set; to use your own `aria-label`, leave `label` out) with one `role="radio"` option per shape, rendered by the component (by default the ten `ark-mark` shapes; `shapes` picks which and in what order, comma-separated as in `shapes="circle,moon,cross"`, with unknown and repeated names dropped), each an `ark-mark` drawn in `color` (the current scope color, so the user sees the real pair) and named by the localized shape name (`lang`/`locale-json`, keys `shapeCircle`…`shapeHexagon`, `shapeCross`, `shapePentagon`, `shapeMoon`, `shapeAsterisk`). `value` is the selected shape (any of the ten; one that is not offered leaves no option checked). Same keyboard as `ark-color-swatches` (one tab stop, arrows move and select, Home/End, Space or Enter). `disabled`, `size` (`xs`–`xl`), `theme`, `testid`. Emits `change` with `detail: { value }`. `name` (opt-in) puts the selected shape in the `FormData` of the enclosing `<form>` (read when the form is submitted or `new FormData(form)` runs; nothing while `disabled` or inside a `<fieldset disabled>`), and a form `reset` brings back the `value` it connected with, without `change`; without `name` it stays out of the form. The `defaultValue` JS property (also on the wrappers) sets the value a reset brings back instead; `null` returns to the first one. The entries come after the form's native fields, the element is not in `form.elements`, and only an ancestor `<form>` counts (no `form="id"`). JS: `value`, `name`, `shapes`, `disabled`, `select(value)` (an offered shape only), `focus()` (the chosen shape, else the first one).

**`ark-skeleton`** — the host is the block (core's `.ark-skeleton`: soft muted background and radius; `aria-hidden` since there is nothing to read). Width and height come from your `class` or `style` (default height 1rem). `rows` above 1 replaces the block with that many bars in a column (up to 50), the last one shorter; `animated` opts into the shimmer (`.ark-skeleton-animated`: a highlight sweeping across, phase-shifted per block and per bar so nothing blinks in sync; static by default and stopped under `prefers-reduced-motion`); `rounded` (`none`–`full`, default the preset's `lg`), `color` (any CSS color as the base tint instead of `muted`, for skeletons on colored surfaces), `ratio` (`16/9`, `9/16`, `1/1`, `16:9` or a number: an image placeholder whose height follows the width; `ratio="1/1" rounded="full"` is an avatar; ignored with `rows`), `theme`, `testid`. There is no reveal element: give the content that replaces the skeleton `.ark-animate-fade-in`. JS: `rows`, `animated`.

**`ark-slider`** — the component draws the label row (`label`, which names the thumb, and the value of `show-value`; without a visible label, `aria-label` on the host names the thumb), a track with one `role="slider"` thumb (two with `range`, named "Price, minimum" and "Price, maximum" through `rangeMinimum`/`rangeMaximum`) and, with `marks` (a JSON list of numbers or `{ value, label }`), the marks under it: one without `label` is written like the value, and the text of the ones at the ends goes at most 0.5rem past the track. `min`, `max` and `step` (default 0, 100, 1); `value` is the number, or "low,high" with `range` (the thumbs never cross); without it the thumb starts at `min` (with `range`, at the whole interval), and an empty attribute counts as absent. Keyboard on a thumb: arrows move one step, PageUp/PageDown ten, Home/End to the ends (or to the other thumb); a press on the track, or just above or below it (up to 12px from its center), moves the closest thumb there and drags it with pointer capture, and a press on a thumb only focuses it. With a finger the value waits for the gesture: it changes after a move to the side, or on release, so a swipe up or down that starts on the slider scrolls the page. Each thumb carries `aria-valuemin`/`max`/`now` and `aria-valuetext`, written by the `format` JS property (`(value) => string`) or as a number in the language. Hidden inputs carry `name` to the form (two values with `range`), and a form `reset` goes back to the `value` of the HTML. The `defaultValue` JS property (also on the wrappers) sets the value a reset brings back instead; `null` returns to the first one. `disabled`, `size`, `intent` (fill and thumb border), `theme`, `lang`/`locale-json`, `testid`. JS: `value`, `values`, `min`, `max`, `step`, `range`, `marks`, `format`, `disabled`, `showValue`, `focus()`. Emits `input` while it moves and `change` when it settles (on release, or on each key), with `detail: { value }` or `detail: { values }`; in Vue and Angular `@input`/`@change` and `(input)`/`(change)` on the wrapper get the element's event as it bubbles. Inside a `<fieldset disabled>` the slider is disabled too (keys and pointer do nothing, the host dims, the thumbs leave the Tab order and come back when the fieldset does): the host is form-associated, so the first `<legend>` and an outer fieldset follow the native rule, a `<label>` of the slider (around it or with `for`) focuses the first thumb, and the host is listed in `form.elements` (it adds nothing to `FormData`; the hidden inputs carry the values).

**`ark-spinner`** — the host is the `role="status"`, with the same SVG as the `ark-button` spinner (the only spinner in the lib) turning on core's `.ark-animate-spin`, which keeps running under `prefers-reduced-motion` because it is the only sign of progress. `size` (`xs`–`xl`: 0.75 to 2 rem), `intent` (color token; without it the spinner inherits the surrounding text color, so it fits inline text or a colored button), `label` (screen-reader-only text, also the `aria-label`, where it wins over the one you set; without `label` your own `aria-label` is used, else the `loading` string of `lang`/`locale-json`), `theme`, `testid`.

**`ark-split-pane`** — the host is a CSS grid whose tracks come from `sizes` (panel, handle, panel…); your children are the panels and stay where they are, auto-placed into the panel tracks in DOM order (the component never touches them; give each its own `overflow`), while the handles are the component's own nodes appended at the end of the host and placed by explicit `grid-column`/`grid-row`. `direction` (`horizontal`, default, side by side / `vertical`, stacked); `sizes` is a comma list of percentages in child order (missing ones share what is left, the list is normalized to 100) and is the source of truth: every drag or key rewrites it. `data-min`/`data-max` on a child limit it, as a percentage (`20`, `20%`) or in pixels (`200px`). The limits hold for what is on the screen, and not only while the handle moves: a sidebar with `data-min="200px"` opens and stays at 200 px in a narrow window, and goes back to its percentage when there is room, with `sizes` untouched. A panel asked at `0` stays collapsed whatever its minimum. A hidden child (`hidden`, `v-show`, a class or a media query) takes no track and no handle: the others share its space, and it comes back at the size it had. Each handle is a focusable `role="separator"` (named by the `resize` string of `lang`/`locale-json`, `aria-orientation`, `aria-valuenow/min/max` for the panel before it): arrows along the axis move 2 points (10 with Shift), Home/End go to the limits, drag uses pointer capture (`data-ark-dragging` on the host disables pointer events inside the panels meanwhile); on touch screens the handle answers up to 12px from its center, and with the panels side by side a swipe up or down that starts on it scrolls the page; the handle track shows a 1px divider with a grip in the middle that turns `primary` on hover, focus and drag. A split pane divides along one axis only: for a tree beside an editor stacked over a response, put a vertical `ark-split-pane` as the second panel of a horizontal one (the inner one needs no size of its own). Nothing animates: resizing is high-frequency interaction. Emits `ark-resize` with `detail: { sizes }` on every change; persisting is up to the app. `theme`, `testid`. JS: `sizes` (number[]), `direction`. The handle track is `--ark-split-pane-handle` (0.375 rem).

**`ark-status-dot`** — the host is the dot (`intent` background, default `neutral`, which the apps use for "checking"; `success`, `warning`, `danger`, `info`...). `label` turns it into a `role="img"` with that accessible name: it becomes the `aria-label` and wins over the one you set. Without `label`, an `aria-label` or `aria-labelledby` of yours names it the same way; with no name at all it is `aria-hidden`, for the usual case where the text beside it already says the state. An `aria-hidden` of yours always stays. A name reaches only screen readers, and for everybody else the dot is just a color: do not make it the only sign of a state. Put a text beside it, or use `ark-mark`, which has a shape too. `size` (`xs`–`xl`: 0.375 to 1 rem), `theme`, `testid`. Static by design: it never pulses (an attention loop on a status indicator falls under WCAG 2.2.2).

**`ark-stepper`** — the host is a `role="group"` named by `label` (default the `steps` string) and your `ark-step` children stay where you put them, found by descent (behind a framework wrapper too). `value` is the index of the current step, from 0; a click on a step, the arrows of the axis, Home and End move and select with a single tab stop, like a tab strip, and each step is named "Step 3 of 7: VPC" (`stepOf`), plus ", completed" or ", error". `variant` (`numbers`, default, the number and the label; `dots`, a dot only, with the label kept for screen readers and shown as the browser tooltip when the pointer rests on the step, through a `title` on the `ark-step` host; touch and the keyboard do not show it, so write the label of the current step beside the dots, from `change`, and mark only the steps before the current one as `complete`, because both dots have the same color), `orientation` (`horizontal`, default, the steps share the width with a line between them; `vertical`, a column with the line going down and each step's children as a description under its label), `size` and `intent` (written on every step). In the horizontal, whole labels take 120 to 140 px per step: with less, a word that does not fit ends in an ellipsis, a label left without room is not drawn (the accessible name stays whole), and when not even the indicator and `1rem` of line fit, the last steps go down to another row, so on a phone prefer `orientation="vertical"`, `variant="dots"` or a smaller `size`. Opt-in: `linear` (only completed steps and the one after the current respond), `controls` (previous and next buttons at the end; the one with nowhere to go is `aria-disabled`, not `disabled`, so it keeps the keyboard focus) and `autoplay-ms` (moves forward on its own with a play/pause button, skips the `disabled` steps and stops at the last one; mounted there it stays there, and only the play button starts over from the first; it holds while the focus or the pointer moves inside, WCAG 2.2.2, the play button resumes it at once, it does not start on its own under `prefers-reduced-motion`, and it stops when that is turned on with the page open). `theme`, `lang`/`locale-json` (`steps`, `stepOf`, `stepCompleted`, `stepError`, `previousStep`, `nextStep`, `play`, `pause`), `testid`. JS: `value` (assigning it emits nothing), `variant`, `orientation`, `linear`, `controls`, `autoplayMs`, `steps`, `isPlaying`, `previous()`, `next()`, `play()`, `pause()`. Emits `change` with `detail: { value, previous }` on a change by the person or the autoplay (it bubbles: a field inside a step's description also emits `change`, so check `event.target` on the raw tag; the wrappers deliver only the element's own), `ark-play` and `ark-pause`, and announces the new step through `announce`.

**`ark-step`** — the component draws, at the start of the host, a button with the indicator and the `label`; position, current state, navigation and the accessible name come from the `ark-stepper`. `status` (`incomplete`, default, `complete`, `error`), `disabled` (out of the navigation), `testid`. Your children are a description under the label in the vertical orientation (and under the step in the horizontal one). For a read-only indicator, put `disabled` on every step and move the mark yourself, through the `value` of the `ark-stepper` and the `status` of each step: it looks the same, with no click, no tab stop and no `change`. Its limits: a screen reader says each step is an unavailable button, forced colors paint the whole indicator in the disabled color, a link or a button of yours inside a step stays in the Tab order, and it does not go with `autoplay-ms`, which finds no step to move to. When it has to be a list, use an `ark-timeline` and write the state in the text of each item. JS: `label`, `status`, `disabled`, `focus()`.

**`ark-switch`** — `checked`, `disabled`, `size`, `intent`, `theme`, `color`, `labels` (shows ON/OFF inside the track; customizable via `label-on`/`label-off`), `icons` (✓/✕ on the thumb), `label` (accessible name), `name`/`value` (form submission when checked). Children become a visible label (`<ark-switch>Email alerts</ark-switch>`): the host turns into a row with the track first, the text names the switch through `aria-labelledby` and a click on it toggles, like a `<label>` (a link or control inside keeps its own behavior; `aria-label` and `label` still win for the name). A phrase with a link flows as text beside the track, as in `ark-checkbox`; put any other text that may hold a word wider than the screen (an e-mail) in a `<span>`, so that the word breaks instead of widening the page. `label-position="start"` puts the text before the track instead (a settings row: on a stretched host, `class="w-full"`, the track goes to the far end). `helper` adds a hint below the label that describes the track through `aria-describedby` and toggles like the rest of the host, as in `ark-checkbox`; with it the host becomes a two-column grid (track in one column, label and hint stacked in the other), also without children, when the hint sits next to the track. Without children, `helper` or `label-position` nothing changes. Emits `change` with `detail: { checked }`. JS: `checked`, `toggle()`, `focus()`. Inside a `<fieldset disabled>` the switch is disabled too: a click on the track or on the text, and `toggle()`, do nothing. With `name`, a form `reset` puts the `checked` of the HTML back, track and hidden input alike, without `change`. The `defaultChecked` JS property (also on the wrappers) sets the state a reset brings back instead; `null` returns to the HTML one.

**`ark-toggle`** — `pressed`, `value`, `disabled`, `variant` (`default`; `chip` draws a pill that takes the soft color of the `intent` when pressed, a filter chip), `size`, `intent`, `theme`. Emits `change` with `detail: { pressed, value }`. JS: `pressed`, `disabled`, `value`, `toggle()`. The host is the button itself, so `aria-labelledby` and `aria-describedby` go on it. To describe an option, give it a second line and point each attribute at its part, or the whole text becomes the name: `<ark-toggle value="day" aria-labelledby="day-name" aria-describedby="day-note"><span><span id="day-name">Day</span><br><small id="day-note">One day at a time</small></span></ark-toggle>`. An `ark-tooltip` around the item also describes it, inside an `ark-toggle-group` too, but only while the item is enabled: a `disabled` one leaves the Tab order. The Angular wrapper does not pass these two attributes on; there, use the `ark-toggle` element itself in the template. Inside a `<fieldset disabled>` the toggle is disabled too (click and keys do nothing, the host dims, it leaves the Tab order): the host is form-associated, so the first `<legend>` and an outer fieldset follow the native rule, a `<label>` around it (or with `for`) presses it as it would a native button, and it is listed in `form.elements` (it adds nothing to `FormData`; a group's `name` does).

**`ark-toggle-group`** — `value` (selected value(s), synced with items), `multiple`, `disabled`, `orientation` (`horizontal`, default, a strip; `vertical` stacks the items in a column as wide as the widest, a list of options; still a `role="group"`), `variant` (`chip` is written on every item: loose pills that wrap instead of the segmented strip; with `multiple`, a set of filters), `size`, `intent` (only colors the items with `variant="chip"`), `theme` (each goes to the items while the group has it; without it an item keeps its own, and gets it back when it leaves the group). Emits `change` with `detail: { value }` (exclusive) or `detail: { values }` (multiple). JS: `value` (comma-separated with `multiple`), `values` (array, read-only), `focus()` (the pressed item, else the first enabled one). In the exclusive group a click on the pressed item lets it go, and the `change` carries an empty `value`: for a choice that is never empty (monthly or yearly), use `ark-radio-group`, or write the last value back in the `change` handler (`if (!event.detail.value) event.target.value = plan`). The host is an `inline-flex` row; `flex-wrap: wrap` on it (your `class` or `style`) wraps the options into more lines in a narrow container. `name` (opt-in) puts the pressed values, one entry each (`formData.getAll(name)`), in the `FormData` of the enclosing `<form>` (read when the form is submitted or `new FormData(form)` runs; nothing while `disabled` or inside a `<fieldset disabled>`), and a form `reset` brings back the `value` it connected with, without `change`; without `name` it stays out of the form. The `defaultValue` JS property (also on the wrappers) sets the value a reset brings back instead; `null` returns to the first one. The entries come after the form's native fields, the group is not in `form.elements` (its `ark-toggle` items are, adding nothing to `FormData`), and only an ancestor `<form>` counts (no `form="id"`).

**`ark-card`** — the host is the container (`surface` background, `border`, corners by `rounded`, default `lg`) laid out as a grid from `components.css`, so your children stay where they are: `slot="header"` and `slot="actions"` share the top row (title left, actions right, vertically centered; `slot="actions"` is a single container, a `<div>` holding your buttons, since two children with that slot land in the same cell and overlap), every child without a slot is the body, full width and in DOM order (text written straight in the card too, below the title; put it in a `<p>` when it has a formatted piece in the middle, since each loose piece takes a row of its own, or when the card has `slot="actions"`, where loose text only gets the title's column), and `slot="footer"` is always the last row, with a divider above it. `heading` renders the component's own `h2` at the start of the host (`heading-level` 1–6 picks another level); when it is present, your `slot="header"` child becomes the next header row, full width (a description, filters, tabs). `padding` (`none`/`sm`/`md`, default/`lg` = 0 / 0.75 / 1 / 1.5 rem) sets the host padding and the gap between rows together; with `none` the content reaches the edges (add `overflow-hidden` to the host `class` to clip an image to the corners and pad the text yourself). `wrap-actions` (opt-in, CSS only): actions that do not fit beside the title wrap into more lines, flush right, and the own `h2` never gets narrower than its longest word (also on a page that sets `overflow-wrap: anywhere`, which the `h2` overrides with `break-word`), instead of the title being squeezed to nothing; a `slot="header"` still shrinks as before (a truncated title keeps truncating) unless you give it `min-width: auto`, and a single word wider than the card (a URL, a file name) widens the title column, so break it in your content. Stretched to a taller row (a grid of cards, a height on the host), a card with a heading, a header, actions or a footer keeps its title at the top: a body made of a single child takes the extra height (a chart or a list fills the card) and the footer sits at the bottom, while a body of several children stays together at the top with the extra below, so wrap them in one element to pin the footer. A body-only card still shares the height among its children, as before. Opt-in: `slot="media"` puts an image or a video at the top, edge to edge (no padding, the card's top corners; an `<img>`, a `<video>` or an `<iframe>` straight in the slot stretches too, and an image keeps its proportions), with the heading, the header and the actions one row below; `href` (with `target`) adds a link of the component stretched over the whole card, named by the heading (else the `slot="header"`, else the whole content: give the card a heading), that emits `ark-navigate` with `detail: { href, value }` under the same rules as `ark-button` (cancelable on a plain click; modifier keys, another button and `target` of another window stay with the browser) and gives the card a hover state. The header, actions and footer slots sit above that link, so a button in them still works; a control in the body needs `position: relative` of its own to sit above it. `theme`, `testid`. Without `href` it is not interactive and has no role of its own; add `role="region"` and a label when the card is a landmark.

Why only a single body child stretches: the body rows of the card's grid are your own children, as many as you declare, and CSS can size a row only by its position, never "the last row before the footer" of a count it does not know. With one child the host knows which row that is and gives it the extra height; with several it would have to guess which one should grow, so it keeps them together at the top. To pin the footer of a stretched card whatever the content, make the body one element and lay your content out inside it:

```html
<ark-card heading="Usage" style="height: 100%">
  <!-- the single body child: it takes the extra height, so the footer sits at the bottom -->
  <div style="display: grid; align-content: start; gap: 0.75rem">
    <p>Summary</p>
    <ul>
      <li>…</li>
    </ul>
  </div>
  <span slot="footer">Updated 5 min ago</span>
</ark-card>
```

An overline above the title and a strip of color on the side have no attribute: they are your markup and your CSS. The two lines go in `slot="header"`, in place of `heading`:

```html
<ark-card class="lesson-card" href="/lessons/12">
  <div slot="header">
    <p class="eyebrow">Module 3</p>
    <h3>Private networks</h3>
  </div>
  <p>Subnets, routes and gateways.</p>
</ark-card>
```

```css
.lesson-card {
  border-inline-start: 4px solid var(--ark-color-primary);
}

/* With href: a click on the title reaches the link of the card. */
.lesson-card > [slot="header"] {
  pointer-events: none;
}

.lesson-card .eyebrow {
  color: var(--ark-color-fg-muted);
  font-size: 0.75rem;
}

.lesson-card h3 {
  font-weight: 600;
}
```

With that rule the header does not answer the mouse: its text cannot be selected, and a button of yours goes in `slot="actions"`. In React the markup is the same, with `ArkCard` and `className`.

**`ark-carousel`** — the host is the scroll container and your slides are its direct children. `slides-per-view`, `gap` (px), `start-index`, `loop`, `autoplay`/`autoplay-delay` (paused on hover/focus and disabled under `prefers-reduced-motion`; there is no pause button, so give the page one that removes the `autoplay` attribute and puts it back), `show-dots`/`show-arrows` (`"false"` hides), `drag-free` (the strip stays where it stops), `snap` (`mandatory`/`proximity`), `intent`, `accent-color`, `theme`. JS API: `index`, `slides`, `next()`, `prev()`. Emits `ark-slide-change` with `detail: { index }`. With the mouse, a press becomes a drag only after 4 px: buttons, links and fields in a slide work as usual, a child that captures the pointer (an `ark-slider`) keeps the gesture, and one with `draggable="true"` keeps the browser's drag and drop. Without `loop`, the arrow at the end is `aria-disabled`, not `disabled`, so it keeps the keyboard focus. The arrows sit over the first 44 px of each side of the slide: where there is text, leave that room free (`ark-carousel > * { padding-inline: 3.25rem }`) or hide them with `show-arrows="false"`, since a swipe and the dots also change the slide. The names of the arrows and of the dots are in English in any `lang`: on a page in another language, hide both and call `next()` and `prev()` from buttons of your own.

**`ark-tabs`** — the host is the `role="tablist"`; its `ark-tab` children stay in place and a child with `slot="actions"` (e.g. a "+" `ark-button`) is moved to the end of the strip by CSS only. That button is then inside the `tablist`, which may only hold tabs, and axe reports it (`aria-required-children`); without that, put the button beside the strip, in a flex container of yours: `<div class="flex items-center"><ark-tabs class="min-w-0 flex-1">…</ark-tabs><ark-button>+</ark-button></div>`, where `flex-1` takes the background and the base line of the strip up to the button. `value` (active tab; without it, or once it is taken away, the first enabled tab is selected silently; a `value` written after the mount that belongs to no tab leaves the strip with no active tab until that tab arrives), `variant` (`underline`, default / `chips` / `editor`), `size`, `intent`, `rounded` (tab corners: chips default to `full`, `editor` rounds only the top, the others default to `none`), `fill` (how the active tab is painted: `none`, `soft` or `solid` with the intent color and contrast text; chips default to `soft`, the others to `none`), `theme`, `label` (becomes the `aria-label` and wins over the one you set), `lang`/`locale-json` (for the close and unsaved labels); `variant`, `size`, `intent`, `rounded`, `fill`, `theme` and language are propagated to the tabs while the strip has them; without one of them a tab keeps its own, and gets it back when it leaves the strip. Keyboard: arrows, Home and End move focus and select (automatic activation), skipping disabled tabs; when the active tab is disabled, Tab reaches the first enabled one. Emits `change` with `detail: { value }` (the tab's own event is consumed). When the active tab is removed from the DOM, the neighbour becomes active and `change` fires; if the removed tab had the focus, the focus goes to the active one. A strip that does not fit scrolls sideways, and brings the active tab into view when it changes, without scrolling the page. No motion on switch. Panels are the app's (point each tab at its panel with `controls`), or opt-in `ark-tab-panel` elements, below. JS: `value`.

**`ark-tab`** — the host is the `role="tab"` (`aria-selected`, roving `tabindex`); put an icon, text or badge as children. `value`, `disabled`, `controls` (→ `aria-controls`), and in the `editor` variant `closable` (an "x" for the pointer, with a click area of 24 px, outside the tab order and out of the accessibility tree, since a control inside the tab would be a nested control; the Delete key closes too, and the tab tells screen readers so through `aria-keyshortcuts` and `aria-description`, unless the app gave it its own; middle click works as well; there is no Delete key for a screen reader user on a phone, so offer the action outside the strip too, for instance in a menu of the panel; emits `ark-close` with `detail: { value }` — removing the tab is up to the app) and `dirty` (a static unsaved dot named for screen readers). A click (or `select()`) emits `change` with `detail: { value }`, which the `ark-tabs` consumes before emitting its own. JS: `value`, `selected`, `disabled`, `closable`, `dirty`, `select()`, `close()`.

**`ark-tab-panel`** — opt-in panel of a strip: put one after the `ark-tabs`, in the same container, with the `value` of its tab (`for` with the id of the strip links one placed elsewhere; the panels inside another panel belong to the strip of their own level). The strip shows the panel of the active tab and gives the others `hidden` (a `display` of yours on the panel does not show it), makes each one a `role="tabpanel"` named by its tab (`aria-labelledby`, ids are generated when missing), points the tab at it through `controls` (a `controls` the tab had comes back when the panel leaves) and gives the active panel `tabindex="0"` when nothing inside it takes the focus, as the WAI-ARIA tabs pattern asks. Without panels the strip behaves as before. `value`, `for`, `testid`. JS: `value`.

**`ark-textarea`** — the `ark-input` grid and attributes (`label`, `placeholder`, `value`, `name`, `size`, `intent`, `theme`, `rounded`, `helper`, `error`/`error-message`, `disabled`, `required`, `readonly`) on a native `<textarea>`, plus `rows` (default 3), `autosize` (grows with the content, from one line or, with an explicit `rows`, from that many lines as the minimum height: `field-sizing: content` where supported, measured by JS elsewhere), `max-rows` (with `autosize`, the most lines it grows to before it scrolls; without it there is no ceiling), `monospace` and `resize` (`vertical`, default, or `none`). One row lines up with an `ark-input` of the same size. When the host is taller than its content (a stretched row, a height on the host) and has a visible label or message, the box grows between them; with `autosize` it keeps its content height and the extra goes below. Mirrored native attributes: `autocomplete`, `autofocus`, `maxlength`, `minlength`, `spellcheck`, `wrap`, `aria-label`. Emits native `input`/`change`; JS: `value`, `textareaElement`, `focus()`. A form `reset` puts the `value` of the HTML back (the attribute is the default, as on the native `<textarea>`), and `autosize` refits. Here and in `ark-input`, what the person types stays in the `value` property, out of the HTML of the page, and so does a password set through the property.

**`ark-time`** — renders its own `<time datetime>` (do not put children in it) with the text from `Intl`, no dependency. `datetime` takes an ISO string with a zone (`2026-09-15T13:00:00Z`), a local time without one (`2026-09-15T10:00`, read in the local zone like every date in the library) or a date alone (`2026-09-15`, counted in calendar days: "yesterday", "in 3 days"); the `datetime` property also takes a `Date` or milliseconds and writes the ISO. `format`: `relative` (default: "3 minutes ago", "in 2 hours", "now"), `date` (`dateStyle: "medium"`), `time` (`timeStyle: "short"`) or `datetime` (both; a date alone shows only the date). The relative text updates itself at the next point it changes (every second in the first minute, every minute in the first hour, and so on, rechecked at least hourly) and stops while the element is out of the document or the tab is hidden, catching up when it comes back. The `<time>` carries the full date as `title` unless the host has a `title` of its own. A touch screen does not show it: where the exact date matters, put a second `ark-time` with `format="datetime"` next to the relative one. The language is `lang` (any tag `Intl` knows, such as `pt-BR` or `ja`; an unknown one falls back to English), else `setArkLocale()`'s, else `en`. `testid`. JS: `datetime`, `format`, `date` (a `Date`, or `null` without a valid `datetime`).

**`ark-timeline`** — the host is the list (`role="list"`) and your `ark-timeline-item` children stay where you put them, found by descent (behind a framework wrapper too; the items of a nested timeline are its own). It marks the last item (`data-ark-last`), where the line that joins the markers stops. `orientation` (`vertical`, default; `horizontal` puts the items side by side, each marker above its content and the line running from one marker to the next, and the host scrolls sideways when they do not fit: only then it joins the Tab order (`tabindex="0"`, unless you set your own), so the arrow keys scroll it, and your `aria-label` names it; the list and item roles are the same), `theme`, `testid`. JS: `items`, `orientation`.

**`ark-timeline-item`** — the host is a `role="listitem"` laid out as a grid: the component adds, at the start of the host, the marker (a dot in the `intent` color, default `neutral`; a `slot="icon"` child of yours up to 1.25rem takes its place), the title (`heading`) and the date (`datetime`, `YYYY-MM-DD[THH:mm]` in local time or ISO with an offset, shown by an `ark-time` of its own in the format of `time-format`, default `date`, and `lang`), and your children are the description in the second column. The `intent` is only a color, and assistive technology skips the dot: say the state in the text too ("The deploy failed"), or in an icon with a name, such as `<ark-mark slot="icon" size="14" shape="cross" color="var(--ark-color-danger)" label="Failed"></ark-mark>`. `testid`. JS: `heading`, `datetime`.

**`ark-timer`** — the host is a `role="timer"` named by `label` (default the `timer` string) showing the time as `mm:ss` (`h:mm:ss` from one hour). With `duration` (seconds, `mm:ss` or `hh:mm:ss`) or `deadline` (an absolute time, ISO, so the app keeps it in step with its server; it wins over `duration`, and an empty or invalid one counts as absent) it counts down and stops at zero, removes `running` and emits `ark-expire`, announcing `timeUp`; a countdown that is already at zero when it starts (a `deadline` in the past, `duration="0"`) ends the same way, a moment after it mounts. Without either it counts up, as a stopwatch. `running` starts and stops it (reflected; `start()`, `pause()`), and `reset()` goes back to the full `duration` or to zero. `warn-at` (seconds left) turns the time to the warning color and marks the host with `data-ark-warning`, and `announce-at` (seconds left, comma separated; default the `warn-at`) announces what is left as it passes those milestones (`timeRemaining`, with the time spelled out in the language of the phrase: in a language without built-in strings, such as `fr`, both are in English until the app gives its own `timeRemaining` in `locale-json`), never every second. When the clock jumps over a milestone (the computer slept, the page froze), the announcement still comes, with the time really left. Expired, the time turns to the danger color with `data-ark-expired`. `size` (text), `theme`, `lang`/`locale-json`, `testid`. JS: `running`, `duration`, `seconds`, `start()`, `pause()`, `reset()`. Emits `ark-tick` with `detail: { seconds }` for every second it shows while running (a jump of the clock skips some, so compare with `<=`, not with `===`), and `ark-expire`.

**`ark-tooltip`** — the host wraps your trigger (its first child without a `slot`; it must be focusable on its own, e.g. a button) without moving it, and creates the bubble (`role="tooltip"`, `popover="manual"`, so it escapes `overflow` and sits in the top layer). Text via `content`, or rich content in a child with `slot="content"`, which then is the bubble itself (the component only adds `popover`, `role`, an `id` and the hook to it; its look comes from CSS). `side` (`top`, default / `bottom` / `left` / `right`; flips when there is no room), `delay` (ms before opening on hover, default 200; focus opens immediately), `open` (reflected), `theme`, `testid`. Opens on hover and focus; closes on blur, Esc, pointerdown on the trigger, when scrolling takes the trigger out of view (it does not reopen by itself when the trigger comes back) and, when the pointer opened it, 100 ms after it leaves both trigger and bubble (time to cross the gap: resting on the bubble keeps it open). The trigger gets `aria-describedby` pointing at the bubble, and so does the element inside it that has the focus (the link of an `ark-button` with `href`, an `ark-switch`, an `ark-slider`); the fields write that attribute themselves, so give them a `helper` instead. A trigger with nothing focusable warns once in the console. The tip is for the pointer and the keyboard: a tap opens it together with the action of the trigger, too late to be read first. What a person needs to know goes on the page, in a `helper` or in an `ark-popover`, which opens on a click. Motion: `fade` in with `quick`, no exit animation. JS: `show()`, `hide()`.

**`ark-tree`** — a declarative tree: nest `ark-tree-item`s as you would list items and they stay where you put them. Each item's own row is the `treeitem` (a flat tree for assistive tech, with `aria-level`, `aria-setsize` and `aria-posinset` set explicitly, the host itself `role="none"`), named by its `label`; the `label` of the tree names it: it becomes the `aria-label` and wins over the one you set (an `aria-labelledby` wins over both). `selection`: `none` (default: navigate, expand and activate only), `single` (a click on a row selects and activates, like opening a file in an explorer; `aria-selected`) or `multiple` (a click or Space toggles the row; `aria-multiselectable`); `checkboxes` (with `multiple`) puts a box on every node that checks instead of selecting (`aria-checked`, a click on the label still activates), and `propagate` makes a parent check its enabled descendants and turn `mixed` when only part is checked (a disabled descendant keeps its state and counts toward `mixed`; children loaded later under a fully checked parent arrive checked). `value` holds the selected or checked values (one value in `single`, a JSON list in `multiple`), rewritten by the component and applied when you set it, also when the items come after it (HTML inserted as text, a framework, data loaded into an empty tree); a value that no item has is dropped. JS `values` takes and returns the list. Keyboard (WAI-ARIA tree pattern): one tab stop (Tab enters at the selected item, also when your code selected it), ↑/↓ through the visible items, → expands or enters the first child, ← collapses or goes to the parent, Home/End, typing jumps to the next item whose label starts with the letters, `*` expands the siblings, Enter activates, Space selects or checks; collapsing a branch that holds the focus brings focus and tab stop to the collapsed item, also when your code removes `expanded`. On touch screens the click area of the chevron and of the box is at least 24 px wide and as tall as the row. Events (on the tree): `ark-toggle` with `detail: { value, expanded, item }` (for `lazy`, add the children when `expanded` is `true`), `ark-selection-change` with `detail: { values, value }` (`value` in `single`) and `ark-activate` with `detail: { value, item }`. `size` and `theme` are propagated to the items while the tree has them; without one of them an item keeps its own, and gets it back when it leaves the tree. `icons` (opt-in) chooses the icons of the nodes: without it a node shows only the `slot="icon"` you give it; `files` draws the component's own outline icons on the nodes that have no `slot="icon"` (a folder on branches, open while expanded, and a file on leaves); `none` hides every icon, yours included, and leaves only the names (the chevron stays: it is what expands). `icon-color` paints the icons: an intent (`primary` … `neutral`, the token, so it follows your brand override and the theme), `current` (the tree's text color) or any CSS color; the component writes it to `--ark-tree-icon-color` on the host, which your own CSS can set instead. The built-in icons default to the `fg-muted` token; your own `slot="icon"` takes the color only while the attribute is present, and one you paint yourself keeps its color. The side of the icon follows `size` (14 / 14 / 16 / 18 / 20 px) through `--ark-tree-icon-size`, which every item sets: the built-in icons use it, and your own icon reads it (`width: var(--ark-tree-icon-size)`), since the component never sizes a node it does not own. JS: `toggleItem(item, expanded?)`, `focusItem(item)`, `items`, `visibleItems`, `icons`, `iconColor`. Arrow keys with Alt, Ctrl or Meta stay with the browser (Alt+← goes back). There is no `lang`: the tree has no strings of its own. Size: about 2,000 open nodes mount in under a second, and in about 3.5 s while Chromium's accessibility tree is active (a screen reader running); with thousands of nodes, render only the expanded branches (`lazy`). The built-in icons are one more node per item: measured without the accessibility tree, about 2,200 open nodes mount in 147 ms with or without the new attributes and in 231 ms with `icons="files"`.

**`ark-tree-item`** — the node: `value` (its identity in events and in the tree's `value`), `label` (the text, also used by typeahead), `slot="icon"` before the label and `slot="trailing"` for badges at the end of the row, and nested `ark-tree-item` children as its subitems (through framework wrappers too). `icon` (`folder`, `file` or `none`) names the built-in icon of this node instead of the automatic choice of `icons="files"` (an empty folder is a leaf, so give it `icon="folder"`), and works without `icons` on the tree; a `slot="icon"` child still comes first, and the tree's `icons="none"` hides them all. `expanded` (reflected when the user toggles), `lazy` (shows the chevron with no children yet), `loading` (a spinner in place of the chevron and `aria-busy` on the row), `selected` and `checked` (`true`, `false` or `mixed`; rewritten by the tree), `disabled` (out of selection and activation; focus still passes through it, as the ARIA pattern asks). The row, the chevron, the box, the label and the built-in icon (created only when asked for) are the component's own nodes; your icon and trailing stay where you put them and the CSS grid lays them out. The trailing content becomes the row's description (`aria-describedby`; the component gives it an `id` when it has none), so a badge such as `M` is read when the arrows reach the row. A control in `slot="trailing"` (a button) is a separate control beside the treeitem: axe flags it (`aria-required-children` on the tree), so keep the trailing to badges and text and offer actions through a menu or the keyboard. JS: `value`, `label`, `icon`, `expanded`, `lazy`, `loading`, `selected`, `checked`, `disabled`, `parentItem`, `childItems`, `isBranch`, `rowElement`, `iconElement`.

**`ark-toaster`** — `position` (`top-left` … `bottom-right`), `rich-colors` (the whole card in the color of its type; without it only the icon has the color), `close-button` (`"false"` hides), `max-visible` (default 4; the rest wait in a queue with their timer paused and show up as others leave), `duration` (ms, default 4000; `0` and `Infinity` keep toasts until dismissed; a `loading` toast never dismisses itself), `lang`, `theme`. While the pointer or the focus is on a toast, and while the tab is hidden, the timers of all the toasts in view stop, and then go on from where they were. Fed by the `toast` service from `@tooark/core` (`toast(title, options)`, `toast.success(title, options)`, …) or by the element's own methods, `toast({ title, ... })` (a single options object) and `dismiss(id?)`; emits `ark-toast-action` with `detail: { id, actionId }` when an action button is clicked. Each card carries its type in `data-toast-type`. The stack is the component's own `popover="manual"`: it enters the top layer with the first toast and leaves it when empty, with no `z-index` to fight, and it re-enters on every new toast, so a toast fired while a dialog, drawer or menu is open shows above their scrim (unless keyboard focus is inside a toast, which stays where it is). When the toasts do not fit the screen the stack scrolls, with the newest one in view. Every toast is announced to screen readers, title and description: `error` and `warning` interrupt the current speech and start with the type in words, toasts fired together are read as one message, and a repeated `id` speaks again only when its text changed. Do not call `announce()` for the same message. A click on a toast button leaves the focus where it was; closed from the keyboard, the focus goes to the next toast or, after the last one, back to where it came from.

**`ark-chart`** (`@tooark/chart`) — an ECharts chart as a Custom Element, with `echarts` as a peer dependency. The ECharts `option` goes in as a JS property, and `aria-label` names the chart. `theme` (`auto`, default / `light` / `dark`), `palette` (`default` / `tokens`, the series in the `--ark-color-*` colors), `renderer` (`canvas`, default / `svg`), `height` (default `320px`), `auto-resize` (`"false"` turns it off), `table` (`sr-only` / `visible`, the numbers of the `option` in a data table), `lang`/`locale-json`, `testid`. JS: `option`, `chart` (the ECharts instance), `resolvedTheme`, `resolvedPalette`. Emits `ark-chart-click` with the ECharts params, for the pointer only. Reference and examples: [`@tooark/chart`](packages/chart/README.md).

**`ark-diagram`** (`@tooark/diagram`) — an SVG diagram drawn from the `spec` JS property: zones that nest, nodes and edges. `highlight` (JS property, the ids that light up or failed), `interactive` (a click or the keyboard selects a node, in `selected`), `selectable-edges` (the edges too, in `selected-edge`), `edge-routing` (`straight`, default / `orthogonal`), `no-flow` (no animated dot on the lit edges), `theme`, `lang`/`locale-json`, `aria-label`, `testid`. JS: one property for each attribute, `resolvedTheme`, `focusNode(id)`, `focusEdge(id)`. Emits `ark-select` and `ark-hover` with `detail: { id, kind }`. Reference and examples: [`@tooark/diagram`](packages/diagram/README.md).

**`announce()`** (service, `@tooark/core`, re-exported by the React, Vue and Angular wrappers) — `announce(text, politeness = "polite")` speaks a message to screen readers through a single hidden live region appended to `document.body` (`data-ark="announcer"`, with a `role="status"` child for `polite` and a `role="alert"` child for `assertive`). Components use it to announce a result in place (a button's `status`, "copied", chosen files) without creating live regions inside the host, where the text would join the control's accessible name. Calling it again with the same text announces it again; it is a no-op without a DOM. The last message wins: the text is written 50 ms after the call, and another call with the same politeness before that takes its place (`polite` and `assertive` are independent), so put several messages in one string. A component that announces by itself does it in the same step as its event (`ark-page-change`, a sort in `ark-query-change`), and only one of the two messages is spoken when your handler calls `announce()` too: wait more than 50 ms to have both, or call it from a `setTimeout` of 0 to speak only yours.

**`ark-code-editor`** (`@tooark/code`) — a CodeMirror 6 editor as a Custom Element; the CodeMirror packages are peer dependencies (`@codemirror/state`, `view`, `language`, `commands`, `search`, `autocomplete`, `lang-json`, `lang-javascript`, `lang-yaml`, `@lezer/highlight`), so the page keeps a single copy of each. The text goes through the `value` property (a `value` attribute seeds it) and comes back in `change` with `detail: { value }` on every user edit (not on programmatic `value`). `language` (`json` / `javascript` / `yaml` / `text`, default), `readonly` (no editing and no active-line highlight; the text takes the focus, so the keyboard scrolls, selects, copies, searches and folds it), `placeholder`, `min-height` (CSS length, default `8rem`; the editor grows with its content), `max-height` (CSS length, off by default, better in `rem` so that it grows with the reader's font size; above it the content scrolls inside the editor, gutters included, as a file view; `min-height` wins when larger, as in CSS, and `single-line` ignores it), `line-numbers` and `fold` (on by default, `"false"` turns them off), `wrap` (visual line wrapping instead of horizontal scrolling), `theme` (`auto`, default, follows the page's `color-scheme` and runtime toggles through `observeColorScheme`; `light`/`dark` force a side), `testid`. **Indentation:** `indent-style` (`space`, default / `tab`) and `indent-size` (1 to 16: spaces per level or the visual width of a tab, default 2) drive Tab, Enter and the JSON formatter; `tab-indent` is on by default (Tab indents, Shift+Tab outdents) and keyboard users leave the editor with Esc then Tab (CodeMirror's tab-focus mode, also toggled by Ctrl+M, Shift+Alt+M on macOS; inside a panel that Esc closes, such as `ark-dialog`, the first Esc only frees the Tab key and the second closes the panel), or set `tab-indent="false"` to keep Tab as plain navigation. A field that holds Tab has to say how to leave it (WCAG 2.1.2): a screen reader reads the sentence as the description of the field, and `tab-hint`, off by default, also shows it below the editor (`data-ark="code-editor-tab-hint"`); it follows `setArkLocale()`, whose JSON can replace it (key `tabHint`, where `{key}` is the shortcut). **Line endings:** `line-ending` (`auto`, default / `lf` / `crlf`) applies at the boundary only — the document is LF inside, `value` (also before the editor is in the page) and `change` come out with the configured ending, and `auto` keeps whatever the last assigned value used (`resolvedLineEnding` tells which). **Completions:** the language's own (JavaScript keywords, snippets and local variables), `variableKeys` (offered after `{{`, inserting `{{key}}` or just the key when the closing `}}` is already there), `completions` (words offered in any language, CodeMirror's `{ label, type?, detail?, info?, apply? }`), `completionSource` (a CodeMirror source with context); Ctrl+Space opens the list any time and `autocomplete="false"` turns everything off. **Formatting:** `format()` (also Shift+Alt+F) reformats the document — JSON works out of the box with the configured indentation and only the whitespace changes (long numbers, `10.50`, repeated keys and escapes stay as written), other languages need the `formatter(value, language)` JS property (Prettier, js-yaml… stays in the app); invalid JSON or a throwing formatter emits `ark-format-error` with `detail: { error }` and resolves `false`; a successful format is a real edit (undo history, `change`), and `canFormat` says whether the current language can be formatted. **Opt-in extras**, off until you set them: `variables` (`{ key, scope?, intent?, value? }[]`) paints each `{{key}}` with the intent's soft colors (inside JSON strings too) with a scope and value tooltip that needs a mouse (on a touch screen the value shows in the completion list), `mark-unknown-variables` marks a `{{key}}` outside `variables`/`variableKeys` in `danger`, and `single-line` makes a one-line field at the control height of `size` (`xs`–`xl`, which also scales the font) where Enter emits `ark-submit` with `detail: { value }`. The `extensions` JS property, off by default too, adds CodeMirror extensions of your own after the library's without recreating the editor: a grammar it does not ship, such as one `@codemirror/language-data` loads by file name (leave `language` at `text`; the syntax colors stay the library's), a gutter such as blame (`Prec.high` puts it before the line numbers), decorations; keep the reference stable, since a new one reconfigures. CodeMirror's own words (the search panel, the fold markers, the completion list and what it tells a screen reader) are in English whatever the language of the page: translate them there with `EditorState.phrases` (the list is in the [package README](packages/code/README.md#app-extensions)). `aria-label` names the editable content (CodeMirror's `role="textbox"`). JS: `value`, `variableKeys`, `variables`, `markUnknownVariables`, `singleLine`, `size`, `completions`, `completionSource`, `formatter`, `extensions`, `format()`, `canFormat`, `language`, `readonly`, `wrap`, `lineNumbers`, `fold`, `placeholder`, `minHeight`, `maxHeight`, `indentStyle`, `indentSize`, `lineEnding`, `resolvedLineEnding`, `tabIndent`, `tabHint`, `autocomplete`, `theme`, `resolvedTheme`, `view` (the `EditorView`), `focus()`. Keys: Ctrl/Cmd+F search panel, Ctrl/Cmd+Z undo, Ctrl+Y redo (Cmd+Shift+Z on macOS), Ctrl+Space completions, Shift+Alt+F format. A phone has no Ctrl and no Tab: for search, undo and indentation there, give the page buttons that call CodeMirror's commands (`openSearchPanel`, `undo`, `indentMore`…) with `editor.view`. The chrome (surface, text, borders, selection, gutters, tooltips) reads the `--ark-color-*` tokens with fallbacks, so it matches the app theme even without `@tooark/web-components` styles; the syntax colors are the `--ark-syntax-*` tokens (`keyword`, `string`, `number`, `property`, `comment`, `atom`, `punctuation`, `invalid`, each a `light-dark()` pair resolved by the editor's own theme) with the same values built in as fallbacks, so overriding one on an ancestor themes the editor, and your own `<pre>` can use them too. `createCodeEditor(parent, options)` from the same package gives the imperative engine (`getValue`/`setValue`, every `set*`, `format`, `resolvedTheme`, `focus`, `destroy`, `view`) without the element, and `registerTooarkCode()` defines it.

**`ark-wysiwyg-editor`** / **`ark-wysiwyg-viewer`** (`@tooark/wysiwyg`) — Tiptap editor and read-only viewer sharing one schema. Content travels as Tiptap JSON through the `content` property (never raw HTML) and is sanitized on the way in by `sanitizeWysiwygContent`: nodes and marks outside the schema are dropped, `href`/`src`/`poster` must be http(s), mailto, tel or a relative path starting with `/`, `#`, `?`, `./` or `../` (`javascript:`, `data:`, `blob:` and any other scheme are removed), colors must be a hex value, a CSS color name or `rgb()`/`hsl()` and `textAlign`/heading `level` are clamped, a link keeps only its address and title, and blocks nested more than 50 levels deep are dropped; whatever is pasted follows the same rules. Links always render with `target="_blank"` and `rel="noopener noreferrer nofollow"`. Setting `content` does not emit `ark-wysiwyg-change` and is kept out of the undo history. `toolbar` lists groups and/or items, comma-separated: `style` (a native select with Normal and Heading 1–4), `marks` (bold, italic, underline, strike, code), `color` (text color and highlight, each a palette popover fed by `colors`/`highlights`, JSON arrays of colors in those same forms (hex, CSS name, `rgb()`/`hsl()`; anything else is dropped), default nine mid-tones and six pastels; a text color goes into the document as it is and does not follow the theme of whoever reads it, and no single color keeps 4.5:1 against both the light and the dark background: in an app with both themes, prefer the `highlight` item alone, whose text stays dark in either), `align` (left, center, right, justify), `lists` (bulleted, numbered, indent/outdent — list items only), `link` (popover with the URL, applies to the selection or inserts the URL as linked text, prefixes `https://` to a bare host, refuses unsafe schemes inline), `media` (image, video), `blocks` (quote, rule), `clear` (clear formatting) and `history`; `all` enables everything, `none` hides the bar, and the default is `style,marks,lists,link,blocks,clear,history`. The toolbar is a `role="toolbar"` with a single tab stop (arrows, Home/End) and its labels follow `lang` (`en`, default / `pt` / `es`) with `locale-json` overrides. In a list, Tab indents the item and Shift+Tab takes it out, and Tab at the start of the paragraph right after a list pulls it in; with nothing left to change, both move the focus, as in the rest of the text. **Media never becomes base64:** set the `uploadFile(file, kind)` JS property to a function that stores the file wherever the app wants and resolves `{ src, alt?, title?, poster? }`; the editor inserts only that URL (validated with the same allow-list). It may be a new function on every render, files pasted or dropped together enter in order, and an upload that ends while the person writes elsewhere takes neither the cursor nor the focus. Every `image/*` file reaches it, SVG included, and an SVG opened directly runs its scripts on the domain that serves it: accept a list of formats checked by content, or serve the uploads from another domain. Without the hook the `media` group is not rendered even with `all`, and no image or video enters by pasting, dropping or typing `![alt](url)` (the media in the JSON of `content` always shows); `max-file-size` (bytes, default 10 MiB) and unsupported types are refused too, always with `ark-wysiwyg-upload-error` (`detail: { reason, file, error? }`, reasons `no-uploader`, `unsupported-type`, `too-large`, `invalid-src`, `failed`). `theme` (`auto`, default, follows the page at runtime / `light` / `dark`), `placeholder`, `editable="false"` (a read-only field: Tab reaches the text, a screen reader says that it cannot be changed, and Ctrl/Cmd+A selects the document and nothing else on the page), `aria-label` (names the editable content, Tiptap's `role="textbox"`), `testid` (`data-ark="wysiwyg-editor"` on the root with `-toolbar` and `-content` parts; the viewer `wysiwyg-viewer` and `-content`); changing any of them keeps the cursor, the undo history and the uploads in progress, and `editable` does not emit `ark-wysiwyg-change`. Both hosts are `display: block` and shrink as a flex or grid item; an item of yours around them needs `min-width: 0` (a grid column, `minmax(0, 1fr)`), or a long URL makes the page scroll sideways on a phone. JS: `content`, `uploadFile`, `colors`, `highlights`, `insertFile(file)`, `focus()` (goes to the text, with the cursor where it was; the `autofocus` of an `ark-dialog` or `ark-drawer` gets there too), `resolvedTheme`, `editor` (the Tiptap instance); the same engine is exposed as `createWysiwygEditor`/`createWysiwygViewer` without the elements.

**Overlay helpers** (`@tooark/core`) — the pieces `ark-dialog` is built from, for overlays of your own on the Popover API. `trapFocus(container, { initial, returnTo, onOutsidePointer, onActiveChange })` returns a release function: Tab and Shift+Tab cycle through the container (between its ends the browser moves the focus, so the fields of a shadow root and an `iframe` are stops too, and a component that cancels the key keeps it), focus that escapes comes back to where it was (the last element focused inside the container, `initial` when that one left, and the container itself when it cannot take the focus right now or there is neither), pointer events that start outside are cancelled at capture for the whole gesture, so a scrim click that closes the overlay never activates what is behind it (the `pointerdown` is reported to `onOutsidePointer`, e.g. to close on the scrim), and so is a file dropped outside, popovers opened on top are left alone (one on its way out through `closePopover` still takes the pointer but no longer holds the focus), nested traps stack, the container of a trap underneath is not a popover on top (the dialog that opened another one takes neither the focus nor the clicks while the other is open), and releasing restores focus to `returnTo` (default: the element focused at activation) one microtask later, and only while the focus is still inside the container or on `<body>`: a framework that refocuses the previously focused element at the end of its own update (React, on every commit) would undo a synchronous return, and an app that moved the focus elsewhere on purpose keeps its choice. When `returnTo` can no longer take the focus (it sits in an overlay that has closed, is the panel of one, or left the page), the `returnTo` of that overlay's trap is used; a `returnTo` on `<body>` counts as none, and the element focused at activation is used when it is outside the container. While it is active, the trap also takes the focus to the container when the focused element stops accepting it: it left the page or stopped being rendered (a row removed with its button), became `disabled` (a field during a submit, a `<fieldset disabled>`), went `inert`, or lost what made it focusable; the browser drops the focus on `<body>`, where Esc no longer reaches the overlay. The container, never another control, so an Enter repeated during the submit activates nothing; when the element was in a popover on top (the button of a toast), the focus comes back to where it was. A `blur()` of your own, with the element still focusable, is left alone. An Esc pressed with the focus on `<body>` (after that `blur()`, or a click on the text of a toast) is handed to the container as a `keydown`, unless you already cancelled it or a light-dismiss popover is open, which the browser closes with it. `onActiveChange(active)` is called with `true` when the container becomes the panel on top, and with `false` when it stops being it: another one opened above it, your app hid the part of the page it is in, or the trap was released. `openPopover(host, preset, options)` calls `showPopover()` then `arkEnter`; `closePopover(host, preset, options)` runs `arkExit` first and only then `hidePopover()`, and a reopen during the exit abandons it. `openPopover` also takes `lockScroll: true` (what `ark-dialog`, `ark-drawer` and `ark-command-palette` pass): `lockScroll(owner)` sets `overflow: hidden` on the root element plus a `padding-right` the size of the scrollbar that disappeared (also exposed as `--ark-scroll-lock-gap` while there is one, for fixed elements of your own to compensate with `var(--ark-scroll-lock-gap, 0px)`), reference-counted by owner so stacked overlays release only when the last one closes; `closePopover` calls `unlockScroll(owner)` after the exit, and `isScrollLocked()` tells whether any lock is active. While the app hides the part of the page the container is in, `trapFocus` waits and the lock taken by `openPopover` lets the page scroll; both hold it again when that part shows (a `lockScroll(owner)` of your own watches nothing). `positionAnchored(panel, anchor, { side, align, offset, padding, onPlace, onAnchorHidden })` places a `position: fixed` panel, already open, next to an element or a `{ x, y, width, height }` rect from `getBoundingClientRect()`: preferred side with a flip to the opposite one when there is no room, alignment along that side, sliding to stay inside the viewport and clear of the safe area (`--ark-safe-area-*`); it writes `left`/`top`/`transform-origin` inline plus `data-ark-side`/`data-ark-align` on the panel, sets `right` and `bottom` to `auto` unless you wrote them on the element, and repositions on scroll, on resize, when the size of the panel changes and while an animation moves the anchor, until the returned dispose runs. `onAnchorHidden` is called when the anchor element leaves the window or the scroll area it is in. `focusableElements(root)` lists the tabbable elements in DOM order (editable areas included; of a group of native radios with one checked, only that one); `isPopoverOpen(host)` checks `:popover-open`.

Four more keep the overlays you build in step with the ones of the library. Call `markPopoversBelow(panel)` right before showing a panel, and `hasPopoverAbove(panel)` in its `keydown`: `true` means that the Esc is for a light-dismiss popover open on top, which the browser closes if you leave the event alone. Call `setFocusReturn(panel, returnTo)` each time a menu or popover of yours opens: a dialog opened from inside it returns the focus to `returnTo` when the button that opened it is gone. For a panel without a trap, `returnFocus(target)` takes the same path when it closes: it focuses `target` or, when that went away with its overlay, what opened that overlay, and gives `false` when nobody took the focus.

---

## 🎬 Motion system

Motion is designed in three layers so the components stay dependency-free:

1. **Tokens** (`@tooark/tokens`) — durations (`--ark-duration-none/instant/quick/default/moderate/gentle/slow/long`, 0–1000 ms), easing curves (`--ark-ease-linear/standard/in/out/in-out/overshoot/sheet`) and the slide distance. `prefers-reduced-motion` zeroes every duration at the token level, covering the whole system at once.
2. **Presets** (`@tooark/core`) — zero-dependency CSS keyframes/classes (`.ark-animate-*`, `.ark-skeleton`, `.ark-skeleton-animated`) and WAAPI helpers (`arkEnter`, `arkExit`) used by the components themselves (e.g. toast enter/exit).
3. **`@tooark/motion`** (opt-in) — `arkStaggerEnter`, `arkReveal`, `arkFlip` and `arkSwipe` on top of the Motion library, for spring physics and scroll-driven effects. Only projects that install this package pay for the library.

Duration scale (`ArkDuration` in TypeScript, `--ark-duration-*` in CSS, `ARK_DURATION_MS` as the JS mirror). `arkEnter`, `arkExit`, `arkStaggerEnter` and `arkReveal` accept either a token name or a raw number in milliseconds (`arkFlip` and `arkSwipe` run on springs and take no duration):

| Token      | Value   | Intended use                                                                              |
| ---------- | ------- | ----------------------------------------------------------------------------------------- |
| `none`     | 0 ms    | Disables the transition (what every token becomes under `prefers-reduced-motion`).        |
| `instant`  | 75 ms   | Micro-feedback: hover, focus ring, pressed state.                                         |
| `quick`    | 150 ms  | Small elements entering/leaving (popups, tooltips, calendar grid); default for `arkExit`. |
| `default`  | 250 ms  | Default for `arkEnter`, `arkStaggerEnter` and the `.ark-animate-*` presets.               |
| `moderate` | 350 ms  | Emphatic feedback (`.ark-animate-shake`) and medium-sized surfaces.                       |
| `gentle`   | 500 ms  | Large surfaces: panels, drawers, page-level transitions.                                  |
| `slow`     | 700 ms  | Orchestrated sequences and staggered lists.                                               |
| `long`     | 1000 ms | Ambient motion: loaders, progress, attention loops.                                       |

Easing curves (`ArkEasing` in TypeScript, `--ark-ease-*` in CSS, `ARK_EASING_CSS` as the JS mirror). The helpers also accept any CSS timing function as a string, and `@tooark/motion` accepts a cubic-bezier array or a Motion easing name:

| Token       | Curve                               | Intended use                                                                                                 |
| ----------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `linear`    | `linear`                            | Continuous motion: spinners, progress, marquee (`.ark-animate-spin`).                                        |
| `standard`  | `cubic-bezier(0.2, 0, 0, 1)`        | General-purpose transitions between on-screen states.                                                        |
| `in`        | `cubic-bezier(0.4, 0, 1, 1)`        | Accelerating exits; default for `arkExit`.                                                                   |
| `out`       | `cubic-bezier(0, 0, 0.2, 1)`        | Decelerating enters; default for `arkEnter`, `arkStaggerEnter` and the `.ark-animate-*` presets.             |
| `in-out`    | `cubic-bezier(0.4, 0, 0.2, 1)`      | Symmetric state changes: shake, pulse.                                                                       |
| `overshoot` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful enters that overshoot and settle (Motion's `backOut`). For real spring physics use `@tooark/motion`. |
| `sheet`     | `cubic-bezier(0.32, 0.72, 0, 1)`    | Sheets and drawers sliding in from an edge: fast start, long settle (`ark-drawer` enter).                    |

Motion tokens are overridden like the color tokens, with one rule: keep duration overrides inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce` everything the components of `@tooark/web-components` animate stops: the transitions of the controls (color, ring, the `ark-switch` thumb) last `--ark-duration-quick`, which becomes 0, the `.ark-animate-*` presets and the JS helpers run at 0 ms regardless of `--ark-animate-duration` or of a token redefined on a subtree, and the root tokens are zeroed with `!important`, so a `:root` override written outside that media query cannot re-enable your own token-driven CSS by accident. To deliberately keep motion under reduced motion, declare the token with `!important` (or override the preset's `animation-duration`) inside your own `@media (prefers-reduced-motion: reduce)` block, in a stylesheet that loads after the library's.

```css
@media (prefers-reduced-motion: no-preference) {
  :root {
    --ark-duration-default: 180ms;
    --ark-duration-gentle: 400ms;
  }
}
```

**Continuous loaders are exempt from reduced motion by design.** `.ark-animate-spin` (the spinner inside `ark-button`) keeps spinning under `prefers-reduced-motion: reduce`: reduced motion exists to avoid vestibular discomfort, which a 1 em rotation does not cause, while a frozen spinner removes the only sign that something is in progress. That is also why it runs on a fixed `1s` instead of a duration token, which the zeroing would freeze. Attention loops do stop: `.ark-animate-shake`, `.ark-animate-pulse` and `.ark-skeleton-animated`. `.ark-skeleton` itself is static by default (an infinite pulse on the one region with nothing to read draws the eye and falls under WCAG 2.2.2); add `.ark-skeleton-animated` to opt into the shimmer (a highlight sweeping left to right; shift its phase with a negative `animation-delay` so neighbours do not sweep together, as `ark-skeleton` does), and give the content that replaces a skeleton `.ark-animate-fade-in` if you want it to ease in. If your app has a rule that zeroes every animation under reduced motion, leave the loaders out of it. Both selectors are public; the second is the bar of an indeterminate `ark-progress`:

```css
@media (prefers-reduced-motion: reduce) {
  :not(.ark-animate-spin, ark-progress[data-ark-indeterminate] [data-ark="progress-bar"]),
  ::before,
  ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 🚀 Getting started

Live examples of every component, with their interaction tests, are in the **[Storybook](https://tooark.com/web-components/)**. The sections below take you from installation to a working form in each environment.

### Installation

All `@tooark/*` packages are published together, with one version and TypeScript types, as ESM + CJS (the React, Vue and Angular wrappers are ESM only). Install the package for your stack. A framework wrapper pulls `@tooark/web-components`, `@tooark/core` and `@tooark/tokens` along, but a package manager with isolated dependencies (pnpm) only lets you import your direct ones, so the table also lists `@tooark/web-components`, whose stylesheet you import:

| Stack                           | Install                                                                                                                                                                                                                                   | Peer dependencies you provide                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Vanilla / any framework         | `pnpm add @tooark/web-components` (plus `@tooark/core` to call `toast()`, `announce()` or `setArkLocale()`)                                                                                                                               | —                                                            |
| React 18 / 19                   | `pnpm add @tooark/react @tooark/web-components`                                                                                                                                                                                           | `react`, `react-dom` ≥ 18                                    |
| Vue 3                           | `pnpm add @tooark/vue @tooark/web-components`                                                                                                                                                                                             | `vue` ≥ 3                                                    |
| Angular                         | `pnpm add @tooark/angular @tooark/web-components`                                                                                                                                                                                         | `@angular/core`, `@angular/common` ≥ 21.2.19                 |
| Charts (`ark-chart`)            | `pnpm add @tooark/chart echarts` (wrappers: `@tooark/react/chart`, `@tooark/vue/chart`, `@tooark/angular/chart`; with your own `echarts/core` build, `@tooark/chart/core` and the `/chart-core` subpaths)                                 | `echarts` ≥ 5                                                |
| Rich text (`ark-wysiwyg-*`)     | `pnpm add @tooark/wysiwyg` (wrappers: the `/wysiwyg` subpath of each wrapper package)                                                                                                                                                     | — (Tiptap comes as a dependency)                             |
| Code editor (`ark-code-editor`) | `pnpm add @tooark/code @codemirror/state @codemirror/view @codemirror/language @codemirror/commands @codemirror/search @codemirror/autocomplete @codemirror/lang-json @codemirror/lang-javascript @codemirror/lang-yaml @lezer/highlight` | the CodeMirror packages, so your page keeps one copy of each |
| Diagrams (`ark-diagram`)        | `pnpm add @tooark/diagram` (wrappers: `@tooark/react/diagram`, `@tooark/vue/diagram`, `@tooark/angular/diagram`)                                                                                                                          | —                                                            |
| Advanced motion                 | `pnpm add @tooark/motion`                                                                                                                                                                                                                 | — (the Motion library comes as a dependency)                 |

Two things every setup needs, whatever the framework: **import the stylesheet once** (`@tooark/web-components/styles.css`, the only CSS you need — tokens, motion presets and component styles) and **register the elements** (`registerTooarkComponents()`; the React, Vue and Angular wrappers do this for you on first render). The side packages register their own elements (`registerTooarkChart()`, `registerTooarkWysiwyg()`, `registerTooarkCode()`, `registerTooarkDiagram()`), and their wrappers call these functions for you.

**Bundle size.** `registerTooarkComponents()` defines every element, so a bundle that calls it carries all of them, whichever ones the page uses: about 565 kB minified and before compression (133 kB gzip) on 1.14.0, `@tooark/core` not counted. Since 1.10.0 the package ships one file per module, so a page that imports only some classes and defines them by hand carries only those: about 11 kB for `ArkBadge`, 14 kB for `ArkDialog`, 15 kB for `ArkInput` and 20 kB for `ArkButton`, with esbuild and Rolldown alike (on 1.9.4 a single class still carried about 389 kB). `registerTooarkElements(...classes)` defines the classes you pass and, before each one, what it creates inside or coordinates, which every class lists in its static `dependencies` (the input, calendar and clock of `ark-datepicker`, the select of `ark-pagination`, the tab of `ark-tabs`, the items of `ark-menu`, `ark-nav`, `ark-tree`, `ark-accordion`, `ark-breadcrumb`, `ark-stepper` and `ark-timeline`, the radios of `ark-radio-group`...), so you name only the elements your page writes; it skips a tag already defined, and does nothing without `customElements`. The wrapper packages offer the same choice: their main entry (`@tooark/react`, `@tooark/vue`, `@tooark/angular`) registers every element on the first wrapper, as always (a raw tag next to a wrapper relies on it), while `@tooark/react/elements`, `@tooark/vue/elements` and `@tooark/angular/elements` export the same wrappers, each registering only its own element and its `dependencies`: about 26 kB for `ArkButton` from `@tooark/react/elements` against 570 kB from `@tooark/react`, and 28 kB against 507 kB for `ArkButtonComponent` in a production `ng build` of 1.10.0 (each package's README has the details). Otherwise, load the library in a lazy chunk if the first screen does not need it, keeping the `styles.css` import in your entry (see below). The stylesheet has no such choice: it is one file for every component, whichever ones the page uses, about 128 kB minified (19 kB gzip).

```ts
import { ArkButton, ArkDialog, registerTooarkElements } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

// Only these two classes (and what they create inside) go into the bundle.
registerTooarkElements(ArkButton, ArkDialog);
```

### Browser support

| Browser             | Minimum version |
| ------------------- | --------------- |
| Chrome, Edge        | 123             |
| Firefox             | 128             |
| Safari (macOS, iOS) | 17.5            |

These are the first versions with everything the components depend on: `light-dark()`, which gives every color, the Popover API, which opens every panel over the page, and what Tailwind v4, which builds the stylesheet, asks for. Below them there is no fallback: without `light-dark()` the components lose their colors, and without the Popover API `ark-menu` and `ark-popover` do not show. In a supported version only decoration can be missing: Firefox 128 has no `@starting-style`, so `ark-menu` and `ark-popover` open and close at once, without the transition. On iOS and iPadOS before 18.3, tapping outside does not close either of them, a [WebKit bug](https://webkit.org/b/267688).

The test suite runs in the current Chromium, Firefox and WebKit, not in the minimum versions.

In a browser without the Popover API some closed panels also stay in the page. The bubble of `ark-tooltip` and the color and link panels of the `ark-wysiwyg-editor` toolbar are always in view. The calendar of `ark-datepicker` shows from the start; once closed, it and the list of `ark-combobox` are transparent but still catch the clicks meant for what is under them.

### Vanilla / any framework

```ts
import { registerTooarkComponents } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

registerTooarkComponents();
```

`styles.css` is made to live next to your own CSS framework:

- **No global reset.** Tailwind's preflight is not shipped; a scoped reset applies only inside `ark-*` elements, the HTML you write in them included.
- **Prefixed utilities and variables.** Every component class is `ark:*` (e.g. `ark:inline-flex`) and theme variables are `--ark-*` (e.g. `--ark-color-primary`), so no class or theme variable collides with a Tailwind v3/v4 setup in your app.
- **Your classes on an `ark-*` host win.** The stylesheet uses Tailwind v4's cascade layer names (`theme`, `base`, `components`, `utilities`), which merge across stylesheets, and keeps its own utilities in a sublayer of `components` (`components.ark-utilities`, after `components.ark-structure`, which holds the structural rules). So when a Tailwind v4 utility of yours and a component class set the same property on the same host (`hidden` against `ark:inline-flex`, `p-0` against `ark:px-4`, `w-full`, `items-start`), yours wins in any import order, also when the elements load in a lazy chunk. Rules of yours in `@layer components` and CSS outside any layer (Tailwind v3, plain CSS of yours) win too. Before 1.10.0 the library's utilities were in the `utilities` layer, and the stylesheet that loaded later won. One exception, on purpose: a closed overlay stays hidden whatever `display` utility you give it. `class="flex flex-col"` on an `ark-dialog`, `ark-drawer`, `ark-menu`, `ark-popover` or `ark-command-palette`, or on the `slot="content"` node of an `ark-tooltip`, applies while the overlay is open and never shows the closed panel in the page.
- **Your global CSS needs a layer.** By the same rule, a reset of yours outside any layer (a hand-written `* { margin: 0; padding: 0 }`, or the base styles of Tailwind v3, on by default) reaches inside every component and takes its padding, borders and focus ring away. [Global CSS and browser defaults](#global-css-and-browser-defaults) has the fix.

A form with a field, a select, a confirmation dialog and a toast — the same scenario the framework sections below reproduce:

```html
<form id="profile">
  <ark-input name="name" label="Name" placeholder="Your full name" helper="As on your ID" required></ark-input>
  <ark-select
    name="role"
    label="Role"
    options='[{"value":"dev","label":"Developer"},{"value":"ops","label":"Operations"}]'
  ></ark-select>
  <ark-datepicker input mode="date" lang="en" name="since" label="Member since"></ark-datepicker>
  <ark-button type="submit" intent="primary">Save</ark-button>
</form>

<ark-dialog id="confirm" label="Publish changes?" lang="en">
  <p>Your profile will be visible to the whole team.</p>
  <div slot="footer">
    <ark-button variant="ghost" data-action="cancel">Cancel</ark-button>
    <ark-button intent="primary" data-action="publish">Publish</ark-button>
  </div>
</ark-dialog>

<ark-toaster position="bottom-right" lang="en"></ark-toaster>
```

```ts
import { toast } from "@tooark/core";

const form = document.querySelector<HTMLFormElement>("#profile")!;
const dialog = document.querySelector("ark-dialog")!; // `show()`, `close(reason)`, `open`

form.addEventListener("submit", (event) => {
  event.preventDefault();
  dialog.show(); // popover on the top layer: focus trapped, Esc and the scrim close it
});

dialog.addEventListener("click", (event) => {
  const action = (event.target as HTMLElement).closest("[data-action]")?.getAttribute("data-action");
  if (action === "publish") {
    const data = Object.fromEntries(new FormData(form)); // { name, role, since: "YYYY-MM-DD" }
    toast.success("Profile published", { description: `Welcome, ${data.name}.` });
  }
  if (action) dialog.close();
});

// Every ark-* element also works as a plain DOM API: attributes, properties and custom events.
document.querySelector("ark-select")!.addEventListener("change", (event) => {
  console.log((event as CustomEvent<{ value: string }>).detail.value);
});
```

`events` on `ark-calendar`/`ark-scheduler`, `rows` on `ark-kv-editor`, `rows`/`columns` on `ark-data-view` and `options` on `ark-select` also accept the JS property, which avoids serializing JSON into the attribute:

```ts
document.querySelector("ark-scheduler")!.events = [
  { id: "1", title: "Daily", start: "2026-09-01T09:00", end: "2026-09-01T09:15", intent: "info" }
];
```

`ark-data-view` takes its records and columns the same way; a column's `render` returns a DOM node (or a text) for the cell:

```ts
const view = document.querySelector("ark-data-view")!;
view.columns = [
  {
    key: "name",
    label: "User",
    sortable: true,
    render: ({ row }) => {
      const avatar = document.createElement("ark-avatar");
      avatar.setAttribute("name", row.name);
      return avatar;
    }
  },
  { key: "role", label: "Role" }
];
view.rows = users;
view.clickable = true; // without it, a click on a row does nothing
view.addEventListener("ark-row-click", (event) => {
  const { row } = (event as CustomEvent<ArkDataViewRowClickDetail<User>>).detail; // type from @tooark/core
  openUser(row);
});
```

### React

`@tooark/react` exports one component per element (`ArkButton`, `ArkInput`, `ArkDialog`, …) with camelCase, typed props, plus the `toast` and `announce` services re-exported from `@tooark/core`. List props (`events`, `options`, `colors`) are serialized for you and `rows` is set as the JS property, like `columns`, `selected`, `cardRender`, `rowIntent` and `rowIntentLabel` on `ArkDataView`, which is generic over your record type (`<ArkDataView<User> rows={users} … />` types the column `render` and `event.detail.row`) and draws the cells in JSX; `localeJson` takes an object on `ArkCalendar` and `ArkDatepicker` and a JSON string on the other components. Custom events become handlers receiving the `CustomEvent` (`onChange`, `onClose`, `onSelect`, …), except on `ArkCalendar`, `ArkDatepicker`, `ArkClock`, `ArkCarousel` and `ArkScheduler`, whose handlers (`onChange`, `onSlideChange`, `onEventClick`, …) receive the `detail`. `ArkButtonProps` also accepts the typed DOM attributes and handlers (`onClick`, `onFocus`, `id`, `style`, …). Import the stylesheet once (in `main.tsx` or your root layout) and use the components anywhere:

```tsx
// main.tsx
import "@tooark/web-components/styles.css";
```

```tsx
import { ArkButton, ArkDialog, ArkInput, ArkSelect, ArkToaster, toast } from "@tooark/react";
import { type FormEvent, useState } from "react";

const ROLES = [
  { value: "dev", label: "Developer" },
  { value: "ops", label: "Operations" }
];

export function ProfileForm() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("dev");
  const [confirming, setConfirming] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    setConfirming(true);
  }

  function publish() {
    setConfirming(false);
    toast.success("Profile published", { description: `Welcome, ${name}.` });
  }

  return (
    <form onSubmit={submit}>
      {/* Native events bubble from the inner control: read the value from event.target */}
      <ArkInput label="Name" value={name} required onInput={(e) => setName((e.target as HTMLInputElement).value)} />
      {/* ark-select consolidates its own `change` CustomEvent with detail.value */}
      <ArkSelect label="Role" options={ROLES} value={role} onChange={(e) => setRole(e.detail.value)} />
      <ArkButton type="submit" intent="primary">
        Save
      </ArkButton>

      {/* `open` is the source of truth: turning it off animates the exit (unmounting closes without animation) */}
      <ArkDialog label="Publish changes?" open={confirming} onClose={() => setConfirming(false)}>
        <p>Your profile will be visible to the whole team.</p>
        <div slot="footer">
          <ArkButton variant="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </ArkButton>
          <ArkButton intent="primary" onClick={publish}>
            Publish
          </ArkButton>
        </div>
      </ArkDialog>

      <ArkToaster position="bottom-right" />
    </form>
  );
}
```

Works with React 18 (attributes) and React 19 (properties): the boolean setters of every element accept both (see `coerceBooleanAttr` in the notes below). Every wrapper forwards `ref` to its `ark-*` element, typed as the element class (`React.ComponentRef<typeof ArkDialog>`), for methods such as `show()` or `focus()`. Every props type also takes React's DOM attributes and handlers (`id`, `style`, `aria-*`, `onClick`, …), typed and forwarded to the element; a boolean `aria-*` (`aria-pressed={true}`) reaches it as `"true"`/`"false"`, while on a raw `ark-*` tag React 19 writes `true` as an empty attribute, so pass the string there. The side packages have wrappers too, in subpaths such as `@tooark/react/chart` ([below](#charts-rich-text-code-and-diagrams)). You can also write any `ark-*` tag directly: `@tooark/react` ships the `IntrinsicElements` typings for all of them, and the tag of a side package needs its `registerTooark*()` in an effect and a `ref` to set the JS properties.

`ArkDataView` draws a column's `render` as JSX: it returns whatever a component would (elements, your own components, text, `null` for nothing), runs again on every render like any child and may close over state. `columns` needs no `useMemo`: a new `render` does not rebuild the table, and a component drawn in a cell stays mounted, with its state, while the table shows its record. `cardRender` does the same for a whole card body.

```tsx
<ArkDataView<User>
  rows={users}
  selectable
  onSelectionChange={(event) => setSelected(event.detail.selected)}
  columns={[
    {
      key: "name",
      label: "User",
      sortable: true,
      render: ({ row }) => (
        <div className="flex items-center gap-3">
          <ArkAvatar name={row.name} size="sm" />
          <div>
            <strong>{row.name}</strong>
            <small className="block">{row.email}</small>
          </div>
        </div>
      )
    },
    { key: "role", label: "Role" }
  ]}
>
  <div slot="selection">
    <ArkButton intent="danger" onClick={removeSelected}>
      Delete
    </ArkButton>
  </div>
</ArkDataView>;
```

### Vue 3

`@tooark/vue` exports one component per element with typed props, plus the `toast` and `announce` services re-exported from `@tooark/core`; custom events keep their native names (`@ark-change`, `@ark-close`, `@ark-select`, …) and deliver the `CustomEvent`, except `@ark-change` of `ArkCalendar`, `ArkDatepicker` and `ArkClock`, `@ark-slide-change` of `ArkCarousel` and the `ArkScheduler` events, which deliver the `detail`. Import the stylesheet once (in `main.ts`) and use the components in any SFC:

```ts
// main.ts
import "@tooark/web-components/styles.css";
```

```vue
<script setup lang="ts">
import { ArkButton, ArkDialog, ArkInput, ArkSelect, ArkToaster, toast } from "@tooark/vue";
import { ref } from "vue";

const roles = [
  { value: "dev", label: "Developer" },
  { value: "ops", label: "Operations" },
];
const name = ref("");
const role = ref("dev");
const confirming = ref(false);

function publish() {
  confirming.value = false;
  toast.success("Profile published", { description: `Welcome, ${name.value}.` });
}
</script>

<template>
  <form @submit.prevent="confirming = true">
    <!-- Native events bubble from the inner control: read the value from event.target -->
    <ArkInput label="Name" :value="name" required @input="name = ($event.target as HTMLInputElement).value" />
    <!-- ark-select consolidates its own `change` CustomEvent with detail.value -->
    <ArkSelect label="Role" :options="roles" :value="role" @change="role = $event.detail.value" />
    <ArkButton type="submit" intent="primary">Save</ArkButton>

    <ArkDialog label="Publish changes?" :open="confirming" @ark-close="confirming = false">
      <p>Your profile will be visible to the whole team.</p>
      <div slot="footer">
        <ArkButton variant="ghost" @click="confirming = false">Cancel</ArkButton>
        <ArkButton intent="primary" @click="publish">Publish</ArkButton>
      </div>
    </ArkDialog>

    <ArkToaster position="bottom-right" />
  </form>
</template>
```

The side packages have wrappers too, in subpaths such as `@tooark/vue/chart` ([below](#charts-rich-text-code-and-diagrams)). When you write an `ark-*` tag directly, tell Vue's compiler that it is a custom element: `compilerOptions.isCustomElement = (tag) => tag.startsWith("ark-")` in `vite.config.ts` (`plugins: [vue({ template: { compilerOptions } })]`).

On `ArkDataView` the content of a cell is a scoped slot named `cell-<key>` (`{ row, column, value, index, view }`), and `#card` (`{ row, index }`) draws a whole card body; a column `render` returning VNodes works too. The slots are reactive like any other: they follow your state and the fields of the record without the element redrawing its cells.

```vue
<ArkDataView :rows="users" :columns="columns" selectable @ark-selection-change="selected = $event.detail.selected">
  <template #cell-name="{ row }">
    <div class="flex items-center gap-3">
      <ArkAvatar :name="row.name" size="sm" />
      <div>
        <strong>{{ row.name }}</strong>
        <small class="block">{{ row.email }}</small>
      </div>
    </div>
  </template>
  <div slot="selection">
    <ArkButton intent="danger" @click="removeSelected">Delete</ArkButton>
  </div>
</ArkDataView>
```

### Angular

`@tooark/angular` exports one standalone component per element (`ArkInputComponent`, `ArkDialogComponent`, …) with the `<ark-*-wrapper>` selector, plus the `toast` and `announce` services re-exported from `@tooark/core`: `@Input()`s for the attributes and `@Output()`s re-emitting the custom events (`changed`, `arkChange`, `arkClose`, `arkSelect`, …) with the `CustomEvent`, except the outputs of the calendar, clock, datepicker, carousel and scheduler, which emit the `detail`. `localeJson` is a JSON string, except on the calendar and datepicker, which take an object, and the kv-editor's `rows` and `valueField` are set as JS properties, like the data-view's `rows`, `columns`, `selected`, `cardRender`, `rowIntent` and `rowIntentLabel`, whose cells take `ng-template`s. Every wrapper exposes the `ark-*` element it renders as `element`, typed as the element class and `null` before the view exists, for the element's methods and properties (`@ViewChild(ArkDialogComponent) dialog!: ArkDialogComponent;`, then `this.dialog.element?.show()`). The wrapper is an element of its own around the `ark-*` one, so only the inputs reach the element: an `id`, `class`, `style` or `data-*` written on the `<ark-*-wrapper>` tag stays on the wrapper (use `element` for those), while native events such as `(click)` bubble up to it. Add the stylesheet to `angular.json` (the path exists because `@tooark/web-components` is a direct dependency, see [Installation](#installation)) and import the components you use:

```json
// angular.json → projects.<app>.architect.build.options
"styles": ["node_modules/@tooark/web-components/dist/styles.css", "src/styles.css"]
```

```ts
import { Component } from "@angular/core";
import {
  ArkButtonComponent,
  ArkDialogComponent,
  ArkInputComponent,
  ArkSelectComponent,
  ArkToasterComponent,
  toast
} from "@tooark/angular";

@Component({
  selector: "app-profile-form",
  standalone: true,
  imports: [ArkInputComponent, ArkSelectComponent, ArkButtonComponent, ArkDialogComponent, ArkToasterComponent],
  template: `
    <form (submit)="$event.preventDefault(); confirming = true">
      <!-- Native events bubble from the inner control: read the value from $event.target -->
      <ark-input-wrapper
        label="Name"
        [value]="name"
        [required]="true"
        (input)="name = $any($event.target).value"
      ></ark-input-wrapper>
      <!-- ark-select consolidates its own change event, re-emitted as (changed) with detail.value -->
      <ark-select-wrapper
        label="Role"
        [options]="roles"
        [value]="role"
        (changed)="role = $event.detail.value"
      ></ark-select-wrapper>
      <ark-button-wrapper type="submit" intent="primary">Save</ark-button-wrapper>

      <ark-dialog-wrapper label="Publish changes?" [open]="confirming" (arkClose)="confirming = false">
        <p>Your profile will be visible to the whole team.</p>
        <div slot="footer">
          <ark-button-wrapper variant="ghost" (click)="confirming = false">Cancel</ark-button-wrapper>
          <ark-button-wrapper intent="primary" (click)="publish()">Publish</ark-button-wrapper>
        </div>
      </ark-dialog-wrapper>

      <ark-toaster-wrapper position="bottom-right"></ark-toaster-wrapper>
    </form>
  `
})
export class ProfileFormComponent {
  roles = [
    { value: "dev", label: "Developer" },
    { value: "ops", label: "Operations" }
  ];
  name = "";
  role = "dev";
  confirming = false;

  publish(): void {
    this.confirming = false;
    toast.success("Profile published", { description: `Welcome, ${this.name}.` });
  }
}
```

The package is built with `ng-packagr` in partial Ivy compilation, so it works in AOT production builds, and requires Angular ≥ 21.2.19 (the floor the workspace enforces for security fixes). The custom elements are registered lazily in each wrapper constructor and skipped on the server, so the wrappers are SSR-safe. The side packages have wrappers too, in secondary entries such as `@tooark/angular/chart` ([below](#charts-rich-text-code-and-diagrams)). To write an `ark-*` tag directly, add `schemas: [CUSTOM_ELEMENTS_SCHEMA]` to the component and call the `registerTooark*()` function in the browser.

On `<ark-data-view-wrapper>` the content of a cell is an `ng-template` marked with `arkDataViewCell="<key>"` (the record in `let-row`, the rest by name: `let-value="value"`, `let-index="index"`, `let-view="view"`), and `arkDataViewCard` draws a whole card body. Import `ArkDataViewCellDirective` and `ArkDataViewCardDirective` next to `ArkDataViewComponent`; the templates are checked with the component that declares them, so they follow its state.

```html
<ark-data-view-wrapper
  [rows]="users"
  [columns]="columns"
  [selectable]="true"
  (arkSelectionChange)="selected = $event.detail.selected"
>
  <ng-template arkDataViewCell="name" let-row>
    <div class="flex items-center gap-3">
      <ark-avatar-wrapper [name]="row.name" size="sm"></ark-avatar-wrapper>
      <div>
        <strong>{{ row.name }}</strong>
        <small class="block">{{ row.email }}</small>
      </div>
    </div>
  </ng-template>
  <div slot="selection">
    <ark-button-wrapper intent="danger" (click)="removeSelected()">Delete</ark-button-wrapper>
  </div>
</ark-data-view-wrapper>
```

### Charts, rich text, code and diagrams

The side packages ship their own Custom Elements, with the same theming (`theme="auto"` follows the page's `color-scheme`, including runtime toggles) and framework wrappers in subpath entry points, so ECharts, CodeMirror and Tiptap only reach the apps that import them: `@tooark/react/chart`, `/code` and `/wysiwyg` (`ArkChart`, `ArkCodeEditor`, `ArkWysiwygEditor`, `ArkWysiwygViewer`), the same subpaths in `@tooark/vue`, and the Angular secondary entries `@tooark/angular/chart`, `/code` and `/wysiwyg` (`<ark-chart-wrapper>`, `<ark-code-editor-wrapper>`, `<ark-wysiwyg-editor-wrapper>`, `<ark-wysiwyg-viewer-wrapper>`). The side package is an optional peer of the wrapper package, so install it yourself (table above); the main entries never import it. For charts there is also `/chart-core` in the three packages: the same wrapper without the registration, for an app that registers `<ark-chart>` through `@tooark/chart/core` with the ECharts it assembles from `echarts/core`, so the whole `echarts` package stays out of the bundle. The wrappers pass `option`, `value`, the code editor's lists and functions and the wysiwyg `content`/`uploadFile` as properties, only when the reference changes, and a controlled editor keeps its cursor (the value or JSON the change event just delivered, passed back, does not rewrite the editor). In React, importing a subpath also types the raw tag's JS properties in JSX (`<ark-chart option={…}>`, `<ark-code-editor value="…" extensions={…}>`); the wysiwyg `content` stays on the wrapper or the ref, because React already types `content` as the `<meta>` text attribute on every element. The tags still work directly in any framework, as described above. In plain JavaScript and in Angular, registering in `main.ts` or later both work: a JS property assigned before `registerTooark*()` runs is picked up when the element upgrades. In React and Vue, register before the app mounts: on a tag that is not registered yet they write `option` or `content` as text, which is lost. On a server-rendered page, where the registration waits for the hydration, use the wrappers (or, in Vue, the `.prop` modifier, which works in any order). `@tooark/diagram` follows the same model, with no third-party dependency: `@tooark/react/diagram` and `@tooark/vue/diagram` (`ArkDiagram`) and `@tooark/angular/diagram` (`<ark-diagram-wrapper>`), with `spec` and `highlight` as properties and `ark-select`/`ark-hover` passed on only from the diagram itself.

```ts
import { registerTooarkChart } from "@tooark/chart"; // ECharts is a peer dependency

registerTooarkChart();
const chart = document.querySelector("ark-chart")!;
chart.setAttribute("aria-label", "Visits by weekday"); // without a name, a screen reader finds an empty drawing
chart.setAttribute("table", "sr-only"); // the same numbers as a table, for screen readers
chart.option = {
  xAxis: { type: "category", data: ["Mon", "Tue", "Wed"] },
  yAxis: {},
  series: [{ type: "bar", data: [120, 200, 150] }]
};
```

```ts
import { registerTooarkWysiwyg } from "@tooark/wysiwyg"; // Tiptap comes as a dependency

registerTooarkWysiwyg();
const editor = document.querySelector("ark-wysiwyg-editor")!;
editor.setAttribute("toolbar", "style,marks,color,lists,link,media,history"); // opt-in groups
editor.uploadFile = async (file) => ({ src: await uploadToMyStorage(file) }); // enables image/video; the JSON keeps only the URL
editor.content = savedJson; // Tiptap JSON, sanitized on the way in
editor.addEventListener("ark-wysiwyg-change", (event) => {
  save((event as CustomEvent<JSONContent>).detail); // type from @tooark/wysiwyg
});
document.querySelector("ark-wysiwyg-viewer")!.content = savedJson;
```

```ts
import { registerTooarkCode } from "@tooark/code"; // CodeMirror packages are peer dependencies

registerTooarkCode();
const editor = document.querySelector("ark-code-editor")!;
editor.setAttribute("language", "json");
editor.variableKeys = ["baseUrl", "token"]; // completions after {{
editor.value = JSON.stringify(body, null, 2);
editor.addEventListener("change", (event) => save((event as CustomEvent<{ value: string }>).detail.value));
```

```ts
import { registerTooarkDiagram } from "@tooark/diagram"; // SVG, no third-party dependency

registerTooarkDiagram();
const diagram = document.querySelector("ark-diagram")!;
diagram.spec = {
  width: 640,
  height: 300,
  zones: [{ id: "vpc", label: "Main network", x: 160, y: 20, width: 460, height: 260 }],
  nodes: [
    { id: "lb", label: "Load balancer", x: 200, y: 120, zone: "vpc" },
    { id: "app", label: "Application", x: 440, y: 120, zone: "vpc" }
  ],
  edges: [{ id: "e1", from: "lb", to: "app", label: ":8080" }]
};
diagram.highlight = { nodes: ["lb", "app"], edges: ["e1"] }; // one step: the rest fades
const pause = document.querySelector("#pause")!; // the dot on a lit edge never stops by itself: offer a pause button
pause.addEventListener("click", () => {
  diagram.noFlow = !diagram.noFlow;
  pause.setAttribute("aria-pressed", String(diagram.noFlow));
});
diagram.addEventListener("ark-select", (event) => {
  // with `interactive`; type from @tooark/diagram
  showDetails((event as CustomEvent<ArkDiagramSelectDetail>).detail.id);
});
```

```tsx
// The same editor through the React subpath (also @tooark/vue/code and @tooark/angular/code).
import { ArkCodeEditor } from "@tooark/react/code";

<ArkCodeEditor
  aria-label="Request body"
  language="json"
  value={body}
  maxHeight="24rem"
  onChange={(event) => setBody(event.detail.value)}
/>;
```

```ts
import { toast } from "@tooark/core"; // also re-exported by @tooark/react, @tooark/vue and @tooark/angular

toast.success("Saved", { description: "Your changes were published." });
```

### Recipes

Compositions of what already ships, not components of their own. The test suite runs the code of each one as it is on this page. In React, Vue and Angular, `announce()` also comes from the wrapper package, next to `toast`.

#### Content

**"Was this helpful?"** — two toggles in an exclusive group. Each toggle is named by its `aria-label`, the group by its own, and a second click on the pressed one clears the answer (`value` goes back to `""`). The outline marks the answer, because an emoji does not take the text color of a pressed toggle:

```html
<ark-toggle-group id="helpful" aria-label="Was this page helpful?" size="sm">
  <ark-toggle value="yes" aria-label="Yes, it helped">👍</ark-toggle>
  <ark-toggle value="no" aria-label="No, it did not help">👎</ark-toggle>
</ark-toggle-group>
```

```css
#helpful ark-toggle[pressed] {
  outline: 2px solid var(--ark-color-primary-ring);
  outline-offset: -2px;
}
```

```js
document.querySelector("#helpful").addEventListener("change", (event) => {
  sendFeedback(event.detail.value); // "yes", "no" or ""
});
```

**A stat tile** — an `ark-card` with the label as its heading, the number as its body and the variation as an `ark-badge`, whose text says the direction so the color is never the only cue. `heading-level` puts the label at the right depth of your page:

```html
<div class="stats">
  <ark-card heading="Requests" heading-level="3" padding="sm">
    <p class="stat-value">1,284</p>
    <ark-badge intent="success" variant="soft" size="sm">12% more than last week</ark-badge>
  </ark-card>
  <ark-card heading="Failures" heading-level="3" padding="sm">
    <p class="stat-value">12</p>
    <ark-badge intent="danger" variant="soft" size="sm">3 more than last week</ark-badge>
  </ark-card>
</div>
```

```css
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 1rem;
}

.stats ark-badge {
  justify-self: start; /* the card is a grid and would stretch it */
  white-space: normal; /* a long text wraps instead of leaving a narrow card */
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
```

A number that changes on its own is not spoken: call `announce()` when it matters.

**Loading, empty, no access and error** — one `<template>` for each screen of a query. A screen reader hears the `ark-alert` as it shows up, but not the `ark-empty`, so `show()` speaks its heading. "Try again" leaves the page with the focus on it, so the region takes the focus first:

```html
<section id="orders" aria-label="Orders" tabindex="-1"></section>

<template id="orders-loading">
  <ark-spinner label="Loading the orders"></ark-spinner>
</template>
<template id="orders-empty">
  <ark-empty heading="No orders yet" description="They show up here after the first sale."></ark-empty>
</template>
<template id="orders-denied">
  <ark-empty heading="You cannot see the orders" description="Ask an administrator for access."></ark-empty>
</template>
<template id="orders-failed">
  <ark-alert intent="danger" heading="The orders did not load">
    <ark-button slot="action" size="sm" data-retry>Try again</ark-button>
    Check your connection.
  </ark-alert>
</template>
```

```js
import { announce } from "@tooark/core";

const orders = document.querySelector("#orders");

function show(state) {
  orders.replaceChildren(document.querySelector(`#orders-${state}`).content.cloneNode(true));
  const empty = orders.querySelector("ark-empty");
  if (empty) announce(empty.getAttribute("heading"));
}

async function load() {
  show("loading");
  try {
    const response = await fetch("/api/orders");
    if (response.status === 403) return show("denied");
    if (!response.ok) throw new Error(response.statusText);
    const list = await response.json();
    if (list.length === 0) show("empty");
    else orders.replaceChildren(drawOrders(list)); // the content is your app's
  } catch {
    show("failed");
  }
}

orders.addEventListener("click", (event) => {
  if (!event.target.closest("[data-retry]")) return;
  orders.focus();
  load();
});
load();
```

`ark-skeleton`, in the shape of the content, is the other choice for the loading. A list of records needs none of this: `ark-data-view` has `loading`, `slot="empty"` and its own texts for no records and no results.

**Reorder a list of fields** — an `ark-data-view` with `reorderable` is the list, and `cardRender` puts a field in each card. Dragging, the arrow keys on the handle, its menu and the announcement of the new position come with it, and the form submits the values in the order of the screen:

```html
<form>
  <ark-data-view id="steps" label="Steps" view="cards" no-view-selector reorderable></ark-data-view>
</form>
```

```css
#steps {
  --ark-data-view-card-min: 100%; /* one card per line */
}
```

```js
const steps = document.querySelector("#steps");
const fields = new Map(); // one field per step: the card drawn again gets the same one, with its text

function createField(step) {
  const field = document.createElement("ark-input");
  field.setAttribute("name", "step");
  field.value = step.text;
  field.addEventListener("input", () => {
    step.text = field.value; // in the record itself: writing `rows` on every key would draw all the cards again
  });
  fields.set(step.id, field);
  return field;
}

steps.columns = [{ key: "text", label: "Step" }]; // names each handle
steps.cardRender = ({ row, index }) => {
  const field = fields.get(row.id) ?? createField(row);
  field.setAttribute("label", `Step ${index + 1}`);
  return field;
};
steps.rows = [
  { id: "open", text: "Open the page" },
  { id: "sign-in", text: "Fill in the sign-in form" }
];
steps.addEventListener("ark-reorder", (event) => save(event.detail.rows)); // in the new order, with the typed texts
```

To add or remove a step, write `rows` with the new list and then choose where the focus goes.

#### Page and navigation

**"Skip to content"** — the layout of the page is yours, so `ark-nav` draws no skip link. Put one before the nav, as the first focusable element of the page, pointing at the main region (`tabindex="-1"` lets the region take the focus in every browser); it stays out of sight until it takes the focus:

```html
<a class="skip-link" href="#main">Skip to content</a>
<ark-nav label="Main">…</ark-nav>
<main id="main" tabindex="-1">…</main>
```

```css
.skip-link {
  position: absolute;
  z-index: 2; /* above the ark-nav, whose header uses 1 */
  inset-inline-start: 0.5rem;
  top: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  background: var(--ark-color-surface-raised);
  color: var(--ark-color-fg);
  transform: translateY(-200%);
}

.skip-link:focus-visible {
  transform: none;
  outline: 2px solid var(--ark-color-primary-ring);
}
```

**The shell of an app** — the navigation stays in place while the page scrolls, the content sits beside it, and the skip link above comes first. The component does not keep whether the nav is collapsed, so your app does:

```html
<a class="skip-link" href="#main">Skip to content</a>
<div class="shell">
  <ark-nav id="nav" label="Main" collapsible>…</ark-nav>
  <main id="main" tabindex="-1">…</main>
</div>
```

```css
.shell {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr); /* with a plain 1fr a wide table would stretch the page */
  min-height: 100dvh;
}

.shell > ark-nav {
  position: sticky;
  top: 0;
  height: 100dvh;
}
```

```js
const nav = document.querySelector("#nav");
nav.collapsed = localStorage.getItem("nav") === "collapsed";
nav.addEventListener("ark-collapse", (event) => {
  localStorage.setItem("nav", event.detail.collapsed ? "collapsed" : "open");
});
```

On a phone the open nav leaves almost no room for the content. With few destinations, show it there as `variant="tabbar"`, fixed at the bottom of the screen: the recipe is in [On a phone](#on-a-phone).

**An account menu in the navigation** — an `ark-button` with an `ark-avatar` in the footer of the `ark-nav`, and an `ark-menu` that opens up from it. The button has an `aria-label` because the name leaves the screen when the nav is collapsed, and the `title` goes on the avatar, since on the button a screen reader would say the name twice:

```html
<ark-nav label="Main" collapsible>
  …
  <div slot="footer">
    <ark-button id="account" variant="ghost" full-width aria-label="Account of Ana Silva">
      <ark-avatar name="Ana Silva" title="Ana Silva" size="sm" aria-hidden="true"></ark-avatar>
      <span class="account-name">Ana Silva</span>
    </ark-button>
    <ark-menu for="account" direction="up">
      <ark-menu-item value="profile">Profile</ark-menu-item>
      <ark-menu-item divider></ark-menu-item>
      <ark-menu-item value="sign-out" intent="danger">Sign out</ark-menu-item>
    </ark-menu>
  </div>
</ark-nav>
```

```css
#account {
  justify-content: flex-start; /* the avatar in the column of the icons */
  padding-inline: 0.25rem;
}

.account-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

ark-nav[collapsed] #account {
  justify-content: center;
}

ark-nav[collapsed] .account-name {
  display: none;
}
```

The choice arrives in the `ark-select` of the menu. In a navbar, drop the `direction` and use `align="end"`. With `collapsible="hidden"` the footer leaves the screen with the items, so give the account another place too.

**A page header** — the trail, the title with a line of context, and the actions. It goes inside the `<main>`, where a `<header>` is not one more banner of the page. The actions stay beside the title however long its text is, and go below it on a narrow screen:

```html
<header class="page-header">
  <ark-breadcrumb>
    <ark-breadcrumb-item href="/projects">Projects</ark-breadcrumb-item>
    <ark-breadcrumb-item>Environments</ark-breadcrumb-item>
  </ark-breadcrumb>
  <div class="page-header-row">
    <div class="page-header-title">
      <h1>Environments</h1>
      <p>Where the tests run.</p>
    </div>
    <div class="page-header-actions">
      <ark-button variant="outline">Import</ark-button>
      <ark-button intent="primary">New environment</ark-button>
    </div>
  </div>
</header>
```

```css
.page-header {
  display: grid;
  gap: 0.5rem;
}

.page-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
}

.page-header-title {
  flex: 1 1 18rem;
  min-width: 0;
}

.page-header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ark-color-fg);
  overflow-wrap: anywhere;
}

.page-header p {
  margin: 0.25rem 0 0;
  color: var(--ark-color-fg-muted);
}

/* a link back in the place of the trail: the grid would stretch it */
.page-header > ark-button {
  justify-self: start;
}
```

For a link back, use `<ark-button variant="ghost" href="/projects">Back to Projects</ark-button>`: the text says where it goes.

**When the route changes** — a single-page app changes the screen without loading a page: a screen reader says nothing, and the focus stays on the link or falls to the `<body>`. Move it to the title of the new screen, which is then read, with no need of `announce()`. Call `routeChanged()` after your router draws the screen:

```html
<main>
  <h1 tabindex="-1">Orders</h1>
  …
</main>
```

```js
let current = location.pathname;

function routeChanged() {
  if (location.pathname === current) return; // the first load and a new query string move nothing
  current = location.pathname;
  // a moment later: a dialog that closes with the route first gives the focus back to its opener
  setTimeout(() => document.querySelector("main h1").focus());
}
```

With tabs that are routes (the next recipe), compare the path without the tab, or each arrow key takes the focus out of the strip. Close a dialog before the route changes or in the same step: one that closes later takes the focus back to its opener.

**Tabs that are routes** — a single `ark-tab-panel` is enough, because a router draws one route at a time. The `change` handler puts the tab of the current route back before it navigates, so the content stays on the screen while a slow route loads, and when the navigation is refused. `router` and `view(path)`, which returns the content of a route, are your app's:

```html
<ark-tabs id="sections" label="Administration">
  <ark-tab value="users">Users</ark-tab>
  <ark-tab value="groups">Groups</ark-tab>
</ark-tabs>
<ark-tab-panel id="outlet"></ark-tab-panel>
```

```js
const tabs = document.querySelector("#sections");
const outlet = document.querySelector("#outlet");
const section = () => router.pathname.split("/")[1]; // "/groups/42" is still the tab "groups"

function render() {
  outlet.replaceChildren(view(router.pathname)); // the content before the value
  tabs.value = section();
  outlet.value = section();
}

tabs.addEventListener("change", (event) => {
  tabs.value = section(); // the tab only changes when the route does
  router.navigate(`/${event.detail.value}`);
});

router.subscribe(render); // on every change of route
render();
```

On a route that belongs to no tab, take the strip off the page and show the content outside the `ark-tab-panel`, which stays hidden without a tab. Each arrow key navigates: when every tab is a page of its own, an `<ark-nav variant="navbar">` with links is a better choice.

**Remember the chosen tab** — no component writes to the browser storage. `value` and `change` are all your app needs to do it:

```html
<ark-tabs id="lesson-tabs" label="Lesson">
  <ark-tab value="summary">Summary</ark-tab>
  <ark-tab value="video">Video</ark-tab>
</ark-tabs>
<ark-tab-panel value="summary">…</ark-tab-panel>
<ark-tab-panel value="video">…</ark-tab-panel>
```

```js
const tabs = document.querySelector("#lesson-tabs");
const saved = localStorage.getItem("lesson-tab");
// a saved tab that no longer exists would leave the page with no panel
if (saved && tabs.querySelector(`ark-tab[value="${CSS.escape(saved)}"]`)) tabs.value = saved;
tabs.addEventListener("change", (event) => localStorage.setItem("lesson-tab", event.detail.value));
```

Writing `value` fires no `change`, so the same handler can keep several strips on the same tab. A browser that blocks the storage throws on `localStorage`: put the calls in a `try` when that matters.

#### On a phone

**The page and the edges of the screen** — the `viewport` tag draws the page at the width of the phone; set no limit to the zoom in it. `viewport-fit=cover` is only for an app that takes the whole screen, such as one installed on an iPhone: the page then goes under the notch and the home bar, and four variables tell the components how much of each edge they take. A dialog or a drawer keeps its title, its content and its buttons clear of them, and so do the tab bar, the toasts, the menus and the lists; the backgrounds still reach the edge:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

```css
:root {
  --ark-safe-area-top: env(safe-area-inset-top);
  --ark-safe-area-right: env(safe-area-inset-right);
  --ark-safe-area-bottom: env(safe-area-inset-bottom);
  --ark-safe-area-left: env(safe-area-inset-left);
}

body {
  overflow-wrap: break-word; /* a long e-mail breaks instead of widening the page */
}
```

Without the variables nothing changes. What your own page puts at an edge reads them too, as the next recipe does.

**A tab bar at the bottom** — on a wide screen the shell of an app, above, keeps its column; on a narrow one a second nav, the `tabbar`, takes its place. What `display: none` hides also leaves the Tab order and the screen reader, so there is only one of them at a time:

```html
<div class="shell">
  <ark-nav label="Main" collapsible>…</ark-nav>
  <main id="main" tabindex="-1">…</main>
</div>
<ark-nav class="tab-bar" variant="tabbar" label="Main">…</ark-nav>
```

```css
.shell {
  /* in an app that takes the whole screen: the column clear of the notch, with the phone on its side too */
  padding: var(--ark-safe-area-top) var(--ark-safe-area-right) 0 var(--ark-safe-area-left);
}

.shell > ark-nav {
  top: var(--ark-safe-area-top);
  height: calc(100dvh - var(--ark-safe-area-top) - var(--ark-safe-area-bottom));
}

.tab-bar {
  display: none;
}

@media (max-width: 47.99rem) {
  .shell {
    display: block;
  }

  .shell > ark-nav {
    display: none;
  }

  .tab-bar {
    display: flex;
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    z-index: 1;
  }

  #main {
    padding-bottom: calc(5rem + var(--ark-safe-area-bottom)); /* the end of the page stops above the bar */
  }
}
```

Write the `value` of the current page on both.

**Filters in a bottom drawer** — a question or a long form fits a phone in the default `ark-dialog`: the middle scrolls, and the title and the buttons stay in view. Filters are closer to the thumb in a drawer that comes from the bottom. With `height: auto` it is as tall as its content, and past 85% of the screen the middle scrolls; `close-on-back` lets the Back of Android close it:

```html
<ark-button id="open-filters" variant="outline">Filters</ark-button>
<ark-drawer id="filters" side="bottom" label="Filters" close-on-back>
  <ark-radio-group label="Status" name="status" value="all">
    <ark-radio value="all">All</ark-radio>
    <ark-radio value="open">Open</ark-radio>
    <ark-radio value="late">Late</ark-radio>
  </ark-radio-group>
  <div slot="footer">
    <ark-button intent="primary">Show the orders</ark-button>
  </div>
</ark-drawer>
```

```css
#filters {
  height: auto;
  max-height: 85dvh;
}
```

```js
const filters = document.querySelector("#filters");
document.querySelector("#open-filters").addEventListener("click", () => filters.show());
```

**One menu for every row** — in a long list, an `ark-menu` per row makes each redraw slower. A single one is enough: it goes to the button that was tapped, and its `for` tells which row that is:

```html
<ark-data-view id="orders" label="Orders" no-view-selector></ark-data-view>
<ark-menu id="order-menu">
  <ark-menu-item value="edit">Edit</ark-menu-item>
  <ark-menu-item value="delete" intent="danger">Delete</ark-menu-item>
</ark-menu>
```

```js
const orders = document.querySelector("#orders");
const menu = document.querySelector("#order-menu");

function menuButton({ row }) {
  const button = document.createElement("ark-button");
  button.id = `order-${row.id}`;
  button.setAttribute("variant", "ghost");
  button.setAttribute("aria-label", `Actions of ${row.name}`);
  button.textContent = "⋯";
  button.addEventListener("click", () => {
    if (menu.getAttribute("for") === button.id) return; // the menu already answers this one
    menu.setAttribute("for", button.id);
    menu.show();
  });
  return button;
}

orders.columns = [
  { key: "name", label: "Order", cardRole: "title" },
  { key: "actions", label: "Actions", cardLabel: false, render: menuButton }
];
orders.rows = [
  { id: 1042, name: "Order 1042" },
  { id: 1043, name: "Order 1043" }
];
menu.addEventListener("ark-select", (event) => {
  const id = Number(menu.getAttribute("for").replace("order-", ""));
  runAction(event.detail.value, id); // your app's
});
```

When the list redraws, the menu finds the new button by its `id`.

**Targets for a finger** — a button or a field is 36 px tall at the default size, which suits the mouse. The usual advice for a finger is 44 px: `size="lg"` in buttons and fields, `variant="card"` in `ark-checkbox` and `ark-radio`. To leave the attributes as they are, this rule makes the change only where the main pointer is a finger:

```css
@media (pointer: coarse) {
  :root {
    --ark-size-md: 2.75rem;
  }

  :is(ark-checkbox, ark-radio, ark-switch):not([aria-label]) {
    padding-block: 0.75rem; /* the new space takes the tap too */
  }
}
```

A box without a visible label is left out by the `:not()`: with it, every row of a selectable `ark-data-view` would grow. The slider, the color and shape pickers and the buttons inside a field keep their size.

#### Forms and exercises

**Upload as soon as a file is chosen** — with `transient`, `ark-file-input` hands the files over and goes back to empty, so the list of uploads, the progress and what the form submits are yours. Each upload gets an `ark-progress`, and once it ends a hidden field with the id your server answered:

```html
<ark-file-input
  id="picker"
  label="Evidence"
  multiple
  transient
  accept=".png,.pdf"
  strict-accept
  max-size="5000000"
></ark-file-input>
<ul id="uploads" aria-label="Uploads"></ul>
```

```js
import { announce } from "@tooark/core";

const picker = document.querySelector("#picker");
const uploads = document.querySelector("#uploads");

// Your own rule: the reason for refusing a file, or "" when it is fine.
const refuse = (file) => (file.name.includes(" ") ? `${file.name}: the name cannot have spaces.` : "");

picker.addEventListener("ark-reject", () => picker.removeAttribute("error-message"));
picker.addEventListener("change", async (event) => {
  const files = event.detail.files;
  const accepted = files.filter((file) => !refuse(file));
  const problems = files.map(refuse).filter(Boolean).join(" ");
  if (problems) {
    picker.setAttribute("error-message", problems);
    announce(problems, "assertive"); // writing error-message says nothing by itself
  } else {
    picker.removeAttribute("error-message");
  }
  if (accepted.length === 0) return;
  const sent = (await Promise.all(accepted.map(send))).filter(Boolean).length;
  announce(`${sent} of ${accepted.length} files sent`); // one message per choice: two in a row erase each other
});

async function send(file) {
  const item = document.createElement("li");
  const progress = document.createElement("ark-progress");
  progress.setAttribute("label", `Upload of ${file.name}`);
  progress.setAttribute("show-value", "");
  item.append(file.name, progress);
  uploads.append(item);
  try {
    const { id } = await uploadFile(file, (percent) => {
      progress.value = percent;
    });
    const field = document.createElement("input"); // the form submits the id, not the file
    field.type = "hidden";
    field.name = "evidence";
    field.value = id;
    item.append(field);
    return true;
  } catch {
    progress.replaceWith(" was not sent");
    return false;
  }
}

// XMLHttpRequest because fetch does not report the progress of an upload.
function uploadFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.upload.addEventListener("progress", (event) => onProgress(Math.round((100 * event.loaded) / event.total)));
    request.addEventListener("load", () => {
      if (request.status < 400) resolve(JSON.parse(request.responseText));
      else reject(new Error("upload"));
    });
    request.addEventListener("error", () => reject(new Error("upload")));
    request.open("POST", "/api/evidence");
    const body = new FormData();
    body.append("file", file);
    request.send(body);
  });
}
```

Leave `name` and `required` out of this field: it always goes back to empty, so with `name` the form would submit an empty file, and with `required` it would never be valid. And hold the submit button until every upload ends, because only those have their hidden field in the form.

**Pictures to choose from** — an `ark-radio-group` for one answer, or a `role="group"` of `ark-checkbox` for several. Each option is a card whose content is a decorative image (`alt=""`), so its name comes from `aria-label`:

```html
<ark-radio-group class="avatars" variant="card" aria-label="Avatar" name="avatar" value="fox">
  <ark-radio value="fox" aria-label="Fox"><img src="/avatars/fox.svg" alt="" width="64" height="64" /></ark-radio>
  <ark-radio value="owl" aria-label="Owl"><img src="/avatars/owl.svg" alt="" width="64" height="64" /></ark-radio>
</ark-radio-group>

<div class="avatars" role="group" aria-label="Avatars">
  <ark-checkbox variant="card" name="avatars" value="fox" aria-label="Fox" checked>
    <img src="/avatars/fox.svg" alt="" width="64" height="64" />
  </ark-checkbox>
  <ark-checkbox variant="card" name="avatars" value="owl" aria-label="Owl">
    <img src="/avatars/owl.svg" alt="" width="64" height="64" />
  </ark-checkbox>
</div>
```

```css
.avatars {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
  gap: 1rem;
  align-items: stretch; /* cards of a row with the same height */
}

/* only with label, helper or error-message on the ark-radio-group */
.avatars > :is([data-ark="radio-group-label"], [data-ark="radio-group-helper"], [data-ark="radio-group-error"]) {
  grid-column: 1 / -1;
}

/* optional: no box, the card itself shows the choice */
.avatars :is(ark-radio, ark-checkbox) {
  position: relative;
  justify-content: center;
}

.avatars :is([data-ark="radio"], [data-ark="checkbox"]) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.avatars :is(ark-radio, ark-checkbox)[checked] {
  border-width: 3px;
  padding: calc(0.75rem - 2px);
}

.avatars :is(ark-radio, ark-checkbox):has(:focus-visible) {
  outline: 2px solid var(--ark-color-primary-ring);
  outline-offset: 2px;
}
```

The arrows walk the options one by one, as in native radios, and not by row and column of the grid. A card cannot be an option and a link at the same time.

**Correct an answer and lock it** — the answer key stays in your app. `correct` says which option is right in a `helper`, so the color is never the only cue, and `lock` stops any change while the options stay focusable and readable:

```html
<form class="quiz">
  <ark-radio-group name="answer" label="What makes a subnet public?" variant="card">
    <ark-radio value="a">Turning public on when creating it</ark-radio>
    <ark-radio value="b">A route to the internet gateway in its route table</ark-radio>
    <ark-radio value="c">An open security group</ark-radio>
  </ark-radio-group>
</form>
```

```css
.quiz :is(ark-radio, ark-checkbox) {
  width: 100%;
}

.quiz [data-result] {
  cursor: default;
}

.quiz [data-result="right"] {
  border-color: var(--ark-color-success);
  background-color: var(--ark-color-success-soft);
  --ark-color-fg-muted: var(--ark-color-success-soft-fg);
  --ark-color-fg-soft: var(--ark-color-success-soft-fg);
}

.quiz [data-result="wrong"] {
  border-color: var(--ark-color-danger);
  background-color: var(--ark-color-danger-soft);
  --ark-color-fg-muted: var(--ark-color-danger-soft-fg);
  --ark-color-fg-soft: var(--ark-color-danger-soft-fg);
}
```

```js
import { announce } from "@tooark/core";

const OPTIONS = "ark-radio, ark-checkbox";

function correct(group, answers) {
  for (const option of group.querySelectorAll(OPTIONS)) {
    const right = answers.includes(option.value);
    if (!right && !option.checked) continue;
    option.dataset.result = right ? "right" : "wrong";
    option.setAttribute("helper", right ? "Right" : "Wrong");
  }
}

function lock(group) {
  const options = [...group.querySelectorAll(OPTIONS)];
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  const stop = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  // aria-readonly is valid on the radiogroup and on each checkbox, not on a fieldset
  const targets = group.matches("ark-radio-group") ? [group] : group.querySelectorAll("[role=checkbox]");
  for (const target of targets) target.setAttribute("aria-readonly", "true");
  group.addEventListener("click", stop, true);
  group.addEventListener(
    "keydown",
    (event) => {
      const radio = event.target.closest("ark-radio");
      if (!radio || !step[event.key]) return;
      stop(event); // the arrows only move the focus
      options[(options.indexOf(radio) + step[event.key] + options.length) % options.length].focus();
    },
    true
  );
}

// when the answer is checked:
const group = document.querySelector(".quiz ark-radio-group");
correct(group, ["b"]);
lock(group);
announce("Wrong. The route table decides.");
```

With more than one right answer the group is a `<fieldset>` of `ark-checkbox variant="card"` (next recipe) inside the same form, `answers` brings all the right values, and the two functions stay as they are.

**A group of checkboxes** — a native `<fieldset>` is the group: the legend names it, and the hint and the error describe it. This one takes two answers at most:

```html
<fieldset class="boxes" aria-describedby="right-hint right-error">
  <legend>Right answers</legend>
  <ark-checkbox name="right" value="a" label="Public on creation"></ark-checkbox>
  <ark-checkbox name="right" value="b" label="Route to the internet gateway"></ark-checkbox>
  <ark-checkbox name="right" value="c" label="Automatic public IP"></ark-checkbox>
  <p id="right-hint">Pick two at most.</p>
  <p id="right-error" class="error"></p>
</fieldset>
```

```css
.boxes {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

.boxes legend {
  padding: 0;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.boxes p {
  margin: 0;
  font-size: 0.75rem;
  color: var(--ark-color-fg-muted);
}

.boxes .error {
  color: var(--ark-color-danger);
}
```

```js
import { announce } from "@tooark/core";

const boxes = document.querySelector(".boxes");
const error = boxes.querySelector(".error");

boxes.addEventListener("change", (event) => {
  const checked = [...boxes.querySelectorAll("ark-checkbox")].filter((box) => box.checked);
  const over = checked.length > 2;
  if (over) event.target.checked = false;
  error.textContent = over ? "Two answers at most." : "";
  if (over) announce(error.textContent, "assertive");
});
```

Leave the error paragraph empty instead of `hidden`. To ask for at least one answer, check on `submit`, write and announce the error, and move the focus to the first box.

**Fill in the code** — an `ark-code-block` with a numbered mark for each blank, and one `ark-input` per blank below it. What is typed takes the place of the mark:

```html
<ark-code-block id="snippet" language="hcl" filename="vpc.tf" line-numbers wrap></ark-code-block>
<form id="blanks">
  <ark-input name="blank1" label="Blank 1 (line 2)" size="sm"></ark-input>
  <ark-input name="blank2" label="Blank 2 (line 5)" size="sm"></ark-input>
  <ark-button type="submit">Check</ark-button>
</form>
```

```css
#blanks {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  margin-top: 1rem;
}
```

```js
import { announce } from "@tooark/core";

const template = `resource "aws_subnet" "public" {
  vpc_id                  = ___1
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "us-east-1a"
  map_public_ip_on_launch = ___2
}`;
const answers = ["aws_vpc.main.id", "true"];
const block = document.querySelector("#snippet");
const form = document.querySelector("#blanks");
const fields = [...form.querySelectorAll("ark-input")];

function draw() {
  // a function in replace(), because "$&" or "$$" in an answer given as text would be read as a command
  block.code = template.replace(/___(\d+)/g, (mark, number) => fields[number - 1].value || mark);
}

block.highlight = (code) =>
  [...code.matchAll(/___\d+/g)].map((mark) => ({
    from: mark.index,
    to: mark.index + mark[0].length,
    type: "invalid"
  }));
draw();
form.addEventListener("input", draw);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const wrong = fields.filter((field, index) => field.value.trim() !== answers[index]);
  for (const field of fields) {
    if (wrong.includes(field)) field.setAttribute("error-message", "This is not the value.");
    else field.removeAttribute("error-message");
  }
  announce(`${fields.length - wrong.length} of ${fields.length} blanks right.`);
  wrong[0]?.focus();
});
```

### Server-side rendering

The elements need a browser: `customElements` does not exist on the server. Importing any `@tooark/*` package there is safe (outside the browser the elements extend an empty base class and `registerTooark*()` does nothing; CI checks it with `pnpm check:ssr`). Render the markup normally (an unregistered `ark-*` tag is inert HTML, its light-DOM children are still there for SEO and first paint) and register on the client, after your framework has taken over the server's HTML (hydration): an element adds its own nodes to the host, and a framework that still has to compare that host with its template removes them or redraws the page. The wrappers already wait for it, and the README of each package says what to do with the parts of a page that hydrate later (`<ArkDeferHydration>` in React and Vue). With raw tags, write the `defer-hydration` attribute on the host in the server's HTML: an element of `@tooark/web-components` that has it builds nothing, even when already registered, until you remove the attribute. Include `styles.css` in the server-rendered page so hosts get their box before hydration. Content that only exists in the browser (charts, editors) renders after mount; give the host a `min-height` if layout shift matters.

### Notes for framework integrations

React 18 writes attributes on custom elements, React 19 writes the property when the element has one, so a boolean the wrapper passes as `""` (present) or leaves out reaches the element either way: every boolean setter (`disabled`, `open`, `checked`, …) accepts `true`/`""` as on and `false`/`"false"`/`null`/`undefined` as off (`coerceBooleanAttr` from `@tooark/core`, if you write elements of your own). A prop that goes back to `undefined` leaves nothing behind, as on a native tag: on every `ark-*`, `title`, `lang`, `dir`, `id`, `slot`, `translate`, `tabIndex` and the other global properties of HTML remove the attribute when they receive `undefined` or `null`, where React 19 would leave the word "undefined" in the tooltip, or a card in the Tab order. A control that writes its own `tabindex` (button, toggle, tab, menu item, navigation item) gets its own back. Written on the tag, a boolean attribute follows HTML: its presence turns it on, so `disabled="false"` disables; leave the attribute out. The ones that `"false"` turns off are `show-dots` and `show-arrows` (carousel), `close-button` (toaster), `checked` (menu item and tree item), `collapsible` (navigation), `auto-resize` (chart), `line-numbers`, `fold`, `tab-indent` and `autocomplete` (code editor), `editable` and `toolbar` (rich text editor).

Every `ark-*` element, from any package, also takes JS properties assigned before its `registerTooark*()` call: plain JavaScript, Angular (`[rows]`) and Vue's `.prop` modifier leave them on the node, and the element re-applies them through its setters when it upgrades. React and a plain Vue binding write text on a tag that is not registered yet, so a list, an object or a function is lost, and in Vue `:open="false"` opens the dialog. There, register before the app mounts (`registerTooarkComponents()` before `createRoot().render()` or `app.mount()`), or use what works in any order, on a server-rendered page too: `.prop` in Vue and, in React, JSON text in the attributes that take it (see [React](packages/react/README.md#️-configuration) and [Vue](packages/vue/README.md#️-configuration)). An overlay opened by a property assigned early, or by an `open` attribute in server-rendered HTML registered later, opens in `connectedCallback` with `ark-open` in a microtask, like one created open.

The events bubble, so on a raw tag a listener also hears the elements inside: the `change` of an `ark-select` in the label of an `ark-checkbox`, or of an `ark-switch` in `slot="actions"` of `ark-tabs`, reaches the listener of the checkbox or of the tabs with the `detail` of the inner control. Compare `event.target` with the element you listen on. The React, Vue and Angular wrappers do it for you: `onChange`, `onSelect`, `onOpen` and `onClose` come only from the element of the wrapper, once per action, also while a React `<Suspense>` hides the screen. Two kinds of event pass on purpose: the native `input` and `change` of `ArkInput` and `ArkTextarea`, which are those of the field, and `ark-navigate` on `ArkNav`, which comes from every item and link inside the bar.

Text children can change freely. React replaces a lone string child with `textContent` when the element has other children, and so does a Vue template with a single interpolation on a raw tag, which removes every child at once, the element's own nodes included. The elements that take text as content (`ark-badge`, `ark-button`, `ark-checkbox`, `ark-radio`, `ark-switch`, `ark-dialog`, `ark-drawer`, `ark-alert`, `ark-card`, `ark-empty`, `ark-nav-item`, `ark-menu-item`, `ark-tab`, and the accordion and breadcrumb items) put their own nodes back, the same nodes, with the focus if one of them had it; the React wrappers also pass a lone string as a one-item list, so React updates the text node in place and nothing leaves the host. On `ark-nav-item` prefer `label` to loose text: in a nav collapsed to icons the component hides the `label` and shows it as the item's `title`, while loose text stays in view, cut by the width of the rail. An element whose content is other elements puts its own nodes back the same way when you replace every child at once (`replaceChildren()`, `innerHTML`): `ark-command-palette`, `ark-nav`, `ark-nav-group`, `ark-menu-group`, `ark-radio-group`, `ark-stepper`, `ark-carousel`, `ark-tree-item`, `ark-tooltip` and, with their slots, `ark-input` and `ark-progress`. The other elements that draw their whole content (the other fields, the pickers, the calendar, the scheduler, the data view, the pagination, the spinner, the toaster) take no loose text: writing `textContent` on them removes what they drew.

Copy the HTML you wrote, not an element that is already on the page. An element draws its parts once, when it first enters the page, and a copy made after that (`cloneNode(true)`, `outerHTML`) carries the drawn parts and draws its own beside them: two boxes on a checkbox, two fields on an input and, in a form, the value sent twice. Keep the original in a `<template>`, whose `content` is your HTML with nothing drawn yet, or create the element again and write its attributes.

Elements that show text take `lang`: `en`, `pt`, `es`, or `custom`. `locale-json` (a JSON with the keys of `ArkLocale`: strings, the lists of months and weekdays in full, and `firstDayOfWeek`, from `0`, Sunday, to `6`) replaces them key by key over any language: over the language of `lang` (so the host keeps a valid language tag, `lang="pt" locale-json='{"close":"Sair"}'`), over English with `custom`, and, without `lang`, over the default of `setArkLocale()`. Unknown keys, empty strings, a value in another format and invalid JSON are ignored. A tag with a region, as `<html lang>` or `navigator.language` give it (`pt-BR`, `es-419`, `en_US`, any case), uses the table of its base language; a language without a table falls back to English. The wrapper props stay typed as `ArkLang` (`en | pt | es | custom`).

To set the language once for the whole app instead of a `lang` on each element, call `setArkLocale(lang, localeJson?)` from `@tooark/core` (the React, Vue and Angular packages re-export it next to `toast`): every component without its own `lang` takes it, mounted ones redraw at once (one that was out of the DOM during the change redraws on its next connect), and an element's own `lang` still wins. It takes the tag as your app has it (`setArkLocale(navigator.language)`, `"pt-BR"`), `custom` with your strings as an object or JSON (invalid JSON throws at the call), and `null` to go back to English; the `@tooark/wysiwyg` editor follows it too. `getArkLocale()` reads it and `observeArkLocale(onChange)` watches it (returns the function that stops). It is opt-in: without the call nothing changes, and `<html lang>` is never read. Screen readers pick the pronunciation from the `lang` the page or an ancestor declares, so keep `<html lang>` in step with the language you pass.

The library translates only its own texts. The messages of your app stay in the catalog you choose, and one function switches the two together:

```ts
import { setArkLocale } from "@tooark/core";

// Call it once at start too: until the first call the components are in English.
export function setAppLanguage(lang: string): void {
  catalog.use(lang); // the catalog of your app
  setArkLocale(lang); // every ark-* without a `lang` of its own, the mounted ones included
  document.documentElement.lang = lang; // screen readers pick the pronunciation from it
}
```

Keep the current language in your app, not in `getArkLocale()`: it answers `en` until someone calls `setArkLocale()`, and `custom` when that is what the call received.

#### Icons

The library ships no icons. An SVG, or an icon component of your app, goes in as a child or in a slot, with `aria-hidden="true"` when it only decorates. Who gives it a size depends on the place:

- `slot="icon"` of `ark-alert` and `ark-nav-item`: the component, 20 px whatever the icon brings.
- `slot="icon"` of `ark-empty`: the component, 40 px, for an SVG inside another element (`<span slot="icon">`). An SVG that carries the `slot` itself brings its own size.
- `slot="icon"` of `ark-timeline-item`: the icon, up to `1.25rem`, the width of the column.
- `slot="icon"` of `ark-tree-item`: your CSS, with `width: var(--ark-tree-icon-size)`.
- A child of `ark-button`, `ark-badge`, `ark-tab`, `ark-toggle`, `ark-breadcrumb-item`, `ark-menu-item` or `ark-command-item`, and `slot="prefix"` of `ark-input`: the icon, and `1em` fits all of them. With only a `viewBox`, an SVG disappears in some of these and overflows in others.

```html
<ark-button>
  <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true">…</svg>
  Save
</ark-button>

<ark-empty heading="Nothing here">
  <span slot="icon"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg></span>
</ark-empty>
```

Icon components usually draw at 24 px, which makes an `md` button 2 px taller: pass them a size.

```tsx
<ArkNavItem href="/settings" label="Settings">
  <Settings slot="icon" aria-hidden="true" />
</ArkNavItem>

<ArkButton iconOnly aria-label="Save">
  <Save size={16} aria-hidden="true" />
</ArkButton>
```

#### Inside a shadow root

The `ark-*` elements are made for the regular DOM of the page, not for the shadow root of another component, which is where Lit draws by default and Stencil when asked. The page's stylesheet does not reach in there. Even with `styles.css` adopted by the root too, the library takes what happens inside it for something outside its panels: a click in a field closes `ark-dialog` and `ark-drawer`, a click on a command closes `ark-command-palette` without running it, and a click held for a moment on an option or a day closes `ark-combobox` and `ark-datepicker` with nothing chosen.

Draw them in the regular DOM: in Lit, `createRenderRoot() { return this; }`; in Stencil, a component without `shadow: true`. If the shadow root has to stay, load `styles.css` in the document and adopt it in the root as well, and leave out of the root the dialog, the drawer, the palette, the combobox, the datepicker, and also the wysiwyg editor and viewer and the diagram, whose CSS goes to the `<head>` of the page.

### Theming and design tokens

Every color the components use is a semantic token with a light and a dark value (`light-dark()`), so theming is pure CSS:

- **Theme**: by default components inherit the page's `color-scheme`, like native controls: a light page gets light components even on a dark OS, and an app that declares `:root { color-scheme: light dark }` follows the system. `theme="light"` or `theme="dark"` on an element forces one side for it and its descendants. It switches the colors and paints no background: on a page of the other side, what the element draws outside a box of its own (the label of a field, the text of a checkbox, the focus ring of a button) loses its contrast. For an area on the other side, put the surface on the container, with no `theme` on the elements inside it: `color-scheme: dark; background: var(--ark-color-surface); color: var(--ark-color-fg)`. An `ark-card theme="dark"` already does that. No JavaScript is involved.
- **Brand**: override the tokens in your own CSS. Inside the component stylesheet they carry the `ark` prefix. Give the seven roles of an intent together, because the ones you leave out keep the library's color, and give `-fg` one value per side: the dark side of a primary is a light color, on which white text cannot be read:

```css
:root {
  --ark-color-primary: light-dark(oklch(45% 0.2 264), oklch(80% 0.15 264));
  --ark-color-primary-fg: light-dark(#fff, oklch(12.9% 0.042 264.695));
  --ark-color-primary-hover: light-dark(oklch(40% 0.2 264), oklch(85% 0.15 264));
  --ark-color-primary-soft: light-dark(oklch(97% 0.02 264), oklch(30% 0.08 264));
  --ark-color-primary-soft-fg: light-dark(oklch(45% 0.2 264), oklch(85% 0.12 264));
  --ark-color-primary-border: light-dark(oklch(60% 0.2 264), oklch(70% 0.15 264));
  --ark-color-primary-ring: light-dark(oklch(60% 0.2 264), oklch(70% 0.15 264));
}
```

The seven can also come out of two colors of your brand, one per side:

```css
:root {
  --brand: #1d4ed8; /* 4.5:1 or more with white */
  --brand-dark: #93c5fd; /* 4.5:1 or more with the dark surface */
  --ark-color-primary: light-dark(var(--brand), var(--brand-dark));
  --ark-color-primary-fg: light-dark(#fff, oklch(12.9% 0.042 264.695));
  --ark-color-primary-hover: light-dark(
    color-mix(in oklab, var(--brand) 85%, black),
    color-mix(in oklab, var(--brand-dark) 85%, white)
  );
  --ark-color-primary-soft: light-dark(
    color-mix(in oklab, var(--brand) 8%, white),
    color-mix(in oklab, var(--brand-dark) 18%, transparent)
  );
  --ark-color-primary-soft-fg: light-dark(
    color-mix(in oklab, var(--brand) 85%, black),
    color-mix(in oklab, var(--brand-dark) 60%, white)
  );
  --ark-color-primary-border: light-dark(var(--brand), var(--brand-dark));
  --ark-color-primary-ring: light-dark(var(--brand), var(--brand-dark));
}
```

Those two contrasts are what you have to check; with both met, the other roles pass too. Declare the two variables, always: without one of them the whole `light-dark()` is invalid and the color is lost on both sides. The tokens read them where they are declared, in `:root`, so changing only `--brand` in a part of the page changes nothing there: redeclare the `--ark-color-*` in it. A brand that only passes with dark text on the light side, such as a yellow, does not fit this recipe and needs its seven roles written by hand.

Each intent (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`) has `<intent>`, `-fg`, `-hover`, `-soft`, `-soft-fg`, `-border` and `-ring`; neutral surfaces are `surface`, `surface-muted`, `surface-strong`, `surface-raised`, `fg`, `fg-soft`, `fg-muted`, `fg-faint`, `fg-placeholder`, `border`, `border-strong`, `muted` and `ring`. The full list with its roles lives in [tokens.css](packages/tokens/tokens.css). The focus rings (`-ring` of each intent and `ring`) contrast at least 3:1 with `surface` and `surface-muted` on both sides (WCAG 1.4.11); keep that when you override them for your brand.

Two more scales are shared by the form controls:

- **`size`** (`xs`/`sm`/`md`/`lg`/`xl`) maps to the `--ark-size-*` tokens (1.5 / 1.75 / 2.25 / 2.75 / 3.25 rem, i.e. 24 to 52 px). `ark-button`, `ark-input` and `ark-toggle` apply the token as `min-height` (and as `min-width` on icon-only buttons), so controls of the same size line up in a row and overriding `--ark-size-md` resizes every control at once; `ark-switch`, `ark-checkbox` and `ark-radio` use proportional dimensions on the spacing scale instead (track and box are glyphs beside text, not full-height controls).
- **`rounded`** (`none`/`xs`/`sm`/`md`/`lg`/`xl`/`full`) maps to Tailwind's radius scale (`--ark-radius-xs` … `--ark-radius-xl`, 0.125 to 0.75 rem). Overriding a step, `--ark-radius-lg: 0.625rem`, moves every component that uses it, the ones with a fixed radius included: `lg` is also the radius of `ark-alert`, `ark-calendar`, `ark-clock`, `ark-code-block`, `ark-data-view`, `ark-kv-editor`, `ark-menu`, `ark-popover`, `ark-scheduler`, `ark-toggle-group`, the list of `ark-combobox` and the `variant="card"` of checkbox and radio. The `@tooark/wysiwyg` and `@tooark/code` editors keep their own 8 px. A radius outside the scale, for markup of your own, is a token of your app's theme.

Popups (menus, dialogs, tooltips, toasts) open in the browser's top layer, above any `z-index` of yours. In the page itself no part of a component goes above `z-index: 1`: a fixed or sticky header of your app needs `z-index: 2` or more to stay over what scrolls under it.

#### Integrating with an existing theme

If your app already has its own design variables (a generated theme, another design system), bridge them to the `--ark-*` tokens instead of duplicating values. Three things decide how the components look:

1. **`color-scheme` on the page.** The tokens are `light-dark()` values, so the components read the page's `color-scheme` and nothing else: without a declaration every component renders light, whatever the OS preference. Declare it wherever your app toggles its theme (and, with Vite 8, read [Building with Vite 8](#building-with-vite-8)):

   ```css
   html {
     color-scheme: light;
   }
   html.dark {
     color-scheme: dark;
   } /* or [data-theme="dark"]; `light dark` follows the system */
   ```

2. **Brand bridge.** Point the tokens at your variables. `light-dark()` is not needed when your variables already switch with the theme of the page. When an element forces another `theme`, write both sides, as in `light-dark(var(--brand-light), var(--brand-dark))`, or it keeps the brand color of the page. Every token you leave alone keeps its default:

   ```css
   :root {
     --ark-color-primary: var(--brand);
     --ark-color-primary-fg: var(--brand-fg);
     --ark-color-primary-hover: var(--brand-hover);
     --ark-color-primary-soft: var(--brand-soft);
     --ark-color-primary-soft-fg: var(--brand-soft-fg);
     --ark-color-primary-border: var(--brand-border);
     --ark-color-primary-ring: var(--brand-ring);
   }
   ```

   If your theme also defines neutrals, bridge `--ark-color-surface*`, `--ark-color-fg*` and `--ark-color-border*` as well; otherwise your greys and the components' greys come from two sources.

3. **Density.** `--ark-size-*` sets the control heights and `--ark-text-xs`/`--ark-text-sm` most of the text inside the controls; the micro-labels (the floating label of `xs`/`sm` fields, the calendar and scheduler chips, the clock column labels, `xs` avatars and kbd) sit one step below on `--ark-text-2xs` (0.6875 rem, no line-height of its own). Only the labels inside the switch track and the calendar count badge keep fixed pixel sizes, because they are bound to the geometry of their container:

   ```css
   :root {
     --ark-size-sm: 2rem; /* 32 px */
     --ark-size-md: 2.5rem; /* 40 px */
     --ark-size-lg: 3rem; /* 48 px */
     --ark-text-sm: 0.75rem;
   }
   ```

Duration and easing overrides follow the rule from the [motion system](#-motion-system): keep them inside `@media (prefers-reduced-motion: no-preference)`.

`ark-chart`, `ark-wysiwyg-editor`/`ark-wysiwyg-viewer` and `ark-code-editor` cannot be themed by CSS alone (ECharts, Tiptap and CodeMirror paint their own colors), so their `theme="auto"` resolves the host's computed `color-scheme` when the element is created: a page that forces `dark` gets a dark chart, a page that leaves it at `light dark` (or undeclared) follows the system preference. The resolution is kept up to date while the element is connected: `observeColorScheme(element, onChange)` from `@tooark/tokens` watches the `class`, `style`, `data-theme` and `theme` attributes of `<html>` and `<body>` (where apps switch themes) plus the system preference, so a chart or editor left on `auto` follows a runtime theme toggle; `theme="light|dark"` still forces one side. Colors can follow the tokens too: the code editor's chrome and syntax read `--ark-color-*` and `--ark-syntax-*`, and `ark-chart palette="tokens"` builds its ECharts theme from `--ark-color-*` (series in the intents, text, axes, grid and tooltip, transparent background), reading them on the side `theme` resolves; without the tokens CSS on the page it keeps ECharts' own palette (`resolvedPalette` tells which applied). For a series that must carry a given intent (an "Approved" series in `success`), `resolveTokenColors(["success", "danger"], { theme: chart.resolvedTheme ?? "auto" })` from `@tooark/chart` returns those token colors ready for the `option`.

`ark-diagram` needs none of this: it draws SVG whose colors are CSS variables over the tokens, so `theme="auto"` is the page's own `color-scheme` and a runtime toggle reaches it with no observer; `theme="light|dark"` sets `color-scheme` on its SVG.

To reuse the same tokens as utilities (`bg-primary`, `text-fg-muted`, …) in your own Tailwind v4 project, import them in your CSS entry:

```css
@import "tailwindcss";
@import "@tooark/tokens/tokens.css";
```

This is independent from the component stylesheet: the components carry their own prefixed copy of the theme, so your app's Tailwind configuration never changes how the components look.

#### Global CSS and browser defaults

The components live in cascade layers, and CSS outside any layer beats layered CSS whatever its selector. That lets a class of yours on a host win, and it also lets a global reset of yours reach the nodes inside the components. Put the reset in `base.app`, a sublayer of `base`: the components win again, in any load order.

```css
/* Tailwind v3 */
@layer base.app {
  @tailwind base;
}
@tailwind components;
@tailwind utilities;
```

```css
/* A reset of your own */
@import url("reset.css") layer(base.app);
```

Keep the `.app`: Tailwind v3 drops a base written in plain `@layer base`, and a layer with a name of its own (`reset`) only loses to the components when it loads before the stylesheet. Tailwind v4 needs nothing, because its preflight is already in `base`.

A focus rule for the whole page goes in `@layer base` too: `@layer base { :focus-visible { … } }`. It reaches your own elements, and each component keeps its own ring. Outside a layer, or in `utilities`, a Tailwind `ring-*` replaces the ring of the components, and an `outline` shows up together with it.

The library's own reset covers the HTML you write inside a component too. In the body of an `ark-card` or an `ark-dialog`, headings, lists, links and native fields lose the browser's default style, an `<hr>` has no line, and a Tailwind v3 `border` without a color takes the text color (write `border border-gray-200`). An app under Tailwind's preflight already works like this. If yours has no reset and counts on the browser defaults, give them back to the content you choose, here everything inside `.content`:

```css
@layer base {
  @scope (.content) to ([data-ark]) {
    :where(h1, h2, h3, h4, p, ul, ol, dl, dd, blockquote, pre, hr, a),
    :where(table, th, td, fieldset, legend, button, input, select, textarea) {
      margin: revert;
      padding: revert;
      border: revert;
      border-radius: revert;
      background-color: revert;
      font: revert;
      letter-spacing: revert;
      color: revert;
      text-decoration: revert;
    }
    :where(img, svg, video, canvas) {
      display: revert;
      vertical-align: revert;
    }
  }
}
```

The block uses `@scope` (Chrome 118, Safari 17.4, Firefox 146); an older browser ignores it.

#### Building with Vite 8

For its default browser targets, Vite 8 minifies the CSS with Lightning CSS, which replaces every `light-dark()` with a fallback resolved once, on `:root`. The components keep their colors and follow the `color-scheme` of the page, but `theme="light|dark"` on an element and a section with its own `color-scheme` stop having an effect, in the production build only. Keep the native function in `vite.config.ts`:

```ts
import { Features } from "lightningcss";
import { defineConfig } from "vite";

export default defineConfig({
  css: { lightningcss: { exclude: Features.LightDark } }
});
```

`lightningcss` is the package Vite 8 already uses; with pnpm, add it to your `devDependencies` to import it. Without the import, `build: { cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"] }` (the first versions with `light-dark()`, which the published stylesheet uses in any case) does the same, unless you set `css.transformer: "lightningcss"`.

### Display modes

What the components do with a preference of the system or of the browser, on paper and in a right-to-left page:

- **Theme**: CSS alone, from the page's `color-scheme`, `ark-diagram` included. `ark-chart`, `ark-code-editor` and the wysiwyg editor and viewer choose the side in JavaScript. On a page that declares no `color-scheme` these follow the system while the components stay light, so declare it.
- **Reduced motion** (`prefers-reduced-motion`): transitions and entrances stop, `ark-carousel` and `ark-stepper` do not start moving on their own, and the loaders keep turning by design ([motion system](#-motion-system)).
- **Forced colors** (the contrast themes of Windows): what is chosen, pressed or current takes the selection colors of the system (`Highlight` and `HighlightText`), and lines and boxes that were only a background get a line or a border. What exists to show a color keeps it: `ark-status-dot`, the marker of `ark-timeline-item`, `ark-color-swatches` and the series of `ark-chart`. Two things are left without a mark of their own: a field with `error` and no message, and which intent a `rowIntent` stripe of `ark-data-view` stands for. Say them in text. In your own CSS, write `@media (forced-colors: active)` with system colors for any state you tell by a background.
- **More contrast** (`prefers-contrast`): nothing changes. The tokens can, inside your own `@media (prefers-contrast: more)`.
- **Print**: there are no rules for it. Close the dialogs before printing: in Chromium an open one takes the text of the page off the paper. An area that scrolls, such as a wide `ark-data-view` or an `ark-code-block` with a maximum height, prints only the part in view. Browsers leave backgrounds out by default, and with them `ark-status-dot` and the bar of `ark-progress`.
- **Right to left** (`dir="rtl"`): most components mirror. `ark-carousel`, `ark-switch`, `ark-input` with `slot="prefix"` or `slot="suffix"` and `ark-drawer` with `slot="actions"` do not work yet: their parts overlap or leave the box. `side` is a physical side, so in such a page `ark-nav` takes `side="right"` and `ark-drawer`, `side="left"`.
- **Larger text and zoom**: the heights of the controls are in `rem` and grow with the font size of the browser.

### Links that come from your users

`ark-button`, `ark-copy-button`, `ark-card`, `ark-nav-item` and `ark-breadcrumb-item` pass `href` on to a real `<a>` without looking at it, as the `<a>` of HTML does: with `href="javascript:..."`, a click or Enter runs that script in your page. React 19 and Angular refuse such an address on an `<a>`, but not on these elements nor on their wrappers, so trading one for the other loses that protection. Check an address written by a person or by another system (the site of a profile, a link of a CMS) before you pass it on:

```js
const ALLOWED = ["http:", "https:", "mailto:", "tel:"];

// The base only serves relative addresses ("/courses", "#notes"), which pass.
function safeHref(address) {
  try {
    return ALLOWED.includes(new URL(address, "https://example.com").protocol) ? address : undefined;
  } catch {
    return undefined;
  }
}
```

Without `href` the component is drawn as a button or as plain content, with no link. Addresses written in your own code need none of this. A Content Security Policy whose `script-src` does not allow `'unsafe-inline'` also refuses the script.

### Content Security Policy

The components, `@tooark/core` and the wrappers work under `default-src 'self'`, with neither `'unsafe-inline'` nor `'unsafe-eval'`: the stylesheet is a file, no text runs as code, and a style set at run time goes through `element.style`, which the policy lets through. The side packages bring CSS of their own, and each has a way past a strict `style-src`:

| Package           | What to do                                                                                                                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tooark/chart`   | `tooltip: { renderMode: "richText" }` in the `option`. The HTML tooltip loses the color marker of each series, which is a `style` attribute                                                                                                                         |
| `@tooark/code`    | `EditorView.cspNonce.of(nonce)` in `extensions`, with the nonce of your `style-src`                                                                                                                                                                                 |
| `@tooark/diagram` | The CSS in a file of yours, linked with `id="ark-diagram-styles"` ([how](packages/diagram/README.md#️-configuration))                                                                                                                                               |
| `@tooark/wysiwyg` | Its two stylesheets already in the page when the first editor mounts, each in a `<style nonce="…">`: the exported `wysiwygCss` with `id="ark-wysiwyg-styles"`, and the base CSS of Tiptap (`src/style.ts` of `@tiptap/core`) with the attribute `data-tiptap-style` |

**Trusted Types.** Under `require-trusted-types-for 'script'` the browser refuses plain text in `innerHTML`, which is how the components draw their icons: without a policy many of them do not mount, the chart stays empty and the wysiwyg editor has no toolbar. Create this `default` one before the first component. It lets through text without markup and an `<svg>` made only of the shapes and attributes of those icons, and the browser goes on refusing the rest, the HTML of your app included:

```js
const S = "[ \\t\\r\\n]";
const NAMES =
  "aria-hidden|class|c[xy]|d|fill|fill-opacity|height|opacity|pathLength|points|r[xy]?|stroke|stroke-linecap|" +
  "stroke-linejoin|stroke-width|viewBox|width|xmlns|[xy][12]?";
const ATTRIBUTES = `(?:${S}+(?:${NAMES})="[^"<>]*")*${S}*`;
const SHAPE = `${S}*</?(?:circle|line|path|polyline|rect)${ATTRIBUTES}/?>`;
const ICON = new RegExp(`^${S}*<svg${ATTRIBUTES}>(?:${SHAPE})*${S}*</svg>${S}*(?:<span></span>)?${S}*$`);

window.trustedTypes?.createPolicy("default", {
  createHTML(text, _type, sink) {
    // Without a sink the call comes from ProseMirror and not from the browser: the error sends it to its own policy.
    if (sink === undefined) throw new TypeError("The default policy only answers the browser.");
    return !text.includes("<") || ICON.test(text) ? text : null; // null: the browser refuses it
  }
});
```

Do not trade it for a policy that returns whatever it receives, which turns the protection off for the whole page. If your CSP also lists the names allowed, add these two to the ones of your app: `trusted-types default ProseMirrorClipboard`, the second for the wysiwyg editor. Two things stay refused: the HTML tooltip of `ark-chart` (`renderMode: "richText"` again) and HTML in text passed to the Tiptap API (pass the JSON).

---

## 🛠️ Development

Requirements: **Node.js ≥ 22** (CI runs on 24) and **pnpm 12** (version pinned via `packageManager`; pnpm switches to it on its own).

```bash
pnpm install          # install all workspace dependencies
pnpm build            # build every package
pnpm dev:storybook    # run Storybook at http://localhost:6006
pnpm check:publish    # pack every package and lint the tarballs (publint + attw)
pnpm check:ssr        # import every build in Node without a DOM and render the React/Vue wrappers to string
pnpm check:consumer   # build a small app with Vite from the packages and compare it in Chromium with the published stylesheet
pnpm clean            # remove build outputs
pnpm check            # lint, formatting and import order (Biome)
pnpm check:fix        # apply Biome fixes and formatting
```

Library packages build with Rollup (`tsc` for the React and Vue wrappers, `ng-packagr` for Angular). `@tooark/core` and `@tooark/web-components` additionally compile their CSS entry (`src/styles/index.css`) with the Tailwind CLI into `dist/styles.css`, then run `scripts/check-css.mjs`, a smoke test that fails the build if the stylesheet was not compiled, does not start with the order of its layers or is missing a class the components use. Component classes must be written with the `ark:` prefix (`ark:flex`, `ark:hover:bg-surface-muted`); unprefixed utilities are not generated. Storybook processes the same CSS through the `@tailwindcss/vite` plugin, so there is no PostCSS configuration in the repo.

Linting, formatting and import ordering are handled by [Biome](https://biomejs.dev/) (`biome.json` at the root: 120-column lines, double quotes, no trailing commas). CI runs `biome ci` before the build, so run `pnpm check:fix` before committing.

### Tests

Component tests run with the **Storybook Vitest addon**: every story is executed as a smoke test in a real Chromium browser (Playwright), plus interaction tests (`play` functions) and accessibility checks (axe-core via `@storybook/addon-a11y`): a violation fails the story (`test: "error"` in `.storybook/preview.ts`), and a story that shows something a rule does not apply to turns off that rule alone, with the reason beside it.

```bash
pnpm exec playwright install chromium        # one-time browser download
pnpm --filter storybook test                 # run the suite
pnpm --filter storybook exec vitest run --project storybook --coverage
VITEST_BROWSER=firefox pnpm --filter storybook test   # or webkit, after installing the browser; CI runs the three
```

Tests can also be triggered from the Storybook UI ("Run tests" widget). CI lints, compares the tables of the READMEs with the manifests (`node scripts/check-readme-tables.mjs`), builds every package (including the CSS smoke test), checks the tarballs, the SSR imports and an app built with Vite (`pnpm check:publish`, `pnpm check:ssr`, `pnpm check:consumer`) and then runs the same suite on every push to `main` and every pull request via [GitHub Actions](.github/workflows/tests.yml).

### E2E test hooks

Every internal element an `@tooark/web-components` component creates carries stable hooks for end-to-end tests (so do the side packages' elements: the `ark-code-editor` root, the `ark-chart` container, the `ark-diagram` SVG and its parts, and the wysiwyg root, toolbar and content), in two layers:

1. **`data-ark` (static, zero configuration)** — the main element gets `data-ark="<component>"` and each internal part gets `data-ark="<component>-<part>"`. These selectors never break when utility classes change.
2. **`testid` (per instance)** — declare `testid="..."` on the host and the value is propagated as `data-testid` to the main element, suffixed with `-<part>` on internal parts — the format `getByTestId` (Playwright, Cypress, Testing Library) looks for by default. Also available as a typed `testid` prop on the React/Vue/Angular wrappers.

```html
<ark-switch testid="notifications"></ark-switch>
<!-- renders: -->
<button data-ark="switch" data-testid="notifications" role="switch">
  <span data-ark="switch-thumb" data-testid="notifications-thumb"></span>
  ...
</button>
```

```ts
// Playwright
await page.getByTestId("notifications").click();
await expect(page.locator('[data-ark="switch-thumb"]')).toBeVisible();
await page.locator('[data-ark="calendar-day"][data-date="2026-09-15"]').click();
```

Hooks per component:

| Component             | Main element               | Internal parts                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ark-accordion`       | `accordion`                | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-accordion-item`  | `accordion-item`           | `accordion-item-header` (the heading), `accordion-item-trigger` (the button), `accordion-item-actions` (marks the user's `slot="actions"` child)                                                                                                                                                                                                                                                                |
| `ark-alert`           | `alert`                    | `alert-heading`, `alert-dismiss`; `alert-icon` / `alert-action` (mark your slot children)                                                                                                                                                                                                                                                                                                                       |
| `ark-avatar`          | `avatar`                   | `avatar-image` (the `<img>` when `src` is set), `avatar-initials`                                                                                                                                                                                                                                                                                                                                               |
| `ark-badge`           | `badge`                    | `badge-remove` (the button of `removable`)                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-breadcrumb`      | `breadcrumb`               | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-breadcrumb-item` | `breadcrumb-item`          | `breadcrumb-item-link` (the stretched `<a>`), `breadcrumb-item-separator`                                                                                                                                                                                                                                                                                                                                       |
| `ark-button`          | `button`                   | `button-spinner`, `button-status-icon`, `button-link` (href mode)                                                                                                                                                                                                                                                                                                                                               |
| `ark-button-group`    | `button-group`             | — (while joined, each button gets `data-ark-group-pos`: `first`, `middle`, `last` or `only`, and `data-ark-group-dir="vertical"` in a vertical group)                                                                                                                                                                                                                                                           |
| `ark-checkbox`        | `checkbox`                 | `checkbox-label` (when `label` is set), `checkbox-helper` (when `helper` is set), `checkbox-input` (the hidden native input)                                                                                                                                                                                                                                                                                    |
| `ark-scheduler`       | `scheduler`                | `scheduler-header`, `scheduler-today`, `scheduler-prev`, `scheduler-next`, `scheduler-title`, `scheduler-views`, `scheduler-view-{view}`, `scheduler-body`, `scheduler-scroller`, `scheduler-days`, `scheduler-grid`, `scheduler-day` (+ `data-date`), `scheduler-slot` (+ `data-start`), `scheduler-event` (+ `data-event-id`), `scheduler-event-more`, `scheduler-allday`, `scheduler-now`, `scheduler-empty` |
| `ark-select`          | `select`                   | `select-label`, `select-chevron`, `select-helper`, `select-error`                                                                                                                                                                                                                                                                                                                                               |
| `ark-shape-picker`    | `shape-picker`             | `shape-picker-option` (+ `data-value`); each option contains an `ark-mark`                                                                                                                                                                                                                                                                                                                                      |
| `ark-skeleton`        | `skeleton`                 | `skeleton-row` (each bar when `rows` > 1)                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-slider`          | `slider`                   | `slider-label`, `slider-track`, `slider-fill`, `slider-thumb` (or `slider-thumb-min`/`slider-thumb-max` with `range`), `slider-marks`                                                                                                                                                                                                                                                                           |
| `ark-spinner`         | `spinner`                  | `spinner-icon`, `spinner-label` (visually hidden)                                                                                                                                                                                                                                                                                                                                                               |
| `ark-split-pane`      | `split-pane`               | `split-pane-handle` (each handle)                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-status-dot`      | `status-dot`               | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-step`            | `step`                     | `step-button`, `step-indicator`                                                                                                                                                                                                                                                                                                                                                                                 |
| `ark-stepper`         | `stepper`                  | `stepper-controls`, `stepper-previous`, `stepper-play`, `stepper-next`                                                                                                                                                                                                                                                                                                                                          |
| `ark-switch`          | `switch`                   | `switch-thumb`, `switch-label-on`, `switch-label-off`, `switch-input`, `switch-helper` (only with `helper`)                                                                                                                                                                                                                                                                                                     |
| `ark-toggle`          | `toggle`                   | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-toggle-group`    | `toggle-group`             | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-calendar`        | `calendar`                 | `calendar-prev`, `calendar-next`, `calendar-title`, `calendar-grid`, `calendar-day` (+ `data-date`), `calendar-months`/`calendar-month` (+ `data-month`), `calendar-years`/`calendar-year` (+ `data-year`), `calendar-event`, `calendar-event-more`, `calendar-today`, `calendar-clear`                                                                                                                         |
| `ark-clock`           | `clock`                    | `clock-hours`, `clock-minutes`, `clock-seconds`, `clock-meridiem` (options via `data-value`)                                                                                                                                                                                                                                                                                                                    |
| `ark-file-input`      | `file-input`               | `file-input-label`, `file-input-zone`, `file-input-button`, `file-input-hint`, `file-input-list` (+ `file-input-item` per file or `file-input-summary` with `directory`, `file-input-rejected` for each refusal notice: folder, type, size), `file-input-helper`/`file-input-error`; the main hook sits on the hidden native input (`setInputFiles` in Playwright)                                              |
| `ark-input`           | `input`                    | `input-label`, `input-prefix`, `input-suffix`, `input-reveal`, `input-helper`/`input-error`                                                                                                                                                                                                                                                                                                                     |
| `ark-card`            | `card`                     | `card-heading` (the `heading` h2), `card-link` (the link of `href`); `card-header`, `card-actions`, `card-footer`, `card-media` (mark your slot children). The body is not marked: it is free content, possibly another `ark-*` with its own hooks                                                                                                                                                              |
| `ark-carousel`        | `carousel`                 | `carousel-overlay`, `carousel-slide-{i}` (on your own slide elements), `carousel-arrow-prev`, `carousel-arrow-next`, `carousel-dots`, `carousel-dot-{i}`                                                                                                                                                                                                                                                        |
| `ark-code-block`      | `code-block`               | `code-block-header`, `code-block-filename`, `code-block-copy`, `code-block-pre`, `code-block-code`, `code-block-line`                                                                                                                                                                                                                                                                                           |
| `ark-color-swatches`  | `color-swatches`           | `color-swatches-swatch` (+ `data-value`)                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-combobox`        | `combobox` (the `<input>`) | `combobox-label`, `combobox-buttons`, `combobox-toggle`, `combobox-clear`, `combobox-popup`, `combobox-listbox`, `combobox-option` (each option), `combobox-empty`, `combobox-helper` / `combobox-error`                                                                                                                                                                                                        |
| `ark-command-item`    | `command-item`             | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-command-palette` | `command-palette`          | `command-palette-input` (the component's `ark-input`), `command-palette-close` (the button for the screen reader), `command-palette-list` (the hidden listbox), `command-palette-group` (each group header), `command-palette-empty`; each item carries `command-item`                                                                                                                                          |
| `ark-copy-button`     | `copy-button`              | `copy-button-icon`, `copy-button-text` (the component's own label, only without children and without `icon-only`); plus the `ark-button` parts (`button-spinner`)                                                                                                                                                                                                                                               |
| `ark-datepicker`      | —                          | Composition, no main hook of its own: with `input` the testid goes to the `ark-input` (its hooks) and the calendar gets `<testid>-calendar`; inline the calendar gets the testid unsuffixed; the clock always gets `<testid>-clock`. Its own parts, only with `input`: `datepicker-toggle`, `datepicker-popup`.                                                                                                 |
| `ark-dialog`          | `dialog`                   | `dialog-header`, `dialog-title`, `dialog-close`, `dialog-footer` (marks the user's `slot="footer"` child)                                                                                                                                                                                                                                                                                                       |
| `ark-drawer`          | `drawer`                   | `drawer-header`, `drawer-title`, `drawer-close`, `drawer-footer` / `drawer-actions` (mark your `slot="footer"` / `slot="actions"` children)                                                                                                                                                                                                                                                                     |
| `ark-empty`           | `empty`                    | `empty-heading`, `empty-description`, `empty-icon` / `empty-action` (mark the user's slot children)                                                                                                                                                                                                                                                                                                             |
| `ark-kbd`             | `kbd`                      | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-kv-editor`       | `kv-editor`                | `kv-editor-row`, `kv-editor-enabled`, `kv-editor-key`, `kv-editor-value`, `kv-editor-secret`, `kv-editor-type`, `kv-editor-description`, `kv-editor-delete` (per row), `kv-editor-add`, `kv-editor-bulk` (the textarea), `kv-editor-bulk-toggle`, `kv-editor-list`, `kv-editor-empty`; the composed controls keep their own `data-ark` (`input`, `select`, `checkbox`) without a testid                         |
| `ark-data-view`       | `data-view`                | `data-view-search`, `data-view-sort`, `data-view-views`, `data-view-view-{table,cards}`, `data-view-selection`, `data-view-select-all`, `data-view-table`, `data-view-list`, `data-view-row`/`data-view-card` (+ `data-ark-row`), `data-view-cell`, `data-view-select`, `data-view-handle`, `data-view-row-intent`, `data-view-empty`, `data-view-pagination`; more under Key attributes                        |
| `ark-pagination`      | `pagination`               | `pagination-summary`, `pagination-page-size`, `pagination-pages`, `pagination-previous`, `pagination-page` (each number, + `data-ark-page`), `pagination-gap`, `pagination-next`                                                                                                                                                                                                                                |
| `ark-popover`         | `popover`                  | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-mark`            | `mark`                     | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-menu`            | `menu`                     | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-menu-group`      | `menu-group`               | `menu-group-label`                                                                                                                                                                                                                                                                                                                                                                                              |
| `ark-menu-item`       | `menu-item`                | `menu-item-check`; `divider` and `static` items carry `menu-divider` / `menu-static` as their main hook                                                                                                                                                                                                                                                                                                         |
| `ark-nav`             | `nav`                      | `nav-toggle` (the collapse button); `nav-header` / `nav-footer` (mark your slot children)                                                                                                                                                                                                                                                                                                                       |
| `ark-nav-group`       | `nav-group`                | `nav-group-heading`                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-nav-item`        | `nav-item`                 | `nav-item-link` (href mode), `nav-item-label`; `nav-item-icon` / `nav-item-trailing` (mark your slot children); a `divider` item carries `nav-divider` as its main hook                                                                                                                                                                                                                                         |
| `ark-otp-input`       | `otp-input`                | `otp-input-label`, `otp-input-input`, `otp-input-boxes`                                                                                                                                                                                                                                                                                                                                                         |
| `ark-progress`        | `progress`                 | `progress-track`, `progress-bar`, `progress-value`, `progress-ring` (the ring of `variant="ring"`)                                                                                                                                                                                                                                                                                                              |
| `ark-radio`           | `radio`                    | `radio-dot`, `radio-label` (when `label` is set), `radio-helper` (when `helper` is set), `radio-input` (the hidden native input)                                                                                                                                                                                                                                                                                |
| `ark-radio-group`     | `radio-group`              | `radio-group-label`, `radio-group-helper` or `radio-group-error` (the message, named by what it shows)                                                                                                                                                                                                                                                                                                          |
| `ark-tab`             | `tab`                      | `tab-close`, `tab-dirty`                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-tab-panel`       | `tab-panel`                | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-tabs`            | `tabs`                     | `tabs-actions` (marks the user's `slot="actions"` child)                                                                                                                                                                                                                                                                                                                                                        |
| `ark-textarea`        | `textarea`                 | `textarea-label`, `textarea-helper`/`textarea-error`                                                                                                                                                                                                                                                                                                                                                            |
| `ark-time`            | `time`                     | `time-value` (the `<time>`)                                                                                                                                                                                                                                                                                                                                                                                     |
| `ark-timeline`        | `timeline`                 | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-timeline-item`   | `timeline-item`            | `timeline-item-marker`, `timeline-item-heading`, `timeline-item-time`; `timeline-item-icon` (marks your `slot="icon"` child)                                                                                                                                                                                                                                                                                    |
| `ark-timer`           | `timer`                    | `timer-time`                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-tooltip`         | `tooltip`                  | `tooltip-bubble` (the component's bubble or your `slot="content"` child)                                                                                                                                                                                                                                                                                                                                        |
| `ark-tree`            | `tree`                     | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-tree-item`       | `tree-item`                | `tree-item-row` (the treeitem), `tree-item-toggle`, `tree-item-check`, `tree-item-icon` (the built-in icon, when drawn; `data-ark-icon` says which: `folder`, `folder-open` or `file`), `tree-item-label`                                                                                                                                                                                                       |
| `ark-toaster`         | `toaster`                  | `toaster-toast` (+ `data-toast-id`), `toaster-toast-title`, `toaster-toast-description`, `toaster-toast-close`, `toaster-toast-action`, `toaster-toast-cancel`                                                                                                                                                                                                                                                  |
| `ark-chart`           | `chart`                    | the chart container (`[part="canvas"]`) carries `data-ark="chart"` and the testid; `chart-description` on the hidden copy of the generated description (only with a name and `option.aria`); `chart-table` on the data table (only with `table`)                                                                                                                                                                |
| `ark-wysiwyg-editor`  | `wysiwyg-editor`           | `wysiwyg-editor-toolbar` (when the toolbar is shown), `wysiwyg-editor-content` (the editable `role="textbox"`, where tests type)                                                                                                                                                                                                                                                                                |
| `ark-wysiwyg-viewer`  | `wysiwyg-viewer`           | `wysiwyg-viewer-content`                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-code-editor`     | `code-editor`              | the CodeMirror root (`.cm-editor`) carries `data-ark="code-editor"` and the testid; with `variables`, each painted one is `code-editor-variable`, with `data-key`, and its tooltip `code-editor-variable-tooltip`; with `tab-hint`, the sentence is `code-editor-tab-hint` (these three carry no testid)                                                                                                        |
| `ark-diagram`         | `diagram`                  | the `<svg>` carries `data-ark="diagram"` and the testid; `diagram-zone`, `diagram-node`, `diagram-edge`, `diagram-edge-label`, `diagram-flow` (each with the `spec` id in `data-id`; zones, nodes and edges with the highlight in `data-state` and the category in `data-category`; the selected one with `data-selected`), `diagram-description`, `diagram-item-descriptions`                                  |

For most components the main hook sits on the host element itself, since the host is the control or container. It sits on an internal node for `ark-input`, `ark-textarea` and `ark-select` (the native field), `ark-checkbox`, `ark-radio` and `ark-switch` (the drawn `<button>`), `ark-file-input` (the hidden native input), `ark-calendar`, `ark-clock` and `ark-scheduler` (their root container) and `ark-toaster` (the stack). `input-prefix`/`input-suffix` are applied to your own `slot="prefix"`/`slot="suffix"` elements and `carousel-slide-{i}` to your own slides.

Always prefer semantic selectors (`getByRole("switch", { name: "..." })`) when possible — the hooks are the safety net for repeated instances and visual assertions.

**Attributes mirrored on the host.** The elements are light DOM and their attributes are the API, so what you write on the host stays there and is mirrored on the native control: `placeholder` (and `aria-label`, where it is passed through) is on both `ark-input` and its `<input>`, and the same goes for `ark-textarea` and for the `ark-input` that `ark-datepicker` composes. A query by that attribute (Testing Library `getByPlaceholderText`, or `getByLabelText` with an `aria-label`; Playwright `getByPlaceholder`; a CSS `[placeholder="…"]`) finds both and fails as ambiguous. Query the control instead: by role and name (`getByRole("textbox", { name: "E-mail" })`, which needs a `label` or `aria-label`, since Testing Library does not use the placeholder as a name), by the real `<label for>` that `label` renders (`getByLabelText`), by `testid` (it lands on the native control), or inside the host (`within(host).getByPlaceholderText("…")`, which still finds two nodes in `ark-datepicker`). The search field of `ark-command-palette` is a `combobox` named by its `placeholder` or, without one, by the text of its language: `getByRole("combobox", { name: "Search" })`. The label and the `testid` of the palette are on its panel.

---

## 📐 Conventions

- **Naming**: elements `ark-*`, TypeScript types/classes `Ark*`, animation helpers `ark*` (`arkEnter`, `arkStaggerEnter`…; other helpers such as `trapFocus`, `openPopover` or `resolveLocale` carry no prefix), CSS custom properties `--ark-*`, packages `@tooark/*`.
- **Layering**: a package may only depend on layers below it. Animation libraries never enter `@tooark/core` or `@tooark/web-components`.
- **Light DOM**: components never move or wrap the children you declare. The host element is the styled control or container (`ark-button`, `ark-toggle`, `ark-toggle-group`, `ark-input`, `ark-carousel`), so frameworks keep full ownership of their children.
- **Accessibility**: `prefers-reduced-motion` is honored globally through the motion tokens; under forced colors (Windows high contrast), where the browser drops the shadows that draw the focus ring, the focused control gets an outline in the system highlight color; stories run axe-core checks.

---

## 🪪 Contributing

Bug reports and feature requests go through the [issue templates](https://github.com/Tooark/web-components/issues/new/choose); [CONTRIBUTING.md](CONTRIBUTING.md) covers the development workflow, the commit convention (Conventional Commits in Portuguese, DCO sign-off) and the checklist for a new component. Questions and where to find help are in [SUPPORT.md](SUPPORT.md). Security issues follow [SECURITY.md](SECURITY.md) (private advisories, never a public issue), and everyone in the project space is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 🆘 Help & Security

- ❓ **Questions, bugs, feature ideas** — see [SUPPORT.md](SUPPORT.md) for the right channel
- 🔒 **Security vulnerabilities** — do **not** open a public issue; follow [SECURITY.md](SECURITY.md)

---

## 💖 Support

If this project helps your workflow, consider supporting its development:

- 💙 [GitHub Sponsors](https://github.com/sponsors/paulosfjunior)
- ☕ [Ko-fi](https://ko-fi.com/paulosfjunior)

Every contribution helps keep the project maintained and improving. Thank you! 🙏

---

## 📄 License

Licensed under the [Apache License 2.0](LICENSE) © 2026 Tooark.

Attribution notices live in [NOTICE](NOTICE); third-party dependency licenses are documented in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
