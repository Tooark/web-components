import type { ArkIntent } from "@tooark/core";
import { resolveLocale } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

type ArkClockColumn = "hours" | "minutes" | "seconds" | "meridiem";

/** Quantas opções Page Up e Page Down saltam na coluna. */
const PAGE_OPTIONS = 5;

/** Pausa, em ms, até a qual o segundo dígito completa o primeiro (4 e 5 levam ao 45). */
const DIGITS_MS = 1000;

type ArkClockPalette = {
  container: string;
  columnLabel: string;
  option: string;
  optionSelected: string;
  focusRing: string;
};

/**
 * Superfície de seleção de hora — colunas digitais roláveis de hora/minuto
 * (/segundo), no estilo DigitalClock do MUI. Valor sempre em 24h "HH:mm:ss";
 * `hours-format="12"` só muda a exibição (coluna AM/PM). Na coluna em foco,
 * digitar o número leva à opção dele.
 */
export class ArkClock extends HTMLElementBase {
  static readonly tagName = "ark-clock";

  private root: HTMLDivElement | null = null;
  private columnEls = new Map<ArkClockColumn, HTMLDivElement>();
  private syncingValue = false;
  /** Colunas sem altura (popup, diálogo ou aba fechada): centralizam a hora escolhida quando aparecem. */
  private readonly unseenColumns = new Set<Element>();
  private resizeObserver: ResizeObserver | null = null;
  /** O que a pessoa digitou por último, em qual coluna e quando. */
  private typed: { column: Element | null; text: string; time: number } = { column: null, text: "", time: 0 };

  static get observedAttributes(): string[] {
    return ["value", "seconds", "step-minutes", "hours-format", "lang", "locale-json", "theme", "intent", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.build();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.resizeObserver?.disconnect();
    // Fora da página o navegador zera a rolagem das colunas: a volta é uma montagem nova.
    this.columnEls.clear();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || !this.root) return;
    if (this.syncingValue && name === "value") return;
    // O tema é só CSS.
    if (name === "theme") return;

    if (name === "value") {
      // Mudança externa: só re-seleciona, sem reconstruir colunas.
      this.updateSelection(true);
      return;
    }

    this.build();
  }

  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value);
  }

  /** O foco vai à hora que está na ordem do Tab: a escolhida ou, sem uma, a primeira. */
  focus(options?: FocusOptions): void {
    this.columnEls.get("hours")?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus(options);
  }

  private getIntent(): ArkIntent {
    const intent = (this.getAttribute("intent") || "").toLowerCase();
    if (
      intent === "primary" ||
      intent === "secondary" ||
      intent === "success" ||
      intent === "warning" ||
      intent === "danger" ||
      intent === "info" ||
      intent === "neutral"
    ) {
      return intent;
    }
    return "primary";
  }

  private showSeconds(): boolean {
    return this.hasAttribute("seconds");
  }

  private is12h(): boolean {
    return this.getAttribute("hours-format") === "12";
  }

  private getStepMinutes(): number {
    const parsed = Number(this.getAttribute("step-minutes") || "1");
    if (!Number.isFinite(parsed)) return 1;
    return Math.min(30, Math.max(1, Math.floor(parsed)));
  }

  private parseValue(): { h: number; m: number; s: number } | null {
    const value = this.getAttribute("value");
    if (!value) return null;
    const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    const s = Number(match[3] || "0");
    if (h > 23 || m > 59 || s > 59) return null;
    return { h, m, s };
  }

  private getPalette(intent: ArkIntent): ArkClockPalette {
    const selectedByIntent: Record<ArkIntent, string> = {
      primary: "ark:bg-primary ark:text-primary-fg",
      secondary: "ark:bg-secondary ark:text-secondary-fg",
      success: "ark:bg-success ark:text-success-fg",
      warning: "ark:bg-warning ark:text-warning-fg",
      danger: "ark:bg-danger ark:text-danger-fg",
      info: "ark:bg-info ark:text-info-fg",
      neutral: "ark:bg-neutral ark:text-neutral-fg"
    };

    return {
      container:
        "ark:inline-flex ark:flex-col ark:gap-1 ark:rounded-lg ark:border ark:border-border ark:bg-surface ark:p-2 ark:shadow-sm",
      columnLabel:
        "ark:px-1 ark:pb-1 ark:text-center ark:text-2xs ark:font-medium ark:uppercase ark:tracking-wide ark:text-fg-muted",
      option: "ark:text-fg-soft ark:hover:bg-surface-muted",
      optionSelected: `${selectedByIntent[intent]} ark:font-semibold ark:forced-selected`,
      focusRing: "ark:focus:ring-ring"
    };
  }

  private selectPart(column: ArkClockColumn, optionValue: number): void {
    const current = this.parseValue() || { h: 0, m: 0, s: 0 };

    if (column === "hours") {
      current.h = this.is12h() ? (current.h >= 12 ? (optionValue % 12) + 12 : optionValue % 12) : optionValue;
    } else if (column === "minutes") {
      current.m = optionValue;
    } else if (column === "seconds") {
      current.s = optionValue;
    } else {
      // meridiem: 0 = AM, 1 = PM
      current.h = optionValue === 1 ? (current.h % 12) + 12 : current.h % 12;
    }

    const pad = (n: number): string => String(n).padStart(2, "0");
    const value = `${pad(current.h)}:${pad(current.m)}${this.showSeconds() ? `:${pad(current.s)}` : ":00"}`;

    this.syncingValue = true;
    this.setAttribute("value", value);
    this.syncingValue = false;

    this.updateSelection(false);
    this.dispatchEvent(new CustomEvent("ark-change", { detail: { value }, bubbles: true, composed: true }));
  }

  private selectedValueFor(column: ArkClockColumn): number | null {
    const parsed = this.parseValue();
    if (!parsed) return null;
    if (column === "hours") return this.is12h() ? parsed.h % 12 : parsed.h;
    if (column === "minutes") return parsed.m;
    if (column === "seconds") return parsed.s;
    return parsed.h >= 12 ? 1 : 0;
  }

  /** Atualiza classes/aria das opções sem reconstruir (evita saltos de scroll). */
  private updateSelection(center: boolean): void {
    const palette = this.getPalette(this.getIntent());
    const base = `ark:w-12 ark:shrink-0 ark:rounded-md ark:px-1 ark:py-1.5 ark:text-center ark:text-sm ark:transition ark:focus:outline-none ark:focus:ring-2 ${palette.focusRing}`;

    for (const [column, columnEl] of this.columnEls) {
      const selected = this.selectedValueFor(column);
      const options = Array.from(columnEl.querySelectorAll<HTMLButtonElement>("button"));
      // Toda coluna tem uma parada do Tab. Um minuto fora do passo (10:07 de 15 em 15) não marca opção nenhuma: a parada é
      // a mais próxima abaixo dele, sem mudar o valor.
      const stop = options.filter((option) => Number(option.dataset.value) <= (selected ?? 0)).pop() ?? options[0];
      for (const option of options) {
        const isSelected = selected !== null && Number(option.dataset.value) === selected;
        option.className = `${base} ${isSelected ? palette.optionSelected : palette.option}`;
        option.setAttribute("aria-selected", isSelected ? "true" : "false");
        option.tabIndex = option === stop ? 0 : -1;
      }
      if (center && selected !== null) this.centerOption(columnEl);
    }
  }

  /** Leva ao meio da coluna a opção escolhida, ou a mais próxima dela. */
  private centerOption(columnEl: HTMLElement): void {
    const option = columnEl.querySelector<HTMLElement>('button[tabindex="0"]');
    if (option) columnEl.scrollTop = option.offsetTop - columnEl.clientHeight / 2 + option.clientHeight / 2;
  }

  // Uma coluna só rola depois de ter altura, e a do popup do ark-datepicker nasce escondida. O observador avisa quando ela
  // aparece, antes de ser desenhada, e a cada nova abertura.
  private observeColumns(): void {
    if (typeof ResizeObserver === "undefined") return;
    this.resizeObserver ??= new ResizeObserver((entries) => {
      for (const { target } of entries) {
        if (target.clientHeight === 0) this.unseenColumns.add(target);
        else if (this.unseenColumns.delete(target) && this.parseValue()) this.centerOption(target as HTMLElement);
      }
    });
    for (const columnEl of this.columnEls.values()) this.resizeObserver.observe(columnEl);
  }

  /** A opção em foco, pela coluna e pelo valor: o nó dela não sobrevive ao `build()`. */
  private focusedOption(): { column: ArkClockColumn; value: string } | null {
    for (const [column, columnEl] of this.columnEls) {
      const option = columnEl.querySelector<HTMLButtonElement>("button:focus");
      if (option) return { column, value: option.dataset.value ?? "" };
    }
    return null;
  }

  /** Devolve o foco à mesma opção. Se ela saiu da lista, à parada do Tab da coluna; sem a coluna, à das horas. */
  private restoreFocus({ column, value }: { column: ArkClockColumn; value: string }): void {
    const columnEl = this.columnEls.get(column);
    const option =
      columnEl?.querySelector<HTMLElement>(`button[data-value="${value}"]`) ??
      (columnEl ?? this.columnEls.get("hours"))?.querySelector<HTMLElement>('button[tabindex="0"]');
    option?.focus();
  }

  // Só o foco anda; quem escolhe a hora é o Enter, o Espaço ou o clique.
  private readonly handleColumnKeydown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement | null;
    const column = event.currentTarget as HTMLElement;
    if (target?.tagName !== "BUTTON") return;

    let next: Element | null | undefined;
    if (event.key === "ArrowDown") next = target.nextElementSibling;
    else if (event.key === "ArrowUp") next = target.previousElementSibling;
    else if (event.key === "Home") next = column.firstElementChild;
    else if (event.key === "End") next = column.lastElementChild;
    // Com Ctrl, Alt ou Meta a tecla é do navegador (Ctrl+Page Down troca de aba).
    else if (!event.ctrlKey && !event.altKey && !event.metaKey) {
      const index = Array.prototype.indexOf.call(column.children, target);
      if (event.key === "PageDown") next = column.children[index + PAGE_OPTIONS] ?? column.lastElementChild;
      else if (event.key === "PageUp") next = column.children[index - PAGE_OPTIONS] ?? column.firstElementChild;
      else next = this.typedOption(event, column);
    }
    if (next === undefined) return;

    event.preventDefault();
    (next as HTMLElement | null)?.focus();
  };

  /**
   * A opção que a tecla pede: a do número digitado (dois dígitos em sequência formam um só) ou, sem ela, a primeira que
   * começa com a tecla (30 numa coluna de 15 em 15; A e P no período).
   */
  private typedOption(event: KeyboardEvent, column: Element): Element | undefined {
    if (event.key.length !== 1 || !event.key.trim()) return undefined;
    const options = Array.from(column.children, (option) => ({ option, text: option.textContent ?? "" }));
    const find = (typed: string): Element | undefined =>
      (
        options.find(({ text }) => Number(text) === Number(typed)) ??
        options.find(({ text }) => text.toLowerCase().startsWith(typed))
      )?.option;

    const key = event.key.toLowerCase();
    const following = this.typed.column === column && event.timeStamp - this.typed.time < DIGITS_MS;
    const joined = following ? this.typed.text + key : key;
    // O que não forma um número da coluna começa outro: 4 e 5 nas horas levam às 05.
    const found = find(joined);
    this.typed = { column, text: found ? joined : key, time: event.timeStamp };
    return found ?? find(key);
  }

  private build(): void {
    const palette = this.getPalette(this.getIntent());
    const loc = resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);

    // As colunas são refeitas: o foco e a rolagem de quem está usando o relógio voltam para o mesmo lugar no fim.
    const focused = this.focusedOption();
    const before = new Map<ArkClockColumn, { scrollTop: number; options: number }>();
    for (const [column, { clientHeight, scrollTop, childElementCount }] of this.columnEls) {
      if (clientHeight > 0) before.set(column, { scrollTop, options: childElementCount });
    }

    this.root?.remove();
    this.columnEls.clear();
    this.unseenColumns.clear();
    this.resizeObserver?.disconnect();

    const container = document.createElement("div");
    container.className = palette.container;
    applyTestHooks(this, "clock", container);

    const columnsRow = document.createElement("div");
    columnsRow.className = "ark:flex ark:gap-1";

    const columns: Array<{ column: ArkClockColumn; label: string; options: Array<{ value: number; text: string }> }> =
      [];

    if (this.is12h()) {
      columns.push({
        column: "hours",
        label: loc.hours,
        options: Array.from({ length: 12 }, (_, i) => ({ value: i, text: i === 0 ? "12" : String(i).padStart(2, "0") }))
      });
    } else {
      columns.push({
        column: "hours",
        label: loc.hours,
        options: Array.from({ length: 24 }, (_, i) => ({ value: i, text: String(i).padStart(2, "0") }))
      });
    }

    const step = this.getStepMinutes();
    columns.push({
      column: "minutes",
      label: loc.minutes,
      options: Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({
        value: i * step,
        text: String(i * step).padStart(2, "0")
      }))
    });

    if (this.showSeconds()) {
      columns.push({
        column: "seconds",
        label: loc.seconds,
        options: Array.from({ length: 60 }, (_, i) => ({ value: i, text: String(i).padStart(2, "0") }))
      });
    }

    if (this.is12h()) {
      columns.push({
        column: "meridiem",
        label: loc.dayPeriod,
        options: [
          { value: 0, text: loc.am },
          { value: 1, text: loc.pm }
        ]
      });
    }

    for (const { column, label, options } of columns) {
      const wrap = document.createElement("div");
      wrap.className = "ark:flex ark:flex-col";

      const labelEl = document.createElement("div");
      labelEl.className = palette.columnLabel;
      labelEl.textContent = label;
      labelEl.setAttribute("aria-hidden", "true");

      const list = document.createElement("div");
      // A parada do Tab de uma coluna é uma opção. O Firefox põe na ordem toda área que rola, e a coluna virava uma parada a
      // mais, em que as setas não mudam a hora.
      list.tabIndex = -1;
      list.setAttribute("role", "listbox");
      list.setAttribute("aria-label", label);
      // A folga de 2 px (e a margem que a compensa) deixa o anel de foco inteiro: a rolagem recorta o que passa da borda.
      // `relative`: a conta da centralização parte do começo da coluna.
      list.className =
        "ark:relative ark:-mx-0.5 ark:flex ark:h-56 ark:scroll-p-0.5 ark:flex-col ark:gap-0.5 ark:overflow-y-auto ark:p-0.5";
      list.addEventListener("keydown", this.handleColumnKeydown);
      applyTestHooks(this, "clock", list, column);

      for (const option of options) {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("role", "option");
        button.dataset.value = String(option.value);
        button.textContent = option.text;
        button.addEventListener("click", () => this.selectPart(column, option.value));
        list.appendChild(button);
      }

      wrap.appendChild(labelEl);
      wrap.appendChild(list);
      columnsRow.appendChild(wrap);
      this.columnEls.set(column, list);
    }

    container.appendChild(columnsRow);
    this.appendChild(container);
    this.root = container;

    this.updateSelection(false);
    for (const [column, columnEl] of this.columnEls) {
      const previous = before.get(column);
      if (previous?.options === columnEl.childElementCount) columnEl.scrollTop = previous.scrollTop;
      else this.unseenColumns.add(columnEl);
    }
    this.observeColumns();
    if (focused) this.restoreFocus(focused);
  }
}

export default ArkClock;
