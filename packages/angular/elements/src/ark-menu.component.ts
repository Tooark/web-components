import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkIntent, ArkMenuAlign, ArkMenuDirection, ArkSize, ArkTheme } from "@tooark/core";
import {
  ArkMenu as ArkMenuElement,
  ArkMenuGroup as ArkMenuGroupElement,
  ArkMenuItem as ArkMenuItemElement
} from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-menu-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-menu
    [attr.testid]="testid"
    [attr.for]="for"
    [attr.open]="open ? '' : null"
    [attr.align]="align"
    [attr.direction]="direction"
    [attr.size]="size"
    [attr.theme]="theme"
    [attr.aria-label]="ariaLabel"
    (ark-select)="selectHandler($event)"
    (ark-open)="openHandler($event)"
    (ark-close)="closeHandler($event)"
    (ark-after-close)="afterCloseHandler($event)">
    <ng-content></ng-content>
  </ark-menu>`
})
export class ArkMenuComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkMenuElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-menu` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkMenuElement | null {
    return this.host.nativeElement.querySelector<ArkMenuElement>(":scope > ark-menu");
  }

  @Input() testid: string | undefined;
  /** id do gatilho: o menu escreve aria-* nele e escuta clique e setas. */
  @Input() for: string | undefined;
  /** Aberto; refletido do estado do popover. */
  @Input() open = false;
  /** Alinhamento em relação ao gatilho. Padrão: "start". */
  @Input() align: ArkMenuAlign = "start";
  /** Lado do gatilho; vira quando não cabe. Padrão: "down". */
  @Input() direction: ArkMenuDirection = "down";
  // Sem padrão: só o que o app der ao menu é gravado nos itens.
  @Input() size: ArkSize | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() ariaLabel: string | undefined;
  /** Um item foi escolhido; o menu fecha em seguida. */
  @Output() arkSelect = new EventEmitter<CustomEvent<{ value: string }>>();
  @Output() arkOpen = new EventEmitter<CustomEvent>();
  @Output() arkClose = new EventEmitter<CustomEvent>();
  /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
  @Output() arkAfterClose = new EventEmitter<CustomEvent>();

  // Ligados no template, e não no ngAfterViewInit: o listener existe desde a criação da view, então o ark-open de um
  // overlay que já nasce aberto (o elemento o emite num microtask) não se perde, nem na hidratação de SSR.
  protected selectHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkSelect.emit(event as CustomEvent<{ value: string }>);
  };
  // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
  // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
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

@Component({
  selector: "ark-menu-item-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-menu-item
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.intent]="intent"
    [attr.disabled]="disabled ? '' : null"
    [attr.checked]="checkedAttr"
    [attr.divider]="divider ? '' : null"
    [attr.static]="static ? '' : null">
    <ng-content></ng-content>
  </ark-menu-item>`
})
export class ArkMenuItemComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkMenuItemElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-menu-item` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkMenuItemElement | null {
    return this.host.nativeElement.querySelector<ArkMenuItemElement>(":scope > ark-menu-item");
  }

  @Input() testid: string | undefined;
  @Input() value: string | undefined;
  /** Cor do texto e do hover; "danger" para ações destrutivas. */
  @Input() intent: ArkIntent | undefined;
  @Input() disabled = false;
  /** Item checkbox: true marcado, false desmarcado; undefined é um item comum. */
  @Input() checked: boolean | undefined;
  /** Linha separadora (role separator). */
  @Input() divider = false;
  /** Conteúdo não interativo (nome e e-mail), sem role de item. */
  @Input() static = false;

  get checkedAttr(): string | null {
    if (this.checked === undefined) return null;
    return this.checked ? "" : "false";
  }
}

@Component({
  selector: "ark-menu-group-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-menu-group [attr.testid]="testid" [attr.label]="label" [attr.aria-label]="ariaLabel">
    <ng-content></ng-content>
  </ark-menu-group>`
})
export class ArkMenuGroupComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkMenuGroupElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-menu-group` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkMenuGroupElement | null {
    return this.host.nativeElement.querySelector<ArkMenuGroupElement>(":scope > ark-menu-group");
  }

  @Input() testid: string | undefined;
  /** Rótulo visível do grupo, que também o nomeia (aria-labelledby). */
  @Input() label: string | undefined;
  /** Nome do grupo sem rótulo visível. */
  @Input() ariaLabel: string | undefined;
}
