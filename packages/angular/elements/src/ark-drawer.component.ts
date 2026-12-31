import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type {
  ArkDrawerCloseReason,
  ArkDrawerMode,
  ArkDrawerSide,
  ArkHeadingLevel,
  ArkLang,
  ArkTheme
} from "@tooark/core";
import { ArkDrawer as ArkDrawerElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

// `open` por último: a gaveta abre ao recebê-lo, e o `mode` (modal ou no fluxo), o `side` e o `no-scroll-lock` já
// precisam estar no elemento.
@Component({
  selector: "ark-drawer-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-drawer
    [attr.testid]="testid"
    [attr.side]="side"
    [attr.mode]="mode"
    [attr.size]="size"
    [attr.label]="label"
    [attr.no-close-button]="noCloseButton ? '' : null"
    [attr.persistent]="persistent ? '' : null"
    [attr.no-scroll-lock]="noScrollLock ? '' : null"
    [attr.inert-outside]="inertOutside ? '' : null"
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
  </ark-drawer>`
})
export class ArkDrawerComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkDrawerElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-drawer` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkDrawerElement | null {
    return this.host.nativeElement.querySelector<ArkDrawerElement>(":scope > ark-drawer");
  }

  @Input() testid: string | undefined;
  /** Aberta; a saída anima antes de esconder. */
  @Input() open = false;
  /** Borda onde a gaveta encosta. Padrão: "right". */
  @Input() side: ArkDrawerSide = "right";
  /** overlay (popover modal com scrim) ou inline (no fluxo, só anima). Padrão: "overlay". */
  @Input() mode: ArkDrawerMode = "overlay";
  /** Preset sm/md/lg ou comprimento CSS no eixo da gaveta (número vira px). Padrão: "md". */
  @Input() size: string | number | undefined;
  /** Título (h2) e nome acessível. Sem ele, passe ariaLabel. */
  @Input() label: string | undefined;
  /** Esconde o botão de fechar do cabeçalho. */
  @Input() noCloseButton = false;
  /** Esc e clique no scrim não fecham (só no overlay). */
  @Input() persistent = false;
  /** A página continua rolando com a gaveta aberta em overlay. */
  @Input() noScrollLock = false;
  /** Com a gaveta aberta em overlay, o resto da página fica `inert`, também para o leitor de tela. Padrão: false. */
  @Input() inertOutside = false;
  @Input() theme: ArkTheme = "auto";
  /** Nível do título próprio (h1 a h6). Padrão: 2. */
  @Input() headingLevel: ArkHeadingLevel | undefined;
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Input() ariaLabel: string | undefined;
  @Output() arkOpen = new EventEmitter<CustomEvent>();
  /** O fechamento começou; detail.reason diz por quê (escape, backdrop, close-button, api). */
  @Output() arkClose = new EventEmitter<CustomEvent<{ reason: ArkDrawerCloseReason }>>();
  /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
  @Output() arkAfterClose = new EventEmitter<CustomEvent<{ reason: ArkDrawerCloseReason }>>();

  // Ligados no template, e não no ngAfterViewInit: o listener existe desde a criação da view, então o ark-open de um
  // overlay que já nasce aberto (o elemento o emite num microtask) não se perde, nem na hidratação de SSR.
  // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
  // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
  protected openHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkOpen.emit(event as CustomEvent);
  };
  protected closeHandler = (event: Event) => {
    if (event.target === event.currentTarget)
      this.arkClose.emit(event as CustomEvent<{ reason: ArkDrawerCloseReason }>);
  };
  protected afterCloseHandler = (event: Event) => {
    if (event.target === event.currentTarget)
      this.arkAfterClose.emit(event as CustomEvent<{ reason: ArkDrawerCloseReason }>);
  };
}
