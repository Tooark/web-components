# @tooark/vue

[![npm](https://img.shields.io/npm/v/@tooark/vue?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/vue)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

Vue 3 wrappers for the Tooark Web Components: typed props, native event names delivering the `CustomEvent` (or its `detail`), object props serialized for you.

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

The `@tooark/vue` package provides:

- one `defineComponent` per element (`ArkButton`, `ArkInput`, `ArkDialog`, …) with typed props and `inheritAttrs: false`, so extra attributes and native listeners go straight to the element;
- custom events re-emitted with their native names (`@ark-close`, `@ark-select`, `@change` on `ArkSelect`, …) delivering the `CustomEvent` or, on the calendar, datepicker, clock, carousel and scheduler, its `detail`;
- object props (`events`, `rows`, `options`, and `localeJson` on `ArkCalendar`/`ArkDatepicker`) serialized or assigned as properties for you (on the other wrappers `localeJson` is a JSON string);
- the elements register themselves on first render, browser only, and on a server-rendered page (Nuxt) after Vue has taken over the HTML: every element from `@tooark/vue`, only the wrapper's own from `@tooark/vue/elements` (see [Configuration](#️-configuration));
- `toast`, `announce` and `setArkLocale`, `getArkLocale`, `observeArkLocale` (the app-wide default language) re-exported from `@tooark/core`.

---

## 🔧 Installation

```bash
pnpm add @tooark/vue @tooark/web-components
```

`@tooark/vue` already depends on `@tooark/web-components`, `@tooark/core` and `@tooark/tokens`, but pnpm does not expose transitive dependencies to your app, and the stylesheet import below comes from `@tooark/web-components`: install it directly. `toast` is re-exported by `@tooark/vue`.

Peer dependency: `vue` ≥ 3.2.

---

## ⚙️ Configuration

Import the stylesheet once in `main.ts`. If you also use raw `ark-*` tags, tell the compiler they are custom elements:

```ts
// main.ts
import "@tooark/web-components/styles.css";
```

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";

export default {
  plugins: [vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("ark-") } } })]
};
```

With `eslint-plugin-vue`, turn off `vue/no-deprecated-slot-attribute` in the files that use the wrappers. A child says where it goes with the `slot` attribute (`<div slot="footer">` inside `ArkDialog`), and the rule takes it for the old slot syntax of Vue 2. Its automatic fix, `<template v-slot:footer>`, makes the content disappear with no error, because the wrappers read no named slot (only `ArkDataView` has some: `#card` and `#cell-<key>`).

**Smaller bundles: `@tooark/vue/elements`.** The main entry registers every element on the first wrapper, the ones you write as raw `ark-*` tags too, and the bundle carries all of them: about 570 kB minified and before compression, Vue and `@tooark/core` not counted. `@tooark/vue/elements` exports the same wrappers and types, and each one registers only its own element and what it creates inside or coordinates (the items of a menu, the input and calendar of a datepicker): about 26 kB for `ArkButton`, 50 kB for `ArkButton`, `ArkDialog` and `ArkInput`. Import every wrapper from it: one import from `@tooark/vue` anywhere in the app, yours or a dependency's, brings back the registration of every element. A raw `ark-*` tag you write without its wrapper is then yours to define, with `registerTooarkElements` from `@tooark/web-components`.

```ts
import { ArkButton, ArkDialog } from "@tooark/vue/elements";
```

Nothing warns when an import from `@tooark/vue` comes back: the app works, only bigger. Let the linter refuse that exact path; `@tooark/vue/elements` and the other subpaths stay allowed. In Biome (in ESLint the rule is `no-restricted-imports`):

```json
{
  "linter": {
    "rules": {
      "style": {
        "noRestrictedImports": {
          "level": "error",
          "options": { "paths": { "@tooark/vue": "Import it from @tooark/vue/elements." } }
        }
      }
    }
  }
}
```

The linter does not see an import made by a dependency. That one shows in the production build: look in the generated `.js` files for a tag the app does not use, such as `ark-scheduler`. Leave the `.css` out of the search, because it has every tag.

**Raw `ark-*` tags: register before mounting.** A raw tag that takes a list, an object, a function or a boolean needs its element registered before Vue mounts it. On a tag the browser does not know yet, Vue writes text: `:options="states"` is lost and the select stays empty, and `:open="false"` becomes the text `"false"`, which opens the dialog, with no error. The first wrapper registers the elements when it is created, so the raw tags that come before it are the ones caught:

```ts
import { registerTooarkComponents } from "@tooark/web-components";

registerTooarkComponents(); // or registerTooarkElements(ArkSelect, …); for a raw <ark-chart>, registerTooarkChart()
createApp(App).mount("#app");
```

The `.prop` modifier works in any order: `:options.prop="states"`, `:open.prop="open"`. Use it on a server-rendered page (Nuxt), where the registration waits for the hydration.

**Raw `ark-*` tags: turn a boolean off with `null`.** Not every boolean attribute has a JS property of the same name, and without one Vue writes `false` as the text `"false"`. The element only looks whether the attribute is there, so `<ark-input :disabled="false">` comes out disabled. Write `:disabled="locked || null"`: `null` takes the attribute out, also when it goes back from `true`. The wrappers take `false` as it is.

**Server-side rendering (Nuxt).** The server sends the `ark-*` tags with your content, and each element builds its inner parts in the browser. On a page that Vue hydrates, the wrappers register the elements only when the app is mounted: registered earlier, they would add nodes that Vue does not expect and removes. Two cases need something from you:

- **A part of the page that hydrates later** (an async component, a `<Suspense>` inside the page, `hydrate-on-*`) finds the elements already registered. Wrappers without a slot (`ArkInput`, `ArkSelect`, `ArkDataView`…) hydrate normally there. One with slot content loses parts that the element had already built (the label of an `ArkRadioGroup`, the buttons of an `ArkStepper`), and Vue may draw your own content there again, without the text already typed. Put `<ArkDeferHydration>` around the app to avoid it, or those wrappers inside `<ClientOnly>`. A Nuxt page with `await useFetch()` is not in this case: the wrappers already wait for it.

  ```vue
  <!-- app.vue -->
  <script setup>
  import { ArkDeferHydration } from "@tooark/vue";
  </script>

  <template>
    <ArkDeferHydration>
      <NuxtPage />
    </ArkDeferHydration>
  </template>
  ```

  Inside it, the wrappers with slot content build their inner parts only after Vue has hydrated them, wherever they are on the page. Until then they show just your content (a card without its `heading`, a checkbox without its box), so it is off unless you add it.

- **Raw `ark-*` tags** (without a wrapper): register them after hydration, not in the body of a client plugin. In Nuxt that is `onNuxtReady(() => registerTooarkComponents())`.

---

## 📦 Components

One wrapper per element, named after it: `ark-button` → `ArkButton`, `ark-kv-editor` → `ArkKvEditor`, `ark-command-palette` → `ArkCommandPalette` + `ArkCommandItem`.

- Props: the element's attributes in camelCase (`iconOnly`, `stepMinutes`, `localeJson`), `testid` for the E2E hooks, plus its JS properties where they matter (`events`, `rows`, `options`, `sizes`, `valueField` on `ArkKvEditor`, and `columns`, `selected`, `cardRender`, `rowIntent` and `rowIntentLabel` on `ArkDataView`). On `ArkDataView` the content of a cell is the scoped slot `#cell-<key>="{ row, column, value, index, view }"` and `#card="{ row, index }"` draws a card body, teleported into the cells and reactive like any slot; a column `render` returning VNodes works too.
- Links: `href` on `ArkButton`, `ArkCard`, `ArkNavItem` and `ArkBreadcrumbItem` reaches the `<a>` as it is, `javascript:` included, as on an `<a>` of your template: check an address that comes from a person or from another system first ([a function for it](https://github.com/Tooark/web-components#links-that-come-from-your-users)).
- Events: the custom events with their native names (`@ark-close` on `ArkDialog`/`ArkDrawer`, `@ark-select` on `ArkMenu`/`ArkCommandPalette`, `@change` on `ArkSelect`/`ArkKvEditor` with `$event.detail`, …); `@ark-change` on `ArkCalendar`/`ArkDatepicker`/`ArkClock`, `@ark-invalid` on `ArkDatepicker`, `@ark-slide-change` on `ArkCarousel` and `@ark-event-click`/`@ark-slot-click`/`@ark-view-change`/`@ark-range-change` on `ArkScheduler` deliver the `detail` itself; native events bubble from the inner control (`@input` on `ArkInput`: read `$event.target.value`).
- State: attributes like `open` are the source of truth (`:open="bool"` + `@ark-close`). `@ark-open`/`@ark-close` on `ArkDialog`, `ArkDrawer`, `ArkCommandPalette`, `ArkMenu` and `ArkPopover` are emitted only for the element's own event, and `@ark-close` on `ArkTabs` only for its own tabs: the DOM events bubble, and the ones of an overlay inside (an `ArkMenu` in a dialog) are not re-emitted by the outer component. `@ark-toggle` on `ArkAccordion` is emitted only for its own sections and on `ArkAccordionItem` only for itself (an accordion nested in a panel keeps its own). `@ark-query` on `ArkCommandPalette` and `ArkCombobox` is emitted only for the element's own (both elements emit it). The same holds for `@ark-resize` on `ArkSplitPane`, `@ark-slide-change` on `ArkCarousel`, `@ark-collapse` on `ArkNav`, `@change` on `ArkStepper`, `@ark-toggle` on `ArkNavGroup` and the events of `ArkTree` and `ArkDataView`: one of them inside another (a split pane in a panel of another one) is not re-emitted by the outer one. `@input`/`@change` on `ArkInput` are native listeners on the host, and a control of your own in `slot="prefix"`/`slot="suffix"` sends its own through it: check `$event.target` when you put one there.

### Side packages (subpaths)

`@tooark/vue/chart` (`ArkChart`), `@tooark/vue/code` (`ArkCodeEditor`) and `@tooark/vue/wysiwyg` (`ArkWysiwygEditor`, `ArkWysiwygViewer`) wrap the side packages without adding them to the main entry: install `@tooark/chart`, `@tooark/code` or `@tooark/wysiwyg` (optional peers) with their own peers. `option`, `value`, the code editor's lists and functions (keep `extensions` stable, `markRaw`) and the wysiwyg `content`/`uploadFile` go in as properties, unwrapped from Vue's proxy and only when the reference changes; a controlled editor keeps its cursor. Events: `@ark-chart-click`; `@change`, `@ark-submit`, `@ark-format-error` on the code editor (`$event.detail.value`); `@ark-wysiwyg-change` (the Tiptap JSON in `$event.detail`) and `@ark-wysiwyg-upload-error` on the wysiwyg editor.

`@tooark/vue/chart-core` is the same `ArkChart` without the registration, for an app that registers `<ark-chart>` with the ECharts it assembles from `echarts/core` (`registerTooarkChart(echarts)` from `@tooark/chart/core`, @tooark/chart 1.12+, before mounting the app): nothing in it imports `@tooark/chart` as a value, so the whole `echarts` package stays out of the bundle. On both subpaths `table` (`"sr-only"` | `"visible"`) turns on the chart's data table, with its headers in `lang` and `localeJson` (@tooark/chart 1.12+).

`@tooark/vue/diagram` (`ArkDiagram`) does the same for `@tooark/diagram` (optional peer, no dependency of its own): `spec` and `highlight` go in as properties, unwrapped from Vue's proxy and only when the reference changes; `selected` and `selectedEdge` are written only when you pass them, so a re-render does not clear the user's selection; `selectableEdges` and `edgeRouting` go in as attributes. Events: `@ark-select` and `@ark-hover` (`$event.detail.id` and `$event.detail.kind`, `node` or `edge`), only from the diagram itself.

Four attributes of `ark-diagram` for a narrow screen and for touch need `@tooark/diagram` 1.15+: `minScale`, `followHighlight`, `labelLines` and `clearable`. `inferDiagramZones(spec)`, from the same version, nests the zones by their coordinates; call it inside a `computed`: a new `spec` draws the diagram again.

### Testing

In Testing Library, find a field by its role and name: `getByRole("textbox", { name: "E-mail" })`, where the name is the `label` or the `aria-label` you gave it. That finds only the control. A query by attribute (`getByPlaceholderText`, or `getByLabelText` with an `aria-label`) finds the `ark-*` element too, because it keeps the attribute and copies it to the control inside, and fails as ambiguous. The field of `ArkCommandPalette` is a `combobox`, and its name is the `placeholder`. The other queries that work are in the [root README](https://github.com/Tooark/web-components#e2e-test-hooks), under "Attributes mirrored on the host".

Full attribute reference, theming guide and E2E hooks: [https://github.com/Tooark/web-components#readme](https://github.com/Tooark/web-components#readme) · live examples with interaction tests: [Storybook](https://tooark.com/web-components/).

---

## 📝 Usage examples

### A form with a confirmation dialog and a toast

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
    <ArkInput label="Name" :value="name" required @input="name = ($event.target as HTMLInputElement).value" />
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

### Routing `ark-navigate` through your router

`ark-navigate` bubbles from every `ark-*` link (`ArkNavItem`, `ArkButton`, `ArkCard` and `ArkBreadcrumbItem` with `href`), so one listener at the root routes all of them, raw tags included. It only fires for a plain click: a click with a modifier, `target="_blank"` or `download` (`ArkButton`, the only one that takes it) never emits it and stays with the browser, as with your router's own links, and a click your app already canceled does not emit it either. Links to another site are left to the browser too.

Vue Router, in `main.ts`, next to `app.use(router)`:

```ts
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";

createApp(App).use(router).mount("#app");

// Routes the plain clicks of every ark-* link through Vue Router.
document.addEventListener("ark-navigate", (event) => {
  if (event.defaultPrevented) return; // already routed by a handler of the app's own
  const { href } = (event as CustomEvent<{ href: string | null }>).detail;
  if (!href) return; // a nav item without href: route by `event.detail.value` in the nav's own handler
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return; // another site: the browser follows the link
  event.preventDefault();
  void router.push(url.pathname + url.search + url.hash);
});
```

In the layout, the nav's `value` follows the route, so the current item follows it too.

```vue
<script setup lang="ts">
import { ArkNav, ArkNavItem } from "@tooark/vue";
import { useRoute } from "vue-router";

const route = useRoute();
</script>

<template>
  <ArkNav :value="route.path">
    <ArkNavItem href="/courses" label="Courses" />
    <ArkNavItem href="/settings" label="Settings" />
  </ArkNav>
  <RouterView />
</template>
```

In Nuxt, the same listener goes in a client plugin (`plugins/ark-navigate.client.ts`, `defineNuxtPlugin`) and routes with `navigateTo(path)`. With a base path (`basename`, `basepath`, `createWebHistory("/app/")`, `<base href>`), the `href` in the page includes it, and the router expects the path without it: strip it before routing.

### Moving the focus when the route changes

A single-page app changes the screen without loading a page: a screen reader says nothing, and the focus stays on the link or falls to the `<body>`. Give the title of each screen the focus and it is read, with no need of `announce()`. With Vue Router, in a `PageTitle.vue`:

```vue
<script lang="ts">
let loaded = false; // outside setup: it outlives each screen
</script>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";

const props = defineProps<{ page?: string }>();
const route = useRoute();
const title = ref<HTMLHeadingElement | null>(null);
const focusTitle = () => setTimeout(() => title.value?.focus()); // after a dialog that closes in the same change

onMounted(() => {
  if (loaded) focusTitle(); // the first load moves nothing
  loaded = true;
});
watch(() => props.page ?? route.path, focusTitle);
</script>

<template>
  <h1 ref="title" tabindex="-1"><slot /></h1>
</template>
```

Each screen starts with `<PageTitle>Orders</PageTitle>`. Where the tabs are routes, pass the path without the tab, as in `<PageTitle page="/account">Account</PageTitle>`, or each arrow key takes the focus out of the strip. Close a dialog before the route changes or in the same step: one that closes later takes the focus back to its opener.

### A page header and a stat tile

Two of the [recipes](https://github.com/Tooark/web-components#recipes) of the root README, as components. The CSS of the classes is there.

```vue
<script setup lang="ts">
import { ArkBadge, ArkBreadcrumb, ArkBreadcrumbItem, ArkButton, ArkCard } from "@tooark/vue";
</script>

<template>
  <header class="page-header">
    <ArkBreadcrumb>
      <ArkBreadcrumbItem href="/projects">Projects</ArkBreadcrumbItem>
      <ArkBreadcrumbItem>Environments</ArkBreadcrumbItem>
    </ArkBreadcrumb>
    <div class="page-header-row">
      <div class="page-header-title">
        <h1>Environments</h1>
        <p>Where the tests run.</p>
      </div>
      <div class="page-header-actions">
        <ArkButton variant="outline">Import</ArkButton>
        <ArkButton intent="primary">New environment</ArkButton>
      </div>
    </div>
  </header>
  <div class="stats">
    <ArkCard heading="Requests" :heading-level="2" padding="sm">
      <p class="stat-value">1,284</p>
      <ArkBadge intent="success" variant="soft" size="sm">12% more than last week</ArkBadge>
    </ArkCard>
  </div>
</template>
```

### A raw element from a side package

```vue
<script setup lang="ts">
import { registerTooarkCode } from "@tooark/code";
import { onMounted, ref } from "vue";

const editor = ref<HTMLElement & { value: string }>();
onMounted(() => {
  registerTooarkCode();
  editor.value!.value = JSON.stringify({ hello: "world" }, null, 2);
});

function save(value: string) {
  localStorage.setItem("config", value);
}
</script>

<template>
  <ark-code-editor ref="editor" aria-label="Config" language="json" @change="save($event.detail.value)" />
</template>
```

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                                          | Version                  | Description                                                      |
| -------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)                     | ^1.14.1                  | Types, i18n, toast/announce services, motion and overlay helpers |
| [`@tooark/web-components`](https://www.npmjs.com/package/@tooark/web-components) | ^1.14.1                  | The `ark-*` Custom Elements and their stylesheet                 |
| [`vue`](https://www.npmjs.com/package/vue)                                       | >=3.2 (peer)             | Vue 3                                                            |
| [`@tooark/chart`](https://www.npmjs.com/package/@tooark/chart)                   | >=1.0.0 (optional peer)  | ark-chart, for the `/chart` and `/chart-core` subpaths           |
| [`@tooark/code`](https://www.npmjs.com/package/@tooark/code)                     | >=1.6.0 (optional peer)  | ark-code-editor, for the `/code` subpath                         |
| [`@tooark/diagram`](https://www.npmjs.com/package/@tooark/diagram)               | >=1.12.0 (optional peer) | ark-diagram, for the `/diagram` subpath                          |
| [`@tooark/wysiwyg`](https://www.npmjs.com/package/@tooark/wysiwyg)               | >=1.0.0 (optional peer)  | ark-wysiwyg-*, for the `/wysiwyg` subpath                        |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/vue` is released in lockstep with every other `@tooark/*` package.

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
