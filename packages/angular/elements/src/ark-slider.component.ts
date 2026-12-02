import {
  type AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  Input,
  inject,
  type OnChanges,
  type SimpleChanges
} from "@angular/core";
import type { ArkIntent, ArkLang, ArkSize, ArkSliderMark, ArkTheme } from "@tooark/core";
import { ArkSlider as ArkSliderElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

// `(input)` e `(change)` no wrapper recebem o CustomEvent do elemento (`{ value }` ou `{ values }`), que borbulha até o
// host do wrapper; não há Output próprio, como no ark-input-wrapper.
@Component({
  selector: "ark-slider-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-slider
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.min]="min"
    [attr.max]="max"
    [attr.step]="step"
    [attr.range]="range ? '' : null"
    [attr.label]="label"
    [attr.name]="name"
    [defaultValue]="defaultValue"
    [attr.show-value]="showValue ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.marks]="marks ? marksJson : null"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    [attr.aria-label]="ariaLabel"></ark-slider>`
})
export class ArkSliderComponent implements OnChanges, AfterViewInit {
  constructor() {
    ensureTooarkElementsRegistered(ArkSliderElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-slider` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkSliderElement | null {
    return this.host.nativeElement.querySelector<ArkSliderElement>(":scope > ark-slider");
  }

  @Input() testid: string | undefined;
  /** O número da alça, ou "baixo,alto" com `range`. */
  @Input() value: number | string | undefined;
  @Input() min: number | undefined;
  @Input() max: number | undefined;
  @Input() step: number | undefined;
  /** Duas alças, um intervalo. */
  @Input() range = false;
  /** Rótulo visível, que nomeia a alça. */
  @Input() label: string | undefined;
  @Input() name: string | undefined;
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
  @Input() defaultValue: string | undefined;
  @Input() showValue = false;
  @Input() disabled = false;
  /** Marcas embaixo da faixa. */
  @Input() marks: Array<number | ArkSliderMark> | undefined;
  /** Escreve o valor mostrado e lido. */
  @Input() format: ((value: number) => string) | undefined;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Input() ariaLabel: string | undefined;

  protected get marksJson(): string {
    return JSON.stringify(this.marks ?? []);
  }

  // Função vai pela propriedade do elemento, e só quando a referência muda.
  ngOnChanges(changes: SimpleChanges): void {
    if (changes.format) this.syncFormat();
  }

  ngAfterViewInit(): void {
    this.syncFormat();
  }

  private syncFormat(): void {
    const el = this.element;
    if (el && el.format !== (this.format ?? null)) el.format = this.format ?? null;
  }
}
