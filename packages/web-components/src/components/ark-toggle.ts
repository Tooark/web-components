import { type ArkIntent, type ArkSize, type ArkToggleVariant, coerceBooleanAttr } from "@tooark/core";
import { blockDisabledClick } from "./disabled-click";
import { HTMLElementBase } from "./html-element-base";
import { clickOnKeys } from "./key-press";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

type ArkTogglePalette = {
  focusRing: string;
  base: string;
  pressed: string;
};

/** Chip em repouso: superfície com borda, igual em todo intent (a cor só entra quando pressionado). */
const CHIP_BASE = "ark:border-control-border ark:bg-surface ark:text-fg-soft ark:hover:bg-surface-muted";

/**
 * O pressionado com `indicator`: contorno de 2 px na cor do texto, a borda mais um fio por dentro, que não muda o tamanho
 * nem empurra o vizinho. Não é a cor do `-ring`, que é a do foco. O `aria-pressed:` o faz vencer a borda da paleta, seja
 * qual for a ordem das classes no CSS.
 */
const INDICATOR = "ark:aria-pressed:border-current ark:aria-pressed:inset-ring-1 ark:aria-pressed:inset-ring-current";

/**
 * Botão de estado pressionado (`aria-pressed`). O PRÓPRIO host é o controle
 * (classes, role, foco, teclado): os filhos do usuário ficam onde estão.
 * Dentro de um ark-toggle-group vira item de segmented control. `variant="chip"` (no toggle, ou no grupo, que o grava
 * nos itens) desenha uma pílula que ganha a cor do `intent` quando pressionada: o chip de filtro. `indicator` contorna o
 * pressionado, para o estado não depender só do fundo.
 */
export class ArkToggle extends HTMLElementBase {
  static readonly tagName = "ark-toggle";

  private ownClasses: string[] = [];
  private syncingClass = false;
  /** Desabilitado por um `<fieldset disabled>` em volta (fora do primeiro `<legend>`, também num fieldset de fora). */
  private formDisabled = false;

  static readonly formAssociated = true;

  static get observedAttributes(): string[] {
    return [
      "pressed",
      "disabled",
      "variant",
      "size",
      "intent",
      "indicator",
      "theme",
      "value",
      "class",
      "testid",
      "tabindex"
    ];
  }

  constructor() {
    super();
    blockDisabledClick(this, () => this.isDisabled());
    this.addEventListener("click", this.handleClick);
    clickOnKeys(this, () => !this.isDisabled());
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.updateAppearance();
  }

  /** O `<fieldset disabled>` em volta ligou ou desligou (o navegador já aplica a regra do primeiro `<legend>`). */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    if (this.isConnected) this.updateAppearance();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    // O `tabindex` do app fica; quando ele o tira, volta o do componente.
    if (!this.isConnected || (name === "tabindex" && this.hasAttribute(name))) return;
    this.updateAppearance();
  }

  get pressed(): boolean {
    return this.hasAttribute("pressed");
  }

  set pressed(value: boolean | string | null | undefined) {
    this.toggleAttribute("pressed", coerceBooleanAttr(value));
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  // Cobre o atributo e o <fieldset disabled> em volta, que chega pelo formDisabledCallback (o host é form-associated:
  // o navegador já trata o primeiro <legend> e um fieldset de fora).
  private isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value);
  }

  /** Aparência: `default` (um botão, ou um segmento dentro do grupo) ou `chip` (uma pílula que colore ao pressionar). */
  get variant(): ArkToggleVariant {
    return (this.getAttribute("variant") || "").toLowerCase() === "chip" ? "chip" : "default";
  }

  set variant(value: ArkToggleVariant | null | undefined) {
    if (value === null || value === undefined || value === ("" as ArkToggleVariant)) this.removeAttribute("variant");
    else this.setAttribute("variant", String(value));
  }

  /** Contorna o pressionado, para o estado não depender só da cor do fundo. Padrão: desligado, ou o do grupo. */
  get indicator(): boolean {
    return this.hasAttribute("indicator");
  }

  set indicator(value: boolean | string | null | undefined) {
    this.toggleAttribute("indicator", coerceBooleanAttr(value));
  }

  toggle(): void {
    if (this.isDisabled()) return;

    this.pressed = !this.pressed;
    this.dispatchEvent(
      new CustomEvent("change", {
        detail: { pressed: this.pressed, value: this.value },
        bubbles: true,
        composed: true
      })
    );
  }

  private readonly handleClick = (event: MouseEvent): void => {
    // Dentro de um <label> que rotula o próprio toggle, o Firefox repete no host o clique feito nele (a ativação do
    // rótulo de um elemento form-associated, medida nos três motores; Chromium e WebKit não repetem). Um clique
    // cancelado não ativa o rótulo, e aqui o clique não tem outra ação padrão. O clique no texto do rótulo continua
    // chegando ao host, uma vez.
    if (this.closest("label")?.control === this) event.preventDefault();
    this.toggle();
  };

  private isInGroup(): boolean {
    return this.closest("ark-toggle-group") !== null;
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

  private getPalette(intent: ArkIntent): ArkTogglePalette {
    // Chip: neutro em repouso e na cor suave do intent quando pressionado, dentro ou fora de um grupo.
    if (this.variant === "chip") {
      const chips: Record<ArkIntent, ArkTogglePalette> = {
        primary: {
          focusRing: "ark:ring-primary-ring",
          base: CHIP_BASE,
          pressed: "ark:border-primary-border ark:bg-primary-soft ark:text-primary-soft-fg"
        },
        secondary: {
          focusRing: "ark:ring-secondary-ring",
          base: CHIP_BASE,
          pressed: "ark:border-secondary-border ark:bg-secondary-soft ark:text-secondary-soft-fg"
        },
        success: {
          focusRing: "ark:ring-success-ring",
          base: CHIP_BASE,
          pressed: "ark:border-success-border ark:bg-success-soft ark:text-success-soft-fg"
        },
        warning: {
          focusRing: "ark:ring-warning-ring",
          base: CHIP_BASE,
          pressed: "ark:border-warning-border ark:bg-warning-soft ark:text-warning-soft-fg"
        },
        danger: {
          focusRing: "ark:ring-danger-ring",
          base: CHIP_BASE,
          pressed: "ark:border-danger-border ark:bg-danger-soft ark:text-danger-soft-fg"
        },
        info: {
          focusRing: "ark:ring-info-ring",
          base: CHIP_BASE,
          pressed: "ark:border-info-border ark:bg-info-soft ark:text-info-soft-fg"
        },
        neutral: {
          focusRing: "ark:ring-neutral-ring",
          base: CHIP_BASE,
          pressed: "ark:border-neutral-border ark:bg-neutral-soft ark:text-neutral-soft-fg"
        }
      };
      return chips[intent];
    }

    // Dentro de um ark-toggle-group o visual é de segmented control:
    // fundo transparente e o item ativo "elevado" na superfície.
    if (this.isInGroup()) {
      return {
        focusRing: "ark:ring-ring",
        base: "ark:border-transparent ark:bg-transparent ark:text-fg-muted ark:hover:text-fg",
        pressed: "ark:border-transparent ark:bg-surface-raised ark:text-fg ark:shadow-sm"
      };
    }

    const base = "ark:border-control-border ark:bg-transparent ark:text-fg-soft ark:hover:bg-surface-muted";
    const palettes: Record<ArkIntent, ArkTogglePalette> = {
      primary: {
        focusRing: "ark:ring-primary-ring",
        base,
        pressed: "ark:border-control-border ark:bg-surface-strong ark:text-fg"
      },
      secondary: {
        focusRing: "ark:ring-secondary-ring",
        base,
        pressed: "ark:border-control-border ark:bg-surface-muted ark:text-fg-soft"
      },
      success: {
        focusRing: "ark:ring-success-ring",
        base,
        pressed: "ark:border-success-border ark:bg-success-soft ark:text-success-soft-fg"
      },
      warning: {
        focusRing: "ark:ring-warning-ring",
        base,
        pressed: "ark:border-warning-border ark:bg-warning-soft ark:text-warning-soft-fg"
      },
      danger: {
        focusRing: "ark:ring-danger-ring",
        base,
        pressed: "ark:border-danger-border ark:bg-danger-soft ark:text-danger-soft-fg"
      },
      info: {
        focusRing: "ark:ring-info-ring",
        base,
        pressed: "ark:border-info-border ark:bg-info-soft ark:text-info-soft-fg"
      },
      neutral: {
        focusRing: "ark:ring-neutral-ring",
        base,
        pressed: "ark:border-neutral-border ark:bg-neutral-soft ark:text-neutral-soft-fg"
      }
    };

    return palettes[intent];
  }

  private computeClasses(): string[] {
    const base =
      this.variant === "chip"
        ? "ark:inline-flex ark:items-center ark:justify-center ark:gap-1.5 ark:rounded-full ark:border ark:text-center ark:font-medium ark:transition ark:select-none ark:cursor-pointer ark:outline-none ark:focus-visible:ring-2 ark:aria-disabled:cursor-not-allowed ark:aria-disabled:opacity-50 ark:aria-disabled:pointer-events-none"
        : "ark:inline-flex ark:items-center ark:justify-center ark:gap-2 ark:rounded-md ark:border ark:text-center ark:font-semibold ark:transition ark:select-none ark:cursor-pointer ark:outline-none ark:focus-visible:ring-2 ark:aria-disabled:cursor-not-allowed ark:aria-disabled:opacity-50 ark:aria-disabled:pointer-events-none";
    const size = (this.getAttribute("size") || "md").toLowerCase() as ArkSize;
    const palette = this.getPalette(this.getIntent());

    // Mesma regra do ark-button: altura pelo token --ark-size-* (min-height).
    const sizes: Record<ArkSize, string> = {
      xs: "ark:min-h-(--ark-size-xs) ark:px-2 ark:py-0.5 ark:text-xs",
      sm: "ark:min-h-(--ark-size-sm) ark:px-3 ark:py-1 ark:text-xs",
      md: "ark:min-h-(--ark-size-md) ark:px-4 ark:py-1.5 ark:text-sm",
      lg: "ark:min-h-(--ark-size-lg) ark:px-5 ark:py-2 ark:text-base",
      xl: "ark:min-h-(--ark-size-xl) ark:px-6 ark:py-2.5 ark:text-lg"
    };

    const state = this.pressed ? `${palette.pressed} ark:forced-selected` : palette.base;
    const indicator = this.indicator ? INDICATOR : "";
    return [base, palette.focusRing, state, indicator, sizes[normalizeSize(size)]]
      .join(" ")
      .split(/\s+/)
      .filter(Boolean);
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
    const disabled = this.isDisabled();
    this.setAttribute("role", "button");
    this.setAttribute("aria-pressed", this.pressed ? "true" : "false");
    if (disabled) {
      this.setAttribute("aria-disabled", "true");
    } else {
      this.removeAttribute("aria-disabled");
    }
    this.applyOwnClasses(this.computeClasses());
    applyTestHooks(this, "toggle", this);
    // Por último, com o estado de agora: gravar um atributo observado roda aqui mesmo o que o navegador tinha na fila,
    // como o `formDisabledCallback` de um `disabled` que acabou de sair.
    this.setAttribute("tabindex", this.isDisabled() ? "-1" : "0");
  }
}

export default ArkToggle;
