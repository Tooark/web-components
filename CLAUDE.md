# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. It holds the rules most tasks need. The detail lives in `docs/claude/`; the table at the end says when to read each file.

## What this repo is

pnpm monorepo for **Tooark Web Components**: framework-agnostic Custom Elements (`ark-*`) styled with Tailwind v4 on top of a design-token layer, plus React/Vue/Angular wrappers. Source comments and commit messages are in Portuguese (Conventional Commits, no accents, e.g. `feat(web-components): ...`, signed off with `git commit -s`: the `dco.yml` workflow fails a PR with an unsigned commit). The README is bilingual (`README.md` / `README.pt-BR.md`), and both must stay in sync when public behavior changes.

Requirements: Node >= 22 (CI runs on 24), pnpm 12 (pinned via `packageManager`), TypeScript 6.0 (7 waits for `@angular/compiler-cli` and `@rollup/plugin-typescript`). Biome enforces lint, formatting and import order (`biome.json`: 120-column lines, double quotes, no trailing commas, `organizeImports` on, `noNonNullAssertion` off; the style is `name(): void`). Biome also formats Markdown and `biome ci` fails on it: `pnpm check:fix` pads tables and formats fenced code. Suppress a deliberate violation in place with `// biome-ignore lint/<group>/<rule>: reason` (`/* */` in CSS). Biome's fix for `noPrototypeBuiltins` writes `Object.hasOwn`, which the ES2020 `lib` rejects: use `Object.getOwnPropertyDescriptor`. Every Rollup config sets `noEmitOnError: true` on the TypeScript plugin, because by default a type error only warns.

### Comment convention

`/** */` documents a **symbol** (anything named that shows in the editor tooltip and survives into the bundled `.d.ts`: exported types/functions/constants, component classes, class members including private ones, each property of an `Ark*Options` type). `//` is everything else: the "why" inside a function body, the file header, labels that group several declarations (`// --- Interação ---`). No JSDoc tags; prose only, in Portuguese, on one line when it fits. Option types state defaults inline (`/** Intervalo entre itens em ms. Padrão: 60. */`).

## Commands

```bash
pnpm install                                   # workspace install
pnpm build                                     # pnpm -r build (topological: tokens -> core -> web-components -> wrappers...)
pnpm --filter @tooark/web-components build     # one package (rollup + check-treeshake + Tailwind CLI CSS + check-css)
pnpm dev:storybook                             # Storybook at http://localhost:6006 (no build needed; aliases point at package src)
pnpm check                                     # Biome lint + format + import order, read-only (CI runs `biome ci .`)
pnpm check:fix                                 # apply Biome safe fixes and formatting; run before committing
pnpm check:publish                             # publint + attw on packed tarballs (CI runs it too)
pnpm --filter storybook typecheck              # tsc --noEmit over the stories (CI runs it too; no build needed)
pnpm check:ssr                                 # import every dist in Node without a DOM (CI runs it too; build first)
pnpm check:consumer                            # build a small app with the workspace Vite from the dist and compare it in Chromium with the published CSS (CI runs it too; build first)
pnpm version:sync                              # copy the root package.json version to every packages/*/package.json
```

Tests are Storybook stories run by the Storybook Vitest addon in real Chromium (Playwright): every story is a smoke test, `play` functions are the interaction tests, and an axe violation fails the story.

```bash
pnpm --filter storybook exec vitest run --project storybook --coverage                      # what CI runs
pnpm --filter storybook exec vitest run --project storybook stories/ark-switch.stories.ts   # one file
pnpm --filter storybook exec vitest run --project storybook stories/ark-switch.stories.ts -t "Toggles On Click"  # one story by display name
VITEST_BROWSER=firefox pnpm --filter storybook exec vitest run --project storybook          # or webkit; CI runs both in a job of their own
```

CI (`.github/workflows/tests.yml`) runs `biome ci .`, the stories typecheck, `pnpm -r build` (with the CSS and tree-shaking checks), `pnpm check:publish`, `pnpm check:ssr`, `pnpm check:consumer`, then the suite.

### Windows notes

- pnpm may abort `pnpm run`/`build` in `runDepsStatusCheck` or hang on a purge prompt: use `$env:CI = "true"` and `pnpm --config.verify-deps-before-run=false --filter <pkg> build`; for installs, `pnpm install --config.confirmModulesPurge=false`.
- The `@tooark/web-components` build intermittently fails with `EBUSY` on `dist/styles.css`: delete that file and rebuild.
- Build one package per command, from `packages/<pkg>` when possible; an idle build leaves a `rollup -c` process behind, kill it before retrying.
- The Vitest browser port (63315) can fall inside a range Windows reserves (`EACCES`): set `VITEST_BROWSER_PORT`.
- The "Run tests" widget of the Storybook UI may time out or run out of heap on Windows; the CLI is unaffected (details in `docs/claude/storybook.md`).

## Architecture

### Layers (a package may only depend on layers below it)

```text
@tooark/react . @tooark/vue . @tooark/angular      framework wrappers (thin, one file per component; child items share the parent's file)
@tooark/web-components                             the ark-* Custom Elements + the only CSS a consumer imports
@tooark/core                                       types, i18n (en/pt/es), toast + announce services, dependency-free motion (CSS presets + WAAPI), overlay helpers
@tooark/tokens                                     tokens.css (@theme) + Ark* primitive types + JS mirrors of motion tokens + the setArkLocale store
```

Side packages, each with its own element(s), `registerTooark*()` and engine, depending on `@tooark/tokens` only: `@tooark/chart` (ECharts peer), `@tooark/wysiwyg` (Tiptap), `@tooark/code` (CodeMirror peers), `@tooark/diagram` (no dependency); `@tooark/motion` holds the opt-in helpers on the Motion lib. Wrappers bind them through subpath entries (`@tooark/react/chart`...). **Animation libraries must never become dependencies of `@tooark/core` or `@tooark/web-components`.** Rollup builds ESM + CJS + bundled `.d.ts`, one file per module (`preserveModules`), checked by `scripts/check-treeshake.mjs`; React/Vue build with `tsc`, Angular with `ng-packagr`. Detail: `docs/claude/side-packages.md`.

### CSS pipeline (read before touching any class string)

- `packages/web-components/src/styles/index.css` is the single CSS entry, compiled by the **Tailwind CLI** into `dist/styles.css`; it scans only `src/components/**/*.ts`.
- Every utility in component code **must be written with the `ark:` prefix** (`ark:inline-flex`, `ark:hover:bg-primary-hover`); unprefixed classes are never generated. Class names must appear as complete literals (lookup tables of full strings), never assembled from fragments.
- `base.css` applies a scoped preflight to one `:where(ark-button, ark-calendar, ...)` host list: **adding a component means adding its tag to that list**, kept in sync with `register.ts`.
- `components.css` (`@layer components.ark-structure`) holds structural rules that must reach user-owned children. A `components.css` rule loses to any `ark:*` utility on the same node. A new `@layer` block goes into `components.ark-utilities` or `components.ark-structure`, never into `utilities`.
- Detail (sublayer order, the guarded field and card grids, the `!important` hides): `docs/claude/css-and-tokens.md`.

### Tokens and theming

Every color is `light-dark(...)`, so theming is pure CSS (`theme="light|dark"` sets `color-scheme`). Custom properties outside `@theme` use the `--ark-` prefix. Control heights come from `--size-xs..xl` via `ark:min-h-(--ark-size-<size>)`; the step below `text-xs` is `ark:text-2xs`, never `ark:text-[10px]`. Each `-ring` keeps 3:1 against `surface` and `surface-muted` in both themes, measured by `focus-contrast.stories.ts`. Detail: `docs/claude/css-and-tokens.md`.

### Component authoring rules (`packages/web-components/src/components`)

1. Subclass `HTMLElementBase` (never `extends HTMLElement`; `pnpm check:ssr` fails on it), with `static readonly tagName` and `static get observedAttributes()`.
2. Attributes are the source of truth. Every getter named after an observed attribute needs a setter that accepts the string a wrapper would write (JSON for lists, `""` for booleans); boolean setters go through `coerceBooleanAttr`, never `Boolean(value)`.
3. `connectedCallback` starts with `upgradeProperties(this)`, then `followArkLocale(this)` and `OwnNodes.connect()` where they apply; the DOM is built once and every change goes through one `updateAppearance()` that rewrites `className` from lookup tables. `attributeChangedCallback` returns until the element has drawn itself (its inner node, or `this.ownClasses.length === 0` on a host without one): a tag already in the page is connected before `connectedCallback` runs.
4. Never write an observed attribute, or `disabled`, `hidden`, `tabIndex`, `aria-*`, without checking it changed: `attributeChangedCallback` and `MutationObserver`s fire even for the same value.
5. Light DOM: never move or wrap user children. Host classes go through `ownClasses` + `applyOwnClasses()` so a framework rewriting `class` keeps them.
6. `applyTestHooks(host, "<component>", el, "<part>")` on every internal element; the README hooks table lists the parts.
7. Events are `CustomEvent`s with `bubbles: true, composed: true`: form-like controls emit `change`, the rest `ark-*`; groups consume the child's event and emit their own.
8. Dates (`YYYY-MM-DD[THH:mm[:ss]]`) are parsed in local time via `date-utils.ts`, never `new Date("YYYY-MM-DD")`.
9. i18n: `resolveLocale(this.getAttribute("lang"), ...)`, never `|| "en"` and never `<html lang>`; new strings go into `core/src/i18n/{types,en,pt,es}.ts`, all three languages at once.
10. A composite lists in `static dependencies` every `ark-*` it creates (`register-elements.stories.ts` checks it).
11. Everything added after a release is opt-in: an element without the new attribute renders and behaves as before.
12. Overlays use the Popover API, never `z-index` stacking; read `docs/claude/overlays-and-focus.md` before touching a dialog, drawer, palette, menu, popover, tooltip or the focus trap.
13. `innerHTML` and `insertAdjacentHTML` take only a constant of the module (an icon). Text goes in through `textContent` and a style through the CSSOM (`el.style`, `setProperty`), never as a `style` attribute or a `<style>` element: an app under a strict CSP refuses both. `content-security-policy.stories.ts` checks it, and also that the Trusted Types policy in the README accepts every icon.

Per-component patterns (drawn form controls, groups, tab panels, tree, data view, navigation, toasts, value pickers, own nodes, headings): `docs/claude/components.md`.

### Framework wrappers

One file per component in `packages/{react,vue,angular}`, an `elements` entry whose wrappers register only their own element, and the main entry that registers everything. Prop types extend the `Ark*StyleOptions` in `core/src/types/style.ts`; camelCase props map to kebab-case attributes, booleans to `""`/`undefined`, lists to JSON, objects and functions go in as properties. Read `docs/claude/wrappers.md` before changing a wrapper.

### Adding a component: files that must change together

1. `packages/web-components/src/components/ark-x.ts` (extending `HTMLElementBase`) + export in `components/index.ts` (`src/index.ts` re-exports it) and an `HTMLElementTagNameMap` entry in `src/tag-map.ts`, define in `register.ts`.
2. Add `ark-x` to the single `:where(...)` host list in `src/styles/base.css` (and structural rules in `components.css` if the host is the container).
3. `ArkXStyleOptions` (+ any behavior types) in `packages/core/src/types/style.ts`, exported from `core/src/index.ts`.
4. Wrappers in react/vue/angular (+ their `elements` exports, `src/elements.ts` in React and Vue and `elements/src/index.ts` in Angular, where the wrapper file goes; the main entries re-export them; each wrapper registers its own class through `ensureTooarkElementsRegistered`), React `jsx-intrinsics.d.ts`, and the component's case in `apps/storybook/stories/hydration-cases.ts`.
5. Story in `apps/storybook/stories/ark-x.stories.ts` (title `Core/ArkX`; stories build DOM with `document.createElement`, interaction tests use `within`/`userEvent`/`expect` from `storybook/test`, including a `TestHooks` story asserting `data-ark`/`data-testid`; `argTypes: withDocs("ark-x", {...controls})` from `stories/arg-docs.ts`, which reads the element's `observedAttributes` (plus the attributes `stories/arg-docs-data.ts` documents for the tag, for the ones an element only mirrors or reads once) and completes the Docs table from that file: put the description, type and default of every new attribute, event and JS property there (a child element goes in the parent story's `children`); a story whose content only exists during `play` gets `tags: ["!autodocs"]`, so the Docs page shows examples and not blank frames).
6. README (`en` + `pt-BR`): components table, key attributes, E2E hooks table.

### Storybook and tests

`apps/storybook/.storybook/main.ts` aliases every `@tooark/*` import to the package `src` (subpaths before the main entry, which would match them as a prefix), so tests always run against source. Read `docs/claude/storybook.md` before writing a `play` function: it lists the pitfalls that each cost a failing run.

## Detail files

| File                                | Read when the task touches                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `docs/claude/repo.md`               | the full text of the repo conventions, comment convention, commands and Windows notes summarized above |
| `docs/claude/publishing.md`         | a release, versions, package manifests, the package READMEs                                            |
| `docs/claude/side-packages.md`      | chart, wysiwyg, code, diagram, motion, or a wrapper subpath                                            |
| `docs/claude/css-and-tokens.md`     | `components.css`, the CSS layers, tokens, theme, contrast                                              |
| `docs/claude/overlays-and-focus.md` | dialog, drawer, command palette, menu, popover, tooltip, toaster, the focus trap                       |
| `docs/claude/components.md`         | forms and drawn controls, groups, tabs, tree, data view, navigation, toasts, i18n sync, own nodes      |
| `docs/claude/wrappers.md`           | a React, Vue or Angular wrapper                                                                        |
| `docs/claude/hydration.md`          | SSR (Next, Nuxt, Angular), when a wrapper registers its elements, what it passes as children           |
| `docs/claude/storybook.md`          | a story or `play` function, Storybook config, the UI test runner                                       |
| `docs/claude/dependencies.md`       | dependency bumps, Dependabot, `overrides`                                                              |
