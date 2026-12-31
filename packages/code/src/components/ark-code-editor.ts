import type { EditorView } from "@codemirror/view";
import { type ArkSize, type ArkThemeSelected, observeColorScheme } from "@tooark/tokens";
import {
  type ArkCodeEditorInstance,
  boundaryText,
  createCodeEditor,
  lineEndingOf,
  MAX_INDENT,
  normalizeSize
} from "../engine";
import { ensureHostStyles } from "../host-styles";
import type {
  ArkCodeCompletion,
  ArkCodeCompletionSource,
  ArkCodeExtension,
  ArkCodeFormatter,
  ArkCodeIndentStyle,
  ArkCodeLabels,
  ArkCodeLanguage,
  ArkCodeLineEnding,
  ArkCodeTheme,
  ArkCodeVariable
} from "../types";
import { HTMLElementBase } from "./html-element-base";
import { upgradeProperties } from "./upgrade-properties";

// Mesma regra do coerceBooleanAttr de @tooark/core (este pacote só depende de tokens): frameworks passam o valor do
// atributo como propriedade, então "" é presente e "false" é ausente.
function truthy(value: unknown): boolean {
  if (value === "" || value === true) return true;
  if (value === false || value === null || value === undefined || value === "false") return false;
  return Boolean(value);
}

/** Grava o atributo; `null` e `undefined` (a prop ausente no React 19 e no Vue) o removem. */
function reflectAttr(el: Element, name: string, value: unknown): void {
  if (value === null || value === undefined) {
    el.removeAttribute(name);
  } else {
    el.setAttribute(name, String(value));
  }
}

/** Sem extensões do app; uma referência só, para `null` repetido não reconfigurar o editor. */
const NO_EXTENSIONS: ArkCodeExtension = [];

/** Recurso ligado por padrão: "false" desliga, e `null` ou `undefined` (a prop ausente) voltam ao padrão. */
function reflectDefaultOn(el: Element, name: string, value: unknown): void {
  if (value === null || value === undefined) {
    el.removeAttribute(name);
  } else {
    el.setAttribute(name, truthy(value) ? "true" : "false");
  }
}

/**
 * Custom Element que renderiza um editor de código CodeMirror 6.
 *
 * O texto vai pela propriedade `value` (ou pelo atributo `value` como valor
 * inicial) e volta em `change` com `detail: { value }` a cada edição do
 * usuário. Atributos: `language` (json | javascript | yaml | text),
 * `readonly`, `placeholder`, `min-height` e `max-height` (comprimentos CSS;
 * acima da máxima o conteúdo rola por dentro), `line-numbers`,
 * `fold`, `tab-indent` e `autocomplete` (ligados por padrão; "false"
 * desliga), `wrap`, `indent-style` (space | tab), `indent-size`,
 * `line-ending` (lf | crlf | auto), `theme` (auto | light | dark), `lang` e
 * `locale-json` (textos da busca, da dobra, das sugestões e do leitor de tela),
 * `aria-label` (vai para o conteúdo editável, o `role="textbox"`) e
 * `testid`. Propriedades JS: `variableKeys` (completions depois de `{{`),
 * `completions` (palavras oferecidas em qualquer linguagem),
 * `completionSource` (fonte própria), `formatter` (formatador do app;
 * sem ele só JSON formata) e `format()`, também por Shift+Alt+F. Tab recua e
 * Esc+Tab sai do editor, o que a descrição do campo conta ao leitor de tela. Sem
 * `lang`, os textos seguem o `setArkLocale()`, também com o editor já na página.
 * Em `auto` o tema segue o color-scheme da página e acompanha a troca em tempo de
 * execução (`observeColorScheme` de @tooark/tokens). O nó do CodeMirror leva
 * `data-ark="code-editor"` e o `testid` como `data-testid`.
 *
 * Opcionais, desligados até o app pedir: `tab-hint` mostra embaixo do editor
 * como sair dele pelo teclado; a propriedade `variables` pinta
 * cada `{{chave}}` pelo intent da variável, com tooltip do escopo e do valor;
 * `mark-unknown-variables` pinta em `danger` a chave desconhecida;
 * `single-line` vira um campo de uma linha na altura dos controles (`size`),
 * com Enter emitindo `ark-submit` (`detail: { value }`); a propriedade
 * `extensions` soma extensões do CodeMirror do app (gramáticas que a lib não
 * traz, calhas, decorações) às da lib, sem recriar o editor.
 */
export class ArkCodeEditor extends HTMLElementBase {
  static readonly tagName = "ark-code-editor";

  private instance: ArkCodeEditorInstance | null = null;
  /** Texto antes de montar, ou o último conhecido depois de desmontar. */
  private pendingValue = "";
  private keys: string[] = [];
  private vars: ArkCodeVariable[] = [];
  private items: ArkCodeCompletion[] = [];
  private source: ArkCodeCompletionSource | undefined;
  private formatFn: ArkCodeFormatter | undefined;
  /** Extensões do app como vieram: a mesma referência atribuída de novo não reconfigura o editor. */
  private exts: ArkCodeExtension = NO_EXTENSIONS;
  /** Para de observar o tema da página; só existe com `theme="auto"`. */
  private disposeTheme: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return [
      "language",
      "readonly",
      "placeholder",
      "min-height",
      "max-height",
      "line-numbers",
      "fold",
      "wrap",
      "indent-style",
      "indent-size",
      "line-ending",
      "tab-indent",
      "tab-hint",
      "autocomplete",
      "mark-unknown-variables",
      "single-line",
      "size",
      "theme",
      "lang",
      "locale-json",
      "aria-label",
      "testid"
    ];
  }

  /** Texto do editor. Atribuir substitui tudo sem disparar `change`. */
  get value(): string {
    if (this.instance) return this.instance.getValue();
    return boundaryText(this.pendingValue, this.lineEnding, this.singleLine);
  }

  set value(next: string | null | undefined) {
    const text = next ?? "";
    this.pendingValue = text;
    this.instance?.setValue(text);
  }

  /** Chaves oferecidas como completions depois de `{{` (propriedade JS). */
  get variableKeys(): string[] {
    return [...this.keys];
  }

  set variableKeys(next: string[] | null | undefined) {
    this.keys = Array.isArray(next) ? next.filter((key) => typeof key === "string" && key.length > 0) : [];
    this.instance?.setVariableKeys(this.keys);
  }

  /** Variáveis com escopo e cor (propriedade JS): completam depois de `{{` e pintam o `{{chave}}` no texto. */
  get variables(): ArkCodeVariable[] {
    return this.vars.map((variable) => ({ ...variable }));
  }

  set variables(next: ArkCodeVariable[] | null | undefined) {
    this.vars = Array.isArray(next)
      ? next.filter((variable) => variable && typeof variable.key === "string" && variable.key.length > 0)
      : [];
    this.instance?.setVariables(this.vars);
  }

  /** Pinta em `danger` o `{{chave}}` fora de `variables` e `variableKeys` (atributo `mark-unknown-variables`). */
  get markUnknownVariables(): boolean {
    return this.hasAttribute("mark-unknown-variables");
  }

  set markUnknownVariables(value: boolean | string | null | undefined) {
    this.toggleAttribute("mark-unknown-variables", truthy(value));
  }

  /** Campo de uma linha na altura dos controles (atributo `single-line`); Enter emite `ark-submit`. */
  get singleLine(): boolean {
    return this.hasAttribute("single-line");
  }

  set singleLine(value: boolean | string | null | undefined) {
    this.toggleAttribute("single-line", truthy(value));
  }

  /** Escala da fonte e do recuo; em `single-line`, também a altura (atributo `size`). Padrão: "md". */
  get size(): ArkSize {
    return normalizeSize(this.getAttribute("size")?.toLowerCase());
  }

  set size(value: ArkSize | null | undefined) {
    reflectAttr(this, "size", value);
  }

  /** Palavras oferecidas como completion em qualquer linguagem (propriedade JS, formato do CodeMirror). */
  get completions(): ArkCodeCompletion[] {
    return [...this.items];
  }

  set completions(next: ArkCodeCompletion[] | null | undefined) {
    this.items = Array.isArray(next) ? next.filter((item) => item && typeof item.label === "string") : [];
    this.instance?.setCompletions(this.items);
  }

  /** Fonte de completion própria (propriedade JS), somada às da linguagem. */
  get completionSource(): ArkCodeCompletionSource | undefined {
    return this.source;
  }

  set completionSource(next: ArkCodeCompletionSource | null | undefined) {
    this.source = typeof next === "function" ? next : undefined;
    this.instance?.setCompletionSource(this.source);
  }

  /** Formatador do app (propriedade JS); sem ele só `language="json"` formata. */
  get formatter(): ArkCodeFormatter | undefined {
    return this.formatFn;
  }

  set formatter(next: ArkCodeFormatter | null | undefined) {
    this.formatFn = typeof next === "function" ? next : undefined;
    this.instance?.setFormatter(this.formatFn);
  }

  /**
   * Extensões do CodeMirror do app (propriedade JS), depois das da lib: gramáticas que ela não traz (com `language`
   * em "text"), calhas, decorações. Trocar reconfigura sem recriar o editor; `null` remove.
   */
  get extensions(): ArkCodeExtension {
    return this.exts;
  }

  set extensions(next: ArkCodeExtension | null | undefined) {
    const value = next !== null && typeof next === "object" ? next : NO_EXTENSIONS;
    if (value === this.exts) return;
    this.exts = value;
    this.instance?.setExtensions(value);
  }

  /** Recuo com espaços ou tabulação (atributo `indent-style`). Padrão: "space". */
  get indentStyle(): ArkCodeIndentStyle {
    return this.getAttribute("indent-style") === "tab" ? "tab" : "space";
  }

  set indentStyle(value: ArkCodeIndentStyle | null | undefined) {
    reflectAttr(this, "indent-style", value);
  }

  /** Espaços por nível, ou largura da tabulação (atributo `indent-size`), de 1 a 16. Padrão: 2. */
  get indentSize(): number {
    const raw = Number(this.getAttribute("indent-size"));
    return Number.isInteger(raw) && raw >= 1 && raw <= MAX_INDENT ? raw : 2;
  }

  set indentSize(value: number | null | undefined) {
    reflectAttr(this, "indent-size", value);
  }

  /** Fim de linha do valor (atributo `line-ending`): lf, crlf ou auto. Padrão: "auto". */
  get lineEnding(): ArkCodeLineEnding {
    const value = (this.getAttribute("line-ending") || "auto").toLowerCase();
    return value === "lf" || value === "crlf" ? value : "auto";
  }

  set lineEnding(value: ArkCodeLineEnding | null | undefined) {
    reflectAttr(this, "line-ending", value);
  }

  /** Fim de linha em vigor depois de resolver `auto` (o do último valor atribuído). */
  get resolvedLineEnding(): "lf" | "crlf" {
    return this.instance ? this.instance.resolvedLineEnding() : lineEndingOf(this.pendingValue, this.lineEnding);
  }

  /** Tab recua e Esc+Tab sai; ligado salvo `tab-indent="false"`. */
  get tabIndent(): boolean {
    return this.getAttribute("tab-indent") !== "false";
  }

  set tabIndent(value: boolean | string | null | undefined) {
    reflectDefaultOn(this, "tab-indent", value);
  }

  /**
   * Mostra embaixo do editor como sair dele enquanto o Tab recua (atributo `tab-hint`). O leitor de tela lê a frase com
   * ou sem ela na tela.
   */
  get tabHint(): boolean {
    return this.hasAttribute("tab-hint");
  }

  set tabHint(value: boolean | string | null | undefined) {
    this.toggleAttribute("tab-hint", truthy(value));
  }

  /** Completions ligadas salvo `autocomplete="false"`. */
  get autocomplete(): boolean {
    return this.getAttribute("autocomplete") !== "false";
  }

  set autocomplete(value: boolean | string | null | undefined) {
    reflectDefaultOn(this, "autocomplete", value);
  }

  /** Linguagem do realce (atributo `language`). Padrão: "text". */
  get language(): ArkCodeLanguage {
    const value = (this.getAttribute("language") || "text").toLowerCase();
    return value === "json" || value === "javascript" || value === "yaml" ? value : "text";
  }

  set language(next: ArkCodeLanguage | null | undefined) {
    reflectAttr(this, "language", next);
  }

  get readonly(): boolean {
    return this.hasAttribute("readonly");
  }

  set readonly(value: boolean | string | null | undefined) {
    this.toggleAttribute("readonly", truthy(value));
  }

  /** Quebra de linha visual (atributo `wrap`). */
  get wrap(): boolean {
    return this.hasAttribute("wrap");
  }

  set wrap(value: boolean | string | null | undefined) {
    this.toggleAttribute("wrap", truthy(value));
  }

  /** Numeração das linhas; ligada salvo `line-numbers="false"`. */
  get lineNumbers(): boolean {
    return this.getAttribute("line-numbers") !== "false";
  }

  set lineNumbers(value: boolean | string | null | undefined) {
    reflectDefaultOn(this, "line-numbers", value);
  }

  /** Calha de dobra; ligada salvo `fold="false"`. */
  get fold(): boolean {
    return this.getAttribute("fold") !== "false";
  }

  set fold(value: boolean | string | null | undefined) {
    reflectDefaultOn(this, "fold", value);
  }

  get placeholder(): string {
    return this.getAttribute("placeholder") || "";
  }

  set placeholder(value: string | null | undefined) {
    if (value) {
      this.setAttribute("placeholder", value);
    } else {
      this.removeAttribute("placeholder");
    }
  }

  /** Altura mínima do editor (atributo `min-height`, comprimento CSS). Padrão: "8rem". */
  get minHeight(): string {
    return this.getAttribute("min-height")?.trim() || "8rem";
  }

  set minHeight(value: string | null | undefined) {
    if (value) {
      this.setAttribute("min-height", value);
    } else {
      this.removeAttribute("min-height");
    }
  }

  /**
   * Altura máxima do editor (atributo `max-height`, comprimento CSS): acima dela o conteúdo rola dentro do editor.
   * Ignorada em `single-line`. Padrão: "" (sem limite, cresce com o conteúdo).
   */
  get maxHeight(): string {
    return this.getAttribute("max-height")?.trim() || "";
  }

  set maxHeight(value: string | null | undefined) {
    if (value) {
      this.setAttribute("max-height", value);
    } else {
      this.removeAttribute("max-height");
    }
  }

  get theme(): ArkCodeTheme {
    const value = (this.getAttribute("theme") || "auto").toLowerCase();
    return value === "light" || value === "dark" ? value : "auto";
  }

  set theme(value: ArkCodeTheme | null | undefined) {
    reflectAttr(this, "theme", value);
  }

  /** Textos do app por cima do idioma (atributo `locale-json`): JSON, ou o objeto dele. */
  get localeJson(): string | null {
    return this.getAttribute("locale-json");
  }

  set localeJson(value: string | Partial<ArkCodeLabels> | null | undefined) {
    reflectAttr(this, "locale-json", value && typeof value === "object" ? JSON.stringify(value) : value);
  }

  /** Tema efetivamente aplicado (depois de resolver `auto`); `null` antes de renderizar. */
  get resolvedTheme(): ArkThemeSelected | null {
    return this.instance?.resolvedTheme() ?? null;
  }

  /** Instância nativa do CodeMirror (uso avançado); `null` antes de renderizar. */
  get view(): EditorView | null {
    return this.instance?.view ?? null;
  }

  connectedCallback(): void {
    upgradeProperties(this);
    ensureHostStyles();
    // O atributo `value` só dá o texto inicial; depois a propriedade manda.
    if (!this.instance && !this.pendingValue && this.hasAttribute("value")) {
      this.pendingValue = this.getAttribute("value") ?? "";
    }
    this.render();
  }

  disconnectedCallback(): void {
    this.teardown();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || !this.instance) return;

    if (name === "language") this.instance.setLanguage(this.language);
    if (name === "readonly") this.instance.setReadonly(this.readonly);
    if (name === "placeholder") this.instance.setPlaceholder(this.placeholder);
    if (name === "aria-label") this.instance.setLabel(newValue || undefined);
    if (name === "lang" || name === "locale-json") {
      this.instance.setLocale(this.getAttribute("lang"), this.localeJson);
    }
    if (name === "min-height") this.instance.setMinHeight(this.minHeight);
    if (name === "max-height") this.instance.setMaxHeight(this.maxHeight);
    if (name === "line-numbers") this.instance.setLineNumbers(this.lineNumbers);
    if (name === "fold") this.instance.setFold(this.fold);
    if (name === "wrap") this.instance.setWrap(this.wrap);
    if (name === "indent-style" || name === "indent-size") this.instance.setIndent(this.indentStyle, this.indentSize);
    if (name === "line-ending") this.instance.setLineEnding(this.lineEnding);
    if (name === "tab-indent") this.instance.setTabIndent(this.tabIndent);
    if (name === "tab-hint") this.instance.setTabHint(this.tabHint);
    if (name === "autocomplete") this.instance.setAutocomplete(this.autocomplete);
    if (name === "mark-unknown-variables") this.instance.setMarkUnknownVariables(this.markUnknownVariables);
    if (name === "single-line") this.instance.setSingleLine(this.singleLine);
    if (name === "size") this.instance.setSize(this.size);
    if (name === "theme") {
      this.instance.setTheme(this.theme);
      this.syncThemeObserver();
    }
    if (name === "testid") this.applyHooks();
  }

  /** Foca o editor, com o cursor onde estava. A página rola até ele, salvo com `{ preventScroll: true }`. */
  focus(options?: FocusOptions): void {
    this.instance?.focus(options);
  }

  /**
   * Formata o documento com `formatter` (ou JSON nativo, que só muda os espaços); `false` sem formatador ou quando
   * falha (`ark-format-error`). Vale também em `readonly`, onde o atalho não age.
   */
  format(): Promise<boolean> {
    return this.instance ? this.instance.format() : Promise.resolve(false);
  }

  /** Indica se a linguagem atual tem como ser formatada. */
  get canFormat(): boolean {
    return this.instance ? this.instance.canFormat() : this.formatFn !== undefined || this.language === "json";
  }

  private render(): void {
    this.teardown();
    this.style.display = this.style.display || "block";

    this.instance = createCodeEditor(this, {
      value: this.pendingValue,
      language: this.language,
      theme: this.theme,
      readonly: this.readonly,
      placeholder: this.placeholder || undefined,
      label: this.getAttribute("aria-label") || undefined,
      lang: this.getAttribute("lang"),
      localeJson: this.localeJson,
      lineNumbers: this.lineNumbers,
      fold: this.fold,
      wrap: this.wrap,
      minHeight: this.minHeight,
      maxHeight: this.maxHeight || undefined,
      indentStyle: this.indentStyle,
      indentSize: this.indentSize,
      lineEnding: this.lineEnding,
      tabIndent: this.tabIndent,
      tabHint: this.tabHint,
      autocomplete: this.autocomplete,
      variableKeys: this.keys,
      variables: this.vars,
      markUnknownVariables: this.markUnknownVariables,
      singleLine: this.singleLine,
      size: this.size,
      completions: this.items,
      completionSource: this.source,
      formatter: this.formatFn,
      extensions: this.exts,
      onChange: (value) => {
        this.pendingValue = value;
        this.dispatchEvent(new CustomEvent("change", { detail: { value }, bubbles: true, composed: true }));
      },
      onSubmit: (value) => {
        this.dispatchEvent(new CustomEvent("ark-submit", { detail: { value }, bubbles: true, composed: true }));
      },
      onFormatError: (error) => {
        this.dispatchEvent(new CustomEvent("ark-format-error", { detail: { error }, bubbles: true, composed: true }));
      }
    });

    this.applyHooks();
    this.syncThemeObserver();
  }

  // O nó raiz do CodeMirror leva o hook de E2E, como os componentes de @tooark/web-components.
  private applyHooks(): void {
    const dom = this.instance?.view.dom;
    if (!dom) return;
    dom.setAttribute("data-ark", "code-editor");
    const testid = this.getAttribute("testid");
    if (testid) {
      dom.setAttribute("data-testid", testid);
    } else {
      dom.removeAttribute("data-testid");
    }
  }

  // Em `auto`, a troca de tema da página re-resolve o tema do editor; com tema fixo não há o que observar.
  private syncThemeObserver(): void {
    this.disposeTheme?.();
    this.disposeTheme = null;
    if (this.theme !== "auto") return;
    this.disposeTheme = observeColorScheme(this, () => this.instance?.setTheme("auto"));
  }

  private teardown(): void {
    this.disposeTheme?.();
    this.disposeTheme = null;
    if (this.instance) {
      this.pendingValue = this.instance.getValue();
      this.instance.destroy();
      this.instance = null;
    }
  }
}

export default ArkCodeEditor;
