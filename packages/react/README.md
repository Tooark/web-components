# @tooark/react

[![npm](https://img.shields.io/npm/v/@tooark/react?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/react)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

Typed React wrappers for the Tooark Web Components: camelCase props, custom events as handlers, JSX typings for every `ark-*` tag. React 18 and 19.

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

The `@tooark/react` package provides:

- one component per element (67 wrappers: `ArkAlert`, `ArkAvatar`, `ArkBadge`, `ArkButton`, `ArkCalendar`, `ArkCard`, …) with typed props that extend the `Ark*StyleOptions` from `@tooark/core`;
- camelCase props map to attributes; booleans are passed as present/absent; object props (`events`, `rows`, `options`, and `localeJson` on `ArkCalendar`/`ArkDatepicker`) are serialized or assigned as properties for you (on the other wrappers `localeJson` is a JSON string);
- custom events become handlers receiving the `CustomEvent` (`onChange`, `onClose`, `onSelect`, …) or, on the calendar, datepicker, clock, carousel and scheduler, its `detail`; every props type also takes React's DOM attributes and handlers (`id`, `style`, `title`, `tabIndex`, `aria-*`, `data-*`, `onClick`, `onKeyDown`, `onFocus`, …), typed and forwarded to the element; what the wrapper defines wins over the React prop of the same name (`onChange` is the element's `CustomEvent`), and a `disabled` or `loading` button never fires `onClick`;
- the elements register themselves on first render, browser only, after React has taken over the server's HTML, and every component module starts with `"use client"`, so a Server Component can import it: every element from `@tooark/react`, only the wrapper's own from `@tooark/react/elements` (see [Configuration](#️-configuration));
- `IntrinsicElements` typings for every `ark-*` tag, for when you prefer the raw element;
- `toast`, `showToast`, `dismissToast`, `announce` and `setArkLocale`, `getArkLocale`, `observeArkLocale` (the app-wide default language) re-exported from `@tooark/core`.

---

## 🔧 Installation

```bash
pnpm add @tooark/react @tooark/web-components
```

`@tooark/react` already depends on `@tooark/web-components`, `@tooark/core` and `@tooark/tokens`, but pnpm does not expose transitive dependencies to your app, and the stylesheet import below comes from `@tooark/web-components`: install it directly. `toast` is re-exported by `@tooark/react`.

Peer dependencies: `react` and `react-dom` ≥ 18.

---

## ⚙️ Configuration

Import the stylesheet once, in `main.tsx` or your root layout; nothing else to configure (the wrappers register the elements themselves):

```tsx
import "@tooark/web-components/styles.css";
```

**Smaller bundles: `@tooark/react/elements`.** The main entry registers every element on the first wrapper, the ones you write as raw `ark-*` tags too, and the bundle carries all of them: about 570 kB minified and before compression, React and `@tooark/core` not counted. `@tooark/react/elements` exports the same wrappers and types, and each one registers only its own element and what it creates inside or coordinates (the items of a menu, the input and calendar of a datepicker): about 26 kB for `ArkButton`, 49 kB for `ArkButton`, `ArkDialog` and `ArkInput`. Import every wrapper from it: one import from `@tooark/react` anywhere in the app, yours or a dependency's, brings back the registration of every element. A raw `ark-*` tag you write without its wrapper is then yours to define, with `registerTooarkElements` from `@tooark/web-components`.

```tsx
import { ArkButton, ArkDialog } from "@tooark/react/elements";
```

Nothing warns when an import from `@tooark/react` comes back: the app works, only bigger. Let the linter refuse that exact path; `@tooark/react/elements` and the other subpaths stay allowed. In Biome (in ESLint the rule is `no-restricted-imports`):

```json
{
  "linter": {
    "rules": {
      "style": {
        "noRestrictedImports": {
          "level": "error",
          "options": { "paths": { "@tooark/react": "Import it from @tooark/react/elements." } }
        }
      }
    }
  }
}
```

The linter does not see an import made by a dependency. That one shows in the production build: look in the generated `.js` files for a tag the app does not use, such as `ark-scheduler`. Leave the `.css` out of the search, because it has every tag.

**Raw `ark-*` tags: register before mounting.** A raw tag that takes a list, an object or a function needs its element registered before React mounts it. On a tag the browser does not know yet, React writes text: `options={states}` is lost and the select stays empty, with no error. The wrappers register in an effect, after the first screen is mounted, so there it happens even next to a wrapper:

```tsx
import { registerTooarkComponents } from "@tooark/web-components";

registerTooarkComponents(); // or registerTooarkElements(ArkSelect, …); for a raw <ark-chart>, registerTooarkChart()
createRoot(document.getElementById("root")!).render(<App />);
```

An attribute that takes JSON, such as `options`, `rows`, `columns` and `events`, works in any order as text, which is also what the JSX types take: `options={JSON.stringify(states)}`. Use it on a server-rendered page, where the registration waits for the hydration, and with React 18, which always writes text. What is only a property, such as `selected` of `ark-data-view`, `spec` of `ark-diagram` and `uploadFile` of `ark-wysiwyg-editor`, needs the registration first, or the wrapper.

**Server-side rendering (Next.js).** The wrappers work in Client and Server Components: each module starts with `"use client"`, so a page without handlers can import them directly, from `@tooark/react` or `@tooark/react/elements`. The server sends the `ark-*` tags with your content, and each element builds its inner parts in the browser after React has hydrated it. Two cases need something from you:

- **A part of the page that hydrates later** (the content of a `<Suspense>`, `lazy`, streaming) finds the elements already registered by the rest of the page. A wrapper without `children` (`ArkInput`, `ArkSelect`, `ArkDataView`…) hydrates normally there and keeps what the person has already typed. One with `children` usually makes React redraw that whole part on the client: the result is right, but the text typed there is lost and React reports a recoverable error. Put `<ArkDeferHydration>` around the app to avoid it:

  ```tsx
  // app/layout.tsx
  import { ArkDeferHydration } from "@tooark/react";

  export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
      <html lang="en">
        <body>
          <ArkDeferHydration>{children}</ArkDeferHydration>
        </body>
      </html>
    );
  }
  ```

  Inside it, the wrappers with `children` build their inner parts only after React has hydrated them, wherever they are on the page. Until then they show just your content (a card without its `heading`, a checkbox without its box), so it is off unless you add it.
- **Raw `ark-*` tags** (without a wrapper): in a Server Component the browser loads the module of each wrapper and not the main entry, so only the elements of the wrappers you use are registered. Register the raw tags yourself in a Client Component, inside an effect, with `registerTooarkElements` from `@tooark/web-components`.

---

## 📦 Components

One wrapper per element, named after it: `ark-button` → `ArkButton`, `ark-kv-editor` → `ArkKvEditor`, `ark-command-palette` → `ArkCommandPalette` + `ArkCommandItem`. Each exports its props type (`ArkButtonProps`, …).

- Props: the element's attributes in camelCase (`iconOnly`, `stepMinutes`, `localeJson`), `className`, plus the element's JS properties where they matter (`events`, `rows`, `options`, `sizes`, `colors`, and `valueField` on `ArkKvEditor`, which must be a stable function: `useCallback`). `ArkDataView` is generic over your record type (`<ArkDataView<User> rows={users} columns={columns} />` types the column `render` and `event.detail.row`) and draws a column's `render` as JSX, through portals into the cells: it returns what a component would (elements, your components, text, `null` for nothing) and runs again on every render, so `columns` needs no `useMemo` (a new `render` does not rebuild the table), and a component drawn in a cell stays mounted, with its state, while the table shows its record; `cardRender` does the same for a card body. `rowIntent` and `rowIntentLabel` (a record's highlight and its text for screen readers) go in as properties when the reference changes: keep them stable with `useCallback`.
- Events: `on<Event>` for the custom events, receiving the `CustomEvent` (`onChange` on `ArkSelect`/`ArkKvEditor`, `onClose` on `ArkDialog`/`ArkDrawer`, `onSelect` on `ArkMenu`/`ArkCommandPalette`, …); `onChange` on `ArkCalendar`/`ArkDatepicker`/`ArkClock`, `onSlideChange` on `ArkCarousel` and `onEventClick`/`onSlotClick`/`onViewChange`/`onRangeChange` on `ArkScheduler` receive the `detail` itself. Native events bubble from the inner control (`onInput` on `ArkInput`: read `event.target.value`).
- State: attributes like `open` are the source of truth (`ArkDialog open={bool}` + `onClose`), so controlled rendering works and the exit still animates. `onOpen`/`onClose` on `ArkDialog`, `ArkDrawer`, `ArkCommandPalette`, `ArkMenu` and `ArkPopover` fire only for the element's own event, and `onClose` on `ArkTabs` only for its own tabs: `ark-open` and `ark-close` bubble, and the ones of an overlay inside (an `ArkMenu` in a dialog) do not reach the outer handler. `onToggle` on `ArkAccordion` fires only for its own sections and on `ArkAccordionItem` only for itself (an accordion nested in a panel keeps its own). `onQuery` on `ArkCommandPalette` and `ArkCombobox` fires only for the element's own `ark-query` (both elements emit it). The same holds for `onResize` on `ArkSplitPane`, `onSlideChange` on `ArkCarousel`, `onCollapse` on `ArkNav`, `onChange` on `ArkStepper`, `onToggle` on `ArkNavGroup` and the handlers of `ArkTree` and `ArkDataView`: one of them inside another (a split pane in a panel of another one) does not call the outer handler. `onInput`/`onChange` on `ArkInput` are the native events of the field, and a control of your own in `slot="prefix"`/`slot="suffix"` sends its own through the same host: check `event.target` when you put one there.
- Names: the element's `for` attribute is the `htmlFor` prop, as on React's `<label>` (`ArkPopover`, `ArkMenu`, `ArkCopyButton` and `ArkTabPanel`). `onInvalid` on `ArkDatepicker` receives the `detail` itself, like its `onChange`.
- Links: `href` on `ArkButton`, `ArkCard`, `ArkNavItem` and `ArkBreadcrumbItem` reaches the `<a>` as it is. React 19 refuses `javascript:` on an `<a>`, and not here: check an address that comes from a person or from another system first ([a function for it](https://github.com/Tooark/web-components#links-that-come-from-your-users)).
- Ref: every wrapper forwards `ref` to its `ark-*` element (React 18 and 19), typed as the element class from `@tooark/web-components`, so its methods and properties are typed. Object and callback refs both work (including React 19 callback refs that return a cleanup), and the wrapper's own events and properties keep working.

```tsx
import { ArkButton, ArkDialog } from "@tooark/react";
import React, { useRef } from "react";

export function Shortcuts() {
  const dialog = useRef<React.ComponentRef<typeof ArkDialog>>(null); // the <ark-dialog> element
  return (
    <>
      <ArkButton onClick={() => dialog.current?.show()}>Keyboard shortcuts</ArkButton>
      <ArkDialog ref={dialog} label="Keyboard shortcuts">
        <p>Ctrl+K opens the command palette.</p>
      </ArkDialog>
    </>
  );
}
```

### Side packages (subpaths)

`@tooark/react/chart` (`ArkChart`), `@tooark/react/code` (`ArkCodeEditor`) and `@tooark/react/wysiwyg` (`ArkWysiwygEditor`, `ArkWysiwygViewer`) wrap the side packages without adding them to the main entry: install `@tooark/chart`, `@tooark/code` or `@tooark/wysiwyg` (optional peers) with their own peers. `option`, `value`, the code editor's lists and functions (`variables`, `completions`, `formatter`, `extensions`: keep them stable with `useMemo`) and the wysiwyg `content`/`uploadFile` go in as properties, only when the reference changes; a controlled editor keeps its cursor. Events: `onChartClick`; `onChange`, `onSubmit`, `onFormatError` on the code editor (`event.detail.value`); `onChange` (the Tiptap JSON in `event.detail`) and `onUploadError` on the wysiwyg editor. Importing a subpath also types the raw tag's JS properties in JSX (`<ark-chart option={…}>`, `<ark-code-editor value="…" extensions={…}>`); the wysiwyg `content` stays on the wrapper or the ref, since React types `content` as the `<meta>` text attribute.

`@tooark/react/chart-core` is the same `ArkChart` without the registration, for an app that registers `<ark-chart>` with the ECharts it assembles from `echarts/core` (`registerTooarkChart(echarts)` from `@tooark/chart/core`, @tooark/chart 1.12+, before the first render): nothing in it imports `@tooark/chart` as a value, so the whole `echarts` package stays out of the bundle. On both subpaths `table` (`"sr-only"` | `"visible"`) turns on the chart's data table, with its headers in `lang` and `localeJson` (@tooark/chart 1.12+).

`@tooark/react/diagram` (`ArkDiagram`) does the same for `@tooark/diagram` (optional peer, no dependency of its own): `spec` and `highlight` go in as properties, only when the reference changes, and `selected`, `selectedEdge`, `interactive`, `selectableEdges`, `edgeRouting`, `noFlow`, `theme` and `localeJson` as attributes; `onSelect` and `onHover` receive the `CustomEvent` (`event.detail.id` and `event.detail.kind`, `node` or `edge`), only from the diagram itself. Without `selected`/`selectedEdge` the element keeps the user's selection; with them, update your state in `onSelect` by the `kind`. The subpath also types the raw `<ark-diagram spec={…} highlight={…}>` in JSX.

Four attributes of `ark-diagram` for a narrow screen and for touch need `@tooark/diagram` 1.15+: `minScale`, `followHighlight`, `labelLines` and `clearable`. `inferDiagramZones(spec)`, from the same version, nests the zones by their coordinates; call it inside a `useMemo`: a new `spec` draws the diagram again.

### Testing

In Testing Library, find a field by its role and name: `getByRole("textbox", { name: "E-mail" })`, where the name is the `label` or the `aria-label` you gave it. That finds only the control. A query by attribute (`getByPlaceholderText`, or `getByLabelText` with an `aria-label`) finds the `ark-*` element too, because it keeps the attribute and copies it to the control inside, and fails as ambiguous. The field of `ArkCommandPalette` is a `combobox`, and its name is the `placeholder`. The other queries that work are in the [root README](https://github.com/Tooark/web-components#e2e-test-hooks), under "Attributes mirrored on the host".

Full attribute reference, theming guide and E2E hooks: [https://github.com/Tooark/web-components#readme](https://github.com/Tooark/web-components#readme) · live examples with interaction tests: [Storybook](https://tooark.com/web-components/).

---

## 📝 Usage examples

### A form with a confirmation dialog and a toast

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
      <ArkInput label="Name" value={name} required onInput={(e) => setName((e.target as HTMLInputElement).value)} />
      <ArkSelect label="Role" options={ROLES} value={role} onChange={(e) => setRole(e.detail.value)} />
      <ArkButton type="submit" intent="primary">
        Save
      </ArkButton>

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

`<ArkButton type="submit">` only submits the form: `formAction`, `formNoValidate`, `name` and `value` are not props of it, and `event.nativeEvent.submitter` is `null`. To know which button was pressed, write it down in that button's `onClick`, which runs before `onSubmit`. To skip the validation, put `noValidate` on the `<form>`.

### Routing `ark-navigate` through your router

`ark-navigate` bubbles from every `ark-*` link (`ArkNavItem`, `ArkButton`, `ArkCard` and `ArkBreadcrumbItem` with `href`), so one listener at the root routes all of them, raw tags included. It only fires for a plain click: a click with a modifier, `target="_blank"` or `download` (`ArkButton`, the only one that takes it) never emits it and stays with the browser, as with your router's own links, and a click your app already canceled does not emit it either. Links to another site are left to the browser too.

```tsx
import { useEffect } from "react";

// Routes the plain clicks of every ark-* link through the app's router.
export function useArkNavigate(go: (path: string) => void): void {
  useEffect(() => {
    const handler = (event: Event): void => {
      if (event.defaultPrevented) return; // already routed by a handler of the app's own
      const { href } = (event as CustomEvent<{ href: string | null }>).detail;
      if (!href) return; // a nav item without href: route by `event.detail.value` in the nav's own handler
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return; // another site: the browser follows the link
      event.preventDefault();
      go(url.pathname + url.search + url.hash);
    };
    document.addEventListener("ark-navigate", handler);
    return () => document.removeEventListener("ark-navigate", handler);
  }, [go]);
}
```

React Router (`react-router` 7; `react-router-dom` on 6), in the root layout, inside the router. The nav's `value` follows the route, so the current item follows it too.

```tsx
import { ArkNav, ArkNavItem } from "@tooark/react";
import { Outlet, useLocation, useNavigate } from "react-router";

export function Layout() {
  const navigate = useNavigate();
  useArkNavigate((path) => navigate(path));
  const { pathname } = useLocation();
  return (
    <>
      <ArkNav value={pathname}>
        <ArkNavItem href="/courses" label="Courses" />
        <ArkNavItem href="/settings" label="Settings" />
      </ArkNav>
      <Outlet />
    </>
  );
}
```

TanStack Router takes the path already built in `href`:

```tsx
import { useLocation, useNavigate } from "@tanstack/react-router";

const navigate = useNavigate();
useArkNavigate((path) => navigate({ href: path }));
const pathname = useLocation({ select: (location) => location.pathname });
```

With a base path (`basename`, `basepath`, `createWebHistory("/app/")`, `<base href>`), the `href` in the page includes it, and the router expects the path without it: strip it before routing.

### Moving the focus when the route changes

A single-page app changes the screen without loading a page: a screen reader says nothing, and the focus stays on the link or falls to the `<body>`. Give the title of each screen the focus and it is read, with no need of `announce()`. With React Router:

```tsx
import { type ReactNode, useEffect, useRef } from "react";
import { useLocation } from "react-router";

let loaded = false; // outside the component: it outlives each screen

export function PageTitle({ page, children }: { page?: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const current = page ?? pathname;
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef<string | null>(null);
  useEffect(() => {
    if (shown.current === current) return; // StrictMode runs the effect twice
    shown.current = current;
    if (loaded) setTimeout(() => title.current?.focus()); // after a dialog that closes in the same change
    loaded = true; // the first load moves nothing
  }, [current]);
  return (
    <h1 ref={title} tabIndex={-1}>
      {children}
    </h1>
  );
}
```

Each screen starts with `<PageTitle>Orders</PageTitle>`. Where the tabs are routes, pass the path without the tab, as in `<PageTitle page="/account">Account</PageTitle>`, or each arrow key takes the focus out of the strip. Close a dialog before the route changes or in the same step: one that closes later takes the focus back to its opener.

### A page header and a stat tile

Two of the [recipes](https://github.com/Tooark/web-components#recipes) of the root README, as components. The CSS of the classes is there.

```tsx
import { ArkBadge, ArkBreadcrumb, ArkBreadcrumbItem, ArkButton, ArkCard } from "@tooark/react";

export function Environments() {
  return (
    <>
      <header className="page-header">
        <ArkBreadcrumb>
          <ArkBreadcrumbItem href="/projects">Projects</ArkBreadcrumbItem>
          <ArkBreadcrumbItem>Environments</ArkBreadcrumbItem>
        </ArkBreadcrumb>
        <div className="page-header-row">
          <div className="page-header-title">
            <h1>Environments</h1>
            <p>Where the tests run.</p>
          </div>
          <div className="page-header-actions">
            <ArkButton variant="outline">Import</ArkButton>
            <ArkButton intent="primary">New environment</ArkButton>
          </div>
        </div>
      </header>
      <div className="stats">
        <ArkCard heading="Requests" headingLevel={2} padding="sm">
          <p className="stat-value">1,284</p>
          <ArkBadge intent="success" variant="soft" size="sm">
            12% more than last week
          </ArkBadge>
        </ArkCard>
      </div>
    </>
  );
}
```

### A screen that failed

The error boundary is your app's; `ArkEmpty` is what it shows. `ArkEmpty` shows up in silence, so call `announce()` too:

```tsx
import { ArkButton, ArkEmpty, announce } from "@tooark/react";
import { Component, type ReactNode } from "react";

export class ScreenBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    announce("This screen did not load", "assertive");
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <ArkEmpty heading="This screen did not load" description="Try again, or come back later.">
        <ArkButton slot="action" onClick={() => this.setState({ failed: false })}>
          Try again
        </ArkButton>
      </ArkEmpty>
    );
  }
}
```

### A raw element from a side package

```tsx
import { registerTooarkChart } from "@tooark/chart";
import { useEffect, useRef } from "react";

export function Sales({ option }: { option: object }) {
  const ref = useRef<HTMLElement & { option: object }>(null);
  useEffect(() => {
    registerTooarkChart();
    if (ref.current) ref.current.option = option; // JS property, not an attribute
  }, [option]);
  return <ark-chart ref={ref} height="320px" />; // typed by @tooark/react's IntrinsicElements
}
```

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                                          | Version                  | Description                                                      |
| -------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)                     | ^1.14.1                  | Types, i18n, toast/announce services, motion and overlay helpers |
| [`@tooark/web-components`](https://www.npmjs.com/package/@tooark/web-components) | ^1.14.1                  | The `ark-*` Custom Elements and their stylesheet                 |
| [`react`](https://www.npmjs.com/package/react)                                   | >=18 (peer)              | React 18 or 19                                                   |
| [`react-dom`](https://www.npmjs.com/package/react-dom)                           | >=18 (peer)              | React DOM renderer                                               |
| [`@tooark/chart`](https://www.npmjs.com/package/@tooark/chart)                   | >=1.0.0 (optional peer)  | ark-chart, for the `/chart` and `/chart-core` subpaths           |
| [`@tooark/code`](https://www.npmjs.com/package/@tooark/code)                     | >=1.6.0 (optional peer)  | ark-code-editor, for the `/code` subpath                         |
| [`@tooark/diagram`](https://www.npmjs.com/package/@tooark/diagram)               | >=1.12.0 (optional peer) | ark-diagram, for the `/diagram` subpath                          |
| [`@tooark/wysiwyg`](https://www.npmjs.com/package/@tooark/wysiwyg)               | >=1.0.0 (optional peer)  | ark-wysiwyg-*, for the `/wysiwyg` subpath                        |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/react` is released in lockstep with every other `@tooark/*` package.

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
