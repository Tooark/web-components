import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type {
  ArkIntent,
  ArkLang,
  ArkOrientation,
  ArkSize,
  ArkStepperVariant,
  ArkStepStatus,
  ArkTheme
} from "@tooark/core";
import { ArkStep as ArkStepElement, ArkStepper as ArkStepperElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-stepper-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-stepper
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.variant]="variant"
    [attr.orientation]="orientation"
    [attr.linear]="linear ? '' : null"
    [attr.controls]="controls ? '' : null"
    [attr.autoplay-ms]="autoplayMs"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.label]="label"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (change)="changeHandler($event)"
    (ark-play)="playHandler($event)"
    (ark-pause)="pauseHandler($event)">
    <ng-content></ng-content>
  </ark-stepper>`
})
export class ArkStepperComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkStepperElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-stepper` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkStepperElement | null {
    return this.host.nativeElement.querySelector<ArkStepperElement>(":scope > ark-stepper");
  }

  @Input() testid: string | undefined;
  /** Índice do passo atual, a partir de 0. */
  @Input() value: number | undefined;
  @Input() variant: ArkStepperVariant | undefined;
  @Input() orientation: ArkOrientation | undefined;
  /** Só os passos concluídos e o seguinte ao atual respondem. */
  @Input() linear = false;
  /** Botões de anterior e próximo no fim. */
  @Input() controls = false;
  /** Intervalo do avanço automático em ms, com reproduzir e pausar. */
  @Input() autoplayMs: number | undefined;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
  /** Nome do grupo. Padrão: a string do idioma. */
  @Input() label: string | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Output() changed = new EventEmitter<CustomEvent<{ value: number; previous: number }>>();
  @Output() arkPlay = new EventEmitter<CustomEvent>();
  @Output() arkPause = new EventEmitter<CustomEvent>();

  // Só os do próprio indicador: o `change` de um campo dentro da descrição de um passo também sobe até aqui.
  protected changeHandler = (event: Event) => {
    if (event.target === event.currentTarget)
      this.changed.emit(event as CustomEvent<{ value: number; previous: number }>);
  };
  protected playHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkPlay.emit(event as CustomEvent);
  };
  protected pauseHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkPause.emit(event as CustomEvent);
  };
}

@Component({
  selector: "ark-step-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  // O passo é um item direto do indicador (flex na horizontal): o wrapper não vira uma caixa em volta dele.
  host: { style: "display: contents" },
  template: `
  <ark-step
    [attr.testid]="testid"
    [attr.label]="label"
    [attr.status]="status"
    [attr.disabled]="disabled ? '' : null">
    <ng-content></ng-content>
  </ark-step>`
})
export class ArkStepComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkStepElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-step` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkStepElement | null {
    return this.host.nativeElement.querySelector<ArkStepElement>(":scope > ark-step");
  }

  @Input() testid: string | undefined;
  /** Rótulo do passo. */
  @Input() label: string | undefined;
  @Input() status: ArkStepStatus | undefined;
  @Input() disabled = false;
}
