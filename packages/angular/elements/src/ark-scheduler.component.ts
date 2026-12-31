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
import type { ArkDatepickerLang, ArkIntent, ArkSchedulerEvent, ArkSchedulerView, ArkTheme } from "@tooark/core";
import { ArkScheduler as ArkSchedulerElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-scheduler-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-scheduler
    #scheduler
    [attr.testid]="testid"
    [attr.view]="view"
    [attr.breakpoint]="breakpoint"
    [attr.date]="date"
    [attr.events]="eventsStr"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    [attr.theme]="theme"
    [attr.intent]="intent"
    [attr.views]="views"
    [attr.hour-start]="hourStart"
    [attr.hour-end]="hourEnd"
    [attr.slot-minutes]="slotMinutes"
    [attr.hours-format]="hoursFormat">
  </ark-scheduler>`
})
export class ArkSchedulerComponent implements AfterViewInit, OnDestroy {
  constructor() {
    ensureTooarkElementsRegistered(ArkSchedulerElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-scheduler` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkSchedulerElement | null {
    return this.host.nativeElement.querySelector<ArkSchedulerElement>(":scope > ark-scheduler");
  }

  @Input() testid: string | undefined;
  @Input() view: ArkSchedulerView | "auto" = "week";
  /** Largura do componente, em px, abaixo da qual `view="auto"` mostra a agenda. Padrão: 640. */
  @Input() breakpoint: number | undefined;
  @Input() date: string | undefined;
  @Input() events: ArkSchedulerEvent[] | undefined;
  /** Idioma das strings; sem ele, o de setArkLocale(), senão "en". */
  @Input() lang: ArkDatepickerLang | undefined;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  @Input() localeJson: string | undefined;
  @Input() theme: ArkTheme = "auto";
  @Input() intent: ArkIntent = "primary";
  @Input() views: string | undefined;
  @Input() hourStart: number | undefined;
  @Input() hourEnd: number | undefined;
  @Input() slotMinutes: number | undefined;
  @Input() hoursFormat: "24" | "12" | undefined;

  @Output() arkEventClick = new EventEmitter<{ event: ArkSchedulerEvent; id: string | null }>();
  @Output() arkSlotClick = new EventEmitter<{ start: string; end: string; allDay: boolean }>();
  @Output() arkViewChange = new EventEmitter<{ view: string }>();
  @Output() arkRangeChange = new EventEmitter<{ start: string; end: string; view: string }>();

  @ViewChild("scheduler", { static: false }) schedulerRef!: ElementRef<HTMLElement>;

  private eventClickHandler = (e: Event) => this.arkEventClick.emit((e as CustomEvent).detail);
  private slotClickHandler = (e: Event) => this.arkSlotClick.emit((e as CustomEvent).detail);
  private viewChangeHandler = (e: Event) => this.arkViewChange.emit((e as CustomEvent).detail);
  private rangeChangeHandler = (e: Event) => this.arkRangeChange.emit((e as CustomEvent).detail);

  get eventsStr(): string | undefined {
    return this.events ? JSON.stringify(this.events) : undefined;
  }

  ngAfterViewInit(): void {
    const el = this.schedulerRef?.nativeElement;
    if (!el) return;
    el.addEventListener("ark-event-click", this.eventClickHandler);
    el.addEventListener("ark-slot-click", this.slotClickHandler);
    el.addEventListener("ark-view-change", this.viewChangeHandler);
    el.addEventListener("ark-range-change", this.rangeChangeHandler);
  }

  ngOnDestroy(): void {
    const el = this.schedulerRef?.nativeElement;
    if (!el) return;
    el.removeEventListener("ark-event-click", this.eventClickHandler);
    el.removeEventListener("ark-slot-click", this.slotClickHandler);
    el.removeEventListener("ark-view-change", this.viewChangeHandler);
    el.removeEventListener("ark-range-change", this.rangeChangeHandler);
  }
}
