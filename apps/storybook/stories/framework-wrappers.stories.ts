import {
  type ArkAccordionToggleDetail,
  type ArkDataViewColumn,
  type ArkDataViewQueryChangeDetail,
  type ArkDataViewRowClickDetail,
  type ArkDataViewSelectionChangeDetail,
  type ArkDatepickerInvalidDetail,
  type ArkKvRow,
  type ArkKvValueField,
  type ArkMarkShape,
  type ArkPageChangeDetail,
  type ArkSchedulerEvent,
  resolveLocale,
  setArkLocale,
  toast
} from "@tooark/core";
import {
  ArkAccordion as ReactArkAccordion,
  ArkAccordionItem as ReactArkAccordionItem,
  ArkBadge as ReactArkBadge,
  ArkBreadcrumb as ReactArkBreadcrumb,
  ArkBreadcrumbItem as ReactArkBreadcrumbItem,
  ArkButton as ReactArkButton,
  ArkButtonGroup as ReactArkButtonGroup,
  ArkCalendar as ReactArkCalendar,
  ArkCard as ReactArkCard,
  ArkCarousel as ReactArkCarousel,
  ArkCheckbox as ReactArkCheckbox,
  ArkClock as ReactArkClock,
  ArkCodeBlock as ReactArkCodeBlock,
  ArkColorSwatches as ReactArkColorSwatches,
  ArkCombobox as ReactArkCombobox,
  ArkCommandItem as ReactArkCommandItem,
  ArkCommandPalette as ReactArkCommandPalette,
  ArkDataView as ReactArkDataView,
  ArkDatepicker as ReactArkDatepicker,
  ArkDialog as ReactArkDialog,
  ArkDrawer as ReactArkDrawer,
  ArkEmpty as ReactArkEmpty,
  ArkFileInput as ReactArkFileInput,
  ArkInput as ReactArkInput,
  ArkKvEditor as ReactArkKvEditor,
  ArkMenu as ReactArkMenu,
  ArkMenuGroup as ReactArkMenuGroup,
  ArkMenuItem as ReactArkMenuItem,
  ArkNav as ReactArkNav,
  ArkNavGroup as ReactArkNavGroup,
  ArkNavItem as ReactArkNavItem,
  ArkOtpInput as ReactArkOtpInput,
  ArkPagination as ReactArkPagination,
  ArkPopover as ReactArkPopover,
  ArkProgress as ReactArkProgress,
  ArkRadio as ReactArkRadio,
  ArkRadioGroup as ReactArkRadioGroup,
  ArkScheduler as ReactArkScheduler,
  ArkSelect as ReactArkSelect,
  ArkShapePicker as ReactArkShapePicker,
  ArkSlider as ReactArkSlider,
  ArkSplitPane as ReactArkSplitPane,
  ArkStep as ReactArkStep,
  ArkStepper as ReactArkStepper,
  ArkSwitch as ReactArkSwitch,
  ArkTab as ReactArkTab,
  ArkTabPanel as ReactArkTabPanel,
  ArkTabs as ReactArkTabs,
  ArkTextarea as ReactArkTextarea,
  ArkTime as ReactArkTime,
  ArkTimeline as ReactArkTimeline,
  ArkTimelineItem as ReactArkTimelineItem,
  ArkTimer as ReactArkTimer,
  ArkToaster as ReactArkToaster,
  ArkToggle as ReactArkToggle,
  ArkToggleGroup as ReactArkToggleGroup,
  ArkTree as ReactArkTree,
  ArkTreeItem as ReactArkTreeItem,
  setArkLocale as reactSetArkLocale
} from "@tooark/react";
import { ArkChart as ReactArkChart } from "@tooark/react/chart";
import { ArkChart as ReactArkChartCore } from "@tooark/react/chart-core";
import { ArkCodeEditor as ReactArkCodeEditor } from "@tooark/react/code";
import { ArkDiagram as ReactArkDiagram } from "@tooark/react/diagram";
import { ArkWysiwygEditor as ReactArkWysiwygEditor } from "@tooark/react/wysiwyg";
import {
  type ArkDataViewVueColumn,
  ArkAccordion as VueArkAccordion,
  ArkAccordionItem as VueArkAccordionItem,
  ArkBadge as VueArkBadge,
  ArkBreadcrumb as VueArkBreadcrumb,
  ArkBreadcrumbItem as VueArkBreadcrumbItem,
  ArkButton as VueArkButton,
  ArkButtonGroup as VueArkButtonGroup,
  ArkCalendar as VueArkCalendar,
  ArkCard as VueArkCard,
  ArkCarousel as VueArkCarousel,
  ArkCheckbox as VueArkCheckbox,
  ArkClock as VueArkClock,
  ArkCodeBlock as VueArkCodeBlock,
  ArkColorSwatches as VueArkColorSwatches,
  ArkCombobox as VueArkCombobox,
  ArkCommandItem as VueArkCommandItem,
  ArkCommandPalette as VueArkCommandPalette,
  ArkDataView as VueArkDataView,
  ArkDatepicker as VueArkDatepicker,
  ArkDialog as VueArkDialog,
  ArkDrawer as VueArkDrawer,
  ArkEmpty as VueArkEmpty,
  ArkFileInput as VueArkFileInput,
  ArkInput as VueArkInput,
  ArkKvEditor as VueArkKvEditor,
  ArkMenu as VueArkMenu,
  ArkMenuGroup as VueArkMenuGroup,
  ArkMenuItem as VueArkMenuItem,
  ArkNav as VueArkNav,
  ArkNavGroup as VueArkNavGroup,
  ArkNavItem as VueArkNavItem,
  ArkOtpInput as VueArkOtpInput,
  ArkPagination as VueArkPagination,
  ArkPopover as VueArkPopover,
  ArkProgress as VueArkProgress,
  ArkRadio as VueArkRadio,
  ArkRadioGroup as VueArkRadioGroup,
  ArkScheduler as VueArkScheduler,
  ArkSelect as VueArkSelect,
  ArkShapePicker as VueArkShapePicker,
  ArkSlider as VueArkSlider,
  ArkSplitPane as VueArkSplitPane,
  ArkStep as VueArkStep,
  ArkStepper as VueArkStepper,
  ArkSwitch as VueArkSwitch,
  ArkTab as VueArkTab,
  ArkTabPanel as VueArkTabPanel,
  ArkTabs as VueArkTabs,
  ArkTextarea as VueArkTextarea,
  ArkTime as VueArkTime,
  ArkTimeline as VueArkTimeline,
  ArkTimelineItem as VueArkTimelineItem,
  ArkTimer as VueArkTimer,
  ArkToaster as VueArkToaster,
  ArkToggle as VueArkToggle,
  ArkToggleGroup as VueArkToggleGroup,
  ArkTree as VueArkTree,
  ArkTreeItem as VueArkTreeItem,
  setArkLocale as vueSetArkLocale
} from "@tooark/vue";
import { ArkChart as VueArkChart } from "@tooark/vue/chart";
import { ArkChart as VueArkChartCore } from "@tooark/vue/chart-core";
import { ArkCodeEditor as VueArkCodeEditor } from "@tooark/vue/code";
import { ArkDiagram as VueArkDiagram } from "@tooark/vue/diagram";
import { ArkWysiwygEditor as VueArkWysiwygEditor } from "@tooark/vue/wysiwyg";
import type {
  ArkButton as ArkButtonElement,
  ArkDataView as ArkDataViewElement,
  ArkDialog as ArkDialogElement,
  ArkKvEditor as ArkKvEditorElement,
  ArkPopover as ArkPopoverElement,
  ArkSwitch as ArkSwitchElement
} from "@tooark/web-components";
import { type CSSProperties, createElement, createRef, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { createApp, h, nextTick, ref } from "vue";
import { expectAccordionAnimatedWrapper } from "./accordion-animated-wrapper";
import { expectBreadcrumbWrapper } from "./breadcrumb-wrapper";
import { CHART_CORE_OPTION, expectChartCoreWrapper } from "./chart-core-wrapper";
import { expectChipGroupWrapper } from "./chip-group-wrapper";
import { CODE_BLOCK_SOURCE, codeBlockHighlight, expectCodeBlockWrapper } from "./code-block-wrapper";
import { COMBOBOX_OPTIONS, expectComboboxWrapper } from "./combobox-wrapper";
import { expectDatepickerRefusedWrapper, REFUSED_PROPS } from "./datepicker-refused-wrapper";
import { SAMPLE_SPEC, SAMPLE_STEPS } from "./diagram-sample";
import { expectDiagramWrapper } from "./diagram-wrapper";
import { expectFieldValueWrapper } from "./field-value-wrapper";
import { expectFormDefaultsWrapper } from "./form-default-wrapper";
import { expectFormNameWrapper } from "./form-name-wrapper";
import { expectMoreOptInAttributes } from "./more-opt-in-attributes";
import { moveCaret } from "./move-caret";
import { expectOptInAttributes, OPT_IN_COLUMNS, OPT_IN_ROWS, rejectEntry } from "./opt-in-attributes";
import { expectOtpWrapper } from "./otp-wrapper";
import { expectOwnAccordionEvents, expectOwnContainerEvents, expectOwnOverlayEvents } from "./overlay-events";
import { expectOwnChildAttrs } from "./own-child-attrs";
import { expectPhoneFieldsWrapper } from "./phone-fields-wrapper";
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

// Os wrappers com react-dom e vue de verdade. O preview já registrou os elementos, então cada ark-* nasce "upgraded"
// e os frameworks gravam as props como propriedade: o caminho que o React 19 e o Vue seguem num app real a partir do
// segundo render.
const meta = {
  title: "Integration/Framework Wrappers",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

const EVENT_A: ArkSchedulerEvent = {
  id: "a",
  title: "Planejamento",
  start: "2026-09-15T10:00",
  end: "2026-09-15T11:00"
};
const EVENT_B: ArkSchedulerEvent = {
  id: "b",
  title: "Retrospectiva",
  start: "2026-09-16T14:00",
  end: "2026-09-16T15:00"
};

function mountPoint(canvasElement: HTMLElement): HTMLElement {
  const host = document.createElement("div");
  canvasElement.append(host);
  return host;
}

function reactRoot(canvasElement: HTMLElement, errors: unknown[]): (node: ReactNode) => Root {
  const root = createRoot(mountPoint(canvasElement), {
    onUncaughtError: (error) => errors.push(error),
    onCaughtError: (error) => errors.push(error)
  });
  return (node) => {
    flushSync(() => root.render(node));
    return root;
  };
}

type Ctx = { canvasElement: HTMLElement };

export const ReactSubmitButton = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    let submitted = 0;
    const render = reactRoot(canvasElement, errors);
    const form = (label: string): ReactNode =>
      createElement(
        "form",
        {
          onSubmit: (event: SubmitEvent) => {
            event.preventDefault();
            submitted++;
          }
        },
        createElement(ReactArkButton, { type: "submit", intent: "primary" }, label)
      );

    render(form("Salvar"));
    await expect(errors).toEqual([]);
    const button = canvasElement.querySelector("ark-button") as HTMLElement;
    await expect(button).toHaveAttribute("type", "submit");

    button.click();
    await waitFor(() => expect(submitted).toBe(1));

    // Update depois do mount: o React regrava a prop só quando muda, mas o render não pode lançar.
    render(form("Salvar de novo"));
    await expect(errors).toEqual([]);
  }
};

// O cenário de um formulário de login: React 19, dois ArkInput e um ArkButton de submit; Enter na senha chega ao onSubmit.
export const ReactEnterSubmitsForm = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const submits: string[][] = [];
    const render = reactRoot(canvasElement, errors);
    render(
      createElement(
        "form",
        {
          onSubmit: (event: SubmitEvent) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget as HTMLFormElement);
            submits.push([data.get("user") as string, data.get("pass") as string]);
          }
        },
        createElement(ReactArkInput, {
          key: "user",
          label: "E-mail",
          name: "user",
          type: "email",
          value: "ana@tooark.com"
        }),
        createElement(ReactArkInput, { key: "pass", label: "Senha", name: "pass", type: "password", value: "segredo" }),
        createElement(ReactArkButton, { key: "submit", type: "submit" }, "Entrar")
      )
    );
    await expect(errors).toEqual([]);

    const pass = canvasElement.querySelectorAll<HTMLInputElement>('[data-ark="input"]')[1];
    pass.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(submits).toEqual([["ana@tooark.com", "segredo"]]));
  }
};

export const ReactControlledProps = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const tree = (value: string, events: ArkSchedulerEvent[], open: boolean): ReactNode => [
      createElement(ReactArkDatepicker, { key: "dp", value, mode: "date" }),
      createElement(ReactArkScheduler, { key: "sc", date: "2026-09-15", view: "week", events }),
      createElement("button", { key: "tg", id: "wrapper-menu-trigger", type: "button" }, "Ações"),
      createElement(
        ReactArkMenu,
        { key: "mn", htmlFor: "wrapper-menu-trigger", open },
        createElement(ReactArkMenuItem, { value: "abrir" }, "Abrir")
      )
    ];

    render(tree("2026-09-15", [EVENT_A], true));
    await expect(errors).toEqual([]);
    const datepicker = canvasElement.querySelector("ark-datepicker") as HTMLElement & { value: string };
    const scheduler = canvasElement.querySelector("ark-scheduler") as HTMLElement & { events: ArkSchedulerEvent[] };
    const menu = canvasElement.querySelector("ark-menu") as HTMLElement;
    await expect(datepicker.value).toBe("2026-09-15");
    await expect(scheduler.events.map((event) => event.id)).toEqual(["a"]);
    // `open` chega antes do nó entrar no DOM: o menu precisa abrir ao conectar.
    await waitFor(() => expect(menu.matches(":popover-open")).toBe(true));
    await expect(canvasElement.querySelector("ark-menu-item")).toHaveAttribute("value", "abrir");

    render(tree("2026-09-20", [EVENT_A, EVENT_B], false));
    await expect(errors).toEqual([]);
    await expect(datepicker.value).toBe("2026-09-20");
    await expect(scheduler.events.map((event) => event.id)).toEqual(["a", "b"]);
    await waitFor(() => expect(menu.matches(":popover-open")).toBe(false));
  }
};

// Aberto pela prop, o painel abre no meio da atualização do React, que ao terminar devolve o foco a quem o tinha. O foco
// tem de acabar no painel: no primeiro item do menu, ou no que o app escolheu no `onOpen`.
export const ReactOpenPropMovesTheFocus = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const searchRef = createRef<HTMLInputElement>();
    const tree = (open: "menu" | "popover" | null): ReactNode => [
      createElement("button", { key: "opener", type: "button" }, "Abrir pelo app"),
      createElement(
        ReactArkMenu,
        { key: "menu", "aria-label": "Ações", open: open === "menu" },
        createElement(ReactArkMenuItem, { value: "abrir" }, "Abrir"),
        createElement(ReactArkMenuItem, { value: "copiar" }, "Copiar")
      ),
      createElement(
        ReactArkPopover,
        { key: "popover", label: "Filtros", open: open === "popover", onOpen: () => searchRef.current?.focus() },
        createElement("button", { type: "button" }, "Limpar"),
        createElement("input", { ref: searchRef, "aria-label": "Buscar" })
      )
    ];
    render(tree(null));
    const opener = canvasElement.querySelector("button")!;
    const [first, second] = Array.from(canvasElement.querySelectorAll("ark-menu-item"));

    opener.focus();
    render(tree("menu"));
    await waitFor(() => expect(document.activeElement).toBe(first));
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(second);
    render(tree(null));
    await waitFor(() => expect(document.activeElement).toBe(opener));

    render(tree("popover"));
    await waitFor(() => expect(document.activeElement).toBe(searchRef.current));
    await new Promise((resolve) => setTimeout(resolve, 20));
    await expect(document.activeElement).toBe(searchRef.current);
    render(tree(null));
    await expect(errors).toEqual([]);
  }
};

/** Um popover para as linhas de uma lista, com a linha no estado: o clique troca o estado e chama show(). */
function RowsWithOnePopover({ onClose }: { onClose: () => void }): ReactNode {
  const [row, setRow] = useState(1);
  const popoverRef = useRef<ArkPopoverElement>(null);
  const show = (next: number): void => {
    setRow(next);
    popoverRef.current?.show();
  };
  return [
    ...[1, 2].map((id) =>
      createElement(
        "button",
        { key: id, id: `row-${id}`, type: "button", onClick: row === id ? undefined : () => show(id) },
        `Linha ${id}`
      )
    ),
    createElement(
      ReactArkPopover,
      { key: "popover", ref: popoverRef, htmlFor: `row-${row}`, label: "Detalhes", onClose },
      createElement("a", { href: "#linha" }, `Detalhes da linha ${row}`)
    )
  ];
}

// Com o painel aberto na primeira linha, o navegador já o fechou quando o clique na segunda chega (aqui, o hidePopover()
// faz a parte dele): o mesmo clique o reabre, com o conteúdo da segunda, e o app não recebe um `onClose`.
export const ReactOnePopoverForManyRows = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    let closed = 0;
    reactRoot(canvasElement, errors)(createElement(RowsWithOnePopover, { onClose: () => closed++ }));
    const popover = canvasElement.querySelector("ark-popover")!;
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Linha 1" }));
    await waitFor(() => expect(popover.matches(":popover-open")).toBe(true));

    popover.hidePopover();
    within(canvasElement).getByRole("button", { name: "Linha 2" }).click();
    await waitFor(() => expect(document.activeElement).toHaveTextContent("Detalhes da linha 2"));
    await expect(popover.matches(":popover-open")).toBe(true);
    await expect(closed).toBe(0);
    await expect(canvasElement.querySelector("#row-2")).toHaveAttribute("aria-expanded", "true");
    popover.hide();
    await expect(errors).toEqual([]);
  }
};

export const VueSubmitButton = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    let submitted = 0;
    const app = createApp({
      setup: () => () =>
        h(
          "form",
          {
            onSubmit: (event: SubmitEvent) => {
              event.preventDefault();
              submitted++;
            }
          },
          [h(VueArkButton, { type: "submit" }, () => "Salvar")]
        )
    });
    // O Vue engole a falha de gravar a propriedade com um warn e nunca grava o atributo: o warn é o sintoma.
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));

    const button = canvasElement.querySelector("ark-button") as HTMLElement;
    await expect(problems).toEqual([]);
    await expect(button).toHaveAttribute("type", "submit");
    button.click();
    await waitFor(() => expect(submitted).toBe(1));
  }
};

export const VueControlledEvents = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const events = ref<ArkSchedulerEvent[]>([EVENT_A]);
    const app = createApp({
      setup: () => () => h(VueArkScheduler, { date: "2026-09-15", view: "week", events: events.value })
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));

    const scheduler = canvasElement.querySelector("ark-scheduler") as HTMLElement & { events: ArkSchedulerEvent[] };
    await expect(scheduler.events.map((event) => event.id)).toEqual(["a"]);

    events.value = [EVENT_A, EVENT_B];
    await nextTick();
    await expect(problems).toEqual([]);
    await expect(scheduler.events.map((event) => event.id)).toEqual(["a", "b"]);
  }
};

export const VueButtonVariantIntent = {
  render: () => document.createElement("div"),
  // O wrapper não pode mandar um intent padrão: `variant="danger"` sem `intent` é um botão danger.
  play: async ({ canvasElement }: Ctx) => {
    const app = createApp({
      setup: () => () => [
        h(VueArkButton, { variant: "danger", testid: "excluir" }, () => "Excluir"),
        h(VueArkButton, { variant: "outline", intent: "success" }, () => "Salvar")
      ]
    });
    app.mount(mountPoint(canvasElement));
    const [danger, outline] = Array.from(canvasElement.querySelectorAll("ark-button"));
    await expect(danger.hasAttribute("intent")).toBe(false);
    await expect(danger).toHaveAttribute("data-testid", "excluir");
    await expect(danger.classList.contains("ark:bg-danger")).toBe(true);
    await expect(outline.classList.contains("ark:border-success-border")).toBe(true);
  }
};

// `checked` tem três estados: ausente é item comum, true marca e false desmarca um item checkbox.
const roleOf = (el: Element | null): string | null => el?.getAttribute("role") ?? null;

export const VueMenuItemChecked = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const checked = ref<boolean | undefined>(true);
    const app = createApp({
      setup: () => () =>
        h(VueArkMenu, { "aria-label": "Exibir" }, () => [
          h(VueArkMenuItem, { value: "plain" }, () => "Comum"),
          h(VueArkMenuItem, { value: "grid", checked: checked.value }, () => "Grade")
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    const [plain, grid] = Array.from(canvasElement.querySelectorAll("ark-menu-item"));

    await expect(roleOf(plain)).toBe("menuitem");
    await expect(roleOf(grid)).toBe("menuitemcheckbox");
    await expect(grid).toHaveAttribute("aria-checked", "true");
    checked.value = false;
    await nextTick();
    await expect(roleOf(grid)).toBe("menuitemcheckbox");
    await expect(grid).toHaveAttribute("aria-checked", "false");
    checked.value = undefined;
    await nextTick();
    await expect(roleOf(grid)).toBe("menuitem");
    await expect(problems).toEqual([]);
  }
};

export const ReactMenuItemChecked = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const tree = (checked: boolean | undefined): ReactNode =>
      createElement(
        ReactArkMenu,
        { "aria-label": "Exibir" },
        createElement(ReactArkMenuItem, { key: "p", value: "plain" }, "Comum"),
        createElement(ReactArkMenuItem, { key: "g", value: "grid", checked }, "Grade")
      );

    render(tree(true));
    const [plain, grid] = Array.from(canvasElement.querySelectorAll("ark-menu-item"));
    await expect(roleOf(plain)).toBe("menuitem");
    await expect(grid).toHaveAttribute("aria-checked", "true");
    render(tree(false));
    await expect(roleOf(grid)).toBe("menuitemcheckbox");
    await expect(grid).toHaveAttribute("aria-checked", "false");
    // Tirar a prop: o React 19 grava undefined na propriedade, que precisa voltar a item comum.
    render(tree(undefined));
    await expect(roleOf(grid)).toBe("menuitem");
    await expect(errors).toEqual([]);
  }
};

// autofocus e spellcheck também são propriedades nativas booleanas do host: o React 19 grava nelas.
export const ReactNativeBooleanProps = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    render([
      createElement(ReactArkTextarea, { key: "t", label: "Notas", spellcheck: false }),
      createElement(ReactArkInput, { key: "i", label: "Busca", autofocus: true, spellcheck: false })
    ]);
    await expect(errors).toEqual([]);
    const input = canvasElement.querySelector("ark-input input") as HTMLInputElement;
    const textarea = canvasElement.querySelector("ark-textarea textarea") as HTMLTextAreaElement;
    await expect(input.spellcheck).toBe(false);
    await expect(textarea.spellcheck).toBe(false);
    await waitFor(() => expect(document.activeElement).toBe(input));
  }
};

// Props que os wrappers não repassavam: lang e ação do toaster, error e directory do file-input, wrap do textarea e
// o resto (data-*, aria-*) nos wrappers que montavam os atributos à mão.
export const ReactPassThroughProps = {
  // O relógio usa `lang="custom"`, que não é um idioma.
  parameters: { a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } },
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const actions: Array<string | null> = [];
    const render = reactRoot(canvasElement, errors);
    render([
      createElement(ReactArkToaster, {
        key: "t",
        lang: "pt",
        duration: 0,
        onAction: (event: CustomEvent<{ id: string; actionId: string | null }>) => actions.push(event.detail.actionId)
      }),
      createElement(ReactArkFileInput, { key: "f", label: "Anexo", error: true }),
      createElement(ReactArkFileInput, { key: "d", label: "Pasta", directory: true, testid: "pasta" }),
      createElement(ReactArkTextarea, { key: "x", label: "Log", wrap: "off" }),
      // Um `data-*` num literal de objeto cai na checagem de propriedade em excesso (no JSX ele é aceito): entra espalhado.
      createElement(ReactArkCalendar, { key: "c", ...{ "data-secao": "agenda" }, "aria-describedby": "dica" }),
      createElement(ReactArkClock, { key: "k", lang: "custom", localeJson: '{"hours":"Horas do dia"}' })
    ]);
    await expect(errors).toEqual([]);

    const calendar = canvasElement.querySelector("ark-calendar") as HTMLElement;
    await expect(calendar).toHaveAttribute("data-secao", "agenda");
    await expect(calendar).toHaveAttribute("aria-describedby", "dica");
    await expect(canvasElement.querySelector("ark-textarea textarea")).toHaveAttribute("wrap", "off");
    await expect(canvasElement.querySelector('[data-ark="file-input-button"]')).toHaveAttribute("aria-invalid", "true");
    await expect(canvasElement.querySelector("ark-clock")).toHaveAttribute("locale-json", '{"hours":"Horas do dia"}');
    await expect(canvasElement.querySelector('ark-clock [aria-label="Horas do dia"]')).not.toBeNull();
    await expect(canvasElement.querySelector('[data-testid="pasta"]')).toHaveAttribute("webkitdirectory");
    await expect(canvasElement.querySelector('input[type="file"]:not([data-testid])')).not.toHaveAttribute(
      "webkitdirectory"
    );

    try {
      toast("Arquivo movido", { actionLabel: "Desfazer", actionId: "undo" });
      const close = await waitForElement(canvasElement, '[data-ark="toaster-toast-close"]');
      await expect(close.textContent).toBe("Fechar");
      (canvasElement.querySelector('[data-ark="toaster-toast-action"]') as HTMLElement).click();
      await expect(actions).toEqual(["undo"]);
    } finally {
      toast.dismiss();
    }
  }
};

// Atributos e handlers DOM do React nos wrappers (tipados por ArkDomProps): chegam ao elemento como chegariam num
// <div>. O caso que pediu a tipagem: a caixa dentro de uma linha clicável segura o clique com stopPropagation.
export const ReactDomProps = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    let rowClicks = 0;
    let boxClicks = 0;
    const changes: boolean[] = [];
    render(
      createElement(
        "div",
        { onClick: () => rowClicks++ },
        createElement(ReactArkCheckbox, {
          id: "linha-1",
          title: "Ativar a linha",
          style: { marginLeft: "4px" },
          "aria-label": "Ativar",
          ...{ "data-linha": "1" },
          onClick: (event) => {
            boxClicks++;
            event.stopPropagation();
          },
          onChange: (event) => changes.push(event.detail.checked)
        })
      )
    );
    await expect(errors).toEqual([]);

    const host = canvasElement.querySelector("ark-checkbox") as HTMLElement;
    await expect(host.id).toBe("linha-1");
    await expect(host.title).toBe("Ativar a linha");
    await expect(host.style.marginLeft).toBe("4px");
    await expect(host).toHaveAttribute("data-linha", "1");

    const box = host.querySelector('[data-ark="checkbox"]') as HTMLElement;
    await expect(box).toHaveAccessibleName("Ativar");
    box.click();
    await expect(boxClicks).toBe(1);
    await expect(rowClicks).toBe(0);
    await expect(changes).toEqual([true]);
  }
};

// Num custom element o React 19 grava `aria-pressed={true}` como atributo vazio, valor inválido em ARIA (num
// <button> nativo ele grava "true"). Os wrappers convertem os `aria-*` booleanos em texto. `form` é propriedade do
// ark-button: sem setter, o React lançava ao atribuí-la e a árvore desmontava.
export const ReactAriaBooleansAndForm = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    let submitted = 0;
    const screen = (pressed: boolean): ReactNode =>
      createElement(
        "div",
        null,
        createElement("form", {
          id: "react-form-fora",
          onSubmit: (event: SubmitEvent) => {
            event.preventDefault();
            submitted++;
          }
        }),
        createElement(
          ReactArkButton,
          { id: "alterna", "aria-pressed": pressed, "aria-expanded": !pressed, "aria-label": "Negrito" },
          "B"
        ),
        createElement(ReactArkButton, { id: "envia", type: "submit", form: "react-form-fora" }, "Enviar"),
        createElement(ReactArkInput, { label: "Fruta", list: "react-frutas" }),
        createElement("datalist", { id: "react-frutas" }, createElement("option", { value: "Caju" }))
      );

    render(screen(true));
    await expect(errors).toEqual([]);
    const toggle = canvasElement.querySelector("#alterna") as HTMLElement;
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAttribute("aria-label", "Negrito");

    render(screen(false));
    await expect(errors).toEqual([]);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    const submit = canvasElement.querySelector("#envia") as HTMLElement & { form: HTMLFormElement | null };
    await expect(submit).toHaveAttribute("form", "react-form-fora");
    await expect(submit.form === canvasElement.querySelector("form")).toBe(true);
    submit.click();
    await waitFor(() => expect(submitted).toBe(1));

    const input = canvasElement.querySelector('ark-input [data-ark="input"]') as HTMLInputElement;
    await expect(input.list === canvasElement.querySelector("datalist")).toBe(true);
  }
};

// No Vue os wrappers têm inheritAttrs: false e espalham os attrs no elemento: id, class, style, aria-*, data-* e os
// listeners nativos (onClick) chegam ao ark-*, sem tipagem a mais. O localeJson do relógio é prop do wrapper.
export const VueFallthroughAttrs = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    let rowClicks = 0;
    let boxClicks = 0;
    const changes: boolean[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", { onClick: () => rowClicks++ }, [
          h(VueArkCheckbox, {
            id: "linha-vue",
            class: "minha-classe",
            style: { marginLeft: "4px" },
            title: "Ativar a linha",
            "aria-label": "Ativar",
            "data-linha": "1",
            onClick: (event: MouseEvent) => {
              boxClicks++;
              event.stopPropagation();
            },
            onChange: (event: CustomEvent<{ checked: boolean }>) => changes.push(event.detail.checked)
          }),
          h(VueArkClock, { lang: "custom", localeJson: '{"hours":"Horas do dia"}' })
        ])
    });
    app.mount(mountPoint(canvasElement));

    const host = canvasElement.querySelector("ark-checkbox") as HTMLElement;
    await expect(host.id).toBe("linha-vue");
    await expect(host).toHaveClass("minha-classe");
    await expect(host.style.marginLeft).toBe("4px");
    await expect(host.title).toBe("Ativar a linha");
    await expect(host).toHaveAttribute("data-linha", "1");

    const box = host.querySelector('[data-ark="checkbox"]') as HTMLElement;
    await expect(box).toHaveAccessibleName("Ativar");
    box.click();
    await expect(boxClicks).toBe(1);
    await expect(rowClicks).toBe(0);
    await expect(changes).toEqual([true]);

    await expect(canvasElement.querySelector('ark-clock [aria-label="Horas do dia"]')).not.toBeNull();
    app.unmount();
  }
};

export const VueToasterLangAndAction = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const actions: Array<string | null> = [];
    const app = createApp({
      setup: () => () =>
        h(VueArkToaster, {
          lang: "es",
          duration: 0,
          "onArk-toast-action": (event: CustomEvent<{ actionId: string | null }>) => actions.push(event.detail.actionId)
        })
    });
    app.mount(mountPoint(canvasElement));
    try {
      toast("Guardado", { actionLabel: "Deshacer", actionId: "undo" });
      const close = await waitForElement(canvasElement, '[data-ark="toaster-toast-close"]');
      await expect(close.textContent).toBe("Cerrar");
      (canvasElement.querySelector('[data-ark="toaster-toast-action"]') as HTMLElement).click();
      await expect(actions).toEqual(["undo"]);
    } finally {
      toast.dismiss();
    }
  }
};

// Dialog que já nasce aberto: o onOpen do wrapper (ligado num useEffect, depois do commit) ainda recebe o ark-open.
export const ReactDialogOpenOnMount = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    let opened = 0;
    // Render comum (sem flushSync), como num app: os efeitos rodam numa tarefa depois do commit.
    const root = createRoot(mountPoint(canvasElement));
    root.render(createElement(ReactArkDialog, { label: "Aviso", open: true, onOpen: () => opened++ }, "Oi"));
    await waitFor(() => expect(opened).toBe(1));
    (canvasElement.querySelector("ark-dialog") as HTMLElement & { close: () => void }).close();
  }
};

// Overlay montado fechado e aberto pela prop com o abridor focado (clique ou Enter num app real). O React refoca, ao
// fim do commit, o elemento que tinha o foco antes dele. O overlay escolhe o foco inicial num microtask, depois do
// commit: o foco vai ao campo uma vez só. Quando ele era escolhido dentro do commit, o React devolvia o foco ao
// abridor e o trap o trazia de volta (campo, abridor, campo, com um blur a mais no campo), e antes disso o foco
// terminava no botão de fechar do cabeçalho.
function OverlayByProp({ tag }: { tag: "dialog" | "drawer" }): ReactNode {
  const [open, setOpen] = useState(false);
  const field = createElement(ReactArkInput, { label: "Nome" });
  const props = { key: "overlay", open, label: "Editar", onClose: () => setOpen(false) };
  return [
    createElement("button", { key: "opener", type: "button", onClick: () => setOpen(true) }, "Abrir"),
    tag === "dialog" ? createElement(ReactArkDialog, props, field) : createElement(ReactArkDrawer, props, field)
  ];
}

export const ReactOverlayOpenedByPropFocusesField = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    for (const tag of ["dialog", "drawer"] as const) {
      const root = reactRoot(canvasElement, errors)(createElement(OverlayByProp, { tag }));
      const scope = canvasElement.lastElementChild as HTMLElement;
      const opener = within(scope).getByText("Abrir");
      const overlay = scope.querySelector(`ark-${tag}`) as HTMLElement;

      // Sem o abridor focado o React não tem o que devolver e o defeito não aparece.
      opener.focus();
      await expect(opener).toHaveFocus();
      let backToOpener = 0;
      const countFocus = (): void => {
        backToOpener++;
      };
      opener.addEventListener("focusin", countFocus);
      await userEvent.click(opener);
      await waitFor(() => expect(overlay.matches(":popover-open")).toBe(true));
      await waitFor(() => expect(overlay.querySelector("input")).toHaveFocus());
      await expect(backToOpener).toBe(0);
      opener.removeEventListener("focusin", countFocus);

      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(overlay).not.toHaveAttribute("data-ark-state"));
      await waitFor(() => expect(opener).toHaveFocus());
      root.unmount();
    }
    await expect(errors).toEqual([]);
  }
};

// Um diálogo fecha e outro abre no mesmo commit, nas duas ordens do DOM. O React refoca o botão que disparou a troca,
// dentro do diálogo que está saindo (ainda no top layer durante a animação): o foco fica no campo do que abriu, e não
// se perde quando o primeiro some. Com `disabling`, o botão fica desabilitado no mesmo commit (um "Avançar" bloqueado
// durante o envio): o foco cai no body antes de o segundo abrir, e ninguém é quem abriu o segundo; ao fechá-lo, a
// devolução ainda chega a quem abriu o primeiro.
function OverlaySwap({ secondFirst, disabling }: { secondFirst: boolean; disabling: boolean }): ReactNode {
  const [step, setStep] = useState(0);
  const first = createElement(
    ReactArkDialog,
    { key: "first", open: step === 1, label: "Passo 1", onClose: () => setStep((now) => (now === 1 ? 0 : now)) },
    createElement(ReactArkButton, { disabled: disabling && step === 2, onClick: () => setStep(2) }, "Próximo")
  );
  const second = createElement(
    ReactArkDialog,
    { key: "second", open: step === 2, label: "Passo 2", onClose: () => setStep(0) },
    createElement(ReactArkInput, { label: "Nome" })
  );
  return [
    createElement("button", { key: "opener", type: "button", onClick: () => setStep(1) }, "Abrir"),
    ...(secondFirst ? [second, first] : [first, second])
  ];
}

export const ReactDialogSwapKeepsFocus = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const swaps: Array<[boolean, boolean]> = [
      [false, false],
      [true, false],
      [false, true],
      [true, true]
    ];
    for (const [secondFirst, disabling] of swaps) {
      const root = reactRoot(canvasElement, errors)(createElement(OverlaySwap, { secondFirst, disabling }));
      const scope = canvasElement.lastElementChild as HTMLElement;
      const first = scope.querySelector('ark-dialog[label="Passo 1"]') as HTMLElement;
      const second = scope.querySelector('ark-dialog[label="Passo 2"]') as HTMLElement;

      await userEvent.click(within(scope).getByText("Abrir"));
      await waitFor(() => expect(first.matches(":popover-open")).toBe(true));
      const next = within(first).getByText("Próximo");
      await expect(next).toHaveFocus();

      await userEvent.click(next);
      await waitFor(() => expect(second.matches(":popover-open")).toBe(true));
      const field = second.querySelector("input");
      await expect(field).toHaveFocus();
      await waitFor(() => expect(first).not.toHaveAttribute("data-ark-state"));
      await expect(field).toHaveFocus();

      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(second).not.toHaveAttribute("data-ark-state"));
      // Quem abriu o segundo foi o botão do primeiro, já fechado (ou ninguém, com o botão desabilitado): o foco sobe
      // para quem abriu o primeiro.
      await waitFor(() =>
        expect(within(scope).getByText("Abrir"), `secondFirst=${secondFirst} disabling=${disabling}`).toHaveFocus()
      );
      root.unmount();
    }
    await expect(errors).toEqual([]);
  }
};

// Overlay sempre montado e fechado pela prop, de dentro dele: um botão do rodapé com onClick síncrono, outro que fecha
// depois de um await, e o submit do form (Enter no campo). O `open` muda dentro do commit do React, e o React refoca,
// ao fim do commit, o elemento que tinha o foco antes dele: se o trap devolve o foco ao abridor na hora, o React o
// leva de volta ao botão do overlay que está saindo, e o foco se perde no body quando o painel some. O trap devolve o
// foco num microtask, depois do commit.
let closeOverlayFromOutside: () => void = () => undefined;

function OverlayClosedByProp({ tag }: { tag: "dialog" | "drawer" | "palette" }): ReactNode {
  const [open, setOpen] = useState(false);
  const close = (): void => setOpen(false);
  closeOverlayFromOutside = close;
  const opener = createElement("button", { key: "opener", type: "button", onClick: () => setOpen(true) }, "Abrir");
  const props = { key: "overlay", open, label: "Editar", onClose: close };
  if (tag === "palette") {
    return [
      opener,
      createElement(ReactArkCommandPalette, props, createElement(ReactArkCommandItem, { value: "a" }, "Alpha"))
    ];
  }
  const form = createElement(
    "form",
    {
      key: "form",
      onSubmit: (event: { preventDefault(): void }) => {
        event.preventDefault();
        close();
      }
    },
    createElement(ReactArkInput, { label: "Nome" }),
    createElement(ReactArkButton, { type: "submit" }, "Enviar")
  );
  const footer = createElement(
    "div",
    { key: "footer", slot: "footer" },
    createElement(ReactArkButton, { onClick: close }, "Cancelar"),
    createElement(
      ReactArkButton,
      {
        onClick: async () => {
          await new Promise((resolve) => setTimeout(resolve, 30));
          close();
        }
      },
      "Salvar"
    )
  );
  return [
    opener,
    tag === "dialog"
      ? createElement(ReactArkDialog, props, form, footer)
      : createElement(ReactArkDrawer, props, form, footer)
  ];
}

export const ReactOverlayClosedByPropReturnsFocus = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    for (const tag of ["dialog", "drawer", "palette"] as const) {
      const root = reactRoot(canvasElement, errors)(createElement(OverlayClosedByProp, { tag }));
      const scope = canvasElement.lastElementChild as HTMLElement;
      const opener = within(scope).getByText("Abrir");
      const overlay = scope.querySelector(tag === "palette" ? "ark-command-palette" : `ark-${tag}`) as HTMLElement;
      const ways = tag === "palette" ? ["prop"] : ["Cancelar", "Salvar", "enter", "prop"];

      for (const way of ways) {
        opener.focus();
        await userEvent.click(opener);
        await waitFor(() => expect(overlay.matches(":popover-open")).toBe(true));
        const field = overlay.querySelector("input") as HTMLInputElement;
        await waitFor(() => expect(field).toHaveFocus());

        if (way === "enter") {
          await userEvent.keyboard("{Enter}");
        } else if (way === "prop") {
          // Fora de um evento, com o foco no campo (uma resposta do servidor que fecha a tela).
          closeOverlayFromOutside();
        } else {
          await userEvent.click(within(overlay).getByText(way));
        }
        await waitFor(() => expect(overlay).not.toHaveAttribute("data-ark-state"));
        await expect(opener, `${tag}: ${way}`).toHaveFocus();
      }
      root.unmount();
    }
    await expect(errors).toEqual([]);
  }
};

// Diálogo aberto por outro, os dois sempre montados e com `open` pela prop. Abrir o de cima leva o foco ao campo dele
// (antes ficava no botão do de baixo, que o React refocava e o trap aceitava como popover por cima), Esc e o botão
// dele fecham só ele, e o foco volta ao botão do de baixo que o abriu.
function StackedDialogs({ closes }: { closes: string[] }): ReactNode {
  const [below, setBelow] = useState(false);
  const [above, setAbove] = useState(false);
  const closeBelow = (): void => {
    closes.push("below");
    setBelow(false);
  };
  const closeAbove = (): void => {
    closes.push("above");
    setAbove(false);
  };
  return [
    createElement("button", { key: "opener", type: "button", onClick: () => setBelow(true) }, "Abrir"),
    createElement(
      ReactArkDialog,
      { key: "below", open: below, label: "Projeto", width: 640, height: 480, onClose: closeBelow },
      createElement(ReactArkInput, { key: "field", label: "Nome" }),
      createElement(ReactArkButton, { key: "delete", onClick: () => setAbove(true) }, "Excluir")
    ),
    createElement(
      ReactArkDialog,
      { key: "above", open: above, label: "Confirmar", size: "sm", onClose: closeAbove },
      createElement(ReactArkInput, { key: "field", label: "Motivo" }),
      createElement(
        "div",
        { key: "footer", slot: "footer" },
        createElement(ReactArkButton, { onClick: () => setAbove(false) }, "Manter")
      )
    )
  ];
}

export const ReactStackedDialogs = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const closes: string[] = [];
    const root = reactRoot(canvasElement, errors)(createElement(StackedDialogs, { closes }));
    const scope = canvasElement.lastElementChild as HTMLElement;
    const opener = within(scope).getByText("Abrir");
    const below = scope.querySelector('ark-dialog[label="Projeto"]') as HTMLElement;
    const above = scope.querySelector('ark-dialog[label="Confirmar"]') as HTMLElement;
    const trigger = within(below).getByText("Excluir");
    const reason = above.querySelector("input") as HTMLInputElement;

    opener.focus();
    await userEvent.click(opener);
    await waitFor(() => expect(below.querySelector("input")).toHaveFocus());

    // O foco vai do botão ao campo do diálogo de cima, sem voltar ao botão no meio.
    const focused: EventTarget[] = [];
    const record = (event: FocusEvent): void => {
      if (event.target) focused.push(event.target);
    };
    document.addEventListener("focusin", record, true);
    await userEvent.click(trigger);
    await waitFor(() => expect(reason).toHaveFocus());
    document.removeEventListener("focusin", record, true);
    await expect(focused.map((el) => (el === trigger ? "trigger" : el === reason ? "reason" : "other"))).toEqual([
      "trigger",
      "reason"
    ]);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(above).not.toHaveAttribute("data-ark-state"));
    await expect(below).toHaveAttribute("open");
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(closes).toEqual(["above"]);

    await userEvent.click(trigger);
    await waitFor(() => expect(reason).toHaveFocus());
    await userEvent.click(within(above).getByText("Manter"));
    await waitFor(() => expect(above).not.toHaveAttribute("data-ark-state"));
    await expect(below).toHaveAttribute("open");
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(closes).toEqual(["above", "above"]);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(below).not.toHaveAttribute("data-ark-state"));
    await waitFor(() => expect(opener).toHaveFocus());
    await expect(closes).toEqual(["above", "above", "below"]);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

// O app escolhe o próprio campo ao abrir (um useLayoutEffect que foca o código em vez do primeiro campo). Como o foco
// inicial do overlay vem num microtask, depois dos efeitos, ele encontra o foco já dentro do painel e não o move; e
// quem recebe o foco de volta ao fechar é o abridor, guardado quando `open` mudou, não o campo que o app focou.
function OverlayWithAppFocus(): ReactNode {
  const [open, setOpen] = useState(false);
  const own = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (open) own.current?.focus();
  }, [open]);
  return [
    createElement("button", { key: "opener", type: "button", onClick: () => setOpen(true) }, "Abrir"),
    createElement(
      ReactArkDialog,
      { key: "overlay", open, label: "Editar", onClose: () => setOpen(false) },
      createElement(ReactArkInput, { key: "first", label: "Nome" }),
      createElement("input", { key: "own", ref: own, "aria-label": "Código" })
    )
  ];
}

export const ReactOverlayKeepsTheAppFocus = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const root = reactRoot(canvasElement, errors)(createElement(OverlayWithAppFocus));
    const scope = canvasElement.lastElementChild as HTMLElement;
    const opener = within(scope).getByText("Abrir");
    const overlay = scope.querySelector("ark-dialog") as HTMLElement;

    opener.focus();
    await userEvent.click(opener);
    await waitFor(() => expect(overlay.matches(":popover-open")).toBe(true));
    await waitFor(() => expect(overlay.getAnimations().length).toBe(0));
    await expect(within(overlay).getByLabelText("Código")).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(overlay).not.toHaveAttribute("data-ark-state"));
    await waitFor(() => expect(opener).toHaveFocus());
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

const ROW_HOST: ArkKvRow = { id: "host", key: "HOST", value: "localhost", enabled: true };
const ROW_PORT: ArkKvRow = { id: "port", key: "PORT", value: "8080", enabled: true };

// A ref do app chega ao ark-*: direto no ArkButton (sem ref própria) e pela useForwardedRef nos wrappers que usam o
// elemento, cujos efeitos continuam ligando eventos (onOpen do dialog) e gravando propriedades (rows do kv-editor).
export const ReactForwardedRef = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const buttonRef = createRef<ArkButtonElement>();
    const dialogRef = createRef<ArkDialogElement>();
    const kvCalls: Array<ArkKvEditorElement | null> = [];
    const kvRef = (node: ArkKvEditorElement | null): void => {
      kvCalls.push(node);
    };
    // Callback ref do React 19 que devolve limpeza: ao desmontar roda a limpeza, e não uma chamada com null.
    const switchCalls: Array<ArkSwitchElement | null> = [];
    let switchCleanups = 0;
    const switchRef = (node: ArkSwitchElement | null): (() => void) => {
      switchCalls.push(node);
      return () => {
        switchCleanups++;
      };
    };
    let clicks = 0;
    let opened = 0;
    // Refs criadas uma vez, fora do tree: um rerender não troca a callback ref, então ela não é chamada de novo.
    const tree = (rows: ArkKvRow[]): ReactNode => [
      createElement(ReactArkButton, { key: "b", ref: buttonRef, onClick: () => clicks++ }, "Salvar"),
      createElement(ReactArkDialog, { key: "d", ref: dialogRef, label: "Aviso", onOpen: () => opened++ }, "Oi"),
      createElement(ReactArkKvEditor, { key: "k", ref: kvRef, rows }),
      createElement(ReactArkSwitch, { key: "s", ref: switchRef, label: "Wi-Fi" })
    ];

    const root = render(tree([ROW_HOST]));
    await expect(errors).toEqual([]);
    await expect(buttonRef.current?.tagName).toBe("ARK-BUTTON");
    await expect(dialogRef.current?.tagName).toBe("ARK-DIALOG");
    await expect(kvCalls.map((node) => node?.tagName)).toEqual(["ARK-KV-EDITOR"]);
    await expect(switchCalls.map((node) => node?.tagName)).toEqual(["ARK-SWITCH"]);

    const kv = kvCalls[0] as ArkKvEditorElement;
    await expect(kv.rows.map((row) => row.key)).toEqual(["HOST"]);
    buttonRef.current?.click();
    await expect(clicks).toBe(1);
    const dialog = dialogRef.current as ArkDialogElement;
    dialog.show();
    await waitFor(() => expect(opened).toBe(1));
    dialog.close();
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(false));

    render(tree([ROW_HOST, ROW_PORT]));
    await expect(errors).toEqual([]);
    await expect(kv.rows.map((row) => row.key)).toEqual(["HOST", "PORT"]);
    await expect(kvCalls).toHaveLength(1);

    root.unmount();
    await expect(buttonRef.current).toBeNull();
    await expect(dialogRef.current).toBeNull();
    await expect(kvCalls.map((node) => node?.tagName ?? null)).toEqual(["ARK-KV-EDITOR", null]);
    await expect(switchCalls).toHaveLength(1);
    await expect(switchCleanups).toBe(1);
  }
};

// Célula de valor do app para os testes de wrapper: um <input> nativo basta para provar o encanamento.
const nativeValueField: ArkKvValueField = () => {
  const input = document.createElement("input");
  input.setAttribute("data-origem", "app");
  return input;
};

const VALUE_ROWS: ArkKvRow[] = [{ id: "v1", key: "host", value: "{{baseUrl}}", enabled: true }];

function valueCells(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll('ark-kv-editor [data-ark-chrome="row"] > [data-ark-field="value"]'));
}

// `valueField` vai como propriedade (função) e `shapes` como a lista do atributo; sem `valueField` o editor fica como
// sempre, sem a propriedade gravada.
export const ReactKvValueFieldAndShapes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const changes: ArkKvRow[][] = [];
    const onChange = (event: CustomEvent<{ rows: ArkKvRow[] }>) => changes.push(event.detail.rows);
    const tree = (withField: boolean) =>
      createElement("div", null, [
        createElement(ReactArkKvEditor, {
          key: "kv",
          rows: VALUE_ROWS,
          valueField: withField ? nativeValueField : undefined,
          onChange
        }),
        createElement(ReactArkShapePicker, { key: "shapes", shapes: ["moon", "cross", "asterisk"] })
      ]);

    render(tree(false));
    const editor = canvasElement.querySelector("ark-kv-editor") as ArkKvEditorElement;
    await expect(editor.valueField).toBeNull();
    await expect(valueCells(canvasElement)[0].localName).toBe("ark-input");

    render(tree(true));
    const [cell] = valueCells(canvasElement) as HTMLInputElement[];
    await expect(cell).toHaveAttribute("data-origem", "app");
    await expect(cell.value).toBe("{{baseUrl}}");
    cell.value = "{{baseUrl}}/v2";
    cell.dispatchEvent(new Event("input", { bubbles: true }));
    await expect(changes[changes.length - 1]?.[0].value).toBe("{{baseUrl}}/v2");

    render(tree(false));
    await expect(valueCells(canvasElement)[0].localName).toBe("ark-input");

    const radios = Array.from(canvasElement.querySelectorAll('ark-shape-picker [role="radio"]'));
    await expect(radios.map((radio) => radio.getAttribute("data-value"))).toEqual(["moon", "cross", "asterisk"]);
    await expect(errors).toEqual([]);
  }
};

export const VueKvValueFieldAndShapes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const field = ref<ArkKvValueField | undefined>(undefined);
    const shapes = ref<ArkMarkShape[] | "all">(["pentagon", "star"]);
    const changes: ArkKvRow[][] = [];
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(VueArkKvEditor, {
            rows: VALUE_ROWS,
            valueField: field.value,
            onChange: (event: CustomEvent<{ rows: ArkKvRow[] }>) => changes.push(event.detail.rows)
          }),
          h(VueArkShapePicker, { shapes: shapes.value })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));

    const editor = canvasElement.querySelector("ark-kv-editor") as ArkKvEditorElement;
    await expect(editor.valueField).toBeNull();
    await expect(valueCells(canvasElement)[0].localName).toBe("ark-input");

    field.value = nativeValueField;
    await nextTick();
    const [cell] = valueCells(canvasElement) as HTMLInputElement[];
    await expect(cell).toHaveAttribute("data-origem", "app");
    cell.value = "{{baseUrl}}/v3";
    cell.dispatchEvent(new Event("input", { bubbles: true }));
    await expect(changes[changes.length - 1]?.[0].value).toBe("{{baseUrl}}/v3");

    const picker = canvasElement.querySelector("ark-shape-picker") as HTMLElement;
    const values = () =>
      Array.from(picker.querySelectorAll('[role="radio"]')).map((radio) => radio.getAttribute("data-value"));
    await expect(values()).toEqual(["pentagon", "star"]);
    shapes.value = "all";
    await nextTick();
    await expect(values()).toHaveLength(10);
    await expect(problems).toEqual([]);
  }
};

type Person = { id: number; name: string; team: string };

const PEOPLE: Person[] = [
  { id: 1, name: "Ana Lima", team: "Plataforma" },
  { id: 2, name: "Bruno Reis", team: "Produto" },
  { id: 3, name: "Carla Dias", team: "Suporte" }
];

// `render` devolve um nó: o caminho para pôr um componente (aqui um ark-badge) numa célula a partir de um wrapper.
const PEOPLE_COLUMNS: ArkDataViewColumn<Person>[] = [
  { key: "name", label: "Nome", sortable: true },
  {
    key: "team",
    label: "Time",
    render: ({ row }) => {
      const badge = document.createElement("ark-badge");
      badge.textContent = row.team;
      return badge;
    }
  }
];

function shownKeys(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll<HTMLElement>("ark-data-view [data-ark-row]")).map(
    (row) => row.dataset.arkRow ?? ""
  );
}

// `rows`, `columns` e `selected` vão como propriedade (objetos e funções), o resto como atributo; os eventos chegam
// como CustomEvent com o registro do app; os filhos são os slots; o ArkPagination avulso segue o mesmo caminho.
export const ReactDataViewAndPagination = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const viewRef = createRef<ArkDataViewElement>();
    const queries: ArkDataViewQueryChangeDetail[] = [];
    const clicks: Array<ArkDataViewRowClickDetail<Person>> = [];
    const selections: Array<ArkDataViewSelectionChangeDetail<Person>> = [];
    const pages: ArkPageChangeDetail[] = [];
    const onQueryChange = (event: CustomEvent<ArkDataViewQueryChangeDetail>) => queries.push(event.detail);
    const onRowClick = (event: CustomEvent<ArkDataViewRowClickDetail<Person>>) => clicks.push(event.detail);
    const onSelectionChange = (event: CustomEvent<ArkDataViewSelectionChangeDetail<Person>>) =>
      selections.push(event.detail);
    const onPageChange = (event: CustomEvent<ArkPageChangeDetail>) => pages.push(event.detail);
    const tree = (rows: Person[], page: number, selected: number[]): ReactNode => [
      createElement(
        ReactArkDataView<Person>,
        {
          key: "dv",
          ref: viewRef,
          rows,
          columns: PEOPLE_COLUMNS,
          view: "table",
          pageSize: 2,
          page,
          sort: { key: "name", direction: "asc" },
          selectable: true,
          selected,
          clickable: true,
          label: "Pessoas",
          lang: "pt",
          onQueryChange,
          onRowClick,
          onSelectionChange
        },
        createElement("div", { slot: "selection" }, createElement(ReactArkButton, { intent: "danger" }, "Excluir"))
      ),
      createElement(ReactArkPagination, {
        key: "pg",
        page: 1,
        pageSize: 10,
        total: 35,
        lang: "pt",
        "aria-label": "Paginação avulsa",
        onPageChange
      })
    ];

    render(tree(PEOPLE, 1, []));
    await expect(errors).toEqual([]);
    const view = viewRef.current as ArkDataViewElement;
    await expect(view.tagName).toBe("ARK-DATA-VIEW");
    await expect(view).toHaveAttribute("page-size", "2");
    await expect(view).toHaveAttribute("sort", "name:asc");
    await expect(view.rows.every((row, index) => row === PEOPLE[index])).toBe(true);
    await expect(shownKeys(canvasElement)).toEqual(["1", "2"]);
    await expect(view.querySelector('[data-ark-row="1"] ark-badge')).toHaveTextContent("Plataforma");
    // O slot do app só aparece com seleção.
    const actions = view.querySelector('[slot="selection"]') as HTMLElement;
    await expect(actions).not.toBeVisible();

    // Eventos: o registro do detail é o objeto do app.
    (view.querySelector('[data-ark-row="2"] td:last-child') as HTMLElement).click();
    await expect(clicks).toHaveLength(1);
    await expect(clicks[0].row === PEOPLE[1]).toBe(true);
    (view.querySelector('[data-ark-row="1"] ark-checkbox') as HTMLElement & { toggle: () => void }).toggle();
    await expect(selections.at(-1)?.selected).toEqual([1]);
    await expect(actions).toBeVisible();
    (view.querySelector('button[data-ark-page="2"]') as HTMLElement).click();
    await expect(queries.at(-1)).toMatchObject({ page: 2, pageSize: 2, reason: "page" });
    await expect(shownKeys(canvasElement)).toEqual(["3"]);

    // Props controladas: página, seleção e registros novos chegam ao elemento sem recriar o nó.
    render(tree(PEOPLE.slice(0, 2), 1, [2]));
    await expect(errors).toEqual([]);
    await expect(viewRef.current === view).toBe(true);
    await expect(shownKeys(canvasElement)).toEqual(["1", "2"]);
    await expect(view.selected).toEqual([2]);
    await expect(view.querySelector('[data-ark-row="2"]')).toHaveAttribute("data-ark-selected");

    const pagination = canvasElement.querySelector("ark-data-view + ark-pagination") as HTMLElement;
    await expect(pagination).toHaveAttribute("total", "35");
    (pagination.querySelector('button[data-ark-page="3"]') as HTMLElement).click();
    await expect(pages).toEqual([{ page: 3, pageSize: 10, pageCount: 4 }]);
    await expect(errors).toEqual([]);
  }
};

export const VueDataViewAndPagination = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const rows = ref<Person[]>(PEOPLE);
    const selected = ref<number[]>([]);
    const queries: ArkDataViewQueryChangeDetail[] = [];
    const selections: Array<ArkDataViewSelectionChangeDetail<Person>> = [];
    const pages: ArkPageChangeDetail[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(
            VueArkDataView,
            {
              rows: rows.value,
              columns: PEOPLE_COLUMNS,
              view: "table",
              pageSize: 2,
              sort: "name:desc",
              selectable: true,
              selected: selected.value,
              lang: "pt",
              "onArk-query-change": (event: CustomEvent<ArkDataViewQueryChangeDetail>) => queries.push(event.detail),
              "onArk-selection-change": (event: CustomEvent<ArkDataViewSelectionChangeDetail<Person>>) =>
                selections.push(event.detail)
            },
            () => h("div", { slot: "selection" }, "Ações")
          ),
          h(VueArkPagination, {
            page: 2,
            pageSize: 10,
            total: 35,
            pageSizes: [10, 20],
            lang: "pt",
            "aria-label": "Paginação avulsa",
            "onArk-page-change": (event: CustomEvent<ArkPageChangeDetail>) => pages.push(event.detail)
          })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));

    const view = canvasElement.querySelector("ark-data-view") as ArkDataViewElement;
    await expect(view).toHaveAttribute("page-size", "2");
    await expect(view).toHaveAttribute("sort", "name:desc");
    await expect(shownKeys(canvasElement)).toEqual(["3", "2"]);
    await expect(view.querySelector('[data-ark-row="3"] ark-badge')).toHaveTextContent("Suporte");
    await expect(view.querySelector('[slot="selection"]')).toHaveTextContent("Ações");

    (view.querySelector('[data-ark-row="3"] ark-checkbox') as HTMLElement & { toggle: () => void }).toggle();
    await expect(selections.at(-1)?.selected).toEqual([3]);
    (view.querySelector('button[data-ark-page="2"]') as HTMLElement).click();
    await expect(queries.at(-1)).toMatchObject({ page: 2, reason: "page" });
    await expect(shownKeys(canvasElement)).toEqual(["1"]);

    // Props reativas: lista e seleção novas chegam como propriedade.
    rows.value = PEOPLE.slice(1);
    selected.value = [2];
    await nextTick();
    await expect(view.rows.map((row) => row.id)).toEqual([2, 3]);
    await expect(view.selected).toEqual([2]);

    const pagination = canvasElement.querySelector("ark-data-view + ark-pagination") as HTMLElement & { page: number };
    await expect(pagination.page).toBe(2);
    await expect(pagination).toHaveAttribute("page-sizes", "10,20");
    (pagination.querySelector('button[data-ark-page="next"]') as HTMLElement).click();
    await expect(pages).toEqual([{ page: 3, pageSize: 10, pageCount: 4 }]);
    await expect(problems).toEqual([]);
  }
};

// Conteúdo de célula em JSX: o `render` da coluna devolve elementos React (inclusive componentes com eventos), que o
// wrapper desenha por portal nos nós que o elemento cria. As colunas são declaradas inline (novas a cada render do
// app) e o JSX fecha sobre o estado do app: ele se atualiza sem o elemento refazer a tabela.
export const ReactDataViewJsxCells = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const clicks: string[] = [];
    const tree = (rows: Person[], highlight: number | null, cards: boolean): ReactNode =>
      createElement(ReactArkDataView<Person>, {
        rows,
        view: cards ? "cards" : "table",
        lang: "pt",
        columns: [
          {
            key: "name",
            label: "Nome",
            sortable: true,
            cardRole: "title",
            render: ({ row }) =>
              createElement(
                "strong",
                { className: "nome", "data-destaque": row.id === highlight ? "sim" : "nao" },
                row.name
              )
          },
          {
            key: "team",
            label: "Time",
            render: ({ row }) =>
              createElement(ReactArkButton, { size: "sm", onClick: () => clicks.push(row.name) }, row.team)
          },
          { key: "id", label: "#", render: ({ row }) => (row.id > 1 ? `#${row.id}` : null) }
        ],
        cardRender: cards
          ? ({ row, index }) => createElement("p", { className: "corpo" }, `${index}: ${row.team}`)
          : undefined
      });
    const view = () => canvasElement.querySelector("ark-data-view") as ArkDataViewElement;
    const cell = (key: string, column: number) =>
      view().querySelectorAll(`[data-ark-row="${key}"] [data-ark="data-view-cell"]`)[column] as HTMLElement;

    const root = render(tree(PEOPLE, null, false));
    // Os portais entram num microtask depois de o elemento desenhar, antes da pintura.
    await waitFor(() => expect(view().querySelectorAll("td .nome")).toHaveLength(3));
    await expect(errors).toEqual([]);
    await expect(cell("1", 0).querySelector(".nome")).toHaveTextContent("Ana Lima");
    await expect(cell("1", 0).querySelector(".nome")).toHaveAttribute("data-destaque", "nao");
    // Texto vira texto; null não desenha nada (a célula é do React).
    await expect(cell("2", 2)).toHaveTextContent("#2");
    await expect(cell("1", 2).textContent).toBe("");
    // Um componente React dentro da célula, com o evento dele.
    (cell("2", 1).querySelector("ark-button") as HTMLElement).click();
    await expect(clicks).toEqual(["Bruno Reis"]);

    // Outro render do app: colunas novas com os mesmos dados e outro estado. A linha é o mesmo nó (o elemento não
    // refez a tabela) e o JSX mostra o estado novo.
    const firstRow = view().querySelector('[data-ark-row="1"]');
    render(tree(PEOPLE, 1, false));
    await expect(view().querySelector('[data-ark-row="1"]') === firstRow).toBe(true);
    await expect(cell("1", 0).querySelector(".nome")).toHaveAttribute("data-destaque", "sim");

    // Ordenar refaz as células: os portais das antigas saem e os das novas entram.
    const sortButton = view().querySelector('[data-ark-sort-key="name"]') as HTMLElement;
    sortButton.click();
    (view().querySelector('[data-ark-sort-key="name"]') as HTMLElement).click();
    await waitFor(() => expect(view().querySelectorAll("td .nome")).toHaveLength(3));
    await expect(shownKeys(canvasElement)).toEqual(["3", "2", "1"]);
    await expect(cell("3", 0).querySelector(".nome")).toHaveTextContent("Carla Dias");
    await expect(document.querySelectorAll(".nome")).toHaveLength(3);

    // Cards: o título continua em JSX e o corpo vem de `cardRender`.
    render(tree(PEOPLE, null, true));
    await waitFor(() => expect(view().querySelectorAll("li .corpo")).toHaveLength(3));
    await expect(view().querySelector("dl")).toBeNull();
    await expect(view().querySelector('li[data-ark-row="3"] .nome')).toHaveTextContent("Carla Dias");
    await expect(view().querySelector('li[data-ark-row="3"] .corpo')).toHaveTextContent("2: Suporte");

    // Registros novos; desmontar leva os portais junto, sem erro.
    render(tree(PEOPLE.slice(0, 1), null, true));
    await waitFor(() => expect(view().querySelectorAll("li .corpo")).toHaveLength(1));
    await expect(errors).toEqual([]);
    root.unmount();
    await expect(canvasElement.querySelector(".corpo")).toBeNull();
    await expect(errors).toEqual([]);
  }
};

/** Um app com controles nas células (ou no corpo do card) em JSX: colunas inline, e uma lista nova a cada tecla. */
function CellControlsApp({ scene, body }: { scene: CellScene; body: boolean }): ReactNode {
  const [rows, setRows] = useState(CELL_ROWS);
  const [view, setView] = useState<"table" | "cards">(body ? "cards" : "table");
  scene.update = (change) => flushSync(() => setRows(change));
  scene.show = (next) => flushSync(() => setView(next));
  const patch = (id: number, change: Partial<CellRow>) =>
    setRows((list) => list.map((row) => (row.id === id ? { ...row, ...change } : row)));
  const controls: Record<string, (context: { row: CellRow }) => ReactNode> = {
    active: ({ row }) =>
      createElement(
        "button",
        {
          key: "active",
          type: "button",
          "aria-label": `Ativo: ${row.name}`,
          "aria-pressed": row.active,
          onClick: () => patch(row.id, { active: !row.active })
        },
        "Ativo"
      ),
    team: ({ row }) =>
      createElement("input", {
        key: "team",
        "aria-label": `Time de ${row.name}`,
        value: row.team,
        onChange: (event: { target: HTMLInputElement }) => patch(row.id, { team: event.target.value }),
        onBlur: () => {
          scene.blurs += 1;
          setRows((list) => [...list]);
        }
      }),
    draft: ({ row }) => createElement("input", { key: "draft", "aria-label": `Rascunho de ${row.name}` })
  };
  return createElement(ReactArkDataView<CellRow>, {
    rows,
    view,
    lang: "pt",
    label: "Pessoas",
    columns: CELL_COLUMNS.map((column) => ({ ...column, render: controls[column.key] })),
    cardRender: body ? (context) => Object.values(controls).map((control) => control(context)) : undefined
  });
}

// O componente da célula é o mesmo a cada redesenho do elemento, com o foco, o cursor e o texto dele.
export const ReactDataViewCellControls = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    for (const body of [false, true]) {
      const scene: CellScene = { update: () => {}, show: () => {}, blurs: 0 };
      const root = reactRoot(canvasElement, errors)(createElement(CellControlsApp, { scene, body }));
      await expectCellWrapper(canvasElement, scene, body);
      root.unmount();
    }
    await expect(errors).toEqual([]);
  }
};

// Uma letra no meio de um campo controlado: o render que a tecla provoca já traz o texto novo, e o cursor fica depois
// dela. Com o texto de antes, o React o regravaria no campo, e o cursor iria para o fim. O teclado é o de verdade, que
// só existe na suíte: o do user-event devolve o cursor ao lugar por conta própria.
export const ReactDataViewCellCaret = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const scene: CellScene = { update: () => {}, show: () => {}, blurs: 0 };
    reactRoot(canvasElement, errors)(createElement(CellControlsApp, { scene, body: false }));
    const team = await waitFor(
      () => within(canvasElement).getByRole("textbox", { name: "Time de Bruno Reis" }) as HTMLInputElement
    );
    team.focus();
    team.setSelectionRange(0, 0);
    if ("__vitest_browser__" in globalThis) {
      await (await import("vitest/browser")).userEvent.keyboard("Novo ");
      await waitFor(() => expect(team).toHaveValue("Novo Produto"));
      await expect(team.selectionStart).toBe(5);
    }
    await expect(team).toHaveFocus();
    await expect(errors).toEqual([]);
  }
};

// Conteúdo de célula no Vue: o slot `cell-<key>` (o jeito do template), ou o `render` da coluna devolvendo VNodes;
// o wrapper teleporta para os nós que o elemento cria. O conteúdo é reativo: muda com o estado do app e com os
// campos do registro, sem o elemento refazer a tabela.
export const VueDataViewCellSlots = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const rows = ref<Person[]>(PEOPLE.map((person) => ({ ...person })));
    const highlight = ref<number | null>(null);
    const cards = ref(false);
    const clicks: string[] = [];
    const columns: ArkDataViewVueColumn<Person>[] = [
      { key: "name", label: "Nome", sortable: true, cardRole: "title" },
      { key: "team", label: "Time" },
      { key: "id", label: "#", render: ({ row }) => h("em", { class: "numero" }, `#${row.id}`) }
    ];
    const app = createApp({
      setup: () => () =>
        h(
          VueArkDataView,
          { rows: rows.value, columns, view: cards.value ? "cards" : "table", lang: "pt" },
          {
            "cell-name": ({ row }: { row: Person }) =>
              h("strong", { class: "nome", "data-destaque": row.id === highlight.value ? "sim" : "nao" }, row.name),
            "cell-team": ({ row }: { row: Person }) =>
              h(VueArkButton, { size: "sm", onClick: () => clicks.push(row.name) }, () => row.team),
            ...(cards.value
              ? {
                  card: ({ row, index }: { row: Person; index: number }) =>
                    h("p", { class: "corpo" }, `${index}: ${row.team}`)
                }
              : {}),
            default: () => h("div", { slot: "toolbar" }, "Ações")
          }
        )
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));
    const view = canvasElement.querySelector("ark-data-view") as ArkDataViewElement;
    const cell = (key: string, column: number) =>
      view.querySelectorAll(`[data-ark-row="${key}"] [data-ark="data-view-cell"]`)[column] as HTMLElement;

    await waitFor(() => expect(view.querySelectorAll("td .nome")).toHaveLength(3));
    await expect(cell("1", 0).querySelector(".nome")).toHaveTextContent("Ana Lima");
    await expect(cell("2", 2).querySelector(".numero")).toHaveTextContent("#2");
    await expect(view.querySelector('[slot="toolbar"]')).toHaveTextContent("Ações");
    (cell("2", 1).querySelector("ark-button") as HTMLElement).click();
    await expect(clicks).toEqual(["Bruno Reis"]);

    // Reativo ao estado do app e aos campos do registro, na mesma linha (o elemento não refez a tabela).
    const firstRow = view.querySelector('[data-ark-row="1"]');
    highlight.value = 1;
    rows.value[0].name = "Ana Maria";
    await nextTick();
    await expect(view.querySelector('[data-ark-row="1"]') === firstRow).toBe(true);
    await expect(cell("1", 0).querySelector(".nome")).toHaveAttribute("data-destaque", "sim");
    await expect(cell("1", 0).querySelector(".nome")).toHaveTextContent("Ana Maria");

    // Ordenar refaz as células: os Teleports das antigas saem e os das novas entram.
    (view.querySelector('[data-ark-sort-key="name"]') as HTMLElement).click();
    (view.querySelector('[data-ark-sort-key="name"]') as HTMLElement).click();
    await waitFor(() => expect(view.querySelectorAll("td .nome")).toHaveLength(3));
    await expect(shownKeys(canvasElement)).toEqual(["3", "2", "1"]);
    await expect(document.querySelectorAll(".nome")).toHaveLength(3);

    // Cards: o slot `card` desenha o corpo e o título segue do slot da célula.
    cards.value = true;
    await waitFor(() => expect(view.querySelectorAll("li .corpo")).toHaveLength(3));
    await expect(view.querySelector("dl")).toBeNull();
    await expect(view.querySelector('li[data-ark-row="3"] .nome')).toHaveTextContent("Carla Dias");
    await expect(view.querySelector('li[data-ark-row="3"] .corpo')).toHaveTextContent("2: Suporte");

    // Sem o slot `card` a grade de campos volta.
    cards.value = false;
    await waitFor(() => expect(view.querySelectorAll("td .nome")).toHaveLength(3));
    app.unmount();
    await expect(problems).toEqual([]);
  }
};

// A navegação com os wrappers: `collapsed`/`collapsible` chegam ao elemento, `value` marca o item atual e o
// `ark-navigate` do item chega ao handler do nav ainda cancelável (listener síncrono), que é como o app roteia.
export const ReactNavCollapsible = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const navigated: string[] = [];
    const tree = (value: string, collapsed: boolean): ReactNode =>
      createElement(
        ReactArkNav,
        {
          label: "Principal",
          value,
          collapsed,
          collapsible: true,
          onNavigate: (event: CustomEvent<{ value: string }>) => {
            event.preventDefault();
            navigated.push(event.detail.value);
          }
        },
        createElement(ReactArkNavItem, { key: "r", href: "/requests", label: "Requisições" }),
        createElement(ReactArkNavItem, { key: "e", href: "/environments", label: "Ambientes" })
      );

    render(tree("/requests", false));
    await expect(errors).toEqual([]);
    const nav = canvasElement.querySelector("ark-nav") as HTMLElement;
    const [requests, environments] = Array.from(canvasElement.querySelectorAll("ark-nav-item"));
    await expect(nav).toHaveAttribute("collapsible", "");
    await expect(nav).not.toHaveAttribute("collapsed");
    await expect(requests).toHaveAttribute("current");

    // Rede de segurança: o clique num link de verdade não pode navegar o iframe; registra se o item já cancelou.
    const prevented: boolean[] = [];
    canvasElement.addEventListener("click", (event) => {
      prevented.push(event.defaultPrevented);
      event.preventDefault();
    });
    environments.querySelector("a")?.click();
    await expect(navigated).toEqual(["/environments"]);
    await expect(prevented).toEqual([true]);

    render(tree("/environments", true));
    await expect(environments).toHaveAttribute("current");
    await expect(requests).not.toHaveAttribute("current");
    await expect(nav).toHaveAttribute("collapsed", "");
    await expect(environments).toHaveAttribute("data-ark-rail");
    await expect(errors).toEqual([]);
  }
};

export const VueNavCollapsible = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const navigated: string[] = [];
    const value = ref("/requests");
    const collapsed = ref(false);
    const app = createApp({
      setup: () => () =>
        h(
          VueArkNav,
          {
            label: "Principal",
            value: value.value,
            collapsed: collapsed.value,
            collapsible: "hidden",
            onArkNavigate: (event: CustomEvent<{ value: string }>) => {
              event.preventDefault();
              navigated.push(event.detail.value);
            }
          },
          () => [
            h(VueArkNavItem, { href: "/requests", label: "Requisições" }),
            h(VueArkNavItem, { href: "/environments", label: "Ambientes" })
          ]
        )
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    const nav = canvasElement.querySelector("ark-nav") as HTMLElement;
    const [requests, environments] = Array.from(canvasElement.querySelectorAll("ark-nav-item"));
    await expect(nav).toHaveAttribute("collapsible", "hidden");
    await expect(requests).toHaveAttribute("current");

    const prevented: boolean[] = [];
    canvasElement.addEventListener("click", (event) => {
      prevented.push(event.defaultPrevented);
      event.preventDefault();
    });
    environments.querySelector("a")?.click();
    await expect(navigated).toEqual(["/environments"]);
    await expect(prevented).toEqual([true]);

    value.value = "/environments";
    collapsed.value = true;
    await nextTick();
    await expect(environments).toHaveAttribute("current");
    await expect(nav).toHaveAttribute("collapsed", "");
    // Recolhida em `hidden`: só o cabeçalho e o botão ficam; os itens somem.
    await expect(nav).toHaveAttribute("data-ark-hidden");
    await expect(environments).not.toBeVisible();
    await expect(problems).toEqual([]);
  }
};

// Um item, uma aba ou um item de menu com o próprio `intent`, `lang` ou `size` fica com ele quando o app não deu o do
// contêiner (ver own-child-attrs.ts).
export const ReactOwnChildAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    // Fora das props tipadas do item: passam adiante como qualquer atributo.
    const danger = { intent: "danger" };
    const large = { size: "lg" };
    const root = reactRoot(
      canvasElement,
      errors
    )(
      createElement(
        "div",
        null,
        createElement(
          ReactArkNav,
          { label: "Principal" },
          createElement(ReactArkNavItem, { label: "Sair", current: true, ...danger })
        ),
        createElement(
          ReactArkTabs,
          { label: "Seções" },
          createElement(ReactArkTab, { value: "fr", lang: "fr" }, "Accueil"),
          createElement(ReactArkTab, { value: "pt" }, "Início")
        ),
        createElement(
          ReactArkMenu,
          { "aria-label": "Conta" },
          createElement(ReactArkMenuItem, { value: "perfil", ...large }, "Perfil")
        )
      )
    );
    await expectOwnChildAttrs(canvasElement);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueOwnChildAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", null, [
          h(VueArkNav, { label: "Principal" }, () => [
            h(VueArkNavItem, { label: "Sair", current: true, intent: "danger" })
          ]),
          h(VueArkTabs, { label: "Seções" }, () => [
            h(VueArkTab, { value: "fr", lang: "fr" }, () => "Accueil"),
            h(VueArkTab, { value: "pt" }, () => "Início")
          ]),
          h(VueArkMenu, { "aria-label": "Conta" }, () => [
            h(VueArkMenuItem, { value: "perfil", size: "lg" }, () => "Perfil")
          ])
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await expectOwnChildAttrs(canvasElement);
    app.unmount();
    await expect(problems).toEqual([]);
  }
};

/** Confere no DOM o que os wrappers das props de título, ações e navegação gravam no elemento. */
async function expectNewAttributes(canvasElement: HTMLElement): Promise<void> {
  const card = canvasElement.querySelector("ark-card") as HTMLElement;
  await expect(card).toHaveAttribute("wrap-actions", "");
  await expect(card).toHaveAttribute("heading-level", "3");
  await expect((card.querySelector('[data-ark="card-heading"]') as HTMLElement).tagName).toBe("H3");
  const empty = canvasElement.querySelector("ark-empty") as HTMLElement;
  await expect((empty.querySelector('[data-ark="empty-heading"]') as HTMLElement).tagName).toBe("H4");
  const [route, file] = Array.from(canvasElement.querySelectorAll("ark-button")) as HTMLElement[];
  await expect(route.querySelector("a")).not.toHaveAttribute("download");
  await expect(file.querySelector("a")).toHaveAttribute("download", "dados.csv");
  const toggle = canvasElement.querySelector("ark-switch") as HTMLElement;
  await expect(toggle.textContent).toContain("Avisos por e-mail");
  await expect(toggle.querySelector('[role="switch"]')).toHaveAttribute("aria-labelledby", toggle.id);
}

export const ReactNewAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const navigated: string[] = [];
    render(
      createElement(
        "div",
        null,
        createElement(ReactArkCard, { heading: "Relatório", headingLevel: 3, wrapActions: true }),
        createElement(ReactArkEmpty, { heading: "Nada aqui", headingLevel: 4 }),
        createElement(
          ReactArkButton,
          {
            href: "/projetos/42",
            onNavigate: (event: CustomEvent<{ href: string }>) => {
              event.preventDefault();
              navigated.push(event.detail.href);
            }
          },
          "Abrir"
        ),
        createElement(ReactArkButton, { href: "/dados.csv", download: "dados.csv" }, "Baixar"),
        createElement(ReactArkSwitch, null, "Avisos por e-mail")
      )
    );
    await expect(errors).toEqual([]);
    await expectNewAttributes(canvasElement);

    // Rede de segurança: nenhum clique pode navegar o iframe.
    canvasElement.addEventListener("click", (event) => event.preventDefault());
    canvasElement
      .querySelector("ark-button a")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await expect(navigated).toEqual(["/projetos/42"]);
  }
};

export const VueNewAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const navigated: string[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(VueArkCard, { heading: "Relatório", headingLevel: 3, wrapActions: true }),
          h(VueArkEmpty, { heading: "Nada aqui", headingLevel: 4 }),
          h(
            VueArkButton,
            {
              href: "/projetos/42",
              onArkNavigate: (event: CustomEvent<{ href: string }>) => {
                event.preventDefault();
                navigated.push(event.detail.href);
              }
            },
            () => "Abrir"
          ),
          h(VueArkButton, { href: "/dados.csv", download: "dados.csv" }, () => "Baixar"),
          h(VueArkSwitch, null, () => "Avisos por e-mail")
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);
    await expectNewAttributes(canvasElement);

    canvasElement.addEventListener("click", (event) => event.preventDefault());
    canvasElement
      .querySelector("ark-button a")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await expect(navigated).toEqual(["/projetos/42"]);
    app.unmount();
  }
};

/**
 * Confere o grupo do menu renderizado por um wrapper e o idioma padrão: a reexportação de `setArkLocale` é a do core e
 * o calendário sem `lang` (o wrapper Vue gravava `lang="en"`) segue a troca e volta ao inglês.
 */
async function expectMenuGroupAndLocale(canvasElement: HTMLElement, setLocale: typeof setArkLocale): Promise<void> {
  await expect(setLocale === setArkLocale).toBe(true);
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
  await expect(english).toContain(resolveLocale("en").months[8]);
  try {
    setLocale("pt");
    await expect(calendar.textContent).toContain(resolveLocale("pt").months[8]);
  } finally {
    setLocale(null);
  }
  await expect(calendar.textContent).toBe(english);
}

export const ReactMenuGroupAndLocale = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    render(
      createElement(
        "div",
        null,
        createElement(
          ReactArkMenu,
          { "aria-label": "Arquivo" },
          createElement(
            ReactArkMenuGroup,
            { label: "Exportar", testid: "export" },
            createElement(ReactArkMenuItem, { value: "pdf" }, "PDF")
          )
        ),
        createElement(ReactArkCalendar, { value: "2026-09-15" })
      )
    );
    await expect(errors).toEqual([]);
    await expectMenuGroupAndLocale(canvasElement, reactSetArkLocale);
  }
};

export const VueMenuGroupAndLocale = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(VueArkMenu, { "aria-label": "Arquivo" }, () =>
            h(VueArkMenuGroup, { label: "Exportar", testid: "export" }, () =>
              h(VueArkMenuItem, { value: "pdf" }, () => "PDF")
            )
          ),
          h(VueArkCalendar, { value: "2026-09-15" })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);
    await expectMenuGroupAndLocale(canvasElement, vueSetArkLocale);
    app.unmount();
  }
};

/** O que os wrappers do ark-time gravam: Date e ms viram ISO, e o texto sai pelo Intl no idioma pedido. */
async function expectTimeWrappers(canvasElement: HTMLElement, instant: Date): Promise<void> {
  const [relative, absolute, fromMs] = Array.from(canvasElement.querySelectorAll("ark-time")) as HTMLElement[];
  await expect(relative).toHaveAttribute("datetime", instant.toISOString());
  await expect(relative.querySelector("time")?.textContent).toBe("há 2 horas");
  await expect(relative).toHaveAttribute("data-testid", "updated");
  await expect(absolute).toHaveAttribute("format", "date");
  await expect(absolute.querySelector("time")?.textContent).toBe(
    new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(instant)
  );
  await expect(fromMs).toHaveAttribute("datetime", instant.toISOString());
}

export const ReactTime = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const instant = new Date(Date.now() - 2 * 3600000);
    render(
      createElement(
        "div",
        null,
        createElement(ReactArkTime, { datetime: instant, lang: "pt-BR", testid: "updated" }),
        createElement(ReactArkTime, { datetime: instant.toISOString(), format: "date", lang: "en" }),
        createElement(ReactArkTime, { datetime: instant.getTime() })
      )
    );
    await expect(errors).toEqual([]);
    await expectTimeWrappers(canvasElement, instant);
  }
};

export const VueTime = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const instant = new Date(Date.now() - 2 * 3600000);
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(VueArkTime, { datetime: instant, lang: "pt-BR", testid: "updated" }),
          h(VueArkTime, { datetime: instant.toISOString(), format: "date", lang: "en" }),
          h(VueArkTime, { datetime: instant.getTime() })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);
    await expectTimeWrappers(canvasElement, instant);
    app.unmount();
  }
};

const SIDE_OPTION = {
  xAxis: { type: "category" as const, data: ["a", "b"] },
  yAxis: {},
  series: [{ type: "bar" as const, data: [1, 2] }]
};

/**
 * Digita no meio do texto de um editor controlado: o valor que o change devolve volta pelo wrapper e não pode mover o
 * cursor (o setValue do editor leva a seleção ao início quando o texto difere).
 */
async function typeInTheMiddle(content: HTMLElement): Promise<void> {
  await userEvent.click(content);
  await userEvent.keyboard("ab");
  moveCaret(content, 1);
  await userEvent.keyboard("X");
  // A tecla seguinte mostra onde o cursor ficou depois de o valor devolvido voltar pelo wrapper.
  await userEvent.keyboard("Y");
}

/** O que os wrappers das subpaths entregam: option pela propriedade, texto e JSON controlados sem pular o cursor. */
async function expectSideWrappers(canvasElement: HTMLElement, codeValue: () => string, docText: () => string) {
  const chart = canvasElement.querySelector("ark-chart") as HTMLElement & { option: unknown; resolvedPalette: string };
  await waitFor(() => expect(chart.option).toBeTruthy());
  await expect(chart).toHaveAttribute("palette", "tokens");
  await expect(chart.hasAttribute("option")).toBe(false);

  const code = canvasElement.querySelector("ark-code-editor") as HTMLElement;
  const codeContent = await waitForElement(code, ".cm-content");
  await expect(code).toHaveAttribute("max-height", "12rem");
  await typeInTheMiddle(codeContent);
  await waitFor(() => expect(codeValue()).toBe("aXYb"));

  const editor = canvasElement.querySelector("ark-wysiwyg-editor") as HTMLElement;
  const prose = await waitForElement(editor, ".ProseMirror");
  await typeInTheMiddle(prose);
  await waitFor(() => expect(docText()).toBe("aXYb"));
}

/** Texto do JSON do Tiptap. */
function textOf(doc: unknown): string {
  const node = doc as { text?: string; content?: unknown[] } | null;
  if (!node) return "";
  return (node.text ?? "") + (node.content ?? []).map(textOf).join("");
}

/** Estado da tela controlada do ReactSidePackages, lido pelo play. */
const sideState = { code: "", doc: null as unknown, clicks: 0, assigned: 0 };

/** Tela com os três wrappers das subpaths, controlados por estado do React. */
function SideScreen(): ReactNode {
  const [code, setCode] = useState("");
  const [doc, setDoc] = useState<unknown>({ type: "doc", content: [{ type: "paragraph" }] });
  sideState.code = code;
  sideState.doc = doc;
  return createElement(
    "div",
    null,
    createElement(ReactArkChart, {
      option: SIDE_OPTION,
      palette: "tokens",
      height: "160px",
      onChartClick: () => {
        sideState.clicks += 1;
      }
    }),
    createElement(ReactArkCodeEditor, {
      "aria-label": "Código",
      value: code,
      maxHeight: "12rem",
      lineNumbers: false,
      onChange: (event) => setCode(event.detail.value)
    }),
    createElement(ReactArkWysiwygEditor, {
      content: doc as never,
      toolbar: "none",
      "aria-label": "Notas",
      onChange: (event) => setDoc(event.detail)
    })
  );
}

export const ReactSidePackages = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    Object.assign(sideState, { code: "", doc: null, clicks: 0, assigned: 0 });
    render(createElement(SideScreen));
    await expect(errors).toEqual([]);

    // A option só é reatribuída com referência nova: um render com a mesma não passa pelo setter.
    const chart = canvasElement.querySelector("ark-chart") as HTMLElement & { option: unknown };
    await waitFor(() => expect(chart.option === SIDE_OPTION).toBe(true));
    const proto = Object.getPrototypeOf(chart);
    const descriptor = Object.getOwnPropertyDescriptor(proto, "option")!;
    Object.defineProperty(chart, "option", {
      configurable: true,
      get: () => descriptor.get!.call(chart),
      set: (value) => {
        sideState.assigned += 1;
        descriptor.set!.call(chart, value);
      }
    });
    render(createElement(SideScreen));
    await expect(sideState.assigned).toBe(0);
    delete (chart as { option?: unknown }).option;
    chart.dispatchEvent(new CustomEvent("ark-chart-click", { detail: {}, bubbles: true }));
    await expect(sideState.clicks).toBe(1);

    await expectSideWrappers(
      canvasElement,
      () => sideState.code,
      () => textOf(sideState.doc)
    );
  }
};

export const VueSidePackages = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const code = ref("");
    const doc = ref<unknown>({ type: "doc", content: [{ type: "paragraph" }] });
    let clicks = 0;
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(VueArkChart, {
            option: SIDE_OPTION,
            palette: "tokens",
            height: "160px",
            onArkChartClick: () => {
              clicks += 1;
            }
          }),
          h(VueArkCodeEditor, {
            "aria-label": "Código",
            value: code.value,
            maxHeight: "12rem",
            lineNumbers: false,
            onChange: (event: CustomEvent<{ value: string }>) => {
              code.value = event.detail.value;
            }
          }),
          h(VueArkWysiwygEditor, {
            content: doc.value as never,
            toolbar: "none",
            "aria-label": "Notas",
            onArkWysiwygChange: (event: CustomEvent<unknown>) => {
              doc.value = event.detail;
            }
          })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);

    const chart = canvasElement.querySelector("ark-chart") as HTMLElement;
    chart.dispatchEvent(new CustomEvent("ark-chart-click", { detail: {}, bubbles: true }));
    await expect(clicks).toBe(1);
    await expectSideWrappers(
      canvasElement,
      () => code.value,
      () => textOf(doc.value)
    );
    app.unmount();
  }
};

/**
 * O que os wrappers do ark-tree entregam: a estrutura (níveis pela linha, o filho dentro do pai) e os eventos
 * consolidados chegando ao handler, com a seleção em single pelo clique e a expansão pela seta. As props dos ícones
 * (`icons`, `iconColor` e o `icon` do item) chegam como atributos e desenham o ícone próprio.
 */
async function expectTreeWrappers(canvasElement: HTMLElement, log: string[]): Promise<void> {
  const tree = canvasElement.querySelector("ark-tree") as HTMLElement;
  const item = (value: string) =>
    canvasElement.querySelector(`ark-tree-item[value="${value}"]`) as HTMLElement & { rowElement: HTMLElement };
  await waitFor(() => expect(item("src").rowElement).toHaveAttribute("role", "treeitem"));
  await expect(tree).toHaveAttribute("role", "tree");
  await expect(item("src").rowElement).toHaveAttribute("aria-level", "1");
  await expect(item("src/index.ts").rowElement).toHaveAttribute("aria-level", "2");
  await expect(item("src/index.ts").parentElement?.closest("ark-tree-item")).toBe(item("src"));
  await expect(item("src").querySelector('[slot="trailing"]')?.textContent).toBe("2");
  const kind = (value: string) =>
    item(value).querySelector(':scope > [data-ark-chrome="icon"]')?.getAttribute("data-ark-icon") ?? null;
  await expect(tree).toHaveAttribute("icons", "files");
  await expect(tree).toHaveAttribute("icon-color", "primary");
  await expect(tree.style.getPropertyValue("--ark-tree-icon-color")).toBe("var(--ark-color-primary)");
  await expect(kind("src")).toBe("folder-open");
  await expect(kind("src/index.ts")).toBe("file");
  await expect(kind("docs/guide.md")).toBe("folder");
  // O subitem ocupa a largura do pai (de ponta a ponta na grid dele), mesmo atrás de um wrapper.
  await expect(Math.round(item("src/index.ts").getBoundingClientRect().width)).toBe(
    Math.round(item("src").getBoundingClientRect().width)
  );
  await userEvent.click(within(item("src/index.ts")).getByText("index.ts"));
  await expect(tree).toHaveAttribute("value", "src/index.ts");
  item("docs").rowElement.focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect(log).toEqual(['selection ["src/index.ts"]', "activate src/index.ts", "toggle docs true"]);
}

export const ReactTree = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const render = reactRoot(canvasElement, errors);
    render(
      createElement(
        ReactArkTree,
        {
          label: "Arquivos",
          selection: "single",
          icons: "files",
          iconColor: "primary",
          onToggle: (event) => log.push(`toggle ${event.detail.value} ${event.detail.expanded}`),
          onSelectionChange: (event) => log.push(`selection ${JSON.stringify(event.detail.values)}`),
          onActivate: (event) => log.push(`activate ${event.detail.value}`)
        },
        createElement(
          ReactArkTreeItem,
          { value: "src", label: "src", expanded: true },
          createElement("span", { slot: "trailing" }, "2"),
          createElement(ReactArkTreeItem, { value: "src/index.ts", label: "index.ts" }),
          createElement(ReactArkTreeItem, { value: "src/app.ts", label: "app.ts" })
        ),
        createElement(
          ReactArkTreeItem,
          { value: "docs", label: "docs" },
          createElement(ReactArkTreeItem, { value: "docs/guide.md", label: "guide.md", icon: "folder" })
        )
      )
    );
    await expect(errors).toEqual([]);
    await expectTreeWrappers(canvasElement, log);
  }
};

export const VueTree = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      setup: () => () =>
        h(
          VueArkTree,
          {
            label: "Arquivos",
            selection: "single",
            icons: "files",
            iconColor: "primary",
            onArkToggle: (event: CustomEvent<{ value: string; expanded: boolean }>) =>
              log.push(`toggle ${event.detail.value} ${event.detail.expanded}`),
            onArkSelectionChange: (event: CustomEvent<{ values: string[] }>) =>
              log.push(`selection ${JSON.stringify(event.detail.values)}`),
            onArkActivate: (event: CustomEvent<{ value: string }>) => log.push(`activate ${event.detail.value}`)
          },
          () => [
            h(VueArkTreeItem, { value: "src", label: "src", expanded: true }, () => [
              h("span", { slot: "trailing" }, "2"),
              h(VueArkTreeItem, { value: "src/index.ts", label: "index.ts" }),
              h(VueArkTreeItem, { value: "src/app.ts", label: "app.ts" })
            ]),
            h(VueArkTreeItem, { value: "docs", label: "docs" }, () => [
              h(VueArkTreeItem, { value: "docs/guide.md", label: "guide.md", icon: "folder" })
            ])
          ]
        )
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);
    await expectTreeWrappers(canvasElement, log);
    app.unmount();
  }
};

/**
 * O que os wrappers dos grupos entregam: o atributo do grupo vale para os filhos mesmo quando o wrapper do filho grava
 * o próprio padrão (o `size="md"` do Vue), os botões saem colados, o `value` do grupo de rádios marca a opção e o
 * handler do grupo recebe um `change` só por clique (o do rádio não chega a ele).
 */
async function expectGroupWrappers(canvasElement: HTMLElement, log: string[]): Promise<void> {
  const buttons = canvasElement.querySelector("ark-button-group") as HTMLElement;
  const [first, second] = Array.from(buttons.querySelectorAll<HTMLElement>("ark-button"));
  await waitFor(() => expect(second).toHaveAttribute("data-ark-group-pos", "last"));
  await expect(buttons).toHaveAttribute("role", "group");
  await expect(buttons).toHaveAttribute("aria-label", "Período");
  await expect(first).toHaveAttribute("data-ark-group-pos", "first");
  await expect(first).toHaveAttribute("size", "sm");
  await expect(first).toHaveAttribute("variant", "outline");
  await expect(
    Math.round((first.getBoundingClientRect().right - second.getBoundingClientRect().left) * 100) / 100
  ).toBe(1);

  const radios = canvasElement.querySelector("ark-radio-group") as HTMLElement;
  const radio = (value: string) => radios.querySelector(`ark-radio[value="${value}"]`) as HTMLElement;
  await waitFor(() => expect(radio("pro")).toHaveAttribute("checked", ""));
  await expect(radios).toHaveAttribute("role", "radiogroup");
  await expect(radios).toHaveAccessibleName("Plano");
  await expect(radios).toHaveAccessibleDescription("Escolha um plano.");
  await expect(radios).toHaveAttribute("aria-invalid", "true");
  await expect(radio("pro")).toHaveAttribute("size", "lg");
  await expect(radio("pro")).toHaveAttribute("name", "plano");
  await userEvent.click(within(radios).getByRole("radio", { name: "Equipe" }));
  await expect(radios).toHaveAttribute("value", "team");
  await expect(radio("pro").hasAttribute("checked")).toBe(false);
  await expect(log).toEqual(["radio team", "group team"]);
}

export const ReactGroups = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const render = reactRoot(canvasElement, errors);
    render(
      createElement(
        "div",
        null,
        createElement(
          ReactArkButtonGroup,
          { label: "Período", size: "sm", variant: "outline" },
          createElement(ReactArkButton, null, "Dia"),
          createElement(ReactArkButton, null, "Semana")
        ),
        createElement(
          ReactArkRadioGroup,
          {
            label: "Plano",
            name: "plano",
            value: "pro",
            size: "lg",
            errorMessage: "Escolha um plano.",
            onChange: (event) => log.push(`group ${event.detail.value}`)
          },
          createElement(ReactArkRadio, { value: "pro", label: "Profissional" }),
          createElement(ReactArkRadio, {
            value: "team",
            label: "Equipe",
            onChange: (event) => log.push(`radio ${event.detail.value}`)
          })
        )
      )
    );
    await expect(errors).toEqual([]);
    await expectGroupWrappers(canvasElement, log);
  }
};

export const VueGroups = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", null, [
          h(VueArkButtonGroup, { label: "Período", size: "sm", variant: "outline" }, () => [
            h(VueArkButton, null, () => "Dia"),
            h(VueArkButton, null, () => "Semana")
          ]),
          h(
            VueArkRadioGroup,
            {
              label: "Plano",
              name: "plano",
              value: "pro",
              size: "lg",
              errorMessage: "Escolha um plano.",
              onChange: (event: CustomEvent<{ value: string }>) => log.push(`group ${event.detail.value}`)
            },
            () => [
              h(VueArkRadio, { value: "pro", label: "Profissional" }),
              h(VueArkRadio, {
                value: "team",
                label: "Equipe",
                onChange: (event: CustomEvent<{ value: string }>) => log.push(`radio ${event.detail.value}`)
              })
            ]
          )
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);
    await expectGroupWrappers(canvasElement, log);
    app.unmount();
  }
};

// `value` do ArkRadioGroup: sem ele a escolha do usuário fica, com ele o app controla, e tirá-lo desmarca (ver
// radio-group-value.ts).
export const ReactRadioGroupValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const tree = (props: RadioGroupProps): ReactNode =>
      createElement(
        ReactArkRadioGroup,
        { name: "plano", ...props },
        createElement(ReactArkRadio, { value: "pro", label: "Profissional" }),
        createElement(ReactArkRadio, { value: "team", label: "Equipe" })
      );
    render(tree({ label: "Plano" }));
    await expectRadioGroupValue(canvasElement, async (props) => {
      render(tree(props));
    });
    await expect(errors).toEqual([]);
  }
};

export const VueRadioGroupValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const label = ref("Plano");
    const value = ref<string | undefined>(undefined);
    const app = createApp({
      setup: () => () =>
        h(VueArkRadioGroup, { name: "plano", label: label.value, value: value.value }, () => [
          h(VueArkRadio, { value: "pro", label: "Profissional" }),
          h(VueArkRadio, { value: "team", label: "Equipe" })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expectRadioGroupValue(canvasElement, async (props) => {
      label.value = props.label;
      value.value = props.value;
      await nextTick();
    });
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// O valor do campo no estado do app, como no README (ver field-value-wrapper.ts): o que a pessoa digita não vai para o
// HTML, nem a senha quando o campo volta à tela, e um reset volta ao valor inicial.
function FieldValueScreen(): ReactNode {
  const [state, setState] = useState({ nome: "Ana", nota: "Ligar", senha: "" });
  const [shown, setShown] = useState(true);
  const bind = (name: keyof typeof state) => ({
    name,
    value: state[name],
    onInput: (event: Event) => {
      const { value } = event.target as HTMLInputElement;
      setState((current) => ({ ...current, [name]: value }));
    }
  });
  return createElement(
    "form",
    null,
    createElement(ReactArkInput, { label: "Nome", ...bind("nome") }),
    createElement(ReactArkTextarea, { label: "Nota", ...bind("nota") }),
    shown && createElement(ReactArkInput, { label: "Senha", type: "password", ...bind("senha") }),
    createElement("button", { type: "button", "data-step": "", onClick: () => setShown(!shown) }, "Passo"),
    createElement("output", null, `${state.nome.length}/${state.nota.length}/${state.senha.length}`)
  );
}

export const ReactFieldValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    reactRoot(canvasElement, errors)(createElement(FieldValueScreen));
    await expectFieldValueWrapper(canvasElement);
    await expect(errors).toEqual([]);
  }
};

export const VueFieldValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const state = ref({ nome: "Ana", nota: "Ligar", senha: "" });
    const shown = ref(true);
    const bind = (name: keyof typeof state.value) => ({
      name,
      value: state.value[name],
      onInput: (event: Event) => {
        state.value[name] = (event.target as HTMLInputElement).value;
      }
    });
    const app = createApp({
      setup: () => () =>
        h("form", null, [
          h(VueArkInput, { label: "Nome", ...bind("nome") }),
          h(VueArkTextarea, { label: "Nota", ...bind("nota") }),
          shown.value ? h(VueArkInput, { label: "Senha", type: "password", ...bind("senha") }) : null,
          h(
            "button",
            {
              type: "button",
              "data-step": "",
              onClick: () => {
                shown.value = !shown.value;
              }
            },
            "Passo"
          ),
          h("output", `${state.value.nome.length}/${state.value.nota.length}/${state.value.senha.length}`)
        ])
    });
    app.config.warnHandler = (warning) => problems.push(warning);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expectFieldValueWrapper(canvasElement);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// Sem a prop `value`, o wrapper Vue não toca no `value` do elemento: o Vue grava `value` em todo render, e um
// `undefined` virava `""`, que apagava o texto digitado e desfazia a escolha do usuário a cada render do wrapper (uma
// mensagem de erro que aparece, um rótulo que muda). Com a prop o app controla, e tirá-la ainda limpa.
export const VueUncontrolledValueSurvivesRender = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const message = ref<string | undefined>(undefined);
    const controlled = ref<string | undefined>("fixo");
    const app = createApp({
      setup: () => () =>
        h("div", null, [
          h(VueArkInput, { label: "Nome", errorMessage: message.value }),
          h(VueArkTextarea, { label: "Notas", errorMessage: message.value }),
          h(VueArkSelect, {
            label: "Plano",
            errorMessage: message.value,
            options: [
              { value: "free", label: "Gratuito" },
              { value: "pro", label: "Profissional" }
            ]
          }),
          h(VueArkTabs, { testid: message.value }, () => [
            h(VueArkTab, { value: "t1", label: "Um" }, () => "1"),
            h(VueArkTab, { value: "t2", label: "Dois" }, () => "2")
          ]),
          h(VueArkCalendar, { testid: message.value }),
          h(VueArkShapePicker, { testid: message.value }),
          h(VueArkInput, { label: "Controlado", value: controlled.value, testid: "controlado" })
        ])
    });
    app.config.warnHandler = (warning) => problems.push(warning);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));
    await nextTick();

    const q = <T extends HTMLElement>(selector: string): T => canvasElement.querySelector(selector) as T;
    await userEvent.type(q("ark-input:not([testid]) input"), "Ana");
    await userEvent.type(q("ark-textarea textarea"), "Ligar amanhã");
    await userEvent.selectOptions(q("ark-select select"), "pro");
    await userEvent.click(canvasElement.querySelectorAll<HTMLElement>('ark-tabs [role="tab"]')[1]);
    await userEvent.click(canvasElement.querySelectorAll<HTMLElement>('[data-ark="calendar-day"]')[10]);
    await userEvent.click(canvasElement.querySelectorAll<HTMLElement>('[data-ark="shape-picker-option"]')[2]);
    const read = () => ({
      input: q<HTMLInputElement>("ark-input:not([testid]) input").value,
      textarea: q<HTMLTextAreaElement>("ark-textarea textarea").value,
      select: q<HTMLSelectElement>("ark-select select").value,
      tabs: q("ark-tabs").getAttribute("value"),
      calendar: q("ark-calendar").getAttribute("value"),
      shape: q("ark-shape-picker").getAttribute("value")
    });
    const chosen = read();
    await expect(chosen.input).toBe("Ana");
    await expect(chosen.tabs).toBe("t2");
    await expect(chosen.calendar).not.toBeNull();
    await expect(chosen.shape).not.toBeNull();

    message.value = "Revise os campos.";
    await nextTick();
    await expect(read()).toEqual(chosen);

    const field = q<HTMLInputElement>('ark-input[testid="controlado"] input');
    await expect(field.value).toBe("fixo");
    controlled.value = undefined;
    await nextTick();
    await expect(field.value).toBe("");
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// O ArkSelect mostra e envia o valor do estado do app em qualquer ordem de chegada entre ele e a lista (ver
// select-value-options.ts).
export const ReactSelectFollowsState = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    let state: SelectState = { options: [] };
    const update = (next: SelectState): void => {
      state = { ...state, ...next };
      render(
        createElement(
          "form",
          null,
          createElement(ReactArkSelect, {
            name: "uf",
            label: "Estado",
            placeholder: "Escolha",
            ...state,
            onChange: (event) => update({ value: event.detail.value })
          })
        )
      );
    };
    update({});
    await expectSelectFollowsState(canvasElement, async (next) => update(next));
    await expect(errors).toEqual([]);
  }
};

export const VueSelectFollowsState = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const state = ref<SelectState>({ options: [] });
    const plan = ref<string | undefined>(undefined);
    const app = createApp({
      setup: () => () =>
        h("form", null, [
          h(VueArkSelect, {
            name: "uf",
            label: "Estado",
            placeholder: "Escolha",
            ...state.value,
            onChange: (event: CustomEvent<{ value: string }>) => {
              state.value = { ...state.value, value: event.detail.value };
            }
          }),
          h(VueArkSelect, {
            testid: "plano",
            label: "Plano",
            value: plan.value,
            options: [
              { value: "free", label: "Gratuito" },
              { value: "pro", label: "Profissional" }
            ]
          })
        ])
    });
    app.config.warnHandler = (warning) => problems.push(warning);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expectSelectFollowsState(canvasElement, async (next) => {
      state.value = { ...state.value, ...next };
      await nextTick();
    });

    // Sem placeholder, um valor que chegou depois da montagem e volta a `undefined` leva o campo de volta à primeira
    // opção, como antes de haver valor. O Vue grava `""`, que não é opção nenhuma, e o campo ficava em branco.
    const select = canvasElement.querySelector('[data-testid="plano"]') as HTMLSelectElement;
    plan.value = "pro";
    await nextTick();
    await expect(select.value).toBe("pro");
    plan.value = undefined;
    await nextTick();
    await expect(select.value).toBe("free");
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// onOpen e onClose só para os eventos do próprio elemento (ver overlay-events.ts): um ark-menu ou uma aba fechável
// dentro de um ArkDialog chamava o onClose do diálogo, e o app o fechava.
export const ReactOverlayEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const on = (tag: string) => ({ onOpen: () => log.push(`${tag}:open`), onClose: () => log.push(`${tag}:close`) });
    const child = (text: string): ReactNode => createElement("span", { "data-child": "" }, text);
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(
        ReactArkDialog,
        { key: "dialog", label: "Editar", ...on("ark-dialog") },
        createElement("span", { key: "child", "data-child": "" }, "Corpo"),
        createElement("button", { key: "trigger", type: "button", id: "react-events-trigger" }, "Opções"),
        createElement(
          ReactArkMenu,
          { key: "menu", htmlFor: "react-events-trigger", "aria-label": "Opções", ...on("ark-menu") },
          createElement(ReactArkMenuItem, { value: "copy" }, child("Duplicar"))
        ),
        createElement(
          ReactArkTabs,
          {
            key: "tabs",
            label: "Arquivos",
            variant: "editor",
            onClose: (event: CustomEvent<{ value: string }>) => log.push(`ark-tabs:close:${event.detail.value}`)
          },
          createElement(ReactArkTab, { value: "t1", closable: true }, child("um.ts"))
        )
      ),
      createElement(ReactArkDrawer, { key: "drawer", label: "Filtros", ...on("ark-drawer") }, child("Corpo")),
      createElement(
        ReactArkCommandPalette,
        { key: "palette", label: "Comandos", ...on("ark-command-palette") },
        createElement(ReactArkCommandItem, { value: "a" }, child("Alpha"))
      ),
      createElement("button", { key: "popover-trigger", type: "button", id: "react-events-popover" }, "NAT"),
      createElement(
        ReactArkPopover,
        { key: "popover", htmlFor: "react-events-popover", ...on("ark-popover") },
        child("Verbete")
      )
    ]);
    await expect(errors).toEqual([]);
    await expectOwnOverlayEvents(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueOverlayEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const on = (tag: string) => ({
      onArkOpen: () => log.push(`${tag}:open`),
      onArkClose: () => log.push(`${tag}:close`)
    });
    const child = (text: string) => h("span", { "data-child": "" }, text);
    const app = createApp({
      render: () =>
        h("div", [
          h(VueArkDialog, { label: "Editar", ...on("ark-dialog") }, () => [
            child("Corpo"),
            h("button", { type: "button", id: "vue-events-trigger" }, "Opções"),
            h(VueArkMenu, { for: "vue-events-trigger", "aria-label": "Opções", ...on("ark-menu") }, () => [
              h(VueArkMenuItem, { value: "copy" }, () => child("Duplicar"))
            ]),
            h(
              VueArkTabs,
              {
                label: "Arquivos",
                variant: "editor",
                onArkClose: (event: CustomEvent<{ value: string }>) => log.push(`ark-tabs:close:${event.detail.value}`)
              },
              () => [h(VueArkTab, { value: "t1", closable: true }, () => child("um.ts"))]
            )
          ]),
          h(VueArkDrawer, { label: "Filtros", ...on("ark-drawer") }, () => child("Corpo")),
          h(VueArkCommandPalette, { label: "Comandos", ...on("ark-command-palette") }, () => [
            h(VueArkCommandItem, { value: "a" }, () => child("Alpha"))
          ]),
          h("button", { type: "button", id: "vue-events-popover" }, "NAT"),
          h(VueArkPopover, { for: "vue-events-popover", ...on("ark-popover") }, () => child("Verbete"))
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectOwnOverlayEvents(host, log);
    app.unmount();
  }
};

const EVENT_ROWS = [{ id: 1, name: "Ana" }];
const EVENT_COLUMNS: ArkDataViewColumn<{ id: number; name: string }>[] = [{ key: "name", label: "Nome" }];
const VIEW_EVENTS = ["ark-query-change", "ark-view-change", "ark-row-click", "ark-selection-change", "ark-reorder"];

// Os outros wrappers cujo elemento recebe conteúdo do app (ver overlay-events.ts): o onResize de um ArkSplitPane
// recebia o `ark-resize` de outro split-pane dentro de um painel dele, com os tamanhos do de dentro.
export const ReactContainerEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const on = (label: string, type: string) => (): void => {
      log.push(`${label}:${type}`);
    };
    const child = (text: string, slot?: string): ReactNode => createElement("span", { "data-child": "", slot }, text);
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(
        ReactArkSplitPane,
        { key: "split", style: { height: 200 }, onResize: on("ark-split-pane", "ark-resize") },
        createElement("div", { key: "side" }, child("Lateral")),
        createElement(
          ReactArkSplitPane,
          { key: "inner", direction: "vertical", onResize: on("inner", "ark-resize") },
          createElement("div", { key: "editor" }, "Editor"),
          createElement("div", { key: "console" }, "Console")
        )
      ),
      createElement(
        ReactArkCarousel,
        { key: "carousel", onSlideChange: on("ark-carousel", "ark-slide-change") },
        createElement("div", { key: "one" }, child("Um")),
        createElement("div", { key: "two" }, "Dois")
      ),
      createElement(
        ReactArkNav,
        { key: "nav", label: "Principal", onCollapse: on("ark-nav", "ark-collapse") },
        createElement(
          ReactArkNavGroup,
          { label: "Explorador", expandable: true, open: true, onToggle: on("ark-nav-group", "ark-toggle") },
          createElement(
            ReactArkTree,
            {
              label: "Arquivos",
              onToggle: on("ark-tree", "ark-toggle"),
              onSelectionChange: on("ark-tree", "ark-selection-change"),
              onActivate: on("ark-tree", "ark-activate")
            },
            createElement(
              ReactArkTreeItem,
              { value: "src", label: "src" },
              child("2", "trailing"),
              createElement(ReactArkTreeItem, { value: "a", label: "a.ts" })
            )
          )
        )
      ),
      createElement(
        ReactArkDataView,
        {
          key: "view",
          rows: EVENT_ROWS,
          columns: EVENT_COLUMNS,
          onQueryChange: on("ark-data-view", "ark-query-change"),
          onViewChange: on("ark-data-view", "ark-view-change"),
          onRowClick: on("ark-data-view", "ark-row-click"),
          onSelectionChange: on("ark-data-view", "ark-selection-change"),
          onReorder: on("ark-data-view", "ark-reorder")
        },
        child("Filtros", "toolbar")
      )
    ]);
    await expect(errors).toEqual([]);
    await expectOwnContainerEvents(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueContainerEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const on = (label: string, type: string) => (): void => {
      log.push(`${label}:${type}`);
    };
    const child = (text: string, slot?: string) => h("span", { "data-child": "", slot }, text);
    const app = createApp({
      render: () =>
        h("div", [
          h(VueArkSplitPane, { style: { height: "200px" }, onArkResize: on("ark-split-pane", "ark-resize") }, () => [
            h("div", [child("Lateral")]),
            h(VueArkSplitPane, { direction: "vertical", onArkResize: on("inner", "ark-resize") }, () => [
              h("div", "Editor"),
              h("div", "Console")
            ])
          ]),
          h(VueArkCarousel, { onArkSlideChange: on("ark-carousel", "ark-slide-change") }, () => [
            h("div", [child("Um")]),
            h("div", "Dois")
          ]),
          h(VueArkNav, { label: "Principal", onArkCollapse: on("ark-nav", "ark-collapse") }, () => [
            h(
              VueArkNavGroup,
              { label: "Explorador", expandable: true, open: true, onArkToggle: on("ark-nav-group", "ark-toggle") },
              () => [
                h(
                  VueArkTree,
                  {
                    label: "Arquivos",
                    onArkToggle: on("ark-tree", "ark-toggle"),
                    onArkSelectionChange: on("ark-tree", "ark-selection-change"),
                    onArkActivate: on("ark-tree", "ark-activate")
                  },
                  () => [
                    h(VueArkTreeItem, { value: "src", label: "src" }, () => [
                      child("2", "trailing"),
                      h(VueArkTreeItem, { value: "a", label: "a.ts" })
                    ])
                  ]
                )
              ]
            )
          ]),
          h(
            VueArkDataView,
            {
              rows: EVENT_ROWS,
              columns: EVENT_COLUMNS as ArkDataViewVueColumn[],
              ...Object.fromEntries(
                VIEW_EVENTS.map((type) => [
                  `on${type.replace(/(^|-)(\w)/g, (_, _dash, letter: string) => letter.toUpperCase())}`,
                  on("ark-data-view", type)
                ])
              )
            },
            () => [child("Filtros", "toolbar")]
          )
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectOwnContainerEvents(host, log);
    app.unmount();
  }
};

// O ark-toggle das seções de um accordion (ver overlay-events.ts): o do accordion aninhado num painel não chega ao
// onToggle do externo nem ao da seção que o contém.
export const ReactAccordionEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const on =
      (label: string) =>
      (event: CustomEvent<ArkAccordionToggleDetail>): void => {
        log.push(
          label === "item-a" ? `item-a:${event.detail.open}` : `${label}:${event.detail.value}:${event.detail.open}`
        );
      };
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(
        ReactArkAccordion,
        { key: "outer", onToggle: on("outer") },
        createElement(
          ReactArkAccordionItem,
          { heading: "Seção A", value: "a", open: true, onToggle: on("item-a") },
          createElement("span", { "data-child": "" }, "Filho"),
          createElement(
            ReactArkAccordion,
            { onToggle: on("inner") },
            createElement(ReactArkAccordionItem, { heading: "Seção B", value: "b" }, createElement("p", null, "B"))
          )
        )
      )
    ]);
    await expect(errors).toEqual([]);
    await expectOwnAccordionEvents(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueAccordionEventsAreItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const on =
      (label: string) =>
      (event: CustomEvent<ArkAccordionToggleDetail>): void => {
        log.push(
          label === "item-a" ? `item-a:${event.detail.open}` : `${label}:${event.detail.value}:${event.detail.open}`
        );
      };
    const app = createApp({
      render: () =>
        h("div", [
          h(VueArkAccordion, { onArkToggle: on("outer") }, () => [
            h(VueArkAccordionItem, { heading: "Seção A", value: "a", open: true, onArkToggle: on("item-a") }, () => [
              h("span", { "data-child": "" }, "Filho"),
              h(VueArkAccordion, { onArkToggle: on("inner") }, () => [
                h(VueArkAccordionItem, { heading: "Seção B", value: "b" }, () => [h("p", "B")])
              ])
            ])
          ])
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectOwnAccordionEvents(host, log);
    app.unmount();
  }
};

// ark-tab-panel pelos wrappers: painéis depois da faixa, ligados e trocados pela aba (tab-panels-wrapper.ts).
export const ReactTabPanels = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(
        ReactArkTabs,
        { key: "tabs", label: "Seções" },
        createElement(ReactArkTab, { key: "t1", value: "t1" }, "Um"),
        createElement(ReactArkTab, { key: "t2", value: "t2" }, "Dois")
      ),
      createElement(ReactArkTabPanel, { key: "p1", value: "t1" }, "Painel um"),
      createElement(ReactArkTabPanel, { key: "p2", value: "t2" }, createElement("button", { type: "button" }, "Ação"))
    ]);
    await expect(errors).toEqual([]);
    await expectTabPanelsWrapper(canvasElement.lastElementChild as HTMLElement);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueTabPanels = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      render: () => [
        h(VueArkTabs, { label: "Seções" }, () => [
          h(VueArkTab, { value: "t1" }, () => "Um"),
          h(VueArkTab, { value: "t2" }, () => "Dois")
        ]),
        h(VueArkTabPanel, { value: "t1" }, () => "Painel um"),
        h(VueArkTabPanel, { value: "t2" }, () => h("button", { type: "button" }, "Ação"))
      ]
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectTabPanelsWrapper(host);
    app.unmount();
  }
};

// ark-timeline pelos wrappers: lista, itens, data e o último marcado (timeline-wrapper.ts).
export const ReactTimeline = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(
        ReactArkTimeline,
        { key: "timeline", orientation: "horizontal" },
        createElement(
          ReactArkTimelineItem,
          { key: "a", heading: "Concluiu", datetime: "2026-11-20", intent: "success" },
          "Seis lições"
        ),
        createElement(ReactArkTimelineItem, { key: "b", heading: "Começou" })
      )
    ]);
    await expect(errors).toEqual([]);
    await expectTimelineWrapper(canvasElement.lastElementChild as HTMLElement);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueTimeline = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      render: () =>
        h(VueArkTimeline, { orientation: "horizontal" }, () => [
          h(
            VueArkTimelineItem,
            { heading: "Concluiu", datetime: "2026-11-20", intent: "success" },
            () => "Seis lições"
          ),
          h(VueArkTimelineItem, { heading: "Começou" })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectTimelineWrapper(host);
    app.unmount();
  }
};

// ark-stepper pelos wrappers: passos, controles e o onChange só do próprio indicador (stepper-wrapper.ts).
export const ReactStepper = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(
        ReactArkStepper,
        {
          key: "stepper",
          label: "Lição",
          controls: true,
          lang: "en",
          onChange: (event: CustomEvent<{ value: number }>) => log.push(`change:${event.detail.value}`)
        },
        createElement(ReactArkStep, { key: "a", label: "Região" }),
        createElement(
          ReactArkStep,
          { key: "b", label: "AZs" },
          createElement("label", null, createElement("input", { type: "checkbox" }), "Revisar")
        ),
        createElement(ReactArkStep, { key: "c", label: "VPC" })
      )
    ]);
    await expect(errors).toEqual([]);
    await expectStepperWrapper(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueStepper = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      render: () =>
        h(
          VueArkStepper,
          {
            label: "Lição",
            controls: true,
            lang: "en",
            onChange: (event: CustomEvent<{ value: number }>) => log.push(`change:${event.detail.value}`)
          },
          () => [
            h(VueArkStep, { label: "Região" }),
            h(VueArkStep, { label: "AZs" }, () => h("label", [h("input", { type: "checkbox" }), "Revisar"])),
            h(VueArkStep, { label: "VPC" })
          ]
        )
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectStepperWrapper(host, log);
    app.unmount();
  }
};

// ark-slider pelos wrappers: nome, marcas, format pela propriedade e o change (slider-wrapper.ts).
export const ReactSlider = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(ReactArkSlider, {
        key: "slider",
        label: "Volume",
        value: 30,
        marks: [0, 50, 100],
        format: formatPercent,
        onChange: (event: CustomEvent<{ value?: number }>) => log.push(`change:${event.detail.value}`)
      })
    ]);
    await expect(errors).toEqual([]);
    await expectSliderWrapper(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueSlider = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      render: () =>
        h(VueArkSlider, {
          label: "Volume",
          value: 30,
          marks: [0, 50, 100],
          format: formatPercent,
          onChange: (event: CustomEvent<{ value?: number }>) => log.push(`change:${event.detail.value}`)
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectSliderWrapper(host, log);
    app.unmount();
  }
};

// ark-timer pelos wrappers: regressiva curta com onTick e onExpire (timer-wrapper.ts).
export const ReactTimer = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(ReactArkTimer, {
        key: "timer",
        label: "Desafio",
        duration: 2,
        running: true,
        onTick: (event: CustomEvent<{ seconds: number }>) => log.push(`tick:${event.detail.seconds}`),
        onExpire: () => log.push("expire")
      }),
      createElement(ReactArkTimer, {
        key: "late",
        label: "Prova",
        deadline: "2026-01-01T00:00:00Z",
        running: true,
        onExpire: () => log.push("late")
      })
    ]);
    await expect(errors).toEqual([]);
    await expectTimerWrapper(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueTimer = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      render: () =>
        h("div", [
          h(VueArkTimer, {
            label: "Desafio",
            duration: 2,
            running: true,
            onArkTick: (event: CustomEvent<{ seconds: number }>) => log.push(`tick:${event.detail.seconds}`),
            onArkExpire: () => log.push("expire")
          }),
          h(VueArkTimer, {
            label: "Prova",
            deadline: "2026-01-01T00:00:00Z",
            running: true,
            onArkExpire: () => log.push("late")
          })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectTimerWrapper(host, log);
    app.unmount();
  }
};

// ark-otp-input pelos wrappers: campo único com one-time-code e o onComplete (otp-wrapper.ts).
export const ReactOtpInput = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(ReactArkOtpInput, {
        key: "otp",
        label: "Código",
        length: 4,
        onComplete: (event: CustomEvent<{ value: string }>) => log.push(`complete:${event.detail.value}`)
      })
    ]);
    await expect(errors).toEqual([]);
    await expectOtpWrapper(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueOtpInput = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      render: () =>
        h(VueArkOtpInput, {
          label: "Código",
          length: 4,
          onArkComplete: (event: CustomEvent<{ value: string }>) => log.push(`complete:${event.detail.value}`)
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectOtpWrapper(host, log);
    app.unmount();
  }
};

// ark-combobox pelos wrappers: opções, value, nome acessível, ark-query e change (conferência em combobox-wrapper.ts).
export const ReactCombobox = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(ReactArkCombobox, {
        key: "combobox",
        label: "Pessoa",
        options: COMBOBOX_OPTIONS,
        value: "ana",
        onChange: (event) => log.push(`change:${event.detail.value}`),
        onQuery: (event) => log.push(`query:${event.detail.query}`)
      })
    ]);
    await expect(errors).toEqual([]);
    await expectComboboxWrapper(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueCombobox = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      render: () =>
        h(VueArkCombobox, {
          label: "Pessoa",
          options: COMBOBOX_OPTIONS,
          value: "ana",
          onChange: (event: CustomEvent<{ value: string }>) => log.push(`change:${event.detail.value}`),
          onArkQuery: (event: CustomEvent<{ query: string }>) => log.push(`query:${event.detail.query}`)
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectComboboxWrapper(host, log);
    app.unmount();
  }
};

// ark-breadcrumb pelos wrappers: o onNavigate recebe só o ark-navigate dos próprios itens (breadcrumb-wrapper.ts).
export const ReactBreadcrumb = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )([
      createElement(
        ReactArkBreadcrumb,
        {
          key: "trail",
          label: "Trilha",
          onNavigate: (event) => {
            log.push(`navigate:${event.detail.href}`);
            event.preventDefault();
          }
        },
        createElement(ReactArkBreadcrumbItem, { key: "a", href: "#inicio" }, "Início"),
        createElement(ReactArkBreadcrumbItem, { key: "b", href: "#docs" }, "Docs"),
        createElement(
          ReactArkBreadcrumbItem,
          { key: "c" },
          "Atual ",
          createElement(ReactArkButton, { href: "#botao", size: "xs" }, "Botão")
        )
      )
    ]);
    await expect(errors).toEqual([]);
    await expectBreadcrumbWrapper(canvasElement.lastElementChild as HTMLElement, log);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueBreadcrumb = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      render: () =>
        h(
          VueArkBreadcrumb,
          {
            label: "Trilha",
            onArkNavigate: (event: CustomEvent<{ href: string }>) => {
              log.push(`navigate:${event.detail.href}`);
              event.preventDefault();
            }
          },
          () => [
            h(VueArkBreadcrumbItem, { href: "#inicio" }, () => "Início"),
            h(VueArkBreadcrumbItem, { href: "#docs" }, () => "Docs"),
            h(VueArkBreadcrumbItem, null, () => [
              "Atual ",
              h(VueArkButton, { href: "#botao", size: "xs" }, () => "Botão")
            ])
          ]
        )
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expect(problems).toEqual([]);
    await expectBreadcrumbWrapper(host, log);
    app.unmount();
  }
};

// O React atualiza um único filho de texto por `textContent`, que apaga os outros nós do host: o link e o separador
// de um ark-breadcrumb-item e o cabeçalho de um ark-accordion-item com texto solto no painel. Depois de um novo render
// com outro texto, os nós próprios voltam ao lugar.
export const ReactStringChildSurvivesRerender = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const scene = (text: string): ReactNode => [
      createElement(
        ReactArkBreadcrumb,
        { key: "trail", label: "Trilha" },
        createElement(ReactArkBreadcrumbItem, { key: "a", href: "#a" }, "Início"),
        createElement(ReactArkBreadcrumbItem, { key: "b", href: "#b" }, text),
        createElement(ReactArkBreadcrumbItem, { key: "c" }, "Atual")
      ),
      createElement(ReactArkAccordionItem, { key: "section", heading: "Seção", open: true }, text)
    ];
    render(scene("Projetos"));
    const scope = canvasElement.lastElementChild as HTMLElement;
    const second = scope.querySelectorAll("ark-breadcrumb-item")[1] as HTMLElement;
    const section = scope.querySelector("ark-accordion-item") as HTMLElement;
    const parts = () => ({
      link: second.querySelector('[data-ark-chrome="link"]') !== null,
      separator: second.querySelector('[data-ark-chrome="separator"]') !== null,
      header: section.querySelector('[data-ark-chrome="header"]') !== null
    });
    await expect(parts()).toEqual({ link: true, separator: true, header: true });

    render(scene("Arquivos"));
    await waitFor(() => expect(parts()).toEqual({ link: true, separator: true, header: true }));
    await expect(second.textContent).toContain("Arquivos");
    await expect(within(scope).getByRole("link", { name: "Arquivos" })).toBeInTheDocument();
    await expect(within(scope).getByRole("button", { name: "Seção" })).toHaveAttribute("aria-expanded", "true");
    await expect(errors).toEqual([]);
  }
};

// Os wrappers React passam um texto solto como lista de um item: o React atualiza o nó de texto no lugar e nunca
// tira os nós do componente do host (sem a lista, ele usava `textContent` e os elementos tinham de devolvê-los). A
// tag crua, sem wrapper, continua pelo caminho do elemento, que devolve os nós.
export const ReactLoneTextUpdatesInPlace = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const scene = (text: string): ReactNode => [
      createElement(ReactArkCheckbox, { key: "checkbox" }, text),
      createElement(ReactArkSwitch, { key: "switch" }, text),
      createElement(ReactArkButton, { key: "button", href: "#destino" }, text),
      createElement(ReactArkEmpty, { key: "empty", heading: "Título", description: "Descrição" }, text),
      createElement("ark-checkbox", { key: "raw" }, text)
    ];
    render(scene("Primeiro"));
    const scope = canvasElement.lastElementChild as HTMLElement;
    const hosts = [...scope.children] as HTMLElement[];
    await waitFor(() => expect(hosts.every((host) => host.querySelector("[data-ark-chrome], [data-ark]"))).toBe(true));
    const own = hosts.map((host) => [...host.children]);
    const texts = hosts.map((host) => [...host.childNodes].find((node) => node.nodeType === Node.TEXT_NODE));
    const removed: Node[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) removed.push(...record.removedNodes);
    });
    for (const host of hosts.slice(0, 4)) observer.observe(host, { childList: true });

    render(scene("Segundo"));
    await waitFor(() => expect(hosts.every((host) => host.textContent?.includes("Segundo"))).toBe(true));
    observer.disconnect();
    // Pelos wrappers: nada saiu do host e o nó de texto é o mesmo, com o texto novo.
    await expect(removed).toEqual([]);
    for (const [index, text] of texts.slice(0, 4).entries()) {
      await expect(text?.isConnected).toBe(true);
      await expect(text?.nodeValue).toBe("Segundo");
      await expect(own[index].every((node) => node.parentNode === hosts[index])).toBe(true);
    }
    // Pela tag crua: o texto foi trocado por textContent, e os nós do componente voltaram.
    await waitFor(() => expect(own[4].every((node) => node.parentNode === hosts[4])).toBe(true));
    await expect(errors).toEqual([]);
  }
};

// Atributos opt-in da 1.10.0 pelos wrappers: cada prop nova chega ao elemento (conferência comum em
// opt-in-attributes.ts, a mesma cena nos três frameworks).
export const ReactOptInAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const rejects: string[] = [];
    const render = reactRoot(canvasElement, errors);
    render(
      createElement(
        "div",
        null,
        createElement(ReactArkTextarea, { label: "Notas", autosize: true, maxRows: 4 }),
        createElement(ReactArkSwitch, { labelPosition: "start", helper: "Um resumo por dia." }, "Resumo"),
        createElement(ReactArkDataView, { view: "table", rows: OPT_IN_ROWS, columns: OPT_IN_COLUMNS }),
        createElement(ReactArkButton, { softDisabled: true }, "Executar"),
        createElement(ReactArkDatepicker, {
          input: true,
          mode: "date",
          label: "Prazo",
          required: true,
          errorMessage: "Obrigatório",
          size: "sm",
          fullWidth: true
        }),
        createElement(ReactArkFileInput, {
          accept: ".png",
          strictAccept: true,
          maxSize: 1024,
          transient: true,
          multiple: true,
          onReject: (event: Event) => rejects.push(rejectEntry(event))
        })
      )
    );
    await expect(errors).toEqual([]);
    await expectOptInAttributes(canvasElement, rejects);
  }
};

export const VueOptInAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const rejects: string[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(VueArkTextarea, { label: "Notas", autosize: true, maxRows: 4 }),
          h(VueArkSwitch, { labelPosition: "start", helper: "Um resumo por dia." }, () => "Resumo"),
          h(VueArkDataView, { view: "table", rows: OPT_IN_ROWS, columns: OPT_IN_COLUMNS }),
          h(VueArkButton, { softDisabled: true }, () => "Executar"),
          h(VueArkDatepicker, {
            input: true,
            mode: "date",
            label: "Prazo",
            required: true,
            errorMessage: "Obrigatório",
            size: "sm",
            fullWidth: true
          }),
          h(VueArkFileInput, {
            accept: ".png",
            strictAccept: true,
            maxSize: 1024,
            transient: true,
            multiple: true,
            onArkReject: (event: Event) => rejects.push(rejectEntry(event))
          })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);
    await expectOptInAttributes(canvasElement, rejects);
    app.unmount();
  }
};

// O texto recusado do campo de data chega ao handler do wrapper e, com `keepInvalid`, fica no campo (conferência comum
// em datepicker-refused-wrapper.ts).
export const ReactDatepickerRefusedText = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const refused: ArkDatepickerInvalidDetail[] = [];
    const render = reactRoot(canvasElement, errors);
    render(
      createElement(ReactArkDatepicker, {
        ...REFUSED_PROPS,
        onInvalid: (detail: ArkDatepickerInvalidDetail) => refused.push(detail)
      })
    );
    await expectDatepickerRefusedWrapper(canvasElement, refused);
    await expect(errors).toEqual([]);
  }
};

export const VueDatepickerRefusedText = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const refused: ArkDatepickerInvalidDetail[] = [];
    const app = createApp({
      setup: () => () =>
        h(VueArkDatepicker, {
          ...REFUSED_PROPS,
          onArkInvalid: (detail: ArkDatepickerInvalidDetail) => refused.push(detail)
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await expectDatepickerRefusedWrapper(canvasElement, refused);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// Recursos opt-in da 1.10.0 em elementos existentes, pelos wrappers (conferência comum em more-opt-in-attributes.ts).
export const ReactMoreOptInAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const render = reactRoot(canvasElement, errors);
    render(
      createElement(
        "div",
        null,
        createElement(
          ReactArkToggleGroup,
          { orientation: "vertical" },
          createElement(ReactArkToggle, { value: "a" }, "A"),
          createElement(ReactArkToggle, { value: "b" }, "B"),
          createElement(ReactArkToggle, { value: "c" }, "C")
        ),
        createElement(
          ReactArkRadioGroup,
          { label: "Plano", variant: "card" },
          createElement(ReactArkRadio, { value: "basico", helper: "Um projeto." }, "Básico"),
          createElement(ReactArkRadio, { value: "time", helper: "Até 10 pessoas." }, "Time")
        ),
        createElement(ReactArkCheckbox, { variant: "card", helper: "Toda segunda-feira." }, "Resumo"),
        createElement(
          ReactArkCard,
          {
            heading: "Detalhe",
            href: "#detalhe",
            onNavigate: (event: CustomEvent<{ href: string }>) => {
              event.preventDefault();
              log.push(`card:${event.detail.href}`);
            }
          },
          createElement("div", { slot: "media", style: { height: "2rem" } }),
          "Corpo",
          createElement(ReactArkButton, { slot: "actions", href: "#interno" }, "Abrir")
        ),
        createElement(ReactArkProgress, { variant: "ring", value: 40, showValue: true, lang: "pt" }),
        createElement(ReactArkProgress, { segments: 4, value: 2, max: 4, localeJson: '{"progress":"Etapas"}' }),
        createElement(ReactArkBadge, { removable: true, onRemove: () => log.push("remove") }, "Tag"),
        createElement(
          ReactArkBreadcrumb,
          { separator: "slash" },
          createElement(ReactArkBreadcrumbItem, { href: "#a" }, "A"),
          createElement(ReactArkBreadcrumbItem, null, "B")
        )
      )
    );
    await expect(errors).toEqual([]);
    await expectMoreOptInAttributes(canvasElement, log);
  }
};

export const VueMoreOptInAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const app = createApp({
      setup: () => () =>
        h("div", [
          h(VueArkToggleGroup, { orientation: "vertical" }, () => [
            h(VueArkToggle, { value: "a" }, () => "A"),
            h(VueArkToggle, { value: "b" }, () => "B"),
            h(VueArkToggle, { value: "c" }, () => "C")
          ]),
          h(VueArkRadioGroup, { label: "Plano", variant: "card" }, () => [
            h(VueArkRadio, { value: "basico", helper: "Um projeto." }, () => "Básico"),
            h(VueArkRadio, { value: "time", helper: "Até 10 pessoas." }, () => "Time")
          ]),
          h(VueArkCheckbox, { variant: "card", helper: "Toda segunda-feira." }, () => "Resumo"),
          h(
            VueArkCard,
            {
              heading: "Detalhe",
              href: "#detalhe",
              onArkNavigate: (event: CustomEvent<{ href: string }>) => {
                event.preventDefault();
                log.push(`card:${event.detail.href}`);
              }
            },
            () => [
              h("div", { slot: "media", style: "height: 2rem" }),
              "Corpo",
              h(VueArkButton, { slot: "actions", href: "#interno" }, () => "Abrir")
            ]
          ),
          h(VueArkProgress, { variant: "ring", value: 40, showValue: true, lang: "pt" }),
          h(VueArkProgress, { segments: 4, value: 2, max: 4, localeJson: '{"progress":"Etapas"}' }),
          h(VueArkBadge, { removable: true, onArkRemove: () => log.push("remove") }, () => "Tag"),
          h(VueArkBreadcrumb, { separator: "slash" }, () => [
            h(VueArkBreadcrumbItem, { href: "#a" }, () => "A"),
            h(VueArkBreadcrumbItem, null, () => "B")
          ])
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.mount(mountPoint(canvasElement));
    await nextTick();
    await expect(problems).toEqual([]);
    await expectMoreOptInAttributes(canvasElement, log);
    app.unmount();
  }
};

// O teclado, a câmera, o botão de concluir, o código que quebra em linhas e os pares empilhados pelos wrappers
// (phone-fields-wrapper.ts).
export const ReactPhoneFields = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const scene = (on: boolean): ReactNode => {
      const correction = on ? ({ autocapitalize: "none", autocorrect: "off" } as const) : {};
      const keyboard = on ? ({ inputmode: "numeric", enterkeyhint: "next", ...correction } as const) : {};
      return createElement(
        "form",
        null,
        createElement(ReactArkInput, { label: "Nome", ...keyboard }),
        createElement(ReactArkTextarea, { label: "Nota", ...keyboard }),
        createElement(ReactArkCombobox, { label: "Cidade", options: COMBOBOX_OPTIONS, ...keyboard }),
        createElement(ReactArkDatepicker, { label: "Entrega", input: true, doneButton: on, ...keyboard }),
        createElement(ReactArkFileInput, { label: "Foto", capture: on ? "environment" : undefined }),
        createElement(ReactArkOtpInput, { label: "Código", rows: on ? "auto" : undefined }),
        createElement(ReactArkKvEditor, { rows: [], stackRows: on, ...correction })
      );
    };
    render(scene(true));
    await expect(errors).toEqual([]);
    await expectPhoneFieldsWrapper(canvasElement.lastElementChild as HTMLElement, (on) => {
      render(scene(on));
    });

    // Os nomes do React para as mesmas props, que ele escreve ora como propriedade, ora como atributo: no wrapper e na
    // tag direta.
    const names = {
      inputMode: "numeric",
      enterKeyHint: "next",
      autoCapitalize: "none",
      autoCorrect: "off"
    } as const;
    const root = render(
      createElement(
        "form",
        null,
        createElement(ReactArkInput, { label: "Nome", ...names }),
        createElement("ark-input", { label: "Nome", ...names }),
        createElement("ark-input", { label: "Nome", spellcheck: "false" })
      )
    );
    const [wrapper, tag, spelling] = Array.from(canvasElement.querySelectorAll("ark-input"));
    for (const host of [wrapper, tag]) {
      const field = host.querySelector("input") as HTMLInputElement;
      for (const [name, value] of Object.entries(names)) {
        await waitFor(() => expect([name, field.getAttribute(name)]).toEqual([name, value]));
      }
    }
    await expect(spelling).toHaveAttribute("spellcheck", "false");
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VuePhoneFields = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const on = ref(true);
    const app = createApp({
      render: () => {
        const correction = on.value ? ({ autocapitalize: "none", autocorrect: "off" } as const) : {};
        const keyboard = on.value ? ({ inputmode: "numeric", enterkeyhint: "next", ...correction } as const) : {};
        return h("form", [
          h(VueArkInput, { label: "Nome", ...keyboard }),
          h(VueArkTextarea, { label: "Nota", ...keyboard }),
          h(VueArkCombobox, { label: "Cidade", options: COMBOBOX_OPTIONS, ...keyboard }),
          h(VueArkDatepicker, { label: "Entrega", input: true, doneButton: on.value, ...keyboard }),
          h(VueArkFileInput, { label: "Foto", capture: on.value ? "environment" : undefined }),
          h(VueArkOtpInput, { label: "Código", rows: on.value ? "auto" : undefined }),
          h(VueArkKvEditor, { rows: [], stackRows: on.value, ...correction })
        ]);
      }
    });
    app.config.warnHandler = (text) => problems.push(text);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectPhoneFieldsWrapper(host, async (next) => {
      on.value = next;
      await nextTick();
    });
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// variant="chip" pelos wrappers: o grupo grava a variante nos itens e ela sobrevive a um novo render
// (chip-group-wrapper.ts).
export const ReactChipGroup = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const scene = (count: number): ReactNode =>
      createElement(
        "div",
        null,
        createElement(
          ReactArkToggleGroup,
          { variant: "chip", multiple: true },
          createElement(ReactArkToggle, { value: "design" }, "Design"),
          createElement(ReactArkToggle, { value: "codigo" }, `Código ${count}`)
        ),
        createElement(ReactArkToggle, { variant: "chip", value: "solto" }, "Solto")
      );
    const root = render(scene(1));
    await expect(errors).toEqual([]);
    await expectChipGroupWrapper(canvasElement.lastElementChild as HTMLElement, () => {
      render(scene(2));
    });
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueChipGroup = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const count = ref(1);
    const app = createApp({
      render: () =>
        h("div", null, [
          h(VueArkToggleGroup, { variant: "chip", multiple: true }, () => [
            h(VueArkToggle, { value: "design" }, () => "Design"),
            h(VueArkToggle, { value: "codigo" }, () => `Código ${count.value}`)
          ]),
          h(VueArkToggle, { variant: "chip", value: "solto" }, () => "Solto")
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectChipGroupWrapper(host, async () => {
      count.value = 2;
      await nextTick();
    });
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// animated do accordion pelos wrappers: o accordion grava o atributo nas seções e ele sobrevive a um novo render
// (accordion-animated-wrapper.ts).
export const ReactAccordionAnimated = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const scene = (count: number): ReactNode =>
      createElement(
        "div",
        { style: { "--ark-duration-default": "60s" } as CSSProperties },
        createElement(
          ReactArkAccordion,
          { animated: true },
          createElement(
            ReactArkAccordionItem,
            { heading: "Conta", value: "conta", open: true },
            createElement("p", null, "Nome")
          ),
          createElement(
            ReactArkAccordionItem,
            { heading: `Avisos ${count}`, value: "avisos" },
            createElement("p", null, "E-mail")
          )
        ),
        createElement(
          ReactArkAccordionItem,
          { heading: "Detalhes", value: "detalhes", animated: true, open: true },
          createElement("p", null, "Três itens")
        )
      );
    const root = render(scene(1));
    await expect(errors).toEqual([]);
    await expectAccordionAnimatedWrapper(canvasElement.lastElementChild as HTMLElement, () => {
      render(scene(2));
    });
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueAccordionAnimated = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const count = ref(1);
    const app = createApp({
      render: () =>
        h("div", { style: "--ark-duration-default: 60s" }, [
          h(VueArkAccordion, { animated: true }, () => [
            h(VueArkAccordionItem, { heading: "Conta", value: "conta", open: true }, () => h("p", null, "Nome")),
            h(VueArkAccordionItem, { heading: `Avisos ${count.value}`, value: "avisos" }, () => h("p", null, "E-mail"))
          ]),
          h(VueArkAccordionItem, { heading: "Detalhes", value: "detalhes", animated: true, open: true }, () =>
            h("p", null, "Três itens")
          )
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectAccordionAnimatedWrapper(host, async () => {
      count.value = 2;
      await nextTick();
    });
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// name dos seletores desenhados pelos wrappers: a escolha entra no FormData do formulário (form-name-wrapper.ts).
const FORM_COLORS = [
  { name: "Grafite", value: "#111111" },
  { name: "Carvão", value: "#222222" }
];

export const ReactFormName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const root = reactRoot(
      canvasElement,
      errors
    )(
      createElement(
        "form",
        null,
        createElement(
          ReactArkToggleGroup,
          { name: "filtros", multiple: true, value: "a,b" },
          createElement(ReactArkToggle, { value: "a" }, "A"),
          createElement(ReactArkToggle, { value: "b" }, "B"),
          createElement(ReactArkToggle, { value: "c" }, "C")
        ),
        createElement(ReactArkShapePicker, { name: "forma", value: "circle" }),
        createElement(ReactArkColorSwatches, { name: "cor", value: "#111111", colors: FORM_COLORS })
      )
    );
    await expect(errors).toEqual([]);
    await expectFormNameWrapper(canvasElement.lastElementChild as HTMLElement);
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueFormName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      render: () =>
        h("form", null, [
          h(VueArkToggleGroup, { name: "filtros", multiple: true, value: "a,b" }, () => [
            h(VueArkToggle, { value: "a" }, () => "A"),
            h(VueArkToggle, { value: "b" }, () => "B"),
            h(VueArkToggle, { value: "c" }, () => "C")
          ]),
          h(VueArkShapePicker, { name: "forma", value: "circle" }),
          h(VueArkColorSwatches, { name: "cor", value: "#111111", colors: FORM_COLORS })
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectFormNameWrapper(host);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// defaultChecked e defaultValue pelos wrappers: chegam ao elemento como propriedade e valem no reset
// (form-default-wrapper.ts).
export const ReactFormDefaults = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const root = render(
      createElement(
        "form",
        null,
        createElement(ReactArkCheckbox, { name: "aceite", defaultChecked: true, label: "Aceito" }),
        createElement(
          ReactArkToggleGroup,
          { name: "vista", value: "lista", defaultValue: "grade", "aria-label": "Vista" },
          createElement(ReactArkToggle, { value: "lista" }, "Lista"),
          createElement(ReactArkToggle, { value: "grade" }, "Grade")
        )
      )
    );
    await expect(errors).toEqual([]);
    await expectFormDefaultsWrapper(canvasElement);
    root.unmount();
  }
};

export const VueFormDefaults = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      render: () =>
        h("form", null, [
          h(VueArkCheckbox, { name: "aceite", defaultChecked: true, label: "Aceito" }),
          h(VueArkToggleGroup, { name: "vista", value: "lista", defaultValue: "grade", "aria-label": "Vista" }, () => [
            h(VueArkToggle, { value: "lista" }, () => "Lista"),
            h(VueArkToggle, { value: "grade" }, () => "Grade")
          ])
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectFormDefaultsWrapper(host);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// Subpath chart-core: o mesmo wrapper sem o registro (o app registra com o ECharts dele); option, tabela, idioma e nome
// chegam ao elemento como no de @tooark/react/chart (chart-core-wrapper.ts).
export const ReactChartCore = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const root = render(
      createElement(ReactArkChartCore, {
        option: CHART_CORE_OPTION,
        table: "sr-only",
        lang: "pt",
        localeJson: '{"category":"Mês"}',
        "aria-label": "Vendas",
        height: "160px"
      })
    );
    await expect(errors).toEqual([]);
    await expectChartCoreWrapper(canvasElement);
    root.unmount();
  }
};

export const VueChartCore = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      render: () =>
        h(VueArkChartCore, {
          option: CHART_CORE_OPTION,
          table: "sr-only",
          lang: "pt",
          localeJson: '{"category":"Mês"}',
          "aria-label": "Vendas",
          height: "160px"
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectChartCoreWrapper(host);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// rowIntent e rowIntentLabel pelos wrappers: funções gravadas como propriedades, só com referência nova
// (row-intent-wrapper.ts).
export const ReactRowIntent = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const scene = () =>
      createElement(ReactArkDataView, {
        view: "table",
        noViewSelector: true,
        rows: ROW_INTENT_ROWS,
        columns: ROW_INTENT_COLUMNS,
        rowIntent: rowIntentOf,
        rowIntentLabel: rowIntentLabelOf
      });
    const root = render(scene());
    await expect(errors).toEqual([]);
    await expectRowIntentWrapper(canvasElement);
    // Um render com as mesmas funções não refaz o conteúdo.
    const row = canvasElement.querySelector('[data-ark-row="2"]');
    render(scene());
    await expect(canvasElement.querySelector('[data-ark-row="2"]') === row).toBe(true);
    root.unmount();
  }
};

export const VueRowIntent = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      render: () =>
        h(VueArkDataView, {
          view: "table",
          noViewSelector: true,
          rows: ROW_INTENT_ROWS,
          columns: ROW_INTENT_COLUMNS,
          rowIntent: rowIntentOf,
          rowIntentLabel: rowIntentLabelOf
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectRowIntentWrapper(host);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// ark-code-block pelos wrappers: atributos e o realçador como propriedade (code-block-wrapper.ts).
export const ReactCodeBlock = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const render = reactRoot(canvasElement, errors);
    const root = render(
      createElement(ReactArkCodeBlock, {
        code: CODE_BLOCK_SOURCE,
        language: "json",
        filename: "a.json",
        lineNumbers: true,
        highlightLines: "2",
        copy: true,
        highlight: codeBlockHighlight
      })
    );
    await expect(errors).toEqual([]);
    await expectCodeBlockWrapper(canvasElement);
    root.unmount();
  }
};

export const VueCodeBlock = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const app = createApp({
      render: () =>
        h(VueArkCodeBlock, {
          code: CODE_BLOCK_SOURCE,
          language: "json",
          filename: "a.json",
          lineNumbers: true,
          highlightLines: "2",
          copy: true,
          highlight: codeBlockHighlight
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectCodeBlockWrapper(host);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

// Os wrappers da subpath diagram: objetos pela propriedade (o `spec` não é reatribuído num novo render), seleção pelo
// estado do app e só os eventos do próprio elemento (diagram-wrapper.ts).
let setDiagramStep: (step: number) => void = () => undefined;

function DiagramScreen({ log }: { log: string[] }): ReactNode {
  const [step, setStep] = useState(1);
  const [selection, setSelection] = useState<{ id: string | null; kind: string | null }>({ id: null, kind: null });
  setDiagramStep = setStep;
  return createElement(ReactArkDiagram, {
    spec: SAMPLE_SPEC,
    highlight: SAMPLE_STEPS[step],
    interactive: true,
    selectableEdges: true,
    edgeRouting: "orthogonal",
    selected: selection.kind === "node" ? selection.id : null,
    selectedEdge: selection.kind === "edge" ? selection.id : null,
    "aria-label": "Rede",
    lang: "pt",
    testid: "rede",
    onSelect: (event) => {
      log.push(`select:${event.detail.kind}:${event.detail.id}`);
      setSelection(event.detail);
    },
    onHover: (event) => {
      log.push(`hover:${event.detail.kind}:${event.detail.id}`);
    }
  });
}

export const ReactDiagram = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const log: string[] = [];
    const render = reactRoot(canvasElement, errors);
    const root = render(createElement(DiagramScreen, { log }));
    await expect(errors).toEqual([]);
    await expectDiagramWrapper(canvasElement, log, () => setDiagramStep(2));
    root.unmount();
    await expect(errors).toEqual([]);
  }
};

export const VueDiagram = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const step = ref(1);
    const selection = ref<{ id: string | null; kind: string | null }>({ id: null, kind: null });
    const app = createApp({
      render: () =>
        h(VueArkDiagram, {
          spec: SAMPLE_SPEC,
          highlight: SAMPLE_STEPS[step.value],
          interactive: true,
          selectableEdges: true,
          edgeRouting: "orthogonal",
          selected: selection.value.kind === "node" ? selection.value.id : null,
          selectedEdge: selection.value.kind === "edge" ? selection.value.id : null,
          "aria-label": "Rede",
          lang: "pt",
          testid: "rede",
          onArkSelect: (event: CustomEvent<{ id: string | null; kind: string | null }>) => {
            log.push(`select:${event.detail.kind}:${event.detail.id}`);
            selection.value = event.detail;
          },
          onArkHover: (event: CustomEvent<{ id: string | null; kind: string | null }>) => {
            log.push(`hover:${event.detail.kind}:${event.detail.id}`);
          }
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = mountPoint(canvasElement);
    app.mount(host);
    await nextTick();
    await expectDiagramWrapper(host, log, async () => {
      step.value = 2;
      await nextTick();
    });
    await expect(problems).toEqual([]);
    app.unmount();
  }
};
