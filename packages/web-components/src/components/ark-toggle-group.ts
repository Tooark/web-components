import { type ArkOrientation, type ArkToggleVariant, coerceBooleanAttr } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkToggle } from "./ark-toggle";
import { FormValue } from "./form-value";
import { stampGroupAttr } from "./group-attrs";
import { HTMLElementBase } from "./html-element-base";
import { noteAttributeWrite, notePropertyWrite } from "./reset-state";
import { applyTestHooks } from "./test-hooks";
import { TrackedChildren } from "./tracked-children";
import { upgradeProperties } from "./upgrade-properties";

/** Atributos do grupo propagados a cada item; `variant` e `disabled` descem à parte. */
const PROPAGATED_ATTRS = ["size", "intent", "theme"];

/**
 * Segmented control de ark-toggle. O PRÓPRIO host é o container
 * (`role="group"` + classes): os itens do usuário ficam onde estão, então
 * frameworks podem adicionar/remover toggles livremente. `orientation="vertical"`
 * empilha os itens numa coluna da largura do maior (uma lista de opções).
 * `mandatory` não deixa o clique soltar a última opção pressionada.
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
      "mandatory",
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
    noteAttributeWrite(this, name);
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
    notePropertyWrite(this, "value");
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

  /**
   * O clique não solta a última opção pressionada, e nenhum `change` sai: para uma escolha que nunca fica vazia. A
   * primeira escolha vem do `value`. Padrão: o clique na opção ativa a solta.
   */
  get mandatory(): boolean {
    return this.hasAttribute("mandatory");
  }

  set mandatory(value: boolean | string | null | undefined) {
    this.toggleAttribute("mandatory", coerceBooleanAttr(value));
  }

  private isMultiple(): boolean {
    return this.hasAttribute("multiple");
  }

  /** Os itens deste grupo, em ordem de documento; os de outro grupo posto dentro dele são do outro. */
  private getToggles(): ArkToggle[] {
    return Array.from(this.querySelectorAll<ArkToggle>("ark-toggle")).filter(
      (toggle) => toggle.closest("ark-toggle-group") === this
    );
  }

  private readonly handleToggleChange = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    if (!target || target === this || target.tagName.toLowerCase() !== "ark-toggle") return;

    // O evento do item não vaza; o grupo publica o próprio "change" consolidado. Imediata porque quem escuta
    // no próprio host (wrappers) foi registrado depois deste listener e ainda receberia o do item.
    event.stopImmediatePropagation();

    const toggle = target as ArkToggle;

    // O item se soltou antes de avisar: o último pressionado volta, e para o app nada mudou.
    if (this.mandatory && !toggle.pressed && !this.getToggles().some((other) => other.pressed)) {
      toggle.pressed = true;
      return;
    }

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

  private readonly tracked = new TrackedChildren(this, PROPAGATED_ATTRS);

  /** Propaga size/intent/theme, a variante `chip` (os itens se desenham) e o `disabled` do grupo para os itens. */
  private syncToggles(): void {
    const variant = this.variant === "chip" ? "chip" : null;
    const disabled = this.hasAttribute("disabled") ? "" : null;
    const toggles = this.getToggles();
    this.tracked.sync(toggles);
    for (const toggle of toggles) {
      stampGroupAttr(toggle, "variant", variant);
      stampGroupAttr(toggle, "disabled", disabled);
    }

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
