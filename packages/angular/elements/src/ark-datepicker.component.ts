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
  ArkCalendarEvent,
  ArkDatepickerInvalidDetail,
  ArkDatepickerLang,
  ArkIntent,
  ArkRounded,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import { ArkDatepicker as ArkDatepickerElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-datepicker-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-datepicker 
    #picker
    [attr.testid]="testid"
    [attr.lang]="lang"
    [attr.locale-json]="localeJsonStr"
    [attr.theme]="theme"
    [attr.intent]="intent"
    [attr.accent-color]="accentColor"
    [attr.value]="value"
    [attr.min]="min"
    [attr.max]="max"
    [attr.mode]="mode"
    [attr.input]="input ? '' : null"
    [attr.seconds]="seconds ? '' : null"
    [attr.placeholder]="placeholder"
    [attr.name]="name"
    [attr.format]="format"
    [attr.disabled]="disabled ? '' : null"
    [attr.events]="eventsStr"
    [attr.event-display]="eventDisplay"
    [attr.step-minutes]="stepMinutes"
    [attr.hours-format]="hoursFormat"
    [attr.label]="label"
    [attr.helper]="helper"
    [attr.error]="error ? '' : null"
    [attr.error-message]="errorMessage"
    [attr.announce-error]="announceError ? '' : null"
    [attr.required]="required ? '' : null"
    [attr.required-mark]="requiredMark ? '' : null"
    [attr.readonly]="readonly ? '' : null"
    [attr.size]="size"
    [attr.rounded]="rounded"
    [attr.autocomplete]="autocomplete"
    [attr.full-width]="fullWidth ? '' : null"
    [attr.keep-invalid]="keepInvalid ? '' : null"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby">
  </ark-datepicker>`
})
export class ArkDatepickerComponent implements AfterViewInit, OnDestroy {
  constructor() {
    ensureTooarkElementsRegistered(ArkDatepickerElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-datepicker` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkDatepickerElement | null {
    return this.host.nativeElement.querySelector<ArkDatepickerElement>(":scope > ark-datepicker");
  }

  @Input() testid: string | undefined;
  /** Idioma das strings; sem ele, o de setArkLocale(), senão "en". */
  @Input() lang: ArkDatepickerLang | undefined;
  @Input() localeJson: Record<string, unknown> | undefined;
  @Input() theme: ArkTheme = "auto";
  @Input() intent: ArkIntent = "primary";
  @Input() accentColor: string | undefined;
  @Input() value: string | undefined;
  @Input() min: string | undefined;
  @Input() max: string | undefined;
  @Input() mode: "datetime" | "date" | "time" = "datetime";
  @Input() input = false;
  @Input() seconds = false;
  @Input() placeholder: string | undefined;
  @Input() name: string | undefined;
  @Input() format: string | undefined;
  @Input() disabled = false;
  @Input() events: ArkCalendarEvent[] | undefined;
  @Input() eventDisplay: "dots" | "count" | "list" | undefined;
  @Input() stepMinutes: number | undefined;
  @Input() hoursFormat: "24" | "12" | undefined;
  /** Atributos do campo, só com input. */
  @Input() label: string | undefined;
  @Input() helper: string | undefined;
  @Input() error = false;
  @Input() errorMessage: string | undefined;
  /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
  @Input() announceError = false;
  @Input() required = false;
  /** Com `required`, desenha um asterisco no rótulo. */
  @Input() requiredMark = false;
  @Input() readonly = false;
  @Input() size: ArkSize | undefined;
  @Input() rounded: ArkRounded | undefined;
  @Input() autocomplete: string | undefined;
  @Input() fullWidth = false;
  /** Um texto recusado fica no campo, em erro, até ser corrigido. */
  @Input() keepInvalid = false;
  /** Nome acessível do campo sem rótulo visível, repassado ao elemento (no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  /** Ids dos textos da página que dão o nome ao controle, no lugar do rótulo próprio. */
  @Input() ariaLabelledby: string | undefined;
  /** Ids dos textos da página que descrevem o controle, além da dica ou do erro. */
  @Input() ariaDescribedby: string | undefined;

  @Output() arkChange = new EventEmitter<{ value: string | null; date: Date | null }>();
  /** Um texto digitado não virou valor: não é uma data no formato do campo, ou passa de `min` ou `max`. */
  @Output() arkInvalid = new EventEmitter<ArkDatepickerInvalidDetail>();

  @ViewChild("picker", { static: false }) pickerRef!: ElementRef<HTMLElement>;

  private handler = (e: Event) => this.arkChange.emit((e as CustomEvent).detail);
  private invalidHandler = (e: Event) => this.arkInvalid.emit((e as CustomEvent<ArkDatepickerInvalidDetail>).detail);

  get eventsStr(): string | undefined {
    return this.events ? JSON.stringify(this.events) : undefined;
  }

  get localeJsonStr(): string | undefined {
    return this.localeJson ? JSON.stringify(this.localeJson) : undefined;
  }

  ngAfterViewInit(): void {
    this.pickerRef?.nativeElement?.addEventListener("ark-change", this.handler);
    this.pickerRef?.nativeElement?.addEventListener("ark-invalid", this.invalidHandler);
  }

  ngOnDestroy(): void {
    this.pickerRef?.nativeElement?.removeEventListener("ark-change", this.handler);
    this.pickerRef?.nativeElement?.removeEventListener("ark-invalid", this.invalidHandler);
  }
}
