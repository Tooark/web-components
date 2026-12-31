# @tooark/angular

[![npm](https://img.shields.io/npm/v/@tooark/angular?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/angular)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

Standalone Angular wrappers for the Tooark Web Components: `@Input()`s for the attributes, `@Output()`s for the custom events, partial Ivy, SSR-safe.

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

The `@tooark/angular` package provides:

- one standalone component per element (`ArkButtonComponent`, `ArkInputComponent`, `ArkDialogComponent`, …) with the `<ark-*-wrapper>` selector and `CUSTOM_ELEMENTS_SCHEMA`;
- `@Input()`s bound to the element's attributes (`[attr.*]`), object inputs serialized for you (`events`, `options`, and `localeJson` on the calendar and datepicker; elsewhere `localeJson` is a JSON string), and the key/value editor's `rows` assigned as a property;
- `@Output()`s re-emitting the custom events (`arkClose`, `arkSelect`, `changed`, …) as the original `CustomEvent` or, on the calendar, clock, datepicker, carousel and scheduler (`arkChange`, `arkSlideChange`, `arkEventClick`, …), its `detail`;
- the elements register themselves with the first wrapper, browser only, and on a server-rendered page after Angular has hydrated it: every element from `@tooark/angular`, only the wrapper's own from `@tooark/angular/elements` (see [Configuration](#️-configuration));
- built with ng-packagr in partial Ivy: works in AOT production builds;
- `toast`, `showToast`, `dismissToast`, `announce` and `setArkLocale`, `getArkLocale`, `observeArkLocale` (the app-wide default language) re-exported from `@tooark/core`.

---

## 🔧 Installation

```bash
pnpm add @tooark/angular @tooark/web-components
```

`@tooark/angular` already brings `@tooark/web-components`, `@tooark/core` and `@tooark/tokens`; add `@tooark/web-components` to your own dependencies as well, because `angular.json` points at its stylesheet and package managers with isolated dependencies (pnpm) do not place transitive packages at the root of your `node_modules`.

Peer dependencies: `@angular/core` and `@angular/common` ≥ 21.2.19 (the workspace's security floor).

---

## ⚙️ Configuration

Add the stylesheet to `angular.json` (or import it from your global `styles.css`) and import the wrapper components where you use them; nothing to register by hand:

```json
// angular.json → projects.<app>.architect.build.options
"styles": ["node_modules/@tooark/web-components/dist/styles.css", "src/styles.css"]
```

**Smaller bundles: `@tooark/angular/elements`.** The main entry registers every element on the first wrapper, so a raw `ark-*` tag next to a wrapper just works, and the bundle carries all of them: in a production `ng build`, about 507 kB added to the app (measured on 1.10.0, like the next numbers), Angular not counted and `@tooark/core` included. The `@tooark/angular/elements` secondary entry exports the same wrappers, and each one registers only its own element and what it creates inside or coordinates (the items of a menu, the input and calendar of a datepicker): about 28 kB for `ArkButtonComponent`, 64 kB for `ArkButtonComponent`, `ArkDialogComponent` and `ArkInputComponent`. The wrappers you do not use are dropped by the Angular CLI's optimizer in production builds. Import every wrapper from it: one import from `@tooark/angular` anywhere in the app, yours or a library's, brings back the registration of every element. A raw `ark-*` tag you write without its wrapper is then yours to define, with `registerTooarkElements` from `@tooark/web-components`.

```ts
import { ArkButtonComponent, ArkDialogComponent } from "@tooark/angular/elements";
```

Nothing warns when an import from `@tooark/angular` comes back: the app works, only bigger. Let the linter refuse that exact path; `@tooark/angular/elements` and the other subpaths stay allowed. In Biome (in ESLint the rule is `no-restricted-imports`):

```json
{
  "linter": {
    "rules": {
      "style": {
        "noRestrictedImports": {
          "level": "error",
          "options": { "paths": { "@tooark/angular": "Import it from @tooark/angular/elements." } }
        }
      }
    }
  }
}
```

The linter does not see an import made by a library. That one shows in the production build: look in the generated `.js` files for a tag the app does not use, such as `ark-scheduler`. Leave the `.css` out of the search, because it has every tag.

**Server-side rendering.** The wrappers work with `provideClientHydration()`, event replay and incremental hydration included. The server sends the `ark-*` tags with your content, and each element builds its inner parts in the browser: the wrappers register the elements once the root component and the initial route are hydrated, or one second after the first render when the route takes longer. Three cases need something from you:

- **Methods of `element` while the page loads.** On a hydrated page the element does not have them yet in `ngAfterViewInit`. Wait for the registration:

  ```ts
  afterNextRender(async () => {
    await customElements.whenDefined("ark-dialog");
    this.dialog.element?.show();
  });
  ```

- **A part that hydrates later** (a slow route, a `@defer` with `hydrate on …`) finds the elements registered. A wrapper without content (`<ark-input-wrapper>`, `<ark-select-wrapper>`…) hydrates normally there and keeps what the person has already typed. One with content is rendered again in the browser: the result is right, but the text typed inside it before that is lost, and in a `hydrate on interaction` block the first click only hydrates the block.
- **Raw `ark-*` tags** (without a wrapper): do not call `registerTooarkComponents()` before `bootstrapApplication()`, or Angular finds nodes it does not expect (NG0500). Call it when the app is stable: `inject(ApplicationRef).whenStable().then(() => registerTooarkComponents())`.

**With zone.js** the timers and listeners inside the elements run outside Angular's zone, so a clock or a carousel on the screen neither triggers change detection nor keeps the app unstable. Your code still runs inside it: the outputs, the `valueField` function of the key/value editor, and what you pass to the side packages (chart, code, diagram, wysiwyg), whose elements stay in the zone.

---

## 📦 Components

One standalone component per element: `ark-button` → `ArkButtonComponent` (`<ark-button-wrapper>`), `ark-kv-editor` → `ArkKvEditorComponent` (`<ark-kv-editor-wrapper>`), and so on.

- Inputs: the element's attributes in camelCase (`iconOnly`, `stepMinutes`, `localeJson`) plus `ariaLabel` on the input, textarea, select, combobox, datepicker, otp-input, checkbox, radio, radio-group, switch, slider, toggle, color-swatches, shape-picker, button, button-group, copy-button, avatar, breadcrumb, dialog, drawer, popover, command palette, menu, menu-group, pagination and tree, and on the chart, code editor, diagram and wysiwyg editor of the secondary entries (the chart and the diagram also take `ariaLabelledby` and `ariaDescribedby`, with the `id` of a text of the page); object inputs where they matter (`events`, `rows`, `options`, `valueField` on the key/value editor, and `columns`, `selected`, `cardRender`, `rowIntent` and `rowIntentLabel` on the data view). On the data view the content of a cell is an `<ng-template arkDataViewCell="<key>" let-row>` and `<ng-template arkDataViewCard let-row>` draws a card body (import `ArkDataViewCellDirective` and `ArkDataViewCardDirective`); the templates are checked with the component that declares them.
- Outputs: the custom events in camelCase (`(arkClose)` on the dialog and drawer, `(arkSelect)` on the menu and palette, `(changed)` on the select and the key/value editor, …) delivering the `CustomEvent`; `(arkChange)` on the calendar, clock and datepicker, `(arkInvalid)` on the datepicker, `(arkSlideChange)` on the carousel and `(arkEventClick)`/`(arkSlotClick)`/`(arkViewChange)`/`(arkRangeChange)` on the scheduler deliver the `detail` itself; native events bubble from the inner control (`(input)` on the input: read `$any($event.target).value`).
- State: attributes like `open` are the source of truth (`[open]="bool"` + `(arkClose)`). `(arkOpen)`/`(arkClose)` on the dialog, drawer, command palette, menu and popover wrappers emit only for the element's own event, and `(arkClose)` on the tabs wrapper only for its own tabs: the DOM events bubble, and the ones of an overlay inside (a menu in a dialog) are not re-emitted by the outer wrapper. `(arkToggle)` on `ark-accordion-wrapper` fires only for its own sections and on `ark-accordion-item-wrapper` only for itself (an accordion nested in a panel keeps its own). `(arkQuery)` on the command palette and combobox wrappers emits only for the element's own (both elements emit it). The same holds for `(arkResize)` on the split pane, `(arkSlideChange)` on the carousel, `(arkCollapse)` on the nav, `(changed)` on the stepper, `(arkToggle)` on the nav group and the outputs of the tree and the data view: one of them inside another (a split pane in a panel of another one) is not re-emitted by the outer one. `(input)`/`(change)` on `ark-input-wrapper` are native listeners, and a control of your own in `slot="prefix"`/`slot="suffix"` sends its own through it: check `$event.target` when you put one there.
- Element: every wrapper exposes the `ark-*` element it renders as `element`, typed as the element class (`null` before the view): `@ViewChild(ArkDialogComponent) dialog!: ArkDialogComponent;`, then `this.dialog.element?.show()`. The `*Ref` view children a few wrappers already had stay for compatibility.
- Wrapper host: the wrapper is an element of its own around the `ark-*` one, so only the inputs reach the element. An `id`, `class`, `style` or `data-*` written on the `<ark-*-wrapper>` tag stays on the wrapper (set it through `element`), and `aria-label` goes through the `ariaLabel` input; native events such as `(click)` bubble up to the wrapper. A `for` of the library that names the `id` of a wrapper (the trigger of the menu and of the popover, the source of the copy button, the strip of a tab panel) reaches the `ark-*` element inside it.
- Links: `href` on the button, card, nav item and breadcrumb item wrappers reaches the `<a>` as it is. Angular defuses `javascript:` on an `<a>`, and not here: check an address that comes from a person or from another system first ([a function for it](https://github.com/Tooark/web-components#links-that-come-from-your-users)).
- Layout: the wrapper is a box of its own too (`display: inline`), so in a grid or a flex row of yours it is the wrapper that becomes the item and stretches, not the element inside it. To make the element the item, drop the box in your CSS, for the wrappers you use that way: `ark-input-wrapper:not([slot]), ark-card-wrapper:not([slot]) { display: contents; }`. Leave out a wrapper placed by `slot` and the slides of a carousel, and note that a margin or a width set on the wrapper stops applying. The wrappers of a child item (`ark-step-wrapper`, `ark-nav-item-wrapper`, `ark-tab-panel-wrapper`…) and of an overlay (dialog, drawer, menu, popover, command palette) already have no box, through the stylesheet of the library: no `style` attribute, so a CSP without `'unsafe-inline'` does not block it.
- Raw `ark-*` tags: add `schemas: [CUSTOM_ELEMENTS_SCHEMA]` to your component and call the `registerTooark*()` function in the browser.
- Raw `ark-*` tags, attributes: bind the attribute, and not the property. Not every attribute has a JS property of the same name, so `[disabled]="true"` on an `<ark-input>` creates one that nobody reads and the field stays free, with no error. Write `[attr.disabled]="locked ? '' : null"` for a boolean (`false` turns it on, as in HTML; only `null` takes it out) and `[attr.label]="name"` for a text. The wrappers take `[disabled]="locked"`.

### Side packages (secondary entries)

`@tooark/angular/chart` (`ArkChartComponent`, `<ark-chart-wrapper>`), `@tooark/angular/code` (`ArkCodeEditorComponent`, `<ark-code-editor-wrapper>`) and `@tooark/angular/wysiwyg` (`ArkWysiwygEditorComponent`, `ArkWysiwygViewerComponent`) wrap the side packages without adding them to the main entry: install `@tooark/chart`, `@tooark/code` or `@tooark/wysiwyg` (optional peers) with their own peers. `[option]`, `[value]`, the code editor's lists and functions and the wysiwyg `[content]`/`[uploadFile]` are property bindings, reassigned only with a new value; a controlled editor keeps its cursor. Outputs: `(chartClick)`; `(changed)`, `(arkSubmit)`, `(arkFormatError)` on the code editor (`$event.detail.value`); `(changed)` (the Tiptap JSON in `$event.detail`) and `(uploadError)` on the wysiwyg editor. Each wrapper calls its package's `registerTooark*()` and exposes `element`.

`@tooark/angular/chart-core` is the same `ArkChartComponent` without the registration, for an app that registers `<ark-chart>` with the ECharts it assembles from `echarts/core` (`registerTooarkChart(echarts)` from `@tooark/chart/core`, @tooark/chart 1.12+, before bootstrapping the app): same `<ark-chart-wrapper>` selector; nothing in it imports `@tooark/chart` as a value, so the whole `echarts` package stays out of the bundle. On both subpaths `table` (`"sr-only"` | `"visible"`) turns on the chart's data table, with its headers in `lang` and `localeJson` (@tooark/chart 1.12+).

`@tooark/angular/diagram` (`ArkDiagramComponent`, `<ark-diagram-wrapper>`) does the same for `@tooark/diagram` (optional peer, no dependency of its own): `[spec]` and `[highlight]` are property bindings, reassigned only with a new value, and `[selected]`, `[selectedEdge]`, `[interactive]`, `[selectableEdges]`, `edgeRouting`, `[noFlow]`, `theme`, `lang`, `localeJson`, `ariaLabel`, `ariaLabelledby` and `ariaDescribedby` are inputs; outputs `(arkSelect)` and `(arkHover)` (`$event.detail.id` and `$event.detail.kind`, `node` or `edge`), only from the diagram itself.

Four attributes of `ark-diagram` for a narrow screen and for touch need `@tooark/diagram` 1.15+: `[minScale]`, `[followHighlight]`, `[labelLines]` and `[clearable]`. `inferDiagramZones(spec)`, from the same version, nests the zones by their coordinates; call it when the data arrives, or inside a `computed()`, never in the template: a new `spec` draws the diagram again.

### Testing

In Testing Library, find a field by its role and name: `getByRole("textbox", { name: "E-mail" })`, where the name is the `label` or the `ariaLabel` you gave it. That finds only the control. A query by `placeholder` finds two or three nodes and fails as ambiguous, because the attribute is on the `ark-*` element too and, when you write it without brackets, also on the wrapper. The field of the command palette is a `combobox`, and its name is the `placeholder`. The reason is in the [root README](https://github.com/Tooark/web-components#e2e-test-hooks), under "Attributes mirrored on the host".

Full attribute reference, theming guide and E2E hooks: [https://github.com/Tooark/web-components#readme](https://github.com/Tooark/web-components#readme) · live examples with interaction tests: [Storybook](https://tooark.com/web-components/).

---

## 📝 Usage examples

### A form with a confirmation dialog and a toast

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
      <ark-input-wrapper
        label="Name"
        [value]="name"
        [required]="true"
        (input)="name = $any($event.target).value"
      ></ark-input-wrapper>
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

### Routing `ark-navigate` through your router

`ark-navigate` bubbles from every `ark-*` link (`ark-nav-item-wrapper`, `ark-button-wrapper`, `ark-card-wrapper` and `ark-breadcrumb-item-wrapper` with `href`), so one listener at the root routes all of them, raw tags included. It only fires for a plain click: a click with a modifier, `target="_blank"` or `download` (`ark-button-wrapper`, the only one that takes it) never emits it and stays with the browser, as with your router's own links, and a click your app already canceled does not emit it either. Links to another site are left to the browser too.

The Angular Router, in the root component, listening on `document` through `host`. The nav's `value` follows the route, so the current item follows it too.

```ts
import { Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { ArkNavComponent, ArkNavItemComponent } from "@tooark/angular";
import { filter, map } from "rxjs";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, ArkNavComponent, ArkNavItemComponent],
  host: { "(document:ark-navigate)": "route($event)" },
  template: `
    <ark-nav-wrapper [value]="path()">
      <ark-nav-item-wrapper href="/courses" label="Courses" />
      <ark-nav-item-wrapper href="/settings" label="Settings" />
    </ark-nav-wrapper>
    <router-outlet />
  `
})
export class AppComponent {
  private readonly router = inject(Router);
  protected readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url.split(/[?#]/)[0])
    ),
    { initialValue: "" }
  );

  // Routes the plain clicks of every ark-* link through the Angular Router.
  protected route(event: Event): void {
    if (event.defaultPrevented) return; // already routed by a handler of the app's own
    const { href } = (event as CustomEvent<{ href: string | null }>).detail;
    if (!href) return; // a nav item without href: route by `event.detail.value` in the nav's own handler
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return; // another site: the browser follows the link
    event.preventDefault();
    void this.router.navigateByUrl(url.pathname + url.search + url.hash);
  }
}
```

With a base path (`basename`, `basepath`, `createWebHistory("/app/")`, `<base href>`), the `href` in the page includes it, and the router expects the path without it: strip it before routing.

### Moving the focus when the route changes

A single-page app changes the screen without loading a page: a screen reader says nothing, and the focus stays on the link or falls to the `<body>`. Give the `<h1>` of each screen a `tabindex="-1"` and call the `routeChanged()` of the ["When the route changes"](https://github.com/Tooark/web-components#recipes) recipe of the root README when the router emits `NavigationEnd`: it moves the focus to that title, which is then read, with no need of `announce()`.

### A page header and a stat tile

Two of the [recipes](https://github.com/Tooark/web-components#recipes) of the root README, as components. The CSS of the classes is there: put it in the global stylesheet, because the styles of a component do not reach the element that the wrapper draws.

```ts
import { Component } from "@angular/core";
import {
  ArkBadgeComponent,
  ArkBreadcrumbComponent,
  ArkBreadcrumbItemComponent,
  ArkButtonComponent,
  ArkCardComponent
} from "@tooark/angular";

@Component({
  selector: "app-environments",
  imports: [
    ArkBadgeComponent,
    ArkBreadcrumbComponent,
    ArkBreadcrumbItemComponent,
    ArkButtonComponent,
    ArkCardComponent
  ],
  template: `
    <header class="page-header">
      <ark-breadcrumb-wrapper>
        <ark-breadcrumb-item-wrapper href="/projects">Projects</ark-breadcrumb-item-wrapper>
        <ark-breadcrumb-item-wrapper>Environments</ark-breadcrumb-item-wrapper>
      </ark-breadcrumb-wrapper>
      <div class="page-header-row">
        <div class="page-header-title">
          <h1>Environments</h1>
          <p>Where the tests run.</p>
        </div>
        <div class="page-header-actions">
          <ark-button-wrapper variant="outline">Import</ark-button-wrapper>
          <ark-button-wrapper intent="primary">New environment</ark-button-wrapper>
        </div>
      </div>
    </header>
    <div class="stats">
      <ark-card-wrapper heading="Requests" [headingLevel]="2" padding="sm">
        <p class="stat-value">1,284</p>
        <ark-badge-wrapper intent="success" variant="soft" size="sm">12% more than last week</ark-badge-wrapper>
      </ark-card-wrapper>
    </div>
  `
})
export class EnvironmentsComponent {}
```

### A raw element from a side package

```ts
import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, ViewChild } from "@angular/core";
import { registerTooarkChart } from "@tooark/chart";

@Component({
  selector: "app-sales",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<ark-chart #chart height="320px"></ark-chart>`
})
export class SalesComponent implements AfterViewInit {
  @ViewChild("chart") chart!: ElementRef<HTMLElement & { option: object }>;

  ngAfterViewInit(): void {
    registerTooarkChart(); // browser only: guard with isPlatformBrowser under SSR
    this.chart.nativeElement.option = { series: [{ type: "bar", data: [120, 200, 150] }] };
  }
}
```

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                                          | Version                  | Description                                                      |
| -------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)                     | ^1.14.1                  | Types, i18n, toast/announce services, motion and overlay helpers |
| [`@tooark/web-components`](https://www.npmjs.com/package/@tooark/web-components) | ^1.14.1                  | The `ark-*` Custom Elements and their stylesheet                 |
| [`tslib`](https://www.npmjs.com/package/tslib)                                   | ^2.9.1                   | TypeScript runtime helpers                                       |
| [`@angular/common`](https://www.npmjs.com/package/@angular/common)               | >=21.2.19 (peer)         | Angular common                                                   |
| [`@angular/core`](https://www.npmjs.com/package/@angular/core)                   | >=21.2.19 (peer)         | Angular core (security floor of the workspace)                   |
| [`@tooark/chart`](https://www.npmjs.com/package/@tooark/chart)                   | >=1.0.0 (optional peer)  | ark-chart, for the `/chart` and `/chart-core` subpaths           |
| [`@tooark/code`](https://www.npmjs.com/package/@tooark/code)                     | >=1.6.0 (optional peer)  | ark-code-editor, for the `/code` subpath                         |
| [`@tooark/diagram`](https://www.npmjs.com/package/@tooark/diagram)               | >=1.12.0 (optional peer) | ark-diagram, for the `/diagram` subpath                          |
| [`@tooark/wysiwyg`](https://www.npmjs.com/package/@tooark/wysiwyg)               | >=1.0.0 (optional peer)  | ark-wysiwyg-*, for the `/wysiwyg` subpath                        |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/angular` is released in lockstep with every other `@tooark/*` package.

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
