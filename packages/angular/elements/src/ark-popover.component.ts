import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkPopoverSide, ArkPopoverTrigger, ArkTheme } from "@tooark/core";
import { ArkPopover as ArkPopoverElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-popover-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-popover
    [attr.testid]="testid"
    [attr.for]="for"
    [attr.open]="open ? '' : null"
    [attr.side]="side"
    [attr.trigger]="trigger"
    [attr.label]="label"
    [attr.theme]="theme"
    [attr.aria-label]="ariaLabel"
    (ark-open)="openHandler($event)"
    (ark-close)="closeHandler($event)"
    (ark-after-close)="afterCloseHandler($event)">
    <ng-content></ng-content>
  </ark-popover>`
})
export class ArkPopoverComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkPopoverElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-popover` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkPopoverElement | null {
    return this.host.nativeElement.querySelector<ArkPopoverElement>(":scope > ark-popover");
  }

  @Input() testid: string | undefined;
  /** id do gatilho: o painel escreve aria-* nele e escuta o clique. */
  @Input() for: string | undefined;
  @Input() open = false;
  /** Lado preferido; troca para o oposto quando não cabe. Padrão: "bottom". */
  @Input() side: ArkPopoverSide | undefined;
  /** `hover` abre também com o ponteiro sobre o gatilho. Padrão: "click". */
  @Input() trigger: ArkPopoverTrigger | undefined;
  /** Nome do painel: vira o `aria-label` e vence o que o app pôs nele. Padrão: o texto do gatilho. */
  @Input() label: string | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() ariaLabel: string | undefined;
  @Output() arkOpen = new EventEmitter<CustomEvent>();
  @Output() arkClose = new EventEmitter<CustomEvent>();
  /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
  @Output() arkAfterClose = new EventEmitter<CustomEvent>();

  // ark-open e ark-close borbulham: só os deste elemento chegam ao app (um ark-menu dentro do painel tem os seus).
  protected openHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkOpen.emit(event as CustomEvent);
  };
  protected closeHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkClose.emit(event as CustomEvent);
  };
  protected afterCloseHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkAfterClose.emit(event as CustomEvent);
  };
}
