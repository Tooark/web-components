# @tooark/code

[![npm](https://img.shields.io/npm/v/@tooark/code?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/code)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

`<ark-code-editor>`: a CodeMirror 6 editor as a Custom Element — JSON, JavaScript and YAML with completions, formatting, indentation and line-ending options, themed by the Tooark tokens.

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

The `@tooark/code` package provides:

- `language` json / javascript / yaml / text, line numbers, folding, search (Ctrl+F), bracket matching, active line, placeholder, `readonly`, `wrap`, `min-height` and `max-height` (internal scrolling above it);
- Tab indents (Shift+Tab outdents; Esc or Ctrl+M, then Tab, leaves the editor, and a screen reader is told so), `indent-style` spaces or tabs, `indent-size`, `line-ending` `auto`/`lf`/`crlf` converted at the value boundary;
- completions: the language's own, `variableKeys` after `{{`, `completions` (words in any language) and `completionSource`; `autocomplete="false"` turns them off;
- optional, off until you pass them: `variables` paints each `{{key}}` with its variable's intent (free-form scope, hover tooltip with scope and value), `mark-unknown-variables` flags keys that are not defined, `single-line` turns the editor into a one-line field at control height (`size`), Enter emitting `ark-submit`, and `extensions` adds your own CodeMirror extensions after the library's (a grammar it does not ship, a blame gutter, decorations);
- `format()` and Shift+Alt+F: JSON built in with the configured indentation, changing only the whitespace, other languages through the `formatter` hook (Prettier stays in the app);
- chrome on the `--ark-color-*` tokens and syntax on the `--ark-syntax-*` tokens, both with fallbacks, `theme="auto"` following the page at runtime; `createCodeEditor` engine without the element;
- its own words (search, folding, completions, what a screen reader hears) in English, Portuguese and Spanish, through `lang`, `locale-json` or `setArkLocale()`;
- CodeMirror packages as peer dependencies, so the page keeps one copy of `@codemirror/state`;
- `@tooark/code/highlight`: the same syntax colors without the editor, for `ark-code-block` (`@tooark/web-components`) or any drawing of your own; it imports `@lezer/highlight` only, no CodeMirror.

---

## 🔧 Installation

```bash
pnpm add @tooark/code @codemirror/state @codemirror/view @codemirror/language @codemirror/commands @codemirror/search @codemirror/autocomplete @codemirror/lang-json @codemirror/lang-javascript @codemirror/lang-yaml @lezer/highlight
```

The CodeMirror packages are peer dependencies: your page keeps a single copy of each, and you choose the versions.

---

## ⚙️ Configuration

Register the element once; the editor styles itself through CodeMirror themes that read the `--ark-color-*` tokens for the chrome and the `--ark-syntax-*` tokens for the syntax colors (`keyword`, `string`, `number`, `property`, `comment`, `atom`, `punctuation`, `invalid`), with fallbacks, so it works without `@tooark/web-components`; override a `--ark-syntax-*` token on an ancestor to retheme the syntax:

```ts
import { registerTooarkCode } from "@tooark/code";

registerTooarkCode();
```

In React, Vue or Angular use the wrapper in the subpath of each package (`@tooark/react/code`, `@tooark/vue/code`, `@tooark/angular/code`), which registers the element for you. The tag also works directly (the framework READMEs show how). In plain JavaScript and in Angular the order does not matter: a property assigned before this call is applied when the element upgrades. In React and Vue, call it before the app mounts: on a tag that is not registered yet they write text, so the `value` arrives, but `variables`, `formatter` and the other lists and functions are lost. On a server-rendered page, where the registration waits for the hydration, use the wrapper (or, in Vue, `:variables.prop`, which works in any order).

---

## 📦 Components

### `ark-code-editor`

- Attributes: `language` (`json` | `javascript` | `yaml` | `text`), `readonly` (no editing; the text takes the focus, so the keyboard scrolls, selects, copies, searches and folds it), `placeholder`, `min-height` (default `8rem`), `max-height` (off by default, better in `rem`, so that it grows with the reader's font size; above it the content scrolls inside the editor with the gutters; `min-height` wins when larger, `single-line` ignores it), `line-numbers` and `fold` (on; `"false"` turns off), `wrap`, `indent-style` (`space` | `tab`), `indent-size` (1 to 16, default 2), `line-ending` (`auto` | `lf` | `crlf`), `tab-indent` and `autocomplete` (on; `"false"` turns off), `tab-hint` (shows, below the editor, how to leave it while Tab indents), `mark-unknown-variables`, `single-line`, `size` (`xs` … `xl`, default `md`: font and side padding, plus the height in `single-line`), `theme`, `lang` and `locale-json` (the [language](#language) of the editor's own words), `aria-label` (names the editable content, CodeMirror's `role="textbox"`), `testid`.
- Properties: `value`, `variableKeys`, `variables`, `completions`, `completionSource`, `formatter`, `extensions`, `canFormat`, `resolvedLineEnding`, `resolvedTheme`, `view` (the `EditorView`), and one per attribute except `aria-label` and `testid`; methods `format()`, `focus()` (scrolls the page to the editor, as a native field does; `focus({ preventScroll: true })` does not).
- Events: `change` (`detail: { value }`, user edits only), `ark-format-error` (`detail: { error }`), `ark-submit` (`detail: { value }`, Enter in `single-line`).
- Keys: Ctrl/Cmd+F search, Ctrl/Cmd+Z undo, Ctrl+Y redo (Cmd+Shift+Z on macOS), Ctrl+Space completions, Shift+Alt+F format, Tab/Shift+Tab indent (these three do nothing in `readonly`, where Tab just moves on), Esc then Tab leave (with text selected, the first Esc only clears the selection), Ctrl+M (Shift+Alt+M on macOS) frees Tab until you press it again (CodeMirror's tab-focus mode). Inside a panel that Esc closes, such as `ark-dialog`, the first Esc only frees the Tab key and the second closes the panel.
- Leaving with the keyboard: WCAG 2.1.2 asks that a person be told how to leave a field that keeps Tab. While Tab indents, a screen reader reads "Tab indents. To leave, press Esc or Ctrl+M, then Tab." as the description of the field, and `tab-hint` also shows it below the editor. It is one of the editor's own words, in the [language](#language) of the others; the `tabHint` key replaces it, and `{key}` in it is the shortcut. An `aria-describedby` of yours in `extensions` takes its place.
- Hooks: the CodeMirror root carries `data-ark="code-editor"` and the `testid` as `data-testid`; each painted variable `data-ark="code-editor-variable"` with `data-key`; its tooltip `data-ark="code-editor-variable-tooltip"`; the sentence that says how to leave the editor, `data-ark="code-editor-tab-hint"`.
- Layout: the editor shrinks as a flex or grid item. An element of yours around it needs `min-width: 0` in a flex row, or a `minmax(0, 1fr)` column in a grid; without it, a long line of code makes the page scroll sideways on a phone:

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

### Scoped variables

Nothing changes until the app passes `variables` or sets `mark-unknown-variables`; `variableKeys` alone still only completes.

- `variables`: `ArkCodeVariable[]`, one `{ key, scope?, intent?, value? }` per key. The library knows no scope: `scope` is any name the app uses, and when a key exists in several scopes the app resolves the precedence and sends only the winner (a repeated key keeps its first entry).
- Each `{{key}}` (inner spaces allowed; keys use letters, digits, `_`, `.`, `-` and `$`) becomes `<span class="cm-ark-variable cm-ark-variable-<intent>" data-key data-scope data-intent>` with the intent's soft background and text (`--ark-color-<intent>-soft`/`-soft-fg`, default `primary`), also inside JSON strings, and each variable stays a single span. The distinct hues are `info`, `success`, `warning`/`primary` and `danger` (which also marks unknown keys); `secondary` and `neutral` read close to the text color. For more scopes, or your own palette, override a scope's colors with CSS, e.g. `ark-code-editor .cm-ark-variable[data-scope="global"] { background: …; color: … }`.
- A variable with `scope` or `value` shows a hover tooltip with the scope (in its intent) and the value; the completion after `{{` shows the scope as detail and the value as info. All of that text is the app's: leave `value` out for secrets. The tooltip needs a mouse: on a touch screen, the value shows in the completion list.
- `mark-unknown-variables`: a `{{key}}` found in neither `variables` nor `variableKeys` gets `cm-ark-variable-unknown` and `data-unknown`, painted `danger` with a wavy underline (not color alone).

### Single-line field

`single-line` makes a field such as a URL bar: the height of the controls of the same `size` (it lines up with `ark-button` and `ark-input`), no gutters and no active line, Enter emits `ark-submit` instead of breaking the line (when the completion list is open, Enter accepts the completion), pasted line breaks are removed as in an `<input>`, Tab leaves the field and Ctrl/Cmd+F is left to the browser. Turning it on over a multi-line text joins the lines without a `change`. Variables and completions work the same.

### Language

The editor's own words are the search panel, the fold arrows, the completion list and what a screen reader hears. They come in English, Portuguese and Spanish: `lang` picks one (`en`, `pt` or `es`, also with a region, such as `pt-BR`), without it they follow `setArkLocale()`, and without that call they stay in English. `locale-json` replaces them key by key over any of these languages, and in JS `localeJson` also takes the object:

```html
<ark-code-editor lang="pt" locale-json='{"find":"Buscar","closeSearch":"Sair"}'></ark-code-editor>
```

- Search panel: `find`, `findNext`, `findPrevious`, `findAll`, `matchCase`, `regexp`, `wholeWord`, `replaceWith`, `replace`, `replaceAll` and `closeSearch`; in the panel that goes to a line, `goToLine` and `go`.
- What a screen reader hears from it: `currentMatch`, `onLine`, `replacedOnLine` (`{line}` is the line) and `replacedCount` (`{count}` is how many).
- Folding: `foldLine`, `unfoldLine`, `foldedLines`, `unfoldedLines`, `foldedTo`, `foldedCode` and `unfold`.
- The rest: `completions`, `selectionDeleted`, `controlCharacter` and `tabHint` (`{key}` is the shortcut).

The type `ArkCodeLabels` says where each one shows. A search panel that is already open keeps its words until it is opened again. If an extension of yours sets `EditorState.phrases`, which is how CodeMirror is translated, its words win over these.

### App extensions

Nothing changes until the app assigns `extensions`, a JS property taking CodeMirror extensions (`ArkCodeExtension`, CodeMirror's `Extension`: one or a list).

- They come after the library's own: at the same precedence, the library's keymaps, gutters and language go first. Wrap one in `Prec.high` (from `@codemirror/state`) to put it before them, such as a blame gutter to the left of the line numbers.
- A grammar the library does not ship (`@codemirror/language-data` picks one by file name and loads only that one) needs `language="text"`, the default: with `json`, `javascript` or `yaml` the library's grammar wins. It is highlighted with the library's syntax colors. The editor still sees `text`, so `canFormat` is false unless a `formatter` is set, and the formatter receives `"text"`.
- Assigning a new value reconfigures the same editor (text, history and selection stay); assigning the same reference does nothing, so keep it stable (module scope, or `useMemo` in React). `null` or `[]` removes them, and they stay when the element moves in the DOM.
- Build them from the same `@codemirror/*` copies the editor uses (they are peer dependencies): a second `@codemirror/state` throws "Unrecognized extension value", and a grammar from a second `@codemirror/language` is not highlighted.
- In `single-line` the app's extensions stay on: leave gutters out of a one-line field.

Selecting a line by its number, without importing anything (a click with Shift is left out):

```js
const editor = document.querySelector("ark-code-editor");
editor.addEventListener("mousedown", (event) => {
  if (!event.target.closest(".cm-lineNumbers")) return;
  event.preventDefault();
  const { view } = editor; // read it at each use: moving the editor in the DOM creates another one
  const line = view.state.doc.lineAt(view.lineBlockAtHeight(event.clientY - view.documentTop).from);
  view.dispatch({ selection: { anchor: line.from, head: line.to } });
  view.focus();
});
```

With Shift to extend the selection, and reading the lines, through `extensions`. `onLines(first, last)` is a function of your app, for instance to write `#L3-L5` in the address:

```js
import { EditorView, lineNumbers } from "@codemirror/view";

const lineClick = lineNumbers({
  domEventHandlers: {
    mousedown(view, block, event) {
      const { doc, selection } = view.state;
      const line = doc.lineAt(block.from);
      const start = event.shiftKey ? doc.lineAt(selection.main.anchor) : line;
      const down = line.from >= start.from;
      view.dispatch({ selection: { anchor: down ? start.from : start.to, head: down ? line.to : line.from } });
      view.focus();
      return true;
    }
  }
});
const readLines = EditorView.updateListener.of((update) => {
  if (!update.selectionSet) return;
  const { from, to } = update.state.selection.main;
  const first = update.state.doc.lineAt(from).number;
  // A whole line ends at the start of the next one.
  const last = update.state.doc.lineAt(to > from ? to - 1 : to).number;
  onLines(first, last);
});

document.querySelector("ark-code-editor").extensions = [lineClick, readLines];
```

In React, keep the list in the module, outside the component, and pass it in the prop: `<ArkCodeEditor extensions={EXTENSIONS} />`.

They do not cover dragging over the numbers, lines that stay highlighted without a selection (that takes CodeMirror decorations), nor an editor with `line-numbers="false"`, where `lineClick` brings the numbers back. A selection that ends on an empty line is read as ending on the line before it. `.cm-lineNumbers` is a class of CodeMirror, not of the library.

### Touch screens

Typing, moving the cursor, folding and picking a completion work by touch. A phone has no Ctrl and no Tab, so search, undo and indentation need buttons of yours that call CodeMirror's commands, from packages the editor already asks for (the keys of `commands` are the `id`s of the buttons):

```js
import { indentLess, indentMore, redo, undo } from "@codemirror/commands";
import { openSearchPanel } from "@codemirror/search";

const editor = document.querySelector("ark-code-editor");
const commands = { search: openSearchPanel, undo, redo, indent: indentMore, outdent: indentLess };
for (const [id, command] of Object.entries(commands)) {
  const button = document.getElementById(id);
  // Keeps the focus in the editor, and with it the phone's keyboard.
  button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", () => command(editor.view));
}
```

Read `editor.view` at each use, as above: moving the element in the DOM creates another one.

### Engine

- `createCodeEditor(parent, options)` → `{ view, getValue, setValue, setLanguage, setTheme, setReadonly, setPlaceholder, setLabel, setLineNumbers, setFold, setWrap, setMinHeight, setMaxHeight, setIndent, setLineEnding, resolvedLineEnding, setTabIndent, setTabHint, setAutocomplete, setVariableKeys, setVariables, setMarkUnknownVariables, setSingleLine, setSize, setCompletions, setCompletionSource, setFormatter, setExtensions, setLocale, format, canFormat, resolvedTheme, focus, destroy }`; the options mirror the attributes and properties, plus `onChange`, `onFormatError` and `onSubmit`. `indentSize` goes from 1 to 16 for Tab and `format()` alike, and an invalid value counts as 2. `format()` still works in `readonly`, for the app that wants to show a formatted text.
- `resolveCodeTheme(theme, element)`.
- Types: `ArkCodeEditorInstance`, `ArkCodeEditorOptions`, `ArkCodeVariable`, `ArkCodeLanguage`, `ArkCodeTheme`, `ArkCodeIndentStyle`, `ArkCodeLineEnding`, `ArkCodeCompletion`, `ArkCodeCompletionSource`, `ArkCodeFormatter`, `ArkCodeExtension`, `ArkCodeLabels`.

### Highlighting without the editor

`@tooark/code/highlight` (@tooark/code 1.12+) turns the lezer parsers you install into ranges `{ from, to, type }`, whose `type` is one of the `--ark-syntax-*` roles (`keyword`, `string`, `number`, `property`, `comment`, `atom`, `punctuation`, `invalid`), with the same tag-to-role table the editor paints with. It never returns markup.

- `createCodeHighlighter(languages)` → `(code, language) => ranges | null`: `language` (case-insensitive) picks the parser in `languages`; a language without one, or none, gives `null` (no highlighting). It is the `highlight` property of `ark-code-block`.
- `highlightCode(code, parser)` → the ranges of one parser, in order and without overlaps.
- The parsers come from the grammar packages you install (`@lezer/json`, `@lezer/javascript` with `configure({ dialect: "ts" })` or `"jsx"`, `@lezer/yaml`, `@lezer/css`, `@lezer/html`…); keep one `@lezer/highlight` in the app (`pnpm dedupe`), or their tags will not match. Installing `@tooark/code` still installs its CodeMirror peers (npm installs required peers); this entry does not import them, so they stay out of the bundle (an app with `ark-code-block` and `@lezer/json` came to 95 kB minified).
- For a few lines of a language without a parser, `highlight` can be a function of yours with one regular expression: [Color a small language](https://github.com/Tooark/web-components#recipes), in the recipes of the root README.
- Types: `ArkLezerParser`, `ArkCodeHighlighter`, `ArkCodeHighlightRange`, `ArkSyntaxType` (the last three from `@tooark/tokens`).

```ts
import { createCodeHighlighter } from "@tooark/code/highlight";
import { parser as javascript } from "@lezer/javascript";
import { parser as json } from "@lezer/json";

const highlight = createCodeHighlighter({ json, javascript, typescript: javascript.configure({ dialect: "ts" }) });

const block = document.querySelector("ark-code-block")!;
block.highlight = highlight; // the block's `language` picks the parser
```

---

## 📝 Usage examples

### A JSON body editor with variable completions

```ts
const editor = document.querySelector("ark-code-editor")!;
editor.setAttribute("language", "json");
editor.setAttribute("indent-size", "4");
editor.variableKeys = ["baseUrl", "token", "user.id"]; // offered after {{
editor.value = JSON.stringify(body, null, 4);
editor.addEventListener("change", (event) => save((event as CustomEvent<{ value: string }>).detail.value));

formatButton.hidden = !editor.canFormat;
formatButton.addEventListener("click", () => editor.format()); // also Shift+Alt+F
```

### A URL field with scoped variables

```html
<ark-code-editor
  id="url"
  aria-label="Request URL"
  single-line
  mark-unknown-variables
  placeholder="{{baseUrl}}/path"
></ark-code-editor>
```

```ts
const url = document.querySelector("ark-code-editor")!;
// Precedence between scopes is resolved by the app: one entry per key.
url.variables = [
  { key: "baseUrl", scope: "global", intent: "info", value: "https://api.example.com" },
  { key: "token", scope: "environment", intent: "success" }, // no value: kept out of the tooltip
  { key: "userId", scope: "local", intent: "primary", value: "42" }
];
url.value = "{{baseUrl}}/users/{{userId}}";
url.addEventListener("ark-submit", (event) => send((event as CustomEvent<{ value: string }>).detail.value));
```

```css
/* your own color for one scope, instead of an intent */
ark-code-editor .cm-ark-variable[data-scope="environment"] {
  background: #ecfeff;
  color: #0e7490;
}
```

### YAML with schema keys and an app formatter

```ts
import { dump, load } from "js-yaml"; // your dependency, not the library's

const editor = document.querySelector("ark-code-editor")!;
editor.setAttribute("language", "yaml");
editor.setAttribute("line-ending", "lf");
editor.completions = [
  { label: "apiVersion", type: "keyword" },
  { label: "kind", type: "keyword" },
  { label: "metadata" }
];
editor.formatter = (value) => dump(load(value), { indent: editor.indentSize });
editor.addEventListener("ark-format-error", (event) => toast.error(String((event as CustomEvent).detail.error)));
```

### A code viewer with any language and a blame gutter

```ts
import { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data"; // your dependency, not the library's
import { Prec } from "@codemirror/state";
import { GutterMarker, gutter } from "@codemirror/view";

class Author extends GutterMarker {
  constructor(readonly text: string) {
    super();
  }
  toDOM() {
    return document.createTextNode(this.text);
  }
}

const viewer = document.querySelector("ark-code-editor")!; // readonly, language left at "text"
const grammar = await LanguageDescription.matchFilename(languages, file.path)?.load(); // loads only this one
const blame = gutter({
  class: "blame",
  lineMarker: (view, line) => {
    const author = file.blame.get(view.state.doc.lineAt(line.from).number);
    return author ? new Author(author) : null;
  }
});
viewer.extensions = [grammar ?? [], Prec.high(blame)]; // Prec.high: left of the line numbers
viewer.value = file.content;
```

---

## 📋 Dependencies

Installed automatically unless marked as peer; peer dependencies are yours to install (the ranges are what the package declares).

| Package                                                                                    | Version       | Description                                               |
| ------------------------------------------------------------------------------------------ | ------------- | --------------------------------------------------------- |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens)                           | ^1.14.1       | Design tokens (colors, sizes, motion) and primitive types |
| [`tslib`](https://www.npmjs.com/package/tslib)                                             | ^2.9.1        | TypeScript runtime helpers                                |
| [`@codemirror/autocomplete`](https://www.npmjs.com/package/@codemirror/autocomplete)       | >=6 (peer)    | Completions and bracket closing                           |
| [`@codemirror/commands`](https://www.npmjs.com/package/@codemirror/commands)               | >=6.6 (peer)  | Keymaps, history, indentation commands                    |
| [`@codemirror/lang-javascript`](https://www.npmjs.com/package/@codemirror/lang-javascript) | >=6 (peer)    | JavaScript language and completions                       |
| [`@codemirror/lang-json`](https://www.npmjs.com/package/@codemirror/lang-json)             | >=6 (peer)    | JSON language                                             |
| [`@codemirror/lang-yaml`](https://www.npmjs.com/package/@codemirror/lang-yaml)             | >=6 (peer)    | YAML language                                             |
| [`@codemirror/language`](https://www.npmjs.com/package/@codemirror/language)               | >=6 (peer)    | Language support, folding, indentation                    |
| [`@codemirror/search`](https://www.npmjs.com/package/@codemirror/search)                   | >=6 (peer)    | Search panel and selection matches                        |
| [`@codemirror/state`](https://www.npmjs.com/package/@codemirror/state)                     | >=6 (peer)    | Editor state (one copy per page)                          |
| [`@codemirror/view`](https://www.npmjs.com/package/@codemirror/view)                       | >=6.27 (peer) | Editor view and DOM                                       |
| [`@lezer/highlight`](https://www.npmjs.com/package/@lezer/highlight)                       | >=1 (peer)    | Syntax highlight tags                                     |

---

## 🪪 Contributing

Contributions are welcome! Open issues and pull requests in the [Tooark/web-components](https://github.com/Tooark/web-components/issues) repository; [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) covers the workflow, the commit convention and the checklist. `@tooark/code` is released in lockstep with every other `@tooark/*` package.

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
