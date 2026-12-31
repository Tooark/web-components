// O compilador JIT precisa estar carregado antes de qualquer classe decorada do Angular.
import "@angular/compiler";
import {
  Component,
  type ComponentRef,
  CUSTOM_ELEMENTS_SCHEMA,
  createComponent,
  ErrorHandler,
  provideZonelessChangeDetection,
  type Type
} from "@angular/core";
import { createApplication } from "@angular/platform-browser";
import {
  ArkAccordionComponent,
  ArkAccordionItemComponent,
  ArkAlertComponent,
  ArkBadgeComponent,
  ArkBreadcrumbComponent,
  ArkBreadcrumbItemComponent,
  ArkButtonComponent,
  ArkButtonGroupComponent,
  ArkCalendarComponent,
  ArkCardComponent,
  ArkCarouselComponent,
  ArkCheckboxComponent,
  ArkCodeBlockComponent,
  ArkColorSwatchesComponent,
  ArkComboboxComponent,
  ArkCommandItemComponent,
  ArkCommandPaletteComponent,
  ArkDataViewCardDirective,
  ArkDataViewCellDirective,
  ArkDataViewComponent,
  ArkDatepickerComponent,
  ArkDialogComponent,
  ArkDrawerComponent,
  ArkEmptyComponent,
  ArkFileInputComponent,
  ArkInputComponent,
  ArkMenuComponent,
  ArkMenuGroupComponent,
  ArkMenuItemComponent,
  ArkNavComponent,
  ArkNavGroupComponent,
  ArkNavItemComponent,
  ArkOtpInputComponent,
  ArkPaginationComponent,
  ArkPopoverComponent,
  ArkProgressComponent,
  ArkRadioComponent,
  ArkRadioGroupComponent,
  ArkSelectComponent,
  ArkShapePickerComponent,
  ArkSliderComponent,
  ArkSplitPaneComponent,
  ArkStepComponent,
  ArkStepperComponent,
  ArkSwitchComponent,
  ArkTabComponent,
  ArkTabPanelComponent,
  ArkTabsComponent,
  ArkTextareaComponent,
  ArkTimeComponent,
  ArkTimelineComponent,
  ArkTimelineItemComponent,
  ArkTimerComponent,
  ArkToggleComponent,
  ArkToggleGroupComponent,
  ArkTooltipComponent,
  ArkTreeComponent,
  ArkTreeItemComponent,
  setArkLocale as angularSetArkLocale
} from "@tooark/angular";
import { ArkChartComponent } from "@tooark/angular/chart";
import { ArkChartComponent as ArkChartCoreComponent } from "@tooark/angular/chart-core";
import { ArkCodeEditorComponent } from "@tooark/angular/code";
import { ArkDiagramComponent } from "@tooark/angular/diagram";
import { ArkWysiwygEditorComponent } from "@tooark/angular/wysiwyg";
import type {
  ArkDataViewColumn,
  ArkDataViewLayout,
  ArkDataViewQueryChangeDetail,
  ArkDataViewSelectionChangeDetail,
  ArkPageChangeDetail,
  ArkSelectOption
} from "@tooark/core";
import { resolveLocale, setArkLocale } from "@tooark/core";
import type { ArkDataView as ArkDataViewElement } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { expectAccordionAnimatedWrapper } from "./accordion-animated-wrapper";
import { expectBreadcrumbWrapper } from "./breadcrumb-wrapper";
import { CHART_CORE_OPTION, expectChartCoreWrapper } from "./chart-core-wrapper";
import { expectChipGroupWrapper } from "./chip-group-wrapper";
import { CODE_BLOCK_SOURCE, codeBlockHighlight, expectCodeBlockWrapper } from "./code-block-wrapper";
import { COMBOBOX_OPTIONS, expectComboboxWrapper } from "./combobox-wrapper";
import { expectDatepickerRefusedWrapper, REFUSED_PROPS, type RefusedLog } from "./datepicker-refused-wrapper";
import { SAMPLE_SPEC, SAMPLE_STEPS } from "./diagram-sample";
import { expectDiagramWrapper } from "./diagram-wrapper";
import { expectOwnFieldEvents } from "./field-events";
import { expectFieldStateWrapper, FIELD_STATE_MESSAGE } from "./field-state-wrapper";
import { expectFieldValueWrapper } from "./field-value-wrapper";
import { expectFormDefaultsWrapper } from "./form-default-wrapper";
import { expectFormNameWrapper } from "./form-name-wrapper";
import { flowProblems } from "./label-flow";
import { expectMoreOptInAttributes } from "./more-opt-in-attributes";
import { moveCaret } from "./move-caret";
import { expectOptInAttributes, OPT_IN_COLUMNS, OPT_IN_ROWS, rejectEntry } from "./opt-in-attributes";
import { expectOtpWrapper } from "./otp-wrapper";
import { expectOwnAccordionEvents, expectOwnContainerEvents, expectOwnOverlayEvents } from "./overlay-events";
import { expectOwnChildAttrs } from "./own-child-attrs";
import { expectRadioGroupValue, type RadioGroupProps } from "./radio-group-value";
import {
  expectRowIntentWrapper,
  ROW_INTENT_COLUMNS,
  ROW_INTENT_ROWS,
  rowIntentLabelOf,
  rowIntentOf
} from "./row-intent-wrapper";
import { expectSelectFollowsState, type SelectState } from "./select-value-options";
import { expectSliderWrapper, formatPercent } from "./slider-wrapper";
import { expectStepperWrapper } from "./stepper-wrapper";
import { expectTabPanelsWrapper } from "./tab-panels-wrapper";
import { CELL_COLUMNS, CELL_ROWS, type CellRow, type CellScene, expectCellWrapper } from "./table-cell-wrapper";
import { expectTimelineWrapper } from "./timeline-wrapper";
import { expectTimerWrapper } from "./timer-wrapper";
import { waitForElement } from "./wait-for-element";

// Os wrappers Angular de verdade, compilados em JIT a partir do src (o Vite transforma os decorators legados, ver
// main.ts) e montados numa aplicação sem zone.js, como o padrão do Angular 21. O preview já registrou os elementos.
const meta = {
  title: "Integration/Angular Wrappers",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

type Person = { id: number; name: string; team: string };

const PEOPLE: Person[] = [
  { id: 1, name: "Ana Lima", team: "Plataforma" },
  { id: 2, name: "Bruno Reis", team: "Produto" },
  { id: 3, name: "Carla Dias", team: "Suporte" }
];

const COLUMNS: ArkDataViewColumn<Person>[] = [
  { key: "name", label: "Nome", sortable: true, cardRole: "title" },
  { key: "team", label: "Time" },
  // Sem template: o `render` da coluna vale como no elemento (nó ou texto).
  { key: "id", label: "#", render: ({ row }) => `#${row.id}` }
];

/** Monta um componente numa aplicação Angular própria, dentro do canvas da story. */
async function mount<T>(canvasElement: HTMLElement, component: Type<T>, errors: unknown[]) {
  const app = await createApplication({
    providers: [
      provideZonelessChangeDetection(),
      { provide: ErrorHandler, useValue: { handleError: (error: unknown) => errors.push(error) } }
    ]
  });
  const hostElement = document.createElement("div");
  canvasElement.append(hostElement);
  const ref: ComponentRef<T> = createComponent(component, { environmentInjector: app.injector, hostElement });
  app.attachView(ref.hostView);
  const detect = (): void => ref.changeDetectorRef.detectChanges();
  detect();
  return { app, ref, host: ref.instance, detect };
}

function shownKeys(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll<HTMLElement>("ark-data-view [data-ark-row]")).map(
    (row) => row.dataset.arkRow ?? ""
  );
}

class DataViewHost {
  rows = PEOPLE;
  columns = COLUMNS;
  view: ArkDataViewLayout = "table";
  selected: number[] = [];
  highlight: number | null = null;
  withCard = false;
  clicks: string[] = [];
  queries: ArkDataViewQueryChangeDetail[] = [];
  selections: ArkDataViewSelectionChangeDetail[] = [];
  pages: ArkPageChangeDetail[] = [];
}

// Inputs como atributo ou propriedade, outputs com o CustomEvent, conteúdo projetado como slot, e o conteúdo das
// células em `ng-template`: o wrapper instancia o template por célula, a view entra na detecção de mudanças do
// componente que o declarou e sai quando o elemento refaz as células.
export const DataViewTemplatesAndPagination = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkDataViewComponent,
        ArkDataViewCellDirective,
        ArkDataViewCardDirective,
        ArkButtonComponent,
        ArkPaginationComponent
      ],
      template: `
        <ark-data-view-wrapper
          [rows]="rows"
          [columns]="columns"
          [view]="view"
          [pageSize]="2"
          [selectable]="true"
          [selected]="selected"
          label="Pessoas"
          lang="pt"
          (arkQueryChange)="queries.push($event.detail)"
          (arkSelectionChange)="selections.push($event.detail)">
          <ng-template arkDataViewCell="name" let-row let-index="index">
            <strong class="nome" [attr.data-destaque]="row.id === highlight ? 'sim' : 'nao'">{{ row.name }}</strong>
          </ng-template>
          <ng-template arkDataViewCell="team" let-row>
            <ark-button-wrapper size="sm" (click)="clicks.push(row.name)">{{ row.team }}</ark-button-wrapper>
          </ng-template>
          @if (withCard) {
            <ng-template arkDataViewCard let-row let-index="index">
              <p class="corpo">{{ index }}: {{ row.team }}</p>
            </ng-template>
          }
          <div slot="selection">Ações</div>
        </ark-data-view-wrapper>
        <ark-pagination-wrapper
          [page]="1"
          [pageSize]="10"
          [total]="35"
          ariaLabel="Páginas de pessoas"
          lang="pt"
          (arkPageChange)="pages.push($event.detail)">
        </ark-pagination-wrapper>`
    })(DataViewHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    const view = canvasElement.querySelector("ark-data-view") as ArkDataViewElement;
    const cell = (key: string, column: number) =>
      view.querySelectorAll(`[data-ark-row="${key}"] [data-ark="data-view-cell"]`)[column] as HTMLElement;

    await expect(errors).toEqual([]);
    await expect(view).toHaveAttribute("page-size", "2");
    await expect(view).toHaveAttribute("label", "Pessoas");
    await expect(view.rows.every((row, index) => row === PEOPLE[index])).toBe(true);
    await expect(shownKeys(canvasElement)).toEqual(["1", "2"]);

    // Templates de célula: o registro em let-row, um wrapper Angular com evento dentro da célula, e a coluna sem
    // template com o `render` dela.
    await expect(view.querySelectorAll("td .nome")).toHaveLength(2);
    await expect(cell("1", 0).querySelector(".nome")).toHaveTextContent("Ana Lima");
    await expect(cell("1", 0).querySelector(".nome")).toHaveAttribute("data-destaque", "nao");
    await expect(cell("2", 2)).toHaveTextContent("#2");
    (cell("2", 1).querySelector("ark-button") as HTMLElement).click();
    await expect(host.clicks).toEqual(["Bruno Reis"]);

    // O template segue o estado do componente que o declarou, na mesma linha (o elemento não refez a tabela).
    const firstRow = view.querySelector('[data-ark-row="1"]');
    host.highlight = 1;
    detect();
    await expect(view.querySelector('[data-ark-row="1"]') === firstRow).toBe(true);
    await expect(cell("1", 0).querySelector(".nome")).toHaveAttribute("data-destaque", "sim");

    // Outputs com o CustomEvent; o slot projetado só aparece com seleção.
    const actions = view.querySelector('[slot="selection"]') as HTMLElement;
    await expect(actions).toHaveTextContent("Ações");
    await expect(actions).not.toBeVisible();
    (view.querySelector('[data-ark-row="1"] ark-checkbox') as HTMLElement & { toggle: () => void }).toggle();
    await expect(host.selections.at(-1)?.selected).toEqual([1]);
    await expect(actions).toBeVisible();

    // Outra página: as células novas ganham views novas e as antigas são destruídas.
    (view.querySelector('button[data-ark-page="2"]') as HTMLElement).click();
    await expect(host.queries.at(-1)).toMatchObject({ page: 2, pageSize: 2, reason: "page" });
    await expect(shownKeys(canvasElement)).toEqual(["3"]);
    await expect(cell("3", 0).querySelector(".nome")).toHaveTextContent("Carla Dias");
    await expect(document.querySelectorAll(".nome")).toHaveLength(1);

    // Cards: o template de card entra depois (um @if) e desenha o corpo; o título segue do template da célula.
    host.view = "cards";
    host.withCard = true;
    detect();
    await waitFor(() => expect(view.querySelector("li .corpo")).toHaveTextContent("2: Suporte"));
    await expect(view.querySelector("dl")).toBeNull();
    await expect(view.querySelector('li[data-ark-row="3"] .nome')).toHaveTextContent("Carla Dias");
    host.withCard = false;
    detect();
    await waitFor(() => expect(view.querySelector("dl")).not.toBeNull());

    // Inputs de propriedade: lista e seleção novas chegam ao elemento.
    host.rows = PEOPLE.slice(0, 2);
    host.selected = [2];
    detect();
    await expect(view.rows.map((row) => row.id)).toEqual([1, 2]);
    await expect(view.selected).toEqual([2]);

    // O wrapper da paginação avulsa: input `ariaLabel` no elemento e o output com o CustomEvent.
    const pagination = canvasElement.querySelector("ark-pagination-wrapper > ark-pagination") as HTMLElement;
    await expect(pagination).toHaveAttribute("total", "35");
    await expect(pagination).toHaveAccessibleName("Páginas de pessoas");
    (pagination.querySelector('button[data-ark-page="3"]') as HTMLElement).click();
    await expect(host.pages).toEqual([{ page: 3, pageSize: 10, pageCount: 4 }]);

    ref.destroy();
    app.destroy();
    await expect(errors).toEqual([]);
  }
};

class CellControlsHost {
  rows = CELL_ROWS;
  columns = CELL_COLUMNS;
  view: ArkDataViewLayout = "table";
  body = false;
  blurs = 0;
  patch(id: number, change: Partial<CellRow>): void {
    this.rows = this.rows.map((row) => (row.id === id ? { ...row, ...change } : row));
  }
  leave(): void {
    this.blurs += 1;
    this.rows = [...this.rows];
  }
}

// Controles do app nas células e no corpo do card, em `ng-template`: a view da célula é a mesma a cada redesenho, com o
// foco, o cursor e o texto dela; o `@if` acompanha o registro novo.
export const DataViewCellControls = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const active = `
      <button type="button" [attr.aria-label]="'Ativo: ' + row.name" [attr.aria-pressed]="row.active"
        (click)="patch(row.id, { active: !row.active })">@if (row.active) {<b>Ativo</b>} @else {<s>Ativo</s>}</button>`;
    const team = `
      <input [attr.aria-label]="'Time de ' + row.name" [value]="row.team" (blur)="leave()"
        (input)="patch(row.id, { team: $any($event.target).value })">`;
    const draft = `<input [attr.aria-label]="'Rascunho de ' + row.name">`;
    const Host = Component({
      standalone: true,
      imports: [ArkDataViewComponent, ArkDataViewCellDirective, ArkDataViewCardDirective],
      template: `
        <ark-data-view-wrapper [rows]="rows" [columns]="columns" [view]="view" label="Pessoas" lang="pt">
          <ng-template arkDataViewCell="active" let-row>${active}</ng-template>
          <ng-template arkDataViewCell="team" let-row>${team}</ng-template>
          <ng-template arkDataViewCell="draft" let-row>${draft}</ng-template>
          @if (body) {
            <ng-template arkDataViewCard let-row>${active}${team}${draft}</ng-template>
          }
        </ark-data-view-wrapper>`
    })(CellControlsHost);

    for (const body of [false, true]) {
      const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
      host.body = body;
      host.view = body ? "cards" : "table";
      detect();
      const scene: CellScene = {
        update: (change) => {
          host.rows = change(host.rows);
          detect();
        },
        show: (view) => {
          host.view = view;
          detect();
        },
        get blurs() {
          return host.blurs;
        }
      };
      await expectCellWrapper(canvasElement, scene, body);
      ref.destroy();
      app.destroy();
    }
    await expect(errors).toEqual([]);
  }
};

class NewAttributesHost {
  navigated: string[] = [];
  onNavigate(event: CustomEvent<{ href: string }>): void {
    event.preventDefault();
    this.navigated.push(event.detail.href);
  }
}

// Props de título, ações e navegação: heading-level, wrap-actions, download e ark-navigate no botão, filhos
// projetados como rótulo do switch.
export const NewAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkCardComponent, ArkEmptyComponent, ArkButtonComponent, ArkSwitchComponent],
      template: `
        <ark-card-wrapper heading="Relatório" [headingLevel]="3" [wrapActions]="true"></ark-card-wrapper>
        <ark-empty-wrapper heading="Nada aqui" [headingLevel]="4"></ark-empty-wrapper>
        <ark-button-wrapper href="/projetos/42" (arkNavigate)="onNavigate($event)">Abrir</ark-button-wrapper>
        <ark-button-wrapper href="/dados.csv" download="dados.csv">Baixar</ark-button-wrapper>
        <ark-switch-wrapper>Avisos por e-mail</ark-switch-wrapper>`
    })(NewAttributesHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    const card = canvasElement.querySelector("ark-card") as HTMLElement;
    await expect(card).toHaveAttribute("wrap-actions", "");
    await expect((card.querySelector('[data-ark="card-heading"]') as HTMLElement).tagName).toBe("H3");
    const empty = canvasElement.querySelector("ark-empty") as HTMLElement;
    await expect((empty.querySelector('[data-ark="empty-heading"]') as HTMLElement).tagName).toBe("H4");
    const [route, file] = Array.from(canvasElement.querySelectorAll("ark-button")) as HTMLElement[];
    await expect(file.querySelector("a")).toHaveAttribute("download", "dados.csv");
    const toggle = canvasElement.querySelector("ark-switch") as HTMLElement;
    await waitFor(() => expect(toggle.querySelector('[role="switch"]')).toHaveAttribute("aria-labelledby", toggle.id));
    await expect(toggle.textContent).toContain("Avisos por e-mail");

    canvasElement.addEventListener("click", (event) => event.preventDefault());
    route.querySelector("a")?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await expect(host.navigated).toEqual(["/projetos/42"]);
    ref.destroy();
    app.destroy();
  }
};

// ark-menu-group-wrapper dentro do menu, e o idioma padrão: a reexportação de setArkLocale é a do core e o calendário
// sem `lang` (o wrapper gravava `lang="en"` por padrão) segue a troca.
export const MenuGroupAndLocale = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkMenuComponent, ArkMenuGroupComponent, ArkMenuItemComponent, ArkCalendarComponent],
      template: `
        <ark-menu-wrapper ariaLabel="Arquivo">
          <ark-menu-group-wrapper label="Exportar" testid="export">
            <ark-menu-item-wrapper value="pdf">PDF</ark-menu-item-wrapper>
          </ark-menu-group-wrapper>
        </ark-menu-wrapper>
        <ark-calendar-wrapper value="2026-09-15"></ark-calendar-wrapper>`
    })(class {});

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expect(angularSetArkLocale === setArkLocale).toBe(true);
    const group = canvasElement.querySelector("ark-menu-group") as HTMLElement;
    await expect(group).toHaveAttribute("role", "group");
    await expect(group).toHaveAttribute("data-testid", "export");
    const label = group.querySelector('[data-ark="menu-group-label"]') as HTMLElement;
    await expect(label).toHaveTextContent("Exportar");
    await expect(group).toHaveAttribute("aria-labelledby", label.id);
    await expect(group.querySelector("ark-menu-item")).toHaveAttribute("value", "pdf");

    const calendar = canvasElement.querySelector("ark-calendar") as HTMLElement;
    await expect(calendar.hasAttribute("lang")).toBe(false);
    const english = calendar.textContent;
    try {
      angularSetArkLocale("pt");
      await expect(calendar.textContent).toContain(resolveLocale("pt").months[8]);
    } finally {
      angularSetArkLocale(null);
    }
    await expect(calendar.textContent).toBe(english);
    ref.destroy();
    app.destroy();
  }
};

// ark-time-wrapper: Date e ms viram ISO no atributo, e o texto sai pelo Intl no idioma pedido.
export const Time = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const instant = new Date(Date.now() - 2 * 3600000);
    const Host = Component({
      standalone: true,
      imports: [ArkTimeComponent],
      template: `
        <ark-time-wrapper [datetime]="instant" lang="pt-BR" testid="updated"></ark-time-wrapper>
        <ark-time-wrapper [datetime]="iso" format="date" lang="en"></ark-time-wrapper>
        <ark-time-wrapper [datetime]="ms"></ark-time-wrapper>`
    })(
      class {
        instant = instant;
        iso = instant.toISOString();
        ms = instant.getTime();
      }
    );

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    const [relative, absolute, fromMs] = Array.from(canvasElement.querySelectorAll("ark-time")) as HTMLElement[];
    await expect(relative).toHaveAttribute("datetime", instant.toISOString());
    await expect(relative.querySelector("time")?.textContent).toBe("há 2 horas");
    await expect(relative).toHaveAttribute("data-testid", "updated");
    await expect(absolute).toHaveAttribute("format", "date");
    await expect(absolute.querySelector("time")?.textContent).toBe(
      new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(instant)
    );
    await expect(fromMs).toHaveAttribute("datetime", instant.toISOString());
    ref.destroy();
    app.destroy();
  }
};

// Entradas secundárias @tooark/angular/chart, /code e /wysiwyg: option pela propriedade, e texto e JSON controlados
// (o valor que o (changed) devolve volta pelo binding sem mover o cursor).
class SidePackagesHost {
  option = {
    xAxis: { type: "category" as const, data: ["a", "b"] },
    yAxis: {},
    series: [{ type: "bar" as const, data: [1, 2] }]
  };
  code = "";
  doc: unknown = { type: "doc", content: [{ type: "paragraph" }] };
  clicks = 0;
}

function sideText(doc: unknown): string {
  const node = doc as { text?: string; content?: unknown[] } | null;
  if (!node) return "";
  return (node.text ?? "") + (node.content ?? []).map(sideText).join("");
}

export const SidePackages = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkChartComponent, ArkCodeEditorComponent, ArkWysiwygEditorComponent],
      template: `
        <ark-chart-wrapper [option]="option" palette="tokens" height="160px" (chartClick)="clicks = clicks + 1"></ark-chart-wrapper>
        <ark-code-editor-wrapper [value]="code" ariaLabel="Código" maxHeight="12rem" [lineNumbers]="false" (changed)="code = $event.detail.value"></ark-code-editor-wrapper>
        <ark-wysiwyg-editor-wrapper [content]="doc" toolbar="none" ariaLabel="Notas" (changed)="doc = $event.detail"></ark-wysiwyg-editor-wrapper>`
    })(SidePackagesHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    const chart = canvasElement.querySelector("ark-chart") as HTMLElement & { option: unknown };
    await waitFor(() => expect(chart.option === host.option).toBe(true));
    await expect(chart).toHaveAttribute("palette", "tokens");
    chart.dispatchEvent(new CustomEvent("ark-chart-click", { detail: {}, bubbles: true }));
    await expect(host.clicks).toBe(1);

    const type = async (content: HTMLElement): Promise<void> => {
      await userEvent.click(content);
      for (const key of ["a", "b", "X", "Y"]) {
        if (key === "X") moveCaret(content, 1);
        await userEvent.keyboard(key);
        detect();
      }
    };
    const code = canvasElement.querySelector("ark-code-editor") as HTMLElement;
    await expect(code).toHaveAttribute("max-height", "12rem");
    await type(await waitForElement(code, ".cm-content"));
    await waitFor(() => expect(host.code).toBe("aXYb"));
    const editor = canvasElement.querySelector("ark-wysiwyg-editor") as HTMLElement;
    await type(await waitForElement(editor, ".ProseMirror"));
    await waitFor(() => expect(sideText(host.doc)).toBe("aXYb"));
    ref.destroy();
    app.destroy();
  }
};

// ark-tree-wrapper e ark-tree-item-wrapper (display: contents entre a árvore, ou o item pai, e o item): a árvore acha
// os itens por descendência, o subitem ocupa a largura do pai e os eventos chegam aos outputs.
class TreeHost {
  log: string[] = [];
}

export const Tree = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkTreeComponent, ArkTreeItemComponent],
      template: `
        <ark-tree-wrapper label="Arquivos" selection="single" icons="files" iconColor="primary"
          (arkToggle)="log.push('toggle ' + $event.detail.value + ' ' + $event.detail.expanded)"
          (arkSelectionChange)="log.push('selection ' + $any($event.detail.values).join(','))"
          (arkActivate)="log.push('activate ' + $event.detail.value)">
          <ark-tree-item-wrapper value="src" label="src" [expanded]="true">
            <span slot="trailing">2</span>
            <ark-tree-item-wrapper value="src/index.ts" label="index.ts"></ark-tree-item-wrapper>
            <ark-tree-item-wrapper value="src/app.ts" label="app.ts"></ark-tree-item-wrapper>
          </ark-tree-item-wrapper>
          <ark-tree-item-wrapper value="docs" label="docs">
            <ark-tree-item-wrapper value="docs/guide.md" label="guide.md" icon="folder"></ark-tree-item-wrapper>
          </ark-tree-item-wrapper>
        </ark-tree-wrapper>`
    })(TreeHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    const tree = canvasElement.querySelector("ark-tree") as HTMLElement;
    const item = (value: string) =>
      canvasElement.querySelector(`ark-tree-item[value="${value}"]`) as HTMLElement & { rowElement: HTMLElement };
    await waitFor(() => expect(item("src/index.ts").rowElement).toHaveAttribute("aria-level", "2"));
    await expect(item("src/index.ts").parentElement?.closest("ark-tree-item")).toBe(item("src"));
    await expect(item("src").rowElement).toHaveAttribute("aria-setsize", "2");
    await expect(item("src/index.ts").rowElement).toHaveAttribute("aria-setsize", "2");
    await expect(Math.round(item("src/index.ts").getBoundingClientRect().width)).toBe(
      Math.round(item("src").getBoundingClientRect().width)
    );
    // As props dos ícones chegam como atributos e desenham o ícone próprio.
    const kind = (value: string) =>
      item(value).querySelector(':scope > [data-ark-chrome="icon"]')?.getAttribute("data-ark-icon") ?? null;
    await expect(tree).toHaveAttribute("icons", "files");
    await expect(tree.style.getPropertyValue("--ark-tree-icon-color")).toBe("var(--ark-color-primary)");
    await expect(kind("src")).toBe("folder-open");
    await expect(kind("src/index.ts")).toBe("file");
    await expect(kind("docs/guide.md")).toBe("folder");
    await expect(item("docs/guide.md")).not.toBeVisible();
    await userEvent.click(within(item("src/index.ts")).getByText("index.ts"));
    await expect(tree).toHaveAttribute("value", "src/index.ts");
    item("docs").rowElement.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(item("docs/guide.md")).toBeVisible();
    await expect(host.log).toEqual(["selection src/index.ts", "activate src/index.ts", "toggle docs true"]);
    ref.destroy();
    app.destroy();
  }
};

// O Angular grava os atributos do pai antes dos atributos dos filhos fixos no template: a árvore e o grupo recebem o
// `value` com os itens ainda sem o deles, e a escolha do app vale mesmo assim, na raiz e num bloco que entra depois.
class InitialValueHost {
  open = false;
  boxes = ["a", "c1"];
  events: string[] = [];
}

export const InitialValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const scene = `
      <section>
        <ark-tree-wrapper label="Um" selection="single" value="b" (arkSelectionChange)="events.push('tree')">
          <ark-tree-item-wrapper value="a" label="A"></ark-tree-item-wrapper>
          <ark-tree-item-wrapper value="b" label="B"></ark-tree-item-wrapper>
        </ark-tree-wrapper>
        <ark-tree-wrapper label="Vários" selection="multiple" [checkboxes]="true" [value]="boxes"
          (arkSelectionChange)="events.push('boxes')">
          <ark-tree-item-wrapper value="a" label="A"></ark-tree-item-wrapper>
          <ark-tree-item-wrapper value="c" label="C" [expanded]="true">
            <ark-tree-item-wrapper value="c1" label="C1"></ark-tree-item-wrapper>
          </ark-tree-item-wrapper>
        </ark-tree-wrapper>
        <ark-toggle-group-wrapper value="b" (changed)="events.push('group')">
          <ark-toggle-wrapper value="a">A</ark-toggle-wrapper>
          <ark-toggle-wrapper value="b">B</ark-toggle-wrapper>
        </ark-toggle-group-wrapper>
      </section>`;
    const Host = Component({
      standalone: true,
      imports: [ArkTreeComponent, ArkTreeItemComponent, ArkToggleGroupComponent, ArkToggleComponent],
      template: `${scene} @if (open) { ${scene} }`
    })(InitialValueHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    const expectChosen = async (section: Element): Promise<void> => {
      const [single, boxes] = Array.from(section.querySelectorAll("ark-tree"));
      const values = (selector: string) =>
        Array.from(section.querySelectorAll(selector)).map((el) => el.getAttribute("value"));
      await waitFor(() => expect(values("ark-toggle[pressed]")).toEqual(["b"]));
      await waitFor(() => expect(values("ark-tree-item[selected]")).toEqual(["b"]));
      await expect(values("ark-tree-item[checked]")).toEqual(["a", "c1"]);
      await expect(single).toHaveAttribute("value", "b");
      await expect(boxes).toHaveAttribute("value", '["a","c1"]');
    };
    await expectChosen(canvasElement.querySelectorAll("section")[0]);
    host.open = true;
    detect();
    await expectChosen(canvasElement.querySelectorAll("section")[1]);
    await expect(host.events).toEqual([]);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

// O rótulo por interpolação pode chegar depois do elemento: o Angular escreve no nó de texto que já estava na página,
// vazio. Ele dá o nome ao controle, e uma frase com link corre como texto (label-flow.ts) também num bloco que entra
// depois.
class InterpolatedLabelHost {
  open = false;
  accept = "Aceito os";
  terms = "termos de uso";
  /** Um texto que o app só recebe depois de montar a tela. */
  late = "";
}

export const InterpolatedLabel = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const label = '{{ accept }} <a href="#termos" class="underline">{{ terms }}</a>';
    const Host = Component({
      standalone: true,
      imports: [ArkCheckboxComponent, ArkRadioComponent, ArkSwitchComponent],
      template: `
        <ark-checkbox-wrapper>{{ late }}</ark-checkbox-wrapper>
        <ark-radio-wrapper value="a">{{ late }}</ark-radio-wrapper>
        <ark-switch-wrapper>{{ late }}</ark-switch-wrapper>
        @if (open) {
          <ark-checkbox-wrapper>${label}</ark-checkbox-wrapper>
          <ark-radio-wrapper value="b">${label}</ark-radio-wrapper>
          <ark-switch-wrapper>${label}</ark-switch-wrapper>
        }`
    })(InterpolatedLabelHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    host.open = true;
    host.late = "Avisar por e-mail";
    detect();
    const canvas = within(canvasElement);
    for (const role of ["checkbox", "radio", "switch"]) {
      for (const name of ["Avisar por e-mail", "Aceito os termos de uso"]) {
        await waitFor(() => expect(canvas.getByRole(role, { name })).toBeVisible());
      }
    }
    const hosts = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-checkbox, ark-radio, ark-switch"));
    await expect(hosts.flatMap(flowProblems)).toEqual([]);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

// ark-button-group-wrapper e ark-radio-group-wrapper: os wrappers dos filhos (ark-button-wrapper, ark-radio-wrapper)
// ficam entre o grupo e o elemento e gravam os próprios padrões, e mesmo assim o atributo do grupo vale, os botões
// saem colados (o wrapper vira display: contents dentro do grupo) e o output do grupo recebe um `change` só.
class GroupsHost {
  log: string[] = [];
}

export const Groups = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkButtonComponent, ArkButtonGroupComponent, ArkRadioComponent, ArkRadioGroupComponent],
      template: `
        <ark-button-group-wrapper label="Período" size="sm" variant="outline" orientation="vertical">
          <ark-button-wrapper>Dia</ark-button-wrapper>
          <ark-button-wrapper>Semana inteira</ark-button-wrapper>
        </ark-button-group-wrapper>
        <ark-radio-group-wrapper label="Plano" name="plano" value="pro" size="lg" errorMessage="Escolha um plano."
          (changed)="log.push('group ' + $event.detail.value)">
          <ark-radio-wrapper value="pro" label="Profissional"></ark-radio-wrapper>
          <ark-radio-wrapper value="team" label="Equipe"
            (changed)="log.push('radio ' + $event.detail.value)"></ark-radio-wrapper>
        </ark-radio-group-wrapper>`
    })(GroupsHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);

    const buttons = canvasElement.querySelector("ark-button-group") as HTMLElement;
    const [first, second] = Array.from(buttons.querySelectorAll<HTMLElement>("ark-button"));
    await waitFor(() => expect(second).toHaveAttribute("data-ark-group-pos", "last"));
    await expect(buttons).toHaveAttribute("aria-label", "Período");
    await expect(first).toHaveAttribute("data-ark-group-pos", "first");
    await expect(first).toHaveAttribute("data-ark-group-dir", "vertical");
    // O padrão que o wrapper do botão grava (size="md", variant="primary") cede ao do grupo.
    await expect(first).toHaveAttribute("size", "sm");
    await expect(first).toHaveAttribute("variant", "outline");
    // Atrás do wrapper o botão continua sendo o item do grupo: estica na coluna e cola no vizinho.
    await expect(getComputedStyle(first.parentElement as HTMLElement).display).toBe("contents");
    await expect(first.getBoundingClientRect().width).toBe(second.getBoundingClientRect().width);
    await expect(
      Math.round((first.getBoundingClientRect().bottom - second.getBoundingClientRect().top) * 100) / 100
    ).toBe(1);

    const radios = canvasElement.querySelector("ark-radio-group") as HTMLElement;
    const radio = (value: string) => radios.querySelector(`ark-radio[value="${value}"]`) as HTMLElement;
    await waitFor(() => expect(radio("pro")).toHaveAttribute("checked", ""));
    await expect(radios).toHaveAccessibleName("Plano");
    await expect(radios).toHaveAccessibleDescription("Escolha um plano.");
    await expect(radio("pro")).toHaveAttribute("size", "lg");
    await expect(radio("pro")).toHaveAttribute("name", "plano");
    // Os rádios ficam empilhados abaixo da legenda e acima da mensagem, mesmo atrás dos wrappers.
    const label = (radios.querySelector('[data-ark="radio-group-label"]') as HTMLElement).getBoundingClientRect();
    const message = (radios.querySelector('[data-ark="radio-group-error"]') as HTMLElement).getBoundingClientRect();
    await expect(label.bottom).toBeLessThanOrEqual(radio("pro").getBoundingClientRect().top);
    await expect(radio("pro").getBoundingClientRect().bottom).toBeLessThanOrEqual(
      radio("team").getBoundingClientRect().top
    );
    await expect(radio("team").getBoundingClientRect().bottom).toBeLessThanOrEqual(message.top);
    await userEvent.click(within(radios).getByRole("radio", { name: "Equipe" }));
    await expect(radios).toHaveAttribute("value", "team");
    await expect(radio("pro").hasAttribute("checked")).toBe(false);
    await expect(host.log).toEqual(["radio team", "group team"]);
    ref.destroy();
    app.destroy();
  }
};

class RadioGroupValueHost {
  label = "Plano";
  value: string | undefined = undefined;
}

// `value` do ark-radio-group-wrapper: sem ele a escolha do usuário fica, com ele o app controla, e tirá-lo desmarca
// (ver radio-group-value.ts).
export const RadioGroupValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkRadioComponent, ArkRadioGroupComponent],
      template: `
        <ark-radio-group-wrapper name="plano" [label]="label" [value]="value">
          <ark-radio-wrapper value="pro" label="Profissional"></ark-radio-wrapper>
          <ark-radio-wrapper value="team" label="Equipe"></ark-radio-wrapper>
        </ark-radio-group-wrapper>`
    })(RadioGroupValueHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expectRadioGroupValue(canvasElement, async (props: RadioGroupProps) => {
      host.label = props.label;
      host.value = props.value;
      detect();
    });
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class SelectFollowsStateHost {
  value: string | undefined = undefined;
  options: ArkSelectOption[] = [];
}

// O campo mostra e envia o valor do estado do app em qualquer ordem de chegada entre ele e a lista (ver
// select-value-options.ts).
export const SelectFollowsState = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkSelectComponent],
      template: `
        <form>
          <ark-select-wrapper name="uf" label="Estado" placeholder="Escolha" [value]="value" [options]="options"
            (changed)="value = $event.detail.value"></ark-select-wrapper>
        </form>`
    })(SelectFollowsStateHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expectSelectFollowsState(canvasElement, async (next: SelectState) => {
      Object.assign(host, next);
      detect();
    });
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class OverlayEventsHost {
  log: string[] = [];
}

// (arkOpen) e (arkClose) só para os eventos do próprio elemento (ver overlay-events.ts): um ark-menu ou uma aba
// fechável dentro de um ark-dialog-wrapper disparava o (arkClose) do diálogo, e o app o fechava.
export const OverlayEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkDialogComponent,
        ArkDrawerComponent,
        ArkCommandPaletteComponent,
        ArkCommandItemComponent,
        ArkMenuComponent,
        ArkMenuItemComponent,
        ArkTabsComponent,
        ArkTabComponent,
        ArkPopoverComponent
      ],
      template: `
        <ark-dialog-wrapper label="Editar"
          (arkOpen)="log.push('ark-dialog:open')" (arkClose)="log.push('ark-dialog:close')">
          <span data-child>Corpo</span>
          <button type="button" id="angular-events-trigger">Opções</button>
          <ark-menu-wrapper for="angular-events-trigger" ariaLabel="Opções"
            (arkOpen)="log.push('ark-menu:open')" (arkClose)="log.push('ark-menu:close')">
            <ark-menu-item-wrapper value="copy"><span data-child>Duplicar</span></ark-menu-item-wrapper>
          </ark-menu-wrapper>
          <ark-tabs-wrapper label="Arquivos" variant="editor"
            (arkClose)="log.push('ark-tabs:close:' + $event.detail.value)">
            <ark-tab-wrapper value="t1" [closable]="true"><span data-child>um.ts</span></ark-tab-wrapper>
          </ark-tabs-wrapper>
        </ark-dialog-wrapper>
        <ark-drawer-wrapper label="Filtros"
          (arkOpen)="log.push('ark-drawer:open')" (arkClose)="log.push('ark-drawer:close')">
          <span data-child>Corpo</span>
        </ark-drawer-wrapper>
        <ark-command-palette-wrapper label="Comandos"
          (arkOpen)="log.push('ark-command-palette:open')" (arkClose)="log.push('ark-command-palette:close')">
          <ark-command-item-wrapper value="a"><span data-child>Alpha</span></ark-command-item-wrapper>
        </ark-command-palette-wrapper>
        <button type="button" id="angular-events-popover">NAT</button>
        <ark-popover-wrapper for="angular-events-popover"
          (arkOpen)="log.push('ark-popover:open')" (arkClose)="log.push('ark-popover:close')">
          <span data-child>Verbete</span>
        </ark-popover-wrapper>`
    })(OverlayEventsHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectOwnOverlayEvents(canvasElement.lastElementChild as HTMLElement, host.log);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

// No Angular o gatilho da dica é o wrapper, e quem recebe o foco é o elemento dentro dele: a descrição vai a esse
// elemento enquanto ele tem o foco.
export const TooltipDescription = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkTooltipComponent, ArkButtonComponent, ArkToggleComponent],
      template: `
        <ark-tooltip-wrapper content="Envia a requisição">
          <ark-button-wrapper>Enviar</ark-button-wrapper>
        </ark-tooltip-wrapper>
        <ark-tooltip-wrapper content="Mantém no topo da lista">
          <ark-toggle-wrapper>Fixar</ark-toggle-wrapper>
        </ark-tooltip-wrapper>`
    })(class {});

    const { app, ref } = await mount(canvasElement, Host, errors);
    const canvas = within(canvasElement);
    for (const [name, description] of [
      ["Enviar", "Envia a requisição"],
      ["Fixar", "Mantém no topo da lista"]
    ]) {
      const button = canvas.getByRole("button", { name });
      button.focus();
      await expect(button).toHaveAccessibleDescription(description);
    }
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class ContainerEventsHost {
  log: string[] = [];
  rows = [{ id: 1, name: "Ana" }];
  columns: ArkDataViewColumn<{ id: number; name: string }>[] = [{ key: "name", label: "Nome" }];
}

// Os outros wrappers cujo elemento recebe conteúdo do app (ver overlay-events.ts): o (arkResize) de um
// ark-split-pane-wrapper recebia o `ark-resize` de outro split-pane dentro de um painel dele.
export const ContainerEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkSplitPaneComponent,
        ArkCarouselComponent,
        ArkNavComponent,
        ArkNavGroupComponent,
        ArkTreeComponent,
        ArkTreeItemComponent,
        ArkDataViewComponent
      ],
      template: `
        <ark-split-pane-wrapper style="display: block; height: 200px"
          (arkResize)="log.push('ark-split-pane:ark-resize')">
          <div><span data-child>Lateral</span></div>
          <ark-split-pane-wrapper direction="vertical" (arkResize)="log.push('inner:ark-resize')">
            <div>Editor</div>
            <div>Console</div>
          </ark-split-pane-wrapper>
        </ark-split-pane-wrapper>
        <ark-carousel-wrapper (arkSlideChange)="log.push('ark-carousel:ark-slide-change')">
          <div><span data-child>Um</span></div>
          <div>Dois</div>
        </ark-carousel-wrapper>
        <ark-nav-wrapper label="Principal" (arkCollapse)="log.push('ark-nav:ark-collapse')">
          <ark-nav-group-wrapper label="Explorador" [expandable]="true" [open]="true"
            (arkToggle)="log.push('ark-nav-group:ark-toggle')">
            <ark-tree-wrapper label="Arquivos"
              (arkToggle)="log.push('ark-tree:ark-toggle')"
              (arkSelectionChange)="log.push('ark-tree:ark-selection-change')"
              (arkActivate)="log.push('ark-tree:ark-activate')">
              <ark-tree-item-wrapper value="src" label="src">
                <span slot="trailing" data-child>2</span>
                <ark-tree-item-wrapper value="a" label="a.ts"></ark-tree-item-wrapper>
              </ark-tree-item-wrapper>
            </ark-tree-wrapper>
          </ark-nav-group-wrapper>
        </ark-nav-wrapper>
        <ark-data-view-wrapper [rows]="rows" [columns]="columns"
          (arkQueryChange)="log.push('ark-data-view:ark-query-change')"
          (arkViewChange)="log.push('ark-data-view:ark-view-change')"
          (arkRowClick)="log.push('ark-data-view:ark-row-click')"
          (arkSelectionChange)="log.push('ark-data-view:ark-selection-change')"
          (arkReorder)="log.push('ark-data-view:ark-reorder')">
          <span slot="toolbar" data-child>Filtros</span>
        </ark-data-view-wrapper>`
    })(ContainerEventsHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectOwnContainerEvents(canvasElement.lastElementChild as HTMLElement, host.log);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

// Um item, uma aba ou um item de menu com o próprio `intent`, `lang` ou `size` fica com ele quando o app não deu o do
// contêiner (ver own-child-attrs.ts). Os wrappers dos filhos não têm essas entradas: aqui eles são as tags cruas.
export const OwnChildAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [ArkMenuComponent, ArkNavComponent, ArkTabsComponent],
      template: `
        <ark-nav-wrapper label="Principal">
          <ark-nav-item label="Sair" current intent="danger"></ark-nav-item>
        </ark-nav-wrapper>
        <ark-tabs-wrapper label="Seções">
          <ark-tab value="fr" lang="fr">Accueil</ark-tab>
          <ark-tab value="pt">Início</ark-tab>
        </ark-tabs-wrapper>
        <ark-menu-wrapper ariaLabel="Conta">
          <ark-menu-item value="perfil" size="lg">Perfil</ark-menu-item>
        </ark-menu-wrapper>`
    })(class {});

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expectOwnChildAttrs(canvasElement);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class FieldEventsHost {
  log: string[] = [];
  options = [
    { value: "dias", label: "dias" },
    { value: "semanas", label: "semanas" }
  ];
  on(tag: string, event: Event): void {
    if (event.type === "ark-navigate") event.preventDefault();
    this.log.push(`${tag}:${JSON.stringify((event as CustomEvent).detail)}`);
  }
}

// O (changed) de um campo é só o dele (ver field-events.ts): um ark-select-wrapper no rótulo de um ark-checkbox-wrapper
// chamava o (changed) do checkbox com o `detail` do select. O par do React e do Vue está em framework-events.stories.ts.
export const FieldEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const child = "<span data-child>a cada</span>";
    const select = '<ark-select-wrapper ariaLabel="Unidade" [options]="options"></ark-select-wrapper>';
    const input = '<ark-input-wrapper ariaLabel="Quantidade"></ark-input-wrapper>';
    const Host = Component({
      standalone: true,
      imports: [
        ArkAlertComponent,
        ArkButtonComponent,
        ArkCheckboxComponent,
        ArkCommandItemComponent,
        ArkCommandPaletteComponent,
        ArkInputComponent,
        ArkMenuComponent,
        ArkMenuItemComponent,
        ArkNavComponent,
        ArkNavItemComponent,
        ArkRadioComponent,
        ArkSelectComponent,
        ArkSwitchComponent,
        ArkTabComponent,
        ArkTabsComponent,
        ArkToggleComponent,
        ArkToggleGroupComponent
      ],
      template: `
        <ark-checkbox-wrapper (changed)="on('ark-checkbox', $event)">${child}${select}${input}</ark-checkbox-wrapper>
        <ark-switch-wrapper (changed)="on('ark-switch', $event)">${child}${select}${input}</ark-switch-wrapper>
        <ark-radio-wrapper value="r" (changed)="on('ark-radio', $event)">${child}${select}${input}</ark-radio-wrapper>
        <ark-toggle-group-wrapper ariaLabel="Vista" value="a" (changed)="on('ark-toggle-group', $event)">
          <ark-toggle-wrapper value="a">${child}</ark-toggle-wrapper>
          <ark-toggle-wrapper value="b">B</ark-toggle-wrapper>
          ${input}
        </ark-toggle-group-wrapper>
        <ark-toggle-wrapper (changed)="on('ark-toggle', $event)">${child}</ark-toggle-wrapper>
        <ark-tabs-wrapper label="Seções" value="a" (changed)="on('ark-tabs', $event)">
          <ark-tab-wrapper value="a">${child}</ark-tab-wrapper>
          <ark-tab-wrapper value="b">B</ark-tab-wrapper>
          <div slot="actions"><ark-switch-wrapper label="Tudo"></ark-switch-wrapper>${select}${input}</div>
        </ark-tabs-wrapper>
        <ark-alert-wrapper [dismissible]="true" (arkDismiss)="on('ark-alert', $event)">
          ${child}
          <ark-alert-wrapper [dismissible]="true" (arkDismiss)="log.push('inner')">Interno</ark-alert-wrapper>
        </ark-alert-wrapper>
        <ark-nav-wrapper label="Principal" (arkNavigate)="on('ark-nav', $event)">
          <ark-nav-item-wrapper label="Início" value="inicio" href="#inicio"></ark-nav-item-wrapper>
          <ark-button-wrapper href="#novo">Novo</ark-button-wrapper>
        </ark-nav-wrapper>
        <button type="button" id="angular-field-events-more">Mais</button>
        <ark-menu-wrapper for="angular-field-events-more" ariaLabel="Mais" (arkSelect)="on('ark-menu', $event)">
          <ark-menu-item-wrapper value="copy">Duplicar</ark-menu-item-wrapper>
        </ark-menu-wrapper>
        <ark-command-palette-wrapper label="Comandos" (arkSelect)="on('ark-command-palette', $event)">
          <ark-command-item-wrapper value="a">Alpha</ark-command-item-wrapper>
        </ark-command-palette-wrapper>`
    })(FieldEventsHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectOwnFieldEvents(canvasElement.lastElementChild as HTMLElement, host.log);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

const textOf = (event: Event): string => (event.target as HTMLInputElement).value;

class FieldValueHost {
  nome = "Ana";
  nota = "Ligar";
  senha = "";
  shown = true;
  textOf = textOf;
}

// O valor do campo no estado do app, como no README (ver field-value-wrapper.ts): o que a pessoa digita não vai para o
// HTML, nem a senha quando o campo volta à tela, e um reset volta ao valor inicial.
export const FieldValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkInputComponent, ArkTextareaComponent],
      template: `
        <form>
          <ark-input-wrapper label="Nome" name="nome" [value]="nome" (input)="nome = textOf($event)"></ark-input-wrapper>
          <ark-textarea-wrapper label="Nota" name="nota" [value]="nota" (input)="nota = textOf($event)"></ark-textarea-wrapper>
          @if (shown) {
            <ark-input-wrapper label="Senha" name="senha" type="password" [value]="senha" (input)="senha = textOf($event)"></ark-input-wrapper>
          }
          <button type="button" data-step (click)="shown = !shown">Passo</button>
          <output>{{ nome.length }}/{{ nota.length }}/{{ senha.length }}</output>
        </form>`
    })(FieldValueHost);

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expectFieldValueWrapper(canvasElement);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class FieldValueFromAppHost {
  nome: string | undefined;
  open = false;
  textOf = textOf;
}

/** Mostra o conteúdo projetado só quando abre: até lá o Angular já o criou, fora da página. */
class StepBoxHost {
  open = false;
}

// O valor que o app troca vira o novo inicial do campo, também o que chega depois da montagem e o gravado num formulário
// que acabou de voltar ao inicial. Gravar direto no componente do wrapper (uma ViewChild, um teste) vale como a ligação
// do template. Um campo de senha que o Angular monta fora da página, num conteúdo projetado que ainda não aparece, não
// perde o valor nem o põe no HTML.
export const FieldValueFromTheApp = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const StepBox = Component({
      selector: "step-box",
      standalone: true,
      inputs: ["open"],
      template: "@if (open) { <ng-content></ng-content> }"
    })(StepBoxHost);
    const Host = Component({
      standalone: true,
      imports: [ArkInputComponent, ArkTextareaComponent, StepBox],
      template: `
        <form>
          <ark-input-wrapper label="Nome" name="nome" [value]="nome" (input)="nome = textOf($event)"></ark-input-wrapper>
          <ark-textarea-wrapper #nota label="Nota" name="nota"></ark-textarea-wrapper>
          <button type="button" data-write (click)="nota.value = 'Ligar'">Gravar</button>
          <step-box [open]="open">
            <ark-input-wrapper label="Chave" name="chave" type="password" [value]="'Ch4ve'"></ark-input-wrapper>
          </step-box>
        </form>`
    })(FieldValueFromAppHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
    await expect(field("nome")).toHaveValue("");
    for (const nome of ["Ana", "Bia"]) {
      host.nome = nome;
      detect();
      await expect(field("nome")).toHaveValue(nome);
      await userEvent.type(field("nome"), " Lima");
      await waitFor(() => expect(host.nome).toBe(`${nome} Lima`));
      detect();
      form.reset();
      await waitFor(() => expect(field("nome")).toHaveValue(nome));
    }
    host.nome = undefined;
    detect();
    await expect(field("nome")).toHaveValue("");

    await userEvent.click(canvasElement.querySelector("[data-write]") as HTMLElement);
    await waitFor(() => expect(field("nota")).toHaveValue("Ligar"));

    await expect(field("chave")).toBeNull();
    host.open = true;
    detect();
    await expect(field("chave")).toHaveValue("Ch4ve");
    await expect(form.outerHTML).not.toContain("Ch4ve");
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class AccordionEventsHost {
  log: string[] = [];
  on(label: string, event: Event): void {
    const { open, value } = (event as CustomEvent<{ open: boolean; value: string }>).detail;
    this.log.push(label === "item-a" ? `item-a:${open}` : `${label}:${value}:${open}`);
  }
}

// O ark-toggle das seções de um accordion (ver overlay-events.ts), com o wrapper da seção em display: contents.
export const AccordionEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkAccordionComponent, ArkAccordionItemComponent],
      template: `
        <ark-accordion-wrapper (arkToggle)="on('outer', $event)">
          <ark-accordion-item-wrapper heading="Seção A" value="a" [open]="true" (arkToggle)="on('item-a', $event)">
            <span data-child>Filho</span>
            <ark-accordion-wrapper (arkToggle)="on('inner', $event)">
              <ark-accordion-item-wrapper heading="Seção B" value="b"><p>B</p></ark-accordion-item-wrapper>
            </ark-accordion-wrapper>
          </ark-accordion-item-wrapper>
        </ark-accordion-wrapper>`
    })(AccordionEventsHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectOwnAccordionEvents(canvasElement.lastElementChild as HTMLElement, host.log);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

// ark-tab-panel pelo wrapper: painéis depois da faixa, ligados e trocados pela aba (tab-panels-wrapper.ts).
export const TabPanels = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkTabsComponent, ArkTabComponent, ArkTabPanelComponent],
      template: `
        <ark-tabs-wrapper label="Seções">
          <ark-tab-wrapper value="t1">Um</ark-tab-wrapper>
          <ark-tab-wrapper value="t2">Dois</ark-tab-wrapper>
        </ark-tabs-wrapper>
        <ark-tab-panel-wrapper value="t1">Painel um</ark-tab-panel-wrapper>
        <ark-tab-panel-wrapper value="t2"><button type="button">Ação</button></ark-tab-panel-wrapper>`
    })(class {});

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectTabPanelsWrapper(canvasElement.lastElementChild as HTMLElement);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

// O Angular grava os atributos da faixa antes dos atributos das abas fixas no template: o `value` do app vale mesmo assim,
// na raiz e num bloco que entra depois, e nenhum (changed) vazio apaga o estado.
class TabsInitialValueHost {
  open = false;
  active = "b";
  events: string[] = [];
}

export const TabsInitialValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const scene = `
      <section>
        <ark-tabs-wrapper label="Um" [value]="active"
          (changed)="events.push('change ' + $event.detail.value); active = $event.detail.value">
          <ark-tab-wrapper value="a">A</ark-tab-wrapper>
          <ark-tab-wrapper value="b">B</ark-tab-wrapper>
          <ark-tab-wrapper value="c">C</ark-tab-wrapper>
        </ark-tabs-wrapper>
        <ark-tab-panel-wrapper value="a">Painel A</ark-tab-panel-wrapper>
        <ark-tab-panel-wrapper value="b">Painel B</ark-tab-panel-wrapper>
        <ark-tab-panel-wrapper value="c">Painel C</ark-tab-panel-wrapper>
      </section>
      <section>
        <ark-tabs-wrapper label="Dois" (changed)="events.push('sem value ' + $event.detail.value)">
          <ark-tab-wrapper value="a">A</ark-tab-wrapper>
          <ark-tab-wrapper value="b">B</ark-tab-wrapper>
        </ark-tabs-wrapper>
        <ark-tab-panel-wrapper value="a">Painel A</ark-tab-panel-wrapper>
        <ark-tab-panel-wrapper value="b">Painel B</ark-tab-panel-wrapper>
      </section>`;
    const Host = Component({
      standalone: true,
      imports: [ArkTabsComponent, ArkTabComponent, ArkTabPanelComponent],
      template: `${scene} @if (open) { ${scene} }`
    })(TabsInitialValueHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    const expectActive = async (section: Element, value: string): Promise<void> => {
      const values = (selector: string) =>
        Array.from(section.querySelectorAll(selector)).map((el) => el.getAttribute("value"));
      await waitFor(() => expect(values("ark-tab[selected]")).toEqual([value]));
      await waitFor(() => expect(values("ark-tab-panel:not([hidden])")).toEqual([value]));
      await expect(section.querySelector("ark-tabs")).toHaveAttribute("value", value);
    };
    const sections = canvasElement.getElementsByTagName("section");
    await expectActive(sections[0], "b");
    await expectActive(sections[1], "a");
    host.open = true;
    detect();
    await expectActive(sections[2], "b");
    await expectActive(sections[3], "a");
    await expect(host.events).toEqual([]);
    await expect(host.active).toBe("b");
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

// ark-timeline pelo wrapper: lista, itens, data e o último marcado (timeline-wrapper.ts).
export const Timeline = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkTimelineComponent, ArkTimelineItemComponent],
      template: `
        <ark-timeline-wrapper orientation="horizontal">
          <ark-timeline-item-wrapper heading="Concluiu" datetime="2026-11-20" intent="success">Seis lições</ark-timeline-item-wrapper>
          <ark-timeline-item-wrapper heading="Começou"></ark-timeline-item-wrapper>
        </ark-timeline-wrapper>`
    })(class {});

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectTimelineWrapper(canvasElement.lastElementChild as HTMLElement);
    ref.destroy();
    app.destroy();
  }
};

class StepperHost {
  log: string[] = [];
  onChange(event: Event): void {
    this.log.push(`change:${(event as CustomEvent<{ value: number }>).detail.value}`);
  }
}

// ark-stepper pelo wrapper: passos, controles e o (changed) só do próprio indicador (stepper-wrapper.ts).
export const Stepper = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkStepperComponent, ArkStepComponent],
      template: `
        <ark-stepper-wrapper label="Lição" [controls]="true" lang="en" (changed)="onChange($event)">
          <ark-step-wrapper label="Região"></ark-step-wrapper>
          <ark-step-wrapper label="AZs"><label><input type="checkbox" />Revisar</label></ark-step-wrapper>
          <ark-step-wrapper label="VPC"></ark-step-wrapper>
        </ark-stepper-wrapper>`
    })(StepperHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectStepperWrapper(canvasElement.lastElementChild as HTMLElement, host.log);
    ref.destroy();
    app.destroy();
  }
};

class SliderHost {
  log: string[] = [];
  format = formatPercent;
  marks = [0, 50, 100];
  onChange(event: Event): void {
    this.log.push(`change:${(event as CustomEvent<{ value?: number }>).detail.value}`);
  }
}

// ark-slider pelo wrapper: nome, marcas, format pela propriedade e o (change) nativo do host (slider-wrapper.ts).
export const Slider = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkSliderComponent],
      template: `
        <ark-slider-wrapper label="Volume" [value]="30" [marks]="marks" [format]="format"
          (change)="onChange($event)"></ark-slider-wrapper>`
    })(SliderHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectSliderWrapper(canvasElement.lastElementChild as HTMLElement, host.log);
    ref.destroy();
    app.destroy();
  }
};

class TimerHost {
  log: string[] = [];
  onTick(event: Event): void {
    this.log.push(`tick:${(event as CustomEvent<{ seconds: number }>).detail.seconds}`);
  }
}

// ark-timer pelo wrapper: regressiva curta com (arkTick) e (arkExpire) (timer-wrapper.ts).
export const Timer = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkTimerComponent],
      template: `
        <ark-timer-wrapper label="Desafio" [duration]="2" [running]="true"
          (arkTick)="onTick($event)" (arkExpire)="log.push('expire')"></ark-timer-wrapper>
        <ark-timer-wrapper label="Prova" deadline="2026-01-01T00:00:00Z" [running]="true"
          (arkExpire)="log.push('late')"></ark-timer-wrapper>`
    })(TimerHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectTimerWrapper(canvasElement.lastElementChild as HTMLElement, host.log);
    ref.destroy();
    app.destroy();
  }
};

class OtpHost {
  log: string[] = [];
  onComplete(event: Event): void {
    this.log.push(`complete:${(event as CustomEvent<{ value: string }>).detail.value}`);
  }
}

// ark-otp-input pelo wrapper: campo único com one-time-code e o (arkComplete) (otp-wrapper.ts).
export const OtpInput = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkOtpInputComponent],
      template: `<ark-otp-input-wrapper label="Código" [length]="4" (arkComplete)="onComplete($event)"></ark-otp-input-wrapper>`
    })(OtpHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectOtpWrapper(canvasElement.lastElementChild as HTMLElement, host.log);
    ref.destroy();
    app.destroy();
  }
};

class FieldStateHost {
  options = COMBOBOX_OPTIONS;
  message: string | undefined = FIELD_STATE_MESSAGE;
}

/** Os atributos do estado no template; o interruptor não tem a marca de obrigatório. */
const fieldState = (label: string): string => `
  label="${label}"
  [required]="!!message"
  ${label === "ark-switch" ? "" : '[requiredMark]="!!message"'}
  [error]="!!message"
  [errorMessage]="message"
  [announceError]="!!message"
  [ariaDescribedby]="message ? 'estado-nota' : undefined"
  [ariaLabelledby]="message ? undefined : 'estado-nota'"`;

// O estado dos campos pelos wrappers: obrigatório com a marca, erro com a mensagem, anúncio, e o nome e a descrição que
// o app aponta, em cada campo (field-state-wrapper.ts).
export const FieldState = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkInputComponent,
        ArkTextareaComponent,
        ArkSelectComponent,
        ArkComboboxComponent,
        ArkDatepickerComponent,
        ArkFileInputComponent,
        ArkOtpInputComponent,
        ArkCheckboxComponent,
        ArkSwitchComponent,
        ArkRadioGroupComponent,
        ArkRadioComponent
      ],
      template: `
        <form>
          <p id="estado-nota">Nota da página.</p>
          <ark-input-wrapper ${fieldState("ark-input")}></ark-input-wrapper>
          <ark-textarea-wrapper ${fieldState("ark-textarea")}></ark-textarea-wrapper>
          <ark-select-wrapper ${fieldState("ark-select")} [options]="options"></ark-select-wrapper>
          <ark-combobox-wrapper ${fieldState("ark-combobox")} [options]="options"></ark-combobox-wrapper>
          <ark-datepicker-wrapper ${fieldState("ark-datepicker")} mode="date" [input]="true"></ark-datepicker-wrapper>
          <ark-file-input-wrapper ${fieldState("ark-file-input")}></ark-file-input-wrapper>
          <ark-otp-input-wrapper ${fieldState("ark-otp-input")}></ark-otp-input-wrapper>
          <ark-checkbox-wrapper ${fieldState("ark-checkbox")}></ark-checkbox-wrapper>
          <ark-switch-wrapper ${fieldState("ark-switch")}></ark-switch-wrapper>
          <ark-radio-group-wrapper ${fieldState("ark-radio-group")}>
            <ark-radio-wrapper label="Alfa"></ark-radio-wrapper>
          </ark-radio-group-wrapper>
        </form>`
    })(FieldStateHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectFieldStateWrapper(canvasElement.lastElementChild as HTMLElement, (message) => {
      host.message = message;
      detect();
    });
    ref.destroy();

    // Num componente de rota os atributos só chegam na detecção de mudanças seguinte, em outra tarefa: o erro que veio
    // com o campo também não é dito, porque o wrapper grava o `announce-error` depois da mensagem.
    const hostElement = document.createElement("div");
    canvasElement.append(hostElement);
    const routed = createComponent(Host, { environmentInjector: app.injector, hostElement });
    app.attachView(routed.hostView);
    await Promise.resolve();
    await expect(hostElement.querySelector("ark-input")?.hasAttribute("error-message")).toBe(false);
    await expectFieldStateWrapper(hostElement, (message) => {
      routed.instance.message = message;
      routed.changeDetectorRef.detectChanges();
    });
    await expect(errors).toEqual([]);
    routed.destroy();
    app.destroy();
  }
};

class ComboboxHost {
  log: string[] = [];
  options = COMBOBOX_OPTIONS;
  onChange(event: Event): void {
    this.log.push(`change:${(event as CustomEvent<{ value: string }>).detail.value}`);
  }
  onQuery(event: Event): void {
    this.log.push(`query:${(event as CustomEvent<{ query: string }>).detail.query}`);
  }
}

// ark-combobox pelo wrapper: opções, value, nome acessível, ark-query e change (conferência em combobox-wrapper.ts).
export const Combobox = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkComboboxComponent],
      template: `
        <ark-combobox-wrapper label="Pessoa" [options]="options" value="ana"
          (changed)="onChange($event)" (arkQuery)="onQuery($event)"></ark-combobox-wrapper>`
    })(ComboboxHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectComboboxWrapper(canvasElement.lastElementChild as HTMLElement, host.log);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class BreadcrumbHost {
  log: string[] = [];
  onNavigate(event: Event): void {
    this.log.push(`navigate:${(event as CustomEvent<{ href: string }>).detail.href}`);
    event.preventDefault();
  }
}

// ark-breadcrumb pelo wrapper: o (arkNavigate) recebe só o ark-navigate dos próprios itens (breadcrumb-wrapper.ts).
export const Breadcrumb = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkBreadcrumbComponent, ArkBreadcrumbItemComponent, ArkButtonComponent],
      template: `
        <ark-breadcrumb-wrapper label="Trilha" (arkNavigate)="onNavigate($event)">
          <ark-breadcrumb-item-wrapper href="#inicio">Início</ark-breadcrumb-item-wrapper>
          <ark-breadcrumb-item-wrapper href="#docs">Docs</ark-breadcrumb-item-wrapper>
          <ark-breadcrumb-item-wrapper>Atual <ark-button-wrapper href="#botao" size="xs">Botão</ark-button-wrapper></ark-breadcrumb-item-wrapper>
        </ark-breadcrumb-wrapper>`
    })(BreadcrumbHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectBreadcrumbWrapper(canvasElement.lastElementChild as HTMLElement, host.log);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class OptInAttributesHost {
  rows = OPT_IN_ROWS;
  columns = OPT_IN_COLUMNS;
  rejects: string[] = [];
  onReject(event: Event): void {
    this.rejects.push(rejectEntry(event));
  }
}

// Atributos opt-in da 1.10.0 pelos wrappers: cada prop nova chega ao elemento (conferência comum em
// opt-in-attributes.ts, a mesma cena nos três frameworks).
export const OptInAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkTextareaComponent,
        ArkSwitchComponent,
        ArkDataViewComponent,
        ArkButtonComponent,
        ArkDatepickerComponent,
        ArkFileInputComponent
      ],
      template: `
        <ark-textarea-wrapper label="Notas" [autosize]="true" [maxRows]="4"></ark-textarea-wrapper>
        <ark-switch-wrapper labelPosition="start" helper="Um resumo por dia.">Resumo</ark-switch-wrapper>
        <ark-data-view-wrapper view="table" [rows]="rows" [columns]="columns"></ark-data-view-wrapper>
        <ark-button-wrapper [softDisabled]="true">Executar</ark-button-wrapper>
        <ark-datepicker-wrapper [input]="true" mode="date" label="Prazo" [required]="true" errorMessage="Obrigatório"
          size="sm" [fullWidth]="true"></ark-datepicker-wrapper>
        <ark-file-input-wrapper accept=".png" [strictAccept]="true" [maxSize]="1024" [transient]="true" [multiple]="true"
          (arkReject)="onReject($event)"></ark-file-input-wrapper>`
    })(OptInAttributesHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectOptInAttributes(canvasElement, host.rejects);
    ref.destroy();
    app.destroy();
  }
};

class DatepickerRefusedHost {
  scene = REFUSED_PROPS;
  refused: RefusedLog = [];
}

// O texto recusado do campo de data chega ao output do wrapper e, com `keepInvalid`, fica no campo (conferência comum em
// datepicker-refused-wrapper.ts).
export const DatepickerRefusedText = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkDatepickerComponent],
      template: `
        <ark-datepicker-wrapper [input]="scene.input" [mode]="scene.mode" [lang]="scene.lang" [label]="scene.label"
          [max]="scene.max" [keepInvalid]="scene.keepInvalid" (arkInvalid)="refused.push($event)"></ark-datepicker-wrapper>`
    })(DatepickerRefusedHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expectDatepickerRefusedWrapper(canvasElement, host.refused);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class MoreOptInAttributesHost {
  log: string[] = [];
  onRemove(): void {
    this.log.push("remove");
  }
  onNavigate(event: Event): void {
    event.preventDefault();
    this.log.push(`card:${(event as CustomEvent<{ href: string }>).detail.href}`);
  }
}

// Recursos opt-in da 1.10.0 em elementos existentes, pelos wrappers (conferência comum em more-opt-in-attributes.ts).
export const MoreOptInAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkToggleGroupComponent,
        ArkToggleComponent,
        ArkRadioGroupComponent,
        ArkRadioComponent,
        ArkCheckboxComponent,
        ArkCardComponent,
        ArkButtonComponent,
        ArkProgressComponent,
        ArkBadgeComponent,
        ArkBreadcrumbComponent,
        ArkBreadcrumbItemComponent
      ],
      template: `
        <ark-toggle-group-wrapper orientation="vertical">
          <ark-toggle-wrapper value="a">A</ark-toggle-wrapper>
          <ark-toggle-wrapper value="b">Semana inteira</ark-toggle-wrapper>
          <ark-toggle-wrapper value="c">C</ark-toggle-wrapper>
        </ark-toggle-group-wrapper>
        <ark-radio-group-wrapper label="Plano" variant="card">
          <ark-radio-wrapper value="basico" helper="Um projeto.">Básico</ark-radio-wrapper>
          <ark-radio-wrapper value="time" helper="Até 10 pessoas.">Time</ark-radio-wrapper>
        </ark-radio-group-wrapper>
        <ark-checkbox-wrapper variant="card" helper="Toda segunda-feira.">Resumo</ark-checkbox-wrapper>
        <ark-card-wrapper heading="Detalhe" href="#detalhe" (arkNavigate)="onNavigate($event)">
          <div slot="media" style="height: 2rem"></div>
          Corpo
          <ark-button-wrapper slot="actions" href="#interno">Abrir</ark-button-wrapper>
        </ark-card-wrapper>
        <ark-progress-wrapper variant="ring" [value]="40" [showValue]="true" lang="pt"></ark-progress-wrapper>
        <ark-progress-wrapper [segments]="4" [value]="2" [max]="4" localeJson='{"progress":"Etapas"}'></ark-progress-wrapper>
        <ark-badge-wrapper [removable]="true" (arkRemove)="onRemove()">Tag</ark-badge-wrapper>
        <ark-breadcrumb-wrapper separator="slash">
          <ark-breadcrumb-item-wrapper href="#a">A</ark-breadcrumb-item-wrapper>
          <ark-breadcrumb-item-wrapper>B</ark-breadcrumb-item-wrapper>
        </ark-breadcrumb-wrapper>`
    })(MoreOptInAttributesHost);

    const { app, ref, host } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectMoreOptInAttributes(canvasElement, host.log);
    // No grupo vertical todo item fica da largura do maior, também com o elemento do wrapper entre ele e o grupo.
    const toggles = Array.from(canvasElement.querySelectorAll("ark-toggle"));
    const [short, long, other] = toggles.map((toggle) => Math.round(toggle.getBoundingClientRect().width));
    await expect([short, other]).toEqual([long, long]);
    ref.destroy();
    app.destroy();
  }
};

class ChipGroupHost {
  count = 1;
}

// variant="chip" pelo wrapper: o grupo grava a variante nos itens e ela sobrevive a uma nova detecção de mudanças
// (chip-group-wrapper.ts).
export const ChipGroup = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkToggleGroupComponent, ArkToggleComponent],
      template: `
        <ark-toggle-group-wrapper variant="chip" [multiple]="true">
          <ark-toggle-wrapper value="design">Design</ark-toggle-wrapper>
          <ark-toggle-wrapper value="codigo">Código {{ count }}</ark-toggle-wrapper>
        </ark-toggle-group-wrapper>
        <ark-toggle-wrapper variant="chip" value="solto">Solto</ark-toggle-wrapper>`
    })(ChipGroupHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectChipGroupWrapper(canvasElement.lastElementChild as HTMLElement, () => {
      host.count = 2;
      detect();
    });
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class AccordionAnimatedHost {
  count = 1;
}

// animated do accordion pelo wrapper: o accordion grava o atributo nas seções e ele sobrevive a uma nova detecção de
// mudanças (accordion-animated-wrapper.ts).
export const AccordionAnimated = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkAccordionComponent, ArkAccordionItemComponent],
      template: `
        <div style="--ark-duration-default: 60s">
          <ark-accordion-wrapper [animated]="true">
            <ark-accordion-item-wrapper heading="Conta" value="conta" [open]="true"><p>Nome</p></ark-accordion-item-wrapper>
            <ark-accordion-item-wrapper [heading]="'Avisos ' + count" value="avisos"><p>E-mail</p></ark-accordion-item-wrapper>
          </ark-accordion-wrapper>
          <ark-accordion-item-wrapper heading="Detalhes" value="detalhes" [animated]="true" [open]="true"><p>Três itens</p></ark-accordion-item-wrapper>
        </div>`
    })(AccordionAnimatedHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectAccordionAnimatedWrapper(canvasElement.lastElementChild as HTMLElement, () => {
      host.count = 2;
      detect();
    });
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class FormNameHost {
  colors = [
    { name: "Grafite", value: "#111111" },
    { name: "Carvão", value: "#222222" }
  ];
}

// name dos seletores desenhados pelo wrapper: a escolha entra no FormData do formulário (form-name-wrapper.ts).
export const FormName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkToggleGroupComponent, ArkToggleComponent, ArkShapePickerComponent, ArkColorSwatchesComponent],
      template: `
        <form>
          <ark-toggle-group-wrapper name="filtros" [multiple]="true" value="a,b">
            <ark-toggle-wrapper value="a">A</ark-toggle-wrapper>
            <ark-toggle-wrapper value="b">B</ark-toggle-wrapper>
            <ark-toggle-wrapper value="c">C</ark-toggle-wrapper>
          </ark-toggle-group-wrapper>
          <ark-shape-picker-wrapper name="forma" value="circle"></ark-shape-picker-wrapper>
          <ark-color-swatches-wrapper name="cor" value="#111111" [colors]="colors"></ark-color-swatches-wrapper>
        </form>`
    })(FormNameHost);

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectFormNameWrapper(canvasElement.lastElementChild as HTMLElement);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class FormDefaultsHost {}

// defaultChecked e defaultValue pelos wrappers Angular (property binding): chegam ao elemento e valem no reset
// (form-default-wrapper.ts).
export const FormDefaults = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkCheckboxComponent, ArkToggleGroupComponent, ArkToggleComponent],
      template: `
        <form>
          <ark-checkbox-wrapper name="aceite" label="Aceito" [defaultChecked]="true"></ark-checkbox-wrapper>
          <ark-toggle-group-wrapper name="vista" value="lista" defaultValue="grade" ariaLabel="Vista">
            <ark-toggle-wrapper value="lista">Lista</ark-toggle-wrapper>
            <ark-toggle-wrapper value="grade">Grade</ark-toggle-wrapper>
          </ark-toggle-group-wrapper>
        </form>`
    })(FormDefaultsHost);

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectFormDefaultsWrapper(canvasElement.lastElementChild as HTMLElement);
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

const PEOPLE_OPTIONS = [
  { value: "a", label: "Ana" },
  { value: "b", label: "Bia" }
];

class FormResetHost {
  people = PEOPLE_OPTIONS;
  colors = [
    { name: "Grafite", value: "#111111" },
    { name: "Carvão", value: "#222222" }
  ];
}

/** O que o formulário envia. */
const sentBy = (scope: HTMLElement): Record<string, FormDataEntryValue> =>
  Object.fromEntries(new FormData(scope.querySelector("form") as HTMLFormElement));

// `reset` com os 14 controles que têm `name`, sem `defaultChecked` nem `defaultValue`. O Angular insere o elemento vazio e
// grava os atributos depois, e sete deles guardavam esse vazio como o valor inicial. Num componente de rota, que a segunda
// montagem imita, os atributos só chegam na detecção de mudanças seguinte, em outra tarefa.
export const FormResetReturnsInitialValues = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkCheckboxComponent,
        ArkSwitchComponent,
        ArkRadioComponent,
        ArkRadioGroupComponent,
        ArkSliderComponent,
        ArkComboboxComponent,
        ArkDatepickerComponent,
        ArkInputComponent,
        ArkTextareaComponent,
        ArkSelectComponent,
        ArkColorSwatchesComponent,
        ArkShapePickerComponent,
        ArkToggleGroupComponent,
        ArkToggleComponent,
        ArkOtpInputComponent
      ],
      template: `
        <form>
          <ark-checkbox-wrapper name="aceite" value="sim" label="Aceito" [checked]="true"></ark-checkbox-wrapper>
          <ark-switch-wrapper name="avisos" value="sim" label="Avisos" [checked]="true"></ark-switch-wrapper>
          <ark-radio-wrapper name="plano" value="a" label="Plano A" [checked]="true"></ark-radio-wrapper>
          <ark-radio-wrapper name="plano" value="b" label="Plano B"></ark-radio-wrapper>
          <ark-radio-group-wrapper name="envio" value="b" label="Envio">
            <ark-radio-wrapper value="a" label="Retirar"></ark-radio-wrapper>
            <ark-radio-wrapper value="b" label="Entregar"></ark-radio-wrapper>
          </ark-radio-group-wrapper>
          <ark-slider-wrapper name="volume" value="30" label="Volume"></ark-slider-wrapper>
          <ark-combobox-wrapper name="pessoa" value="b" label="Pessoa" [options]="people"></ark-combobox-wrapper>
          <ark-datepicker-wrapper name="dia" value="2026-12-10" label="Dia" mode="date" [input]="true"></ark-datepicker-wrapper>
          <ark-input-wrapper name="nome" value="Ana" label="Nome"></ark-input-wrapper>
          <ark-textarea-wrapper name="notas" value="Primeira" label="Notas"></ark-textarea-wrapper>
          <ark-select-wrapper name="chefe" value="b" label="Chefe" [options]="people"></ark-select-wrapper>
          <ark-color-swatches-wrapper name="cor" value="#111111" label="Cor" [colors]="colors"></ark-color-swatches-wrapper>
          <ark-shape-picker-wrapper name="forma" value="circle" label="Forma"></ark-shape-picker-wrapper>
          <ark-toggle-group-wrapper name="vista" value="lista">
            <ark-toggle-wrapper value="lista">Lista</ark-toggle-wrapper>
            <ark-toggle-wrapper value="grade">Grade</ark-toggle-wrapper>
          </ark-toggle-group-wrapper>
          <ark-otp-input-wrapper name="codigo" value="123456" label="Código"></ark-otp-input-wrapper>
        </form>`
    })(FormResetHost);
    const initial = {
      aceite: "sim",
      avisos: "sim",
      plano: "a",
      envio: "b",
      volume: "30",
      pessoa: "b",
      dia: "2026-12-10",
      nome: "Ana",
      notas: "Primeira",
      chefe: "b",
      cor: "#111111",
      forma: "circle",
      vista: "lista",
      codigo: "123456"
    };
    // Outro valor em cada controle: a caixa e o switch desmarcados saem do envio. Nos campos de texto e no select, no campo
    // de dentro, como quem digita.
    const changes: Array<[selector: string, change: Record<string, unknown>]> = [
      ["ark-checkbox", { checked: false }],
      ["ark-switch", { checked: false }],
      ['ark-radio[name="plano"][value="b"]', { checked: true }],
      ["ark-radio-group", { value: "a" }],
      ["ark-slider", { value: 70 }],
      ["ark-combobox", { value: "a" }],
      ["ark-datepicker", { value: "2026-01-05" }],
      ['ark-input[name="nome"] input', { value: "Bia" }],
      ["ark-textarea textarea", { value: "Segunda" }],
      ["ark-select select", { value: "a" }],
      ["ark-color-swatches", { value: "#222222" }],
      ["ark-shape-picker", { value: "square" }],
      ["ark-toggle-group", { value: "grade" }],
      ["ark-otp-input", { value: "654321" }]
    ];
    const expectReset = async (scope: HTMLElement): Promise<void> => {
      await waitFor(() => expect(sentBy(scope)).toEqual(initial));
      for (const [selector, change] of changes) Object.assign(scope.querySelector(selector) as HTMLElement, change);
      await expect(sentBy(scope)).toEqual({
        plano: "b",
        envio: "a",
        volume: "70",
        pessoa: "a",
        dia: "2026-01-05",
        nome: "Bia",
        notas: "Segunda",
        chefe: "a",
        cor: "#222222",
        forma: "square",
        vista: "grade",
        codigo: "654321"
      });
      (scope.querySelector("form") as HTMLFormElement).reset();
      // O código de uso único esvazia no `reset`, por decisão documentada.
      await waitFor(() => expect(sentBy(scope)).toEqual({ ...initial, codigo: "" }));
    };

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectReset(canvasElement.lastElementChild as HTMLElement);

    const hostElement = document.createElement("div");
    canvasElement.append(hostElement);
    const routed = createComponent(Host, { environmentInjector: app.injector, hostElement });
    app.attachView(routed.hostView);
    await Promise.resolve();
    await expect(hostElement.querySelector("ark-checkbox")?.hasAttribute("name")).toBe(false);
    await expectReset(hostElement);
    await expect(errors).toEqual([]);
    routed.destroy();
    ref.destroy();
    app.destroy();
  }
};

class FormResetHandlerHost {
  people = PEOPLE_OPTIONS;
  aceite = true;
  avisos = false;
  envio: string | undefined = "b";
  volume = "30";
  pessoa: string | undefined = "b";
  dia = "2026-12-10";

  /** O próximo registro, gravado no `reset`: uns campos mudam e outros esvaziam. */
  next(): void {
    this.aceite = false;
    this.avisos = true;
    this.envio = undefined;
    this.volume = "70";
    this.pessoa = undefined;
    this.dia = "2026-01-05";
  }
}

// Um componente que troca o próprio estado no `(reset)`: o que o Angular grava a partir dali fica, e o controle não volta ao
// inicial por cima.
export const FormResetHandlerKeepsNewValues = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [
        ArkCheckboxComponent,
        ArkSwitchComponent,
        ArkRadioComponent,
        ArkRadioGroupComponent,
        ArkSliderComponent,
        ArkComboboxComponent,
        ArkDatepickerComponent
      ],
      template: `
        <form (reset)="next()">
          <ark-checkbox-wrapper name="aceite" value="sim" label="Aceito" [checked]="aceite"></ark-checkbox-wrapper>
          <ark-switch-wrapper name="avisos" value="sim" label="Avisos" [checked]="avisos"></ark-switch-wrapper>
          <ark-radio-group-wrapper name="envio" label="Envio" [value]="envio">
            <ark-radio-wrapper value="a" label="Retirar"></ark-radio-wrapper>
            <ark-radio-wrapper value="b" label="Entregar"></ark-radio-wrapper>
          </ark-radio-group-wrapper>
          <ark-slider-wrapper name="volume" label="Volume" [value]="volume"></ark-slider-wrapper>
          <ark-combobox-wrapper name="pessoa" label="Pessoa" [value]="pessoa" [options]="people"></ark-combobox-wrapper>
          <ark-datepicker-wrapper name="dia" label="Dia" mode="date" [input]="true" [value]="dia"></ark-datepicker-wrapper>
        </form>`
    })(FormResetHandlerHost);

    const { app, ref } = await mount(canvasElement, Host, errors);
    const scope = canvasElement.lastElementChild as HTMLElement;
    await waitFor(() =>
      expect(sentBy(scope)).toEqual({ aceite: "sim", envio: "b", volume: "30", pessoa: "b", dia: "2026-12-10" })
    );
    (scope.querySelector("form") as HTMLFormElement).reset();
    await waitFor(() => expect(scope.querySelector("ark-switch")?.hasAttribute("checked")).toBe(true));
    // Depois das respostas ao `reset`, que são adiadas.
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(sentBy(scope)).toEqual({ avisos: "sim", volume: "70", pessoa: "", dia: "2026-01-05" });
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class ChartCoreHost {
  option = CHART_CORE_OPTION;
}

// Entrada secundária @tooark/angular/chart-core: o mesmo wrapper sem o registro (o app registra com o ECharts dele);
// option, tabela, idioma e nome chegam ao elemento como no de @tooark/angular/chart (chart-core-wrapper.ts).
export const ChartCore = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkChartCoreComponent],
      template: `
        <ark-chart-wrapper [option]="option" table="sr-only" lang="pt" localeJson='{"category":"Mês"}' ariaLabel="Vendas" height="160px"></ark-chart-wrapper>`
    })(ChartCoreHost);

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectChartCoreWrapper(canvasElement.lastElementChild as HTMLElement);
    ref.destroy();
    app.destroy();
  }
};

class PageNamesHost {
  chart = { ...CHART_CORE_OPTION, aria: { enabled: true } };
  spec = SAMPLE_SPEC;
  note: string | undefined;
}

// Nome e descrição tirados de um texto da página, no gráfico e no diagrama. Com a entrada vazia fica a descrição que o
// componente gera: o Angular tira o atributo ao montar, e ela ia junto.
export const NamesFromThePage = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkChartComponent, ArkDiagramComponent],
      template: `
        <h2 id="angular-vendas">Vendas do mês</h2>
        <h2 id="angular-rede">Rede da loja</h2>
        <p id="angular-nota">Dados de janeiro.</p>
        <ark-chart-wrapper [option]="chart" ariaLabelledby="angular-vendas" [ariaDescribedby]="note" height="160px"></ark-chart-wrapper>
        <ark-diagram-wrapper [spec]="spec" ariaLabelledby="angular-rede" [ariaDescribedby]="note" lang="pt"></ark-diagram-wrapper>`
    })(PageNamesHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    const chart = canvasElement.querySelector("ark-chart") as HTMLElement;
    const diagram = canvasElement.querySelector("ark-diagram") as HTMLElement;
    await expect(chart).toHaveAccessibleName("Vendas do mês");
    await expect(diagram).toHaveAccessibleName("Rede da loja");
    const described = (el: HTMLElement) => document.getElementById(el.getAttribute("aria-describedby") ?? "");
    const generated = async () => {
      for (const el of [chart, diagram]) {
        await waitFor(() => expect(described(el)?.textContent).not.toBeFalsy());
        await expect(el.contains(described(el))).toBe(true);
      }
    };
    await generated();
    host.note = "angular-nota";
    detect();
    await expect(chart).toHaveAccessibleDescription("Dados de janeiro.");
    await expect(diagram).toHaveAccessibleDescription("Dados de janeiro.");
    host.note = undefined;
    detect();
    await generated();
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};

class RowIntentHost {
  rows = ROW_INTENT_ROWS;
  columns = ROW_INTENT_COLUMNS;
  intent = rowIntentOf;
  label = rowIntentLabelOf;
}

// rowIntent e rowIntentLabel pelo wrapper Angular (property binding): as funções chegam ao elemento como propriedades
// (row-intent-wrapper.ts).
export const RowIntent = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkDataViewComponent],
      template: `
        <ark-data-view-wrapper view="table" [noViewSelector]="true" [rows]="rows" [columns]="columns" [rowIntent]="intent" [rowIntentLabel]="label"></ark-data-view-wrapper>`
    })(RowIntentHost);

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectRowIntentWrapper(canvasElement.lastElementChild as HTMLElement);
    ref.destroy();
    app.destroy();
  }
};

class CodeBlockHost {
  code = CODE_BLOCK_SOURCE;
  highlight = codeBlockHighlight;
}

// ark-code-block pelo wrapper Angular: atributos e o realçador como propriedade (code-block-wrapper.ts).
export const CodeBlock = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkCodeBlockComponent],
      template: `
        <ark-code-block-wrapper [code]="code" language="json" filename="a.json" [lineNumbers]="true" highlightLines="2" [copy]="true" [highlight]="highlight"></ark-code-block-wrapper>`
    })(CodeBlockHost);

    const { app, ref } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectCodeBlockWrapper(canvasElement.lastElementChild as HTMLElement);
    ref.destroy();
    app.destroy();
  }
};

class DiagramHost {
  step = 1;
  selected: string | null = null;
  selectedEdge: string | null = null;
  log: string[] = [];
  spec = SAMPLE_SPEC;
  get highlight() {
    return SAMPLE_STEPS[this.step];
  }
  onSelect(event: CustomEvent<{ id: string | null; kind: string | null }>): void {
    this.log.push(`select:${event.detail.kind}:${event.detail.id}`);
    this.selected = event.detail.kind === "node" ? event.detail.id : null;
    this.selectedEdge = event.detail.kind === "edge" ? event.detail.id : null;
  }
  onHover(event: CustomEvent<{ id: string | null; kind: string | null }>): void {
    this.log.push(`hover:${event.detail.kind}:${event.detail.id}`);
  }
}

// O wrapper da entrada secundária diagram: objetos pela propriedade (o `spec` não é reatribuído numa nova detecção),
// seleção pelo estado do componente e só os eventos do próprio elemento (diagram-wrapper.ts).
export const Diagram = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const Host = Component({
      standalone: true,
      imports: [ArkDiagramComponent],
      template: `
        <ark-diagram-wrapper
          [spec]="spec"
          [highlight]="highlight"
          [interactive]="true"
          [selectableEdges]="true"
          edgeRouting="orthogonal"
          [selected]="selected"
          [selectedEdge]="selectedEdge"
          ariaLabel="Rede"
          lang="pt"
          testid="rede"
          (arkSelect)="onSelect($event)"
          (arkHover)="onHover($event)"></ark-diagram-wrapper>`
    })(DiagramHost);

    const { app, ref, host, detect } = await mount(canvasElement, Host, errors);
    await expect(errors).toEqual([]);
    await expectDiagramWrapper(canvasElement.lastElementChild as HTMLElement, host.log, () => {
      host.step = 2;
      detect();
    });
    await expect(errors).toEqual([]);
    ref.destroy();
    app.destroy();
  }
};
