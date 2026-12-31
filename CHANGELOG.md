# Changelog

All notable changes to the `@tooark/*` packages are documented here. Every package shares one version and is
published together; the release workflow uses the section matching the root `package.json` version as the GitHub
Release notes.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.14.1] - 2026-12-31

### Changed

- `@tooark/motion` depends on `motion` ^15.0.3 (was ^14.14.0). The re-exported functions keep the same types and the
  helpers look the same. Motion 15 creates the animation right after the call returns, so code that reads
  `getAnimations()` on the target waits for the next frame. An app that also installs `motion` 14 carries both versions
  until it moves to 15.
- `@tooark/wysiwyg` depends on `@tiptap/*` ^3.35.3 (was ^3.35.0).

### Fixed

Three of these fixes can be noticed in an app that already uses `ark-diagram` or `ark-wysiwyg-editor`. What was there
before was a mistake, and the code of your app does not have to change:

- `ark-diagram`: a failed connection (`highlight.failedEdges`) has shorter dashes than a `dashed` one. It was a mistake
  that the two had the same line: beside a lit one, only the color told the failure apart, which the README says never
  happens.
- `ark-diagram`: the `warning` category takes the amber of the focus ring, much darker in the light theme and a little
  in the dark one, on nodes, zones and connections. It was a mistake: in the light theme the color had 1.9:1 against
  the background, and WCAG 1.4.11 asks for 3:1. To keep the old one, set
  `--ark-diagram-category-warning: var(--ark-color-warning)`. Without the Tooark tokens on the page nothing changes.
- `ark-wysiwyg-editor`: the text color, highlight and link buttons no longer have `aria-haspopup`. It was a mistake: it
  announced a menu and a dialog, with keys that do not exist there, and what opens is a plain box. The browser already
  says whether the box is open, and nothing changes on screen. If a test of your app finds these buttons by
  `aria-haspopup`, look for their name instead.

The others:

- `ark-dialog`, `ark-drawer`, `ark-command-palette`, and `trapFocus` and `openPopover` (`@tooark/core`): when the app
  hides the part of the page an open panel is in (a tab that only hides its content, React's `<Suspense>`), the page
  is no longer held by a panel nobody sees. It scrolls, Tab moves and the first click arrives. The panel stays open
  and takes the focus again when it shows.
- With one of them open, a file dropped on a field behind it is refused, and a double click does not reach the page.
- `trapFocus` (`@tooark/core`), and with it `ark-dialog`, `ark-drawer` and `ark-command-palette`: in Firefox, Tab out of
  an `iframe` at the end of the panel goes on to the close button. After a click inside the `iframe` the focus went back
  to the field before it, and in Firefox 162 it entered the `iframe` once more.
- `positionAnchored` (`@tooark/core`), and with it `ark-tooltip`, `ark-menu` and `ark-popover`: in WebKit, a panel whose
  button moves with an animation (the entrance of a drawer) could stop short of the button when the page was busy at the
  end of it. The panel is placed once more in the next frame.
- `ark-toaster`: a toast no longer leaves while the pointer or the focus is on it, nor while the tab is hidden. The
  timers of all the toasts in view stop together and then go on from where they were. Changing an attribute of the
  element while a toast is on its way out no longer brings the whole card back.
- `ark-nav` and `ark-tabs`: a strip that scrolls opens with the current item in view, and scrolls to it when it
  changes. It used to stay at the start, with nothing marked. Only the strip scrolls, never the page. When `label` is
  removed, the `aria-label` your app had set comes back.
- `ark-kv-editor`: leaving the bulk mode empties its hidden `textarea`, which kept the secret values in clear text
  within reach of a session recorder. The text is written again from the rows on the way back.
- `ark-wysiwyg-editor`: a screen reader hears a field of several lines (`aria-multiline`), and `aria-busy` is `"true"`
  during an upload. The text used to be announced as a field of one line, and an empty `aria-busy` counts as `false`.
- `ark-wysiwyg-editor`: pasted HTML crafted to carry text inside a divider, a line break or a media block no longer
  leaves the document outside the schema of the editor; the text goes in next to them.
- Forced colors (the contrast themes of Windows): what is chosen, pressed or current takes the selection colors of the
  system, and the lines, bars and dots that were only a background show again. It was not possible to tell the chosen
  day, the pressed toggle, the current tab, page or step from the others. What exists to show a color keeps it:
  `ark-status-dot`, `ark-color-swatches`, the marker of `ark-timeline-item`. Also in `ark-diagram`, in the toolbar of
  `ark-wysiwyg-editor`, in the completion list of `ark-code-editor` and in the series of `ark-chart` with
  `palette="tokens"`, which all came out black.
- `arkReveal` (`@tooark/motion`) with `once: false`: a block that stopped near the point where it enters blinked
  without end, because its own entrance moved it across that point, and a block that left the view before its entrance
  was over stayed shown and did not enter again on the way back.
- `ark-split-pane`: an app that hides a panel while its handle is being dragged left the component stuck in the drag,
  and no click reached the panels until the next one. The drag ends when its handle leaves the page.
- `ark-dialog`, `ark-drawer`, `ark-command-palette`: calling `show()` in the `ark-close` listener, as an app does to
  keep a form with unsaved changes, left the panel open and transparent, still holding the focus and the clicks of the
  page. The panel opens again.
- `ark-code-block`: selecting the code and copying it dropped the blank lines. The pasted text is now the code as it is
  in `code`. The copy button already did this.

### Documentation

- READMEs: limits that were found only in use, each one with a way around it: free slots of `ark-scheduler` by
  keyboard, `ark-carousel` without a pause button, `ark-tooltip` on a touch screen, labels of `ark-stepper` with
  `variant="dots"`, `ark-toggle-group` left with no choice, and `cloneNode` of an element that is already built.
- READMEs of the chart, diagram and code packages: series told apart without color, a way to clear the selection on a
  touch screen, and the words that CodeMirror shows in English, ready to translate.
- READMEs: a component with `href` hands the address to its `<a>` as it is, `javascript:` included. React 19 and Angular
  refuse such an address on an `<a>` of the app, and not on these components. There is a function to check an address
  that comes from a person or from another system.
- READMEs of the Vue and Angular packages: how to turn a boolean attribute off on a raw `ark-*` tag, with
  `:disabled="locked || null"` and `[attr.disabled]="locked ? '' : null"`.

## [1.14.0] - 2026-12-29

### Added

- `ArkDeferHydration` (`@tooark/react`, `@tooark/vue`): inside it, wrappers with content wait for the framework, so a
  part of the page that hydrates late (`<Suspense>`, streaming, an async component) keeps the server HTML, the text
  already typed and the focus. Nothing changes until the app adds it.
- `defer-hydration`, on any element of `@tooark/web-components`: the element builds itself only when the attribute is
  removed.
- `positionAnchored` (`@tooark/core`): `onAnchorHidden`, called when the anchor leaves the window or the scroll area
  it is in.
- `ark-datepicker`: `ark-invalid`, with `detail: { text, reason, message }`, fires when typed text does not become a
  value, and `keep-invalid` keeps that text in the field, in the error state and with the reason, until it is fixed.
  In the wrappers: `onInvalid` (React), `@ark-invalid` (Vue), `(arkInvalid)` (Angular).
- `@tooark/core`: `markPopoversBelow` and `hasPopoverAbove`, to tell which layer an Esc is for, and `setFocusReturn`
  and `returnFocus`, to say where the focus goes after a menu or popover of your own and to take it there.
- `@tooark/core`: the `ArkInputType` type. The `type` prop of `ArkInput` in React, Vue and Angular suggests its ten
  values and still takes any string.
- `resolveIntlLocale(lang)`, in `@tooark/core` and `@tooark/tokens`: a language tag that `Intl` accepts. `pt_BR`
  becomes `pt-BR`, and a tag that `Intl` does not know falls back to its base language, then to `en`.
- `ark-toaster`: each card carries the type of the toast in `data-toast-type`.
- `ark-code-block`: `lang` and `locale-json` (prop `localeJson` in the wrappers), for the copy button and for the name
  of the area that scrolls.
- `ark-code-editor`: while Tab indents, a screen reader says how to leave the editor ("Tab indents. To leave, press
  Esc or Ctrl+M, then Tab."), as WCAG 2.1.2 asks, and the new `tab-hint` attribute shows the sentence below the editor
  (`tabHint` in the wrappers and in the options of `createCodeEditor`, `setTabHint()` in its instance). The sentence
  follows `setArkLocale()`, and the `tabHint` key of its JSON replaces it.
- `@tooark/angular`: the chart and the diagram take `ariaLabelledby` and `ariaDescribedby`, to be named or described
  by a text that is already on the page.
- `@tooark/react`, `@tooark/vue` and `@tooark/angular` export `announce`, next to `toast`, from the main entry and
  from `elements`.

### Changed

- `ark-select`: changing `options` or `placeholder` keeps the current choice instead of going back to the `value`
  attribute. Set `value` to `null` to clear the field.
- `ark-select`: a `value` with no matching option shows the placeholder (blank without one) and waits: the option is
  selected when it arrives in the list.
- `ark-kv-editor`: each row is a `group` named after its key, or after its position while the key is empty. Without
  placeholders, the fields are named in the language of the editor. New locale keys: `rowNumber` (with `{row}`),
  `entryKey`, `entryValue` and `entryDescription`.
- `ark-kv-editor`: the bulk edit button no longer has `aria-pressed`; its name already says what it does.
- `ark-menu` and `ark-popover` open as wide as their content, up to 20rem or the window, also next to the right edge,
  where they used to be squeezed into the room that was left.
- `ark-menu` and `ark-popover`: a panel that leaves the page while open emits `ark-close` and comes back closed. It
  used to reopen by itself and take the focus.
- `ark-popover`: the focus goes to the first tab stop of the content (the checked radio, not the first one; never a
  hidden or disabled control), and stays where your app puts it on `ark-open`.
- `ark-tooltip` closes when scrolling takes the trigger out of view, and does not reopen by itself.
- `ark-tree`: the right mouse button also moves the focus to the row.
- `positionAnchored` (`@tooark/core`) places the panel again when its size changes and while an animation moves the
  anchor, so `onPlace` runs more often, and sets `right` and `bottom` to `auto` unless your app wrote them on the
  element.
- `ark-datepicker`: a typed date outside `min` and `max` is refused, as in the calendar. It used to be accepted and
  submitted.
- `ark-datepicker`: with `lang="en-US"` the field reads and shows month/day, as with `en`. The value is still
  `YYYY-MM-DD`; `format` brings the old order back.
- `ark-datepicker`, `ark-calendar`, `ark-scheduler`, `ark-time` and `ark-timeline-item`: a date or time that does not
  exist, such as `2026-02-31`, counts as empty. It used to become the next real date, and the datepicker submitted it
  as it came.
- `ark-datepicker`: Tab from the field closes the popup and goes to the next control; ArrowDown enters the popup. It
  also closes when the focus goes elsewhere.
- `ark-datepicker`: the popup is named after what it shows ("Choose date", "Choose time", "Choose date and time"), and
  the button of `mode="time"` is "Open time picker".
- `ark-menu` and `ark-command-palette`: the item that Enter triggers has an outline inside it, in the focus ring color
  of its `intent` (at least 3:1 in both themes). The pointer only paints the background.
- `ark-menu-item` and the current item of `ark-nav` with `variant="tabbar"`: the text of an `intent` uses its
  `-soft-fg` color, slightly darker in the light theme and lighter in the dark one.
- `trapFocus` (`@tooark/core`), and with it `ark-dialog`, `ark-drawer` and `ark-command-palette`: between the ends of
  the panel the browser moves the focus, and a component that cancels Tab keeps the key.
- `focusableElements` (`@tooark/core`), and with it the initial focus of a panel: an editable area counts; a link
  inside one, the radios of a group that Tab skips and the controls in a `<fieldset disabled>` or a closed `<details>`
  no longer do.
- An `iframe` of the page takes neither the pointer nor the focus while a dialog, a drawer or the command palette is
  open over it. A click on it counts as a click outside the panel.
- `ark-code-editor` inside a panel that Esc closes: the first Esc only frees the Tab key, and the second closes the
  panel. With `tab-indent="false"` or `readonly`, one Esc still closes it.
- `ark-drawer` with `mode="inline"`: when its text scrolls and nothing inside takes the focus, the drawer is a Tab
  stop, with a focus outline.
- `ark-button` (`solid`) and the current page of `ark-pagination`: the keyboard focus is an outline 2 px away from the
  control. The ring drawn against it had the color of the control itself in the dark theme.
- `ark-button`, `ark-copy-button` and `ark-toggle`: a label that wraps is centered line by line, as in a native
  button. A title with a description inside a button and a wrapped label in a button aligned with
  `justify-content: flex-start` are centered too; `text-align: start` on the host brings the old alignment back.
- `ark-button`: a `status` set by the same code that inserts the button is its initial state and is not announced.
- `ark-tooltip`: opened by the focus, it stays until the focus leaves, Esc or a click; a pointer that passes over it
  no longer closes it. A trigger with nothing focusable warns once in the console.
- `ark-combobox`: the buttons that open the list and clear the choice are 24 px in every size, with the same icons.
  The arrow sits 4 px further in, in line with the one of `ark-select`.
- `ark-dialog`, `ark-drawer` and `ark-command-palette`: an Esc that something inside the panel cancels
  (`preventDefault()`) no longer closes it. In an `ark-code-editor`, the Esc that closes the suggestion list or the
  search, or clears a selection, leaves the panel open. A third-party editor that cancels every Esc (ProseMirror,
  Tiptap) keeps the panel open while it has the focus, as it does with a native `<dialog>`.
- `ark-dialog`, `ark-drawer` and `ark-command-palette` also warn in the console when the name is empty (`label=""`,
  `aria-label=""` or an `aria-labelledby` that points to nothing). These warnings, and the error of `setArkLocale`,
  are now in English.
- `ark-checkbox`, `ark-radio` and `ark-switch`: a phrase with a link in the label flows as text beside the control,
  instead of one column for each piece. The start padding of the host is then the place of the control: put a padding
  of your own on an element around it. One text, one element, and an icon or a field beside a text are laid out as
  before.
- `ark-checkbox`, `ark-radio` and `ark-switch`: a click on an `ark-button`, an `ark-toggle`, an `ark-copy-button` or
  another drawn control inside the label no longer toggles the outer control as well.
- `ark-input`, `ark-textarea`, `ark-select`, `ark-combobox`, `ark-file-input` and `ark-datepicker`: an empty
  `error-message` no longer marks the field as invalid. For the error state without a message, use `error`.
- `ark-input`: the button that reveals a password no longer has `aria-pressed`; its name says what it does next. A
  test that read the attribute has to read the name, or the `type` of the field.
- `ark-input`: the button that reveals a password is 24 px in every size, with the same icon. In `xs` the text ends 4
  px earlier, and in an `xs` `ark-datepicker` too.
- `ark-input`: a submit or a `reset` of the form hides a revealed password again, and the browser's autocorrect and
  spell check are off while it is shown.
- `ark-timer`: an empty or invalid `deadline` counts as absent. It counted as a deadline in the past.
- `ark-timer` and `ark-slider`: a language that the browser does not know falls back to English, as in `ark-time`, and
  no longer to the language of the browser.
- `ark-time`: the elements on a page share one timer, so several of them change at the same moment.
- `ark-badge`, `ark-avatar`, `ark-scheduler` and `ark-calendar` with a `color` of yours (and the chosen day of
  `ark-calendar` with `accent-color`): the text over the full color is black or white, whichever reads on it, instead
  of always white; `#ef4444` and `#8b5cf6` get black. `style="color: #fff"` on a badge or an avatar brings the white
  back.
- `ark-badge` with `color`, `soft` and `outline`: the text is your color darkened on the light side and lightened on
  the dark side, instead of the color itself.
- `ark-badge`: a text wider than its place wraps between words instead of running over the edge. It stays on one line
  in a `<table>`, under a parent with `white-space: nowrap`, and with `white-space: nowrap` on the badge.
- `ark-timeline` with `orientation="horizontal"`: while the items do not fit, the list is a stop of the Tab key, so
  give it an `aria-label`.
- `ark-nav`, `ark-menu`, `ark-tabs`, `ark-tree` and `ark-toggle-group` pass their attributes on to their items with
  the rule of the other groups: the container's attribute wins while it is there, and without it the item has its own,
  which also comes back when the item leaves the container.
- Vue and Angular wrappers of `ark-nav`, `ark-menu` and `ark-tabs`: `variant`, `size`, `intent` and `theme` have no
  default, so the element carries only what your app passes. It looks the same. In Angular, the type of these inputs
  includes `undefined`.
- `ark-diagram` with `interactive`: the description of a node says which way each connection goes, "Sends to ...
  Receives from ..." (the new `ArkDiagramLabels` keys `sendsTo` and `receivesFrom`). "Connects to ..." is now only for
  edges with `direction: "none"`. A test that checks the old text has to change.
- `ark-diagram`: the label of a zone takes the full text color. Over the backgrounds of nested zones the muted one
  fell to 3.1:1 in the light theme.
- `ark-chart`: with `prefers-reduced-motion: reduce` on, the chart shows up ready, new data does not animate and the
  tooltip jumps instead of sliding. The package fills in only what the `option` leaves out, so your `animation` wins.
- `ark-chart` with `table="visible"`: while the table is wider than the chart, its box is a Tab stop and a region with
  the name of the chart. `ArkChartLabels` has the optional key `table`, the name used when there is no other.
- `ark-chart` with `table`: no table for `timeline`, for a `media` rule that changes the data and for a category
  repeated in a series, where the numbers were not the ones on the drawing.
- `ark-chart` with `table="visible"` in a container that shrinks to its content stays at 100px, as it does without the
  table: give the host a `width`.
- A test that looks for links (`getByRole("link")`) now also finds the disabled ones of `ark-button` and
  `ark-nav-item`.
- `ark-slider`: with a finger, the value changes after a move of 6 px to the side, or on release, and no longer on
  contact. A press on a thumb focuses it without changing the value.
- `ark-slider`: without `value`, the thumb starts at `min` (with `range`, at the whole interval). With a negative
  `min` it started at 0.
- `ark-slider`: a click up to 12 px above or below the center of the track moves the thumb. The track looks the same.
- `ark-code-editor`: `focus()` scrolls the page to the editor, as a native field does.
  `focus({ preventScroll: true })` leaves the page where it is.
- `ark-wysiwyg-editor`, `ark-wysiwyg-viewer` and `ark-code-editor` shrink as a flex or grid item: beside an avatar, a
  long URL wraps and a long line of code scrolls inside them, instead of making the page scroll sideways. A
  `min-width` of yours on the element still applies.
- `ark-toaster`: the icon shows the type by its drawing and its color, without `rich-colors` too, and the one of
  `loading` spins. It was a small character with no color; a test that read it (`x`, `!`) has to read
  `data-toast-type`.
- `ark-alert`: when the alert is dismissed from its own button, focus goes back to where it was before entering the
  alert, and a click does not take it from the field. It used to fall on `body`. An element the app focuses in
  `ark-dismiss` still wins.
- `ark-alert`: a container with more than one button in `slot="action"` stacks them when they do not fit side by side.
  Two long labels used to wrap inside the buttons on a phone.
- `ark-code-block`: a tab is 4 columns wide on any page, with or without `line-numbers`. On a page without Tailwind,
  code with tabs and no numbers goes from 8 to 4. With `wrap`, a long line continues under the code instead of under
  the number.
- `ark-checkbox`, `ark-switch`, `ark-radio`, `ark-radio-group`, `ark-slider`, `ark-combobox` and `ark-datepicker`: the
  initial value, the one a form `reset` brings back, is what the attributes hold when the code that inserted the
  control finishes or, while the control has no `name`, when the `name` arrives. A property written right after the
  insertion is still the current value.
- `ark-switch`: `toggle()` does nothing inside a `<fieldset disabled>`.
- `ark-progress` without a name (`label`, `aria-label`, `aria-labelledby` or `title`) is called "Progress", in the
  language of `lang`, `locale-json` or `setArkLocale()`. It says nothing about your task, so give each bar a name.
  `ArkLocale` has the new key `progress`, and `ArkProgress` takes `lang` and `localeJson` in React, Vue and Angular.
- `ark-status-dot` and `ark-mark`: an `aria-label` or `aria-labelledby` of yours makes them a named `role="img"`, as
  `label` does, and an `aria-hidden` of yours stays even with a `label`.
- `ark-skeleton`: `rows` goes up to 50.
- `ark-data-view` keeps the searched and sorted list until `rows`, `columns` or the query change, so changing pages no
  longer sorts every record again, and sorting text is much faster. After changing a record in place, assign `rows`
  again.
- React and Angular wrappers of `ark-data-view`: the component drawn in a cell stays mounted, with its state, while
  the table or the cards show its record. Every redraw used to mount it again.
- `ark-pagination`: `siblings` goes up to 5.
- `ark-code-editor`: opening the search panel over a short text no longer makes the editor taller: the code gives the
  room to the panel.
- `ark-dialog` and `ark-drawer`: in a window that is short for the size of the text, such as a phone with the text at
  200%, the header and the footer scroll with the body instead of sticking to the edges. With the normal text size
  this only happens in a window less than about 16rem high.
- `ark-drawer`: with `slot="actions"`, the title goes on the line below when its longest word does not fit beside the
  actions. It used to break in the middle of the words.
- `ark-stepper` with `controls`: the previous or next button that has nowhere to go is `aria-disabled`, not
  `disabled`. A test that uses `toBeDisabled()` on it checks `aria-disabled` instead.
- `@tooark/vue` asks for Vue 3.2 or newer. It already used a feature the earlier versions do not have, and there
  `checked` never reached `ArkMenuItem` and `ArkTreeItem`.
- `@tooark/vue`: the component an app draws in a cell of `ArkDataView` stays mounted while its row exists, with the
  text already typed. It used to be created again on every change of the data. To start over, give the content of the
  slot a `key`.
- Angular and React 18: the `value` attribute of `ark-input` and `ark-textarea` holds the initial value the app gave
  and no longer follows what the person types; read the `value` property instead. A form `reset` goes back to that
  value while your state keeps the old text, as in React 19 and Vue.
- `ark-input type="password"`: a form `reset` empties a field whose value came through the property, since the
  password is no longer kept in the attribute.

### Fixed

- `ark-select`: in React 19, a controlled `value` that arrived with the options, or before them, was lost, and the
  form submitted another option.
- `ark-select`: a value cleared by the app no longer comes back when the options change.
- `@tooark/vue`: `ArkSelect` without a `placeholder` goes back to the first option when a value set after mount
  becomes `undefined`; it used to go blank and out of the form.
- `ark-select`: a single arrow in apps that use the `@tailwindcss/forms` plugin.
- `ark-select`: a long word with no spaces in the label or in the message wraps instead of widening the page.
- `ark-command-palette`: when only part of the list changed, two items could end up with the same `id`: both looked
  active, the arrow keys stopped at the first and Enter could run the wrong command.
- `ark-kv-editor`: the field being edited keeps the focus when the app removes a row above it.
- `ark-file-input`: the notice about a refused file with a long name wraps inside the drop zone; it used to leave the
  screen on both sides on a phone. The label and the message wrap long words too.
- `ark-file-input`: changing the `files` array received in `change` no longer changes the selection the field keeps.
- `@tooark/motion`: `arkReveal` shows a target taller than the scroll area around it, or with a `margin` that shrinks
  the viewport; it used to stay invisible. With `once: false`, a tall target hides again only when it is out of view.
- `ark-menu` and `ark-popover`: a trigger redrawn by your app with the same `id` opens the panel again, and an open
  panel follows it.
- `ark-menu` and `ark-popover`: one panel for many buttons opens on the second button with one click. The first click
  only closed it.
- `ark-menu` and `ark-popover` opened by a `popovertarget` button no longer show up for a frame at the corner of the
  page, and `hide()` right after `showPopover()` works.
- `ark-menu` opened by the `open` prop in React, or inserted already open, has the focus on its first item.
- `ark-menu`: a context menu (`openAt`) returns the focus to the element that had it, and `openAt` works on a menu
  that the trigger opened.
- `ark-popover` with `trigger="hover"`: a mouse click on the trigger keeps the panel open and moves the focus in,
  instead of closing it.
- `ark-tooltip`: a long text fits a narrow screen with large text, and the tooltip of a control in a drawer follows it
  while the drawer slides in.
- `ark-combobox`: a list that opened upwards stays next to the field when the search makes it shorter.
- `ark-menu`, `ark-popover` and `ark-command-palette`: the height limit follows the visible part of the screen on
  phones (`dvh`).
- `ark-datepicker`: refused text is announced to screen readers with the expected format, instead of disappearing in
  silence.
- `ark-datepicker`: on a small screen or at 400% zoom the popup fits the window and scrolls inside. A touch beside the
  calendar closes it, and reaches the page when the popup does not scroll; it used to do nothing.
- `ark-datepicker`: in Firefox and Safari, a field near the right edge of the window opens a calendar of the usual
  width, instead of a squeezed one against the edge.
- `ark-datepicker`: Clear also empties the time, which used to come back with the next date.
- `ark-datepicker`: an element removed from the page with the popup open no longer stays in memory, and its popup
  opens again when it returns.
- `ark-datepicker`: the field lines up with the other fields in a row, with and without a label.
- `ark-datepicker`: a long word with no spaces in the label or in the message wraps instead of widening the page.
- `ark-calendar`: with the text size at 200%, a day no longer covers the next one.
- `ark-menu-item` and `ark-nav` with `variant="tabbar"`: the `warning` text had a contrast of 1.91:1 in the light
  theme, and the `danger` item under focus stayed below 4.5:1.
- `ark-menu-item`: the check of a `checked` item has the size of the menu icons. It was 4 px wide instead of 16.
- `ark-menu-item` and `ark-command-item`: your icon no longer shrinks next to a text that wraps.
- `ark-dialog` and `ark-drawer`: Tab reaches every control of the panel. It used to jump to the close button from an
  `ark-menu` item, a field inside a shadow root, an area that scrolls or an `ark-code-editor`, and to get stuck before
  an `iframe`, native radios, a closed `<details>`, a `<fieldset disabled>` or a link in an `ark-wysiwyg-editor` at
  the end of the panel.
- `ark-drawer` and `ark-command-palette` keep the `tabindex` your app sets.
- `ark-clock` and `ark-datepicker`: in Firefox, Tab no longer stops on the hour and minute columns, only on their
  options.
- The `NOTICE` of every package carries the licenses of the Lucide (ISC) and Feather (MIT) icons used by
  `@tooark/wysiwyg` and by the date components, and says that the stylesheets are generated by Tailwind CSS.
- `ark-copy-button`: without the Clipboard API (a page over http, permission denied), copying inside a dialog or a
  drawer copied nothing and still said "Copied". It copies now, and `copy()` resolves `false` when it cannot.
- `ark-copy-button`: the same fallback keeps the focus on the button, and a button moved in the page while it says
  "Copied" no longer stays that way.
- `ark-button`: a button mounted with a `status` (Angular, `innerHTML`, the first mount in React) is no longer
  announced when the screen opens.
- `ark-button`, `ark-copy-button`, `ark-mark` and `ark-skeleton`: the colors, the radius and the aspect ratio in your
  `style` are no longer erased.
- `ark-button` with `href`: the `aria-describedby` of the host reaches the link inside.
- `ark-tooltip`: the description also goes to the element inside the trigger that has the focus (the link of an
  `ark-button` or of an `ark-nav-item`, an `ark-switch`, an `ark-slider`, the element inside a wrapper in Angular), so
  a screen reader reads it.
- `ark-button-group`: in a vertical group with `full-width`, each button grows with its own label instead of letting
  the text run over the next one.
- `ark-toggle-group`: in a vertical group, the items are as wide as the widest one also in Angular and with an
  `ark-tooltip` around them.
- `ark-combobox`: the button that opens the list has a name (the new `showOptions` string) and a state for screen
  readers. It was hidden from them, and nothing else opens the list without a keyboard. It is still out of the Tab
  order.
- `ark-combobox`: the list never outgrows the window. A label longer than it wraps, and on a short screen the list
  scrolls inside.
- `ark-combobox`: the list opens with the chosen option in view. With a choice far from the start it opened at the
  top.
- `ark-combobox`: with `loading`, screen readers hear the text the list shows ("Searching") instead of "No results".
- `ark-combobox`: a long word with no spaces in the label or in the message wraps instead of widening the page.
- `ark-dialog`, `ark-drawer` and `ark-command-palette`: with a popover open on top, Esc closes the popover and the
  next one closes the panel. It used to close the panel, or nothing when the panel was `persistent`.
- `ark-dialog` and `ark-drawer`: the focus returns to what opened the panel when a field inside has `autofocus`, and
  to the trigger when the panel was opened from an `ark-menu` item or from a button in an `ark-popover`.
- `ark-drawer` with `mode="inline"` returns the focus to what opened it when it closes with the focus inside.
- `ark-dialog`, `ark-drawer` and `ark-command-palette`: the field or option that takes the focus is no longer hidden
  behind the header, the footer or the search field.
- `ark-wysiwyg-editor`: Esc in the text closes the open color palette and a native `<dialog>` around the editor.
- `ark-checkbox`, `ark-radio` and `ark-switch`: a word wider than the screen (an e-mail in large type) breaks in the
  label, in `helper`, in a phrase and in a single element, instead of making the page scroll sideways.
- `ark-checkbox`, `ark-radio` and `ark-switch`: a label that is only text and arrives after the element (a
  `{{ text }}` that starts empty, in Angular and Vue) names the control.
- `ark-checkbox` and `ark-radio` with `variant="card"`: the `helper` of a checked card is readable on the soft
  background of the seven intents; in the light theme, `danger` and `info` were under 4.5:1.
- `ark-radio-group` with `size="xs"`: the radios of a column are 24 px apart, center to center, as WCAG 2.5.8 asks
  (they were 22 px apart).
- `ark-switch` and the events of `ark-scheduler`: in the dark theme, the gap between the control and its focus ring
  has the color of the surface instead of white.
- `ark-switch`, `ark-radio-group`, `ark-toggle-group`, `ark-datepicker`, `ark-calendar`, `ark-clock`,
  `ark-color-swatches`, `ark-shape-picker` and `ark-kv-editor`: `focus()` reaches the control inside. With `autofocus`
  on one of them, a dialog or a drawer put the focus on its close button.
- `ark-dialog` and `ark-drawer`: an `autofocus` on something that cannot take the focus (a disabled or hidden field, a
  block of yours, the element of an Angular wrapper) goes to the first control inside it, else to the first one in the
  body, instead of the close button.
- `ark-input`: the text starts after the prefix and ends before the suffix, whatever their width. `https://` or a
  `<select>` with the unit used to cover the value.
- `ark-input`, `ark-textarea`, `ark-combobox` and `ark-datepicker`: with only a `placeholder`, the field had no
  accessible name in Chromium.
- A focus rule of the app in `@layer base`, such as `:focus-visible { @apply ring-2 ring-offset-2 }`, no longer pushes
  the focus ring of the fields, the tabs and the slider away from their border.
- `ark-input` and `ark-textarea`: a long word with no spaces in the label, in the helper or in the message wraps
  instead of widening the page.
- `ark-input`: in WebKit, on a page without a CSS reset, a date or time field was 2 px taller than the others.
- `ark-timer`: a countdown that is already at zero when it starts (a `deadline` in the past, `duration="0"`) emits
  `ark-expire`, announces the end and leaves `running`. It stayed running at 00:00.
- `ark-timer`: a milestone of `announce-at` or `warn-at` is announced even when the clock jumps over it (the computer
  slept), with the time that is really left.
- `ark-timer`: in a language without built-in strings the announcement no longer mixes two languages. In `fr` it said
  "1 minute et 30 secondes left".
- `ark-timer`, `ark-time` and `ark-slider`: a language written with an underscore (`pt_BR`), in `lang` or in
  `setArkLocale()`, works as `pt-BR`. The announcement of `ark-timer` was lost in an error.
- `ark-scheduler`: the keyboard focus stays on the same button, event or day when the period, the view or `events`
  change. It fell to the top of the page.
- `ark-time`: a list with many recent dates no longer wakes the page dozens of times per second.
- `ark-badge`, `ark-avatar` and the events of `ark-scheduler` and `ark-calendar`: with a `color` of yours, the text
  has a contrast of 4.5:1 or more. In white, or in the color itself, it was below that on most medium colors. (A
  nearly black `color`, `soft` or `outline`, stays a little under it in the dark theme.)
- `ark-card`: a text written straight in the card, without a `<p>`, goes below the title instead of over it.
- `ark-card`: an `<img>`, a `<video>` or an `<iframe>` straight in `slot="media"` goes edge to edge, and an image
  keeps its proportions.
- `ark-card`, `ark-empty` and `ark-timeline-item`: a title without spaces (a file name, a URL) wraps inside the box
  instead of covering the actions or making the page scroll sideways.
- `ark-timeline` with `orientation="horizontal"`: the keyboard reaches the items out of view in Safari too.
- `ark-avatar` and `ark-badge`: the `--ark-avatar-*` and `--ark-badge-*` variables in your `style` are no longer
  erased.
- `ark-nav`, `ark-menu`, `ark-tabs` and `ark-tree` no longer erase the `size`, `intent`, `theme`, `variant` or `lang`
  your app wrote on an item: a "Sign out" with `intent="danger"` stays red.
- `ark-toggle-group`: the items go back to their own `size`, `intent` and `theme` when the group loses them, and an
  item that leaves a disabled group is enabled again.
- An `ark-toggle-group` or `ark-tabs` inside another one no longer has its items changed by the outer one.
- `ark-nav`: in a sidebar that scrolls, the item reached with Tab no longer stops behind the pinned header, footer or
  collapse button.
- `ark-nav`: `collapsible="false"` no longer shows the collapse button.
- `ark-diagram` with `interactive`: screen readers hear that a connection failed or is lit, and the `description` of
  edges and zones. The nodes at both ends carry the edge, and the diagram itself describes the zones that are lit or
  have a `description`.
- `ark-diagram`: in Chrome and Edge, Tab no longer stops on the drawing itself: a diagram without `interactive` has no
  stop, and one with it has a single one.
- `ark-diagram`: the node or edge that takes the focus from the keyboard scrolls fully into view. Firefox did not
  scroll at all, and the other browsers left a node cut at the side.
- `ark-diagram` with `selectable-edges`: the arrow keys reach every edge, also the ones that cross at the same point
  and the way back drawn over the way there.
- `ark-diagram`: a `role` written by the app after the diagram is on the page stays when the `spec` or the language
  changes, and `interactive`, `selectableEdges` and `noFlow` take numbers as the other components do (`1` turns them
  on).
- `ark-diagram` with `interactive`: a step of `highlight` no longer goes through every edge for every node. With 5,000
  nodes it takes 0.2 s instead of 2.4 s.
- `ark-chart` with `theme="auto"`: `ark-chart-click` keeps firing after the page changes its theme.
- `ark-chart` inside a flex or grid item shrinks again with it. It only grew, and the page scrolled sideways.
- `ark-chart` with `table`: a `[category, value]` pair goes to the row of its category, also when some are missing or
  out of order.
- `ark-chart` with `table`: an `option` with `baseOption` has its table.
- `ark-button` and `ark-nav-item` with `href`: when disabled (`disabled`, `loading` or a `<fieldset disabled>`), the
  link is announced as an unavailable link. It lost the role together with the `href`, and a screen reader got plain
  text.
- `ark-slider`: the page scrolls when the swipe starts on the track or on a thumb, and the value stays as it was.
- `ark-split-pane`: with the panels side by side, the page scrolls when the swipe starts on the handle. On touch
  screens the handle answers in an area of 24 px; on the iPhone it answered only in its 6 px.
- `ark-slider`: a `min` with more decimals than the `step` (`min="0.5" step="1"`) no longer rounds the values out of
  the scale, and the left arrow no longer gets stuck.
- `ark-slider`: marks without `label` follow `format` and the language. In React and Vue they never received the
  `format`.
- `ark-slider`: the text of the marks at the ends goes at most 0.5rem past the track. On a phone, long texts left the
  screen.
- `ark-slider`: created inside a `<fieldset disabled>`, it leaves the Tab order and, once enabled, is no longer dimmed
  (Chromium and Firefox).
- An empty numeric attribute counts as absent: `max` in `ark-slider`, `hour-end` and `slot-minutes` in
  `ark-scheduler`, `delay` in `ark-tooltip`, `query-delay` in `ark-command-palette` and `feedback-ms` in
  `ark-copy-button`. It counted as 0.
- `ark-wysiwyg-editor` with `editable="false"`: a screen reader says that the field is read-only, Tab reaches the
  text, and Ctrl/Cmd+A selects the document and nothing else on the page.
- `ark-wysiwyg-viewer`, and `ark-wysiwyg-editor` with `editable="false"`: copying a selection that goes past the text
  takes what is selected on the screen, images included. It took only the part inside, or a stretch selected before.
- `ark-wysiwyg-editor`: `focus()` goes to the text, with the cursor where it was. With `autofocus` in a dialog or a
  drawer, the focus went to the close button, and the first space typed closed the panel.
- `ark-wysiwyg-editor`: on a phone, the link panel stays inside the screen, with its Remove button in sight, and the
  open panels follow the toolbar when the page scrolls or the phone turns.
- `ark-wysiwyg-editor`: the text area shows a focus ring. The placeholder in the light theme, the border of an active
  toolbar button and, in the dark theme, the message and the border of an invalid link reach the contrast WCAG asks
  for.
- `ark-wysiwyg-editor`: the style select of the toolbar keeps its arrow in an app that uses `@tailwindcss/forms`.
- `ark-code-editor`: `hidden` hides it on a page without a CSS reset too.
- `hidden` on an `ark-*` element hides it on a page without a CSS reset too, and so it does on the chart, the diagram
  and the rich text elements. The `display` of the component used to win, and a dismissed `ark-alert` left a gap with
  an invisible button in the Tab order. A `display` class of the app on the element still wins, as on a native one.
- `ark-alert`: on a phone with the text at 200%, the first of two buttons in `slot="action"` ran off the left side of
  the screen.
- `ark-alert`: on a phone, the border of the action no longer crosses the last line of the `heading`.
- `ark-code-block`: when the `highlight` function throws, the text is drawn without colors, the error goes to the
  console and the next redraw tries again. The block stayed empty, or with the previous code.
- `ark-code-block`: the text follows `--ark-font-mono`, as the file name already did.
- `ark-code-block`: with `line-numbers`, a tab no longer shrinks with the number of lines.
- `ark-code-block`: when it scrolls, the area that takes the focus is a named group for screen readers: the
  `aria-label` of the block, `filename` or the `codeBlock` string.
- A value written right after `form.reset()`, or in your own `reset` listener, stays in `ark-checkbox`, `ark-switch`,
  `ark-radio`, `ark-radio-group`, `ark-slider`, `ark-combobox`, `ark-datepicker`, `ark-color-swatches`,
  `ark-shape-picker` and `ark-toggle-group`, as in a native field. The initial value used to come back on top of it.
- Angular: a form `reset` returns the checkbox, the switch, the radio, the radio group, the slider, the combobox and
  the datepicker to the value the page opened with. They came back unchecked, empty or at zero.
- `ark-radio-group`: a form `reset` with the group already at its initial value left the radio checked on the screen
  and out of the submit.
- `ark-switch` inside a `<fieldset disabled>`: a click on its text or on its `helper` no longer changes it.
- `ark-button` clears and submits, with a click or with Enter, a form in which a field, or the button itself, is named
  `reset`, `requestSubmit` or `elements`.
- `ark-status-dot`, `ark-mark`, `ark-spinner` and `ark-command-item` no longer erase the `aria-label` you set: without
  `label`, it is the name a screen reader says. `ark-avatar` without `name` takes an `aria-labelledby` too.
- `ark-progress`, `ark-color-swatches`, `ark-shape-picker`, `ark-command-palette`, `ark-popover` and `ark-tree`: when
  `label` is removed or emptied, its name goes with it and the `aria-label` you had set comes back (in `ark-popover`
  without one, the name of the trigger). Screen readers kept reading the old name.
- `size`, `rounded` and `intent`: the texts `constructor` and `__proto__` fall back to the default, as any other value
  out of the list. They left most components without a size or a radius, and stopped `ark-card`, `ark-timer`,
  `ark-avatar`, `ark-radio-group` and `ark-spinner` halfway.
- `ark-skeleton`: a `--ark-skeleton-color` in your `style` is no longer erased.
- `ark-data-view`: a button, a switch or a field of yours inside a cell keeps the focus when `rows` changes, with the
  text cursor in place, in the table, in the cards and when one turns into the other. An accent or a word being
  composed is no longer cut.
- `ark-data-view`: the focus is no longer lost when the page changes from the keyboard with `loading`, nor when "Clear
  selection" or a bulk action ends the selection.
- `ark-data-view`: screen readers hear how many records a search found, a search that takes long, and the count after
  selecting or clearing all.
- `ark-data-view`: in a narrow component, a wide toolbar no longer squeezes the sort select, and the bulk actions wrap
  instead of passing the edge with large text.
- `ark-data-view`: releasing the mouse after canceling a drag with Esc no longer opens the move menu.
- `ark-data-view`: with `slot="selection"` or `slot="empty"` and no `slot="toolbar"`, Tab reaches the search first, as
  on screen.
- `ark-pagination`: when `disabled` turns on with the focus inside, the focus comes back once it turns off.
- `ark-code-editor` on a phone: the value of the selected variable goes below the completion list, or above it near
  the end of the screen. It covered the next options, and a tap on one of them inserted another variable, or nothing.
- `ark-code-editor`: the search panel stays inside a low editor instead of covering what comes after it, and its close
  button measures 24 by 24 px.
- `ark-dialog` and `ark-drawer`: on a phone with the text at 200%, the title and the buttons took the whole panel, and
  no field of a form could be seen.
- `ark-drawer`: with `slot="actions"` and a body that scrolls, a title with three lines or more was painted over the
  first fields.
- `ark-drawer`: a `size` the drawer does not know, such as `xl`, falls back to the default. It used to leave the
  drawer as wide as its content.
- `ark-dialog` and `ark-drawer`: a `--ark-dialog-width`, `--ark-dialog-height` or `--ark-drawer-size` the app puts in
  the `style` of the panel is no longer erased.
- `ark-stepper`, horizontal: in a narrow container a label no longer covers the next step. A word that does not fit
  ends in an ellipsis, and a label left without room is not drawn (the accessible name stays whole).
- `ark-stepper` with `autoplay-ms`: mounted on the last step, it stays there instead of going back to the first on its
  own (in React and Vue the app was not told, and saved the wrong step on the next move). It also skips the `disabled`
  steps.
- `ark-stepper` and `ark-carousel`: the automatic advance stops when reduced motion is turned on with the page open.
- `ark-stepper` with `controls`: reaching the end with the keyboard no longer drops the focus of the button.
- `ark-step`, vertical: a description written as plain text, with no element around it, goes under the label.
- `@tooark/vue`: `v-show` hides `ArkDataView`, and a `<Transition>` around it animates its way out. On Vue 3.3 and
  earlier, with `mode="out-in"`, the next screen never appeared.
- Every `ark-*`: a `tabIndex` that goes back to `undefined` removes the attribute, as on a native tag. React 19 wrote
  0, which kept a card in the Tab order. `ark-button`, `ark-toggle`, `ark-tab`, `ark-menu-item` and `ark-nav-item` get
  their own `tabindex` back.
- `@tooark/vue` and `@tooark/angular`: the type declarations no longer name CodeMirror and Tiptap, which the packages
  do not declare.
- `ark-tree` with hundreds of items at the same level no longer freezes the page. The work to mount it or to add an
  item grows with the size of the tree, not with the square of the siblings, and a new label, a box or a folder that
  opens no longer rebuilds the whole tree.
- Angular and React 18: with the value in the app state, a password typed in an `ark-input` no longer shows up in the
  HTML of the page, and a form `reset` undoes what was typed in `ark-input` and `ark-textarea`.
- `ark-input type="password"`, in every framework: the password no longer goes into the HTML when the field leaves the
  screen and comes back with it still in the app state.
- Angular with server rendering: a password already in the app state is left out of the HTML the server sends; the
  field receives it in the browser.
- `@tooark/tokens`: overriding a duration, an easing, `--ark-motion-distance` or an `--ark-syntax-*` color works also
  when your stylesheet loads before the library's, as it already did for the other colors.
- The editor tooltips of `localeJson` and the READMEs say that it replaces strings key by key over any language, and
  not only with `lang="custom"`.
- Components keep working where a browser function is missing, as in a test DOM such as jsdom. Without the Popover
  API, `ark-menu` and `ark-popover` open and close; without `CSS.escape`, a toast leaves; without `DataTransfer`,
  `ark-file-input` reports the dropped files; without `ResizeObserver`, `ark-split-pane` mounts again (broken since
  1.13.0). `ark-wysiwyg-editor`, `ark-drawer`, `ark-alert`, `ark-command-palette`, `ark-nav`, `ark-carousel`,
  `ark-data-view` and `arkSwipe` no longer throw.
- `ark-command-palette`, `ark-input`, `ark-nav`, `ark-nav-group`, `ark-menu-group`, `ark-radio-group`, `ark-stepper`,
  `ark-carousel`, `ark-tree-item`, `ark-progress` and `ark-tooltip`: replacing every child at once
  (`replaceChildren()`, `innerHTML`, `textContent`) no longer removes what the element drew. The palette keeps its
  search field, with the text, the cursor and the focus, when the app puts the server's results in place of the
  options.
- `ark-tooltip`: a tip that is open when the app replaces its trigger closes, and opens again on the new one.
- Inside an open `ark-dialog` or `ark-drawer`, a text that changes while a control has the focus (the label of an
  `ark-switch`, the text of the dialog itself with the focus on its close button) no longer takes the focus out of the
  control. It was lost from the second change on, and on the first one in an element created after the panel opened.
- Children replaced while the element is off the page: its own parts are in place when it comes back.

### Documentation

- READMEs: new sections on icons, shadow roots, the language of the app next to `setArkLocale`, display modes (reduced
  motion, forced colors, more contrast, print, right to left), Content Security Policy, with a Trusted Types policy to
  copy, and how to find a field in a test.
- READMEs: the brand example sets the seven roles of an intent, readable in both themes, and a second recipe takes
  them from two brand colors. The bundle sizes are the ones of 1.14.0 and include the stylesheet, and each wrapper
  README has a lint rule that refuses the main entry.
- READMEs of the chart, diagram, wysiwyg and code packages: what an accessible chart needs, a chart on a narrow
  screen, a Sankey with its table, a walkthrough with a pause button, a blocked connection, buttons for touch screens
  and selecting a line of code by its number.
- READMEs of the React, Vue and Angular packages: moving the focus to the title when the route changes, a page header
  and a stat tile as components and, in React, a screen that failed.
- READMEs: in React and Vue, a raw `ark-*` tag that takes a list, an object or a function (or a boolean, in Vue) has
  to be registered before the app mounts, or written with `.prop` in Vue and as JSON text in React. They said that the
  order does not matter, which holds only for Angular and plain JavaScript.
- READMEs: the wrappers of the chart, wysiwyg, code and diagram packages were missing from the root README, and the
  router recipes left the text of `ark-nav-item` in sight in a collapsed nav.
- READMEs: twelve new recipes, in English and Portuguese: the screens of a query (loading, empty, no access, error), a
  list of fields to reorder, the shell of an app, an account menu, a page header, the focus when the route changes,
  tabs that are routes, a remembered tab, pictures to choose from, a quiz answer corrected and locked, a group of
  checkboxes and code to fill in. The test suite runs the code of every recipe as it is on the page.
- READMEs, recipes to copy again if you use them: the "Skip to content" link shows up above the `ark-nav`, the badge
  of the stat tile keeps the width of its text, and the chosen answer of "Was this helpful?" has an outline.
- READMEs: the `ark-data-view` example turns on `clickable`, which its row click needs; three examples cast
  `event.detail` and compile in strict mode; and the note on tests says how to find the search field of
  `ark-command-palette`.

## [1.13.1] - 2026-12-29

### Security

- `ark-wysiwyg-editor` and `createWysiwygEditor` without `uploadFile`: HTML prepared by another site could still bring an
  image or a video of that site when pasted or dropped, and the browser of everyone who opened the text asked that site
  for it. 1.12.1 had closed the other ways in. Pasted content now brings no media at all, however the HTML describes it.
  No script could run, and with `uploadFile` nothing changes.

## [1.13.0] - 2026-12-28

### Added

- `ArkLocale`: `toastSuccess`, `toastInfo`, `toastWarning` and `toastError`, the toast types in words.
- `createWysiwygEditor`: `setOptions({ label, placeholder, uploadFile, maxFileSize })` changes these options with the
  editor in place.
- `ArkLocale` has two new keys: `readingFolder` and `required`.
- `ArkLocale` has the key `closeTabHint`, the description of a closable tab.
- `ark-navigate` of `ark-button`, `ark-card` and `ark-breadcrumb-item` also carries `value`, equal to the `href`, so
  the `onNavigate` of `ArkNav` always has it.
- `ark-command-palette`: a "Close" button for screen readers, off the screen and out of the tab order (test hook
  `command-palette-close`), and a named section per group in the list they read.
- `ArkLocale` keys `dayPeriod`, `am` and `pm`: the title and the options of the AM/PM column of `ark-clock`, and the
  hours of `ark-scheduler`, with `hours-format="12"`. They follow the language and `locale-json`; in Portuguese and
  Spanish the column title is now their word for "period", and in Spanish the options are "a. m." and "p. m.".

### Changed

- Enter and Space generate a `click` on `ark-menu-item`, on an `ark-nav-item` without `href`, on `ark-tab` and on
  `ark-toggle`, and Enter on the active `ark-command-item`, as on a native button: an `onClick` of the app, or an
  `ark-popover` with `for`, now answers the keyboard too. An app that listens to `click` and to the item's own event
  gets both from the keyboard, as it already did from the mouse.
- `ark-carousel` without `loop`: the arrow at the end is `aria-disabled="true"` instead of `disabled`, so it keeps the
  keyboard focus. A test that uses `toBeDisabled()` on it has to check the attribute instead.
- `ark-calendar` and `ark-datepicker`: the accessible name of a day starts with its weekday, and the event count comes
  after the word (`Friday, 12 June 2026, events: 5`). A test that looks for a day by its exact name has to change;
  `data-date` is the same.
- `ark-calendar` without a `value` opens on the month nearest to today that has a day allowed by `min` and `max`.
- `ArkLocale` has four new keys: `previousYear`, `nextYear`, `previousYears` and `nextYears`.
- `ark-file-input`: the accessible description of the button says that the field is required and which files are in
  it. With `required`, the native input is out of sight instead of `hidden`.
- `ark-file-input`: with many files, the sizes show up in the list after `change`. Up to a few dozen files the list is
  still complete at `change`.
- `ark-split-pane`: `data-min` and `data-max` hold for what is on the screen from the start, and not only while the
  handle moves. A panel set to `0` in `sizes` stays collapsed.
- `ark-tree`: the chevron and the box have an invisible click area as tall as the row and, on touch screens, at least
  24 px wide; there the label starts 4 px later (10 px with `checkboxes`). On a leaf, the empty place of the chevron
  is part of the row.
- `ark-tabs`: with `variant="underline"`, the default, the line under the selected tab is now visible. The CSS hid it
  in every intent but `warning`.
- `ark-tab`: the close "x" (`data-ark="tab-close"`) is a `<span>` for the pointer, with a click area of 24 px, and no
  longer a `<button>` inside the tab. The tab announces the Delete key through `aria-keyshortcuts` and
  `aria-description`.
- `ark-scheduler`: in the week and day views a block is at least 24 px tall and counts as such when columns are
  resolved, so an event that starts right after a 15-minute one shares the width with it instead of covering it.
  Events and the "+N" in the month view are 24 px tall too. In the `agenda` view a long title wraps instead of being
  cut.
- Wrappers: `onChange` of `ArkCheckbox`, `ArkSwitch`, `ArkRadio`, `ArkToggle`, `ArkToggleGroup`, `ArkTabs` and
  `ArkKvEditor`, and the dismiss event of `ArkAlert`, no longer fire for a control placed inside them (a select in the
  label of a checkbox, a switch in `slot="actions"` of the tabs). Put the handler on the inner control.
- `ark-command-palette`: a `hotkey` without Ctrl, Cmd or Alt is typed when the focus is in a text field, the palette's
  own search included, where it used to close the palette. Esc closes it.
- `@tooark/angular`: the wrappers of the dialog, drawer, menu, popover and command palette have no box of their own,
  so a closed panel no longer takes a cell or a `gap` of your grid or flex row, and an `inline` drawer is laid out
  like the raw tag. Remove the CSS you wrote to compensate for the extra box.
- `@tooark/angular`: with `for` on the `id` of a wrapper, `aria-haspopup`, `aria-expanded` and `aria-controls` go to
  the element inside it, not to the wrapper.
- `ark-code-editor`: a `readonly` editor is in the Tab order and shows the cursor and the focus ring while focused.
- `ark-code-editor`: setting `fold`, `autocomplete`, `lineNumbers` or `tabIndent` to `null` or `undefined` restores
  the default (on) instead of turning the feature off.
- `@tooark/tokens`: `--ark-syntax-string`, `-number`, `-comment` and `-invalid` are slightly darker on the light side,
  4.5:1 or more on the active line and in `ark-code-block`.
- `@tooark/angular`: with zone.js, the timers and listeners inside the elements of `@tooark/web-components` run
  outside Angular's zone. Outputs, and the `valueField` function of the key/value editor, still run inside it. An
  error thrown inside an element goes to `window` instead of Angular's `ErrorHandler`
  (`provideBrowserGlobalErrorListeners()` forwards it).
- A control inside a disabled `ark-menu-item`, `ark-nav-item`, `ark-tab`, `ark-toggle` or `ark-command-item` no longer
  receives the `click`: the item blocks it in the capture phase.

### Fixed

- The published stylesheet in an app built with Vite 8 on its default configuration: without a `color-scheme` in the
  app's CSS every color came out invalid and the controls were transparent. `tokens.css` now declares the initial
  value of the variables Lightning CSS writes in place of `light-dark()`. An app that declares `color-scheme` only
  inside an `@layer` of its own, loaded before the library, now needs to declare it outside of it. `theme` on one
  element still needs the Vite option described in the README.
- `styles.css` imported with `@import` from a CSS file of the app, with Vite: the library's reset won over the
  component classes. The order of the layers is now the first rule of the file.
- `styles.css` in an app with Tailwind v3 as a PostCSS plugin no longer fails the build with "`@layer base` is used
  but no matching `@tailwind base` directive is present", and the app's own gradients no longer turn transparent.
- `ark-dialog`, `ark-drawer`, `ark-command-palette` and `trapFocus`: after a tap outside the panel the page, and any
  other overlay opened next, stopped responding to touch until a reload. The touch gesture now ends on `touchend`, and
  a released trap never holds a new gesture.
- `lockScroll` writes `--ark-scroll-lock-gap` only when there is a scrollbar to compensate, so opening an overlay on a
  phone no longer recalculates the style of the whole page. Read it with a fallback:
  `var(--ark-scroll-lock-gap, 0px)`.
- `ark-input`: with the value kept in the app's state, a `number` or date field no longer loses what is being typed
  (`1.5` became `5` in WebKit). The inner field is only written when the value differs from the one it has.
- `ark-kv-editor`: handing the rows of `change` back through `rows` no longer moves the focus out of the field on
  every keystroke, nor rewrites the text of the bulk mode. Rows are updated in place, by `id`.
- `ark-datepicker` with `input`: changing an attribute while someone types (clearing `error-message`, a new `min`) no
  longer erases the text, and the typed date already counts when the field's native `change` reaches the form. The
  calendar of a closed popup no longer announces its month to screen readers.
- A property set to `undefined` or `null` (a prop that goes away in React 19 and Vue) counts as absent instead of
  writing the word: `value` of `ark-input` and `ark-textarea`, and text properties of `ark-checkbox`, `ark-radio`,
  `ark-color-swatches`, `ark-copy-button`, `ark-kv-editor`, `ark-mark`, `ark-progress`, `ark-scheduler`,
  `ark-split-pane` and `ark-code-editor`. `ark-select` goes back to the placeholder or to its first enabled option,
  also when the `value` attribute is removed.
- `ark-toaster`: every toast is announced to screen readers, title and description. `error` and `warning` interrupt
  the current speech and start with the type in words, and toasts fired together are read as one message. If your app
  calls `announce()` next to `toast()`, remove that call: only one of the two texts is spoken.
- `ark-toaster`: the stack never grows past the screen; it scrolls, with the newest toast in view. Long words wrap,
  and with large text in a narrow screen the icon, the text and the buttons stack.
- `ark-toaster`: a click on a toast button leaves the focus where it was, and a toast closed from the keyboard passes
  the focus to the next toast or back to where it came from. Over an open dialog the focus was lost in Firefox and
  Safari.
- `ark-toaster`: a toast fired with the `id` of one that is still leaving no longer disappears with it, and
  `duration: Infinity` keeps the toast like `0`.
- `ark-toaster` with `rich-colors`: every type gets its color, not only `warning`, over an opaque card. In the dark
  theme the page showed through the `warning` toast.
- Delays above 2^31 ms (`autoplay-delay`, `autoplay-ms`, `duration`, `delay`, `feedback-ms`, `query-delay`,
  `search-debounce`) no longer fire at once.
- Long words without spaces wrap in the titles of `ark-dialog`, `ark-drawer`, `ark-alert` and `ark-accordion`, and in
  `ark-popover`, `ark-tooltip`, `ark-breadcrumb`, `ark-menu`, `ark-command-palette` and the vertical `ark-stepper`.
- `ark-wysiwyg-editor`: a new `uploadFile` function on every render (any function declared in a React component body
  or in a Vue template) no longer rebuilds the editor. Only the first letter got in, and the focus was lost.
- `ark-wysiwyg-editor`: changing `aria-label`, `placeholder`, `lang`, `locale-json`, `toolbar`, `colors`,
  `highlights`, `max-file-size` or the page language keeps the focus, the cursor, the undo history and the uploads in
  progress.
- `ark-wysiwyg-editor`: after an image or a video is inserted or pasted, the cursor goes to the next paragraph. It
  used to leave the media selected, and the next letter deleted it.
- `ark-wysiwyg-editor`: an upload that ends while the person writes elsewhere no longer takes the cursor and the
  focus, and files pasted or dropped together enter in order. An editor removed from the page during an upload emits
  `ark-wysiwyg-upload-error`.
- `ark-wysiwyg-editor`: the style select works in Safari and on phones, and the arrow keys no longer move the focus
  out of it.
- `ark-wysiwyg-editor`: toggling `editable` no longer emits `ark-wysiwyg-change`.
- `ark-wysiwyg-editor`: `locale-json="null"` with `lang`, or an unknown name such as `constructor` in `toolbar`, no
  longer prevents the editor from rendering. In `ark-diagram`, a `category` with such a name is neutral, not black.
- `ark-combobox`: the chosen option keeps its label after a search that does not bring it. In `mode="server"`, giving
  up on a search emptied the field while the form went on sending the previous choice, and `required` blocked the
  submission.
- `ark-combobox`: the browser's autofill now picks the option, by its label or by its `value`. The field showed the
  text, the form sent an empty value, and the list stayed open.
- `ark-radio-group`: a `value` whose radio has not arrived yet is no longer replaced by the previous one when the
  radios are redrawn in the meantime.
- `ark-button` and `ark-toggle`: Space only activates the button it was pressed on. Picking an `ark-menu-item` with
  Space reopened the menu, or pressed the button of the dialog the item had just opened.
- A key held on the button that opens a menu or the command palette no longer picks its first option.
- The Enter that confirms a word in an IME (Japanese, Chinese, Korean) and the Esc that cancels it no longer act on
  `ark-command-palette`, `ark-dialog`, `ark-drawer`, `ark-popover`, `ark-kv-editor`, the search of `ark-data-view` and
  `ark-datepicker`, nor, in Safari, on `ark-combobox` and on the implicit submission of a form.
- `ark-nav-item` and `ark-breadcrumb-item` no longer emit `ark-navigate` for a click the app already canceled. The
  four components with `href` accept `target` in any letter case, and drop the `rel` when `target` is no longer
  `_blank`.
- `ark-carousel`: buttons, links and labels inside a slide answer the mouse again. A press becomes a drag only after 4
  px, never on a form field, and a child that captures the pointer (an `ark-slider`) keeps the gesture.
- `ark-carousel`: the mouse drag can start on an image or a link, no longer slides back in Safari when the pointer
  leaves through the side, and with `drag-free` the strip stays where it stops.
- `ark-carousel`: activating a dot, reaching the last slide with the arrow, or changing an attribute no longer drops
  the keyboard focus.
- `ark-carousel`: the dots have a 24 px target. The current one is solid and the others are hollow, all above 3:1 in
  both themes; with `intent="danger"` and `"info"` the current dot had the same color as the others.
- `ark-carousel`: `next()` right after the scroll stops, or on a page that is busy in the middle of the scroll, no
  longer goes back to the previous slide with extra `ark-slide-change` events.
- `@tooark/motion`: `arkReveal` shows a target taller than four screens, which stayed invisible forever because a
  quarter of it never fits on the screen. It enters when its start passes the middle of the screen.
- `@tooark/motion`: buttons, links and fields inside an `arkSwipe` element answer the mouse again: a press becomes a
  gesture only after 4 px. Scrolling the page with a fast, slanted finger no longer calls `onSwipe`, nor does a pause
  before the release, and no text stays selected after a mouse gesture in Firefox and Safari.
- `@tooark/motion`: the promise of `arkStaggerEnter` always settles. A CSS curve (`"ease-in-out"`,
  `"cubic-bezier(...)"`) now applies, and an unknown `ease` or `duration` falls back to the default. In
  `@tooark/core`, `arkEnter` and `arkExit` also fall back instead of throwing with `NaN`.
- `ark-calendar`: with today outside `min` and `max`, Tab skipped every day, and in a closed range no key could choose
  a date. The Tab stop is now always a selectable day, and the keys stop at the ends of the range.
- `ark-calendar`: changing the month or the year through the title keeps the focus. In `ark-datepicker`, Escape closes
  only the calendar again; inside a dialog it closed the whole dialog.
- `ark-calendar`: after an arrow key, Tab leaves the grid instead of going back to the day where it started.
- `ark-calendar`: with `event-display="list"` screen readers get the first three events of a day. The arrows of the
  month and year lists say what they do, and the chosen and current month and year have a state.
- `ark-scheduler` and `ark-calendar`: one event with a field of the wrong type no longer empties the component. In
  `ark-select`, `ark-combobox`, `ark-kv-editor` and `ark-color-swatches`, a `null` in the list no longer breaks the
  rest.
- `locale-json`: `firstDayOfWeek` works as a number or as text, from 0 to 6, and the lists need every month or
  weekday. As text it put each date under the wrong weekday, and a large negative value froze the tab.
- `ark-calendar`: the `+N` of the chosen day is readable. In `ark-scheduler`, an event and a day outside the month
  keep their contrast under the pointer.
- `ark-calendar`: `ark-change` carries a copy of the date, and the calendar no longer takes back the focus that your
  app moves in that event.
- `ark-file-input required`: submitting without a file did nothing on the screen. Now the browser's message shows
  under the zone and the button gets the focus, until a file is chosen. `checkValidity()` alone still shows nothing.
- `ark-file-input`: choosing or dropping hundreds of files no longer holds the tab while every size is read. With
  `transient` no size is read.
- `ark-file-input directory`: a dropped folder is read up to four times faster, the list says that it is being read,
  and the previous selection stands until the new one is complete, paths included.
- `ark-file-input directory`: a field taken out of the page during the reading no longer announces the folder nor
  emits `change`. Another selection and `clear()` also stop the reading.
- A file name or label with `$&` or `$$` shows as written in the messages of `ark-file-input`, `ark-badge`,
  `ark-stepper`, `ark-slider` and `ark-data-view`.
- `ark-file-input`: `ark-reject` carries a copy of the list, so changing it no longer erases the notice.
- `ark-split-pane` without `sizes`, or with a trailing comma in it, hid one of the panels. The missing sizes share
  what is left, as the README says.
- `ark-split-pane`: a panel with a limit in pixels stays within it when the window changes, and goes back to its
  percentage when there is room, without rewriting `sizes`. The range that screen readers get follows too.
- `ark-split-pane`: a hidden panel (`hidden`, `v-show`, a class or a media query) takes no track and no handle. Its
  neighbor used to move into its place and leave the rest empty.
- `ark-tree` on the iPhone and the iPad: a tap on the chevron opens the branch and a tap on the box checks it. Both
  went to the row, which activated the item.
- `ark-tree` and `ark-toggle-group` keep the `value` you set when the items come after it: HTML inserted as text
  (which also threw `item.syncStructure is not a function`), an empty tree filled later, and Angular templates with
  fixed children in a route or an `@if`.
- `ark-tree`: removing `expanded` from a branch that holds the focus or the tab stop moves both to that branch. The
  tree used to leave the keyboard order.
- `ark-tree`: Tab enters at the item that your code selected through `value`, and not at the first one.
- `ark-tabs` keeps the `value` you set when the tabs come after it: Angular templates with fixed tabs, which also
  received an empty `changed`, and HTML read with the script before the markup.
- `ark-tabs`: a `value` written later that belongs to no tab no longer makes the strip jump to another tab, with a
  `change`, on its next update. Taking the `value` away selects the first enabled tab, as on mount.
- `ark-tabs`: closing the tab that has the focus moves the focus to the active tab.
- `ark-tabs` and `ark-stepper`: when the active tab or the current step is disabled, Tab reaches the first enabled
  one. The arrows start from the place of a tab that was disabled while it had the focus.
- `ark-tabs`: the focus ring is visible on a tab with `fill="solid"` in the dark theme.
- `ark-scheduler`: a long all-day title no longer widens its column in the header, which moved the day names away from
  their columns.
- `ark-scheduler`: the `agenda` view fits a phone in portrait: the title goes under the time instead of out of sight.
- `ark-scheduler`: the title of a half-hour block is no longer cut in half.
- `ark-scheduler`: `events` is read once per render instead of twice per day on screen, so changing month with many
  events is much faster.
- `ark-scheduler`: clicking the view in use keeps its button pressed.
- `ark-scheduler`, `ark-drawer` in the page flow, `ark-carousel`, the sidebar `ark-nav` and `ark-breadcrumb`: their
  parts no longer cover a fixed header of the app. A header needs `z-index: 2` or more.
- React: `ArkMenu` and `ArkCommandPalette` called `onSelect` twice per choice when rendered before the elements were
  registered.
- React: a dialog, drawer, palette, popover or menu closed while a `Suspense` or `Activity` boundary hid the screen
  now calls `onClose`; the app kept it as open, and the button that opens it stopped working.
- React 19: `title`, `lang`, `dir`, `id`, `slot`, `translate`, `draggable`, `accessKey`, `inputMode` and
  `enterKeyHint` that go back to `undefined` remove the attribute instead of leaving the text "undefined", on every
  `ark-*` element.
- React 18: `hidden={false}` and `inert={false}` no longer reach the element as a present attribute.
- `ArkTime` takes `datetime={null}` as no date in React and Vue, where it showed 1970; the prop type accepts `null`.
- `ark-command-palette`: in Chromium the options reached screen readers without role, name or selected state.
- `ark-command-palette`: the number of results, the empty message and `searching` are announced after a pause in
  typing.
- `ark-command-palette`: arrows, Home, End and the first active option follow the order on the screen when the groups
  of the items are mixed.
- `ark-command-palette`: `hotkey="?"`, and `/` on keyboards that need Shift for it, open the palette; a held shortcut
  toggles it once; a field inside a shadow root keeps the key.
- `ark-command-palette`: Enter, arrows, Home and End pressed in a control of the app inside the palette stay with it,
  and the focus goes back to the opener when that control has `autofocus`.
- `ark-command-item`: an option with a wrapped description keeps the height of its text when the list scrolls.
- `ark-command-palette`: the `queryDelay` property can be assigned.
- `@tooark/angular`: `label` reaches the accessible name of the popover, the tree and a command palette mounted open,
  and `ariaLabel` wins over the trigger's text on the popover and the menu.
- `@tooark/angular`: `for` with the `id` of a wrapper reaches the element inside it. The menu of a split button opened
  in the corner of the page, the copy button copied the label of the field instead of its value, and tab panels linked
  by `for` were all shown.
- `@tooark/angular`: an `inline` drawer mounted open is no longer modal, and `noScrollLock` is respected by a dialog,
  drawer or command palette mounted open.
- `@tooark/angular`: a CSP without `'unsafe-inline'` in `style-src` no longer breaks the layout of the stepper, the
  tab bar, the command palette and the tab panels, nor logs an error per item.
- `ark-dialog`, `ark-drawer` and `ark-command-palette`: no console warning about a missing name when the name arrives
  right after `open`.
- `@tooark/vue/code`: folding and completions work; both were always off, even with the props set to `true`.
- `ark-code-editor`: with `readonly` the keyboard scrolls, selects, copies, searches and folds the text; Tab used to
  skip the editor.
- `ark-code-editor`: the built-in JSON formatting changes only the whitespace. 64-bit integers, decimals such as
  `10.50` and repeated keys used to be altered silently.
- `ark-code-editor`: the native `change` of the search panel fields no longer reaches the app without a `detail`.
- `ark-code-editor`: `value` and `resolvedLineEnding` follow `line-ending` and `single-line` before the element is in
  the page.
- `createCodeEditor`: an invalid `indentSize` counts as 2 in `format()` too, and sizes from 11 to 16 indent the same
  with Tab and `format()`.
- `ark-code-editor` and `ark-diagram`: without the tokens stylesheet, the fallback colors match the tokens; the
  editor's focus ring and placeholder were too faint on the light side.
- Focus is visible under forced colors (Windows high contrast). The browser drops the shadow that draws the focus
  ring, so the focused control now gets a 2 px outline in the system highlight color; `ark-tree` also outlines the
  selected item.
- `prefers-reduced-motion`: the transitions of every control stop, the `ark-switch` thumb included. They now last
  `--ark-duration-quick` (still 150 ms), so redefining the token reaches them.
- `@tooark/angular`: the wrappers work on a server-rendered page. The elements register once Angular has hydrated the
  page; before, a wrapper with content threw NG0500 in development, and in production its content did not respond to
  clicks. On a hydrated page the methods of `element` are available after `customElements.whenDefined(...)`, not in
  `ngAfterViewInit`.
- `@tooark/angular` with zone.js: a scheduler, a running timer, or a carousel or stepper with autoplay no longer keeps
  the app unstable (`whenStable()` never resolved), and moving the pointer over a carousel no longer runs change
  detection.
- `@tooark/react`: a Server Component can import the wrappers, from the main entry and from `@tooark/react/elements`:
  each component module starts with `"use client"`. Before, `next build` failed unless the app re-exported them from a
  client file.
- `@tooark/react`: a wrapper without `children` in a part of the page that hydrates later (`<Suspense>`, `lazy`,
  streaming) keeps the text already typed and the focus. React discarded the server's HTML of that part and reported
  an error.
- `@tooark/vue`: the wrappers work on a server-rendered page (Nuxt). The elements register once Vue has hydrated the
  page, pages with `await useFetch()` included; before, Vue removed the nodes of the elements, so the fields lost
  their `<input>` and the console reported a hydration mismatch.
- `@tooark/vue`: a wrapper without slot content in a part of the page that hydrates later keeps the text already typed
  and the focus.
- `ark-menu-item`, `ark-nav-item`, `ark-tab`, `ark-toggle` and `ark-command-item`: the `click` of a disabled item no
  longer reaches a listener attached before the element was registered.
- `ark-clock`: with `step-minutes` and a value off the step (`10:07` every 15 minutes) the minutes column had no Tab
  stop, so the keyboard could not pick a minute. It now stops at the closest option below, and the value stays as it
  is until the person picks one.
- `ark-clock`, also inside `ark-datepicker`: the chosen time opens in the middle of each column, in a popup, dialog or
  tab that starts closed and with content above the clock.
- `ark-clock`: changing the intent, language or minute step no longer drops the focus of someone moving through the
  hours; inside a dialog, the next Esc closed the whole dialog. The focus ring is no longer cut off by the column.
- `ark-datepicker` with `input`: `aria-expanded` moved from the text field, where ARIA does not allow it and every
  page got an axe violation, to the calendar button, which also gains `aria-haspopup` and `aria-controls`. App tests
  that read it on the field should read it on `data-ark="datepicker-toggle"`.
- `ark-combobox`: the `description` of the highlighted option was hard to read in the light theme (3.15:1 with the
  default intent). It now uses the color of the option's name, and `fg-muted` on the other options.
- `ark-wysiwyg-viewer`: screen readers got the text as an edit field with no name. They now get the headings, lists
  and links of a page, and browser translation reaches the text. `getByRole("textbox")` no longer finds the viewer in
  app tests.

### Documentation

- READMEs: global CSS outside a layer beats the components, and `@layer base.app` is the recipe for the base styles of
  Tailwind v3 and for a reset of your own; how to give the browser defaults back to the HTML written inside a
  component; the Vite 8 configuration that keeps `theme` working.
- README: a recipe for uploading as soon as a file is chosen, with `transient`.
- READMEs: the supported browsers, with the minimum versions (Chrome and Edge 123, Firefox 128, Safari 17.5) and what
  is missing below them. The test suite now runs in Firefox and WebKit too.

## [1.12.1] - 2026-12-28

### Security

- `ark-wysiwyg-viewer` and `ark-wysiwyg-editor`: a document written by another person could cover the page with an
  invisible link. Its `href` was checked, but `class`, `target` and `rel` came through as saved, and classes of the
  library's own stylesheet made the link fill the window: any click, even on a button of the app, went to the address the
  author chose. A link now keeps only its address and title, and `target="_blank"` and
  `rel="noopener noreferrer nofollow"` are always the package's. The `language` of a code block had the same flaw and
  accepts only a name (`js`, `c#`, `asp.net`). Whatever is pasted or dropped follows the same rules. A `target: "_self"`
  that your app saved in a link no longer applies.
- `ark-wysiwyg-viewer` and `ark-wysiwyg-editor`: blocks nested more than 50 levels deep are dropped. A document with
  thousands of quotes or lists, one inside the other, froze the tab or threw on opening, and the element ignored the
  documents set after it.
- `ark-wysiwyg-editor` without `uploadFile`: an image of another site no longer enters by typing `![alt](url)` or pasting
  a broken tag. `editor.commands.insertContent("<img ...>")`, with the HTML as text, does not create it either; a node
  (`{ type: "image", attrs }`) and the JSON in `content` still do.

### Added

- `createWysiwygExtensions`: `media`, a boolean or a function, says whether typed and pasted images and videos become
  nodes. It is `true` by default, as before.

### Fixed

- `ark-wysiwyg-viewer` and `ark-wysiwyg-editor`: a field in the wrong format (an empty `text`, `marks` that is not a
  list) takes only its own node or mark with it. It used to leave the whole document blank, and the next key typed in the
  editor saved the loss.
- `ark-wysiwyg-editor`: an editor created with `editable="false"` and released later no longer opens a link on every
  click.
- `ark-wysiwyg-editor`: an address typed without a scheme becomes an `https://` link, as in the link form, and no longer
  an `http://` one.
- `@tooark/wysiwyg` loaded as CommonJS (`require`, Jest): creating the editor or the viewer no longer throws
  "StarterKit.configure is not a function".

## [1.12.0] - 2026-12-01

### Added

- `defaultChecked` on `ark-checkbox`, `ark-radio` and `ark-switch`, and `defaultValue` on `ark-slider`,
  `ark-radio-group`, `ark-toggle-group`, `ark-shape-picker` and `ark-color-swatches` (JS properties, also on the
  React, Vue and Angular wrappers): the state a form `reset` brings back. Without them it is still the state the
  element connected with; a framework that writes `checked` or `value` after connecting no longer moves the default by
  accident when it sets the default too. `null` returns to the connect one.
- `ark-chart`: `table="sr-only"` or `table="visible"` renders a data table read from the `option` next to the
  chart (categories as rows and series as columns for `bar` and `line` on a category axis or a `dataset` with the
  default mapping; name, value and percent for a single `pie`; any other shape leaves no table). While it exists the
  canvas is `aria-hidden` and a named host is `role="figure"` instead of `role="img"`, whose children ARIA makes
  presentational. The headers follow `lang`/`locale-json` or `setArkLocale()`; hook `chart-table`. The React, Vue and
  Angular wrappers take `table`, `lang` and `localeJson`.
- `@tooark/chart/core`: the same `<ark-chart>` and engine without importing `echarts`;
  `registerTooarkChart(echarts)` takes the ECharts the app assembles from `echarts/core`, and `createChart` takes it
  as `options.echarts`. A bar chart app went from 1,131 kB to 490 kB minified. The wrappers add a `chart-core`
  subpath (`@tooark/react/chart-core`, `@tooark/vue/chart-core`, `@tooark/angular/chart-core`): the same component
  without the registration. `ArkChartElement` is the class both entries share; `ArkChart` extends it with the whole
  package, so a hand-made `customElements.define` of it works as before.
- `ark-data-view`: `rowIntent` (`(row) => intent | null`, JS property) highlights a record with the intent's `-soft`
  background and a 3 px stripe on the logical start of its row or card (in `-soft-fg`, 3:1 against the background in
  every intent and theme), under the selection; `rowIntentLabel` gives the text screen readers hear before the row
  header. Both are props of the React, Vue and Angular wrappers.
- `ark-code-block`: a read-only code block without an editor. The text comes from `code` and is never parsed as HTML;
  `line-numbers`, `highlight-lines` (as `<mark>`), `wrap`, `max-height`, `filename` and `copy` are opt-in, and a
  scrolling block joins the Tab order. Highlighting comes from the `highlight` property, a function returning
  `{ from, to, type }` ranges with the `--ark-syntax-*` roles, which the block draws with `textContent`. Wrappers
  `ArkCodeBlock` (React, Vue) and `ArkCodeBlockComponent` (Angular).
- `@tooark/code/highlight`: `createCodeHighlighter({ json, ... })` and `highlightCode(code, parser)` turn the lezer
  parsers the app installs into those ranges, with the same tag-to-role table the editor paints with, and without
  importing CodeMirror (`@lezer/highlight` only). `ArkSyntaxType`, `ArkCodeHighlightRange` and `ArkCodeHighlighter`
  live in `@tooark/tokens` and are re-exported by core.
- `@tooark/diagram`, a new side package with `ark-diagram`: nested zones, nodes and edges drawn in SVG from a
  `spec` JS property (`{ width, height, zones, nodes, edges }`, absolute coordinates in `viewBox` units), with
  edge labels, routes (`points`) and arrows, straight or in right-angle segments (`edge-routing`, or `routing` on an
  edge). `highlight` (`{ nodes, edges, zones, failedNodes, failedEdges }`)
  lights ids up, with an animated dot along each lit edge (none under reduced motion or with `no-flow`), or marks
  them as failed (danger color plus a badge or a dashed line, never color alone), and the rest fades.
  `interactive` turns the nodes into buttons with `aria-pressed` (one Tab stop, arrows to the nearest node,
  Home/End, Enter/Space select, Esc clears and is consumed only when there is a selection), and with
  `selectable-edges` (or `selectable` on an edge) the connections too, by the line or its label; the one selection is
  reflected in `selected` or `selected-edge` and announced by `ark-select` and `ark-hover` (`detail: { id, kind }`). Without it the
  diagram is one image (`role="img"`) described by a generated text (zones, nodes, connections and the highlight
  state) in `en`, `pt` or `es`. Colors come from `--ark-diagram-*` variables over the `--ark-color-*`
  tokens, a free `category` maps to `--ark-diagram-category-<name>`, and `theme` follows the page's
  `color-scheme` in pure CSS. The `spec` is treated as untrusted: text goes in as text, icons only as http(s),
  relative or `data:image/*` URLs. `createDiagram(container, options)` draws the same without the element. No
  third-party dependency. Out of this version: dragging, connecting, resizing, automatic layout, zoom and export.
- `@tooark/react/diagram`, `@tooark/vue/diagram` and `@tooark/angular/diagram`: wrappers of `ark-diagram` in subpath
  entry points, like the chart, code and wysiwyg ones (`@tooark/diagram` is an optional peer, `>=1.12.0`). `spec`
  and `highlight` go in as properties only when the reference changes; `ark-select` and `ark-hover` reach the
  handler only when they come from the diagram itself (the menu and the command palette emit `ark-select` too); the
  Vue wrapper writes `selected` and `selectedEdge` only when the app passes them, so a re-render keeps the user's
  selection.

### Changed

- `HTMLElementTagNameMap["ark-chart"]` is `ArkChartElement`, the class `ArkChart` extends without adding
  members, so code typed with `ArkChart` keeps compiling.
- `locale-json` replaces strings key by key over any `lang`, not only `custom`, as the Docs table already described:
  `lang="pt" locale-json='{"close":"Sair"}'` keeps Portuguese with one string of the app's, and the host keeps a valid
  language tag (`lang="custom"` is not one, and axe flags it). Without `lang`, the element's `locale-json` goes over
  the default of `setArkLocale()` (the strings given to `setArkLocale(lang, localeJson)` also work with any language
  now). Unknown keys, empty strings and invalid JSON are ignored; before, an invalid `locale-json` with `custom` threw
  while the element rendered.
- `ark-toggle` and `ark-slider` are form-associated custom elements. Inside a `<fieldset disabled>` they now follow
  the native rule: an outer fieldset disables them too, the first `<legend>` does not, and they leave the Tab order
  (the toggle stayed in it, and the slider's thumbs stayed after the fieldset was switched at runtime). Two visible
  effects: a `<label>` around the toggle (or with `for`) presses it, as it would a native button, and a label of the
  slider focuses its first thumb; both are listed in `form.elements`. Neither adds anything to `FormData`. A click
  inside them is cancelled when a wrapping `<label>` labels them, because Firefox would repeat it through the label
  (the toggle would flip twice).

### Fixed

- A drawn checkbox, radio or switch without `name` (the boxes inside `ark-data-view` and `ark-kv-editor`) keeps its
  state on a form `reset`, as before, and its hidden input, which the browser put back to the default, follows it
  again instead of disagreeing with the box.

## [1.11.0] - 2026-12-01

### Added

- `ark-toggle-group`, `ark-shape-picker` and `ark-color-swatches`: `name` puts the selection in the `FormData` of
  the enclosing form, which none of the three did (they are value pickers without a native field). The value is
  read when the form is submitted or `new FormData(form)` runs, one entry per pressed value on a `multiple`
  group, nothing while `disabled` or inside a `<fieldset disabled>`; a form `reset` brings back the `value` the
  element connected with, without `change`. No node is added to the host, so the entries come after the form's
  native fields, the elements are not in `form.elements` and only an ancestor `<form>` counts (no `form="id"`).
  Without `name` they stay out of the form, as before. `name` prop in the three wrappers. `GroupInForm` and `InForm` stories.
- `ark-accordion` and `ark-accordion-item`: `animated` animates the height of a section as it opens and closes,
  over `--ark-duration-default` and `--ark-ease-out` (nothing under reduced motion). `open`, `aria-expanded` and
  `ark-toggle` still change at once; a closing panel stays visible, without pointer events, until the height
  reaches the header, and a section rendered already open does not animate. On the accordion the attribute is
  written on every section. Without it sections open and close as before. `animated` prop in the three wrappers. `Animated` story.
- `ark-timeline`: `orientation="horizontal"` puts the items side by side, each marker above its content and the
  line running from one marker to the next; the host scrolls sideways when the items do not fit. Without the
  attribute the timeline is the column it was. `orientation` prop in the three wrappers. `Horizontal` story.
- `ark-otp-input`: `rows` spreads the boxes over at most that many lines (default 1, the single line it was), so a
  long code fits a narrow screen: `length="8" rows="2"` is two lines of four under the same single input, with
  paste, SMS autofill and the active box working as before. `length` now goes up to 24 (it stopped at 12).
  `rows` prop in the three wrappers. `Rows` story.
- `ark-toggle` and `ark-toggle-group`: `variant="chip"`. A chip is a pill that takes the soft color of its `intent`
  when pressed, the same button with `aria-pressed`; on the group the variant is written on every item, the strip
  background goes away and the chips wrap, which with `multiple` is a set of filters. `variant` prop in the three
  wrappers. `Chips` story.
- `ark-stepper` with `variant="dots"`: the label of a step, which the dots hide, shows as the browser tooltip when
  the pointer rests on it. The `title` goes on the `ark-step` host (`role="none"`), not on the button, where it
  would become a description and a screen reader would read the step twice; a `title` of yours on the step is kept.
- `ark-scheduler`: resting the pointer on an event shows its whole title, the time and the location, also when the
  block is too small for the text (a 15-minute event, a month cell). The text is the `title` of a body that fills
  the event button, for the same reason. `EventHoverText` story.

### Changed

- The placeholder text color (`--ark-color-fg-placeholder`) is darker on the light side and lighter on the dark
  side, the tones of `fg-muted`: 4.76:1 and 6.7:1 against `surface`, where it was 2.6:1 and 3.8:1. On an
  `ark-select` showing its placeholder that text is the option itself (axe flagged it, WCAG 1.4.3), and the same token
  colors the placeholder of `ark-input`, `ark-textarea`, `ark-combobox` and `ark-datepicker`, and the off icon of
  `ark-switch`. Set `--ark-color-fg-placeholder` yourself to keep the old tone. `PlaceholderAgainstSurface` story.

### Documentation

- Recipes in the READMEs (English and Portuguese) for three things that are compositions and not components: a
  "was this helpful?" pair of thumbs with `ark-toggle-group`, a stat tile with `ark-card` and `ark-badge`, and a
  "skip to content" link before `ark-nav`.
- Notes that were missing: the query attributes of `ark-data-view` (`page`, `page-size`, `sort`, `search`,
  `view`), `aria-label` on an `ark-slider` without a visible label, an `aria-label` for each of two
  `ark-pagination` on the same page, and the size of `ark-chart` (it needs a width in a container that shrinks to
  its content, and logs one ECharts warning when it renders inside a `display: none` parent).
- The Storybook Docs tables are now checked by the suite: every observed attribute of every element needs a
  description, type and default (`Core/Docs`).

### Fixed

- A closed overlay showed up in the page when its host carried a `display` utility of the app
  (`class="flex flex-col"` on an `ark-dialog`, `grid` on an `ark-command-palette`, `flex` on the
  `slot="content"` node of an `ark-tooltip`, which becomes the bubble): since 1.10.0 a utility of the app beats
  the library's rules, and the plain `display: none` of the closed host lost to it. `ark-dialog`, `ark-drawer`,
  `ark-command-palette`, `ark-menu`, `ark-popover` and the tooltip bubble now stay hidden while closed, and the
  app's `display` applies while they are open. `ClosedOverlaysStayHidden` story.
- `ark-data-view`: the `slot="empty"` and `slot="selection"` children were shown all the time when they carried a
  `display` of their own, which is the usual case: an `ark-empty` in `slot="empty"` (its own `ark:flex`) sat over the
  table with records in it, and a `flex` row of bulk actions showed with nothing selected. Both are now hidden
  until the list is empty or a row is selected. `SlotsStayHiddenUntilNeeded` story.

## [1.10.1] - 2026-11-29

### Changed

- `ark-calendar`, `ark-datepicker` and `ark-scheduler` hosts are `display: block`, and `ark-clock` is
  `display: inline-block` (`components.css`); `ark-wysiwyg-editor` and `ark-wysiwyg-viewer` too, through the
  package's own stylesheet. A custom element is inline by default, where `width`/`max-width` do nothing, so a
  `style="width"` or a `w-80` of the app on the host was ignored and the panel took the container's width. A
  `hidden` utility of the app still wins. Check hosts you had wrapped in a block only to size them.
- `ark-combobox`: a form `reset` goes back to the `value` of the HTML (the one the element connected with),
  without `change`, as on the other fields. Before, the reset kept the choice and only put its label back in the
  field.

### Fixed

- Form `reset` on `ark-input`, `ark-textarea` and `ark-select` emptied the field (or went to the first option)
  while the host's `value` attribute still said otherwise: the inner control had no default value. The attribute is
  now its `defaultValue`/`defaultSelected`, so the browser's own reset restores it, `FormData` is right at once
  and `autosize` refits. `FormReset` stories.
- Form `reset` on `ark-checkbox`, `ark-switch`, `ark-radio` and `ark-radio-group` reset the hidden input and
  left the drawn control as the user had set it (a box drawn checked while the form sent nothing). With `name` they
  now go back to the `checked` (the group to the `value`) they connected with, drawn and hidden input alike,
  without `change`, as the native controls do; the group is the one owner of the reset of its radios, and a
  control without `name` (the boxes inside `ark-data-view` or `ark-kv-editor`) is left to its component. A
  cancelled reset changes nothing. `FormReset` stories.
- `ark-datepicker` with `input`: a form `reset` emptied the text field while the value and the hidden input
  kept the date. It now goes back to the `value` of the HTML, field and panels included, without `ark-change`.
  `FormReset` story.
- `ark-slider` and `ark-toggle` inside a `<fieldset disabled>` kept working (arrow keys moved the thumb, a click
  toggled). Both now read the fieldset like the other controls: the slider through its hidden inputs, the toggle
  through the closest disabled fieldset (a toggle in the fieldset's first `<legend>`, which the browser exempts, is
  not special-cased, and it stays in the Tab order). Both dim by CSS while the fieldset is disabled.
  `FieldsetDisabled` stories.
- `ark-nav` with `variant="navbar"` or `tabbar` in a container narrower than the strip: Tab reached an item past the
  edge without the strip scrolling, so the focus ring was out of view (the stretched link of the item is absolute, and
  the browser does not scroll the strip for it). The focused item is now scrolled into view.
  `NavbarNarrowKeepsFocusVisible` story.
- `ark-tab` with `closable`: the close button sat inside the `role="tab"` (the host), a nested control for WAI-ARIA
  (`nested-interactive` and `aria-required-children` in axe). The button is now `aria-hidden` (it already was out of
  the Tab order); the Delete key and middle click keep closing. `ClosableButtonIsOutOfTheAccessibilityTree` story.
- Contrast (WCAG 1.4.3, measured with axe): the track labels of `ark-switch` (`labels`) go from `fg-muted` to
  `fg-soft` (3.2:1 to over 4.5:1 on the off track); the `soft` initials of `ark-avatar` with a custom `color` were
  the color itself over its soft background (2.3:1 to 3.6:1 for mid colors) and now darken on the light side and
  lighten on the dark side; the time of an `ark-scheduler` event drops its 90% opacity (4.0:1 on `danger` at
  11 px). `TrackLabelContrast`, `CustomColorContrast` and `EventTextContrast` stories measure the pairs.
- `ark-datepicker` in `mode="datetime"` (the default) without a `format` of its own: typing only the date (the
  `MM/DD/YYYY` part) and Enter discarded the text silently, with no value and no error. The date now takes the time
  the value had, or `00:00`. `DateOnlyEntryInDatetimeMode` story.

## [1.10.0] - 2026-11-28

### Added

- Documentation: routing `ark-navigate` through the app's router, in the wrapper READMEs: one `document` listener
  for every `ark-*` link (nav items, buttons, cards and breadcrumb items with `href`), with React Router and TanStack
  Router, Vue Router and Nuxt, and the Angular Router, plus the nav's `value` following the route. The root README
  points to them.
- `elements` entry in the wrapper packages (`@tooark/react/elements`, `@tooark/vue/elements`, the
  `@tooark/angular/elements` secondary entry): the same wrappers, each registering only its own element and its
  `dependencies`, so an app that imports every wrapper from it bundles only the elements it uses (about 22 kB for
  `ArkButton` against 481 kB from the main entry, with esbuild; 28 kB against 507 kB in a production `ng build`). The
  main entries keep registering every element on the first wrapper. The wrappers declare `sideEffects` (only the main
  entry file, which injects that registration); the Angular wrappers moved to `packages/angular/elements`, and the
  main entry re-exports them. `check-treeshake` runs on both entries of each wrapper package, `check:ssr` renders the
  `elements` entries, and `Integration/ElementsEntry` counts what each framework's wrapper registers from each entry.
- `registerTooarkElements(...classes)` in `@tooark/web-components`: defines the classes passed and, before each one, the
  elements it creates inside or coordinates, listed in a new static `dependencies` of the class (the datepicker's input,
  calendar and clock, the data view's controls, a container's items), so a page that defines elements by hand names only
  the ones it writes. Type `ArkElementClass`. `registerTooarkComponents()` is unchanged. `Core/RegisterElements`
  stories, one of them failing when a composite creates an element its `dependencies` do not list.
- `ark-otp-input`, new element: a one-time code field built on a single `<input autocomplete="one-time-code">` laid over
  `length` boxes (default 6), so pasting the whole code, the SMS suggestion of the phone keyboard and a screen reader
  all deal with one field. `type` (`numeric` or `alphanumeric`) filters what is typed (a pasted "123-456" becomes
  "123456"), `name` goes with the form and a form reset empties the boxes. Emits `ark-complete` with `{ value }`.
  Wrappers `ArkOtpInput` (React, Vue) and `ark-otp-input-wrapper` (Angular). Stories in `Core/ArkOtpInput`, `OtpInput` in
  the three wrapper stories.
- `ark-timer`, new element: a `role="timer"` that counts down from `duration` (or to an absolute `deadline`, for an app
  that keeps it in step with its server) and stops at zero with `ark-expire`, or counts up as a stopwatch. `running`
  (reflected), `start()`, `pause()`, `reset()`; `warn-at` turns the time to the warning color, and `announce-at` announces
  what is left at those milestones only, spelled out in the language. Emits `ark-tick` every second. New strings
  `timer`, `timeRemaining`, `timeUp` in en/pt/es. Wrappers `ArkTimer` (React, Vue) and `ark-timer-wrapper` (Angular).
  Stories in `Core/ArkTimer`, `Timer` in the three wrapper stories.
- `ark-slider`, new element: a slider on the WAI-ARIA pattern, with one `role="slider"` thumb or two (`range`, "low,high",
  the thumbs never cross), arrows, PageUp/PageDown, Home/End and drag with pointer capture. `min`/`max`/`step`, `label`,
  `show-value`, `marks` and a `format` JS property for the shown and read value (`aria-valuetext`); hidden inputs carry
  `name` to the form, and a form reset goes back to the HTML value. Emits `input` and `change` with `{ value }` or
  `{ values }`. New strings `rangeMinimum`/`rangeMaximum` in en/pt/es. Wrappers `ArkSlider` (React `onInput`/`onChange`,
  Vue) and `ark-slider-wrapper` (Angular). Stories in `Core/ArkSlider`, `Slider` in the three wrapper stories.
- `ark-stepper` and `ark-step`, new elements: a step indicator with navigation (`role="group"`). `value` is the
  current index; click, arrows, Home and End select with one tab stop, each step is named "Step 3 of 7: VPC" (plus its
  status) and the change is announced. `variant="dots"`, `orientation="vertical"` (with each step's children as a
  description), and opt-in `linear`, `controls` and `autoplay-ms` (play/pause, holds with the focus or the pointer
  inside, no autostart under reduced motion). Emits `change` with `{ value, previous }`, `ark-play` and `ark-pause`. New
  strings `steps`, `stepOf`, `stepCompleted`, `stepError`, `previousStep`, `nextStep`, `play`, `pause` in en/pt/es.
  Wrappers `ArkStepper`/`ArkStep` (React, Vue) and `ark-stepper-wrapper`/`ark-step-wrapper` (Angular, `(changed)`), which
  deliver only the element's own events. Stories in `Core/ArkStepper`, `Stepper` in the three wrapper stories.
- `ark-timeline` and `ark-timeline-item`, new elements: a list of events (`role="list"`/`role="listitem"`), each
  with a marker in the `intent` color (or a `slot="icon"` child), a `heading`, a `datetime` shown by an `ark-time`
  (`time-format`) and the children as the description; the line between the markers stops at the last item. Wrappers
  `ArkTimeline`/`ArkTimelineItem` (React, Vue) and `ark-timeline-wrapper`/`ark-timeline-item-wrapper` (Angular).
  Stories in `Core/ArkTimeline`, `Timeline` in the three wrapper stories.
- `ark-popover`, new element: an anchored panel of free content (a glossary entry with a link) on the Popover API
  (`popover="auto"`). The trigger of id `for` gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` and
  toggles it; the panel is a non-modal `role="dialog"` named by `label` or the trigger, the focus goes to its first
  focusable child when it opens by a click and back to the trigger on close, and Esc is consumed so a dialog around stays open. `side`
  flips when there is no room; `trigger="hover"` also opens it with the pointer, without moving the focus. Emits `ark-open`/`ark-close`. Wrappers
  `ArkPopover` (React `htmlFor`, Vue) and `ark-popover-wrapper` (Angular), which deliver only the element's own events.
  Stories in `Core/ArkPopover`, and the popover joins the overlay events scene of the three wrappers.
- `ark-tab-panel`, new element, opt-in: the panel of a tab strip, placed after the `ark-tabs` in the same container
  (or linked by `for` with the id of the strip). The strip shows the panel of the active tab and gives the others
  `hidden` (a `display` of the app on the panel does not show it), makes each one a `role="tabpanel"` named by its tab,
  points the tab at it through `controls` (the tab gets its own `controls` back when the panel leaves) and gives the
  active panel `tabindex="0"` when nothing inside takes the focus. Without panels the strip behaves as before.
  Wrappers `ArkTabPanel` (React `htmlFor`, Vue) and `ark-tab-panel-wrapper` (Angular, `display: contents`). `Panels`
  and `PanelLinkedByFor` stories, `TabPanels` in the three wrapper stories.
- `ark-toggle-group`: `orientation="vertical"` stacks the items in a column as wide as the widest, a vertical list of
  options; the group stays a `role="group"`. Without it the strip renders as before. `orientation` prop in the React,
  Vue and Angular wrappers. `GroupVertical` story, and `MoreOptInAttributes` in the three wrapper stories.
- `ark-checkbox` and `ark-radio`: `variant="card"` makes the host a card with a border and padding, painted with the
  intent's border and soft background while checked; `helper` reads as the description under the label and a click
  anywhere on the card toggles. `ark-radio-group` writes its `variant` on every radio, like `size` and `intent`. Without
  it nothing changes. Type `ArkChoiceVariant`, `variant` prop in the React, Vue and Angular wrappers. `Card` and `Cards`
  stories.
- `ark-card`: `slot="media"` puts an image or a video at the top, edge to edge, with the heading one row below; `href`
  (with `target`) adds a link stretched over the whole card, named by the heading, that emits `ark-navigate` under the
  rules of `ark-button`, while the header, actions and footer slots stay clickable above it. Without them the card
  renders as before. `href`, `target` and `onNavigate`/`@ark-navigate`/`(arkNavigate)` in the wrappers, which deliver
  only the card's own event (an `ark-button` inside also emits it). `Media` and `Linked` stories.
- `ark-progress`: `segments` splits the track into blocks, for N of M steps, and `variant="ring"` draws a ring with the
  value (or a `slot="center"` child) in the center; same role and ARIA, and an indeterminate ring turns like the
  spinner. Without them the bar renders as before. Type `ArkProgressVariant`, `variant` and `segments` props in the
  wrappers, hook `progress-ring`. `Ring` and `Segments` stories.
- `ark-badge`: `removable` adds a remove button at the end, named with the badge text (new string `removeItem` in
  en/pt/es), that emits `ark-remove`; removing the badge is up to the app. The badge now takes `lang`/`locale-json`.
  Without it nothing changes. `removable` and `onRemove`/`@ark-remove`/`(arkRemove)` in the wrappers, hook
  `badge-remove`. `Removable` story.
- `ark-breadcrumb`: `separator` (`slash` or `dot`) changes the glyph between the items, written on each item like
  `size`; without it the chevron stays. Type `ArkBreadcrumbSeparator`, `separator` prop in the wrappers. `Separators`
  story.
- `ark-select`: `lang` on an option (`ArkSelectOption`) is written on its `<option>`, so a label in another language
  than the page (the list of a language picker) is read with its own pronunciation (WCAG 3.1.2). Options without it
  render as before. `OptionLang` story.
- `@tooark/chart`: `resolveTokenColors(tokens, { theme?, element? })` returns the colors of `--ark-color-*` tokens
  in sRGB, ready for an ECharts `option`, so a series can carry a given intent (`palette="tokens"` hands the intents
  out in a fixed order). `null` outside the browser or without the tokens CSS on the page, `""` for a name that is
  not a token. The probe that `palette="tokens"` already used is now shared by both. Type `ArkTokenColorOptions`.
  `ResolveTokenColors` story.
- `ark-chart`: read-only `chart` property with the ECharts instance (`null` before the first render and while
  disconnected), for exporting the chart (`getDataURL()`, or `renderToSVGString()` with `renderer="svg"`) and the
  rest of the ECharts API without reaching for `echarts.getInstanceByDom`. `ChartInstance` story.
- `ark-textarea`: `max-rows` caps `autosize`: the field grows up to that many lines and then scrolls, also on the JS
  fallback used where `field-sizing` is missing. Without it `autosize` has no ceiling, as before. `maxRows` prop in
  the React, Vue and Angular wrappers. `AutosizeMaxRows` story, and `OptInAttributes` in the wrapper stories.
- `ark-switch`: `label-position="start"` puts the visible label (the children) before the track, and on a stretched
  host the track goes to the far end, the row of a settings screen. `helper` adds a hint below the label, as on
  `ark-checkbox` and `ark-radio`: it describes the track through `aria-describedby`, toggles like the rest of the host,
  and turns the host into a two-column grid (also without children, the hint next to the track). Hook
  `switch-helper`. Without the two attributes the markup is the same as before. `labelPosition` and `helper` props in
  the wrappers. `LabelPositionAndHelper` story.
- `ark-data-view`: `rowHeader` on a column (`ArkDataViewColumn`) renders its table cell as the row header
  (`<th scope="row">`, with the weight and alignment of a regular cell), so a screen reader announces which record a
  cell belongs to while moving across the other columns. It works with a custom `render` and in the three wrappers,
  and the reorder drop mark covers it too. Without it the table body has only `<td>`, as before. `RowHeader` story.
- `ark-button` and `ark-copy-button`: `soft-disabled` (JS `softDisabled`), disabled for the action only. The button
  stays in the Tab order and under the pointer with `aria-disabled="true"`, so an `ark-tooltip` around it opens on
  focus and hover and can say why the action is blocked, while click, Enter, Space and form submission (the implicit
  Enter included) do nothing. `disabled` cannot do this: on a form-associated element the browser removes the focus
  whatever the `tabindex`. On a link the `<a>` keeps `tabindex="0"` and gets `role="link"`, since it loses its
  `href`; a plain disabled link is unchanged. `disabled`, `loading` and a `<fieldset disabled>` win over it.
  `softDisabled` prop in the wrappers. `SoftDisabled` story.
- `ark-datepicker` with `input`: the field attributes go to the inner `ark-input`: `label` (the field's accessible
  name, which no attribute gave before), `helper`, `error`, `error-message`, `required` (native validation of the
  visible field), `readonly` (the popup does not open either), `size`, `rounded`, `autocomplete` and `aria-label`;
  `name` stays on the hidden input and `intent` still goes only to the panels. `full-width` makes the field fill the
  container. The popup is now anchored to the `<input>`, so with a label or a message it opens right below the field;
  without them the box is the same as before. Props in the three wrappers. `InputFieldAttributes` story.
- `ark-file-input`: refusals, all opt-in and outside `directory`. `strict-accept` applies `accept` to dropped files
  too (and to the picker's "All files" option), `max-size` (bytes) refuses larger files on both paths, and each
  reason emits one `ark-reject` with `detail: { files, reason }` (`"accept"` or `"size"`, type
  `ArkFileRejectDetail`) plus a notice in the list and in the announcement (new strings `typeNotAccepted` and
  `sizeExceeded` in en/pt/es); when nothing is left, the selection stays and no `change` is emitted. `transient`
  hands the files over in `change` and empties itself, without a list of its own, for upload on select. Without these
  attributes a drop outside `accept` is still accepted, as documented since 1.0.0. Props and the reject handler
  (`onReject`, `@ark-reject`, `(arkReject)`) in the wrappers. `RejectsAndTransient` story.

- `ark-accordion` and `ark-accordion-item`, new elements: sections that open and close. Each section builds its own
  header (an `<h3>`, or the level of `heading-level`, holding a `<button aria-expanded>` with `heading` as the text),
  a child with `slot="actions"` sits on the header row outside the button, and the other children are the panel, where
  they are; closed, the panel leaves the layout, the reading order and the Tab order. One section open at a time by
  default (the one that closes emits its own `ark-toggle`), `multiple` for several, arrows/Home/End between the
  headers, `variant` `outline`/`ghost`, and `size`, `intent`, `theme` and `heading-level` written on every
  section. Wrappers `ArkAccordion`/`ArkAccordionItem` (React, Vue) and `ark-accordion-wrapper`/
  `ark-accordion-item-wrapper` (Angular), each passing on only its own `ark-toggle`. Stories in `Core/ArkAccordion`
  and `AccordionEventsAreItsOwn` in the three wrapper stories.

- `ark-combobox`, new element: a field with search and a list for a value that must be one of the options (the
  `list` of `ark-input` only suggests). WAI-ARIA combobox: an `<input role="combobox">` with
  `aria-activedescendant` and a `role="listbox"` in the component's own anchored popover. Typing filters by label and
  description, case and accent insensitive (`mode="client"`, the default), and emits `ark-query` with `{ query }` on
  every key, the same event as `ark-command-palette` but without its debounce (`mode="server"` leaves the filtering
  to the app, with `loading`, the name `ark-data-view` uses); arrows, Enter (which does not submit the form while the list is open), Esc (consumed, so it does
  not close a dialog around) and the pointer pick; text that is not an option's label goes back to the chosen one when
  the focus leaves. `change` with `{ value, option }`, `clearable`, a hidden input for the form. Options carry a
  `description` (a second line, an e-mail) and `lang`. New string `resultCount` in en/pt/es. Wrappers
  `ArkCombobox` (React `onChange`/`onQuery`, Vue `@change`/`@ark-query`) and `ark-combobox-wrapper` (Angular
  `(changed)`/`(arkQuery)`). Stories in `Core/ArkCombobox` and `Combobox` in the three wrapper stories.

- `ark-breadcrumb` and `ark-breadcrumb-item`, new elements: a breadcrumb trail. The host is the `navigation` landmark,
  named by `label` or by the new `breadcrumb` string (en/pt/es); each item's children are its label and stay in place.
  With `href`, a stretched link named by them (as in `ark-nav-item`), and a plain click emits a cancelable
  `ark-navigate` with `{ href }` (modifier keys and `target="_blank"` stay with the browser). The current page
  (`current`, or the last item) has no link and carries `aria-current="page"`; the separators are the component's own,
  out of the reading order and out of the click. Wrappers `ArkBreadcrumb`/`ArkBreadcrumbItem` (React `onNavigate`,
  Vue `@ark-navigate`) and `ark-breadcrumb-wrapper`/`ark-breadcrumb-item-wrapper` (Angular `(arkNavigate)`), each
  passing on only the `ark-navigate` of its own items. Stories in `Core/ArkBreadcrumb` and `Breadcrumb` in the three
  wrapper stories.

### Changed

- `@tooark/web-components`, `@tooark/chart`, `@tooark/code` and `@tooark/wysiwyg` ship one file per module instead
  of a single `index.js`/`index.cjs`. In a single file every `static readonly tagName`, which the build writes as an
  assignment after the class, kept every element in an app bundle that imported one class: defining `ArkBadge` by
  hand carried about 389 kB minified, now about 8 kB (esbuild and Rolldown alike). Imports, exports, types and
  `registerTooarkComponents()` are unchanged, and the main entries of the wrappers still register every element (the
  `elements` entry, under Added, registers only the wrapper's own). A check in each package's build
  (`scripts/check-treeshake.mjs`) keeps a single export from pulling in the rest.
- Focus rings on the light side: `--ark-color-<intent>-ring` of `secondary`, `success`, `warning`, `danger`, `info`
  and `neutral`, and the generic `--ark-color-ring` (the focus of `ark-calendar`, `ark-clock`, `ark-scheduler` and
  other controls), contrasted from 1.57:1 to 2.89:1 with `surface`, below the 3:1 of WCAG 1.4.11. They take darker
  tones of the same Tailwind scales (3.67:1 to 4.92:1); `primary` and the dark side already passed and do not change.
  A brand that overrides the rings keeps its own colors. `Core/FocusContrast` check, which measures the eight rings
  on both sides.
- CSS: the library's utilities moved from the `utilities` layer to a sublayer of `components`
  (`components.ark-utilities`, after `components.ark-structure`, the structural rules of `components.css`). A Tailwind
  v4 utility of the app on an `ark-*` host (`hidden`, `w-full`, `p-0`, `items-start`) now beats the component's class
  for the same property in any import order; before, the stylesheet that loaded later won, and a lazy chunk with the
  library loaded it after the app. **Classes that did nothing on a host start to apply**, and so do the app's rules in
  `@layer components`: check hosts that carry layout or spacing utilities of yours. The library's own utilities still
  beat `components.css`, and unlayered CSS still wins in any order. `Core/AppUtilities` check.

### Fixed

- `ark-empty` with `heading` and `description`: replacing its text child after mount (React re-rendering a lone
  string child, a single interpolation in a Vue template on the raw tag, or `textContent =` from the app) sent its
  observer into an endless loop and froze the page, since 1.9.4. The same replacement removed the heading of
  `ark-card` and `ark-alert`, the dismiss button of `ark-alert` and the heading or the description of `ark-empty`.
  Those elements now put their own nodes back (the same nodes, not copies) and give the focus back to one of them
  that had it. `Core/OwnNodes` stories, with a sweep of every element that fails on a loop instead of hanging.
- `ark-checkbox`, `ark-radio` and `ark-switch` with a text label in their children, and `ark-dialog` and `ark-drawer`
  with a text body: replacing that text after mount (as above) removed the control and the hidden input that carries
  the form value, or the header with the title and the close button. They come back now, with the focus: a switch
  whose label changes on the click keeps the focus and the state, and the focused close button of an open dialog
  keeps it under the focus trap. `SwitchLabelChangeKeepsFocusAndState` and `DialogCloseButtonKeepsFocus` stories.
- `ark-button` with `href`, `loading` or `status`, `ark-nav-item` with `label` or `href`, `ark-menu-item` with
  `checked` and `ark-tab` with `dirty`: replacing their text label after mount removed the stretched link (the button
  stopped navigating), the spinner, the status icon, the nav label, the check mark or the unsaved dot. They come back
  now, and a focused link keeps the focus. `LinkButtonKeepsFocusAndHref` story.
- `@tooark/react`: every wrapper passes a lone string (or number) child to the element as a one-item list, so React
  updates the text node in place instead of replacing all the children through `textContent`; the own nodes of the
  element no longer leave the host at all (no popover closing, no nested element reconnecting). The README notes for
  framework integrations say which elements take loose text. `ReactLoneTextUpdatesInPlace` story.
- `ark-file-input`: a `reset` of the form (`form.reset()` or a `type="reset"` button) emptied the hidden input, which
  fires no event, so the list kept showing the files of before and the form submitted none. The list now follows,
  without `change`, as with `clear()`; a reset cancelled by the app changes nothing. `FormReset` story.
- `ark-chart` with `aria-label` (or `aria-labelledby`) and `option.aria: { enabled: true }`: the description ECharts
  generates (chart type, title, series and values) was written on the chart container, which inside the host's
  `role="img"` is never read, so a screen reader got the name only. The host is now described by that text through
  `aria-describedby` to a hidden copy the component keeps in sync (hook `chart-description`); an `aria-describedby` of
  the app wins, and without a name or `option.aria` nothing changes. The text follows ECharts' locale (English by
  default); the README shows how to write it in another language. `GeneratedDescription` story.

## [1.9.4] - 2026-11-26

### Fixed

- `ark-avatar`: an `aria-hidden` set by the app on an avatar with `name` (an avatar next to the written name, which
  should not be read twice) was removed on every update, so screen readers announced the name twice. The component now
  removes only the `aria-hidden` it wrote itself (a decorative avatar that gets a name); one the app sets, even with
  the same value, stays. `AppAriaHidden` story.
- `ark-empty`: the heading and the description were the last nodes of the host, so a screen reader read the icon,
  the content and the action before the title (WCAG 1.3.2). They are now the first nodes, also when a framework inserts
  a child before them later; the visual order, set by CSS, does not change. `ReadingOrder` story.
- `ark-radio-group`: removing `value` (or setting it to `""` or `null`) did nothing: the group adopted the checked radio
  again and the value came back, so an app could not clear the choice. It now unchecks every radio, without `change`,
  and the form no longer submits the group. A group without `value` from the start still adopts the radio marked
  `checked`. The Vue wrapper writes `value` only when the app passes one: Vue writes `value` on every render and turns
  `undefined` into a removal, which would now clear the user's choice in a group the app does not control; bind
  `value` on the raw tag in a Vue template only when there is one (README). `RemovingValueUnchecks` story, and
  `RadioGroupValue` in the React, Vue and Angular wrapper stories.
- Vue wrappers without a `value` prop cleared what the user had entered at every render of the wrapper (an error
  message that appears, a label that changes): the text of `ArkInput` and `ArkTextarea`, and the choice of
  `ArkSelect`, `ArkTabs`, `ArkCalendar` and `ArkShapePicker`. Vue writes `value` on every render, even unchanged, and
  turned the missing prop into an empty value. Every Vue wrapper with an optional `value` now writes it only when the
  app passes one; a controlled field still follows the prop, and removing it still clears. React and Angular only write
  a prop that changed and were not affected. `VueUncontrolledValueSurvivesRender` story.
- `ark-chart`: where `ResizeObserver` does not exist (jsdom and other test environments) the first `option` threw a
  `ReferenceError` and the `auto` theme lost its observer, although the engine already checked for it. The element now
  renders without following its size there. `WithoutResizeObserver` story.
- `ark-chart` and `createChart` with `palette="tokens"`: gauge and radar texts and lines kept the gray of ECharts'
  light theme, unreadable on the dark side (gauge labels at 2.4:1 and the value at 1.6:1 on `surface`, a light track,
  light radar bands). They now follow the tokens like the axes (labels, names, ticks and title in `fg-muted`, the value
  in `fg`, track and radar lines in `border`, radar bands in `surface-muted`); colors set in the `option` still win.
  `TokensPaletteGaugeAndRadar` story.
- Documentation: the README did not say that the order of the stylesheets decides between a Tailwind v4 utility of
  the app and a component class on the same `ark-*` host (both use the `utilities` layer, and same-named layers
  merge, so the later stylesheet wins; the lazy chunk the README suggested for bundle size inserts the library's CSS
  after the app's). The coexistence note now says to import `styles.css` first, in the entry, and points to the
  important modifier for a single class.

## [1.9.3] - 2026-11-24

### Fixed

- `trapFocus`: a focused control that becomes `disabled` while a dialog, drawer or palette is open (a field during a
  submit, a `<fieldset disabled>`, a control a component disables on its own such as the carousel arrow on the last
  slide), or that goes `inert`, hidden or loses what made it focusable, dropped the focus on `<body>`, where Esc no
  longer reached the overlay until a Tab. The focus now goes to the panel. `LostFocusGoesToThePanel` and
  `DisabledFocusedFieldKeepsTheDialogUsable` stories.
- `trapFocus`: the 1.9.2 recovery of a focused element that left the page had two defects. It went to a control (the
  initial focus, else the first focusable), and an Enter repeated during a submit activated it: it closed the dialog
  through the header button, cancelled the confirmation or submitted the form. The focus now goes to the panel, and
  only an element lost in a popover on top (the button of a toast) gives it back to the control it came from. And it
  relied on `focusout`, which Firefox and WebKit do not fire when the focused element leaves the page, so it only
  worked in Chromium; the trap now also observes the removal. `FocusedElementRemovedStaysInTheDialog` now expects the
  panel.
- `trapFocus`: focus coming back to an overlay whose last focused element is still there but cannot take it (a
  confirmation closing over a dialog whose field is `disabled`) went to the header's close button, where the next
  Enter closed the dialog. It now stays on the panel, and so does escaped focus with neither that element nor the
  initial focus left, instead of going to the first focusable (the same close button).
  `ConfirmationOverADisabledFieldKeepsTheDialogOpen` story; `EscapedFocusReturnsWhereItWas` now expects the panel.
- `trapFocus`: with one overlay swapped for another, closing the second lost the focus to `<body>` when its opener was
  the panel of the first (a click on its text focuses the host, and in WebKit a click on a native `<button>` does
  too): the search for who opened the first started at the parent of that panel and skipped it. It now starts at the
  panel. The same happened when the button that swapped them became `disabled` in the same step, which in Chromium
  drops the focus of an `ark-button` on `<body>` before the second opens: a `returnTo` on `<body>` now counts as none,
  and the element focused when the trap activates is used. `SwappedDialogReturnsFocusToTheOpener` story;
  `ReactDialogSwapKeepsFocus` now also disables the button.
- `trapFocus`: Esc pressed with the focus on `<body>` while a dialog, drawer or palette is open (after a `blur()` of
  the app, or a click on the text of a toast, whose popover is on top of the trap) never reached the overlay until a
  Tab. The trap on top now hands that Esc to its container, as if the key had been pressed inside (a `persistent`
  dialog still stays open), unless the app already cancelled it or a light-dismiss popover is open (a menu), which the
  browser closes with it. A capture listener of the app on `window` or `document` that does not cancel the original
  also sees the one handed over. `EscapeReachesTheOverlayWithFocusOnBody` story.

### Changed

- `trapFocus` (`@tooark/core`): focus that loses its element inside the container (removed, `disabled`, hidden) goes to
  the container, where 1.9.2 took a removed one to the initial focus. Focus that escapes no longer falls back to the
  first focusable: it comes back to the last element focused inside, to `initial` only when that one left the
  container, else to the container. A test that expects a field to have the focus after removing the focused element
  gets the dialog, drawer or palette itself.
- `trapFocus`: Esc with the focus on `<body>` now closes the dialog, drawer or palette on top, also after a `blur()` of
  the app. Cancel the key to keep it open, or use `persistent`.

## [1.9.2] - 2026-11-24

### Fixed

- `ark-dialog`, `ark-drawer` and `ark-command-palette` kept mounted and closed through a prop in React lost the
  focus to `<body>` instead of returning it to the opener: a footer button with a synchronous `onClick`, a save
  that closes after an `await`, the form's submit (Enter in a field), a state change outside an event. `open`
  changes inside the commit, the trap returned the focus to the opener right there, and React, at the end of the
  commit, refocused the element that had the focus before it (the button inside the overlay on its way out), which
  then disappeared. `trapFocus` now returns the focus in a microtask, after the commit.
  `ReactOverlayClosedByPropReturnsFocus` story.
- `trapFocus`: a dialog opened on top of another left the one underneath usable. The trap treated every open
  popover as a popover on top of it, the dialog below included, so focus sent there stayed there and a click on one
  of its buttons went through (closing it with the other still open). The container of a trap underneath no longer
  counts, for the focus or the pointer: the focus comes back, and the click is the scrim click of the dialog on
  top. `DialogBelowIsNotOnTop` story.
- `ark-dialog` and `ark-drawer` opened by a prop in React: the focus went to the field, back to the opener and
  to the field again (the 1.9.1 fix brought it back), with `focusin`/`focusout` firing twice on both. With one
  dialog opening another it stayed on the button of the one underneath, behind the new dialog, and Esc then closed
  the one underneath and left the new one open. The trap, the initial focus and `ark-open` now come one microtask
  after `open` changes, after the commit, in `ark-command-palette` as well: the focus goes to the field once.
  `ReactOverlayOpenedByPropFocusesField` and `ReactStackedDialogs` stories.
- React, Vue and Angular wrappers of dialog, drawer, command palette and menu: `onOpen`/`onClose` (`@ark-open`,
  `(arkOpen)`...) also fired for the events of any overlay inside the element, because `ark-open` and `ark-close`
  bubble and the wrapper passed them on without looking at the target. An `ark-menu` that closed inside an
  `ArkDialog`, or a closable tab asking to close, called the dialog's `onClose`, and an app that answers it with
  `setOpen(false)` closed the dialog; one dialog inside another closed both. The handlers now only get the events of
  their own element, and `onClose` of the tabs wrapper only the `ark-close` of its own tabs. The raw tags are
  unchanged: the events still bubble, so a listener on the element checks `event.target`.
  `ReactOverlayEventsAreItsOwn`, `VueOverlayEventsAreItsOwn` and `OverlayEventsAreItsOwn` (Angular) stories.
- React, Vue and Angular wrappers of split pane, carousel, nav, nav group, tree and data view: the same defect as
  the overlays above, in the other elements that hold app content. `onResize` of an `ArkSplitPane` was called by
  the `ark-resize` of another split pane inside one of its panels, with the inner sizes (an app that saves
  `detail.sizes` saved the wrong ones); `onSlideChange` by a carousel inside a slide; `onToggle` of an
  `ArkNavGroup` by the `ark-toggle` of an `ArkTree` inside the group. `onResize`, `onSlideChange`, `onCollapse`,
  `onToggle` of the nav group, and the handlers of the tree and the data view now only get the events of their own
  element. `onNavigate` of the nav still receives the items' events, by design, and `onInput`/`onChange` of
  `ArkInput` are still the native events, which a control of your own in `slot="prefix"`/`slot="suffix"` also
  sends (the READMEs now say so). `ReactContainerEventsAreItsOwn`, `VueContainerEventsAreItsOwn` and
  `ContainerEventsAreItsOwn` (Angular) stories.
- `trapFocus`: an overlay closing over another one whose opener left the page with the close (a confirmation that
  deletes the row its button was in) left the focus on `<body>` with the overlay underneath still open: Tab
  brought it back, but Esc never reached the dialog. The focus now goes into the overlay underneath (where it was
  before, else its initial focus). With no overlay underneath it still ends on `<body>`, like a native `<dialog>`;
  the READMEs say where the app picks the destination. `OpenerGoneFocusGoesToTheDialogBelow` story.
- `trapFocus`: removing the focused element from an open dialog, drawer or palette (the "remove" button of a
  row, gone with the row) left the focus on `<body>`, and Esc no longer closed the overlay until a Tab brought the
  focus back. The active trap now brings it back inside (its initial focus, else the first focusable). An element
  still on the page that the app blurred is left alone. `FocusedElementRemovedStaysInTheDialog` story.
- `ark-datepicker` with `input` and `mode="date"`: after picking a day the focus was lost to `<body>` instead of
  returning to the field. The picker focused the field while handling the calendar's `ark-change`, and the
  calendar, which redraws right after emitting it, took the focus back to the chosen day inside the popup on its
  way out. The field is now focused after the calendar is done. `InputMode` story.
- `ark-split-pane`: the `sizes` setter threw with `undefined` or `null` (`value.map`). `ArkSplitPane` from
  `@tooark/vue` without the `sizes` prop logged "Failed setting prop" on every mount, and in React taking the prop
  away after it had a value raised an error. Both values now remove the attribute.
  `EverySetterTakesAnAbsentProp` story, which checks every setter of every element.
- `trapFocus`: when the element that gets the focus back can no longer take it (the button of a dialog that
  closed when it opened the next one), the focus goes to the `returnTo` of the trap that contained it instead of
  `<body>`. Closing the second dialog of a swap now lands on the button that opened the first, in both DOM orders.

### Changed

- `trapFocus` (`@tooark/core`): the release function returns the focus to `returnTo` one microtask later instead
  of synchronously, and only when the focus is still inside the container or on `<body>` (an app that moved it
  elsewhere while closing keeps its choice). Code that reads `document.activeElement` right after releasing a trap,
  or right after `close()` on a dialog, drawer or palette, has to wait a microtask (`await Promise.resolve()`).
- `ark-dialog`, `ark-drawer` and `ark-command-palette`: `ark-open` and the initial focus come one microtask after
  `open` changes (`show()`, the `open` property or attribute), as they already did for an overlay inserted open.
  Code that reads the focus or expects the event right after `show()` has to wait a microtask. What does not
  change: `data-ark-state`, the top layer and `ark-close` are still synchronous, opening and closing in the same
  step still emits `ark-open` before `ark-close`, a field the app focuses right after opening keeps the focus, and
  the focus returns on close to the element that had it when `open` changed.
  `OpenSettlesAfterTheCurrentStep` and `ReactOverlayKeepsTheAppFocus` stories.

## [1.9.1] - 2026-11-23

### Fixed

- `ark-dialog` and `ark-drawer` opened by a prop in React (already mounted, `open` going from `false` to `true`)
  ended with the focus on the header's close button instead of the field. The overlay opens inside the commit and
  focuses its field, React then refocuses the element that had the focus before the commit (the opener), and the
  focus trap answered with the first focusable of the panel. `trapFocus` now brings escaped focus back to where it
  was: the last element focused inside the container, else `initial`, else the first focusable. The same goes for
  any other way the focus leaves and comes back (an `ark-menu` that closes, the app calling `focus()`). It only
  showed with a focused opener (a real click or Enter), so the suite did not catch it.
  `ReactOverlayOpenedByPropFocusesField` and `EscapedFocusReturnsWhereItWas` stories.
- `trapFocus`: a popover on its way out through `closePopover` no longer holds the focus as a popover opened on top
  of the trap (it still matches `:popover-open` during the exit animation). With one dialog closing and another
  opening in the same step, focus sent back into the closing one (React refocusing the button that made the swap)
  stayed there and was lost to `<body>` when it disappeared; it now goes to the open dialog. Pointer events on the
  closing popover still reach it, as before. `ReactDialogSwapKeepsFocus`, `FocusLeavesTheClosingDialog` and
  `ClosingDialogOnTopKeepsThePointer` stories.
- `ark-dialog` and `ark-drawer`: the initial focus skipped an `ark-checkbox`, `ark-radio`, `ark-file-input` or
  `ark-kv-editor` at the top of the body and went to the footer (to the close button without one). The choice left
  out every node marked `data-ark-chrome`, meant for the overlay's own header, and the control those components
  draw carries the same mark. Only the header of the dialog or drawer itself is left out now. A body whose first
  focusable is some other component's own control (the dismiss button of an `ark-alert` above a form) gets the
  focus there too: put `autofocus` on the field to choose. `InitialFocusOnDrawnControls` story.

## [1.9.0] - 2026-11-23

### Added

- `ark-button-group`: new element. The host is the `role="group"` and the app's `ark-button` children stay in
  place. Joined by default (one outline: the outer corners follow `rounded`, each button overlaps the previous one
  by 1 px, and the variants without a border get a divider in the text color), `spaced` separates them by the gap of
  the `size`; `orientation` (`horizontal`/`vertical`), `full-width`, `label` (the `aria-label`). `variant`,
  `intent`, `size`, `rounded`, `theme` and `disabled` on the group apply to every button and win over the
  button's own attribute while the group has them (the Vue and Angular wrappers always write a default on the
  button); what a button had comes back when the group loses the attribute or the button leaves. No event of its
  own. A split button is this group plus an `ark-menu` (`SplitButton` story, README example). Hook `button-group`.
- `ark-radio-group`: new element. The host is the `role="radiogroup"` and the app's `ark-radio` children stay in
  place, forming one group by being in that host, with or without `name`. `value` is synced with the checked radio
  (setting it checks without emitting `change`), and the group emits a single `change` with `detail: { value }`.
  `label` (own legend, `aria-labelledby`), `helper`, `error` and `error-message` (`aria-describedby`,
  `aria-invalid`), `orientation` (`vertical`/`horizontal`), `required` (`aria-required`), and `name`, `size`,
  `intent`, `theme` and `disabled` for every radio. Hooks `radio-group`, `radio-group-label`,
  `radio-group-helper` and `radio-group-error`.
- `ArkButtonGroup` and `ArkRadioGroup` in `@tooark/react` and `@tooark/vue`, `ArkButtonGroupComponent`
  (`ark-button-group-wrapper`) and `ArkRadioGroupComponent` (`ark-radio-group-wrapper`) in `@tooark/angular`, the
  raw tags' JSX typing, and the types `ArkOrientation`, `ArkButtonGroupStyleOptions` and
  `ArkRadioGroupStyleOptions` in `@tooark/core`.

### Changed

- `ark-radio`: inside an `ark-radio-group` the siblings are the radios of that host instead of the radios with the
  same `name`. Outside a group nothing changes.
- `ark-button`: reads `data-ark-group-pos` and `data-ark-group-dir`, written by `ark-button-group`, to square its
  inner corners and draw the divider. Without them it renders as before.

## [1.8.0] - 2026-11-23

### Added

- `ark-button`: `variant="soft"`, the intent's soft background with its text color (the look of the default
  `ark-badge`). The border is transparent at rest and takes the intent's border color on hover, so the box has the
  size of the other variants. Before, `soft` was not a variant and the button fell back to `solid`: an app that
  already wrote `variant="soft"` now gets the soft look. `ArkStyleVariant` (`@tooark/tokens`) gains `"soft"`.
  `Soft` story, with the contrast of the seven intents in both themes checked by axe.
- `ark-tree`: `icons` (opt-in). `files` draws the component's own outline icons on the nodes without a
  `slot="icon"` (a folder on branches, open while expanded, a file on leaves); `none` hides every icon, the app's
  `slot="icon"` included, and leaves only the names. Without the attribute nothing changes: a node shows only the
  icon the app gives it, and mounting about 2,200 open nodes takes the same time as before (147 ms, measured
  without the accessibility tree; 231 ms with `icons="files"`).
- `ark-tree-item`: `icon` (`folder`, `file`, `none`) names the built-in icon of one node, with or without
  `icons` on the tree; `iconElement` and the `tree-item-icon` hook (`data-ark-icon` says which icon is drawn).
- `ark-tree`: `icon-color`, an intent (the token, so it follows the brand override and the theme), `current` (the
  tree's text color) or a CSS color, written to `--ark-tree-icon-color` on the host. The built-in icons default to
  `fg-muted`; the app's own `slot="icon"` takes the color only while the attribute is present.
- `ark-tree-item`: `--ark-tree-icon-size` (14 / 14 / 16 / 18 / 20 px for `xs` … `xl`), so icons follow the tree's
  `size`: the built-in ones use it and an app icon reads it (`width: var(--ark-tree-icon-size)`).
- `icons`, `iconColor` and `icon` on the tree wrappers of `@tooark/react`, `@tooark/vue` and `@tooark/angular`, and
  on the raw tags' JSX typing; `ArkTreeIcons` and `ArkTreeItemIcon` types in `@tooark/core`.
- `ark-input`: `list` is mirrored onto the inner `<input>`, so a `<datalist>` on the page offers its suggestions.
  `list` prop on `ArkInput` (React, Vue) and `ArkInputComponent` (Angular), and on the raw tag's JSX typing.
- `ark-button`: `form` (the id of a form the button sits outside of, as on a native `<button form>`) is a prop of
  `ArkButton` (React, Vue) and `ArkButtonComponent` (Angular), and of the raw tag's JSX typing. The attribute already
  worked on the element; see the fix below for the property.

### Fixed

- `ark-checkbox`: a mouse click in the middle of a checked box toggled it twice (`change` with `false`, then `true`)
  and left it checked, and from `indeterminate` it ended unchecked. The click lands on the glyph, the redraw removes
  that `<svg>` from the DOM, and the host's own click handler no longer found it inside the box. The handler now
  reads the event path. Clicks on the edge of the box, on the label and the Space key were not affected, nor were
  `ark-radio` and `ark-switch`, which now read the event path too. `GlyphClickTogglesOnce` story.
- `ark-button`: `form` only had a getter. React 19 assigns a prop as a property when the element defines it, so
  `<ArkButton form="id">` threw ("Cannot set property form … which has only a getter") and unmounted the tree. The
  property now has a setter that writes the attribute (`null`/`undefined` remove it).
- `ark-dialog`, `ark-drawer`: inserted already open (a framework that renders the overlay only while it is open, with
  the elements registered), the initial focus went to the close button when the first field of the body was an
  `ark-input`, `ark-select` or another `ark-*` field. The focus was chosen in the overlay's `connectedCallback`,
  before its children connected and built their native controls. The focus trap and the initial focus now wait for
  the same microtask as `ark-open`. Opening after mount was not affected.
- `ark-card`: stretched to a taller row (a grid of cards, a height on the host), the host split the extra height among
  its rows, so the title moved down (87 px in a 372 px card) and the footer row grew. A card with a heading, a header,
  actions or a footer now keeps its title at the top. A body made of a single child takes the extra height (it used
  to get only a share of it) and the footer sits at the bottom; a body of several children stays together at the top
  with the extra below. A body-only card renders exactly as before, and so does any card that is not stretched.
  `Stretched` story.
- `ark-card` with `wrap-actions`: on a page that sets `overflow-wrap: anywhere`, the inherited value reduced the
  minimum width of the title to one character, so the own `h2` became one letter per line. The `h2` now sets
  `overflow-wrap: break-word`, which breaks a word that does not fit without changing the minimum width.
- `ark-textarea` with `autosize`: `rows` was ignored (`field-sizing: content` drops it), so `rows="4"` rendered one
  line. An explicit `rows` is now the minimum height. Without the attribute `autosize` still starts at one line.
  The bulk mode of `ark-kv-editor`, which asks for `rows="4"`, now opens with those four lines.
- `ark-menu`: `align="end"` right-aligned the group labels and any free content. Chromium maps the `align` attribute
  of every HTML element to `text-align`; the host now sets `text-align: start`.
- `ark-alert`: a `slot="action"` that is not on the first line (placed after a paragraph, or after text that wrapped
  in a narrow alert) kept the negative offset that centers it on the first line and covered 3 px of the line above.
  The host now measures where the action landed and drops the offset there, so the action moves 4 px down in that
  case; on the first line nothing changes.
- `@tooark/react`: a boolean `aria-*` prop (`aria-pressed={true}`) reached the element as an empty attribute, an
  invalid ARIA value, because React 19 writes booleans on custom elements as present or absent. Every wrapper now
  passes those as `"true"`/`"false"`, as React does on native elements.

### Changed

- README: `slot="actions"` of `ark-card` is a single container (two children with that slot share one cell and
  overlap), as the drawer's section already said; `flex-wrap: wrap` on the `ark-toggle-group` host wraps the options
  in a narrow container; `ark-alert` states where the action lands by its place in the DOM.
- README: why only a single body child of a stretched `ark-card` takes the extra height, with the structure that
  pins the footer; a "Bundle size" note under Getting started (one registration for every element: a wrapper
  from `@tooark/react` adds about 415 kB minified in 1.7.0; per-element entry points are a planned, opt-in
  improvement).

## [1.7.0] - 2026-11-22

### Added

- `ark-pagination`: new element. The host is the `role="navigation"`; it renders the range summary (`31–40 of 134`),
  an optional page-size select (`page-sizes`, an `ark-select`) and the page strip with previous, next, ellipses and a
  constant number of items (`siblings` around the current page). `page`, `page-size` and `total` are the source of
  truth: a click rewrites `page`, emits `ark-page-change` with `detail: { page, pageSize, pageCount }` and announces
  the page; changing the page size keeps the first visible item on screen. `disabled`, `size`, `intent`, `lang`.
  `ArkPagination` wrappers for React, Vue and Angular (`ArkPaginationComponent`, with `ariaLabel`).
- `ark-data-view`: new element, a collection of records shown as a real `<table>` or as a list of cards. `rows` (your
  objects, kept by reference) and `columns` are JS properties; a column picks a field (`key`, dotted paths included),
  where it shows (`show`), how it sorts (`sortable`, `compare`), its place in the card (`cardRole`, `cardSpan`,
  `cardLabel`) and its content through `render`, which returns a DOM node (an `ark-avatar`, two lines of text) or a
  text, never HTML; `cardRender` draws a whole card body. `view="auto"` (the default) shows cards while the component
  itself is narrower than `breakpoint`, `table` and `cards` pin one; the selector in the corner rewrites `view`
  (`ark-view-change`) and `no-view-selector` hides it while `view` keeps deciding. `mode="client"` searches, sorts
  and pages `rows`; `mode="server"` only publishes the query in `ark-query-change`
  (`{ page, pageSize, sort, search, reason }`) and shows what the app hands back, with `total` and `loading`. With
  nothing else set it is a plain table with the view selector; everything else is opt-in: `searchable`, `page-size`
  (composes `ark-pagination`), `selectable` (checkboxes, select all with a mixed state, `selected`,
  `ark-selection-change`, and a `slot="selection"` for bulk actions that shows only while something is selected),
  `reorderable` (a handle per record: pointer drag with a drop mark and auto-scroll near the edges of the scrolling
  area, arrow keys, and a move menu on click with up, down, to start and to end, the alternative to dragging;
  `ark-reorder`) and `clickable` (focusable rows and cards, `ark-row-click`). Slots `toolbar`, `selection` and
  `empty`: the component's own nodes fit around your children, also when a framework adds one later, so the tab
  order follows the visual one. `ark-render` (does not bubble) follows every redraw of the content.
- `ark-data-view` wrappers with the cell content in each framework's own terms, same result in all of them: React
  `ArkDataView` (generic over the record type, `<ArkDataView<User> … />`) draws a column's `render` and `cardRender`
  as JSX through portals, re-run on every render, so `columns` needs no `useMemo`; Vue `ArkDataView` takes the scoped
  slots `#cell-<key>` and `#card` (or a column `render` returning VNodes), teleported into the cells and reactive;
  Angular `ArkDataViewComponent` takes `<ng-template arkDataViewCell="<key>" let-row>` and
  `<ng-template arkDataViewCard let-row>` (`ArkDataViewCellDirective`, `ArkDataViewCardDirective`), checked with the
  component that declares them. Plain HTML/JS returns a DOM node from `render`.
- `@tooark/core`: the `ArkDataView*` types (`ArkDataViewColumn`, `ArkDataViewRow`, `ArkDataViewSort`,
  `ArkDataViewQuery`, the event details, `ArkDataViewStyleOptions`), `ArkPageChangeDetail`,
  `ArkPaginationStyleOptions`, and 25 strings in `ArkLocale` (en/pt/es) for both elements (`pagination`,
  `previousPage`, `nextPage`, `pageNumber`, `pageOf`, `perPage`, `rangeOf`, `viewMode`, `viewTable`, `viewCards`,
  `sortBy`, `sortAscending`, `sortDescending`, `sortedBy`, `sortCleared`, `selectAll`, `selectRow`, `selectedCount`,
  `clearSelection`, `reorder`, `movedTo`, `moveUp`, `moveDown`, `moveToStart`, `moveToEnd`); a `locale-json` without
  them falls back to English.
- `ark-nav`, `ark-nav-item` and `ark-nav-group`: app navigation in three presentations, `sidebar` (default: a column
  where `slot="header"` for the logo, `slot="footer"` for the avatar and the collapse button stay pinned to the ends
  and only the items scroll between them), `navbar` (a horizontal bar, no visible scrollbar) and `tabbar` (mobile
  bottom tabs, icon above the label). The sidebar collapses (`collapsed`, reflected) to an icon rail, header and
  footer centered, the labels visually hidden but still naming the links and a `title` on each item, or, with
  `collapsible="hidden"`, to the logo and the expand button alone; `collapsible` also adds the component's collapse
  button (new `collapse`/`expand` strings in `ArkLocale`, en/pt/es), whose click emits `ark-collapse`; `collapsed` on
  the navbar turns the items icon-only.
  Each item is a real stretched `<a href>` (Ctrl+click and new tab work; `aria-current="page"` when `current`) or a
  `role="button"` without `href`, emits a cancelable `ark-navigate` for SPA routing, and takes `slot="icon"` and
  `slot="trailing"`; `value` on the nav marks the current item by its `value` or `href`. Groups have a heading from
  `label`, `expandable` with `open` and `ark-toggle`. Widths come from `--ark-nav-width`/`--ark-nav-rail-width`. React,
  Vue and Angular wrappers (`ArkNav`, `ArkNavItem`, `ArkNavGroup`) and hooks `nav`, `nav-toggle`, `nav-header`,
  `nav-footer`, `nav-item`, `nav-item-link`, `nav-item-label`, `nav-item-icon`, `nav-item-trailing`, `nav-divider`,
  `nav-group`, `nav-group-heading`.
- `heading-level` (1–6) on `ark-card`, `ark-dialog`, `ark-drawer` and `ark-empty`: the component's own title
  (`heading`, or the `label` of dialog and drawer) takes that level so it fits the page outline; without it, or outside
  1–6, the defaults stay (`h2`, and `h3` in `ark-empty`). Changing it swaps the node in place, keeping its id (so
  `aria-labelledby` still points at it), classes and test hooks. `headingLevel` on the React, Vue and Angular wrappers,
  `ArkHeadingLevel` in core. `Core/Headings` story.
- `ark-card`: `wrap-actions` (opt-in, CSS only). Actions that do not fit beside the title wrap into more lines, flush
  right, and the card's own `h2` never gets narrower than its longest word, instead of the title being squeezed to
  nothing or to one letter per line. A `slot="header"` still shrinks as before (a title truncated with an ellipsis
  keeps truncating) and takes the same floor with `min-width: auto` on the element; a single word wider than the card
  widens the title column, so break it in the content. Without the attribute the card renders as before.
  `wrapActions` on the wrappers. `WrapActions` story.
- `ark-button` with `href`: `download` reaches the stretched `<a>` (empty keeps the URL's file name, a value names
  the file, a `blob:` URL saves generated content), and a plain click emits a cancelable `ark-navigate`
  (`detail: { href }`, `ArkButtonNavigateDetail`) before the browser follows the link, as `ark-nav-item` does, so an
  SPA calls `preventDefault()` and routes. Modifier keys, the middle button, a `target` other than `_self`,
  `download` and a click the app already cancelled stay with the browser, so code that intercepts the click itself
  keeps working. `download` and `onNavigate` (React), `download` and `@ark-navigate` (Vue), `download` and
  `(arkNavigate)` (Angular). `LinkNavigateAndDownload` story.
- `ark-switch`: children become a visible label, the pattern `ark-checkbox` already has.
  `<ark-switch>Email alerts</ark-switch>` lays the host out as a row with the track first (flex order, no node moves),
  names the switch from the text through `aria-labelledby` (the host gets an id when it has none) and toggles on a
  click on the text, while a link or control inside the label keeps its own behavior and a disabled switch ignores
  it. `aria-label` and `label` still take precedence for the name. A switch without children gets no class and no
  layout, as before. The React, Vue and Angular wrappers now pass children. `ChildrenAsLabel` story; the new wrapper
  props are covered by `ReactNewAttributes`, `VueNewAttributes` and the Angular `NewAttributes` integration stories.
- `ark-menu-group`: new element. Groups `ark-menu-item`s under a label (`role="group"`): `label` renders the
  component's own heading at the start of the host and names the group through `aria-labelledby` (without it, an
  `aria-label` on the host names it). The menu's arrows, Home and End cross groups as if the items were loose, a choice
  inside a group still comes out once as the menu's `ark-select`, and `size`/`theme` are propagated from the menu, also
  to a group added later. `ArkMenuGroup` (React, Vue), `ArkMenuGroupComponent` (`ark-menu-group-wrapper`, Angular),
  `ArkMenuGroupStyleOptions` in core; hooks `menu-group` and `menu-group-label`. `Groups` and `GroupSizes` stories.
- `ark-code-editor`: `max-height` (CSS length, opt-in). Above it the content scrolls inside the editor with the
  gutters, as in a file view; without it the editor grows with its content, as before. Below `min-height` the minimum
  wins, as in CSS, and `single-line` ignores it. `maxHeight` on the element, the `maxHeight` option and
  `setMaxHeight()` in the `createCodeEditor` engine. `MaxHeight` story.
- `setArkLocale(lang, localeJson?)` (opt-in): the language of every component without its own `lang`, one call per
  app instead of a `lang` on each element. Mounted components redraw at once (one that was out of the DOM during the
  change redraws on its next connect) and an element's own `lang` still wins. It takes the tag as the app has it
  (`pt-BR`), `custom` with the app's strings as an object or JSON (invalid JSON throws at the call) and `null` to go
  back to English; `<html lang>` is never read. The `@tooark/wysiwyg` editor follows it too: the setting lives in
  `@tooark/tokens` on a `globalThis` symbol, so the ESM and CJS builds and the side packages share it. The
  datepicker's default field format follows the default language as it follows `lang`. `getArkLocale()` and
  `observeArkLocale(onChange)` read and watch it; core re-exports the three, and so do the React, Vue and Angular
  packages, next to `toast`. Without the call nothing changes. `DefaultLocale` (every tag that observes `lang`) and
  `DefaultLocaleRules` stories, plus the `MenuGroupAndLocale` integration stories in the three frameworks.
- `--ark-syntax-*` tokens (`keyword`, `string`, `number`, `property`, `comment`, `atom`, `punctuation`, `invalid`):
  the code editor's syntax colors as `light-dark()` pairs in `tokens.css`, outside `@theme`, with the values the
  editor already used. `ark-code-editor` reads them with those values built in as fallbacks, so nothing changes until
  an app overrides one, and an app can color a `<pre>` of its own with them. `SyntaxTokens` story.
- `ark-chart`: `palette="tokens"` (opt-in). The ECharts theme is built from the page's `--ark-color-*` tokens on the
  side `theme` resolves: series in the intents (primary, info, success, warning, danger, neutral), text, axes and
  legend in `fg`/`fg-muted`, grid lines in `border`, tooltip in `surface-raised`, and a transparent background instead
  of the built-in dark theme's opaque one. Each color is read through a probe (the tokens are `light-dark()`) and
  converted to sRGB on a 1×1 canvas, since most tokens compute to `oklch()`, which ECharts does not parse. A theme
  toggle re-reads them, `option.color` still wins, and without the tokens CSS on the page it falls back to the default
  palette. `resolvedPalette` on the element; the `palette` option, `setPalette()` and `resolvedPalette()` in the
  `createChart` engine; `ArkChartPalette`. `TokensPalette` story.
- `ark-time`: new element, date and time through `Intl` with no dependency. `datetime` takes an ISO string with a
  zone, a local time without one (read in the local zone) or a date alone (counted in calendar days); the property also
  takes a `Date` or milliseconds. `format="relative"` (default: "3 minutes ago", "yesterday") updates itself at the next
  point the text changes and stops out of the document or with the tab hidden; `date`, `time` and `datetime` are
  absolute. The content is the component's own `<time datetime>`, with the full date as `title` unless the host has
  one. The language is `lang` (any tag, `pt-BR` included, straight to `Intl`), else `setArkLocale()`'s, else `en`.
  `ArkTime` (React, Vue), `ArkTimeComponent` (`ark-time-wrapper`, Angular), whose `datetime` also takes a `Date` or
  milliseconds; `ArkTimeFormat` and `ArkTimeStyleOptions` in core; hooks `time` and `time-value`. Stories
  `Core/ArkTime` and the `ReactTime`, `VueTime` and Angular `Time` integration stories.
- Wrappers for the side packages in subpath entry points, so ECharts, CodeMirror and Tiptap only reach the apps that
  import them: `@tooark/react/chart`, `/code` and `/wysiwyg` (`ArkChart`, `ArkCodeEditor`, `ArkWysiwygEditor`,
  `ArkWysiwygViewer`), the same in `@tooark/vue`, and the Angular secondary entries `@tooark/angular/chart`, `/code`
  and `/wysiwyg` (`ark-chart-wrapper`, `ark-code-editor-wrapper`, `ark-wysiwyg-editor-wrapper`,
  `ark-wysiwyg-viewer-wrapper`). The side packages are optional peers of the wrapper packages (`@tooark/chart` and
  `@tooark/wysiwyg` `>=1.0.0`, `@tooark/code` `>=1.6.0`, so upgrading a wrapper package alone raises no peer conflict),
  and the main entries do not import them (`check:ssr` fails if any other dist file mentions them; `typesVersions`
  keeps the subpaths resolvable under `node10`). Object and function props go in as properties only when the reference
  changes, and a controlled code or wysiwyg editor keeps its cursor when the value or JSON its change event delivered
  comes back. Importing a React subpath also types the raw tag's JS properties in JSX (`option`, `value`,
  `extensions`, `variables`, `completions`, `formatter`, `uploadFile`; the wysiwyg `content` stays on the wrapper,
  since React types `content` as the `<meta>` text attribute). `ReactSidePackages`, `VueSidePackages` and the Angular
  `SidePackages` integration stories, and `typecheck/side-packages.tsx` in the React build.
- `ark-tree` and `ark-tree-item`: new elements, a declarative tree. Nested `ark-tree-item`s stay where the app puts
  them; each item's own row is the `treeitem`, a flat tree for assistive tech with `aria-level`, `aria-setsize` and
  `aria-posinset` set explicitly (the host is `role="none"`, so no child is moved or wrapped). Simple by default: no
  `selection` only navigates, expands and activates; `single` selects and activates on a row click, `multiple` toggles
  rows, and `checkboxes` (with `multiple`) checks through boxes, with `propagate` to descendants and `mixed` parents
  (disabled descendants keep their state; children loaded later under a checked parent arrive checked). `value` (one
  value in `single`, a JSON list in `multiple`) and JS `values` follow the selection both ways. `lazy` and `loading`
  for on-demand children. WAI-ARIA keyboard: one tab stop, arrows, Home/End, typeahead, `*`, Enter activates, Space
  selects or checks, and collapsing a branch that holds the focus brings it to the collapsed item. Events on the
  tree: `ark-toggle`, `ark-selection-change`, `ark-activate`. `ArkTree`/`ArkTreeItem` (React, Vue),
  `ArkTreeComponent`/`ArkTreeItemComponent` (`ark-tree-wrapper`, `ark-tree-item-wrapper` with `display: contents`,
  Angular), `ArkTreeSelection` and the style options in core; hooks `tree`, `tree-item` and its parts. Known limit: a
  control in `slot="trailing"` is a sibling of the treeitem and axe flags `aria-required-children`, so the trailing is
  meant for badges, and the trailing becomes the row's description (`aria-describedby`) so a badge is read with the
  row. Measured with about 2,000 open nodes: under a second to mount, about 3.5 s while Chromium's accessibility tree
  is active (the row chrome is built before it enters the DOM, which halved that). The tree stories run axe as an
  error. `Core/ArkTree` and the `ReactTree`, `VueTree` and Angular `Tree` integration stories.

### Changed

- The Vue and Angular wrappers of `ark-calendar`, `ark-clock`, `ark-datepicker` and `ark-scheduler` no longer write
  `lang="en"` when the app passes no `lang`, as React and every other wrapper already did, so these components follow
  `setArkLocale()`. The strings stay the same English, but the element carries no `lang` attribute, like the raw tag:
  a `[lang="en"]` selector or an E2E assertion on it no longer matches, and screen readers read those strings in the
  language the page declares (pass `lang`, or call `setArkLocale()`, to keep the two in step).
- The Storybook suite now runs the Angular wrappers too (`Integration/Angular Wrappers`): they are JIT-compiled from
  source (the Storybook Vite config turns on legacy decorators for them) and mounted in a zoneless application, next
  to the React and Vue integration stories. `pnpm check:ssr` also renders the React and Vue `ArkDataView`.
- Portuguese accents fixed in the Storybook stories (docs descriptions and demo texts) and in source comments,
  including the JSDoc of the React and Vue wrappers that reaches the editor tooltip and the published `.d.ts`. Text
  only: no attribute, event, test id or locale string changed.
- Dependencies: `@tooark/motion` depends on `motion` ^14.14.0 (was ^14.1.0), `@tooark/wysiwyg` on `@tiptap/*`
  ^3.34.0 (was ^3.31.4), and the packages that use `tslib` on ^2.9.1 (was ^2.8.1). Minor and patch releases of
  those libraries; the suite passes on them. The dependency tables of the package READMEs match their manifests
  again.

### Fixed

- `ark-input`, `ark-select`, `ark-file-input`, `ark-textarea`, and `ark-checkbox`/`ark-radio` with `helper`: stretched
  to a taller row (a flex row with the default `align-items: stretch`, or a grid row), the host split the extra
  height among label, field and message, so the label floated and the box moved down. With a visible label or
  message, the extra height now goes below the message, so everything sits where it would on its own, and
  `ark-textarea` grows between label and message instead (also when the host is given a height; with `autosize` it
  keeps measuring its content and the extra height goes below, like the others). A field with neither label nor
  message renders exactly as before (an input next to a taller button stays centered), and fields that are not
  stretched measure the same. `StretchedRow` story in `Core/Alignment`.
- `lang` with a region (`pt-BR`, `es-419`, `en_US`, any case) fell back to English, because `resolveLocale` and the
  wysiwyg toolbar labels only knew `en`, `pt` and `es`. The base language now picks the table, so the values of
  `<html lang>` and `navigator.language` work without mapping: a page that passed `lang="pt-BR"` and got English now
  gets Portuguese. A language without a table still falls back to English, `custom` is unchanged and the wrapper props
  stay typed as `ArkLang`. `Core/I18n` story.

## [1.6.1] - 2026-10-16

### Fixed

- `ark-button`: Enter in a text field of a form submits it through the first `type="submit"` `ark-button`, as with a
  native submit button. The browser never makes a custom element the form's default button, so a form whose only
  submit control was an `ark-button` did not submit on Enter when it had two or more text fields (a login form), and
  with a single field it submitted without going through the button (its `click` listeners and the `loading` block
  were skipped). Enter now takes the click path (`click` listeners, `preventDefault()`, then `requestSubmit()` with
  validation): a native submit button in the form keeps the role, a `disabled` or `loading` default button blocks
  the submission, and an Enter already cancelled by the app or a component, a `textarea`, IME composition and
  Ctrl/Alt/Meta+Enter are left alone. Such forms now submit on Enter, as they would with a native submit button; an
  app that worked around it by calling `requestSubmit()` on Enter should drop that code (or cancel the keydown) so
  the form is not submitted twice. `EnterSubmitsForm` and `EnterSubmitRules` stories, plus `ReactEnterSubmitsForm`
  with the React wrappers.
- `ark-datepicker`: Enter in the field applied the typed text but always cancelled the key, so a form never
  submitted from it. With the popup closed and a valid (or empty) entry, Enter now applies the text and goes on to
  the form, as `<input type="date">` does; an invalid entry (which reverts) or an open popup still keeps the Enter.
  `EnterSubmitsForm` story.

### Changed

- `@tooark/motion` depends on `motion` ^14.1.0 (was ^13.5.0). Motion 14.0 only removed internal APIs; the re-exported
  primitives (`animate`, `hover`, `inView`, `press`, `scroll`, `spring`, `stagger`) are unchanged. The dependency
  tables of the `@tooark/motion` and `@tooark/wysiwyg` READMEs now match their manifests.

## [1.6.0] - 2026-10-13

### Added

- `ark-code-editor`: opt-in `extensions` (a JS property; the `extensions` option and `setExtensions()` of the
  `createCodeEditor` engine; type `ArkCodeExtension`) adds the app's own CodeMirror extensions after the package's.
  This covers a grammar the package does not ship, such as one `@codemirror/language-data` loads by file name (with
  `language` left at `text`; it is highlighted with the package's syntax colors), a gutter such as blame
  (`Prec.high` puts it before the line numbers), or decorations such as search hits. A new value reconfigures the
  same editor, keeping text, history and selection, and the same reference does nothing. The extensions also come
  back when the element is recreated after moving in the DOM, which a one-off `view.dispatch` from the app would
  lose. Without it the editor is unchanged. An `Extensions` story shows a code viewer: a grammar from outside the
  package, a blame gutter and highlighted search hits.

## [1.5.0] - 2026-10-01

### Added

- `ark-file-input`: opt-in `directory` (attribute and JS property) picks a whole folder. The hidden input gets
  `webkitdirectory` plus `multiple`, so a browser without folder selection (older mobile ones) falls back to choosing
  the folder's files; a folder dropped on the zone is read to the end, subfolders included; the list becomes one
  summary line (new hook `file-input-summary`) and `change` carries `detail: { files, paths }`, with the `paths`
  property giving the path of each file from the folder name down. New strings `chooseFolder`, `dropFolderHint`,
  `noFolder` and `fileCount` (`ArkLocale`, en/pt/es; a `locale-json` without them falls back to English) and a
  `directory` prop on the React, Vue and Angular wrappers. Without it the field picks files as before.
- `@tooark/react`: every wrapper's props type takes React's DOM attributes and handlers (`id`, `style`, `title`,
  `tabIndex`, `aria-*`, `onClick`, `onKeyDown`, ...), as `ArkButtonProps` already did. The wrappers always forwarded
  them to the element; only the types refused them, so `<ArkCheckbox onClick={...} />` no longer needs the raw tag.
  Props the wrapper defines win over the React ones of the same name (`onChange` stays the element's `CustomEvent`),
  and wrappers of elements without content still take no children. Types only, no runtime change; a type-check step
  in the package build (`typecheck/`) pins it.

### Changed

- The Storybook site (<https://tooark.com/web-components/>) is titled `Tooark Web Components` instead of `Storybook`:
  `manager-head.html` swaps the name the manager writes on every navigation and `scripts/storybook-title.mjs` rewrites
  the static `<title>` after `storybook build`.
- `ark-checkbox` and `ark-radio`: the README documents, and an `InsideOuterLabel` story pins, that a `<label>` wrapped
  around the element names the drawn control and toggles it once per click (no behavior change).
- READMEs: the Angular notes (root and package) state that only the inputs reach the element, since an `id`, `class`,
  `style` or `data-*` written on the `<ark-*-wrapper>` tag stays on the wrapper, and the React section of the root
  README mentions the typed DOM attributes.

### Fixed

- `ark-clock` wrappers (React, Vue, Angular) and the `ark-clock` JSX typing: `localeJson` (a JSON string) was missing,
  so a standalone clock with `lang="custom"` could not get its `hours`/`minutes`/`seconds` labels through a wrapper.
- `ark-file-input`: a folder dropped on the zone is no longer taken as a file (the browser hands it over as an empty
  `File` that cannot be read). It is left out, the files dropped with it are kept, the list shows the new
  `foldersNotAccepted` string (`ArkLocale`, en/pt/es; hook `file-input-rejected`) and the announcement carries it; a
  drop of folders alone keeps the selection and emits no `change`.
- `ark-file-input`: a long file name is cut with an ellipsis instead of overflowing the drop zone of a narrow field (a
  phone screen); the list was as wide as its longest name, so the truncation of its items never applied.

## [1.4.0] - 2026-09-29

### Added

- `ark-command-palette`: opt-in `hint`, the message shown instead of `noResults` while the search field is empty (a
  palette that starts with no items), and `busy` (attribute and JS property), an async search in progress: with no
  visible option the message becomes the new `searching` string (`ArkLocale.searching`, en/pt/es; a `locale-json`
  without it falls back to English) and the hidden listbox gets `aria-busy`. `hint` and `busy` props on the React, Vue
  and Angular wrappers. Without them the palette shows `noResults` as before.
- `ark-avatar`: opt-in `variant="solid"` (`ArkAvatarVariant` in core) fills the background with `primary` (initials
  in `primary-fg`) or with `color` (white initials); `soft` stays the default. `variant` prop on the three wrappers.
- `ark-checkbox` and `ark-radio`: opt-in `helper`, a hint below the label that describes the control through
  `aria-describedby` (the host becomes a grid: the box, then the label and the hint stacked); when free children name
  the control the hint is `aria-hidden`, so it stays out of the name. New hooks `checkbox-helper` and `radio-helper`,
  `helper` prop on the three wrappers. Without it the host keeps its flex layout.
- `ark-drawer`: a `slot="actions"` container joins the header row between the title and the close button, centered on
  the title line and sticky with the header; the title reserves the actions' width (measured with a `ResizeObserver`),
  and with the slot the header is rendered even without `label`. New hook `drawer-actions`. A drawer without the slot
  renders as before.

### Changed

- Every README (root and packages, English and Portuguese) gains a Help & Security section pointing to `SUPPORT.md`
  and `SECURITY.md`, and a Support section with the GitHub Sponsors and Ko-fi links.
- Every section heading of every README starts with an icon, the root README's included.

## [1.3.0] - 2026-09-28

### Added

- `ark-mark`: four more shapes, `cross`, `pentagon`, `moon` and `asterisk` (ten in all), with their localized names
  (`shapeCross`, `shapePentagon`, `shapeMoon`, `shapeAsterisk` in en/pt/es); `ARK_MARK_SHAPES` lists the ten.
- `ark-shape-picker`: opt-in `shapes` (comma-separated, or `all`) picks which shapes are offered and in what order;
  `shapes` prop on the React, Vue and Angular wrappers.
- `ark-kv-editor`: opt-in `valueField` JS property (`ArkKvValueField`/`ArkKvValueFieldContext` in core), a function
  that creates each row's value cell in place of the `ark-input`, for a field with `{{variable}}` autocomplete such as
  a single-line `ark-code-editor`. Secret rows keep the password field, returning `null` keeps the `ark-input` in
  that row, a row whose type or padlock changes gets a new cell, and Enter (when the field does not cancel it) or
  `ark-submit` in the last row adds a row. Without it the editor renders and behaves as before. `valueField` prop on
  the three wrappers.
- `@tooark/react`: every wrapper forwards `ref` to its `ark-*` element (`forwardRef`, typed as the element class), so
  `ref.current?.show()` or `focus()` work from the app; the wrapper's own listeners and properties keep working, and
  a React 19 callback ref that returns a cleanup gets the cleanup on unmount.
- `ark-code-editor` and `ark-wysiwyg-editor`: `aria-label` names the editable content (the `role="textbox"`), also as
  the `label` engine option (plus `setLabel` in `@tooark/code`).
- `@tooark/angular`: every wrapper exposes the `ark-*` element it renders as `element`, typed as the element class,
  for its methods and properties; the view children a few wrappers had (`editorRef`, `alertRef`…) stay.
- `ark-chart`: `aria-label`/`aria-labelledby` make the host a `role="img"` with that name (unless the app gave it
  a `role`); without them nothing changes.
- E2E hooks on the side packages that had none: `ark-chart` (`data-ark="chart"` on the chart container) and the
  wysiwyg editor (root, `-toolbar`, `-content`) and viewer (root, `-content`), with `testid` as `data-testid`.

### Fixed

- Every `ark-*` element: a JS property assigned before `registerTooark*()` (a framework binding `rows`, `options`,
  `option`, `value` or `content` to the raw tag before registration) stayed an own property of the node, shadowed
  the class setter after the upgrade and never reached the element; the elements now re-apply every such property
  through its setter when they connect.
- `ark-dialog`, `ark-drawer`, `ark-command-palette`, `ark-menu`, `ark-tooltip`: an overlay upgraded already open (an
  `open` attribute in server-rendered HTML registered later, or `open` assigned before registration) opened
  before `connectedCallback` and dispatched `ark-open` synchronously, before the listeners attached while mounting;
  it now opens in `connectedCallback`, with `ark-open` in a microtask.
- `ark-wysiwyg-editor`: assigning `colors`/`highlights` a JSON string (what React 19 and Vue assign when the template
  writes the attribute) removed the attribute and fell back to the default palette; the setter now takes the string
  like the attribute.
- `@tooark/react` `IntrinsicElements`: `ark-code-editor` gains `size`, `single-line` and `mark-unknown-variables`,
  `ark-chart` and the wysiwyg tags gain `testid`, `ark-shape-picker` gains `shapes`.

### Changed

- `ark-shape-picker` offers all ten `ark-mark` shapes by default (it offered six); set `shapes` to keep a subset,
  e.g. `shapes="circle,square,triangle,diamond,star,hexagon"` for the previous six.
- `@tooark/react`: the wrappers are `forwardRef` components, so their declarations are
  `ForwardRefExoticComponent<Props & RefAttributes<Element>>`; JSX usage and the `Ark*Props` types are unchanged.
- README: the `ark-code-editor` section covers 1.2.0's scoped variables and single-line field; a note on the
  attributes mirrored on the host (`placeholder`, `aria-label` on `ark-input` and the fields built on it) and the test
  queries that find only the control; the side packages and `@tooark/motion` READMEs show how to use them in React,
  Vue and Angular without a wrapper.
- Storybook `Integration/Framework Props` also checks `ark-chart`, `ark-code-editor` and the wysiwyg tags, and new
  stories assign every property of every tag, and `open` on the overlays, before the element is registered.
  `pnpm check:ssr` checks that each Angular wrapper's `element` queries its own tag.
- The dependency tables of every package README list the 1.3.0 ranges.

## [1.2.2] - 2026-09-28

### Changed

- `@tooark/motion` depends on `motion` `^13.4.4` (was `^13.4.0`); its README dependency table follows.
- The root README lists every package with its npm version, downloads and install command.
- Development dependencies updated (Angular 21.2.24, React 19.3, Vue 3.5.43, Vite 8.3.1, Rollup 4.63.5, CodeMirror
  state/view, `@types/node`); the published code does not change.

## [1.2.1] - 2026-09-28

### Fixed

- `@tooark/code` declares the CodeMirror versions it really needs: `@codemirror/view` `>=6.27` (the Ctrl+M /
  Shift+Alt+M tab-focus toggle the README documents needs `setTabFocusMode`, 6.27, and `variables` needs
  `outerDecorations`, 6.23) and `@codemirror/commands` `>=6.6` (the `toggleTabFocusMode` binding). With `>=6`, an
  older copy installed without a warning and those features failed at runtime; the other peers stay at `>=6`.

## [1.2.0] - 2026-09-28

### Added

- `@tooark/code`: opt-in scoped variables and a single-line field; an editor without the new options behaves
  exactly as before (`variableKeys` alone still only completes).
  - `variables` (`ArkCodeVariable[]`: `{ key, scope?, intent?, value? }`) paints each `{{key}}` with the intent's soft
    colors, also inside JSON strings, as a single span with `data-key`/`data-scope`/`data-intent` for CSS overrides
    (`data-ark="code-editor-variable"` for E2E); a variable with `scope` or `value` gets a hover tooltip, and the
    completion shows the scope as detail and the value as info. The scope is free-form and the precedence between
    scopes stays with the app. Needs `@codemirror/view` 6.23 or later.
  - `mark-unknown-variables` paints a `{{key}}` found in neither `variables` nor `variableKeys` as `danger` with a
    wavy underline.
  - `single-line` turns the editor into a one-line field at the height of the controls of the same `size` (no
    gutters or active line, Enter emits `ark-submit`, pasted line breaks are removed, Tab leaves, Ctrl/Cmd+F stays
    with the browser); `size` (`xs` … `xl`, default `md`) also scales the font and side padding in the regular editor.
  - Engine: `setVariables`, `setMarkUnknownVariables`, `setSingleLine`, `setSize` and the `onSubmit` option; completion
    keys also accept `$` (`{{$guid}}`).
- `@tooark/tokens`: `ARK_SIZE_CSS` and `ARK_INTENT_SOFT_CSS`, JS mirrors of `--ark-size-*` and of each intent's
  `-soft`/`-soft-fg` colors for `var()` fallbacks.

### Changed

- `@tooark/code` depends on `@tooark/tokens` 1.2.0 (the new mirrors are its fallbacks); the dependency tables of
  every README list the 1.2.0 ranges.
- Storybook `Code/ArkCodeEditor`: the docs page groups every attribute, property, event and method by topic with
  its type and default, each story is a preset of the same controls, "Show code" prints the HTML and JS for the
  story's args, and the Playground calls `format()`/`focus()` and logs `change`, `ark-submit` and
  `ark-format-error`.

## [1.1.0] - 2026-09-25

### Added

- `HTMLElementTagNameMap` entries for every `ark-*` tag in `@tooark/web-components`, `@tooark/chart`,
  `@tooark/wysiwyg` and `@tooark/code`, so `document.querySelector("ark-dialog")` and `createElement` return the
  element class without a cast.
- `@tooark/react`: `ArkButtonProps` extends `React.HTMLAttributes<HTMLElement>` (typed `onClick`, `onFocus`, `id`,
  `style`, …); the `IntrinsicElements` typings also cover `ark-chart`, `ark-wysiwyg-editor`, `ark-wysiwyg-viewer`
  and `ark-code-editor`.
- `@tooark/vue`: typed `testid` prop on every wrapper and a typed `click` emit on `ArkButton`.
- Wrapper props and events that only the element had: `ark-toaster` `lang` (also in `ArkToasterStyleOptions`) and
  the toast action event (React `onAction`, Vue `@ark-toast-action`, Angular `(arkToastAction)`), `ark-scheduler`
  `localeJson`, `ark-file-input` `error`, `ark-textarea` `wrap`, and Angular `ariaLabel` on the select, checkbox,
  radio, switch, avatar, color-swatches, shape-picker, button, copy-button and toggle wrappers.
- `ark-clock` reads `locale-json` (so `lang="custom"` works), and `ark-datepicker` forwards it to the clock.

### Changed

- The `ark-open` of a dialog, drawer or command palette that is already open when it connects is dispatched in a
  microtask, so listeners attached while mounting receive it.
- `@tooark/vue` `ArkMenuItem`: `checked: false` now renders an unchecked checkbox item, as in React and Angular;
  leave `checked` out for a plain item.

### Fixed

- React 19 and Vue assign props as properties once the elements are registered: every getter without a setter
  threw in React (`<ArkButton type="submit">`, `value` of clock, datepicker, command-item, menu-item, tab and
  toggle, `side`/`mode` of the drawer, `date` of the scheduler, …) and was silently dropped by Vue, so a Vue
  submit button did not submit. Every property named after an observed attribute now reflects it; lists (`events`,
  `colors`, `sizes`, `rows`) accept the JSON string a wrapper passes; `open` on `ark-menu` and `ark-tooltip` set
  before the element is in the DOM opens it on connect.
- Importing the packages during server-side rendering (Next, Nuxt, any Node without a DOM) threw
  `HTMLElement is not defined`: elements extend a base that is an empty class outside the browser,
  `registerTooark*()` is a no-op there, and CI now imports every build and renders the React and Vue wrappers to
  string.
- `@tooark/web-components` exported only 22 of its 41 element classes.
- `@tooark/react`: the `IntrinsicElements` typings did not apply with `@types/react` 19 (every `ark-*` tag was
  TS2339); `autofocus` and `spellcheck={false}` on `ArkInput`/`ArkTextarea` were inverted by React 19; the calendar,
  datepicker, carousel and toaster wrappers dropped `id`, `style`, `data-*` and `aria-*`; `onOpen` of an overlay
  rendered open was never called.
- `@tooark/vue` and `@tooark/angular`: the button and copy-button wrappers defaulted `intent` to `"primary"`, so
  `variant="danger"` rendered primary; `ark-button` also accepts `variant="neutral"`.
- `@tooark/angular`: `(arkOpen)` of an overlay rendered open was never emitted (also with SSR hydration);
  `ArkCommandItemComponent` did not work inside `ArkCommandPaletteComponent`; `ArkKvEditorComponent` reset `rows`
  (discarding the user's edits) whenever any other input changed.
- `ark-menu-item`: removing `checked` (React sets it to `undefined`) left a checkbox item instead of a plain one.
- `ark-wysiwyg-editor`: changing `toolbar`, `lang`, the palettes or `uploadFile`, or moving the element in the DOM,
  discarded what had been typed.
- `ark-toaster`: toasts beyond `max-visible` were dropped instead of waiting in the queue; they now wait, with their
  timer paused, and show up as others leave.
- `ark-tooltip`: the pointer can reach and rest on the bubble without closing it (WCAG 1.4.13); leaving closes it
  after a 100 ms grace period instead of immediately.
- `ark-datepicker` inline: `name` submits the value with the form and `disabled` blocks the panels.
- `ark-scheduler` emits `ark-range-change` when the view changes, not only when navigating.
- `ark-kv-editor`: the value field follows the type the row's select shows when the row has no `type`.
- `ark-calendar` and `ark-scheduler` announce the period through the shared announcer instead of an `aria-live` on
  the header, which sat inside the title button's name and was rebuilt on every render.
- `@tooark/motion`: `arkStaggerEnter`/`arkReveal` read `--ark-duration-*`, `--ark-ease-*` and
  `--ark-motion-distance` from the page before falling back to the JS mirrors.
- `@tooark/chart`: `createChart` honors `autoResize` (it was ignored), and an `option` set before `ark-chart` is
  connected no longer initializes ECharts on a detached, zero-width container.
- `@tooark/core`: `resolveLocale(lang)` no longer requires the second argument.
- Documentation (READMEs, API comments) aligned with the code after an audit: what each wrapper's handlers receive
  (the `detail` for calendar, clock, datepicker, carousel and scheduler), installing `@tooark/web-components` (and
  `@tooark/core` for `toast`) next to a wrapper with pnpm, the E2E hook names (`calendar-day`, the datepicker
  composition), the variables `tokens.css` really defines, the chart theming (ECharts light/dark, no tree-shaking
  promise), and many defaults, keyboard details and JS members.

### Security

- `ark-wysiwyg-editor`: with `uploadFile` set, `<img>`/`<video>` in pasted HTML became nodes without the URL
  allowlist (`blob:` and `data:` sources got into the document); pasted media now needs an allowed `src`, and an
  unsafe `poster` is dropped. Non-media files pasted or dropped are refused with `ark-wysiwyg-upload-error`
  (`unsupported-type`) instead of being ignored.

## [1.0.1] - 2026-09-20

### Fixed

- `ark-wysiwyg-editor`: toolbar buttons no longer take focus from the editor on mouse click, so the selection
  stays visible while formatting and a key pressed right after a click reaches the editor, not the button
  (Tiptap restores focus only on the next frame). Keyboard access through the toolbar is unchanged.
- `ark-carousel`: a `next()`/`prev()` or arrow click in the same frame as the mount was undone by the deferred
  initial positioning (it went back to `start-index`), which let the smooth scroll finish on its own and fire a second
  `ark-slide-change`. The initial positioning now starts from the current index, and the pending frame is cancelled
  when the element is removed.
- `ark-toggle-group`: removing `disabled` from the group re-enabled items that were disabled on their own, because
  the group marked every item as disabled by it. An item already disabled keeps its own `disabled`.
- `ark-toaster`: every new toast rebuilt the whole stack, so keyboard focus on a toast's button was dropped to the
  page (contrary to the documented behavior) and a toast leaving the stack lost its exit animation. Rendering is now
  incremental: existing cards stay, only the new card is created (at the top) and dismissed ones are removed. Changing
  a host attribute (`position`, `rich-colors`, `close-button`, `lang`, `testid`) still rebuilds the cards.

## [1.0.0] - 2026-09-19

First public release of the Tooark Web Components family.

### Added

- `@tooark/tokens`: design primitives (intent colors as `light-dark()`, size scale, a `--text-2xs` type step and
  motion tokens with the `sheet` easing), `resolveColorScheme` and `observeColorScheme`.
- `@tooark/core`: types, i18n (`en`, `pt`, `es`), `toast` and `announce` services, dependency-free motion
  (`arkEnter`/`arkExit`), overlay helpers (`trapFocus`, `openPopover`/`closePopover` with `lockScroll`,
  `positionAnchored`), `coerceBooleanAttr`.
- `@tooark/web-components`: `ark-alert`, `ark-avatar`, `ark-badge`, `ark-button`, `ark-calendar`, `ark-card`,
  `ark-carousel`, `ark-checkbox`, `ark-clock`, `ark-color-swatches`, `ark-command-palette`/`ark-command-item`,
  `ark-copy-button`, `ark-datepicker`, `ark-dialog`, `ark-drawer`, `ark-empty`, `ark-file-input`, `ark-input`,
  `ark-kbd`, `ark-kv-editor`, `ark-mark`, `ark-menu`/`ark-menu-item`, `ark-progress`, `ark-radio`,
  `ark-scheduler`, `ark-select`, `ark-shape-picker`, `ark-skeleton`, `ark-spinner`, `ark-split-pane`,
  `ark-status-dot`, `ark-switch`, `ark-tabs`/`ark-tab`, `ark-textarea`, `ark-toaster`, `ark-toggle`,
  `ark-toggle-group`, `ark-tooltip` — every overlay on the Popover API, no `z-index`, one `styles.css`.
- `@tooark/react`, `@tooark/vue`, `@tooark/angular`: typed wrappers for every component.
- `@tooark/chart` (`ark-chart` on ECharts), `@tooark/wysiwyg` (`ark-wysiwyg-editor`/`-viewer` on Tiptap with
  sanitized JSON content, opt-in toolbar groups and external media through `uploadFile`), `@tooark/code`
  (`ark-code-editor` on CodeMirror 6 with completions, formatting, indentation and line-ending options),
  `@tooark/motion` (stagger, reveal, FLIP and swipe on the Motion library).

[Unreleased]: https://github.com/Tooark/web-components/compare/v1.14.1...HEAD
[1.14.1]: https://github.com/Tooark/web-components/compare/v1.14.0...v1.14.1
[1.14.0]: https://github.com/Tooark/web-components/compare/v1.13.1...v1.14.0
[1.13.1]: https://github.com/Tooark/web-components/compare/v1.13.0...v1.13.1
[1.13.0]: https://github.com/Tooark/web-components/compare/v1.12.1...v1.13.0
[1.12.1]: https://github.com/Tooark/web-components/compare/v1.12.0...v1.12.1
[1.12.0]: https://github.com/Tooark/web-components/compare/v1.11.0...v1.12.0
[1.11.0]: https://github.com/Tooark/web-components/compare/v1.10.1...v1.11.0
[1.10.1]: https://github.com/Tooark/web-components/compare/v1.10.0...v1.10.1
[1.10.0]: https://github.com/Tooark/web-components/compare/v1.9.4...v1.10.0
[1.9.4]: https://github.com/Tooark/web-components/compare/v1.9.3...v1.9.4
[1.9.3]: https://github.com/Tooark/web-components/compare/v1.9.2...v1.9.3
[1.9.2]: https://github.com/Tooark/web-components/compare/v1.9.1...v1.9.2
[1.9.1]: https://github.com/Tooark/web-components/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/Tooark/web-components/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/Tooark/web-components/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/Tooark/web-components/compare/v1.6.1...v1.7.0
[1.6.1]: https://github.com/Tooark/web-components/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/Tooark/web-components/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/Tooark/web-components/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/Tooark/web-components/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/Tooark/web-components/compare/v1.2.2...v1.3.0
[1.2.2]: https://github.com/Tooark/web-components/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/Tooark/web-components/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/Tooark/web-components/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/Tooark/web-components/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/Tooark/web-components/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/Tooark/web-components/releases/tag/v1.0.0
