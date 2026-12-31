import { type ArkCodeHighlighter, type ArkCodeHighlightRange, coerceBooleanAttr, resolveLocale } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkCopyButton } from "./ark-copy-button";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Cor de cada papel de sintaxe, nos tokens `--ark-syntax-*` (os mesmos do `ark-code-editor`). */
const TOKEN_CLASSES: Record<string, string> = {
  keyword: "ark:text-(--ark-syntax-keyword)",
  string: "ark:text-(--ark-syntax-string)",
  number: "ark:text-(--ark-syntax-number)",
  property: "ark:text-(--ark-syntax-property)",
  comment: "ark:text-(--ark-syntax-comment) ark:italic",
  atom: "ark:text-(--ark-syntax-atom)",
  punctuation: "ark:text-(--ark-syntax-punctuation)",
  invalid: "ark:text-(--ark-syntax-invalid) ark:underline"
};

// Cada linha é um bloco (a quebra entre blocos vira a quebra de linha na cópia e na leitura); uma linha vazia mantém
// a altura de uma linha. A destacada é um <mark>, sem o amarelo do navegador.
const LINE = "ark:block ark:min-h-[1lh]";
const LINE_MARKED = "ark:block ark:min-h-[1lh] ark:bg-primary-soft ark:text-inherit";
// O navegador conta um tab a partir do início do texto da linha: a coluna dos números fica no recuo dela, e não no
// texto, para o tab valer o mesmo com e sem os números.
const LINE_NUMBERED = "ark:ps-(--ark-code-block-gutter)";
const LINE_NUMBER =
  "ark:-ms-(--ark-code-block-gutter) ark:inline-block ark:min-w-(--ark-code-block-gutter) ark:select-none ark:pe-[1rem] ark:text-end ark:text-fg-muted";

/** Linhas de `highlight-lines`: números e faixas separados por vírgula ("1,3-5"); o resto é ignorado. */
function parseLines(value: string | null): Set<number> {
  const lines = new Set<number>();
  for (const part of (value ?? "").split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);
    if (!match) continue;
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    // Uma faixa absurda não trava a página.
    for (let line = start; line <= Math.min(end, start + 10_000); line += 1) lines.add(line);
  }
  return lines;
}

/** Os trechos do realçador que dá para desenhar: dentro do texto, com início antes do fim, em ordem e sem sobreposição. */
function drawableRanges(ranges: readonly ArkCodeHighlightRange[] | null | undefined, length: number) {
  if (!Array.isArray(ranges)) return [];
  const valid = ranges
    .filter(
      (range): range is ArkCodeHighlightRange =>
        !!range &&
        Number.isFinite(range.from) &&
        Number.isFinite(range.to) &&
        range.from >= 0 &&
        range.to <= length &&
        range.from < range.to
    )
    .sort((a, b) => a.from - b.from);
  const out: ArkCodeHighlightRange[] = [];
  let end = 0;
  for (const range of valid) {
    if (range.from < end) continue;
    out.push(range);
    end = range.to;
  }
  return out;
}

/** Mostra um erro do app no console, como o navegador faz com o que ninguém trata, sem parar o desenho. */
function report(error: unknown): void {
  if (typeof reportError === "function") reportError(error);
  else console.error(error);
}

/**
 * Bloco de código só de leitura, leve (sem editor): o texto vem de `code` (atributo ou propriedade, sempre texto,
 * nunca HTML), em linhas próprias dentro de um `<pre>`. O realce é opcional e vem de fora: a propriedade JS
 * `highlight` recebe `(code, language)` e devolve trechos `{ from, to, type }` com os papéis dos tokens
 * `--ark-syntax-*` (`@tooark/code/highlight` monta um com os parsers do lezer); o bloco só desenha os trechos, com
 * `textContent`. Opt-in: `line-numbers`, `highlight-lines` ("1,3-5", em `<mark>`), `wrap`, `max-height`, `filename` e
 * `copy` (um `ark-copy-button` no cabeçalho). Com rolagem, o `<pre>` entra na ordem de Tab para o teclado rolar, com
 * nome para o leitor de tela: o `aria-label` do host, o `filename` ou "Código" no idioma do bloco.
 */
export class ArkCodeBlock extends HTMLElementBase {
  static readonly tagName = "ark-code-block";
  /** Propriedades booleanas que o registro cria ou completa (boolean-props.ts). */
  static readonly booleanProps: readonly (keyof ArkCodeBlock & string)[] = ["lineNumbers"];
  /** O botão de copiar do cabeçalho. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkCopyButton];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private headerEl: HTMLDivElement | null = null;
  private filenameEl: HTMLSpanElement | null = null;
  private copyEl: HTMLElement | null = null;
  private preEl: HTMLPreElement | null = null;
  private codeEl: HTMLElement | null = null;
  private highlighter: ArkCodeHighlighter | null = null;
  /** Assinatura do conteúdo desenhado, para não refazer as linhas quando nada delas mudou. */
  private drawnKey = "";
  private resizeObserver: ResizeObserver | null = null;
  /** Cabeçalho e bloco voltam ao lugar quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.headerEl, this.preEl] }));

  static get observedAttributes(): string[] {
    return [
      "code",
      "language",
      "filename",
      "line-numbers",
      "highlight-lines",
      "wrap",
      "max-height",
      "copy",
      "aria-label",
      "theme",
      "lang",
      "locale-json",
      "class",
      "testid"
    ];
  }

  /** O código, como texto (reflete o atributo `code`). */
  get code(): string {
    return this.getAttribute("code") ?? "";
  }

  set code(value: string | null | undefined) {
    reflectAttr(this, "code", value);
  }

  /** Linguagem passada ao `highlight` (reflete o atributo `language`). */
  get language(): string | null {
    return this.getAttribute("language");
  }

  set language(value: string | null | undefined) {
    reflectAttr(this, "language", value);
  }

  /** Nome do arquivo, no cabeçalho (reflete o atributo `filename`). */
  get filename(): string | null {
    return this.getAttribute("filename");
  }

  set filename(value: string | null | undefined) {
    reflectAttr(this, "filename", value);
  }

  /** Números de linha. */
  get lineNumbers(): boolean {
    return this.hasAttribute("line-numbers");
  }

  set lineNumbers(value: boolean | string | null | undefined) {
    this.toggleAttribute("line-numbers", coerceBooleanAttr(value));
  }

  /** Linhas destacadas, como "1,3-5" (reflete o atributo `highlight-lines`). */
  get highlightLines(): string | null {
    return this.getAttribute("highlight-lines");
  }

  set highlightLines(value: string | null | undefined) {
    reflectAttr(this, "highlight-lines", value);
  }

  /** Quebra as linhas longas em vez de rolar na horizontal. */
  get wrap(): boolean {
    return this.hasAttribute("wrap");
  }

  set wrap(value: boolean | string | null | undefined) {
    this.toggleAttribute("wrap", coerceBooleanAttr(value));
  }

  /** Altura máxima antes de rolar (comprimento CSS; reflete o atributo `max-height`). */
  get maxHeight(): string | null {
    return this.getAttribute("max-height");
  }

  set maxHeight(value: string | null | undefined) {
    reflectAttr(this, "max-height", value);
  }

  /** Botão de copiar no cabeçalho. */
  get copy(): boolean {
    return this.hasAttribute("copy");
  }

  set copy(value: boolean | string | null | undefined) {
    this.toggleAttribute("copy", coerceBooleanAttr(value));
  }

  /**
   * Realçador (propriedade JS): `(code, language) => trechos`. Os trechos fora do texto, invertidos ou sobrepostos são
   * descartados; um papel desconhecido fica sem cor. Se a função lança, o texto sai sem cor, o erro vai para o console
   * e o próximo desenho tenta outra vez. Uma função nova redesenha.
   */
  get highlight(): ArkCodeHighlighter | null {
    return this.highlighter;
  }

  set highlight(value: ArkCodeHighlighter | null | undefined) {
    this.highlighter = typeof value === "function" ? value : null;
    this.drawnKey = "";
    if (this.isConnected) this.updateAppearance();
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.ownNodes.connect();
    this.render();
    if (!this.resizeObserver && typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.syncScrollable());
    }
    if (this.preEl && this.codeEl) {
      this.resizeObserver?.observe(this.preEl);
      this.resizeObserver?.observe(this.codeEl);
    }
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.ownNodes.disconnect();
    this.resizeObserver?.disconnect();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (oldValue === newValue || !this.isConnected) return;
    this.updateAppearance();
  }

  private render(): void {
    if (this.preEl) return;
    const pre = document.createElement("pre");
    pre.setAttribute("data-ark-chrome", "pre");
    const code = document.createElement("code");
    pre.appendChild(code);
    this.prepend(pre);
    this.preEl = pre;
    this.codeEl = code;
  }

  // O cabeçalho só existe com `filename` ou `copy`.
  private syncHeader(): void {
    const filename = this.filename;
    if (!filename && !this.copy) {
      this.headerEl?.remove();
      this.headerEl = null;
      this.filenameEl = null;
      this.copyEl = null;
      return;
    }
    if (!this.headerEl) {
      this.headerEl = document.createElement("div");
      this.headerEl.setAttribute("data-ark-chrome", "header");
      this.headerEl.className =
        "ark:flex ark:min-h-9 ark:items-center ark:justify-between ark:gap-2 ark:border-b ark:border-border ark:px-3 ark:py-1 ark:text-xs ark:text-fg-muted";
      this.prepend(this.headerEl);
    }
    if (filename) {
      if (!this.filenameEl) {
        this.filenameEl = document.createElement("span");
        this.filenameEl.className = "ark:min-w-0 ark:truncate ark:font-mono";
        this.headerEl.prepend(this.filenameEl);
      }
      if (this.filenameEl.textContent !== filename) this.filenameEl.textContent = filename;
    } else {
      this.filenameEl?.remove();
      this.filenameEl = null;
    }
    if (this.copy) {
      if (!this.copyEl) {
        this.copyEl = document.createElement("ark-copy-button");
        this.copyEl.setAttribute("variant", "ghost");
        this.copyEl.setAttribute("size", "xs");
        this.copyEl.setAttribute("icon-only", "");
        // Sem nome do arquivo à esquerda, o botão continua no canto direito.
        this.copyEl.className = "ark:ms-auto";
        this.headerEl.appendChild(this.copyEl);
      }
      const code = this.code;
      if (this.copyEl.getAttribute("value") !== code) this.copyEl.setAttribute("value", code);
      for (const name of ["lang", "locale-json"]) {
        const value = this.getAttribute(name);
        if (this.copyEl.getAttribute(name) !== value) reflectAttr(this.copyEl, name, value);
      }
    } else {
      this.copyEl?.remove();
      this.copyEl = null;
    }
  }

  private drawLines(): void {
    const codeEl = this.codeEl;
    if (!codeEl) return;
    const code = this.code.replace(/\r\n?/g, "\n");
    const language = this.language;
    const numbers = this.lineNumbers;
    const marked = parseLines(this.highlightLines);
    let key = JSON.stringify([code, language, numbers, [...marked], this.getAttribute("testid")]);
    if (key === this.drawnKey) return;

    // O realce é só cor: a função do app que falha não esconde o texto. A assinatura vazia faz o próximo desenho tentar
    // de novo.
    let painted: ReturnType<ArkCodeHighlighter> | undefined;
    try {
      painted = this.highlighter?.(code, language);
    } catch (error) {
      key = "";
      report(error);
    }
    const ranges = drawableRanges(painted, code.length);
    const lines = code.split("\n");
    const fragment = document.createDocumentFragment();
    let offset = 0;
    let next = 0;
    lines.forEach((text, index) => {
      const number = index + 1;
      const isMarked = marked.has(number);
      const line = document.createElement(isMarked ? "mark" : "span");
      line.className = isMarked ? LINE_MARKED : LINE;
      line.setAttribute("data-ark-line", String(number));
      if (numbers) {
        line.className += ` ${LINE_NUMBERED}`;
        const gutter = document.createElement("span");
        gutter.setAttribute("aria-hidden", "true");
        gutter.className = LINE_NUMBER;
        gutter.textContent = String(number);
        line.appendChild(gutter);
      }
      const end = offset + text.length;
      let pos = offset;
      while (next < ranges.length && ranges[next].to <= pos) next += 1;
      let current = next;
      while (current < ranges.length && ranges[current].from < end) {
        const range = ranges[current];
        const from = Math.max(range.from, pos);
        const to = Math.min(range.to, end);
        if (from > pos) line.append(code.slice(pos, from));
        const classes = Object.getOwnPropertyDescriptor(TOKEN_CLASSES, range.type)?.value as string | undefined;
        if (classes) {
          const token = document.createElement("span");
          token.className = classes;
          token.textContent = code.slice(from, to);
          line.appendChild(token);
        } else {
          line.append(code.slice(from, to));
        }
        pos = to;
        // Um trecho que segue na próxima linha (um comentário de bloco) continua valendo lá.
        if (range.to > end) break;
        current += 1;
      }
      next = current;
      if (pos < end) line.append(code.slice(pos, end));
      // Um bloco vazio não conta na cópia: sem o <br>, a linha em branco some do texto que a pessoa seleciona e copia.
      if (!text) line.append(document.createElement("br"));
      applyTestHooks(this, "code-block", line, "line");
      fragment.appendChild(line);
      offset = end + 1;
    });
    codeEl.replaceChildren(fragment);
    this.drawnKey = key;
    // A largura da calha acompanha o número de dígitos da última linha; o 1rem é o espaço até o código.
    this.preEl?.style.setProperty("--ark-code-block-gutter", `calc(${String(lines.length).length}ch + 1rem)`);
  }

  // Com rolagem (horizontal sem `wrap`, ou vertical com `max-height`), o <pre> entra na ordem de Tab, para o teclado
  // rolar, e ganha papel e nome, para o leitor de tela dizer onde parou; sem, os três saem, para não ser uma parada à
  // toa. O papel é `group`: com `region`, cada bloco de uma documentação viraria um ponto de referência da página.
  private syncScrollable(): void {
    const pre = this.preEl;
    if (!pre) return;
    const scrollable = pre.scrollWidth > pre.clientWidth + 1 || pre.scrollHeight > pre.clientHeight + 1;
    const label =
      this.getAttribute("aria-label")?.trim() ||
      this.filename ||
      resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined).codeBlock;
    for (const [name, value] of Object.entries({ tabindex: "0", role: "group", "aria-label": label })) {
      if (!scrollable) pre.removeAttribute(name);
      else if (pre.getAttribute(name) !== value) pre.setAttribute(name, value);
    }
  }

  private applyOwnClasses(next: string[]): void {
    this.syncingClass = true;
    for (const cls of this.ownClasses) {
      if (!next.includes(cls)) this.classList.remove(cls);
    }
    for (const cls of next) {
      if (!this.classList.contains(cls)) this.classList.add(cls);
    }
    this.ownClasses = next;
    this.syncingClass = false;
  }

  private updateAppearance(): void {
    this.render();
    this.syncHeader();
    this.drawLines();

    this.applyOwnClasses(
      "ark:block ark:min-w-0 ark:overflow-hidden ark:rounded-lg ark:border ark:border-border ark:bg-surface-muted ark:text-sm ark:text-fg".split(
        " "
      )
    );
    const pre = this.preEl as HTMLPreElement;
    const wrap = this.wrap;
    pre.className = [
      "ark:m-0 ark:overflow-auto ark:p-4 ark:font-mono ark:leading-relaxed ark:[tab-size:4] ark:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-inset ark:focus-visible:ring-primary-ring",
      wrap ? "ark:whitespace-pre-wrap ark:[overflow-wrap:anywhere]" : "ark:whitespace-pre"
    ].join(" ");
    // Sem quebra, o <code> tem a largura da linha mais longa, e o destaque de uma linha vai até o fim da rolagem. A
    // fonte vai nele também: o navegador dá ao <code> uma fonte própria, que vence a herdada do <pre>.
    (this.codeEl as HTMLElement).className = wrap
      ? "ark:block ark:font-mono"
      : "ark:inline-block ark:min-w-full ark:font-mono";
    const maxHeight = this.maxHeight?.trim() ?? "";
    if (pre.style.maxHeight !== maxHeight) pre.style.maxHeight = maxHeight;

    applyTestHooks(this, "code-block", this);
    if (this.headerEl) applyTestHooks(this, "code-block", this.headerEl, "header");
    if (this.filenameEl) applyTestHooks(this, "code-block", this.filenameEl, "filename");
    if (this.copyEl) applyTestHooks(this, "code-block", this.copyEl, "copy");
    applyTestHooks(this, "code-block", pre, "pre");
    applyTestHooks(this, "code-block", this.codeEl as HTMLElement, "code");
    this.syncScrollable();
  }
}

export default ArkCodeBlock;
