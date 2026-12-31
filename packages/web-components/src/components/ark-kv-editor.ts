import {
  type ArkKvBulkFormat,
  type ArkKvRow,
  type ArkKvValueField,
  type ArkLocale,
  type ArkSize,
  announce,
  coerceBooleanAttr,
  resolveLocale
} from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkButton } from "./ark-button";
import { ArkCheckbox } from "./ark-checkbox";
import { ArkInput } from "./ark-input";
import { ArkSelect } from "./ark-select";
import { ArkTextarea } from "./ark-textarea";
import { BulkLines, SECRET_MASK } from "./bulk-lines";
import { HTMLElementBase } from "./html-element-base";
import { isComposingKey } from "./key-press";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Ícone do botão de remover linha (chrome próprio). */
const TRASH_SVG = `
  <svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 6h12M8 6V4h4v2M6 6l.8 10h6.4L14 6M8.5 9v5M11.5 9v5"></path>
  </svg>`;

/** Cadeado aberto (valor visível) e fechado (segredo), chrome do botão de segredo. */
const LOCK_OPEN_SVG = `
  <svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="4" y="9" width="12" height="8" rx="1.5"></rect>
    <path d="M7 9V6a3 3 0 0 1 5.8-1"></path>
  </svg>`;
const LOCK_CLOSED_SVG = `
  <svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="4" y="9" width="12" height="8" rx="1.5"></rect>
    <path d="M7 9V6a3 3 0 0 1 6 0v3"></path>
  </svg>`;

/** Tipo de valor de uma linha → `type` do <input> do campo de valor; o resto é texto. */
const VALUE_INPUT_TYPES: Record<string, string> = {
  number: "number",
  date: "date",
  time: "time",
  datetime: "datetime-local",
  "datetime-local": "datetime-local",
  email: "email",
  url: "url",
  tel: "tel"
};

let rowSeq = 0;

/** Id novo para uma linha criada pelo componente. */
function nextRowId(): string {
  rowSeq += 1;
  return `kv-${Date.now().toString(36)}-${rowSeq}`;
}

/**
 * Cópia defensiva de uma linha, com os campos garantidos e os opcionais só quando são texto. O que não é objeto (um
 * `null` no meio de uma lista vinda de uma API) vira uma linha vazia, em vez de derrubar as outras.
 */
function cloneRow(source: Partial<ArkKvRow>): ArkKvRow {
  const row: Partial<ArkKvRow> = typeof source === "object" && source !== null ? source : {};
  const next: ArkKvRow = {
    id: typeof row.id === "string" && row.id ? row.id : nextRowId(),
    key: typeof row.key === "string" ? row.key : "",
    value: typeof row.value === "string" ? row.value : "",
    enabled: row.enabled !== false
  };
  if (typeof row.description === "string") next.description = row.description;
  if (typeof row.type === "string" && row.type) next.type = row.type;
  if (row.secret === true) next.secret = true;
  return next;
}

/** O formato "lines" do modo em massa: linhas vazias fora, `#` desativa, sem `:` é uma chave sem valor. */
function readLines(text: string): Array<Partial<ArkKvRow>> {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .map((line) => {
      const enabled = !line.startsWith("#");
      const body = enabled ? line : line.slice(1).trim();
      const colon = body.indexOf(":");
      const key = (colon < 0 ? body : body.slice(0, colon)).trim();
      return { key, value: colon < 0 ? "" : body.slice(colon + 1).trim(), enabled };
    });
}

/** O formato "json" do modo em massa: um array com os campos de cada linha; `null` quando o texto não é um. */
function readJson(text: string): Array<Partial<ArkKvRow>> | null {
  try {
    const parsed = JSON.parse(text) as unknown;
    if (!Array.isArray(parsed)) return null;
    return parsed.map((item) => (typeof item === "object" && item !== null ? (item as Partial<ArkKvRow>) : {}));
  } catch {
    return null;
  }
}

/** Campos de uma linha, para comparar duas listas. */
const ROW_FIELDS: ReadonlyArray<keyof ArkKvRow> = ["id", "key", "value", "enabled", "description", "type", "secret"];

/** As duas listas têm as mesmas linhas, na mesma ordem. */
function sameRows(a: ArkKvRow[], b: ArkKvRow[]): boolean {
  return a.length === b.length && a.every((row, index) => ROW_FIELDS.every((field) => row[field] === b[index][field]));
}

/** Célula de valor: o ark-input do componente ou o elemento que `valueField` criou. */
type ValueCell = HTMLElement & { value: string };

/** Nós de uma linha renderizada. */
type RowParts = {
  enabled: ArkCheckbox;
  key: ArkInput;
  value: ValueCell;
  secret: ArkButton | null;
  type: ArkSelect | null;
  description: ArkInput | null;
  remove: ArkButton;
};

/**
 * Editor de pares chave/valor: linhas `{ id, key, value, enabled }` com
 * ativar, editar, remover e adicionar, e um modo de edição em massa. Colunas
 * opcionais: `types` acrescenta um seletor do tipo do valor por linha (que
 * define o `type` do campo de valor: number, date, time...), `secret` um
 * cadeado por linha (fechado, o valor vira campo de senha com o olho para
 * revelar) e `description` um campo de descrição. Compõe ark-checkbox, ark-input, ark-select,
 * ark-textarea e ark-button, porque renderiza tudo a partir de `rows` (não há
 * filhos do usuário). O modo em massa é uma textarea em `bulk-format`
 * "lines" (`chave:valor` por linha, `#` desativa; tipo e descrição
 * preservados por posição) ou "json" (array com todos os campos), e
 * `mask-secrets` esconde nele os valores secretos. `change` publica as linhas
 * a cada edição, inclusive ao sair do modo em massa; adicionar e remover
 * anunciam a contagem ao leitor de tela. A célula de
 * valor é um ark-input; a propriedade `valueField` troca pelo elemento que o
 * app criar (um campo com autocomplete de `{{variável}}`, por exemplo), exceto
 * nas linhas secretas, que mantêm o campo de senha.
 */
export class ArkKvEditor extends HTMLElementBase {
  static readonly tagName = "ark-kv-editor";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkButton, ArkCheckbox, ArkInput, ArkSelect, ArkTextarea];

  private model: ArkKvRow[] = [];
  private toolbarEl: HTMLDivElement | null = null;
  private countEl: HTMLSpanElement | null = null;
  private bulkToggleEl: ArkButton | null = null;
  private listEl: HTMLDivElement | null = null;
  private emptyEl: HTMLParagraphElement | null = null;
  private bulkEl: ArkTextarea | null = null;
  private footerEl: HTMLDivElement | null = null;
  private addEl: ArkButton | null = null;
  private rowEls = new Map<string, HTMLDivElement>();
  private ownClasses: string[] = [];
  private syncingClass = false;
  /** Foco pedido para a próxima renderização (chave da linha nova, ou a linha vizinha após remover). */
  private focusRowId: string | null = null;
  /** Linhas de quando o modo em massa abriu: ids (e tipo/descrição no formato lines) reaproveitados por posição. */
  private bulkBase: ArkKvRow[] | null = null;
  /** Último texto em massa que o próprio componente escreveu, para não sobrescrever o que o usuário digita. */
  private bulkWritten = "";
  /** De que linha veio cada linha do texto em massa, para o valor que o `mask-secrets` esconde. */
  private readonly bulkLines = new BulkLines();
  /** Fábrica da célula de valor (`valueField`); sem ela, todo valor é um ark-input. */
  private valueFactory: ArkKvValueField | null = null;
  /** Células de valor criadas pela fábrica, que não recebem `type`/`reveal` do ark-input. */
  private customCells = new WeakSet<Element>();

  static get observedAttributes(): string[] {
    return [
      "rows",
      "bulk",
      "bulk-format",
      "mask-secrets",
      "types",
      "description",
      "secret",
      "key-placeholder",
      "value-placeholder",
      "description-placeholder",
      "readonly",
      "size",
      "lang",
      "locale-json",
      "theme",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    // Os `change` dos controles compostos (inputs, select, textarea, checkbox) não saem do host: quem escuta
    // `change` nele recebe só o CustomEvent com `detail.rows`, emitido pelo próprio host. Imediata porque
    // outros listeners no host correriam mesmo com stopPropagation.
    this.addEventListener("change", (event) => {
      if (event.target !== this) event.stopImmediatePropagation();
    });
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.listEl) this.render();
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (name === "rows") {
      // Atributo JSON: só o valor inicial; a propriedade é a fonte a partir daí.
      let parsed: unknown = [];
      try {
        parsed = JSON.parse(newValue || "[]");
      } catch {
        // JSON inválido: editor vazio.
      }
      if (!this.replaceModel(Array.isArray(parsed) ? parsed : [])) return;
    }
    // Colunas trocadas: as linhas são recriadas com a grid nova.
    if (name === "types" || name === "description" || name === "secret") this.resetRows();
    if (name === "mask-secrets") this.trackBulk();
    if (!this.listEl || !this.isConnected) return;
    this.updateAppearance();
  }

  /**
   * As linhas atuais (cópia); atribuir substitui o modelo. Pode ser o que veio no `change`, a cada tecla: linhas iguais
   * às atuais não mudam nada, e as que mudaram são atualizadas no lugar, pelo `id`, sem perder o foco.
   */
  get rows(): ArkKvRow[] {
    return this.model.map((row) => ({ ...row }));
  }

  set rows(value: ArkKvRow[] | string | null | undefined) {
    // Uma string é o JSON do atributo (React 19 e Vue gravam a prop como propriedade): segue o caminho do atributo.
    if (typeof value === "string") {
      this.setAttribute("rows", value);
      return;
    }
    if (this.replaceModel(Array.isArray(value) ? value : []) && this.isConnected) this.updateAppearance();
  }

  /** Modo de edição em massa (textarea). */
  get bulk(): boolean {
    return this.hasAttribute("bulk");
  }

  set bulk(value: boolean | string | null | undefined) {
    this.toggleAttribute("bulk", coerceBooleanAttr(value));
  }

  /** Formato do modo em massa. Padrão: "lines". */
  get bulkFormat(): ArkKvBulkFormat {
    return (this.getAttribute("bulk-format") || "").toLowerCase() === "json" ? "json" : "lines";
  }

  set bulkFormat(value: ArkKvBulkFormat | null | undefined) {
    reflectAttr(this, "bulk-format", value);
  }

  /** Tipos oferecidos na coluna de tipo (atributo `types`, separado por vírgula); vazio esconde a coluna. */
  get types(): string[] {
    return (this.getAttribute("types") || "")
      .split(",")
      .map((type) => type.trim())
      .filter(Boolean);
  }

  set types(value: string[] | string | null | undefined) {
    const list = Array.isArray(value) ? value.join(",") : value || "";
    if (list) {
      this.setAttribute("types", list);
    } else {
      this.removeAttribute("types");
    }
  }

  /** Coluna de descrição visível (atributo `description`). */
  get description(): boolean {
    return this.hasAttribute("description");
  }

  set description(value: boolean | string | null | undefined) {
    this.toggleAttribute("description", coerceBooleanAttr(value));
  }

  /** Cadeado de segredo por linha visível (atributo `secret`). */
  get secret(): boolean {
    return this.hasAttribute("secret");
  }

  set secret(value: boolean | string | null | undefined) {
    this.toggleAttribute("secret", coerceBooleanAttr(value));
  }

  /**
   * O modo em massa mostra pontos no lugar dos valores secretos, e o valor fica: só um texto novo no lugar dos pontos o
   * troca. Padrão: mostra os valores.
   */
  get maskSecrets(): boolean {
    return this.hasAttribute("mask-secrets");
  }

  set maskSecrets(value: boolean | string | null | undefined) {
    this.toggleAttribute("mask-secrets", coerceBooleanAttr(value));
  }

  /**
   * Fábrica da célula de valor (propriedade JS): o elemento que ela devolve substitui o ark-input da linha, exceto
   * nas linhas secretas, que mantêm o campo de senha; `null` numa linha mantém o ark-input nela.
   */
  get valueField(): ArkKvValueField | null {
    return this.valueFactory;
  }

  set valueField(value: ArkKvValueField | null | undefined) {
    this.valueFactory = typeof value === "function" ? value : null;
    // As células de valor são recriadas com a fábrica nova.
    this.resetRows();
    if (this.isConnected) this.updateAppearance();
  }

  get readonly(): boolean {
    return this.hasAttribute("readonly");
  }

  set readonly(value: boolean | string | null | undefined) {
    this.toggleAttribute("readonly", coerceBooleanAttr(value));
  }

  /** Acrescenta uma linha vazia (ou com os campos dados), foca a chave, emite `ark-add` e `change`, anuncia. */
  add(row: Partial<ArkKvRow> = {}): ArkKvRow {
    const next = cloneRow(row);
    const types = this.types;
    if (types.length > 0 && !next.type) next.type = types[0];
    this.model.push(next);
    this.focusRowId = next.id;
    this.updateAppearance();
    this.dispatchEvent(new CustomEvent("ark-add", { detail: { id: next.id }, bubbles: true, composed: true }));
    this.emitChange();
    this.announceCount();
    return next;
  }

  /** Remove a linha pelo id, emite `ark-delete` e `change`, anuncia; o foco vai para a linha seguinte. */
  delete(id: string): void {
    const index = this.model.findIndex((row) => row.id === id);
    if (index < 0) return;
    this.model.splice(index, 1);
    // A linha seguinte (ou a anterior) recebe o foco; sem nenhuma, o botão de adicionar.
    const nextFocus = this.model[index]?.id ?? this.model[index - 1]?.id ?? null;
    this.focusRowId = nextFocus;
    this.rowEls.get(id)?.remove();
    this.rowEls.delete(id);
    this.updateAppearance();
    if (!nextFocus) this.addEl?.focus();
    this.dispatchEvent(new CustomEvent("ark-delete", { detail: { id }, bubbles: true, composed: true }));
    this.emitChange();
    this.announceCount();
  }

  /** O foco vai à chave da primeira linha ou, sem linhas, ao botão de adicionar; no modo em massa, ao texto. */
  focus(options?: FocusOptions): void {
    const first = this.rowEls.get(this.model[0]?.id);
    (this.bulk ? this.bulkEl : first ? this.rowParts(first).key : this.addEl)?.focus(options);
  }

  /**
   * Texto do modo em massa no formato atual: `chave:valor` por linha (`#` nas desativadas) ou JSON. Com `mask-secrets`,
   * com os valores secretos escondidos; os de verdade estão em `rows`.
   */
  get bulkText(): string {
    const rows = this.maskSecrets
      ? this.model.map((row) => (row.secret && row.value ? { ...row, value: SECRET_MASK } : row))
      : this.model;
    if (this.bulkFormat === "json") {
      return JSON.stringify(
        rows.map(({ id: _id, ...fields }) => fields),
        null,
        2
      );
    }
    return rows.map((row) => `${row.enabled ? "" : "#"}${row.key}:${row.value}`).join("\n");
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  // Tipo efetivo: com a coluna de tipos, o que o select mostra (o da linha se está na lista, senão o primeiro).
  private effectiveType(row: ArkKvRow, types: string[]): string | undefined {
    return types.length > 0 ? (row.type && types.includes(row.type) ? row.type : types[0]) : row.type;
  }

  private getSize(): ArkSize {
    const size = (this.getAttribute("size") || "").toLowerCase();
    return size === "xs" || size === "sm" || size === "lg" || size === "xl" ? size : "md";
  }

  // Troca o modelo e diz se algo mudou. Os nós das linhas ficam: a próxima renderização reaproveita, move, cria e remove
  // pelo `id` (o campo em edição, recriado, perdia o foco a cada tecla num app que devolve as linhas do `change`).
  private replaceModel(rows: Partial<ArkKvRow>[]): boolean {
    const next = rows.map(cloneRow);
    if (sameRows(next, this.model.map(cloneRow))) return false;
    this.model = next;
    this.trackBulk();
    return true;
  }

  // Com o modo em massa aberto, a máscara de cada linha do texto passa a valer o segredo que a linha tem agora.
  private trackBulk(): void {
    if (this.bulkBase) this.bulkLines.start(this.rows);
  }

  // Descarta os nós das linhas: a próxima renderização recria tudo (colunas trocadas).
  private resetRows(): void {
    this.rowEls.clear();
    if (this.listEl) this.listEl.textContent = "";
  }

  private emitChange(): void {
    this.dispatchEvent(new CustomEvent("change", { detail: { rows: this.rows }, bubbles: true, composed: true }));
  }

  private announceCount(): void {
    const locale = this.getLocale();
    announce(this.model.length === 0 ? locale.noEntries : `${this.model.length} ${locale.entries}`);
  }

  // Texto em massa → linhas; `null` com um JSON inválido. O id vem da linha de mesma posição de quando o modo abriu e,
  // no formato lines, que não os escreve, também o tipo, a descrição e o segredo.
  private parseBulk(text: string): ArkKvRow[] | null {
    const json = this.bulkFormat === "json";
    const read = json ? readJson(text) : readLines(text);
    if (!read) return null;
    if (this.maskSecrets) return this.unmask(read, json);
    const base = this.bulkBase ?? this.model;
    return read.map((row, index) => {
      const { id, description, type, secret }: Partial<ArkKvRow> = base[index] ?? {};
      return cloneRow(json ? { ...row, id } : { ...row, id, description, type, secret });
    });
  }

  // Com `mask-secrets` a linha de origem é achada pela chave e pela ordem, e não pela posição: é ela que diz que valor
  // a máscara esconde. Uma cópia de uma linha fica com o valor e ganha um id próprio.
  private unmask(read: Array<Partial<ArkKvRow>>, json: boolean): ArkKvRow[] {
    const sources = this.bulkLines.sources(read);
    const rows = read.map((row, index) => {
      const source = sources[index];
      const id = sources.indexOf(source) === index ? source?.id : undefined;
      const value = this.bulkLines.value(row.value, source);
      if (json) return cloneRow({ ...row, id, value });
      return cloneRow({
        ...row,
        id,
        value,
        description: source?.description,
        type: source?.type,
        secret: source?.secret
      });
    });
    this.bulkLines.accept(rows, sources);
    return rows;
  }

  // --- Interação ---

  private readonly handleBulkInput = (): void => {
    if (!this.bulkEl) return;
    const parsed = this.parseBulk(this.bulkEl.value);
    // JSON inválido no meio da digitação: o modelo fica como está e o campo sinaliza o erro.
    this.bulkEl.toggleAttribute("error", parsed === null);
    if (parsed === null) return;
    this.model = parsed;
    this.updateCount();
    this.emitChange();
  };

  private toggleBulk(): void {
    const leaving = this.bulk;
    this.bulk = !leaving;
    if (leaving) {
      // Saiu do modo em massa: a tabela é reconstruída a partir do texto e o app recebe as linhas de novo.
      this.resetRows();
      this.updateAppearance();
      this.emitChange();
      this.addEl?.focus();
    } else {
      this.updateAppearance();
      this.bulkEl?.focus();
    }
  }

  // --- Renderização ---

  private render(): void {
    const toolbar = document.createElement("div");
    toolbar.setAttribute("data-ark-chrome", "toolbar");
    const count = document.createElement("span");
    const bulkToggle = document.createElement("ark-button") as ArkButton;
    bulkToggle.setAttribute("variant", "ghost");
    bulkToggle.setAttribute("intent", "neutral");
    bulkToggle.addEventListener("click", () => this.toggleBulk());
    toolbar.append(count, bulkToggle);

    const list = document.createElement("div");
    list.setAttribute("role", "group");
    const empty = document.createElement("p");
    empty.hidden = true;

    const bulk = document.createElement("ark-textarea") as ArkTextarea;
    bulk.setAttribute("monospace", "");
    bulk.setAttribute("autosize", "");
    bulk.setAttribute("rows", "4");
    bulk.setAttribute("resize", "vertical");
    bulk.hidden = true;
    bulk.addEventListener("input", this.handleBulkInput);

    const footer = document.createElement("div");
    footer.setAttribute("data-ark-chrome", "footer");
    const add = document.createElement("ark-button") as ArkButton;
    add.setAttribute("variant", "outline");
    add.addEventListener("click", () => this.add());
    footer.appendChild(add);

    this.append(toolbar, list, empty, bulk, footer);

    this.toolbarEl = toolbar;
    this.countEl = count;
    this.bulkToggleEl = bulkToggle;
    this.listEl = list;
    this.emptyEl = empty;
    this.bulkEl = bulk;
    this.footerEl = footer;
    this.addEl = add;
  }

  // Um campo de texto de uma linha: atualiza o campo do modelo a cada input.
  private createField(rowId: string, field: "key" | "value" | "description", size: ArkSize): ArkInput {
    const input = document.createElement("ark-input") as ArkInput;
    input.setAttribute("size", size);
    input.setAttribute("autocomplete", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("data-ark-field", field);
    input.addEventListener("input", (event) => {
      event.stopPropagation();
      const current = this.model.find((item) => item.id === rowId);
      if (!current) return;
      current[field] = input.value;
      if (field === "key") this.labelRow(rowId, this.getLocale());
      this.emitChange();
    });
    return input;
  }

  private createRowEl(row: ArkKvRow, size: ArkSize, locale: ArkLocale): HTMLDivElement {
    const el = document.createElement("div");
    el.setAttribute("role", "group");
    el.setAttribute("data-ark-chrome", "row");
    el.dataset.rowId = row.id;

    const enabled = document.createElement("ark-checkbox") as ArkCheckbox;
    enabled.setAttribute("size", size);
    enabled.addEventListener("change", () => {
      const current = this.model.find((item) => item.id === row.id);
      if (!current) return;
      current.enabled = enabled.checked;
      el.classList.toggle("ark:opacity-60", !current.enabled);
      this.emitChange();
    });

    const key = this.createField(row.id, "key", size);
    const value = this.createValueCell(row, size);

    const remove = document.createElement("ark-button") as ArkButton;
    remove.setAttribute("variant", "ghost");
    remove.setAttribute("intent", "neutral");
    remove.setAttribute("icon-only", "");
    remove.setAttribute("size", size);
    remove.setAttribute("aria-label", locale.deleteRow);
    remove.title = locale.deleteRow;
    remove.innerHTML = TRASH_SVG;
    remove.addEventListener("click", () => this.delete(row.id));

    // Colunas ausentes ficam fora do DOM: a grid só conhece as visíveis.
    el.append(enabled, key, value);
    if (this.secret) {
      const secret = document.createElement("ark-button") as ArkButton;
      secret.setAttribute("variant", "ghost");
      secret.setAttribute("intent", "neutral");
      secret.setAttribute("icon-only", "");
      secret.setAttribute("size", size);
      secret.addEventListener("click", () => {
        const current = this.model.find((item) => item.id === row.id);
        if (!current) return;
        current.secret = !current.secret;
        if (!current.secret) delete current.secret;
        this.updateAppearance();
        this.emitChange();
      });
      el.appendChild(secret);
    }
    if (this.types.length > 0) {
      const type = document.createElement("ark-select") as ArkSelect;
      type.setAttribute("size", size);
      type.addEventListener("change", () => {
        const current = this.model.find((item) => item.id === row.id);
        if (!current) return;
        current.type = type.value;
        // O campo de valor segue o tipo (number, date...).
        this.updateAppearance();
        this.emitChange();
      });
      el.appendChild(type);
    }
    if (this.description) el.appendChild(this.createField(row.id, "description", size));
    el.appendChild(remove);
    return el;
  }

  // Célula de valor: com `valueField` e fora das linhas secretas, o elemento da fábrica; senão o ark-input.
  private createValueCell(row: ArkKvRow, size: ArkSize): ValueCell {
    const custom =
      this.valueFactory && !(this.secret && row.secret === true)
        ? this.valueFactory({ row: { ...row }, type: this.effectiveType(row, this.types) ?? "", size })
        : null;

    if (!(custom instanceof HTMLElement)) {
      const value = this.createField(row.id, "value", size);
      // Enter no valor da última linha acrescenta a próxima, como numa tabela.
      value.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" || isComposingKey(event) || this.readonly) return;
        if (this.model[this.model.length - 1]?.id !== row.id) return;
        event.preventDefault();
        this.add();
      });
      return value;
    }

    const cell = custom as ValueCell;
    cell.setAttribute("data-ark-field", "value");
    this.customCells.add(cell);
    // O campo do app pode emitir `input` antes de atualizar `value` (e `change` depois): só um valor novo conta.
    const sync = (): void => {
      const current = this.model.find((item) => item.id === row.id);
      const next = cell.value;
      if (!current || typeof next !== "string" || next === current.value) return;
      current.value = next;
      this.emitChange();
    };
    cell.addEventListener("input", (event) => {
      event.stopPropagation();
      sync();
    });
    cell.addEventListener("change", sync);
    // Enter que o campo não consumiu, ou o `ark-submit` de um campo que consome o Enter, na última linha acrescenta
    // a próxima.
    const addNext = (event: Event): void => {
      if (this.readonly || event.defaultPrevented) return;
      if (this.model[this.model.length - 1]?.id !== row.id) return;
      if (event.cancelable) event.preventDefault();
      this.add();
    };
    cell.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !isComposingKey(event)) addNext(event);
    });
    cell.addEventListener("ark-submit", addNext);
    return cell;
  }

  // Filhos diretos da linha: uma célula de valor do app pode ter botões, selects e campos próprios dentro.
  private rowParts(el: HTMLDivElement): RowParts {
    return {
      enabled: el.querySelector(":scope > ark-checkbox") as ArkCheckbox,
      key: el.querySelector(':scope > ark-input[data-ark-field="key"]') as ArkInput,
      value: el.querySelector(':scope > [data-ark-field="value"]') as ValueCell,
      secret: this.secret ? (el.querySelector(":scope > ark-button") as ArkButton) : null,
      type: el.querySelector(":scope > ark-select"),
      description: el.querySelector(':scope > ark-input[data-ark-field="description"]'),
      remove: el.querySelector(":scope > ark-button:last-of-type") as ArkButton
    };
  }

  // A chave da linha ou, sem ela, a posição: dá contexto a "Excluir linha", "Segredo" e "Tipo", iguais em toda linha.
  private labelRow(rowId: string, locale: ArkLocale): void {
    const el = this.rowEls.get(rowId);
    const index = this.model.findIndex((item) => item.id === rowId);
    if (!el || index < 0) return;
    const name = this.model[index].key.trim() || locale.rowNumber.replace("{row}", String(index + 1));
    el.setAttribute("aria-label", name);
    this.rowParts(el).enabled.setAttribute("aria-label", name);
  }

  // Classes de grid por combinação de colunas (segredo, tipo, descrição): literais completas, para o Tailwind
  // gerar todas. Ordem das colunas: ativo, chave, valor, cadeado, tipo, descrição, remover.
  private gridClass(secret: boolean, types: boolean, description: boolean): string {
    const grids: Record<string, string> = {
      "": "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto]",
      s: "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto_auto]",
      t: "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto_auto]",
      d: "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]",
      st: "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto_auto_auto]",
      sd: "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto_minmax(0,1fr)_auto]",
      td: "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto_minmax(0,1fr)_auto]",
      std: "ark:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto_auto_minmax(0,1fr)_auto]"
    };
    return grids[`${secret ? "s" : ""}${types ? "t" : ""}${description ? "d" : ""}`];
  }

  // Sincroniza cada linha do modelo com o seu nó, criando, atualizando e ordenando sem recriar o que existe.
  private syncRows(size: ArkSize, locale: ArkLocale): void {
    if (!this.listEl) return;
    const readonly = this.readonly;
    const types = this.types;
    const withDescription = this.description;
    const keyPlaceholder = this.getAttribute("key-placeholder") || "";
    const valuePlaceholder = this.getAttribute("value-placeholder") || "";
    const descriptionPlaceholder = this.getAttribute("description-placeholder") || "";
    const withSecret = this.secret;
    const grid = this.gridClass(withSecret, types.length > 0, withDescription);
    let previous: HTMLDivElement | null = null;

    // As linhas que saíram vão antes: com elas no lugar, as de baixo mudariam de posição, e mover o campo em edição tira o
    // foco dele.
    const ids = new Set(this.model.map((row) => row.id));
    for (const [id, el] of this.rowEls) {
      if (ids.has(id)) continue;
      el.remove();
      this.rowEls.delete(id);
    }

    for (const row of this.model) {
      let el = this.rowEls.get(row.id);
      if (!el) {
        el = this.createRowEl(row, size, locale);
        this.rowEls.set(row.id, el);
      }
      // Ordem do modelo: insere depois da anterior.
      const anchor: ChildNode | null = previous ? previous.nextSibling : this.listEl.firstChild;
      if (el !== anchor) this.listEl.insertBefore(el, anchor);
      previous = el;

      const rowType = this.effectiveType(row, types);
      const isSecret = withSecret && row.secret === true;

      // Com `valueField`, segredo e tipo decidem a célula (a fábrica recebe o tipo, o segredo fica no campo de
      // senha): quando mudam, a célula de valor é recriada. Sem fábrica o ark-input só troca de `type`.
      if (this.valueFactory) {
        const valueKey = `${isSecret}|${rowType ?? ""}`;
        if (el.dataset.arkValueKey !== undefined && el.dataset.arkValueKey !== valueKey) {
          this.rowParts(el).value.replaceWith(this.createValueCell(row, size));
        }
        el.dataset.arkValueKey = valueKey;
      }

      const parts = this.rowParts(el);
      el.className = [
        "ark:grid ark:items-center ark:gap-2 ark:px-3 ark:py-1.5",
        grid,
        row.enabled ? "" : "ark:opacity-60"
      ]
        .join(" ")
        .trim();
      this.labelRow(row.id, locale);
      parts.enabled.checked = row.enabled;
      parts.enabled.disabled = readonly;
      parts.enabled.setAttribute("size", size);

      const fields: Array<[ValueCell | null, string, string, string, string]> = [
        [parts.key, row.key, keyPlaceholder, locale.entryKey, "key"],
        [parts.value, row.value, valuePlaceholder, locale.entryValue, "value"],
        [parts.description, row.description ?? "", descriptionPlaceholder, locale.entryDescription, "description"]
      ];
      for (const [input, text, placeholder, name, part] of fields) {
        if (!input) continue;
        if (input.value !== text) input.value = text;
        input.setAttribute("placeholder", placeholder);
        input.setAttribute("aria-label", placeholder || name);
        input.setAttribute("size", size);
        input.toggleAttribute("readonly", readonly);
        applyTestHooks(this, "kv-editor", input, part);
      }

      // Campo de valor: senha com o olho quando é segredo; senão o tipo efetivo (number, date...) ou texto. A célula
      // da fábrica decide o próprio tipo (recebe `type` no contexto).
      if (!this.customCells.has(parts.value)) {
        parts.value.setAttribute("type", isSecret ? "password" : (VALUE_INPUT_TYPES[rowType ?? ""] ?? "text"));
        parts.value.toggleAttribute("reveal", isSecret);
      }

      if (parts.secret) {
        parts.secret.setAttribute("aria-label", locale.secret);
        parts.secret.title = locale.secret;
        parts.secret.setAttribute("aria-pressed", isSecret ? "true" : "false");
        // Fechado ganha a cor primary, para o estado ser visível sem depender só do glifo.
        parts.secret.setAttribute("intent", isSecret ? "primary" : "neutral");
        parts.secret.setAttribute("size", size);
        parts.secret.toggleAttribute("disabled", readonly);
        if (parts.secret.getAttribute("data-ark-locked") !== String(isSecret)) {
          parts.secret.innerHTML = isSecret ? LOCK_CLOSED_SVG : LOCK_OPEN_SVG;
          parts.secret.setAttribute("data-ark-locked", String(isSecret));
        }
        applyTestHooks(this, "kv-editor", parts.secret, "secret");
      }

      if (parts.type) {
        parts.type.options = types.map((type) => ({ value: type, label: type }));
        if (rowType && parts.type.value !== rowType) parts.type.value = rowType;
        parts.type.setAttribute("aria-label", locale.type);
        parts.type.setAttribute("size", size);
        parts.type.toggleAttribute("disabled", readonly);
        applyTestHooks(this, "kv-editor", parts.type, "type");
      }

      parts.remove.setAttribute("size", size);
      parts.remove.toggleAttribute("disabled", readonly);
      parts.remove.setAttribute("aria-label", locale.deleteRow);
      parts.remove.title = locale.deleteRow;

      applyTestHooks(this, "kv-editor", el, "row");
      applyTestHooks(this, "kv-editor", parts.enabled, "enabled");
      applyTestHooks(this, "kv-editor", parts.remove, "delete");
    }

    if (this.focusRowId) {
      const target = this.rowEls.get(this.focusRowId);
      this.focusRowId = null;
      if (target) this.rowParts(target).key?.focus();
    }
  }

  private updateCount(): void {
    if (!this.countEl) return;
    const locale = this.getLocale();
    this.countEl.textContent = this.model.length === 0 ? locale.noEntries : `${this.model.length} ${locale.entries}`;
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
    if (
      !this.toolbarEl ||
      !this.countEl ||
      !this.bulkToggleEl ||
      !this.listEl ||
      !this.emptyEl ||
      !this.bulkEl ||
      !this.footerEl ||
      !this.addEl
    ) {
      return;
    }

    const locale = this.getLocale();
    const size = this.getSize();
    const bulk = this.bulk;
    const readonly = this.readonly;
    const textSize = size === "xs" || size === "sm" ? "ark:text-xs" : "ark:text-sm";
    const smallButton = size === "xl" ? "md" : size === "lg" ? "sm" : "xs";

    this.applyOwnClasses(
      "ark:block ark:overflow-hidden ark:rounded-lg ark:border ark:border-border ark:bg-surface ark:text-fg".split(" ")
    );

    this.toolbarEl.className =
      "ark:flex ark:items-center ark:justify-between ark:gap-2 ark:border-b ark:border-border ark:px-3 ark:py-1.5";
    this.countEl.className = [textSize, "ark:text-fg-muted"].join(" ");
    this.updateCount();
    this.bulkToggleEl.textContent = bulk ? locale.tableEdit : locale.bulkEdit;
    this.bulkToggleEl.setAttribute("size", smallButton);
    this.bulkToggleEl.toggleAttribute("disabled", readonly);

    // Ao abrir o modo em massa, guarda as linhas de referência; ao fechar, solta.
    if (bulk && !this.bulkBase) {
      this.bulkBase = this.rows;
      this.bulkWritten = "";
      this.trackBulk();
    }
    if (!bulk) {
      this.bulkBase = null;
      this.bulkLines.stop();
    }

    this.listEl.hidden = bulk;
    this.listEl.setAttribute("aria-label", locale.entries);
    this.listEl.className = "ark:divide-y ark:divide-border";
    if (!bulk) this.syncRows(size, locale);

    this.emptyEl.hidden = bulk || this.model.length > 0;
    this.emptyEl.textContent = locale.noEntries;
    this.emptyEl.className = ["ark:m-0 ark:px-3 ark:py-4 ark:text-center ark:text-fg-muted", textSize].join(" ");

    this.bulkEl.hidden = !bulk;
    this.bulkEl.className = "ark:block ark:p-3";
    this.bulkEl.setAttribute("size", size);
    this.bulkEl.setAttribute("aria-label", locale.bulkEdit);
    const masked = this.maskSecrets && !readonly && this.model.some((row) => row.secret && row.value);
    reflectAttr(this.bulkEl, "helper", masked ? locale.maskedSecrets : null);
    this.bulkEl.setAttribute(
      "placeholder",
      this.bulkFormat === "json"
        ? '[{ "key": "", "value": "", "enabled": true }]'
        : `${this.getAttribute("key-placeholder") || locale.entryKey}:${this.getAttribute("value-placeholder") || locale.entryValue}`
    );
    this.bulkEl.toggleAttribute("readonly", readonly);
    for (const attr of ["theme", "lang", "locale-json"]) {
      const value = this.getAttribute(attr);
      if (value) {
        this.bulkEl.setAttribute(attr, value);
      } else {
        this.bulkEl.removeAttribute(attr);
      }
    }
    // Só escreve o texto quando o próprio componente mudou o modelo (abrir o modo, `rows` novo, formato
    // trocado); o que o usuário digita fica como está.
    if (bulk) {
      const text = this.bulkText;
      if (text !== this.bulkWritten && this.bulkEl.value !== text) {
        this.bulkEl.value = text;
        this.bulkEl.removeAttribute("error");
        this.trackBulk();
      }
      this.bulkWritten = text;
    } else if (this.bulkEl.value) {
      // O texto traz em claro os valores secretos: fora do modo em massa, não fica guardado no campo escondido.
      this.bulkEl.value = "";
      this.bulkEl.removeAttribute("error");
    }

    this.footerEl.hidden = bulk;
    this.footerEl.className = "ark:border-t ark:border-border ark:px-3 ark:py-1.5";
    this.addEl.textContent = locale.add;
    this.addEl.setAttribute("size", smallButton);
    this.addEl.toggleAttribute("disabled", readonly);

    applyTestHooks(this, "kv-editor", this);
    applyTestHooks(this, "kv-editor", this.listEl, "list");
    applyTestHooks(this, "kv-editor", this.emptyEl, "empty");
    applyTestHooks(this, "kv-editor", this.bulkEl, "bulk");
    applyTestHooks(this, "kv-editor", this.bulkToggleEl, "bulk-toggle");
    applyTestHooks(this, "kv-editor", this.addEl, "add");
  }
}

export default ArkKvEditor;
