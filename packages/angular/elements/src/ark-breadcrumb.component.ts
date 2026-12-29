import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type {
  ArkBreadcrumbNavigateDetail,
  ArkBreadcrumbSeparator,
  ArkIntent,
  ArkLang,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import {
  ArkBreadcrumb as ArkBreadcrumbElement,
  ArkBreadcrumbItem as ArkBreadcrumbItemElement
} from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-breadcrumb-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-breadcrumb
    [attr.testid]="testid"
    [attr.label]="label"
    [attr.aria-label]="ariaLabel"
    [attr.size]="size"
    [attr.separator]="separator"
    [attr.intent]="intent"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (ark-navigate)="navigateHandler($event)">
    <ng-content></ng-content>
  </ark-breadcrumb>`
})
export class ArkBreadcrumbComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkBreadcrumbElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-breadcrumb` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkBreadcrumbElement | null {
    return this.host.nativeElement.querySelector<ArkBreadcrumbElement>(":scope > ark-breadcrumb");
  }

  @Input() testid: string | undefined;
  /** Nome do landmark (vira `aria-label`). Padrão: a string do idioma. */
  @Input() label: string | undefined;
  /** Nome acessível, repassado ao elemento (o aria-label no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  @Input() size: ArkSize | undefined;
  /** Glifo entre os itens: `chevron`, `slash` ou `dot`. Padrão: "chevron". */
  @Input() separator: ArkBreadcrumbSeparator | undefined;
  @Input() intent: ArkIntent | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() lang: ArkLang | undefined;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  @Input() localeJson: string | undefined;
  /** Clique simples num link deste breadcrumb, cancelável: `preventDefault()` e roteie pelo app. */
  @Output() arkNavigate = new EventEmitter<CustomEvent<ArkBreadcrumbNavigateDetail>>();

  // Só os itens deste breadcrumb: o ark-navigate borbulha e vem também de ark-button e ark-nav-item.
  protected navigateHandler = (event: Event) => {
    const item = event.target as Element;
    if (item.localName === "ark-breadcrumb-item" && item.closest("ark-breadcrumb") === event.currentTarget) {
      this.arkNavigate.emit(event as CustomEvent<ArkBreadcrumbNavigateDetail>);
    }
  };
}

// Entre o breadcrumb e o item, sem caixa própria (components.css): a linha do breadcrumb vê o ark-breadcrumb-item como
// se o wrapper não existisse. O breadcrumb acha os itens por descendência.
@Component({
  selector: "ark-breadcrumb-item-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-breadcrumb-item
    [attr.testid]="testid"
    [attr.href]="href"
    [attr.target]="target"
    [attr.current]="current ? '' : null"
    [attr.size]="size"
    [attr.intent]="intent">
    <ng-content></ng-content>
  </ark-breadcrumb-item>`
})
export class ArkBreadcrumbItemComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkBreadcrumbItemElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-breadcrumb-item` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkBreadcrumbItemElement | null {
    return this.host.nativeElement.querySelector<ArkBreadcrumbItemElement>(":scope > ark-breadcrumb-item");
  }

  @Input() testid: string | undefined;
  /** Destino do link; sem ele o item é só texto. */
  @Input() href: string | undefined;
  @Input() target: string | undefined;
  /** Página atual (sem link, `aria-current="page"`). Padrão: a última do breadcrumb. */
  @Input() current = false;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
}
