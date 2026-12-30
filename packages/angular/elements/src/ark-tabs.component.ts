import {
  type AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  EventEmitter,
  Input,
  inject,
  type OnDestroy,
  Output,
  ViewChild
} from "@angular/core";
import type {
  ArkIntent,
  ArkLang,
  ArkOverflow,
  ArkRounded,
  ArkSize,
  ArkTabsActivation,
  ArkTabsFill,
  ArkTabsVariant,
  ArkTheme
} from "@tooark/core";
import {
  ArkTab as ArkTabElement,
  ArkTabPanel as ArkTabPanelElement,
  ArkTabs as ArkTabsElement
} from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-tabs-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-tabs
    #tabs
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.variant]="variant"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.rounded]="rounded"
    [attr.fill]="fill"
    [attr.activation]="activation"
    [attr.overflow]="overflow"
    [attr.separate-actions]="separateActions ? '' : null"
    [attr.theme]="theme"
    [attr.label]="label"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (change)="onChange($event)">
    <ng-content></ng-content>
  </ark-tabs>`
})
export class ArkTabsComponent implements AfterViewInit, OnDestroy {
  constructor() {
    ensureTooarkElementsRegistered(ArkTabsElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-tabs` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkTabsElement | null {
    return this.host.nativeElement.querySelector<ArkTabsElement>(":scope > ark-tabs");
  }

  @Input() testid: string | undefined;
  /** Value da aba ativa; sem ele a primeira habilitada assume. */
  @Input() value: string | undefined;
  // Sem padrão em variant, size, intent e theme: só o que o app der ao conjunto é gravado nas abas.
  @Input() variant: ArkTabsVariant | undefined;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
  /** Cantos das abas; em editor só o topo. Padrão: "full" em chips, "none" nas outras. */
  @Input() rounded: ArkRounded | undefined;
  /** Pintura da aba ativa. Padrão: "soft" em chips, "none" nas outras. */
  @Input() fill: ArkTabsFill | undefined;
  /** Se a seta já troca a aba ("auto") ou só move o foco ("manual"). Padrão: "auto". */
  @Input() activation: ArkTabsActivation | undefined;
  /** O que a faixa mostra quando as abas não cabem: nada, um degradê, ou ele e setas. Padrão: "scroll". */
  @Input() overflow: ArkOverflow | undefined;
  /** Tira o `slot="actions"` da lista de abas. */
  @Input() separateActions = false;
  @Input() theme: ArkTheme | undefined;
  /** Nome da faixa: vira o `aria-label` e vence o que o app pôs nele. */
  @Input() label: string | undefined;
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Output() changed = new EventEmitter<CustomEvent<{ value: string }>>();
  /** Uma aba fechável pediu para fechar; remover a aba é do app. */
  @Output() arkClose = new EventEmitter<CustomEvent<{ value: string }>>();

  @ViewChild("tabs", { static: false }) tabsRef!: ElementRef<HTMLElement>;

  // Só o ark-close de uma aba deste host: o evento borbulha e tem o mesmo nome no dialog, no drawer e no menu.
  private closeHandler = (event: Event) => {
    const tab = event.target instanceof Element && event.target.localName === "ark-tab" ? event.target : null;
    if (tab?.closest("ark-tabs") === event.currentTarget) this.arkClose.emit(event as CustomEvent<{ value: string }>);
  };

  ngAfterViewInit(): void {
    this.tabsRef?.nativeElement?.addEventListener("ark-close", this.closeHandler);
  }

  ngOnDestroy(): void {
    this.tabsRef?.nativeElement?.removeEventListener("ark-close", this.closeHandler);
  }

  onChange(event: Event): void {
    // `change` borbulha: o de um campo em slot="actions" não é das abas.
    if (event.target === event.currentTarget) this.changed.emit(event as CustomEvent<{ value: string }>);
  }
}

@Component({
  selector: "ark-tab-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-tab
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.disabled]="disabled ? '' : null"
    [attr.controls]="controls"
    [attr.closable]="closable ? '' : null"
    [attr.dirty]="dirty ? '' : null">
    <ng-content></ng-content>
  </ark-tab>`
})
export class ArkTabComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkTabElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-tab` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkTabElement | null {
    return this.host.nativeElement.querySelector<ArkTabElement>(":scope > ark-tab");
  }

  @Input() testid: string | undefined;
  @Input() value = "";
  @Input() disabled = false;
  /** id do painel que a aba controla (aria-controls). */
  @Input() controls: string | undefined;
  /** Botão de fechar, clique do meio e Delete (só na variante editor). */
  @Input() closable = false;
  /** Ponto de alterações não salvas. */
  @Input() dirty = false;
}

// O painel é um bloco do layout do app: o wrapper não vira uma caixa inline em volta dele (components.css).
@Component({
  selector: "ark-tab-panel-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-tab-panel
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.for]="for">
    <ng-content></ng-content>
  </ark-tab-panel>`
})
export class ArkTabPanelComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkTabPanelElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-tab-panel` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkTabPanelElement | null {
    return this.host.nativeElement.querySelector<ArkTabPanelElement>(":scope > ark-tab-panel");
  }

  @Input() testid: string | undefined;
  /** Valor da aba deste painel. */
  @Input() value = "";
  /** id do ark-tabs, quando o painel não fica depois da faixa no mesmo contêiner. */
  @Input() for: string | undefined;
}
