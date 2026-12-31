import {
  type ArkIntent,
  type ArkLocale,
  type ArkProgressVariant,
  type ArkSize,
  coerceBooleanAttr,
  resolveLocale
} from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { WrittenAttrs } from "./written-attrs";

type ArkProgressSizing = {
  track: string;
  value: string;
};

type ArkRingSizing = {
  box: string;
  value: string;
};

// Anel num viewBox de 36: raio de circunferência 100, então o tamanho do arco é o próprio percentual.
const RING_RADIUS = 15.9155;
const RING_SVG = `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="${RING_RADIUS}" stroke-width="3.6"></circle><circle cx="18" cy="18" r="${RING_RADIUS}" stroke-width="3.6" stroke-linecap="round" pathLength="100"></circle></svg>`;
// Vão entre os segmentos da barra.
const SEGMENT_GAP = "2px";

/**
 * Barra de progresso: o PRÓPRIO host é o `role="progressbar"` (aria-valuenow,
 * min e max, nome por `label`, senão o que o app deu, senão a string
 * `progress` do idioma), uma linha com o trilho, que cresce, e o texto do
 * valor (`show-value`). `value` de 0 a `max` (padrão 100) move a largura da
 * barra com os tokens default/out; `indeterminate` tira o
 * aria-valuenow e troca a barra por um segmento que percorre o trilho em
 * loop, com duração fixa e isento de movimento reduzido, como o spinner: é o
 * único sinal de progresso. Opt-in: `segments` divide o trilho em blocos (N
 * de M etapas) e `variant="ring"` desenha um anel, com o valor no centro.
 */
export class ArkProgress extends HTMLElementBase {
  static readonly tagName = "ark-progress";
  /** Propriedades booleanas que o registro cria ou completa (boolean-props.ts). */
  static readonly booleanProps: readonly (keyof ArkProgress & string)[] = ["showValue"];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly ownAttrs = new WrittenAttrs(this);
  private trackEl: HTMLDivElement | null = null;
  private barEl: HTMLDivElement | null = null;
  private valueEl: HTMLSpanElement | null = null;
  /** Anel de `variant="ring"`, criado no primeiro uso. */
  private ringEl: SVGSVGElement | null = null;
  /** Máscara dos blocos gravada por último (o navegador normaliza o valor, então a comparação é com o que foi escrito). */
  private lastMask = "";

  static get observedAttributes(): string[] {
    return [
      "value",
      "max",
      "indeterminate",
      "label",
      "aria-label",
      "title",
      "show-value",
      "variant",
      "segments",
      "size",
      "intent",
      "lang",
      "locale-json",
      "theme",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.trackEl) this.render();
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.ownAttrs.isOwnChange(name)) return;
    if (!this.trackEl || !this.isConnected) return;
    this.updateAppearance();
  }

  /** Valor atual, limitado a 0..max. Padrão: 0. */
  get value(): number {
    const raw = Number(this.getAttribute("value"));
    const max = this.max;
    if (!Number.isFinite(raw)) return 0;
    return Math.min(max, Math.max(0, raw));
  }

  set value(value: number | null | undefined) {
    reflectAttr(this, "value", value);
  }

  /** Valor máximo. Padrão: 100. */
  get max(): number {
    const raw = Number(this.getAttribute("max"));
    return Number.isFinite(raw) && raw > 0 ? raw : 100;
  }

  set max(value: number | null | undefined) {
    reflectAttr(this, "max", value);
  }

  get indeterminate(): boolean {
    return this.hasAttribute("indeterminate");
  }

  set indeterminate(value: boolean | string | null | undefined) {
    this.toggleAttribute("indeterminate", coerceBooleanAttr(value));
  }

  get showValue(): boolean {
    return this.hasAttribute("show-value");
  }

  set showValue(value: boolean | string | null | undefined) {
    this.toggleAttribute("show-value", coerceBooleanAttr(value));
  }

  /** Forma: `bar` (padrão, a barra) ou `ring` (um anel, com o valor no centro). */
  get variant(): ArkProgressVariant {
    return (this.getAttribute("variant") || "").toLowerCase() === "ring" ? "ring" : "bar";
  }

  set variant(value: string | null | undefined) {
    if (value) {
      this.setAttribute("variant", value);
    } else {
      this.removeAttribute("variant");
    }
  }

  /** Blocos da barra (2 ou mais); 0 sem divisão. Não vale no anel. */
  get segments(): number {
    const raw = Math.floor(Number(this.getAttribute("segments")));
    return Number.isFinite(raw) && raw >= 2 ? Math.min(raw, 100) : 0;
  }

  set segments(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "") {
      this.removeAttribute("segments");
    } else {
      this.setAttribute("segments", String(value));
    }
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private getSize(): ArkSize {
    const size = (this.getAttribute("size") || "md").toLowerCase() as ArkSize;
    return ["xs", "sm", "md", "lg", "xl"].includes(size) ? size : "md";
  }

  private getSizing(): ArkProgressSizing {
    const sizes: Record<ArkSize, ArkProgressSizing> = {
      xs: { track: "ark:h-1", value: "ark:text-xs" },
      sm: { track: "ark:h-1.5", value: "ark:text-xs" },
      md: { track: "ark:h-2", value: "ark:text-sm" },
      lg: { track: "ark:h-3", value: "ark:text-sm" },
      xl: { track: "ark:h-4", value: "ark:text-base" }
    };
    return sizes[this.getSize()];
  }

  private getRingSizing(): ArkRingSizing {
    const sizes: Record<ArkSize, ArkRingSizing> = {
      xs: { box: "ark:size-8", value: "ark:text-2xs" },
      sm: { box: "ark:size-10", value: "ark:text-xs" },
      md: { box: "ark:size-14", value: "ark:text-sm" },
      lg: { box: "ark:size-18", value: "ark:text-base" },
      xl: { box: "ark:size-24", value: "ark:text-lg" }
    };
    return sizes[this.getSize()];
  }

  private getBarColor(intent: ArkIntent): string {
    const colors: Record<ArkIntent, string> = {
      primary: "ark:bg-primary",
      secondary: "ark:bg-secondary",
      success: "ark:bg-success",
      warning: "ark:bg-warning",
      danger: "ark:bg-danger",
      info: "ark:bg-info",
      neutral: "ark:bg-neutral"
    };
    return colors[intent];
  }

  private getStrokeColor(intent: ArkIntent): string {
    const colors: Record<ArkIntent, string> = {
      primary: "ark:stroke-primary",
      secondary: "ark:stroke-secondary",
      success: "ark:stroke-success",
      warning: "ark:stroke-warning",
      danger: "ark:stroke-danger",
      info: "ark:stroke-info",
      neutral: "ark:stroke-neutral"
    };
    return colors[intent];
  }

  private render(): void {
    const track = document.createElement("div");
    track.setAttribute("aria-hidden", "true");
    const bar = document.createElement("div");
    track.appendChild(bar);
    const value = document.createElement("span");
    value.setAttribute("aria-hidden", "true");
    this.append(track, value);
    this.trackEl = track;
    this.barEl = bar;
    this.valueEl = value;
    // Observa enquanto o elemento existir, na página ou fora dela.
    new MutationObserver(() => this.restoreParts()).observe(this, { childList: true });
  }

  // Trocar o `slot="center"` do app com `replaceChildren` ou `innerHTML` tira junto o trilho, o anel e o valor. Nenhum
  // deles recebe foco, então basta devolvê-los ao fim, na ordem de sempre, sem o OwnNodes.
  private restoreParts(): void {
    const parts = [this.trackEl, this.ringEl, this.valueEl].filter((part) => part !== null);
    if (parts.some((part) => part.parentNode !== this)) this.append(...parts);
  }

  // O anel vai antes do texto do valor, que fica por cima dele no centro (mesma célula da grid). Com o valor fora do
  // host, porque o app acabou de trocar os filhos, quem põe os dois no lugar é o restoreParts.
  private ensureRing(): SVGSVGElement {
    if (!this.ringEl) {
      const holder = document.createElement("div");
      holder.innerHTML = RING_SVG;
      const svg = holder.firstElementChild as SVGSVGElement;
      if (this.valueEl?.parentNode === this) this.insertBefore(svg, this.valueEl);
      this.ringEl = svg;
    }
    return this.ringEl;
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
    if (!this.trackEl || !this.barEl || !this.valueEl) return;

    const intent = normalizeIntent(this.getAttribute("intent"), "primary");
    const indeterminate = this.indeterminate;
    const max = this.max;
    const value = this.value;
    const percent = (value / max) * 100;

    this.setAttribute("role", "progressbar");
    this.setAttribute("aria-valuemin", "0");
    this.setAttribute("aria-valuemax", String(max));
    if (indeterminate) {
      this.removeAttribute("aria-valuenow");
    } else {
      this.setAttribute("aria-valuenow", String(value));
    }

    // Nome: o `label`, que vence, senão o do app. Sem nenhum entra o do idioma, porque o leitor de tela diria o valor
    // sem dizer de quê. Um `aria-labelledby` vence qualquer `aria-label`; o `title` não, e por isso é conferido aqui.
    const label = this.getAttribute("label");
    if (label) this.ownAttrs.set("aria-label", label);
    else this.ownAttrs.offer("aria-label", this.getAttribute("title") ? null : this.getLocale().progress);

    this.toggleAttribute("data-ark-indeterminate", indeterminate);
    const showValue = this.showValue && !indeterminate;
    this.valueEl.hidden = !showValue;
    this.valueEl.textContent = showValue ? `${Math.round(percent)}%` : "";

    if (this.variant === "ring") {
      this.updateRing(intent, percent, indeterminate);
    } else {
      this.updateBar(intent, percent, indeterminate);
    }

    applyTestHooks(this, "progress", this);
    applyTestHooks(this, "progress", this.trackEl, "track");
    applyTestHooks(this, "progress", this.barEl, "bar");
    applyTestHooks(this, "progress", this.valueEl, "value");
    if (this.ringEl) applyTestHooks(this, "progress", this.ringEl, "ring");
  }

  private updateBar(intent: ArkIntent, percent: number, indeterminate: boolean): void {
    if (!this.trackEl || !this.barEl || !this.valueEl) return;
    const sizing = this.getSizing();
    if (this.ringEl) this.ringEl.style.display = "none";
    this.trackEl.hidden = false;

    this.applyOwnClasses(["ark:flex", "ark:w-full", "ark:items-center", "ark:gap-2"]);
    this.trackEl.className = [
      // Nas cores forçadas os fundos somem: a borda desenha o trilho, e a barra fica na cor de destaque.
      "ark:relative ark:min-w-0 ark:flex-1 ark:overflow-hidden ark:rounded-full ark:bg-muted ark:forced-colors:border",
      sizing.track
    ].join(" ");

    // Blocos: uma máscara no trilho abre um vão entre cada um; a barra continua uma só por baixo dela.
    const segments = this.segments;
    const mask = segments
      ? `repeating-linear-gradient(90deg, #000 0 calc((100% + ${SEGMENT_GAP}) / ${segments} - ${SEGMENT_GAP}), transparent 0 calc((100% + ${SEGMENT_GAP}) / ${segments}))`
      : "";
    if (this.lastMask !== mask) {
      this.lastMask = mask;
      this.trackEl.style.maskImage = mask;
      this.trackEl.style.setProperty("-webkit-mask-image", mask);
    }

    // Largura pela transição com os tokens; no indeterminado o segmento tem 40% e a animação vem do CSS.
    this.barEl.className = [
      "ark:h-full ark:rounded-full ark:transition-[width] ark:duration-(--ark-duration-default) ark:ease-(--ark-ease-out) ark:forced-colors:bg-[Highlight]",
      this.getBarColor(intent)
    ].join(" ");
    this.barEl.style.width = indeterminate ? "40%" : `${percent}%`;

    this.valueEl.className = [
      "ark:min-w-[4ch] ark:shrink-0 ark:text-end ark:tabular-nums ark:text-fg-muted",
      sizing.value
    ].join(" ");
  }

  // Anel: o trilho em `muted` e o arco no intent, começando no topo; no indeterminado, um quarto do anel girando
  // (o giro contínuo do spinner, isento de movimento reduzido). O valor e um `slot="center"` ficam no centro.
  private updateRing(intent: ArkIntent, percent: number, indeterminate: boolean): void {
    if (!this.trackEl || !this.valueEl) return;
    const sizing = this.getRingSizing();
    const ring = this.ensureRing();
    ring.style.display = "";
    this.trackEl.hidden = true;

    this.applyOwnClasses(["ark:inline-grid", "ark:place-items-center", "ark:align-middle", ...sizing.box.split(" ")]);
    ring.setAttribute(
      "class",
      `ark:col-start-1 ark:row-start-1 ark:size-full ${indeterminate ? "ark-animate-spin" : "ark:-rotate-90"}`
    );
    const [track, arc] = Array.from(ring.querySelectorAll("circle"));
    track.setAttribute("class", "ark:stroke-muted");
    arc.setAttribute(
      "class",
      `ark:transition-[stroke-dasharray] ark:duration-(--ark-duration-default) ark:ease-(--ark-ease-out) ${this.getStrokeColor(intent)}`
    );
    arc.setAttribute("stroke-dasharray", `${indeterminate ? 25 : percent} 100`);

    this.valueEl.className = [
      "ark:col-start-1 ark:row-start-1 ark:font-medium ark:tabular-nums ark:text-fg",
      sizing.value
    ].join(" ");
  }
}

export default ArkProgress;
