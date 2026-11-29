import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkLang, ArkSize, ArkTheme } from "@tooark/core";
import { ArkTimer as ArkTimerElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-timer-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-timer
    [attr.testid]="testid"
    [attr.duration]="duration"
    [attr.deadline]="deadline"
    [attr.running]="running ? '' : null"
    [attr.warn-at]="warnAt"
    [attr.announce-at]="announceAt"
    [attr.label]="label"
    [attr.size]="size"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (ark-tick)="tickHandler($event)"
    (ark-expire)="expireHandler($event)"></ark-timer>`
})
export class ArkTimerComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkTimerElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-timer` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkTimerElement | null {
    return this.host.nativeElement.querySelector<ArkTimerElement>(":scope > ark-timer");
  }

  @Input() testid: string | undefined;
  /** Duração da contagem regressiva: segundos, `mm:ss` ou `hh:mm:ss`. */
  @Input() duration: number | string | undefined;
  /** Fim da contagem como hora absoluta (ISO). */
  @Input() deadline: string | undefined;
  @Input() running = false;
  @Input() warnAt: number | undefined;
  @Input() announceAt: string | undefined;
  /** Nome do temporizador. Padrão: a string do idioma. */
  @Input() label: string | undefined;
  @Input() size: ArkSize | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Output() arkTick = new EventEmitter<CustomEvent<{ seconds: number }>>();
  @Output() arkExpire = new EventEmitter<CustomEvent>();

  protected tickHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkTick.emit(event as CustomEvent<{ seconds: number }>);
  };
  protected expireHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkExpire.emit(event as CustomEvent);
  };
}
