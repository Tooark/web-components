import type { ArkCodeEditor } from "@tooark/code";
import type { ArkCommandPalette, ArkDataView } from "@tooark/web-components";
import { expect, userEvent, waitFor } from "storybook/test";

const meta = {
  title: "Core/SystemPreferences",
  // Verificação do CSS, não um componente: roda na suíte, mas fica fora da barra lateral e das docs.
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Duas preferências do sistema: nas cores forçadas (o alto contraste do Windows) o foco do teclado aparece em todo controle, o escolhido se distingue e o que era só um fundo ganha cor do sistema ou um fio; com movimento reduzido nenhuma transição dos controles roda."
      }
    }
  }
};

export default meta;

type Ctx = { canvasElement: HTMLElement };
type Attributes = Record<string, string>;

function el(tag: string, attributes: Attributes = {}, ...children: Array<Node | string>): HTMLElement {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

const OPTIONS = JSON.stringify([
  { value: "a", label: "Alfa" },
  { value: "b", label: "Beta" }
]);
const COLORS = JSON.stringify([
  { value: "#dc2626", name: "Vermelho" },
  { value: "#2563eb", name: "Azul" }
]);

/** Um exemplo de cada componente que tem algo focável por dentro. */
function samples(): HTMLElement[] {
  const view = el("ark-data-view", { label: "Pessoas", clickable: "", selectable: "" }) as ArkDataView;
  view.style.width = "44rem";
  view.columns = [{ key: "name", label: "Nome", sortable: true }];
  view.rows = [
    { id: 1, name: "Ana" },
    { id: 2, name: "Bia" }
  ];
  const agenda = el("ark-scheduler", { view: "month", date: "2026-06-15" });
  agenda.setAttribute(
    "events",
    JSON.stringify([{ id: "1", title: "Reunião", start: "2026-06-15T10:00", end: "2026-06-15T11:00" }])
  );
  return [
    el("ark-button", {}, "Salvar"),
    el("ark-button", { href: "#x", variant: "ghost" }, "Abrir"),
    el("ark-toggle", {}, "Negrito"),
    el(
      "ark-toggle-group",
      { "aria-label": "Alinhamento" },
      el("ark-toggle", { value: "a" }, "Um"),
      el("ark-toggle", { value: "b" }, "Dois")
    ),
    el("ark-checkbox", { label: "Aceito" }),
    el("ark-radio", { name: "plano", value: "1", label: "Um" }),
    el("ark-switch", { label: "Avisos" }),
    el("ark-input", { label: "Senha", type: "password", reveal: "", value: "abc" }),
    el("ark-textarea", { label: "Notas" }),
    el("ark-select", { label: "Estado", options: OPTIONS }),
    el("ark-combobox", { label: "Cidade", options: OPTIONS }),
    el("ark-datepicker", { label: "Data", input: "", mode: "date" }),
    el("ark-otp-input", { label: "Código", length: "4" }),
    el("ark-slider", { label: "Volume", value: "40" }),
    el("ark-calendar", { value: "2026-06-15" }),
    el("ark-clock", { value: "09:30" }),
    el("ark-file-input", { label: "Anexo" }),
    el("ark-color-swatches", { label: "Cor", colors: COLORS }),
    el("ark-shape-picker", { label: "Forma" }),
    el("ark-kv-editor", { rows: JSON.stringify([{ key: "HOST", value: "localhost" }]) }),
    el(
      "ark-tabs",
      { label: "Abas", value: "a" },
      el("ark-tab", { value: "a" }, "Um"),
      el("ark-tab", { value: "b" }, "Dois")
    ),
    el("ark-accordion", {}, el("ark-accordion-item", { heading: "Seção" }, "Texto")),
    el(
      "ark-nav",
      { label: "Menu", collapsible: "rail" },
      el("ark-nav-item", { value: "a", selected: "" }, "Início"),
      el("ark-nav-item", { value: "b", href: "#b" }, "Outro"),
      el("ark-nav-group", { label: "Grupo", expandable: "", open: "" }, el("ark-nav-item", { value: "c" }, "Dentro"))
    ),
    el(
      "ark-breadcrumb",
      {},
      el("ark-breadcrumb-item", { href: "#a" }, "Início"),
      el("ark-breadcrumb-item", {}, "Atual")
    ),
    el("ark-pagination", { total: "50", page: "2" }),
    view,
    el("ark-card", { heading: "Cartão", href: "#c" }, "Texto"),
    el("ark-carousel", { label: "Fotos" }, el("div", {}, "1"), el("div", {}, "2"), el("div", {}, "3")),
    el("ark-split-pane", { sizes: "50,50" }, el("div", {}, "A"), el("div", {}, "B")),
    el(
      "ark-stepper",
      { label: "Passos", value: "1", clickable: "" },
      el("ark-step", {}, "Um"),
      el("ark-step", {}, "Dois")
    ),
    el(
      "ark-tree",
      { label: "Arquivos", selection: "single" },
      el("ark-tree-item", { value: "a", label: "Um", selected: "" }),
      el("ark-tree-item", { value: "b", label: "Dois" })
    ),
    el("ark-alert", { dismissible: "" }, "Aviso"),
    el("ark-badge", { removable: "" }, "Filtro"),
    el("ark-copy-button", { value: "x" }),
    agenda
  ];
}

function board(): HTMLElement {
  const wrap = el("div", {}, ...samples());
  wrap.className = "flex flex-col items-start gap-4";
  return wrap;
}

/** As `@media` cujo texto tem `query`, também as de dentro de uma layer ou de uma regra de estilo. */
function mediaRules(query: string): CSSMediaRule[] {
  const found: CSSMediaRule[] = [];
  const visit = (rules: CSSRuleList | undefined): void => {
    for (const rule of Array.from(rules ?? [])) {
      if (rule instanceof CSSMediaRule && rule.media.mediaText.replaceAll(" ", "").includes(query)) found.push(rule);
      visit((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) visit(sheet.cssRules);
  return found;
}

/** Roda `run` com essas `@media` casando sempre: a suíte não tem as preferências ligadas. */
async function withMedia(query: string, run: () => Promise<void>): Promise<void> {
  const rules = mediaRules(query);
  await expect(rules.length).toBeGreaterThan(0);
  const before = rules.map((rule) => rule.media.mediaText);
  try {
    for (const rule of rules) rule.media.mediaText = "all";
    await run();
  } finally {
    rules.forEach((rule, index) => {
      rule.media.mediaText = before[index];
    });
  }
}

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex="0"]';

function focusables(sample: HTMLElement): HTMLElement[] {
  return [sample, ...sample.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (node) =>
      node.matches(`:is(${FOCUSABLE}):not(:disabled, [type="hidden"], [type="file"])`) &&
      node.checkVisibility({ visibilityProperty: true })
  );
}

function describe(sample: HTMLElement, node: HTMLElement): string {
  return `${sample.localName} > ${node.localName}.${node.dataset.ark ?? node.getAttribute("role") ?? ""}`;
}

/** Onde o foco se desenha: no próprio nó, menos no código por caixas, cujo campo é invisível por cima delas. */
function drawnOn(sample: HTMLElement, node: HTMLElement): HTMLElement {
  if (sample.localName !== "ark-otp-input") return node;
  return sample.querySelector<HTMLElement>('[data-ark="otp-input-boxes"] > [class*="ring-2"]') ?? node;
}

export const FocusInForcedColors = {
  render: board,
  play: async ({ canvasElement }: Ctx) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const list = Array.from(wrap.children) as HTMLElement[];
    await waitFor(() => expect(list.filter((sample) => focusables(sample).length === 0)).toEqual([]));

    const missing: string[] = [];
    let checked = 0;
    // `auto` é o contorno do próprio navegador, de quem não o desligou: aparece no modo e não tem largura declarada.
    const width = (node: HTMLElement): number => {
      const style = getComputedStyle(node);
      if (style.outlineStyle === "none") return 0;
      return style.outlineStyle === "auto" ? 2 : Number.parseFloat(style.outlineWidth);
    };
    await withMedia("forced-colors:active", async () => {
      for (const sample of list) {
        for (const node of focusables(sample)) {
          node.focus({ preventScroll: true });
          if (document.activeElement !== node) continue;
          checked++;
          const drawn = drawnOn(sample, node);
          if (width(drawn) < 2) missing.push(`${describe(sample, node)}: sem contorno no foco`);
          node.blur();
          if (width(drawnOn(sample, node)) >= 2) missing.push(`${describe(sample, node)}: contorno sem foco`);
        }
      }
      // Na árvore o escolhido também depende do modo: o fundo some, e um fio o separa do vizinho.
      const [selected, other] = Array.from(wrap.querySelectorAll<HTMLElement>('ark-tree-item > [role="treeitem"]'));
      await expect([width(selected), width(other)]).toEqual([1, 0]);
      // O contorno vai por dentro onde a caixa em volta corta o que sai: abas, seções, navegação e as colunas do relógio.
      for (const selector of ["ark-tab", "ark-accordion-item button", "ark-nav-item a", 'ark-clock [role="option"]']) {
        const node = wrap.querySelector<HTMLElement>(selector)!;
        node.focus({ preventScroll: true });
        await expect([selector, getComputedStyle(node).outlineOffset]).toEqual([selector, "-2px"]);
      }
    });
    await expect(missing).toEqual([]);
    await expect(checked).toBeGreaterThan(80);

    // Fora do modo o foco segue sendo só o anel (o botão pintado é a exceção: ver FocusOnSolidButtons no ark-button).
    const toggle = wrap.querySelector<HTMLElement>("ark-toggle")!;
    toggle.focus({ preventScroll: true });
    await expect(getComputedStyle(toggle).outlineStyle).toBe("none");
    toggle.blur();
  }
};

const measured = new Map<string, string>();

/**
 * O valor que o navegador calcula para uma cor do sistema (`Highlight`, `CanvasText`...). Medido uma vez por nome: a
 * sonda mexe na página, e o `waitFor`, que repete a cada mudança dela, não acabaria.
 */
function systemColor(name: string): string {
  const known = measured.get(name);
  if (known) return known;
  const probe = el("span");
  probe.style.color = name;
  document.body.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  measured.set(name, color);
  return color;
}

const CODE = '{\n  "nome": "Ana"\n}';

// O escolhido, o pressionado e o atual de cada componente. As cores do app (`accent-color`, `color`) vão no `style`.
const CHOSEN: Array<[what: string, selector: string]> = [
  ["o dia do calendário", '[data-ark="calendar-day"][aria-pressed="true"]'],
  ["a hora do relógio", '[data-ark="clock-hours"] [aria-selected="true"]'],
  ["a opção ativa do combobox", '[data-ark="combobox-option"][aria-selected="true"]'],
  ["o toggle", "ark-toggle[pressed]:not([variant], [value])"],
  ["o toggle em chip", 'ark-toggle[pressed][variant="chip"]'],
  ["o toggle de um grupo", "ark-toggle-group > ark-toggle[pressed]"],
  ["a forma", '[data-ark="shape-picker-option"][aria-checked="true"]'],
  ["a marca da forma", '[data-ark="shape-picker-option"][aria-checked="true"] > ark-mark'],
  ["o trilho do switch", '[data-ark="switch"][aria-checked="true"]'],
  ["a aba em chip", 'ark-tab[aria-selected="true"]'],
  ["o item do menu lateral", 'ark-nav[variant="sidebar"] ark-nav-item[current]'],
  ["o item da barra de abas", 'ark-nav[variant="tabbar"] ark-nav-item[current]'],
  ["a página", '[data-ark="pagination-page"][aria-current="page"]'],
  ["o passo", 'ark-step[data-ark-current] [data-ark="step-indicator"]'],
  ["o botão ligado do editor de texto", '.ark-wysiwyg__btn[aria-pressed="true"]']
];

export const ChosenInForcedColors = {
  render: (): HTMLElement => {
    const tabs = (tag: string): HTMLElement[] => [el(tag, { value: "a" }, "Um"), el(tag, { value: "b" }, "Dois")];
    const wrap = el(
      "div",
      {},
      el("ark-calendar", { value: "2026-06-15", "accent-color": "#a16207" }),
      el("ark-clock", { value: "09:30" }),
      el("ark-toggle", { pressed: "" }, "Negrito"),
      el("ark-toggle", { pressed: "", variant: "chip" }, "Filtro"),
      el("ark-toggle-group", { value: "a", "aria-label": "Alinhamento" }, ...tabs("ark-toggle")),
      el("ark-shape-picker", { label: "Forma", value: "square", color: "#a16207" }),
      el("ark-switch", { label: "Avisos", checked: "", labels: "", color: "#a16207" }),
      el("ark-tabs", { label: "Filtros", variant: "chips", value: "a" }, ...tabs("ark-tab")),
      el("ark-nav", { label: "Lateral", variant: "sidebar", value: "a" }, ...tabs("ark-nav-item")),
      el("ark-nav", { label: "Abas", variant: "tabbar", value: "a" }, ...tabs("ark-nav-item")),
      el("ark-pagination", { total: "50", page: "2" }),
      el(
        "ark-stepper",
        { label: "Passos", value: "1" },
        el("ark-step", { label: "Um" }),
        el("ark-step", { label: "Dois" })
      ),
      el("ark-wysiwyg-editor", { "aria-label": "Texto" }),
      el("ark-combobox", { label: "Cidade", options: OPTIONS }),
      el("ark-code-editor", { "aria-label": "Corpo", language: "json", "min-height": "6rem" }),
      el("ark-button", { id: "forced-menu" }, "Ações"),
      el("ark-menu", { for: "forced-menu" }, el("ark-menu-item", {}, "Editar"), el("ark-menu-item", {}, "Excluir")),
      el("ark-command-palette", { label: "Comandos" }, el("ark-command-item", {}, "Abrir"))
    );
    wrap.className = "flex flex-col items-start gap-4";
    const editor = wrap.querySelector("ark-code-editor") as ArkCodeEditor;
    editor.value = CODE;
    editor.completions = [{ label: "nome" }, { label: "idade" }];
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const bold = await waitFor(() => {
      const button = wrap.querySelector<HTMLElement>(".ark-wysiwyg__btn[aria-pressed]");
      expect(button).not.toBeNull();
      return button!;
    });
    bold.setAttribute("aria-pressed", "true");
    wrap.querySelector<HTMLElement>("ark-combobox input")!.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(wrap.querySelector('[data-ark="combobox-option"][aria-selected="true"]')).toBeVisible());

    /** Quem não está com o fundo e o texto que o sistema dá a uma seleção. */
    const unmarked = (): string[] => {
      const [background, text] = [systemColor("Highlight"), systemColor("HighlightText")];
      return CHOSEN.filter(([, selector]) => {
        const node = wrap.querySelector<HTMLElement>(selector);
        const style = node && getComputedStyle(node);
        // A marca da forma é só o desenho, que segue a cor do texto.
        const painted = node?.localName === "ark-mark" || style?.backgroundColor === background;
        return !painted || style?.color !== text;
      }).map(([what]) => what);
    };
    await expect(unmarked()).toHaveLength(CHOSEN.length);
    await withMedia("forced-colors:active", async () => {
      await waitFor(() => expect(unmarked()).toEqual([]));
      // O foco por dentro do escolhido vai na cor do texto dele: na de destaque não apareceria.
      for (const selector of ['ark-tab[aria-selected="true"]', '[data-ark="clock-hours"] [aria-selected="true"]']) {
        const node = wrap.querySelector<HTMLElement>(selector)!;
        node.focus({ preventScroll: true });
        await waitFor(() => expect(getComputedStyle(node).outlineColor).toBe(systemColor("HighlightText")));
      }

      // Os que só existem abertos: a sugestão escolhida do editor de código, o item do menu e a opção da paleta.
      await userEvent.click((wrap.querySelector("ark-code-editor") as ArkCodeEditor).view!.contentDOM);
      await userEvent.keyboard("{Control>} {/Control}");
      await waitFor(() => {
        const chosen = document.querySelector<HTMLElement>(".cm-tooltip-autocomplete li[aria-selected]");
        expect(chosen && getComputedStyle(chosen).backgroundColor).toBe(systemColor("Highlight"));
      });
      await userEvent.keyboard("{Escape}");
      await userEvent.click(wrap.querySelector<HTMLElement>("#forced-menu")!);
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(document.activeElement?.localName).toBe("ark-menu-item"));
      await expect(getComputedStyle(document.activeElement!).outlineStyle).toBe("solid");
      await userEvent.keyboard("{Escape}");
      const palette = wrap.querySelector("ark-command-palette") as ArkCommandPalette;
      palette.show();
      await waitFor(() => expect(palette.querySelector("ark-command-item[data-ark-active]")).not.toBeNull());
      const active = palette.querySelector<HTMLElement>("ark-command-item[data-ark-active]")!;
      await expect(getComputedStyle(active).outlineStyle).toBe("solid");
      palette.close();
    });
    await waitFor(() => expect(unmarked()).toHaveLength(CHOSEN.length));
  }
};

type Mark = [what: string, selector: string, shown: (style: CSSStyleDeclaration) => boolean, pseudo?: string];

const paints =
  (name: string) =>
  (style: CSSStyleDeclaration): boolean =>
    style.backgroundColor === systemColor(name);
const border =
  (side: "top" | "bottom" | "left", width: number, name = "") =>
  (style: CSSStyleDeclaration): boolean =>
    style.getPropertyValue(`border-${side}-width`) === `${width}px` &&
    (!name || style.getPropertyValue(`border-${side}-color`) === systemColor(name));
const outline = (style: CSSStyleDeclaration): boolean => style.outlineStyle === "solid" && style.outlineWidth === "1px";

/** Campos que mostram o erro numa borda, que no modo tem a cor de todas as outras: ela dobra de largura. */
const ERROR_BORDER = [
  ["ark-input", "input"],
  ["ark-textarea", "textarea"],
  ["ark-select", "select"],
  ["ark-combobox", "input"],
  ["ark-file-input", '[data-ark="file-input-zone"]'],
  ["ark-otp-input", '[data-ark="otp-input-boxes"] > span'],
  ["ark-checkbox", '[role="checkbox"]']
];

// O que era só um fundo ou uma sombra: ganha uma cor do sistema, uma borda ou um fio.
const MARKS: Mark[] = [
  ["a marca do radio", '[data-ark="radio-dot"]', paints("ButtonText")],
  ["a alça do switch desligado", 'ark-switch:not([checked]) [data-ark="switch-thumb"]', paints("ButtonText")],
  ["a alça do switch ligado", 'ark-switch[checked] [data-ark="switch-thumb"]', paints("HighlightText")],
  ["a parte cheia do slider", '[data-ark="slider-fill"]', paints("Highlight")],
  ["a faixa do slider", '[data-ark="slider-track"]', outline],
  ["a barra do progress", '[data-ark="progress-bar"]', paints("Highlight")],
  ["o trilho do progress", '[data-ark="progress-track"]', border("top", 1)],
  ["hoje no calendário", '[data-ark="calendar-day"][aria-current="date"]', outline],
  ["a aba ativa", "ark-tabs:not([variant]) > ark-tab[selected]", border("bottom", 2, "Highlight")],
  ["a aba parada", "ark-tabs:not([variant]) > ark-tab:not([selected])", border("bottom", 2, "Canvas")],
  ["a aba ativa do editor", 'ark-tabs[variant="editor"] > ark-tab[selected]', border("top", 2, "Highlight")],
  ["a aba parada do editor", 'ark-tabs[variant="editor"] > ark-tab:not([selected])', border("top", 2, "Canvas")],
  ["o ponto do passo concluído", 'ark-step[status="complete"] [data-ark="step-indicator"]', paints("ButtonText")],
  ["a linha entre passos", "ark-stepper:not([orientation]) > ark-step", paints("CanvasText"), "::after"],
  ["a linha entre passos, em pé", 'ark-stepper[orientation="vertical"] > ark-step', paints("CanvasText"), "::before"],
  ["a linha do tempo", "ark-timeline-item", paints("CanvasText"), "::before"],
  ["a dica", '[data-ark="tooltip-bubble"]', border("top", 1, "CanvasText")],
  ["a linha da alça", '[data-ark="split-pane-handle"] > :first-child', paints("CanvasText")],
  ["o pegador da alça", '[data-ark="split-pane-handle"] > :last-child', paints("CanvasText")],
  ["a faixa do destaque na lista", "tr[data-ark-intent] > :first-child", border("left", 3)],
  ["a linha escolhida da lista", "tr[data-ark-selected]", outline],
  ["o evento do dia", 'ark-scheduler[view="day"] [data-ark="scheduler-event"]', border("top", 1)],
  ["o evento do mês", 'ark-scheduler[view="month"] [data-ark="scheduler-event"]', border("top", 1)],
  ...ERROR_BORDER.map(([tag, part]): Mark => [`o erro do ${tag}`, `${tag}[error] ${part}`, border("top", 2)]),
  // O trilho já tem uma borda, transparente fora do modo: tracejada, ela diz o erro sem mudar a medida.
  ["o erro do ark-switch", 'ark-switch[error] [role="switch"]', (style) => style.borderTopStyle === "dashed"]
];

// O que existe para mostrar uma cor: fica com ela.
const COLORED = [
  "ark-status-dot",
  '[data-ark="timeline-item-marker"]',
  '[data-ark="color-swatches-swatch"]',
  '[data-ark="calendar-event"] > span',
  'ark-scheduler[view="agenda"] [data-ark="scheduler-event"] > :first-child'
];

export const MarksInForcedColors = {
  render: (): HTMLElement => {
    const day = new Date();
    const today = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const view = el("ark-data-view", { label: "Pessoas", selectable: "" }) as ArkDataView;
    view.style.width = "44rem";
    view.columns = [{ key: "name", label: "Nome" }];
    view.rowIntent = (row) => (row.id === 1 ? "danger" : null);
    view.rows = [
      { id: 1, name: "Ana" },
      { id: 2, name: "Bia" }
    ];
    view.selected = [2];
    const events = JSON.stringify([{ id: "1", title: "Reunião", start: "2026-06-15T10:00", end: "2026-06-15T11:00" }]);
    const steps = (): HTMLElement[] => [
      el("ark-step", { label: "Um", status: "complete" }),
      el("ark-step", { label: "Dois" })
    ];
    const tabs = (): HTMLElement[] => [el("ark-tab", { value: "a" }, "Um"), el("ark-tab", { value: "b" }, "Dois")];
    const wrap = el(
      "div",
      {},
      el("ark-radio", { name: "forcado", value: "1", label: "Um", checked: "" }),
      el("ark-switch", { label: "Desligado" }),
      el("ark-switch", { label: "Ligado", checked: "" }),
      el("ark-slider", { label: "Volume", value: "40" }),
      el("ark-progress", { label: "Envio", value: "40" }),
      el("ark-calendar", { events: JSON.stringify([{ date: today, label: "Prazo" }]) }),
      el("ark-tabs", { label: "Abas", value: "a" }, ...tabs()),
      el("ark-tabs", { label: "Arquivos", variant: "editor", value: "a" }, ...tabs()),
      el("ark-stepper", { label: "Pontos", variant: "dots", value: "1" }, ...steps()),
      el("ark-stepper", { label: "Em pé", orientation: "vertical", value: "1" }, ...steps()),
      el(
        "ark-timeline",
        {},
        el("ark-timeline-item", { heading: "Criado" }),
        el("ark-timeline-item", { heading: "Pago" })
      ),
      el("ark-tooltip", { content: "Dica" }, el("ark-button", {}, "Salvar")),
      el("ark-split-pane", { sizes: "50,50" }, el("div", {}, "A"), el("div", {}, "B")),
      el("ark-status-dot", { label: "No ar", intent: "success" }),
      el("ark-color-swatches", { label: "Cor", colors: COLORS, value: "#dc2626" }),
      view,
      ...["day", "month", "agenda"].map((name) => el("ark-scheduler", { view: name, date: "2026-06-15", events })),
      ...ERROR_BORDER.map(([tag]) => el(tag, { label: "Em erro", error: "" })),
      el("ark-switch", { label: "Em erro", error: "" })
    );
    wrap.className = "flex flex-col items-start gap-4";
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    await waitFor(() => expect(wrap.querySelector("tr[data-ark-selected]")).not.toBeNull());
    /** As marcas que não aparecem, ou, com `seen`, as que aparecem. */
    const marks = (seen = false): string[] =>
      MARKS.filter(([, selector, shown, pseudo]) => {
        const node = wrap.querySelector<HTMLElement>(selector);
        return seen === Boolean(node && shown(getComputedStyle(node, pseudo)));
      }).map(([what]) => what);

    // Fora do modo nada muda. A alça ligada já é branca, a cor que o HighlightText tem aqui.
    const plain = ["a alça do switch ligado"];
    await expect(marks(true)).toEqual(plain);
    await withMedia("forced-colors:active", async () => {
      await waitFor(() => expect(marks()).toEqual([]));
    });
    await waitFor(() => expect(marks(true)).toEqual(plain));

    // O WebKit não tem a propriedade, nem o modo.
    if (!CSS.supports("forced-color-adjust", "none")) return;
    const lost = COLORED.filter((selector) => {
      const node = wrap.querySelector(selector);
      return !node || getComputedStyle(node).getPropertyValue("forced-color-adjust") !== "none";
    });
    await expect(lost).toEqual([]);
  }
};

export const TransitionsFollowReducedMotion = {
  render: board,
  play: async ({ canvasElement }: Ctx) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    await waitFor(() => expect(wrap.querySelector('ark-switch [role="switch"]')).not.toBeNull());
    /** Os nós à vista com alguma transição que dura. */
    const running = (): string[] => {
      const found = new Set<string>();
      for (const node of wrap.querySelectorAll<HTMLElement>("*")) {
        if (!node.checkVisibility()) continue;
        const durations = getComputedStyle(node).transitionDuration.split(",");
        if (durations.some((value) => Number.parseFloat(value) > 0)) {
          found.add(node.dataset.ark ? `${node.localName}.${node.dataset.ark}` : node.localName);
        }
      }
      return [...found].sort();
    };

    await expect(running().length).toBeGreaterThan(10);
    await withMedia("prefers-reduced-motion:reduce", async () => {
      await expect(running()).toEqual([]);
    });

    // O token redefinido num ancestral vale para as transições de dentro dele.
    const button = wrap.querySelector<HTMLElement>("ark-button")!;
    await expect(getComputedStyle(button).transitionDuration).toBe("0.15s");
    wrap.style.setProperty("--ark-duration-quick", "40ms");
    await expect(getComputedStyle(button).transitionDuration).toBe("0.04s");
    wrap.style.removeProperty("--ark-duration-quick");
  }
};
