import {
  type ArkLocale,
  type ArkSize,
  announce,
  coerceBooleanAttr,
  en,
  getArkLocale,
  resolveIntlLocale,
  resolveLocale
} from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { intlFormat } from "./intl-format";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

const TEXT: Record<ArkSize, string> = {
  xs: "ark:text-xs",
  sm: "ark:text-sm",
  md: "ark:text-base",
  lg: "ark:text-xl",
  xl: "ark:text-3xl"
};

/** O construtor de Intl.ListFormat (ES2021), que o `lib` ES2020 do build não declara. */
type ArkListFormatConstructor = new (
  locale?: string,
  options?: { type: "conjunction" }
) => { format(list: string[]): string };

// Intervalo da checagem; o texto só muda quando o segundo mostrado muda.
const TICK_MS = 250;

/** Lê segundos (`90`), `mm:ss` ou `hh:mm:ss`; null quando não dá. */
function parseDuration(value: string | null): number | null {
  const text = value?.trim();
  if (!text) return null;
  if (/^\d+(\.\d+)?$/.test(text)) return Number(text);
  const parts = text.split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => !Number.isFinite(part) || part < 0)) return null;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

/**
 * Temporizador: o PRÓPRIO host é um `role="timer"` com o tempo em `mm:ss` (`h:mm:ss` a partir de uma hora). Com
 * `duration` (segundos, `mm:ss` ou `hh:mm:ss`) ou `deadline` (uma hora absoluta, para o app sincronizar com o servidor;
 * vazia ou inválida, vale como ausente) conta para trás e para em zero com `ark-expire`, também quando já começa em zero;
 * sem os dois, conta para cima (cronômetro). `running` liga e desliga (refletido), `warn-at` (segundos) muda a cor perto
 * do fim, e `announce-at` (segundos separados por vírgula; padrão o `warn-at`) anuncia o que falta ao passar por esses
 * marcos, nunca a cada segundo. Emite `ark-tick` a cada segundo mostrado.
 */
export class ArkTimer extends HTMLElementBase {
  static readonly tagName = "ark-timer";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private syncingRunning = false;
  private textEl: HTMLSpanElement | null = null;
  private interval: ReturnType<typeof setInterval> | null = null;
  /** Milissegundos acumulados até a última pausa (sem `deadline`). */
  private accumulated = 0;
  /** Início da corrida atual (Date.now()), enquanto roda. */
  private startedAt: number | null = null;
  /** Último segundo mostrado, para emitir `ark-tick` e anunciar uma vez por segundo. */
  private lastSecond: number | null = null;
  private expired = false;
  /** `aria-label` que o próprio componente escreveu, para não apagar um do usuário. */
  private appliedLabel: string | null = null;

  static get observedAttributes(): string[] {
    return [
      "duration",
      "deadline",
      "running",
      "warn-at",
      "announce-at",
      "label",
      "size",
      "theme",
      "lang",
      "locale-json",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.textEl) {
      const text = document.createElement("span");
      text.setAttribute("data-ark-chrome", "time");
      this.appendChild(text);
      this.textEl = text;
    }
    this.updateAppearance();
    this.syncRunning();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.stopInterval();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected || !this.textEl) return;
    if (name === "running") {
      if (!this.syncingRunning) this.syncRunning();
      return;
    }
    if (name === "duration" || name === "deadline") this.reset();
    this.updateAppearance();
  }

  /** Contando (refletido em `running`). */
  get running(): boolean {
    return this.hasAttribute("running");
  }

  set running(value: boolean | string | null | undefined) {
    this.toggleAttribute("running", coerceBooleanAttr(value));
  }

  /** Duração da contagem regressiva em segundos; null no cronômetro (ou com `deadline`). */
  get duration(): number | null {
    return parseDuration(this.getAttribute("duration"));
  }

  set duration(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("duration");
    else this.setAttribute("duration", String(value));
  }

  /** Segundos que faltam (contagem regressiva) ou que passaram (cronômetro). */
  get seconds(): number {
    return Math.floor(this.currentMs() / 1000);
  }

  /** Começa ou continua a contar. */
  start(): void {
    this.running = true;
  }

  /** Para de contar, mantendo o tempo. */
  pause(): void {
    this.running = false;
  }

  /** Volta ao começo (a `duration` inteira, ou zero no cronômetro) sem mudar `running`. */
  reset(): void {
    this.accumulated = 0;
    this.startedAt = this.running ? Date.now() : null;
    this.lastSecond = null;
    this.expired = false;
    if (this.textEl) this.render();
  }

  // --- Tempo ---

  /** O `deadline` em ms; null sem ele. Vazio ou inválido (o que um formulário manda quando não há prazo) é sem ele. */
  private deadlineMs(): number | null {
    const at = Date.parse(this.getAttribute("deadline") ?? "");
    return Number.isFinite(at) ? at : null;
  }

  private countsDown(): boolean {
    return this.deadlineMs() !== null || this.duration !== null;
  }

  private elapsedMs(): number {
    return this.accumulated + (this.startedAt !== null ? Date.now() - this.startedAt : 0);
  }

  /** Milissegundos mostrados: os que faltam na regressiva, os que passaram no cronômetro. */
  private currentMs(): number {
    const deadline = this.deadlineMs();
    if (deadline !== null) return Math.max(0, deadline - Date.now());
    const duration = this.duration;
    if (duration !== null) return Math.max(0, duration * 1000 - this.elapsedMs());
    return this.elapsedMs();
  }

  private syncRunning(): void {
    if (this.running && !this.expired) {
      if (this.startedAt === null) this.startedAt = Date.now();
      if (this.interval === null) this.interval = setInterval(this.tick, TICK_MS);
    } else {
      if (this.startedAt !== null) this.accumulated += Date.now() - this.startedAt;
      this.startedAt = null;
      this.stopInterval();
    }
    this.render();
  }

  // Uma contagem que já começa em zero (prazo vencido, `duration="0"`) não passa por uma mudança de segundo: quem a
  // encerra é o tique. No connectedCallback seria cedo demais, porque um wrapper só ouve o elemento depois de montar.
  private readonly tick = (): void => {
    this.render();
    if (this.running && this.countsDown() && this.currentMs() === 0) this.expire();
  };

  private stopInterval(): void {
    if (this.interval !== null) clearInterval(this.interval);
    this.interval = null;
  }

  // O fim da contagem regressiva, uma vez só até o próximo `reset()`.
  private expire(): void {
    if (this.expired) return;
    this.expired = true;
    this.setRunning(false);
    this.syncRunning();
    announce(this.getLocale().timeUp, "assertive");
    this.dispatchEvent(new CustomEvent("ark-expire", { bubbles: true, composed: true }));
  }

  private setRunning(next: boolean): void {
    this.syncingRunning = true;
    this.toggleAttribute("running", next);
    this.syncingRunning = false;
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private formatClock(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (value: number) => String(value).padStart(2, "0");
    return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
  }

  // O tempo por extenso para o anúncio ("5 minutos", "1 minuto e 30 segundos"), no idioma da frase em que ele entra. A
  // frase sai em inglês num idioma sem tabela (`fr`) e sem frase do app: a duração em francês faria duas línguas numa só.
  private spokenDuration(totalSeconds: number, phrase: string): string {
    const lang = this.getAttribute("lang") || getArkLocale().lang;
    const tag = resolveIntlLocale(lang);
    // `custom` com a frase do app: a duração segue o idioma do navegador.
    let locale = lang === "custom" ? undefined : tag;
    if (phrase === en.timeRemaining) locale = /^en\b/.test(tag) ? tag : "en";
    const units: Array<[Intl.NumberFormatOptions["unit"], number]> = [
      ["hour", Math.floor(totalSeconds / 3600)],
      ["minute", Math.floor((totalSeconds % 3600) / 60)],
      ["second", totalSeconds % 60]
    ];
    try {
      const parts = units
        .filter(([, amount]) => amount > 0)
        .map(([unit, amount]) =>
          intlFormat(Intl.NumberFormat, locale, { style: "unit", unit, unitDisplay: "long" }).format(amount)
        );
      // Intl.ListFormat é ES2021, fora do `lib` do build: lido com tipo local, e sem ele as partes vão separadas.
      const ListFormat = (Intl as unknown as { ListFormat?: ArkListFormatConstructor }).ListFormat;
      return ListFormat ? intlFormat(ListFormat, locale, { type: "conjunction" }).format(parts) : parts.join(" ");
    } catch {
      // Um Intl sem as unidades (um polyfill): o aviso sai com o tempo do relógio, em vez de se perder.
      return this.formatClock(totalSeconds);
    }
  }

  private warnAt(): number | null {
    const raw = Number(this.getAttribute("warn-at"));
    return this.hasAttribute("warn-at") && Number.isFinite(raw) && raw >= 0 ? raw : null;
  }

  private announceAt(): number[] {
    const list = this.getAttribute("announce-at");
    if (list === null) {
      const warn = this.warnAt();
      return warn !== null ? [warn] : [];
    }
    return list
      .split(",")
      .map((part) => Number(part.trim()))
      .filter((part) => Number.isFinite(part) && part > 0);
  }

  // Desenha o segundo atual; numa mudança de segundo emite `ark-tick`, anuncia os marcos e trata o fim.
  private render(): void {
    if (!this.textEl) return;
    const down = this.countsDown();
    const ms = this.currentMs();
    // Na regressiva o segundo mostrado arredonda para cima (59,2 s ainda mostra 01:00 até virar 59 s).
    const second = down ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
    const text = this.formatClock(second);
    if (this.textEl.textContent !== text) this.textEl.textContent = text;

    const warn = this.warnAt();
    const warning = down && warn !== null && second <= warn && second > 0;
    if (this.hasAttribute("data-ark-warning") !== warning) this.toggleAttribute("data-ark-warning", warning);
    const finished = down && second === 0 && (this.running || this.expired);
    if (this.hasAttribute("data-ark-expired") !== finished) this.toggleAttribute("data-ark-expired", finished);
    this.applyStateClasses(warning, finished);

    if (second === this.lastSecond) return;
    const previous = this.lastSecond;
    this.lastSecond = second;
    if (!this.running) return;
    this.dispatchEvent(new CustomEvent("ark-tick", { detail: { seconds: second }, bubbles: true, composed: true }));
    if (!down || previous === null) return;
    if (second === 0) {
      this.expire();
      return;
    }
    // O marco conta quando é cruzado: depois de um salto do relógio (o computador voltou da suspensão, a página travou) o
    // segundo dele não é mostrado, e o aviso diz o tempo que falta de verdade.
    if (this.announceAt().some((mark) => previous > mark && mark >= second)) {
      const phrase = this.getLocale().timeRemaining;
      announce(phrase.replace("{time}", this.spokenDuration(second, phrase)), "polite");
    }
  }

  // --- Aparência ---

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

  private applyStateClasses(warning: boolean, finished: boolean): void {
    const size = normalizeSize(this.getAttribute("size"));
    const tone = finished ? "ark:text-danger-soft-fg" : warning ? "ark:text-warning-soft-fg" : "ark:text-fg";
    this.applyOwnClasses([
      "ark:inline-flex",
      "ark:items-center",
      "ark:font-medium",
      "ark:tabular-nums",
      "ark:transition-colors",
      TEXT[size],
      tone
    ]);
  }

  private updateAppearance(): void {
    if (this.getAttribute("role") !== "timer") this.setAttribute("role", "timer");
    const label = this.getAttribute("label") || this.getLocale().timer;
    const current = this.getAttribute("aria-label");
    if (current === null || current === this.appliedLabel) {
      if (current !== label) this.setAttribute("aria-label", label);
      this.appliedLabel = label;
    }
    this.render();
    applyTestHooks(this, "timer", this);
    if (this.textEl) applyTestHooks(this, "timer", this.textEl, "time");
  }
}

export default ArkTimer;
