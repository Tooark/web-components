# @tooark/wysiwyg

[![npm](https://img.shields.io/npm/v/@tooark/wysiwyg?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/wysiwyg)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

`<ark-wysiwyg-editor>` and `<ark-wysiwyg-viewer>`: a Tiptap rich-text editor and its read-only viewer as Custom Elements, with sanitized JSON content, opt-in toolbar groups and external media through an upload hook.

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

The `@tooark/wysiwyg` package provides:

- content as Tiptap JSON (never raw HTML), sanitized on the way in by `sanitizeWysiwygContent`: unknown nodes and marks dropped, `href`/`src`/`poster` restricted to http(s), mailto, tel or a relative path starting with `/`, `#`, `?`, `./` or `../` (`uploads/x.png` is refused), colors validated (hex, a CSS color name or `rgb()`/`hsl()`), a link reduced to its address and title, blocks nested more than 50 levels deep dropped; whatever is pasted follows the same rules;
- toolbar built from opt-in groups (`style`, `marks`, `color`, `align`, `lists`, `link`, `media`, `blocks`, `clear`, `history`; `all`, `none`), `role="toolbar"` with one tab stop, labels in `en`/`pt`/`es`;
- links with a URL popover (unsafe schemes refused), text color and highlight palettes, alignment, list indentation, clear formatting;
- images and videos only through the `uploadFile(file, kind)` hook — your storage, the JSON keeps the URL, never base64; without the hook the `media` group does not render and no image or video enters by pasting, dropping or typing `![alt](url)`; with it, they only enter with an allowed `src`; the JSON in `content` is yours, and the `image` and `video` nodes it brings show from any site, with or without the hook; pasted/dropped files that are not images or videos are refused with `unsupported-type`;
- the same schema in the viewer; links always render with `target="_blank"` and `rel="noopener noreferrer nofollow"`, whatever the document says;
- `createWysiwygEditor`/`createWysiwygViewer` engine for use without the elements; theme follows the page (`theme="auto"`).

---

## 🔧 Installation

```bash
pnpm add @tooark/wysiwyg   # Tiptap is installed as a dependency
```

---

## ⚙️ Configuration

Register the elements once; the package injects its own CSS (no Tailwind needed) and follows the page's `color-scheme`:

```ts
import { registerTooarkWysiwyg } from "@tooark/wysiwyg";

registerTooarkWysiwyg();
```

In React, Vue or Angular use the wrappers in the subpath of each package (`@tooark/react/wysiwyg`, `@tooark/vue/wysiwyg`, `@tooark/angular/wysiwyg`), which register the elements for you. The tag also works directly (the framework READMEs show how). In plain JavaScript and in Angular the order does not matter: a `content` or `uploadFile` assigned before this call is applied when the element upgrades. In React and Vue, call it before the app mounts: on a tag that is not registered yet they write the `content` as text, and the editor and the viewer stay empty. On a server-rendered page, where the registration waits for the hydration, use the wrapper (or, in Vue, `:content.prop`, which works in any order).

Pick the toolbar groups per instance with `toolbar` and, to enable images and videos, assign the `uploadFile` property (a function that stores the file and resolves `{ src, alt?, title?, poster? }`; it may be a new one on every render).

---

## 📦 Components

### `ark-wysiwyg-editor`

- Attributes: `toolbar` (groups and/or items, comma-separated; `all`; `none`; default `style,marks,lists,link,blocks,clear,history`), `theme` (`auto` | `light` | `dark`), `placeholder`, `editable="false"` (a read-only field: Tab reaches the text, a screen reader says that it cannot be changed, and Ctrl/Cmd+A selects only the document), `lang` (`en` | `pt` | `es`, also with a region such as `pt-BR`, or `custom`, which starts from English; without it, the default of `setArkLocale()` from `@tooark/core` or `@tooark/tokens`, followed at runtime), `locale-json` (a JSON of labels, replaced key by key over any of these languages), `colors`/`highlights` (JSON arrays of CSS colors: hex, a color name or `rgb()`/`hsl()`; others, such as `oklch()` or `var()`, are dropped; a text color goes into the document as it is and does not follow the theme of whoever reads it, and no single color keeps 4.5:1 against both the light and the dark background: in an app with both themes, prefer the `highlight` item alone, whose text stays dark in either), `max-file-size` (bytes, default 10 MiB), `aria-label` (names the editable content, Tiptap's `role="textbox"`), `testid`.
- Toolbar items, to mix with the groups in `toolbar` (unknown names are ignored; `image`/`video` only with `uploadFile`): `heading` (block style select), `heading-1` to `heading-4`, `bold`, `italic`, `underline`, `strike`, `code`, `text-color`, `highlight`, `align-left`, `align-center`, `align-right`, `align-justify`, `bullet-list`, `ordered-list`, `outdent`, `indent`, `link`, `image`, `video`, `blockquote`, `horizontal-rule`, `clear-format`, `undo`, `redo`.
- Properties: `content` (Tiptap JSON, sanitized; setting it does not emit `ark-wysiwyg-change` and stays out of the undo history), `uploadFile`, `colors`, `highlights` (an array, or the attribute's JSON string, which is what a framework assigns), `resolvedTheme`, `editor` (the Tiptap instance); methods `insertFile(file)` and `focus()` (goes to the text, with the cursor where it was; `autofocus` in an `ark-dialog` or `ark-drawer` gets there too).
- Events: `ark-wysiwyg-change` (`detail` = JSON), `ark-wysiwyg-upload-error` (`detail: { reason, file, error? }`, reasons `no-uploader`, `unsupported-type`, `too-large`, `invalid-src`, `failed`, which also covers an editor removed from the page during the upload).
- Hooks: the root carries `data-ark="wysiwyg-editor"`, the toolbar `wysiwyg-editor-toolbar` and the editable content `wysiwyg-editor-content`; with `testid`, `data-testid` is the testid and `<testid>-toolbar`/`<testid>-content`.
- Layout: the host is `display: block` (the package's own stylesheet sets it, for the viewer too), so a `width` on it sizes the editor. Both hosts shrink as a flex or grid item. An element of yours around them needs `min-width: 0` in a flex row, or a `minmax(0, 1fr)` column in a grid; without it, a long URL in the text makes the page scroll sideways on a phone:

  ```css
  .comment {
    display: flex;
    gap: 12px;
  }
  .comment > .body {
    flex: 1;
    min-width: 0;
  }
  ```

- Keyboard: in a list, Tab indents the item and Shift+Tab takes it out, and Tab at the start of the paragraph right after a list pulls it in. With nothing left to change, both move the focus, as in the rest of the text. WCAG 2.1.2 asks that a person be told how to leave a field that keeps Tab: if your text has lists, say it near the editor.

### `ark-wysiwyg-viewer`

- Attributes: `theme`, `testid`. Properties: `content`, `resolvedTheme`.
- Hooks: the root carries `data-ark="wysiwyg-viewer"` and the content `wysiwyg-viewer-content`, with the `testid` as in the editor.
- Accessibility: a screen reader gets the headings, lists and links of a page, not an edit field, and browser translation reaches the text.
- What it is for: running text written in `ark-wysiwyg-editor`. Markdown turned into HTML and then into Tiptap JSON loses content here, with no warning: a table becomes one paragraph with its cells glued together, a task list loses its boxes, headings 5 and 6 become paragraphs, a code block has no colors, a link such as `lesson-3.md` (without `./`) keeps only its text, and an image with such a path is dropped. Tables and tasks in the JSON of another editor are dropped whole. Every link opens in a new tab, and `generateJSON` of Tiptap needs a DOM in Node. To show Markdown, use the parser your app already has.

### Engine and helpers

- `createWysiwygEditor(element, options)`, `createWysiwygViewer(element, options)` → `{ editor, getJSON, setContent, isActive, setEditable, setOptions, setTheme, resolvedTheme, insertFile, uploading, setLink, unsetLink, destroy }`; `setOptions` changes `label`, `placeholder`, `uploadFile` and `maxFileSize` with the editor in place.
- `createWysiwygExtensions({ editable, placeholder?, media? })` (`media: false`, or a function that returns it, keeps typed and pasted images and videos out), `Video` (the video node), `sanitizeWysiwygContent(json, schema)`, `isSafeUrl`, `isSafeColor`, `resolveWysiwygLabels`, `resolveWysiwygTheme(theme, element)`, `ARK_WYSIWYG_TOOLBAR_GROUPS`, `ARK_WYSIWYG_DEFAULT_TOOLBAR`, `EMPTY_DOC`, `DEFAULT_MAX_FILE_SIZE`, `HEADING_LEVELS`.
- Styles: `ensureWysiwygStyles()` injects `wysiwygCss` into `<head>` once (a `<style>` whose id is `WYSIWYG_STYLE_ID`); the elements call it on connect, the engine does not. It includes the base rules of ProseMirror; without it on the page, an editor of the engine gets them from the `<style>` of Tiptap.
- Content-Security-Policy: where the policy refuses the `<style>`, the package applies the same CSS as a constructed stylesheet, and the browser still reports the refusal. To avoid the report, put `wysiwygCss` in the page yourself, in a file of yours or in a `<style nonce="…">`, with `id="ark-wysiwyg-styles"`, before the first editor.
- Types: `ArkWysiwygInstance`, `ArkWysiwygContent`, `ArkWysiwygEditorOptions`, `ArkWysiwygViewerOptions`, `ArkWysiwygTheme`, `ArkWysiwygLang`, `ArkWysiwygLabels`, `ArkWysiwygToolbarGroup`, `ArkWysiwygToolbarItem`, `ArkWysiwygUploader`, `ArkWysiwygUploadKind`, `ArkWysiwygUploadResult`, `ArkWysiwygUploadError`, `ArkWysiwygUploadErrorReason`, `JSONContent` (re-exported).

---

## 📝 Usage examples

### Editor with media upload and a viewer

```ts
const editor = document.querySelector("ark-wysiwyg-editor")!;
editor.setAttribute("toolbar", "style,marks,color,lists,link,media,history");
editor.uploadFile = async (file, kind) => {
  const url = await api.upload(file); // your storage; kind is "image" | "video"
  return { src: url, alt: file.name };
};
editor.content = savedJson; // sanitized on the way in
editor.addEventListener("ark-wysiwyg-change", (event) => save((event as CustomEvent).detail));
editor.addEventListener("ark-wysiwyg-upload-error", (event) => {
  toast.error(`Upload refused: ${(event as CustomEvent).detail.reason}`);
});

document.querySelector("ark-wysiwyg-viewer")!.content = savedJson;
```

Every `image/*` file reaches `uploadFile`, SVG included, and an SVG opened directly runs its scripts on the domain that serves it. On the server, accept only a list of formats, checked by the content of the file, or serve the uploads from another domain.

### Sanitizing content outside the editor too

```ts
import { createWysiwygViewer, sanitizeWysiwygContent } from "@tooark/wysiwyg";

// The viewer already sanitizes on setContent; the helper is exported for your own validation layer.
const viewer = createWysiwygViewer(document.createElement("div"));
const safe = sanitizeWysiwygContent(untrustedJson, viewer.editor.schema); // javascript:, data:, unknown nodes dropped
viewer.destroy();
```

A node or mark of an extension of your own, which the schema you pass declares, keeps its attributes as they came: check those yourself.

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                                                        | Version | Description                                                              |
| ---------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------ |
| [`@tiptap/core`](https://www.npmjs.com/package/@tiptap/core)                                   | ^3.35.3 | Tiptap editor core (ProseMirror)                                         |
| [`@tiptap/extension-highlight`](https://www.npmjs.com/package/@tiptap/extension-highlight)     | ^3.35.3 | Multicolor highlight mark (`<mark>`)                                     |
| [`@tiptap/extension-image`](https://www.npmjs.com/package/@tiptap/extension-image)             | ^3.35.3 | Image node (base64 disabled)                                             |
| [`@tiptap/extension-placeholder`](https://www.npmjs.com/package/@tiptap/extension-placeholder) | ^3.35.3 | Placeholder for the empty document                                       |
| [`@tiptap/extension-text-align`](https://www.npmjs.com/package/@tiptap/extension-text-align)   | ^3.35.3 | Text alignment on paragraphs and headings                                |
| [`@tiptap/extension-text-style`](https://www.npmjs.com/package/@tiptap/extension-text-style)   | ^3.35.3 | Text style mark with color                                               |
| [`@tiptap/pm`](https://www.npmjs.com/package/@tiptap/pm)                                       | ^3.35.3 | ProseMirror packages used by Tiptap                                      |
| [`@tiptap/starter-kit`](https://www.npmjs.com/package/@tiptap/starter-kit)                     | ^3.35.3 | Base nodes and marks (paragraph, heading, lists, bold, link, underline…) |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens)                               | ^1.14.1 | Design tokens (colors, sizes, motion) and primitive types                |
| [`tslib`](https://www.npmjs.com/package/tslib)                                                 | ^2.9.1  | TypeScript runtime helpers                                               |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/wysiwyg` is released in lockstep with every other `@tooark/*` package.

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
