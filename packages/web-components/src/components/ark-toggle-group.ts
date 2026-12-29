import type { ArkOrientation, ArkToggleVariant } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkToggle } from "./ark-toggle";
import { FormValue } from "./form-value";
import { HTMLElementBase } from "./html-element-base";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/**
 * Segmented control de ark-toggle. O PRÓPRIO host é o container
 * (`role="group"` + classes): os itens do usuário ficam onde estão, então
 * frameworks podem adicionar/remover toggles livremente. `orientation="vertical"`
 * empilha os itens numa coluna da largura do maior (uma lista de opções).
 */
export class ArkToggleGroup extends HTMLElementBase {
  static readonly tagName = "ark-toggle-group";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkToggle];

  private observer: MutationObserver | null = null;
  private syncingValue = false;
  private ownClasses: string[] = [];
  private syncingClass = false;
  /** Com `name`: os itens pressionados no FormData (uma entrada por valor) e o `value` inicial no reset. */
  private readonly formValue = new FormValue(
    this,
    () =>
      this.getToggles()
        .filter((toggle) => toggle.hasAttribute("pressed"))
        .map((toggle) => toggle.getAttribute("value") || "")
        .filter(Boolean),
    (value) => {
      this.value = value || "";
      // Sem `value` inicial o atributo já não existia: os itens são soltos aqui.
      if (!value) this.applyValueToToggles();
    }
  );

  static get observedAttributes(): string[] {
    return [
      "value",
      "name",
      "multiple",
      "disabled",
      "orientation",
      "variant",
      "size",
      "intent",
      "theme",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("change", this.handleToggleChange);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    // Inserido como texto (`innerHTML`), o grupo vira componente antes dos itens dele, que aqui já precisam responder.
    customElements.upgrade(this);
    if (!this.observer) {
      this.observer = new MutationObserver(() => this.syncToggles());
      this.observer.observe(this, { childList: true, subtree: true });
    }

    this.updateAppearance();
    this.syncToggles();
    this.formValue.sync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.formValue.release();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    // No upgrade os atributos chegam antes do connectedCallback, que lê todos com os itens prontos.
    if (!this.isConnected || !this.observer) return;
    if (name === "name") {
      this.formValue.sync();
      return;
    }

    this.updateAppearance();

    if (name === "value" && !this.syncingValue) {
      // Um valor sem item pode só ter chegado antes dele (o Angular grava o `value` do grupo antes do `value` dos
      // itens): confere de novo no fim do código em andamento.
      if (!this.applyValueToToggles()) queueMicrotask(() => this.applyValueToToggles());
    } else if (name !== "value") {
      this.syncToggles();
    }
  }

  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(next: string) {
    if (next) {
      this.setAttribute("value", next);
    } else {
      this.removeAttribute("value");
    }
  }

  /** Nome com que os valores pressionados vão ao `FormData` do formulário (uma entrada por valor). Padrão: fora dele. */
  get name(): string {
    return this.getAttribute("name") || "";
  }

  set name(value: string | null | undefined) {
    if (value) this.setAttribute("name", value);
    else this.removeAttribute("name");
  }

  /**
   * Valor que um `reset` do formulário devolve: o dado pelo app, senão o `value` do primeiro connect com `name`.
   * `null` ou `undefined` voltam a esse.
   */
  get defaultValue(): string | null {
    return this.formValue.defaultValue;
  }

  set defaultValue(value: string | null | undefined) {
    this.formValue.defaultValue = value;
  }

  get values(): string[] {
    return this.value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }

  /** O foco vai ao item pressionado ou, sem um, ao primeiro habilitado. */
  focus(options?: FocusOptions): void {
    const enabled = this.getToggles().filter((toggle) => !toggle.matches(":disabled"));
    (enabled.find((toggle) => toggle.pressed) ?? enabled[0])?.focus(options);
  }

  private isMultiple(): boolean {
    return this.hasAttribute("multiple");
  }

  private getToggles(): ArkToggle[] {
    return Array.from(this.querySelectorAll("ark-toggle")) as ArkToggle[];
  }

  private readonly handleToggleChange = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    if (!target || target === this || target.tagName.toLowerCase() !== "ark-toggle") return;

    // O evento do item não vaza; o grupo publica o próprio "change" consolidado. Imediata porque quem escuta
    // no próprio host (wrappers) foi registrado depois deste listener e ainda receberia o do item.
    event.stopImmediatePropagation();

    const toggle = target as ArkToggle;

    if (!this.isMultiple() && toggle.pressed) {
      this.getToggles().forEach((other) => {
        if (other !== toggle && other.pressed) {
          other.pressed = false;
        }
      });
    }

    const pressedValues = this.getToggles()
      .filter((t) => t.pressed)
      .map((t) => t.value)
      .filter(Boolean);
    const nextValue = this.isMultiple() ? pressedValues.join(",") : pressedValues[0] || "";

    this.syncingValue = true;
    if (nextValue) {
      this.setAttribute("value", nextValue);
    } else {
      this.removeAttribute("value");
    }
    this.syncingValue = false;

    this.dispatchEvent(
      new CustomEvent("change", {
        detail: this.isMultiple() ? { values: pressedValues } : { value: nextValue },
        bubbles: true,
        composed: true
      })
    );
  };

  /** Pressiona só os itens do `value`; devolve se todo valor pedido tem item. */
  private applyValueToToggles(): boolean {
    const values = this.values;
    const toggles = this.getToggles();
    for (const toggle of toggles) toggle.pressed = values.includes(toggle.value);
    return values.every((value) => toggles.some((toggle) => toggle.value === value));
  }

  /** Propaga size/intent/theme/disabled do grupo para os itens. */
  private syncToggles(): void {
    const size = this.getAttribute("size");
    const intent = this.getAttribute("intent");
    const theme = this.getAttribute("theme");
    const disabled = this.hasAttribute("disabled");
    const chip = this.variant === "chip";

    this.getToggles().forEach((toggle) => {
      // A variante do grupo vai nos itens, que se desenham; só o que o grupo gravou sai quando ele deixa de ser chip.
      if (chip) {
        if (toggle.getAttribute("variant") !== "chip") {
          toggle.setAttribute("variant", "chip");
          toggle.dataset.groupVariant = "true";
        }
      } else if (toggle.dataset.groupVariant) {
        toggle.removeAttribute("variant");
        delete toggle.dataset.groupVariant;
      }
      if (size) toggle.setAttribute("size", size);
      if (intent) toggle.setAttribute("intent", intent);
      if (theme) toggle.setAttribute("theme", theme);
      if (disabled) {
        // Um item já desabilitado por conta própria não leva a marca do grupo, senão ela apagaria o individual.
        if (!toggle.hasAttribute("disabled")) {
          toggle.setAttribute("disabled", "");
          toggle.dataset.groupDisabled = "true";
        }
      } else if (toggle.dataset.groupDisabled) {
        // Só remove o "disabled" que o próprio grupo aplicou; preserva o individual.
        toggle.removeAttribute("disabled");
        delete toggle.dataset.groupDisabled;
      }
    });

    if (this.hasAttribute("value")) {
      this.applyValueToToggles();
    }
  }

  /** Direção dos itens: `horizontal` (padrão, uma faixa) ou `vertical` (uma coluna). */
  get orientation(): ArkOrientation {
    return (this.getAttribute("orientation") || "").toLowerCase() === "vertical" ? "vertical" : "horizontal";
  }

  set orientation(value: string | null | undefined) {
    if (value) {
      this.setAttribute("orientation", value);
    } else {
      this.removeAttribute("orientation");
    }
  }

  /** Aparência dos itens: `default` (uma faixa de segmentos) ou `chip` (pílulas soltas, que quebram de linha). */
  get variant(): ArkToggleVariant {
    return (this.getAttribute("variant") || "").toLowerCase() === "chip" ? "chip" : "default";
  }

  set variant(value: ArkToggleVariant | null | undefined) {
    if (value === null || value === undefined || value === ("" as ArkToggleVariant)) this.removeAttribute("variant");
    else this.setAttribute("variant", String(value));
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
    this.setAttribute("role", "group");
    // Vertical: uma coluna com os itens esticados à largura do maior. O role continua group, que não aceita
    // aria-orientation; a ordem de leitura e de Tab já é a de cima para baixo.
    const direction =
      this.orientation === "vertical"
        ? "ark:inline-flex ark:flex-col ark:items-stretch"
        : "ark:inline-flex ark:items-center";
    // Chips: sem a faixa de fundo do segmented control; soltos, com espaço entre eles, e quebram de linha.
    const frame =
      this.variant === "chip"
        ? this.orientation === "vertical"
          ? "ark:inline-flex ark:flex-col ark:items-start ark:gap-2"
          : "ark:inline-flex ark:flex-wrap ark:items-center ark:gap-2"
        : `${direction} ark:gap-1 ark:rounded-lg ark:bg-surface-muted ark:p-1`;
    this.applyOwnClasses(frame.split(/\s+/));

    applyTestHooks(this, "toggle-group", this);
  }
}

export default ArkToggleGroup;
