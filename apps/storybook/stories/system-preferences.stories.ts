import type { ArkDataView } from "@tooark/web-components";
import { expect, waitFor } from "storybook/test";

const meta = {
  title: "Core/SystemPreferences",
  // Verificação do CSS, não um componente: roda na suíte, mas fica fora da barra lateral e das docs.
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Duas preferências do sistema: nas cores forçadas (o alto contraste do Windows) o foco do teclado aparece em todo controle, e com movimento reduzido nenhuma transição dos controles roda."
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
