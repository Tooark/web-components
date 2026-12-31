import {
  type ArkLocale,
  type ArkOrientation,
  type ArkStepperVariant,
  announce,
  coerceBooleanAttr,
  prefersReducedMotion,
  resolveLocale
} from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkStep } from "./ark-step";
import { releaseGroupAttrs, stampGroupAttr } from "./group-attrs";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { onReducedMotion } from "./reduced-motion";
import { applyTestHooks } from "./test-hooks";
import { timerDelay } from "./timer-delay";
import { upgradeProperties } from "./upgrade-properties";
import { setIcon } from "./vector-icon";

/** Atributos do indicador de passos gravados em cada passo. */
const PROPAGATED_ATTRS = ["size", "intent"];

const PREV_SVG = `<svg class="ark:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 5l-5 5 5 5"></path></svg>`;
const NEXT_SVG = `<svg class="ark:size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 5l5 5-5 5"></path></svg>`;
const PLAY_SVG = `<svg class="ark:size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 4.5v11l9-5.5z"></path></svg>`;
const PAUSE_SVG = `<svg class="ark:size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.5 4.5h3v11h-3zM11.5 4.5h3v11h-3z"></path></svg>`;

const CONTROL =
  "ark:inline-flex ark:items-center ark:justify-center ark:rounded-md ark:border ark:border-border ark:bg-surface ark:p-1.5 ark:text-fg ark:outline-none ark:transition-colors ark:hover:bg-surface-muted ark:focus-visible:ring-2 ark:focus-visible:ring-ring ark:aria-disabled:cursor-not-allowed ark:aria-disabled:opacity-50";

/**
 * Indicador de passos com navegação: o PRÓPRIO host é um `role="group"` (nomeado por `label`) e os `ark-step` do
 * usuário ficam onde estão (achados por descendência). `value` é o índice do passo atual (a partir de 0); um clique
 * num passo, as setas, Home e End movem e selecionam, com uma parada de Tab só, e cada passo é nomeado "Passo 3 de 7:
 * VPC". Opt-in: `linear` (só os passos concluídos e o seguinte ao atual respondem), `controls` (botões de anterior e
 * próximo no fim) e `autoplay-ms` (avança sozinho, com reproduzir e pausar; pausa com o foco ou o ponteiro dentro, não
 * começa sozinho sob movimento reduzido e para quando ele é ligado). Emite `change` com `{ value, previous }` e anuncia
 * o passo novo.
 */
export class ArkStepper extends HTMLElementBase {
  static readonly tagName = "ark-stepper";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkStep];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private syncingValue = false;
  private observer: MutationObserver | null = null;
  private stopMotionWatch: (() => void) | null = null;
  private known = new Set<Element>();
  /** Botões de anterior, reproduzir/pausar e próximo, só com `controls` ou `autoplay-ms`. */
  private controlsEl: HTMLDivElement | null = null;
  private prevEl: HTMLButtonElement | null = null;
  private playEl: HTMLButtonElement | null = null;
  private nextEl: HTMLButtonElement | null = null;
  /** Os botões voltam ao fim quando o app troca os passos de uma vez. */
  private readonly ownNodes = new OwnNodes(this, () => ({ end: [this.controlsEl] }));
  private timer: ReturnType<typeof setInterval> | null = null;
  /** Reproduzindo (o app ou a pessoa apertou reproduzir, ou `autoplay-ms` começou sozinho). */
  private playing = false;
  /** Pausa temporária: foco ou ponteiro dentro do host. */
  private held = false;
  private autoStarted = false;
  /** `aria-label` que o próprio componente escreveu, para não apagar um do usuário. */
  private appliedLabel: string | null = null;

  static get observedAttributes(): string[] {
    return [
      "value",
      "variant",
      "orientation",
      "linear",
      "controls",
      "autoplay-ms",
      "size",
      "intent",
      "label",
      "theme",
      "lang",
      "locale-json",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("click", this.handleClick);
    this.addEventListener("keydown", this.handleKeydown);
  }

  /**
   * Liga o que pausa e retoma o autoplay (repetir não duplica). No connect, e não no construtor: criado pelo Angular
   * dentro da zona dele, o temporizador religado ao sair o ponteiro não deixaria o app estabilizar.
   */
  private listenToHold(): void {
    this.addEventListener("focusin", this.handleHold);
    this.addEventListener("pointerenter", this.handleHold);
    this.addEventListener("focusout", this.handleRelease);
    this.addEventListener("pointerleave", this.handleRelease);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.listenToHold();
    followArkLocale(this);
    this.ownNodes.connect();
    if (!this.observer) {
      // Passos que entram ou saem (frameworks) e um status trocado num passo.
      this.observer = new MutationObserver(() => this.syncSteps());
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["status", "disabled", "label"]
      });
    }
    this.stopMotionWatch ??= onReducedMotion(() => this.pause());
    this.updateAppearance();
    this.syncSteps();
    this.syncAutoplay();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    unfollowArkLocale(this);
    this.observer?.disconnect();
    this.observer = null;
    this.stopMotionWatch?.();
    this.stopMotionWatch = null;
    this.stopTimer();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;
    if (name === "value" && this.syncingValue) return;
    this.updateAppearance();
    this.syncSteps();
    if (name === "autoplay-ms") this.syncAutoplay();
  }

  /** Índice do passo atual, a partir de 0. Atribuir não emite `change`. */
  get value(): number {
    const raw = Math.floor(Number(this.getAttribute("value") || "0"));
    const last = Math.max(0, this.steps.length - 1);
    return Number.isFinite(raw) ? Math.min(Math.max(raw, 0), last) : 0;
  }

  set value(next: number | string | null | undefined) {
    if (next === null || next === undefined || next === "") this.removeAttribute("value");
    else this.setAttribute("value", String(next));
  }

  /** Aparência: `numbers` (padrão, números e rótulos) ou `dots` (só pontos; os rótulos ficam para o leitor de tela). */
  get variant(): ArkStepperVariant {
    return (this.getAttribute("variant") || "").toLowerCase() === "dots" ? "dots" : "numbers";
  }

  set variant(value: string | null | undefined) {
    if (value) this.setAttribute("variant", value);
    else this.removeAttribute("variant");
  }

  /** Direção: `horizontal` (padrão) ou `vertical`. */
  get orientation(): ArkOrientation {
    return (this.getAttribute("orientation") || "").toLowerCase() === "vertical" ? "vertical" : "horizontal";
  }

  set orientation(value: string | null | undefined) {
    if (value) this.setAttribute("orientation", value);
    else this.removeAttribute("orientation");
  }

  /** Só os passos concluídos e o seguinte ao atual respondem. */
  get linear(): boolean {
    return this.hasAttribute("linear");
  }

  set linear(value: boolean | string | null | undefined) {
    this.toggleAttribute("linear", coerceBooleanAttr(value));
  }

  /** Botões de anterior e próximo no fim. */
  get controls(): boolean {
    return this.hasAttribute("controls");
  }

  set controls(value: boolean | string | null | undefined) {
    this.toggleAttribute("controls", coerceBooleanAttr(value));
  }

  /** Intervalo do avanço automático em ms; sem ele (ou 0) não há avanço automático. */
  get autoplayMs(): number {
    const raw = Number(this.getAttribute("autoplay-ms"));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  }

  set autoplayMs(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "" || Number(value) <= 0)
      this.removeAttribute("autoplay-ms");
    else this.setAttribute("autoplay-ms", String(value));
  }

  /** Os passos deste indicador, na ordem do documento (os de um indicador aninhado ficam com ele). */
  get steps(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>("ark-step")).filter(
      (step) => step.closest("ark-stepper") === this
    );
  }

  /** Reproduzindo a sequência (`autoplay-ms`). */
  get isPlaying(): boolean {
    return this.playing;
  }

  /** Vai para o passo anterior. */
  previous(): void {
    this.goTo(this.value - 1);
  }

  /** Vai para o próximo passo. */
  next(): void {
    this.goTo(this.value + 1);
  }

  /** Começa o avanço automático (com `autoplay-ms`); sem próximo passo, recomeça do primeiro. */
  play(): void {
    if (!this.autoplayMs || this.playing) return;
    if (this.nextNavigable(this.value) === -1) {
      const first = this.nextNavigable(-1);
      if (first !== -1) this.commit(first);
    }
    this.start();
  }

  // Liga o avanço a partir do passo atual. O início sozinho, na montagem, entra por aqui: recomeçar do primeiro trocaria
  // o passo que o app acabou de pôr.
  private start(): void {
    this.playing = true;
    // Reproduzir é um pedido explícito: vence a pausa por foco ou ponteiro dentro (o clique no botão deixa os dois
    // dentro), e o botão de pausar continua à mão (WCAG 2.2.2).
    this.held = false;
    this.restartTimer();
    this.syncControls();
    this.dispatchEvent(new CustomEvent("ark-play", { bubbles: true, composed: true }));
  }

  /** Para o avanço automático. */
  pause(): void {
    if (!this.playing) return;
    this.playing = false;
    this.stopTimer();
    this.syncControls();
    this.dispatchEvent(new CustomEvent("ark-pause", { bubbles: true, composed: true }));
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private isNavigable(index: number, steps: HTMLElement[]): boolean {
    const step = steps[index];
    if (!step || step.hasAttribute("disabled")) return false;
    if (!this.linear) return true;
    return index <= this.value + 1 || step.getAttribute("status") === "complete";
  }

  /** Primeiro passo que responde depois de `index`, ou -1. */
  private nextNavigable(index: number): number {
    const steps = this.steps;
    return steps.findIndex((_, position) => position > index && this.isNavigable(position, steps));
  }

  // Muda o passo atual por uma ação da pessoa (ou do avanço automático): grava, anuncia e emite `change`.
  private goTo(index: number): void {
    const steps = this.steps;
    if (index < 0 || index >= steps.length || index === this.value || !this.isNavigable(index, steps)) return;
    this.commit(index);
  }

  private commit(index: number): void {
    const previous = this.value;
    if (index === previous) return;
    this.syncingValue = true;
    this.setAttribute("value", String(index));
    this.syncingValue = false;
    this.syncSteps();
    const step = this.steps[index];
    if (step) announce(step.getAttribute("data-ark-name") || "", "polite");
    this.dispatchEvent(
      new CustomEvent("change", { detail: { value: index, previous }, bubbles: true, composed: true })
    );
  }

  /** Grava em cada passo a posição, o estado atual, a navegação e o nome acessível, e arruma a parada de Tab. */
  private syncSteps(): void {
    const steps = this.steps;
    const locale = this.getLocale();
    const value = this.value;
    const variant = this.variant;
    const orientation = this.orientation;
    // Parada de Tab: o passo atual ou, com ele desabilitado, o primeiro que responde.
    const tabstop = this.isNavigable(value, steps)
      ? value
      : steps.findIndex((_, index) => this.isNavigable(index, steps));

    for (const known of Array.from(this.known)) {
      if (!steps.includes(known as HTMLElement)) {
        releaseGroupAttrs(known);
        this.known.delete(known);
      }
    }

    steps.forEach((step, index) => {
      this.known.add(step);
      for (const name of PROPAGATED_ATTRS) stampGroupAttr(step, name, this.getAttribute(name));
      const label = step.getAttribute("label") || "";
      const status = (step.getAttribute("status") || "").toLowerCase();
      let name = locale.stepOf
        .replace("{current}", String(index + 1))
        .replace("{total}", String(steps.length))
        // Uma função: num texto, o `replace` daria sentido próprio a um `$&` ou `$$` do rótulo.
        .replace("{label}", () => label);
      if (status === "complete") name += `, ${locale.stepCompleted}`;
      else if (status === "error") name += `, ${locale.stepError}`;
      const write = (attr: string, next: string | null): void => {
        if (next === null) {
          if (step.hasAttribute(attr)) step.removeAttribute(attr);
        } else if (step.getAttribute(attr) !== next) {
          step.setAttribute(attr, next);
        }
      };
      write("data-ark-index", String(index));
      write("data-ark-name", name);
      write("data-ark-variant", variant);
      write("data-ark-orientation", orientation);
      write("data-ark-current", index === value ? "" : null);
      write("data-ark-navigable", this.isNavigable(index, steps) ? "" : null);
      write("data-ark-last", index === steps.length - 1 ? "" : null);
      write("data-ark-tabstop", index === tabstop ? "" : null);
    });
    this.syncControls();
  }

  // --- Interação ---

  private stepOf(target: EventTarget | null): HTMLElement | null {
    const step = target instanceof Element ? target.closest<HTMLElement>("ark-step") : null;
    return step && step.closest("ark-stepper") === this ? step : null;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const button = event.target instanceof Element ? event.target.closest('[data-ark-chrome="step"]') : null;
    const step = button ? this.stepOf(button) : null;
    if (!step) return;
    this.goTo(this.steps.indexOf(step));
  };

  // Setas (as do eixo), Home e End movem o foco e selecionam, como numa faixa de abas; só passos navegáveis.
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const step = this.stepOf(event.target);
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
    const vertical = this.orientation === "vertical";
    const back = vertical ? "ArrowUp" : "ArrowLeft";
    const forward = vertical ? "ArrowDown" : "ArrowRight";
    if (![back, forward, "Home", "End"].includes(event.key)) return;
    const steps = this.steps;
    const navigable = steps.map((_, index) => index).filter((index) => this.isNavigable(index, steps));
    if (navigable.length === 0) return;
    const position = navigable.indexOf(steps.indexOf(step));
    let target: number;
    if (event.key === "Home") target = navigable[0];
    else if (event.key === "End") target = navigable[navigable.length - 1];
    else if (event.key === forward) target = navigable[Math.min(position + 1, navigable.length - 1)];
    else target = navigable[Math.max(position - 1, 0)];
    event.preventDefault();
    this.goTo(target);
    (steps[target] as HTMLElement & { focus(): void }).focus();
  };

  // --- Controles e avanço automático ---

  private syncControls(): void {
    const wanted = this.controls || this.autoplayMs > 0;
    if (!wanted) {
      this.controlsEl?.remove();
      this.controlsEl = this.prevEl = this.playEl = this.nextEl = null;
      return;
    }
    const locale = this.getLocale();
    if (!this.controlsEl) {
      const box = document.createElement("div");
      box.setAttribute("data-ark-chrome", "controls");
      box.className = "ark:flex ark:basis-full ark:items-center ark:justify-end ark:gap-2";
      const make = (svg: string, onClick: () => void): HTMLButtonElement => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = CONTROL;
        setIcon(button, svg);
        button.addEventListener("click", onClick);
        return button;
      };
      this.prevEl = make(PREV_SVG, () => this.previous());
      this.playEl = make(PLAY_SVG, () => (this.playing ? this.pause() : this.play()));
      this.nextEl = make(NEXT_SVG, () => this.next());
      box.append(this.prevEl, this.playEl, this.nextEl);
      this.append(box);
      this.controlsEl = box;
    }
    const steps = this.steps;
    const value = this.value;
    if (this.prevEl && this.nextEl && this.playEl) {
      // Só grava o que mudou.
      const hide = (button: HTMLButtonElement, next: boolean): void => {
        if (button.hidden !== next) button.hidden = next;
      };
      // `aria-disabled`, e não `disabled`: quem chega à ponta apertando o botão está com o foco nele, e um botão
      // desabilitado o soltaria. O clique ali não faz nada: `goTo` confere a faixa e o passo.
      const block = (button: HTMLButtonElement, next: boolean): void => {
        if (button.hasAttribute("aria-disabled") === next) return;
        if (next) button.setAttribute("aria-disabled", "true");
        else button.removeAttribute("aria-disabled");
      };
      const label = (button: HTMLButtonElement, text: string): void => {
        if (button.getAttribute("aria-label") !== text) button.setAttribute("aria-label", text);
      };
      label(this.prevEl, locale.previousStep);
      block(this.prevEl, value <= 0 || !this.isNavigable(value - 1, steps));
      label(this.nextEl, locale.nextStep);
      block(this.nextEl, value >= steps.length - 1 || !this.isNavigable(value + 1, steps));
      hide(this.playEl, this.autoplayMs <= 0);
      const playState = this.playing ? "pause" : "play";
      if (this.playEl.getAttribute("data-ark-state") !== playState) {
        this.playEl.setAttribute("data-ark-state", playState);
        setIcon(this.playEl, this.playing ? PAUSE_SVG : PLAY_SVG);
      }
      label(this.playEl, this.playing ? locale.pause : locale.play);
      // Os controles ficam fora da navegação por setas: Tab chega a eles depois da parada dos passos.
      hide(this.prevEl, !this.controls);
      hide(this.nextEl, !this.controls);
      applyTestHooks(this, "stepper", this.controlsEl as HTMLElement, "controls");
      applyTestHooks(this, "stepper", this.prevEl, "previous");
      applyTestHooks(this, "stepper", this.playEl, "play");
      applyTestHooks(this, "stepper", this.nextEl, "next");
    }
  }

  // Com `autoplay-ms` a sequência começa sozinha uma vez, a menos que a pessoa prefira menos movimento (aí o botão de
  // reproduzir fica esperando).
  private syncAutoplay(): void {
    if (this.autoplayMs <= 0) {
      if (this.playing) this.pause();
      this.syncControls();
      return;
    }
    if (!this.autoStarted && !prefersReducedMotion()) {
      this.autoStarted = true;
      if (!this.playing) this.start();
      return;
    }
    if (this.playing) this.restartTimer();
    this.syncControls();
  }

  private restartTimer(): void {
    this.stopTimer();
    if (!this.playing || this.held || this.autoplayMs <= 0) return;
    this.timer = setInterval(() => {
      const next = this.nextNavigable(this.value);
      if (next === -1) this.pause();
      else this.commit(next);
    }, timerDelay(this.autoplayMs));
  }

  private stopTimer(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  // Foco ou ponteiro dentro seguram a sequência (WCAG 2.2.2), sem mudar o estado de reproduzindo.
  private readonly handleHold = (): void => {
    this.held = true;
    this.stopTimer();
  };

  private readonly handleRelease = (event: Event): void => {
    if (event.type === "focusout") {
      const next = (event as FocusEvent).relatedTarget;
      if (next instanceof Node && this.contains(next)) return;
    }
    if (this.matches(":hover") && event.type === "focusout") return;
    if (this.contains(document.activeElement) && event.type === "pointerleave") return;
    this.held = false;
    this.restartTimer();
  };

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

  private updateAppearance(): void {
    if (this.getAttribute("role") !== "group") this.setAttribute("role", "group");
    const label = this.getAttribute("label") || this.getLocale().steps;
    const current = this.getAttribute("aria-label");
    if (current === null || current === this.appliedLabel) {
      if (current !== label) this.setAttribute("aria-label", label);
      this.appliedLabel = label;
    }
    this.setAttribute("data-ark-orientation", this.orientation);
    this.applyOwnClasses(
      this.orientation === "vertical"
        ? ["ark:flex", "ark:flex-col", "ark:gap-0"]
        : ["ark:flex", "ark:flex-wrap", "ark:items-center", "ark:gap-y-3"]
    );
    applyTestHooks(this, "stepper", this);
  }
}

export default ArkStepper;
