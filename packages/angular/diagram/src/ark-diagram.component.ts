import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import {
  type ArkDiagramEdgeRouting,
  type ArkDiagram as ArkDiagramElement,
  type ArkDiagramHighlight,
  type ArkDiagramHoverDetail,
  type ArkDiagramSelectDetail,
  type ArkDiagramSpec,
  registerTooarkDiagram
} from "@tooark/diagram";

// Entry point @tooark/angular/diagram: fora da entrada principal para que o @tooark/diagram só entre no app que
// importa este caminho.
@Component({
  selector: "ark-diagram-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-diagram
    [attr.testid]="testid"
    [attr.theme]="theme"
    [attr.selected]="selected"
    [attr.selected-edge]="selectedEdge"
    [attr.interactive]="interactive ? '' : null"
    [attr.clearable]="clearable ? '' : null"
    [attr.label-lines]="labelLines"
    [attr.min-scale]="minScale"
    [attr.follow-highlight]="followHighlight ? '' : null"
    [attr.selectable-edges]="selectableEdges ? '' : null"
    [attr.edge-routing]="edgeRouting"
    [attr.no-flow]="noFlow ? '' : null"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [spec]="spec"
    [highlight]="highlight"
    (ark-select)="selectHandler($event)"
    (ark-hover)="hoverHandler($event)"></ark-diagram>`
})
export class ArkDiagramComponent {
  constructor() {
    registerTooarkDiagram();
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-diagram` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkDiagramElement | null {
    return this.host.nativeElement.querySelector<ArkDiagramElement>(":scope > ark-diagram");
  }

  @Input() testid: string | undefined;
  /** O desenho, pela propriedade (só com referência nova; cada uma redesenha). */
  @Input() spec: ArkDiagramSpec | null = null;
  /** Ids acesos e com falha, pela propriedade (só com referência nova). */
  @Input() highlight: ArkDiagramHighlight | null = null;
  /** Id do nó selecionado. Sem o input, o elemento guarda a seleção do usuário sozinho. */
  @Input() selected: string | null | undefined;
  /** Id da aresta selecionada (a seleção é uma só: vence o `selected`). */
  @Input() selectedEdge: string | null | undefined;
  /** Nós focáveis e selecionáveis por mouse e teclado. Padrão: false. */
  @Input() interactive = false;
  /** Com `interactive`, o item selecionado limpa a seleção quando escolhido de novo, e a área vazia também. Padrão: false. */
  @Input() clearable = false;
  /** Em quantas linhas o rótulo de um nó pode quebrar antes de ser cortado. Padrão: 1. */
  @Input() labelLines: number | undefined;
  /** Menor escala do desenho (0.8 = 80%): abaixo dela o elemento rola na horizontal. Sem ela, o desenho encolhe até caber. */
  @Input() minScale: number | undefined;
  /** Um `highlight` novo rola o elemento até os nós acesos (com `minScale`). Padrão: false. */
  @Input() followHighlight = false;
  /** Arestas clicáveis também (com `interactive`), salvo as que dizem `selectable` no `spec`. Padrão: false. */
  @Input() selectableEdges = false;
  /** Traçado das arestas que não dizem o próprio `routing`: straight ou orthogonal. Padrão: "straight". */
  @Input() edgeRouting: ArkDiagramEdgeRouting | undefined;
  /** Sem o ponto animado nas arestas acesas. Padrão: false. */
  @Input() noFlow = false;
  /** auto (segue o color-scheme da página), light ou dark. Padrão: "auto". */
  @Input() theme: "auto" | "light" | "dark" | undefined;
  /** Idioma do nome padrão e da descrição gerada. */
  @Input() lang: string | undefined;
  /** Textos por cima do idioma, em JSON. */
  @Input() localeJson: string | undefined;
  /** Nome do diagrama. */
  @Input() ariaLabel: string | undefined;
  /** Id do texto da página que dá nome ao diagrama, no lugar de `ariaLabel`. */
  @Input() ariaLabelledby: string | undefined;
  /** Id do texto que descreve o diagrama, no lugar da descrição gerada. */
  @Input() ariaDescribedby: string | undefined;
  /** O usuário selecionou um nó ou uma aresta (`detail.kind`), ou limpou com Esc (`detail.id` nulo). Só com `interactive`. */
  @Output() arkSelect = new EventEmitter<CustomEvent<ArkDiagramSelectDetail>>();
  /** O nó sob o ponteiro (nos dois modos) ou com o foco (com `interactive`) mudou. */
  @Output() arkHover = new EventEmitter<CustomEvent<ArkDiagramHoverDetail>>();

  // Só os eventos do próprio elemento: `ark-select` também vem do ark-menu e da paleta de comandos.
  protected selectHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkSelect.emit(event as CustomEvent<ArkDiagramSelectDetail>);
  };

  protected hoverHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkHover.emit(event as CustomEvent<ArkDiagramHoverDetail>);
  };
}
