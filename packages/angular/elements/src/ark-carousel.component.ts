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
import type { ArkCarouselSnap, ArkIntent, ArkTheme } from "@tooark/core";
import { ArkCarousel as ArkCarouselElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-carousel-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-carousel
    #carousel
    [attr.testid]="testid"
    [attr.theme]="theme"
    [attr.intent]="intent"
    [attr.accent-color]="accentColor"
    [attr.slides-per-view]="slidesPerView"
    [attr.min-slide-width]="minSlideWidth"
    [attr.gap]="gap"
    [attr.start-index]="startIndex"
    [attr.autoplay-delay]="autoplayDelay"
    [attr.snap]="snap"
    [attr.loop]="loop ? '' : null"
    [attr.autoplay]="autoplay ? '' : null"
    [attr.drag-free]="dragFree ? '' : null"
    [attr.show-dots]="showDots ? null : 'false'"
    [attr.show-arrows]="showArrows ? null : 'false'">
    <ng-content></ng-content>
  </ark-carousel>`
})
export class ArkCarouselComponent implements AfterViewInit, OnDestroy {
  constructor() {
    ensureTooarkElementsRegistered(ArkCarouselElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-carousel` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkCarouselElement | null {
    return this.host.nativeElement.querySelector<ArkCarouselElement>(":scope > ark-carousel");
  }

  @Input() testid: string | undefined;
  @Input() theme: ArkTheme = "auto";
  @Input() intent: ArkIntent = "primary";
  @Input() accentColor: string | undefined;
  @Input() slidesPerView = 1;
  /** Largura mínima de um slide, em px: quando `slidesPerView` não cabem, aparecem menos por vez. */
  @Input() minSlideWidth: number | undefined;
  @Input() gap = 12;
  @Input() startIndex = 0;
  @Input() loop = false;
  @Input() autoplay = false;
  @Input() autoplayDelay = 4200;
  @Input() showDots = true;
  @Input() showArrows = true;
  @Input() dragFree = false;
  @Input() snap: ArkCarouselSnap = "mandatory";

  @Output() arkSlideChange = new EventEmitter<{ index: number }>();

  @ViewChild("carousel", { static: false }) carouselRef!: ElementRef<HTMLElement>;

  // Só o ark-slide-change deste carrossel: o evento borbulha, e o de outro dentro de um slide chegava aqui.
  private handler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkSlideChange.emit((event as CustomEvent).detail);
  };

  ngAfterViewInit(): void {
    this.carouselRef?.nativeElement?.addEventListener("ark-slide-change", this.handler);
  }

  ngOnDestroy(): void {
    this.carouselRef?.nativeElement?.removeEventListener("ark-slide-change", this.handler);
  }
}
