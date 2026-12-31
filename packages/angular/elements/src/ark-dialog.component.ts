import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkDialogCloseReason, ArkDialogSize, ArkHeadingLevel, ArkLang, ArkTheme } from "@tooark/core";
import { ArkDialog as ArkDialogElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

// `open` por último: o diálogo abre ao recebê-lo, e o `no-scroll-lock` e o nome já precisam estar no elemento.
@Component({
  selector: "ark-dialog-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-dialog
    [attr.testid]="testid"
    [attr.label]="label"
    [attr.no-close-button]="noCloseButton ? '' : null"
    [attr.persistent]="persistent ? '' : null"
    [attr.no-scroll-lock]="noScrollLock ? '' : null"
    [attr.inert-outside]="inertOutside ? '' : null"
    [attr.size]="size"
    [attr.width]="width"
    [attr.height]="height"
    [attr.theme]="theme"
    [attr.heading-level]="headingLevel"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    [attr.aria-label]="ariaLabel"
    [attr.open]="open ? '' : null"
    (ark-open)="openHandler($event)"
    (ark-close)="closeHandler($event)"
    (ark-after-close)="afterCloseHandler($event)">
    <ng-content></ng-content>
  </ark-dialog>`
})
export class ArkDialogComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkDialogElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-dialog` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkDialogElement | null {
    return this.host.nativeElement.querySelector<ArkDialogElement>(":scope > ark-dialog");
  }

  @Input() testid: string | undefined;
  /** Aberto; a saída anima antes de sair do top layer. */
  @Input() open = false;
  /** Título (h2) e nome acessível. Sem ele, passe ariaLabel. */
  @Input() label: string | undefined;
  /** Esconde o botão de fechar do cabeçalho. */
  @Input() noCloseButton = false;
  /** Esc e clique no scrim não fecham. */
  @Input() persistent = false;
  /** A página continua rolando com o diálogo aberto. */
  @Input() noScrollLock = false;
  /** Com o diálogo aberto, o resto da página fica `inert`, também para o leitor de tela. Padrão: false. */
  @Input() inertOutside = false;
  /** Largura máxima do painel; "full" ocupa a viewport inteira. Padrão: "md". */
  @Input() size: ArkDialogSize = "md";
  /** Largura própria (comprimento CSS; número vira px), acima do preset e limitada à viewport. */
  @Input() width: string | number | undefined;
  /** Altura própria (comprimento CSS; número vira px), limitada à viewport. Padrão: a do conteúdo. */
  @Input() height: string | number | undefined;
  @Input() theme: ArkTheme = "auto";
  /** Nível do título próprio (h1 a h6). Padrão: 2. */
  @Input() headingLevel: ArkHeadingLevel | undefined;
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Input() ariaLabel: string | undefined;
  @Output() arkOpen = new EventEmitter<CustomEvent>();
  /** O fechamento começou; detail.reason diz por que (escape, backdrop, close-button, api). */
  @Output() arkClose = new EventEmitter<CustomEvent<{ reason: ArkDialogCloseReason }>>();
  /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
  @Output() arkAfterClose = new EventEmitter<CustomEvent<{ reason: ArkDialogCloseReason }>>();

  // Ligados no template, e não no ngAfterViewInit: o listener existe desde a criação da view, então o ark-open de um
  // overlay que já nasce aberto (o elemento o emite num microtask) não se perde, nem na hidratação de SSR.
  // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
  // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
  protected openHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkOpen.emit(event as CustomEvent);
  };
  protected closeHandler = (event: Event) => {
    if (event.target === event.currentTarget)
      this.arkClose.emit(event as CustomEvent<{ reason: ArkDialogCloseReason }>);
  };
  protected afterCloseHandler = (event: Event) => {
    if (event.target === event.currentTarget)
      this.arkAfterClose.emit(event as CustomEvent<{ reason: ArkDialogCloseReason }>);
  };
}
