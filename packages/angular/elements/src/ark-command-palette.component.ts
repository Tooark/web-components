import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkLang, ArkTheme } from "@tooark/core";
import {
  ArkCommandItem as ArkCommandItemElement,
  ArkCommandPalette as ArkCommandPaletteElement
} from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

// `open` por último: a paleta abre ao recebê-lo, e o `no-scroll-lock` e o nome já precisam estar no elemento.
@Component({
  selector: "ark-command-palette-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-command-palette
    [attr.testid]="testid"
    [attr.placeholder]="placeholder"
    [attr.hotkey]="hotkey"
    [attr.no-scroll-lock]="noScrollLock ? '' : null"
    [attr.inert-outside]="inertOutside ? '' : null"
    [attr.filter]="filter ? '' : null"
    [attr.query-delay]="queryDelay"
    [attr.label]="label"
    [attr.hint]="hint"
    [attr.busy]="busy ? '' : null"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    [attr.aria-label]="ariaLabel"
    [attr.open]="open ? '' : null"
    (ark-select)="selectHandler($event)"
    (ark-query)="queryHandler($event)"
    (ark-open)="openHandler($event)"
    (ark-close)="closeHandler($event)"
    (ark-after-close)="afterCloseHandler($event)">
    <ng-content></ng-content>
  </ark-command-palette>`
})
export class ArkCommandPaletteComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkCommandPaletteElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-command-palette` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkCommandPaletteElement | null {
    return this.host.nativeElement.querySelector<ArkCommandPaletteElement>(":scope > ark-command-palette");
  }

  @Input() testid: string | undefined;
  /** Aberta; a saída anima antes de sair do top layer. */
  @Input() open = false;
  /** Placeholder e nome do campo de busca. Padrão: a string `search` do idioma. */
  @Input() placeholder: string | undefined;
  /** Atalho global: "/", "mod+k" (Ctrl ou Cmd), "ctrl+shift+p"... */
  @Input() hotkey: string | undefined;
  /** A página continua rolando com a paleta aberta. */
  @Input() noScrollLock = false;
  /** Com a paleta aberta, o resto da página fica `inert`, também para o leitor de tela. Padrão: false. */
  @Input() inertOutside = false;
  /** Filtra localmente pelo label dos itens. */
  @Input() filter = false;
  /** Debounce de ark-query em ms. Padrão: 150. */
  @Input() queryDelay: number | undefined;
  /** Nome acessível do diálogo: vira o `aria-label` e vence o que o app pôs nele. */
  @Input() label: string | undefined;
  /** Mensagem sem opções enquanto o campo está vazio (no lugar de `noResults`). */
  @Input() hint: string | undefined;
  /** Busca assíncrona em andamento: sem opções a mensagem vira `searching`, e o listbox fica aria-busy. */
  @Input() busy = false;
  @Input() theme: ArkTheme = "auto";
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Input() ariaLabel: string | undefined;
  @Output() arkSelect = new EventEmitter<CustomEvent<{ value: string }>>();
  @Output() arkQuery = new EventEmitter<CustomEvent<{ query: string }>>();
  @Output() arkOpen = new EventEmitter<CustomEvent>();
  @Output() arkClose = new EventEmitter<CustomEvent>();
  /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
  @Output() arkAfterClose = new EventEmitter<CustomEvent>();

  // Ligados no template, e não no ngAfterViewInit: o listener existe desde a criação da view, então o ark-open de um
  // overlay que já nasce aberto (o elemento o emite num microtask) não se perde, nem na hidratação de SSR.
  protected selectHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkSelect.emit(event as CustomEvent<{ value: string }>);
  };
  // ark-query borbulha e sai do ark-combobox e do ark-command-palette: só o deste elemento chega ao app.
  protected queryHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkQuery.emit(event as CustomEvent<{ query: string }>);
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

// Sem caixa própria (components.css): o item entra no layout da paleta, que o ordena por grupo com `order`.
@Component({
  selector: "ark-command-item-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-command-item
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.group]="group"
    [attr.label]="label"
    [attr.disabled]="disabled ? '' : null">
    <ng-content></ng-content>
  </ark-command-item>`
})
export class ArkCommandItemComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkCommandItemElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-command-item` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkCommandItemElement | null {
    return this.host.nativeElement.querySelector<ArkCommandItemElement>(":scope > ark-command-item");
  }

  @Input() testid: string | undefined;
  @Input() value = "";
  /** Seção em que a paleta lista o item. */
  @Input() group: string | undefined;
  /** Texto do filtro e nome da opção. Padrão: o texto projetado sem slot. */
  @Input() label: string | undefined;
  @Input() disabled = false;
}
