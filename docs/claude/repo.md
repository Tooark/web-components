# Repo conventions, commands and Windows notes

Part of the guidance for Claude Code that [`CLAUDE.md`](../../CLAUDE.md) points to. Read it when you need the full text of what `CLAUDE.md` summarizes: the repo conventions, the comment convention, every command and the Windows notes.

## What this repo is

pnpm monorepo for **Tooark Web Components**: framework-agnostic Custom Elements (`ark-*`) styled with Tailwind v4 on top of a design-token layer, plus React/Vue/Angular wrappers. Source comments and commit messages are written in Portuguese (Conventional Commits, no accents, e.g. `feat(web-components): ...`, signed off with `git commit -s`: the `dco.yml` workflow fails a PR with an unsigned commit); the README is bilingual (`README.md` / `README.pt-BR.md`) and both must be kept in sync when public behavior changes.

Requirements: Node >= 22 (CI runs on 24), pnpm 12 (pinned via `packageManager`; pnpm self-switches to it), TypeScript 6.0 (the last JS-based line; 7 waits for `@angular/compiler-cli` and `@rollup/plugin-typescript`, and Dependabot ignores its majors). Lint, formatting and import ordering are enforced by Biome (`biome.json` at the root: 120-column lines, double quotes, no trailing commas, `organizeImports` on, `noNonNullAssertion` off). The formatter cannot keep a space before the function parenthesis, so `name(): void` is the style. Since 2.6 Biome formats Markdown too, and `biome ci` fails on it: `pnpm check:fix` pads each table to its widest cell and formats the fenced code blocks with the code style (no trailing commas in the README examples); prose is not rewrapped. Suppress a deliberate violation in place with `// biome-ignore lint/<group>/<rule>: reason` (CSS uses the `/* */` form). Biome's fix for `noPrototypeBuiltins` writes `Object.hasOwn`, which the ES2020 `lib` of the Rollup packages rejects at build time; check an own property with `Object.getOwnPropertyDescriptor` instead. Type checking is `tsc --strict` inside each package build; every Rollup config sets `noEmitOnError: true` on the TypeScript plugin because by default it only _warns_ about type errors and the build still succeeds (three errors shipped that way before the flag).

### Comment convention

`/** */` documents a **symbol** — anything named that shows in the editor tooltip and survives into the bundled `.d.ts`: exported types/functions/constants, component classes, class members (including private ones), and each property of an `Ark*Options` type. `//` is everything else: the "why" behind a line or block inside a function body, the file header, and labels that group several declarations (`// --- Interação ---` in long component files, the `// Exports types ...` groupings in `packages/core/src/types/style.ts`). A label covering more than one declaration stays `//`; as JSDoc it would attach to just the first.

No JSDoc tags — `@param`/`@returns`/`@example` appear nowhere in the repo and the TS signature already states the shapes. Prose only, in Portuguese, on one line (`/** ... */`) when it fits the 120-column limit. Option types state defaults inline per property (`/** Intervalo entre itens em ms. Padrão: 60. */`), as in `packages/motion/src/types.ts`. There is no typedoc/api-extractor, so the whole payoff is the tooltip and the `.d.ts` the consumer gets; Biome has no rule for this, so it is convention plus review.

## Comment convention

`/** */` documents a **symbol** — anything named that shows in the editor tooltip and survives into the bundled `.d.ts`: exported types/functions/constants, component classes, class members (including private ones), and each property of an `Ark*Options` type. `//` is everything else: the "why" behind a line or block inside a function body, the file header, and labels that group several declarations (`// --- Interação ---` in long component files, the `// Exports types ...` groupings in `packages/core/src/types/style.ts`). A label covering more than one declaration stays `//`; as JSDoc it would attach to just the first.

No JSDoc tags — `@param`/`@returns`/`@example` appear nowhere in the repo and the TS signature already states the shapes. Prose only, in Portuguese, on one line (`/** ... */`) when it fits the 120-column limit. Option types state defaults inline per property (`/** Intervalo entre itens em ms. Padrão: 60. */`), as in `packages/motion/src/types.ts`. There is no typedoc/api-extractor, so the whole payoff is the tooltip and the `.d.ts` the consumer gets; Biome has no rule for this, so it is convention plus review.

Text that reaches the app at run time (a `console.warn`, the message of an error) is in English and starts with the tag or the function it is about (`[ark-dialog] ...`, `setArkLocale: ...`): the packages are public, and their main README is in English.

## Commands

```bash
pnpm install                                   # workspace install
pnpm build                                     # pnpm -r build (topological: tokens -> core -> web-components -> wrappers...)
pnpm --filter @tooark/web-components build     # one package (rollup + check-treeshake + Tailwind CLI CSS + check-css)
pnpm --filter @tooark/web-components dev:css   # rebuild dist/styles.css on change
pnpm dev:storybook                             # Storybook at http://localhost:6006 (no build needed; aliases point at package src)
pnpm clean                                     # remove dist/ and storybook-static/
pnpm check                                     # Biome lint + format + import order, read-only (CI runs `biome ci .`)
pnpm check:fix                                 # apply Biome safe fixes and formatting; run before committing
pnpm check:publish                             # pack every package and run publint + attw on the tarballs (CI runs it too)
pnpm --filter storybook typecheck              # tsc --noEmit over the stories (CI runs it too; no build needed)
pnpm check:ssr                                 # import every dist in Node without a DOM, render the React/Vue wrappers to string (CI runs it too; build first)
pnpm check:consumer                            # build a small app with the workspace Vite from the dist and compare it in Chromium with the published CSS (CI runs it too; build first)
pnpm version:sync                              # copy the root package.json version to every packages/*/package.json (edit the root version first)
```

Tests are Storybook stories executed by the Storybook Vitest addon in real Chromium (Playwright). Every story is a smoke test; `play` functions are the interaction tests; axe checks run via addon-a11y, and a violation fails the story (`test: "error"`; what to do with one is in [`storybook.md`](storybook.md)).

```bash
pnpm exec playwright install chromium                                  # once
pnpm --filter storybook test                                           # whole suite
pnpm --filter storybook exec vitest run --project storybook --coverage # what CI runs
pnpm --filter storybook exec vitest run --project storybook stories/ark-switch.stories.ts           # one file
pnpm --filter storybook exec vitest run --project storybook stories/ark-switch.stories.ts -t "Toggles On Click" # one story by its display name (export split into words; the export name itself matches nothing and silently skips)
VITEST_BROWSER=firefox pnpm --filter storybook test                    # or webkit, after `playwright install firefox webkit`; CI runs both in the `other-browsers` job, which does not block the merge
```

CI (`.github/workflows/tests.yml`) runs `biome ci .`, `pnpm --filter storybook typecheck` (`tsc --noEmit` over the stories, with `paths` in `apps/storybook/tsconfig.json` mirroring the Storybook aliases so it needs no build; Vite only strips types, so a type error in a story would pass the suite), then `pnpm -r build` (which includes the CSS smoke test and the tree-shaking check), `pnpm check:publish`, `pnpm check:ssr`, `pnpm check:consumer` (the published stylesheet through a default Vite build, which the suite never sees: it runs on the source with its own `cssTarget`), then the suite above.

## Windows notes

- pnpm may abort `pnpm run`/`build` in `runDepsStatusCheck` or hang on an interactive purge prompt. Use `$env:CI = "true"` and `pnpm --config.verify-deps-before-run=false --filter <pkg> build`; for installs, `pnpm install --config.confirmModulesPurge=false`.
- The `@tooark/web-components` build intermittently fails with `EBUSY` on `dist/styles.css`; delete that file and rebuild.
- Build one package per command: several `--filter` in one `pnpm build` left Rollup idle for minutes, and a single `--filter` run from the root has done it too, while `pnpm build` inside `packages/<pkg>` takes seconds. An idle build leaves a `rollup -c` process behind; kill it before retrying.
- The Vitest browser API port (63315) can fall inside a range Windows reserves (`EACCES`); `VITEST_BROWSER_PORT` picks another port without editing `apps/storybook/vitest.config.ts`.
- `patches/` (gitignored) holds optional pnpm patches that raise Storybook/addon-vitest test-runner timeouts for slow Windows machines. They are **not** wired into `pnpm-workspace.yaml`; the "Run tests" widget inside the Storybook UI may time out on Windows, the CLI is unaffected. Never commit `patchedDependencies` without committing the patch files.
- The "Run tests" widget in the Storybook UI keeps every story's axe report (addon-a11y) in the dev server; with full reports the server grew past the 4 GB heap and died with `JavaScript heap out of memory` after ~13 minutes (Node `DEP0205` warnings on startup are unrelated). `preview.ts` limits `a11y.options.resultTypes` to violations and incomplete, which lets the run finish (about 4 minutes, server around 2 GB); the CLI never retains the reports and stays near 1 GB. If the UI run still runs out of heap, run the CLI or start with `NODE_OPTIONS=--max-old-space-size=8192`.
