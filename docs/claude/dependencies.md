# Dependency policy

Part of the guidance for Claude Code that [`CLAUDE.md`](../../CLAUDE.md) points to. Read it when the task bumps a dependency, merges a Dependabot PR or touches `overrides`.

`pnpm-workspace.yaml` pins security floors via `overrides` (Angular >= 21.2.19, postcss, nanoid, fast-uri, which `ajv` brings in through `ng-packagr`, and glob and minimatch, which `rimraf` brings in), disables build scripts for `esbuild`/`@parcel/watcher` and allows TypeScript 6 for `ng-packagr` 21.2 (`peerDependencyRules.allowedVersions`: the Angular 21.2 compiler accepts `<6.1` and the build passes, only ng-packagr's declared peer lags; drop the rule when Angular moves to 22). The Angular peer range in `packages/angular/package.json` must stay aligned with that floor.

Dependabot never bumps the `storybook` package itself (the workspace app in `apps/storybook` is also named `storybook`), only the `@storybook/*` addons, whose peer range then asks for the newer core (`pnpm peers check` reports it). Move `storybook` in the root `package.json` to the addons' version by hand in the same PR. Its group bumps also leave stale copies behind: two `prosemirror-model` after a `@tiptap/pm` bump throw "looks like multiple versions of prosemirror-model were loaded" in the wysiwyg stories, so run `pnpm dedupe` after merging a Dependabot lockfile.
