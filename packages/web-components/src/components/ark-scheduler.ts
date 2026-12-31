import type { ArkIntent, ArkSchedulerEvent, ArkSchedulerView } from "@tooark/core";
import { type ArkLocale, announce, arkEnter, resolveLocale } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkToggle } from "./ark-toggle";
import { ArkToggleGroup } from "./ark-toggle-group";
import {
  addDays,
  addMonths,
  formatISODate,
  formatISODateTime,
  isSameDay,
  minutesSinceMidnight,
  pad2,
  parseLocalDate,
  parseLocalDateTime,
  startOfDay,
  startOfWeek
} from "./date-utils";
import { HTMLElementBase } from "./html-element-base";
import { intentColors } from "./intent-colors";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { NarrowHost, pxAttr } from "./narrow-host";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

type ArkSchedulerPalette = {
  container: string;
  headerText: string;
  navButton: string;
  mutedText: string;
  gridLine: string;
  columnBorder: string;
  slotHover: string;
  todayColumn: string;
  monthCellBase: string;
  monthCellMuted: string;
  agendaRow: string;
};

/** Um evento com as datas já convertidas. */
type DatedEvent = { event: ArkSchedulerEvent; start: Date; end: Date };

/** Eventos de um dia, em ordem de início: os de dia inteiro e os com hora. */
type DayEvents = { allDay: DatedEvent[]; timed: DatedEvent[] };

type PlacedEvent = DatedEvent & {
  /** Começo e fim do que aparece na grade, em minutos desde a meia-noite. */
  from: number;
  to: number;
  column: number;
  columns: number;
};

/** A peça que tinha o foco, com o que basta para achar a equivalente depois de a agenda ser refeita. */
type FocusSpot = {
  /** O gancho da peça, ou o botão sem gancho (o número do dia, no mês). */
  selector: string;
  day: string | null;
  name: string | null;
  /** Posição entre as peças iguais do mesmo dia. */
  index: number;
};

/** O dia (ISO) da célula, coluna ou linha em que a peça está; null fora delas. */
const dayOf = (el: Element): string | null => el.closest("[data-date]")?.getAttribute("data-date") ?? null;

/** O que distingue a peça das iguais a ela: o `id` do evento ou, sem ele, o nome lido (título e horário). */
const nameOf = (el: Element): string | null => el.getAttribute("data-event-id") ?? el.getAttribute("aria-label");

const HOUR_HEIGHT_PX = 48;
const DEFAULT_EVENT_MINUTES = 60;
/** Altura mínima do bloco de um evento: o alvo de clique da WCAG 2.5.8, com lugar para o título. */
const MIN_EVENT_PX = 24;
const MIN_EVENT_MINUTES = (MIN_EVENT_PX / HOUR_HEIGHT_PX) * 60;
/** Largura do host, em px, abaixo da qual `view="auto"` mostra a agenda. */
const DEFAULT_BREAKPOINT = 640;

/**
 * Agenda/scheduler: exibe eventos em quatro views — `week` e `day` com timeline
 * por horário (eventos posicionados e sobreposições resolvidas em colunas),
 * `month` em grid com chips por dia e `agenda` como lista cronológica. Com
 * `view="auto"`, a largura do PRÓPRIO componente escolhe: a semana ou, abaixo de
 * `breakpoint`, a agenda. A escolha da pessoa no seletor reescreve `view`.
 *
 * Diferente do ark-calendar (que é uma superfície de SELEÇÃO de data), aqui os
 * eventos são o conteúdo: clicar num evento emite `ark-event-click` e clicar num
 * espaço livre emite `ark-slot-click` (útil para criar um evento).
 */
export class ArkScheduler extends HTMLElementBase {
  static readonly tagName = "ark-scheduler";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkToggle, ArkToggleGroup];

  private root: HTMLDivElement | null = null;
  private locale: ArkLocale | null = null;
  private eventsProp: ArkSchedulerEvent[] | null = null;
  /** Os eventos dos dias na tela, por data ISO; refeito a cada desenho. */
  private byDay = new Map<string, DayEvents>();
  private refDate: Date = new Date();
  private nowTimer: number | null = null;
  private navDirection: "prev" | "next" | null = null;
  /** Último período anunciado (título do cabeçalho); o primeiro build só registra, sem anunciar. */
  private announcedPeriod: string | null = null;
  private syncingAttr = false;
  /** Linhas de "agora" vivas na tela: reposicionadas sem rebuild a cada minuto. */
  private nowLines: HTMLElement[] = [];
  /** Identifica view + período: se não mudou, o rebuild preserva o scroll do usuário. */
  private lastRenderKey = "";
  private lastScrollTop = 0;
  /** A largura que decide a view em "auto"; fora dele nada é medido. */
  private readonly width = new NarrowHost(
    this,
    () => (this.isAuto() ? this.breakpoint : null),
    () => this.handleWidth()
  );
  /** A view do último desenho. */
  private shownView: ArkSchedulerView | null = null;
  /** A lista de "auto": o dia em que ela abriu e, se a pessoa a rolou, até onde. */
  private opened: { date: string; top: number | null } = { date: "", top: null };

  static get observedAttributes(): string[] {
    return [
      "view",
      "breakpoint",
      "date",
      "events",
      "lang",
      "locale-json",
      "theme",
      "intent",
      "hour-start",
      "hour-end",
      "slot-minutes",
      "hours-format",
      "views",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.locale = this.getLocale();
    this.refDate = parseLocalDate(this.getAttribute("date")) || new Date();
    this.width.sync();
    this.build();
    // A linha de "agora" só precisa acompanhar o relógio de minuto em minuto.
    this.nowTimer = window.setInterval(() => this.updateNowIndicator(), 60_000);
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.width.disconnect();
    if (this.nowTimer !== null) {
      window.clearInterval(this.nowTimer);
      this.nowTimer = null;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || !this.root) return;
    if (this.syncingAttr) return;

    if (name === "lang" || name === "locale-json") {
      this.locale = this.getLocale();
    }
    if (name === "date") {
      this.refDate = parseLocalDate(newValue) || new Date();
    }
    if ((name === "view" || name === "breakpoint") && this.isConnected) this.width.sync();
    this.build();
  }

  /** Lista de eventos (propriedade JS; tem precedência sobre o atributo `events`). */
  get events(): ArkSchedulerEvent[] {
    return this.eventsProp ?? this.parseEventsAttr();
  }

  set events(list: ArkSchedulerEvent[] | string | null) {
    // Frameworks que preferem propriedade a atributo (React 19, Vue) entregam o JSON do wrapper aqui.
    if (typeof list === "string") {
      this.eventsProp = null;
      this.setAttribute("events", list);
      return;
    }
    this.eventsProp = Array.isArray(list) ? list : null;
    if (this.root) this.build();
  }

  /** View na tela. Aceita também "auto", e aí devolve a que a largura do componente pediu. */
  get view(): ArkSchedulerView {
    if (this.isAuto()) return this.autoView();
    const view = (this.getAttribute("view") || "week").toLowerCase();
    return view === "day" || view === "month" || view === "agenda" ? view : "week";
  }

  set view(next: ArkSchedulerView | "auto" | null | undefined) {
    reflectAttr(this, "view", next);
  }

  /** Largura do componente, em px, abaixo da qual `view="auto"` mostra a agenda. Padrão: 640. */
  get breakpoint(): number {
    return pxAttr(this, "breakpoint", DEFAULT_BREAKPOINT);
  }

  set breakpoint(value: number | string | null | undefined) {
    reflectAttr(this, "breakpoint", value);
  }

  private isAuto(): boolean {
    return this.getAttribute("view")?.toLowerCase() === "auto";
  }

  /** A view que a largura pede, só entre as que `views` oferece: a semana ou, no estreito, a agenda e depois o dia. */
  private autoView(): ArkSchedulerView {
    const offered = this.getAvailableViews();
    const wanted: ArkSchedulerView[] = this.width.narrow ? ["agenda", "day"] : ["week"];
    return wanted.find((view) => offered.includes(view)) ?? offered[0];
  }

  // Publica só o intervalo, que é outro. O `ark-view-change` é a escolha da pessoa: um app que a grava de volta em
  // `view` desligaria o "auto" quando o celular gira. O leitor de tela também não é avisado: ninguém mudou de período.
  private handleWidth(): void {
    if (this.view === this.shownView) return;
    this.announcedPeriod = null;
    this.build();
    this.emitRangeChange();
  }

  /** Data de referência da view atual (ISO YYYY-MM-DD). */
  get date(): string {
    return formatISODate(this.refDate);
  }

  set date(value: string | null | undefined) {
    reflectAttr(this, "date", value);
  }

  private parseEventsAttr(): ArkSchedulerEvent[] {
    const raw = this.getAttribute("events");
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private getLocale(): ArkLocale {
    const lang = this.getAttribute("lang");
    const customJson = this.getAttribute("locale-json") || undefined;
    return resolveLocale(lang, customJson);
  }

  private getIntent(): ArkIntent {
    const intent = (this.getAttribute("intent") || "primary").toLowerCase();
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

  private getHourRange(): { start: number; end: number } {
    const rawStart = Number(this.getAttribute("hour-start") || "0");
    const rawEnd = Number(this.getAttribute("hour-end") || "24");
    const start = Number.isFinite(rawStart) ? Math.min(23, Math.max(0, Math.floor(rawStart))) : 0;
    const end = Number.isFinite(rawEnd) ? Math.min(24, Math.max(start + 1, Math.floor(rawEnd))) : 24;
    return { start, end };
  }

  private getSlotMinutes(): number {
    const parsed = Number(this.getAttribute("slot-minutes") || "60");
    if (!Number.isFinite(parsed)) return 60;
    return Math.min(60, Math.max(15, Math.floor(parsed)));
  }

  private getAvailableViews(): ArkSchedulerView[] {
    const raw = this.getAttribute("views");
    if (!raw) return ["day", "week", "month", "agenda"];
    const parsed = raw
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(
        (value): value is ArkSchedulerView =>
          value === "day" || value === "week" || value === "month" || value === "agenda"
      );
    return parsed.length > 0 ? parsed : ["day", "week", "month", "agenda"];
  }

  private formatHour(hour: number, minute = 0): string {
    if (this.getAttribute("hours-format") === "12") {
      const loc = this.locale ?? this.getLocale();
      const suffix = hour < 12 ? loc.am : loc.pm;
      const base = hour % 12 === 0 ? 12 : hour % 12;
      return minute === 0 ? `${base} ${suffix}` : `${base}:${pad2(minute)} ${suffix}`;
    }
    return `${pad2(hour)}:${pad2(minute)}`;
  }

  private eventColors(event: ArkSchedulerEvent): { bg: string; fg: string } {
    return intentColors(event.intent, event.color, this.getIntent());
  }

  private eventStart(event: ArkSchedulerEvent): Date | null {
    return event.allDay ? parseLocalDate(event.start) : parseLocalDateTime(event.start);
  }

  private eventEnd(event: ArkSchedulerEvent, start: Date): Date {
    const parsed = event.allDay ? parseLocalDate(event.end) : parseLocalDateTime(event.end);
    if (!parsed || parsed <= start) {
      return event.allDay ? start : new Date(start.getTime() + DEFAULT_EVENT_MINUTES * 60_000);
    }
    return parsed;
  }

  /**
   * Lê `events` uma vez por desenho e separa os eventos pelos dias da tela. Procurar os de cada dia na lista inteira
   * relia o JSON do atributo e convertia todas as datas 70 vezes num mês, a maior parte do tempo de trocar de período.
   */
  private indexEvents(days: Date[]): void {
    this.byDay = new Map(days.map((day) => [formatISODate(day), { allDay: [], timed: [] }]));
    const dated: DatedEvent[] = [];
    for (const event of this.events) {
      if (!event || typeof event.start !== "string") continue;
      const start = this.eventStart(event);
      if (start) dated.push({ event, start, end: this.eventEnd(event, start) });
    }
    // O `sort` é estável: quem começa junto fica na ordem da lista.
    dated.sort((a, b) => a.start.getTime() - b.start.getTime());

    const first = startOfDay(days[0]).getTime();
    const last = startOfDay(days[days.length - 1]).getTime();
    for (const item of dated) {
      if (!item.event.allDay) {
        this.byDay.get(formatISODate(item.start))?.timed.push(item);
        continue;
      }
      // Eventos de dia inteiro podem cobrir um intervalo de dias: percorre só os que estão na tela.
      const end = Math.min(startOfDay(item.end).getTime(), last);
      let day = new Date(Math.max(startOfDay(item.start).getTime(), first));
      while (day.getTime() <= end) {
        this.byDay.get(formatISODate(day))?.allDay.push(item);
        day = startOfDay(addDays(day, 1));
      }
    }
  }

  private eventsForDay(day: Date, allDay: boolean): DatedEvent[] {
    const events = this.byDay.get(formatISODate(day));
    return (allDay ? events?.allDay : events?.timed) ?? [];
  }

  /**
   * Resolve sobreposições: agrupa eventos que se cruzam em clusters e distribui
   * cada cluster em colunas lado a lado (padrão de agenda do Google/MUI). A conta é
   * sobre o que aparece na grade, entre `opens` e `closes` (minutos do dia): um
   * evento curto vale a altura mínima do bloco, senão o seguinte o cobriria.
   */
  private placeEvents(events: DatedEvent[], day: Date, opens: number, closes: number): PlacedEvent[] {
    const placed: PlacedEvent[] = [];
    let cluster: PlacedEvent[] = [];
    let clusterEnd = 0;
    // Fim do último bloco em cada coluna do cluster corrente.
    let columnEnds: number[] = [];

    const flush = (): void => {
      for (const item of cluster) item.columns = columnEnds.length;
      placed.push(...cluster);
      cluster = [];
      columnEnds = [];
      clusterEnd = 0;
    };

    for (const { event, start, end } of events) {
      const from = Math.max(minutesSinceMidnight(start), opens);
      const to = Math.min(isSameDay(end, day) ? minutesSinceMidnight(end) : closes, closes);
      if (to <= from) continue;
      if (from >= clusterEnd) flush();

      const until = Math.max(to, from + MIN_EVENT_MINUTES);
      let column = columnEnds.findIndex((columnEnd) => columnEnd <= from);
      if (column === -1) column = columnEnds.length;
      columnEnds[column] = until;

      cluster.push({ event, start, end, from, to, column, columns: 1 });
      clusterEnd = Math.max(clusterEnd, until);
    }

    flush();
    return placed;
  }

  private getPalette(): ArkSchedulerPalette {
    // Tokens semânticos (light-dark nos tokens): uma paleta única serve claro e escuro.
    return {
      container:
        "ark:flex ark:w-full ark:flex-col ark:rounded-lg ark:border ark:border-border ark:bg-surface ark:text-fg ark:shadow-sm",
      headerText: "ark:text-sm ark:font-semibold ark:text-fg",
      // Anel só com o teclado: o foco fica no botão entre um período e outro, e com o mouse ele ficaria aceso.
      navButton:
        "ark:rounded-md ark:border ark:border-border-strong ark:p-1 ark:text-fg-soft ark:transition ark:hover:bg-surface-muted ark:focus:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-ring",
      mutedText: "ark:text-fg-muted",
      gridLine: "ark:border-border",
      columnBorder: "ark:border-border",
      slotHover: "ark:hover:bg-surface-muted",
      todayColumn: "ark:bg-surface-muted/60",
      monthCellBase: "ark:bg-surface ark:text-fg-soft",
      monthCellMuted: "ark:bg-surface-muted ark:text-fg-muted",
      agendaRow: "ark:border-border"
    };
  }

  // --- Período visível conforme a view ---

  private getRange(): { start: Date; end: Date; days: Date[] } {
    const loc = this.locale ?? this.getLocale();
    const view = this.view;

    if (view === "day") {
      const start = startOfDay(this.refDate);
      return { start, end: start, days: [start] };
    }

    if (view === "week") {
      const start = startOfWeek(this.refDate, loc.firstDayOfWeek);
      const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
      return { start, end: days[6], days };
    }

    // month e agenda operam sobre o mês inteiro.
    const start = new Date(this.refDate.getFullYear(), this.refDate.getMonth(), 1);
    const end = new Date(this.refDate.getFullYear(), this.refDate.getMonth() + 1, 0);
    const days = Array.from(
      { length: end.getDate() },
      (_, i) => new Date(start.getFullYear(), start.getMonth(), i + 1)
    );
    return { start, end, days };
  }

  private getTitle(): string {
    const loc = this.locale ?? this.getLocale();
    const view = this.view;
    const { start, end } = this.getRange();

    if (view === "day") {
      return `${loc.weekdays[start.getDay()]}, ${start.getDate()} ${loc.months[start.getMonth()]} ${start.getFullYear()}`;
    }

    if (view === "week") {
      const sameMonth = start.getMonth() === end.getMonth();
      const left = sameMonth ? `${start.getDate()}` : `${start.getDate()} ${loc.monthsShort[start.getMonth()]}`;
      return `${left} – ${end.getDate()} ${loc.months[end.getMonth()]} ${end.getFullYear()}`;
    }

    return `${loc.months[this.refDate.getMonth()]} ${this.refDate.getFullYear()}`;
  }

  private navigate(direction: -1 | 1): void {
    const view = this.view;
    if (view === "day") {
      this.refDate = addDays(this.refDate, direction);
    } else if (view === "week") {
      this.refDate = addDays(this.refDate, direction * 7);
    } else {
      this.refDate = addMonths(new Date(this.refDate.getFullYear(), this.refDate.getMonth(), 1), direction);
    }

    this.navDirection = direction === 1 ? "next" : "prev";
    this.syncDateAttr();
    this.build();
    this.emitRangeChange();
  }

  private goToToday(): void {
    this.refDate = new Date();
    this.opened.date = "";
    this.syncDateAttr();
    this.build();
    this.emitRangeChange();
  }

  private syncDateAttr(): void {
    this.syncingAttr = true;
    this.setAttribute("date", formatISODate(this.refDate));
    this.syncingAttr = false;
  }

  private emitRangeChange(): void {
    const { start, end } = this.getRange();
    this.dispatchEvent(
      new CustomEvent("ark-range-change", {
        detail: { start: formatISODate(start), end: formatISODate(end), view: this.view },
        bubbles: true,
        composed: true
      })
    );
  }

  private emitEventClick(event: ArkSchedulerEvent): void {
    this.dispatchEvent(
      new CustomEvent("ark-event-click", {
        detail: { event, id: event.id ?? null },
        bubbles: true,
        composed: true
      })
    );
  }

  private emitSlotClick(start: Date, end: Date, allDay = false): void {
    this.dispatchEvent(
      new CustomEvent("ark-slot-click", {
        detail: {
          start: allDay ? formatISODate(start) : formatISODateTime(start),
          end: allDay ? formatISODate(end) : formatISODateTime(end),
          allDay
        },
        bubbles: true,
        composed: true
      })
    );
  }

  // --- Blocos de UI ---

  private buildHeader(palette: ArkSchedulerPalette, loc: ArkLocale): HTMLDivElement {
    const header = document.createElement("div");
    header.className = `ark:flex ark:flex-wrap ark:items-center ark:justify-between ark:gap-3 ark:border-b ark:px-4 ark:py-3 ${palette.gridLine}`;
    applyTestHooks(this, "scheduler", header, "header");

    const left = document.createElement("div");
    left.className = "ark:flex ark:flex-wrap ark:items-center ark:gap-2";

    const todayBtn = document.createElement("button");
    todayBtn.type = "button";
    todayBtn.className = `${palette.navButton} ark:px-3 ark:text-xs ark:font-medium`;
    todayBtn.textContent = loc.today;
    todayBtn.addEventListener("click", () => this.goToToday());
    applyTestHooks(this, "scheduler", todayBtn, "today");

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = palette.navButton;
    prevBtn.setAttribute("aria-label", loc.previousMonth);
    prevBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`;
    prevBtn.addEventListener("click", () => this.navigate(-1));
    applyTestHooks(this, "scheduler", prevBtn, "prev");

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = palette.navButton;
    nextBtn.setAttribute("aria-label", loc.nextMonth);
    nextBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`;
    nextBtn.addEventListener("click", () => this.navigate(1));
    applyTestHooks(this, "scheduler", nextBtn, "next");

    const title = document.createElement("h2");
    title.className = `${palette.headerText} ark:ml-1`;
    title.textContent = this.getTitle();
    this.announcePeriod(title.textContent);
    applyTestHooks(this, "scheduler", title, "title");

    left.appendChild(todayBtn);
    left.appendChild(prevBtn);
    left.appendChild(nextBtn);
    left.appendChild(title);

    // Seletor de views reaproveitando o segmented control da própria família.
    const views = this.getAvailableViews();
    const group = document.createElement("ark-toggle-group");
    group.className = "ark:flex-wrap";
    group.setAttribute("value", this.view);
    group.setAttribute("size", "sm");
    if (this.hasAttribute("theme")) group.setAttribute("theme", this.getAttribute("theme")!);
    applyTestHooks(this, "scheduler", group, "views");

    const labels: Record<ArkSchedulerView, string> = {
      day: loc.day,
      week: loc.week,
      month: loc.month,
      agenda: loc.agenda
    };

    for (const view of views) {
      const toggle = document.createElement("ark-toggle");
      toggle.setAttribute("value", view);
      toggle.textContent = labels[view];
      applyTestHooks(this, "scheduler", toggle, `view-${view}`);
      group.appendChild(toggle);
    }

    group.addEventListener("change", (event) => {
      event.stopPropagation();
      const detail = (event as CustomEvent<{ value?: string }>).detail;
      if (!detail?.value) {
        // Clicar na view ativa solta o botão dela no grupo: a agenda continua nela, e ele volta a ficar marcado.
        group.setAttribute("value", this.view);
        return;
      }
      if (detail.value === this.view) return;
      this.setAttribute("view", detail.value);
      this.dispatchEvent(
        new CustomEvent("ark-view-change", { detail: { view: detail.value }, bubbles: true, composed: true })
      );
      // Outra view mostra outro intervalo (a semana vira o mês): quem carrega eventos por período precisa saber.
      this.emitRangeChange();
    });

    header.appendChild(left);
    header.appendChild(group);
    return header;
  }

  /** Texto do evento ao passar o mouse: título numa linha, horário e local na outra. */
  private eventHoverText(event: ArkSchedulerEvent, timeLabel: string): string {
    return `${event.title}\n${event.location ? `${timeLabel} · ${event.location}` : timeLabel}`;
  }

  private buildEventButton(event: ArkSchedulerEvent, timeLabel: string, compact: boolean): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    const colors = this.eventColors(event);
    button.style.backgroundColor = colors.bg;
    button.style.color = colors.fg;
    // Sob o ponteiro, uma sombra: a opacidade do bloco inteiro clareava também o texto, abaixo de 4,5:1.
    // Nas cores forçadas, que apagam o fundo, uma borda mostra onde o evento começa e termina.
    button.className = compact
      ? "ark:forced-colors:border ark:flex ark:w-full ark:items-center ark:gap-1 ark:truncate ark:rounded ark:px-1 ark:py-0.5 ark:text-left ark:text-2xs ark:font-medium ark:transition ark:hover:shadow-md ark:focus:outline-none ark:focus:ring-2 ark:focus:ring-ring ark:focus:ring-offset-1 ark:ring-offset-surface"
      : "ark:forced-colors:border ark:flex ark:h-full ark:w-full ark:flex-col ark:overflow-hidden ark:rounded-md ark:px-1.5 ark:py-1 ark:text-left ark:text-2xs ark:leading-tight ark:transition ark:hover:shadow-md ark:focus:outline-none ark:focus:ring-2 ark:focus:ring-ring ark:focus:ring-offset-1 ark:ring-offset-surface";

    // O texto que cabe no bloco costuma ser cortado (um evento de 15 minutos, a célula do mês): o corpo ocupa o bloco
    // e leva o `title` com título, horário e local, lidos ao passar o mouse. No próprio botão, nomeado por aria-label,
    // o Chromium exporia o title como descrição e o leitor de tela leria o evento duas vezes.
    const body = document.createElement("span");
    body.className = compact
      ? "ark:flex ark:min-w-0 ark:flex-1 ark:items-center ark:gap-1"
      : "ark:flex ark:min-h-0 ark:min-w-0 ark:flex-1 ark:flex-col";
    body.title = this.eventHoverText(event, timeLabel);
    button.appendChild(body);

    const title = document.createElement("span");
    // Num bloco baixo o título fica inteiro e o horário com o que sobrar: encolhendo juntos, os dois saíam cortados ao meio.
    title.className = compact ? "ark:truncate ark:font-semibold" : "ark:shrink-0 ark:truncate ark:font-semibold";
    title.textContent = event.title;
    body.appendChild(title);

    if (!compact) {
      const time = document.createElement("span");
      // Sem opacidade: o horário a 90% sobre a cor do evento dava 4,0:1 em 11 px (o axe apontou no `danger`).
      time.className = "ark:truncate";
      time.textContent = event.location ? `${timeLabel} · ${event.location}` : timeLabel;
      body.appendChild(time);
    }

    button.setAttribute("aria-label", `${event.title}, ${timeLabel}`);
    if (event.id) button.setAttribute("data-event-id", event.id);
    applyTestHooks(this, "scheduler", button, "event");
    // Os compactos ficam empilhados, sem espaço entre eles: cada um precisa dos 24 px do alvo de clique (WCAG 2.5.8).
    if (compact) button.classList.add("ark:min-h-6");
    button.addEventListener("click", (domEvent) => {
      domEvent.stopPropagation();
      this.emitEventClick(event);
    });

    return button;
  }

  private eventTimeLabel({ event, start, end }: DatedEvent, loc: ArkLocale): string {
    if (event.allDay) return loc.allDay;
    return `${this.formatHour(start.getHours(), start.getMinutes())} – ${this.formatHour(end.getHours(), end.getMinutes())}`;
  }

  private buildTimeGrid(palette: ArkSchedulerPalette, loc: ArkLocale, days: Date[]): HTMLDivElement {
    const { start: hourStart, end: hourEnd } = this.getHourRange();
    const totalMinutes = (hourEnd - hourStart) * 60;
    const bodyHeight = (hourEnd - hourStart) * HOUR_HEIGHT_PX;
    const slotMinutes = this.getSlotMinutes();
    const today = new Date();
    this.indexEvents(days);

    const wrapper = document.createElement("div");
    wrapper.className = "ark:flex ark:flex-col";

    // Scroller único: o cabeçalho dos dias fica DENTRO dele, sticky, para dividir a mesma largura útil
    // com a grade. Fora dele, a barra de rolagem do corpo encolheria só as colunas de baixo e o título
    // de cada dia sairia do alinhamento com a sua coluna.
    const scroller = document.createElement("div");
    scroller.className = "ark:relative ark:flex ark:max-h-[32rem] ark:flex-col ark:overflow-y-auto";
    applyTestHooks(this, "scheduler", scroller, "scroller");

    // Cabeçalho dos dias + faixa de eventos de dia inteiro. Opaco e acima dos eventos e da linha de "agora".
    const daysHeader = document.createElement("div");
    daysHeader.className = `ark:sticky ark:top-0 ark:z-20 ark:flex ark:shrink-0 ark:border-b ark:bg-surface ${palette.gridLine}`;
    applyTestHooks(this, "scheduler", daysHeader, "days");

    const headerGutter = document.createElement("div");
    headerGutter.className = "ark:w-14 ark:shrink-0";
    daysHeader.appendChild(headerGutter);

    let hasAllDay = false;
    for (const day of days) {
      const isToday = isSameDay(day, today);
      const column = document.createElement("div");
      // min-w-0: sem ele o título de um evento de dia inteiro alargava a coluna, e os nomes dos dias saíam do lugar.
      column.className = `ark:min-w-0 ark:flex-1 ark:border-l ark:px-2 ark:py-2 ${palette.columnBorder} ${isToday ? palette.todayColumn : ""}`;

      const label = document.createElement("div");
      label.className = `ark:text-center ark:text-xs ark:font-medium ${isToday ? "" : palette.mutedText}`;
      label.textContent = `${loc.weekdaysShort[day.getDay()]} ${day.getDate()}`;
      column.appendChild(label);

      const allDayEvents = this.eventsForDay(day, true);
      if (allDayEvents.length > 0) hasAllDay = true;
      const allDayWrap = document.createElement("div");
      allDayWrap.className = "ark:mt-1 ark:flex ark:flex-col ark:gap-0.5";
      applyTestHooks(this, "scheduler", allDayWrap, "allday");
      for (const { event } of allDayEvents) {
        allDayWrap.appendChild(this.buildEventButton(event, loc.allDay, true));
      }
      column.appendChild(allDayWrap);

      daysHeader.appendChild(column);
    }

    if (hasAllDay) {
      const gutterLabel = document.createElement("span");
      gutterLabel.className = `ark:block ark:pt-8 ark:text-center ark:text-2xs ${palette.mutedText}`;
      gutterLabel.textContent = loc.allDay;
      headerGutter.appendChild(gutterLabel);
    }

    scroller.appendChild(daysHeader);

    // Régua de horas e colunas de dia, lado a lado, abaixo do cabeçalho.
    const body = document.createElement("div");
    body.className = "ark:relative ark:flex";

    const gutter = document.createElement("div");
    gutter.className = "ark:w-14 ark:shrink-0";
    gutter.style.height = `${bodyHeight}px`;

    for (let hour = hourStart; hour < hourEnd; hour++) {
      const slot = document.createElement("div");
      slot.className = `ark:relative ${palette.mutedText}`;
      slot.style.height = `${HOUR_HEIGHT_PX}px`;

      const label = document.createElement("span");
      label.className = "ark:absolute ark:-top-2 ark:right-2 ark:text-2xs";
      label.textContent = this.formatHour(hour);
      slot.appendChild(label);
      gutter.appendChild(slot);
    }
    body.appendChild(gutter);

    for (const day of days) {
      const isToday = isSameDay(day, today);
      const column = document.createElement("div");
      column.className = `ark:relative ark:flex-1 ark:border-l ${palette.columnBorder} ${isToday ? palette.todayColumn : ""}`;
      column.style.height = `${bodyHeight}px`;
      column.setAttribute("data-date", formatISODate(day));
      applyTestHooks(this, "scheduler", column, "day");

      // Linhas de slot (clicáveis para criar evento).
      for (let minute = 0; minute < totalMinutes; minute += slotMinutes) {
        const slot = document.createElement("div");
        const isHourLine = (hourStart * 60 + minute) % 60 === 0;
        slot.className = `ark:border-t ${isHourLine ? palette.gridLine : "ark:border-transparent"} ${palette.slotHover} ark:cursor-pointer`;
        slot.style.height = `${(slotMinutes / 60) * HOUR_HEIGHT_PX}px`;

        const slotStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hourStart, minute);
        const slotEnd = new Date(slotStart.getTime() + slotMinutes * 60_000);
        slot.setAttribute("data-start", formatISODateTime(slotStart));
        applyTestHooks(this, "scheduler", slot, "slot");
        slot.addEventListener("click", () => this.emitSlotClick(slotStart, slotEnd));
        column.appendChild(slot);
      }

      // Eventos posicionados por horário.
      const placed = this.placeEvents(this.eventsForDay(day, false), day, hourStart * 60, hourEnd * 60);
      for (const item of placed) {
        const top = ((item.from - hourStart * 60) / totalMinutes) * bodyHeight;
        const height = ((item.to - item.from) / totalMinutes) * bodyHeight;

        const holder = document.createElement("div");
        holder.className = "ark:absolute ark:px-0.5";
        holder.style.top = `${top}px`;
        holder.style.height = `${Math.max(height, MIN_EVENT_PX)}px`;
        holder.style.left = `${(item.column / item.columns) * 100}%`;
        holder.style.width = `${(1 / item.columns) * 100}%`;
        holder.appendChild(this.buildEventButton(item.event, this.eventTimeLabel(item, loc), false));
        column.appendChild(holder);
      }

      // Indicador de "agora" no dia corrente.
      if (isToday) {
        const nowMinutes = minutesSinceMidnight(today);
        if (nowMinutes >= hourStart * 60 && nowMinutes <= hourEnd * 60) {
          const line = document.createElement("div");
          line.className =
            "ark:pointer-events-none ark:absolute ark:left-0 ark:right-0 ark:z-10 ark:flex ark:items-center";
          line.style.top = `${((nowMinutes - hourStart * 60) / totalMinutes) * bodyHeight}px`;
          applyTestHooks(this, "scheduler", line, "now");

          const dot = document.createElement("span");
          dot.className = "ark:-ml-1 ark:h-2 ark:w-2 ark:rounded-full ark:bg-danger ark:forced-colors:bg-[Highlight]";
          const rule = document.createElement("span");
          rule.className = "ark:h-px ark:flex-1 ark:bg-danger ark:forced-colors:bg-[Highlight]";
          line.appendChild(dot);
          line.appendChild(rule);
          column.appendChild(line);
          this.nowLines.push(line);
        }
      }

      body.appendChild(column);
    }

    scroller.appendChild(body);
    wrapper.appendChild(scroller);
    scroller.addEventListener("scroll", () => {
      this.lastScrollTop = scroller.scrollTop;
    });

    const renderKey = `${this.view}:${formatISODate(days[0])}`;
    const keepScroll = renderKey === this.lastRenderKey;
    this.lastRenderKey = renderKey;

    // Período novo: abre perto do primeiro evento (ou 8h) em vez da madrugada.
    const targetHour = days.flatMap((day) => this.eventsForDay(day, false))[0]?.start.getHours() ?? 8;
    requestAnimationFrame(() => {
      if (keepScroll) {
        // Mesmo período: devolve o scroll onde o usuário estava.
        scroller.scrollTop = this.lastScrollTop;
        return;
      }
      scroller.scrollTop = Math.max(0, (targetHour - hourStart - 0.5) * HOUR_HEIGHT_PX);
      this.lastScrollTop = scroller.scrollTop;
    });

    return wrapper;
  }

  private buildMonthGrid(palette: ArkSchedulerPalette, loc: ArkLocale): HTMLDivElement {
    const wrapper = document.createElement("div");
    wrapper.className = "ark:flex ark:flex-col";

    const weekRow = document.createElement("div");
    weekRow.className = `ark:grid ark:grid-cols-7 ark:border-b ${palette.gridLine}`;
    for (let i = 0; i < 7; i++) {
      const idx = (loc.firstDayOfWeek + i) % 7;
      const cell = document.createElement("div");
      cell.className = `ark:py-2 ark:text-center ark:text-xs ark:font-medium ${palette.mutedText}`;
      cell.setAttribute("title", loc.weekdays[idx]);
      cell.textContent = loc.weekdaysShort[idx];
      weekRow.appendChild(cell);
    }
    wrapper.appendChild(weekRow);

    const year = this.refDate.getFullYear();
    const month = this.refDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);

    let startOffset = firstOfMonth.getDay() - loc.firstDayOfWeek;
    if (startOffset < 0) startOffset += 7;
    const totalCells = Math.ceil((startOffset + lastOfMonth.getDate()) / 7) * 7;

    const grid = document.createElement("div");
    grid.className = "ark:grid ark:grid-cols-7";
    applyTestHooks(this, "scheduler", grid, "grid");

    const today = new Date();
    const cellDates = Array.from({ length: totalCells }, (_, index) => new Date(year, month, index - startOffset + 1));
    this.indexEvents(cellDates);

    for (const cellDate of cellDates) {
      const inMonth = cellDate.getMonth() === month;
      const isToday = isSameDay(cellDate, today);

      const cell = document.createElement("div");
      cell.className = `ark:min-h-24 ark:border-b ark:border-r ark:p-1 ${palette.columnBorder} ${inMonth ? palette.monthCellBase : palette.monthCellMuted}`;
      cell.setAttribute("data-date", formatISODate(cellDate));
      applyTestHooks(this, "scheduler", cell, "day");

      const dayButton = document.createElement("button");
      dayButton.type = "button";
      dayButton.className = isToday
        ? "ark:mb-1 ark:inline-flex ark:h-6 ark:min-w-6 ark:items-center ark:justify-center ark:rounded-full ark:bg-danger ark:px-1 ark:text-xs ark:font-semibold ark:text-danger-fg"
        : `ark:mb-1 ark:inline-flex ark:h-6 ark:min-w-6 ark:items-center ark:justify-center ark:rounded-full ark:px-1 ark:text-xs ark:transition ark:hover:bg-surface-strong ${inMonth ? "" : `${palette.mutedText} ark:hover:text-fg`}`;
      dayButton.textContent = String(cellDate.getDate());
      dayButton.setAttribute(
        "aria-label",
        `${cellDate.getDate()} ${loc.months[cellDate.getMonth()]} ${cellDate.getFullYear()}`
      );
      dayButton.addEventListener("click", () => this.emitSlotClick(startOfDay(cellDate), startOfDay(cellDate), true));
      cell.appendChild(dayButton);

      const dayEvents = [...this.eventsForDay(cellDate, true), ...this.eventsForDay(cellDate, false)];
      const maxChips = 3;
      for (const item of dayEvents.slice(0, maxChips)) {
        cell.appendChild(this.buildEventButton(item.event, this.eventTimeLabel(item, loc), true));
      }
      if (dayEvents.length > maxChips) {
        const more = document.createElement("button");
        more.type = "button";
        more.className = `ark:mt-0.5 ark:block ark:min-h-6 ark:w-full ark:px-1 ark:text-left ark:text-2xs ${palette.mutedText} ark:hover:underline`;
        more.textContent = `+${dayEvents.length - maxChips}`;
        applyTestHooks(this, "scheduler", more, "event-more");
        // Ver todos: abre o dia clicado na view "day".
        more.addEventListener("click", () => {
          this.refDate = cellDate;
          this.syncDateAttr();
          this.setAttribute("view", "day");
          this.dispatchEvent(
            new CustomEvent("ark-view-change", { detail: { view: "day" }, bubbles: true, composed: true })
          );
          this.emitRangeChange();
        });
        cell.appendChild(more);
      }

      grid.appendChild(cell);
    }

    wrapper.appendChild(grid);
    return wrapper;
  }

  private buildAgenda(palette: ArkSchedulerPalette, loc: ArkLocale): HTMLDivElement {
    const wrapper = document.createElement("div");
    wrapper.className = "ark:flex ark:max-h-[32rem] ark:flex-col ark:overflow-y-auto";
    applyTestHooks(this, "scheduler", wrapper, "scroller");

    const { days } = this.getRange();
    this.indexEvents(days);
    const today = new Date();
    let rendered = 0;

    for (const day of days) {
      const dayEvents = [...this.eventsForDay(day, true), ...this.eventsForDay(day, false)];
      if (dayEvents.length === 0) continue;
      rendered++;

      // Numa tela estreita as linhas quebram: o dia, o horário e o título não cabem lado a lado num celular em pé, e a
      // lista rolava para o lado com o título fora da vista.
      const row = document.createElement("div");
      row.className = `ark:flex ark:flex-wrap ark:gap-4 ark:border-b ark:px-4 ark:py-3 ${palette.agendaRow}`;
      row.setAttribute("data-date", formatISODate(day));
      applyTestHooks(this, "scheduler", row, "day");

      const dayLabel = document.createElement("div");
      dayLabel.className = "ark:w-24 ark:shrink-0";
      const dayNumber = document.createElement("div");
      dayNumber.className = isSameDay(day, today)
        ? "ark:text-lg ark:font-semibold ark:text-danger"
        : "ark:text-lg ark:font-semibold";
      dayNumber.textContent = String(day.getDate());
      const dayName = document.createElement("div");
      dayName.className = `ark:text-xs ${palette.mutedText}`;
      dayName.textContent = `${loc.weekdaysShort[day.getDay()]} · ${loc.monthsShort[day.getMonth()]}`;
      dayLabel.appendChild(dayNumber);
      dayLabel.appendChild(dayName);

      const list = document.createElement("div");
      list.className = "ark:flex ark:min-w-0 ark:flex-[1_1_8rem] ark:flex-col ark:gap-1";

      for (const dated of dayEvents) {
        const event = dated.event;
        const timeLabel = this.eventTimeLabel(dated, loc);
        const item = document.createElement("button");
        item.type = "button";
        item.className = `ark:flex ark:flex-wrap ark:items-center ark:gap-2 ark:rounded-md ark:px-2 ark:py-1.5 ark:text-left ark:text-sm ark:transition ${palette.slotHover} ark:focus:outline-none ark:focus:ring-2 ark:focus:ring-ring ark:focus:ring-offset-1 ark:ring-offset-surface`;
        if (event.id) item.setAttribute("data-event-id", event.id);
        applyTestHooks(this, "scheduler", item, "event");

        const dot = document.createElement("span");
        dot.className = "ark:h-2.5 ark:w-2.5 ark:shrink-0 ark:rounded-full ark:forced-color-adjust-none";
        dot.style.backgroundColor = this.eventColors(event).bg;

        const time = document.createElement("span");
        // O limite é o lugar do ponto: sem ele, em 320 px, o ponto ficaria sozinho numa linha.
        time.className = `ark:w-28 ark:max-w-[calc(100%-1.125rem)] ark:shrink-0 ark:text-xs ${palette.mutedText}`;
        time.textContent = timeLabel;

        const title = document.createElement("span");
        title.className = "ark:min-w-0 ark:max-w-full ark:flex-[1_1_10rem] ark:font-medium ark:wrap-anywhere";
        title.textContent = event.title;
        // O local não é escrito na agenda: fica no texto que aparece ao passar o mouse.
        title.title = this.eventHoverText(event, timeLabel);

        item.setAttribute("aria-label", `${event.title}, ${timeLabel}`);
        item.appendChild(dot);
        item.appendChild(time);
        item.appendChild(title);
        item.addEventListener("click", () => this.emitEventClick(event));
        list.appendChild(item);
      }

      row.appendChild(dayLabel);
      row.appendChild(list);
      wrapper.appendChild(row);
    }

    if (rendered === 0) {
      const empty = document.createElement("p");
      empty.className = `ark:px-4 ark:py-10 ark:text-center ark:text-sm ${palette.mutedText}`;
      empty.textContent = loc.noEvents;
      applyTestHooks(this, "scheduler", empty, "empty");
      wrapper.appendChild(empty);
    }

    return wrapper;
  }

  /**
   * Em "auto" a lista entra no lugar da semana, e abre no dia de referência, não no começo do mês. Se a pessoa a rolou,
   * um novo desenho (os eventos que chegaram) a deixa onde estava, até o dia de referência mudar.
   */
  private openAtDate(list: HTMLElement): void {
    const date = formatISODate(this.refDate);
    if (this.opened.date !== date) this.opened = { date, top: null };
    const opened = this.opened;
    const days = Array.from(list.querySelectorAll<HTMLElement>("[data-date]"));
    const day = days.find((el) => (el.dataset.date ?? "") >= date) ?? days[days.length - 1];
    list.scrollTop = opened.top ?? (day ? day.offsetTop - list.offsetTop : 0);
    const start = list.scrollTop;
    list.addEventListener("scroll", () => {
      if (opened.top !== null || Math.abs(list.scrollTop - start) > 1) opened.top = list.scrollTop;
    });
  }

  /** Move só a linha de "agora"; rebuildar a cada minuto custaria o scroll e o foco. */
  private updateNowIndicator(): void {
    if (this.nowLines.length === 0) return;

    const { start: hourStart, end: hourEnd } = this.getHourRange();
    const totalMinutes = (hourEnd - hourStart) * 60;
    const bodyHeight = (hourEnd - hourStart) * HOUR_HEIGHT_PX;
    const nowMinutes = minutesSinceMidnight(new Date());

    for (const line of this.nowLines) {
      if (nowMinutes < hourStart * 60 || nowMinutes > hourEnd * 60) {
        line.hidden = true;
        continue;
      }
      line.hidden = false;
      line.style.top = `${((nowMinutes - hourStart * 60) / totalMinutes) * bodyHeight}px`;
    }
  }

  // A troca de período vai ao leitor de tela pelo anunciador do core: um aria-live no título entraria no nome do
  // controle e, recriado a cada build, nem seria anunciado.
  private announcePeriod(text: string): void {
    if (this.announcedPeriod !== null && this.announcedPeriod !== text) announce(text);
    this.announcedPeriod = text;
  }

  private captureFocus(): FocusSpot | null {
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    if (!active || !this.root?.contains(active)) return null;
    const part = active.getAttribute("data-ark");
    const selector = part ? `[data-ark="${part}"]` : "button:not([data-ark])";
    const day = dayOf(active);
    const peers = Array.from(this.root.querySelectorAll(selector)).filter((el) => dayOf(el) === day);
    return { selector, day, name: nameOf(active), index: peers.indexOf(active) };
  }

  /**
   * Devolve o foco à mesma peça da agenda nova: o mesmo botão do cabeçalho, o mesmo evento, o mesmo dia. No lugar de um
   * evento que saiu fica o vizinho dele, e o que não tem equivalente (o "+N" do mês, na visão do dia) deixa o foco no
   * botão da visão atual. Sem isto o foco caía no body a cada período, e o Enter seguinte não fazia nada.
   */
  private restoreFocus(root: HTMLElement, { selector, day, name, index }: FocusSpot): void {
    const all = Array.from(root.querySelectorAll<HTMLElement>(selector));
    const sameDay = all.filter((el) => dayOf(el) === day);
    const target =
      [sameDay[index], ...sameDay, ...all].find((el) => el && name !== null && nameOf(el) === name) ??
      sameDay[Math.min(index, sameDay.length - 1)];
    if (target) {
      // Ele já estava à vista, e a rolagem da grade só volta ao lugar no próximo quadro: o navegador rolaria a página.
      target.focus({ preventScroll: true });
      return;
    }
    const view = root.querySelector<HTMLElement>(`[data-ark="scheduler-view-${this.view}"]`);
    (view ?? root.querySelector<HTMLElement>('[data-ark="scheduler-today"]'))?.focus();
  }

  private build(): void {
    if (!this.locale) this.locale = this.getLocale();
    const loc = this.locale;
    const palette = this.getPalette();
    const view = this.view;

    const focused = this.captureFocus();
    this.root?.remove();
    this.nowLines = [];

    const container = document.createElement("div");
    container.className = palette.container;
    applyTestHooks(this, "scheduler", container);

    container.appendChild(this.buildHeader(palette, loc));

    const body = document.createElement("div");
    body.className = "ark:flex ark:flex-col";
    applyTestHooks(this, "scheduler", body, "body");

    const { days } = this.getRange();
    if (view === "week") {
      body.appendChild(this.buildTimeGrid(palette, loc, days));
    } else if (view === "day") {
      body.appendChild(this.buildTimeGrid(palette, loc, [startOfDay(this.refDate)]));
    } else if (view === "month") {
      body.appendChild(this.buildMonthGrid(palette, loc));
    } else {
      body.appendChild(this.buildAgenda(palette, loc));
    }

    container.appendChild(body);
    this.appendChild(container);
    this.root = container;
    this.shownView = view;
    if (view === "agenda" && this.isAuto()) this.openAtDate(body.firstElementChild as HTMLElement);
    if (focused) this.restoreFocus(container, focused);

    // Motion: slide direcional ao navegar no período (tokens zeram a duração
    // quando o usuário pede movimento reduzido).
    if (this.navDirection) {
      arkEnter(body, this.navDirection === "next" ? "slide-left" : "slide-right", { duration: "quick" });
      this.navDirection = null;
    }
  }
}

export default ArkScheduler;
