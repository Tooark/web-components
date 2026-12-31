import { type ArkLocale, type ArkMarkShape, type ArkSize, coerceBooleanAttr, resolveLocale } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ARK_MARK_SHAPES, ArkMark, normalizeMarkShape } from "./ark-mark";
import { FormValue } from "./form-value";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { noteAttributeWrite, notePropertyWrite } from "./reset-state";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";
import { WrittenAttrs } from "./written-attrs";

/** Chave do nome localizado de cada forma. */
const SHAPE_LABEL: Record<ArkMarkShape, keyof ArkLocale> = {
  circle: "shapeCircle",
  square: "shapeSquare",
  triangle: "shapeTriangle",
  diamond: "shapeDiamond",
  star: "shapeStar",
  hexagon: "shapeHexagon",
  cross: "shapeCross",
  pentagon: "shapePentagon",
  moon: "shapeMoon",
  asterisk: "shapeAsterisk"
};

/**
 * Seletor de forma da marca de escopo: o PRÓPRIO host é o `role="radiogroup"`
 * com uma opção `role="radio"` por forma, renderizada pelo componente, cada
 * uma um ark-mark desenhado em `color` (a cor atual, para o usuário ver o par
 * real) e nomeada pelo nome localizado da forma. Sem `shapes` são as dez
 * formas do ark-mark, na ordem de `ARK_MARK_SHAPES`; `shapes` escolhe quais e
 * em que ordem. Mesmo teclado do ark-color-swatches. `change` só quando a
 * seleção muda pelo usuário. `indicator` contorna a escolhida, para a seleção
 * não depender só do fundo.
 */
export class ArkShapePicker extends HTMLElementBase {
  static readonly tagName = "ark-shape-picker";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkMark];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly ownAttrs = new WrittenAttrs(this);
  private options: HTMLButtonElement[] = [];
  /** Formas das opções renderizadas, na ordem dos botões. */
  private offered: ArkMarkShape[] = [];
  private rendered = false;
  /** Com `name`: a forma selecionada no FormData e o `value` inicial no reset. */
  private readonly formValue = new FormValue(
    this,
    () => (this.value ? [this.value] : []),
    (value) => {
      this.value = (value || "") as ArkMarkShape | "";
    }
  );

  static get observedAttributes(): string[] {
    return [
      "value",
      "name",
      "shapes",
      "color",
      "label",
      "aria-label",
      "disabled",
      "size",
      "indicator",
      "lang",
      "locale-json",
      "theme",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("keydown", this.handleKeydown);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.rendered = true;
    this.updateAppearance();
    this.formValue.sync();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.formValue.release();
  }

  attributeChangedCallback(name: string): void {
    if (this.ownAttrs.isOwnChange(name)) return;
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    noteAttributeWrite(this, name);
    if (!this.rendered || !this.isConnected) return;
    if (name === "name") {
      this.formValue.sync();
      return;
    }
    this.updateAppearance();
  }

  /** Nome com que a forma selecionada vai ao `FormData` do formulário. Padrão: fora dele. */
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

  /** Forma selecionada; sem atributo ou com valor inválido, nenhuma. */
  get value(): ArkMarkShape | "" {
    const raw = this.getAttribute("value");
    return raw && ARK_MARK_SHAPES.includes(raw as ArkMarkShape) ? (raw as ArkMarkShape) : "";
  }

  set value(value: ArkMarkShape | "") {
    notePropertyWrite(this, "value");
    if (value) {
      this.setAttribute("value", value);
    } else {
      this.removeAttribute("value");
    }
  }

  /** Formas oferecidas, na ordem (atributo `shapes`, separado por vírgula, ou "all"); sem nenhuma válida, as dez. */
  get shapes(): ArkMarkShape[] {
    const raw = (this.getAttribute("shapes") || "").trim().toLowerCase();
    if (raw === "all") return [...ARK_MARK_SHAPES];
    const list: ArkMarkShape[] = [];
    for (const token of raw.split(",")) {
      const shape = token.trim() as ArkMarkShape;
      if (ARK_MARK_SHAPES.includes(shape) && !list.includes(shape)) list.push(shape);
    }
    return list.length > 0 ? list : [...ARK_MARK_SHAPES];
  }

  set shapes(value: ArkMarkShape[] | string | null | undefined) {
    const list = Array.isArray(value) ? value.join(",") : value || "";
    if (list) {
      this.setAttribute("shapes", list);
    } else {
      this.removeAttribute("shapes");
    }
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  /** Contorna a forma escolhida, para a seleção não depender só da cor do fundo. Padrão: desligado. */
  get indicator(): boolean {
    return this.hasAttribute("indicator");
  }

  set indicator(value: boolean | string | null | undefined) {
    this.toggleAttribute("indicator", coerceBooleanAttr(value));
  }

  /** Seleciona uma forma oferecida como o usuário faria: muda `value`, foca a opção e emite `change`. */
  select(value: ArkMarkShape): void {
    const shape = normalizeMarkShape(value);
    if (this.disabled || shape === this.value || !this.shapes.includes(shape)) return;
    this.setAttribute("value", shape);
    this.options[this.offered.indexOf(shape)]?.focus();
    this.dispatchEvent(new CustomEvent("change", { detail: { value: shape }, bubbles: true, composed: true }));
  }

  /** O foco vai à opção que está na ordem do Tab: a escolhida ou, sem uma, a primeira. */
  focus(options?: FocusOptions): void {
    this.options.find((option) => option.tabIndex === 0)?.focus(options);
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    const current = this.options.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    const count = this.options.length;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = (current + 1) % count;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = (current - 1 + count) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
    }
    if (next === null) return;
    event.preventDefault();
    this.options[next].focus();
    this.select(this.offered[next]);
  };

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private getSizing(): { option: string; mark: string } {
    const size = normalizeSize(this.getAttribute("size"));
    const sizes: Record<ArkSize, { option: string; mark: string }> = {
      xs: { option: "ark:h-6 ark:w-6", mark: "12" },
      sm: { option: "ark:h-7 ark:w-7", mark: "14" },
      md: { option: "ark:h-8 ark:w-8", mark: "16" },
      lg: { option: "ark:h-10 ark:w-10", mark: "20" },
      xl: { option: "ark:h-12 ark:w-12", mark: "24" }
    };
    return sizes[size];
  }

  // Recria as opções só quando a lista oferecida muda (atributo `shapes`); cada botão sabe a própria forma.
  private syncOptions(): void {
    const shapes = this.shapes;
    if (shapes.join(",") === this.offered.join(",")) return;
    for (const option of this.options) option.remove();
    this.offered = shapes;
    this.options = shapes.map((shape) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "radio");
      button.dataset.value = shape;
      const mark = document.createElement("ark-mark") as ArkMark;
      mark.setAttribute("shape", shape);
      button.appendChild(mark);
      button.addEventListener("click", () => this.select(shape));
      this.appendChild(button);
      return button;
    });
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
    const locale = this.getLocale();
    const value = this.value;
    const disabled = this.disabled;
    const sizing = this.getSizing();
    const color = this.getAttribute("color")?.trim() || "";
    // Contorno de 2 px na cor do texto, como o anel da amostra escolhida no ark-color-swatches: a borda mais um fio por
    // dentro, que não muda o tamanho da opção. Nas cores forçadas o fio vai na cor do texto da seleção.
    const outline = this.indicator
      ? "ark:border-fg ark:inset-ring-1 ark:inset-ring-fg ark:forced-colors:inset-ring-[HighlightText]"
      : "ark:border-control-border";

    this.syncOptions();
    this.setAttribute("role", "radiogroup");
    this.ownAttrs.set("aria-label", this.getAttribute("label") || null);
    if (disabled) {
      this.setAttribute("aria-disabled", "true");
    } else {
      this.removeAttribute("aria-disabled");
    }
    this.applyOwnClasses(
      ["ark:inline-flex ark:flex-wrap ark:items-center ark:gap-1", disabled ? "ark:opacity-50" : ""]
        .join(" ")
        .split(" ")
        .filter(Boolean)
    );

    const selectedIndex = value ? this.offered.indexOf(value) : -1;
    const stop = Math.max(selectedIndex, 0);
    this.options.forEach((option, index) => {
      const shape = this.offered[index];
      const selected = index === selectedIndex;
      option.setAttribute("aria-label", String(locale[SHAPE_LABEL[shape]]));
      option.setAttribute("aria-checked", selected ? "true" : "false");
      option.tabIndex = index === stop ? 0 : -1;
      option.disabled = disabled;
      option.className = [
        "ark:inline-flex ark:shrink-0 ark:cursor-pointer ark:items-center ark:justify-center ark:rounded-md ark:border ark:outline-none ark:transition-colors ark:duration-(--ark-duration-quick) ark:ease-(--ark-ease-out) ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring ark:disabled:cursor-not-allowed",
        sizing.option,
        // Nas cores forçadas a forma escolhida larga a cor de `color`, que podia sumir no fundo de destaque.
        selected
          ? `${outline} ark:bg-surface-muted ark:forced-selected ark:forced-colors:*:text-inherit!`
          : "ark:border-transparent ark:hover:bg-surface-muted"
      ].join(" ");
      const mark = option.firstElementChild as ArkMark | null;
      if (mark) {
        mark.setAttribute("size", sizing.mark);
        if (color) {
          mark.setAttribute("color", color);
        } else {
          mark.removeAttribute("color");
        }
      }
      applyTestHooks(this, "shape-picker", option, "option");
    });

    applyTestHooks(this, "shape-picker", this);
  }
}

export default ArkShapePicker;
