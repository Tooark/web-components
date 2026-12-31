import type { ArkIntent, ArkPageChangeDetail, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { colorContrast } from "./contrast";

const meta = {
  title: "Core/ArkPagination",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Paginação: resumo do intervalo, seletor opcional de itens por página (`page-sizes`) e a faixa de páginas com anterior e próxima. O host é a `role="navigation"`. `page`, `page-size` e `total` são a fonte da verdade: um clique reescreve `page`, emite `ark-page-change` com `{ page, pageSize, pageCount }` e anuncia a página. Quem pagina os dados é o app; o componente só conta páginas. Trocar os itens por página mantém à vista o primeiro item que estava na tela. Sem `total` (uma API por cursor), `has-next` diz se há página seguinte e ficam só anterior e próxima.'
      }
    }
  },
  argTypes: withDocs("ark-pagination", {
    page: { control: "number" },
    pageSize: { control: "number" },
    total: { control: "number" },
    pageSizes: { control: "text", description: "Opções de itens por página, separadas por vírgula; vazio esconde" },
    siblings: { control: "number", description: "Páginas vizinhas da atual, de cada lado (até 5)" },
    disabled: { control: "boolean" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    intent: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]
    },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    page: 1,
    pageSize: 10,
    total: 134,
    pageSizes: "10,25,50",
    siblings: 1,
    disabled: false,
    size: "md",
    intent: "primary",
    lang: "pt",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  page: number;
  pageSize: number;
  total: number;
  pageSizes: string;
  siblings: number;
  disabled: boolean;
  size: ArkSize;
  intent: ArkIntent;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
  testid?: string;
};

type PaginationEl = HTMLElement & {
  page: number;
  pageSize: number;
  total: number;
  hasNext: boolean | null;
  pageSizes: number[];
  pageCount: number;
  siblings: number;
  disabled: boolean;
};

function createPagination(args: Partial<StoryArgs>): PaginationEl {
  const el = document.createElement("ark-pagination") as PaginationEl;
  if (args.page) el.setAttribute("page", String(args.page));
  if (args.pageSize) el.setAttribute("page-size", String(args.pageSize));
  if (args.total !== undefined) el.setAttribute("total", String(args.total));
  if (args.pageSizes) el.setAttribute("page-sizes", args.pageSizes);
  if (args.siblings !== undefined) el.setAttribute("siblings", String(args.siblings));
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.size) el.setAttribute("size", args.size);
  if (args.intent) el.setAttribute("intent", args.intent);
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  return el;
}

/** Texto dos itens da faixa, na ordem: números, reticências e as setas como "<" e ">". */
function strip(el: HTMLElement): string[] {
  return Array.from(el.querySelectorAll('[data-ark="pagination-pages"] > li')).map((item) => {
    const button = item.querySelector("button");
    if (button?.dataset.arkPage === "previous") return "<";
    if (button?.dataset.arkPage === "next") return ">";
    return (item.textContent || "").trim();
  });
}

export const Playground = {
  render: (args: StoryArgs) => createPagination(args)
};

export const WithPageSizes = {
  render: () => createPagination({ page: 3, pageSize: 25, total: 480, pageSizes: "10,25,50,100", lang: "pt" })
};

export const FewPages = {
  render: () => createPagination({ page: 2, pageSize: 10, total: 42, lang: "pt" })
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-6";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      const el = createPagination({ page: 4, pageSize: 10, total: 134, pageSizes: "10,25", size, lang: "pt" });
      // Várias navegações na mesma página: cada uma com o próprio nome.
      el.setAttribute("aria-label", `Paginação ${size}`);
      wrap.appendChild(el);
    }
    return wrap;
  }
};

export const Disabled = {
  render: () => createPagination({ page: 2, pageSize: 10, total: 134, pageSizes: "10,25", disabled: true, lang: "pt" })
};

// A página atual é pintada com o tom do anel, que no tema escuro tem a mesma cor em quatro intents: nela o foco é um
// contorno afastado, com o fundo da página no vão. As outras seguem com o anel.
export const FocusOnCurrentPage = {
  render: () => {
    const wrap = document.createElement("div");
    for (const theme of ["light", "dark"] as ArkTheme[]) {
      const box = document.createElement("div");
      box.style.colorScheme = theme;
      box.style.background = "var(--ark-color-surface)";
      box.className = "flex flex-col gap-4 p-4";
      for (const intent of ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as ArkIntent[]) {
        const el = createPagination({ page: 2, pageSize: 10, total: 42, theme, intent, lang: "pt" });
        el.setAttribute("aria-label", `${intent} ${theme}`);
        box.appendChild(el);
      }
      wrap.appendChild(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Um Tab de verdade liga a modalidade de teclado, que o `:focus-visible` pede.
    await userEvent.tab();
    const wrong: string[] = [];
    for (const el of Array.from(canvasElement.querySelectorAll("ark-pagination"))) {
      for (const page of Array.from(el.querySelectorAll<HTMLElement>('[data-ark="pagination-page"]')).slice(1, 3)) {
        page.style.transition = "none";
        page.focus();
        const style = getComputedStyle(page);
        const drawn = `${style.outlineStyle} ${style.outlineWidth} ${style.outlineOffset}`;
        const ratio = colorContrast(style.outlineColor, el);
        const ok = page.hasAttribute("aria-current")
          ? drawn === "solid 2px 2px" && ratio >= 3
          : style.outlineStyle === "none" && style.boxShadow.includes("0px 0px 0px 2px");
        if (!ok) wrong.push(`${el.getAttribute("aria-label")}, ${page.textContent}: ${drawn}, ${ratio.toFixed(2)}`);
      }
    }
    await expect(wrong).toEqual([]);
  }
};

// Faixa de tamanho constante com reticências; clique, anterior e próxima reescrevem `page`, emitem
// `ark-page-change` e mantém o foco; os extremos desabilitam as setas.
export const Navigation = {
  render: () => createPagination({ page: 1, pageSize: 10, total: 134, lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const el = canvasElement.querySelector("ark-pagination") as PaginationEl;
    const events: ArkPageChangeDetail[] = [];
    el.addEventListener("ark-page-change", (event) => events.push((event as CustomEvent<ArkPageChangeDetail>).detail));

    await expect(el).toHaveAttribute("role", "navigation");
    await expect(el).toHaveAccessibleName("Paginação");
    await expect(el.pageCount).toBe(14);
    await expect(strip(el)).toEqual(["<", "1", "2", "3", "4", "5", "…", "14", ">"]);
    await expect(canvas.getByRole("button", { name: "Página 1" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Página anterior" })).toBeDisabled();
    await expect(canvasElement.querySelector('[data-ark="pagination-summary"]')).toHaveTextContent("1–10 de 134");

    await userEvent.click(canvas.getByRole("button", { name: "Página 5" }));
    await expect(el).toHaveAttribute("page", "5");
    await expect(events.at(-1)).toEqual({ page: 5, pageSize: 10, pageCount: 14 });
    await expect(strip(el)).toEqual(["<", "1", "…", "4", "5", "6", "…", "14", ">"]);
    // O foco fica na página atual, que é um botão novo depois de refazer a faixa.
    await expect(canvas.getByRole("button", { name: "Página 5" })).toHaveFocus();
    await expect(canvasElement.querySelector('[data-ark="pagination-summary"]')).toHaveTextContent("41–50 de 134");

    await userEvent.click(canvas.getByRole("button", { name: "Próxima página" }));
    await expect(el.page).toBe(6);
    await expect(canvas.getByRole("button", { name: "Próxima página" })).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Página 14" }));
    await expect(strip(el)).toEqual(["<", "1", "…", "10", "11", "12", "13", "14", ">"]);
    await expect(canvas.getByRole("button", { name: "Próxima página" })).toBeDisabled();
    await expect(canvasElement.querySelector('[data-ark="pagination-summary"]')).toHaveTextContent("131–134 de 134");

    // Teclado: os botões são nativos, Enter ativa.
    canvas.getByRole("button", { name: "Página anterior" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(el.page).toBe(13);
    await expect(events).toHaveLength(4);

    // Clicar na página atual não emite nada.
    await userEvent.click(canvas.getByRole("button", { name: "Página 13" }));
    await expect(events).toHaveLength(4);

    // Gravar `page` por fora atualiza a faixa sem emitir; uma página além do total é limitada na leitura.
    el.page = 2;
    await expect(canvas.getByRole("button", { name: "Página 2" })).toHaveAttribute("aria-current", "page");
    el.setAttribute("page", "99");
    await expect(el.page).toBe(14);
    await expect(events).toHaveLength(4);

    // `siblings` alarga a janela em volta da atual.
    el.page = 7;
    el.siblings = 2;
    await expect(strip(el)).toEqual(["<", "1", "…", "5", "6", "7", "8", "9", "…", "14", ">"]);
  }
};

// Um `siblings` enorme (um erro de digitação, um valor que veio do endereço) vale 5: sem o teto, cada vizinha seria um
// botão refeito a cada troca de página, e a aba ficaria presa.
export const SiblingsLimit = {
  tags: ["!autodocs"],
  render: () => createPagination({ page: 500, pageSize: 10, total: 10000, siblings: 5, lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-pagination") as PaginationEl;
    const widest = strip(el);
    await expect(widest).toHaveLength(17);
    el.siblings = 60;
    await expect(el.siblings).toBe(5);
    await expect(strip(el)).toEqual(widest);
  }
};

// O seletor troca `page-size`, mantém à vista o primeiro item da tela e emite um único `ark-page-change`; o
// `change` e o `input` do ark-select composto não saem do host.
export const PageSize = {
  render: () => createPagination({ page: 4, pageSize: 10, total: 134, pageSizes: "10,25,50", lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const el = canvasElement.querySelector("ark-pagination") as PaginationEl;
    const events: ArkPageChangeDetail[] = [];
    const leaked: string[] = [];
    el.addEventListener("ark-page-change", (event) => events.push((event as CustomEvent<ArkPageChangeDetail>).detail));
    for (const type of ["change", "input"]) el.addEventListener(type, () => leaked.push(type));

    const select = canvas.getByRole("combobox", { name: "Por página" }) as HTMLSelectElement;
    await expect(select.value).toBe("10");
    await expect(Array.from(select.options).map((option) => option.value)).toEqual(["10", "25", "50"]);

    // Página 4 de 10 em 10 mostra o item 31, que em páginas de 25 está na página 2.
    await userEvent.selectOptions(select, "25");
    await expect(el).toHaveAttribute("page-size", "25");
    await expect(el).toHaveAttribute("page", "2");
    await expect(events).toEqual([{ page: 2, pageSize: 25, pageCount: 6 }]);
    await expect(leaked).toEqual([]);
    await expect(canvasElement.querySelector('[data-ark="pagination-summary"]')).toHaveTextContent("26–50 de 134");

    // Um tamanho fora de `page-sizes` entra na lista, para o seletor mostrar o valor real.
    el.pageSize = 15;
    await expect(Array.from(select.options).map((option) => option.value)).toEqual(["10", "15", "25", "50"]);
    await expect(select.value).toBe("15");

    // Sem `page-sizes` o seletor some; sem itens, o resumo também.
    el.pageSizes = [];
    await expect(canvasElement.querySelector('[data-ark="pagination-page-size"]')).not.toBeVisible();
    el.total = 0;
    await expect(canvasElement.querySelector('[data-ark="pagination-summary"]')).not.toBeVisible();
    await expect(el.pageCount).toBe(1);
  }
};

// Uma API por cursor não conta os registros: `has-next` diz só se há página seguinte. No começo e no fim a seta não
// responde e continua focável, porque não há um número para onde levar o foco. Outro tamanho de página recomeça a
// lista: os cursores que o app guardou valem para o tamanho com que foram pedidos.
export const WithoutTotal = {
  render: () => {
    const el = createPagination({ page: 1, pageSize: 10, pageSizes: "10,25", lang: "pt" });
    el.setAttribute("has-next", "");
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const el = canvasElement.querySelector("ark-pagination") as PaginationEl;
    const events: ArkPageChangeDetail[] = [];
    el.addEventListener("ark-page-change", (event) => events.push((event as CustomEvent<ArkPageChangeDetail>).detail));
    const previous = () => canvas.getByRole("button", { name: "Página anterior" });
    const next = () => canvas.getByRole("button", { name: "Próxima página" });

    await expect(strip(el)).toEqual(["<", ">"]);
    await expect(canvasElement.querySelector('[data-ark="pagination-summary"]')).not.toBeVisible();
    await expect(el.pageCount).toBe(2);
    await expect(previous()).toHaveAttribute("aria-disabled", "true");
    await expect(next()).not.toHaveAttribute("aria-disabled");
    previous().focus();
    await expect(previous()).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(events).toEqual([]);

    await userEvent.click(next());
    await expect(events).toEqual([{ page: 2, pageSize: 10, pageCount: 2 }]);
    await expect(next()).toHaveFocus();
    await waitFor(() =>
      expect(document.querySelector('[data-ark="announcer-polite"]')).toHaveTextContent(/^Página 2$/)
    );

    // A resposta diz que essa era a última: a seta segura o foco e para de responder.
    el.hasNext = false;
    await expect(el).toHaveAttribute("has-next", "false");
    await expect(el.pageCount).toBe(2);
    await expect(next()).toHaveFocus();
    await expect(next()).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(events).toHaveLength(1);

    // De volta à primeira, a segunda já é conhecida.
    await userEvent.click(previous());
    await expect(events.at(-1)).toEqual({ page: 1, pageSize: 10, pageCount: 2 });
    await expect(previous()).toHaveFocus();

    // Sem o total nenhuma página é limitada, e outro tamanho volta à primeira.
    el.hasNext = true;
    el.page = 40;
    await expect(el.page).toBe(40);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Por página" }), "25");
    await expect(events.at(-1)).toEqual({ page: 1, pageSize: 25, pageCount: 1 });
    await expect(el).toHaveAttribute("page", "1");

    // `disabled` bloqueia as duas de verdade.
    el.disabled = true;
    for (const button of [previous(), next()]) await expect(button).toBeDisabled();
    el.disabled = false;

    // Com `total`, ele é quem conta. Sem nenhum dos dois, a faixa é a de uma lista vazia.
    el.total = 60;
    await expect(strip(el)).toEqual(["<", "1", "2", "3", ">"]);
    await expect(previous()).toBeDisabled();
    el.removeAttribute("total");
    el.hasNext = null;
    await expect(el).not.toHaveAttribute("has-next");
    await expect(strip(el)).toEqual(["<", "1", ">"]);
  }
};

// `disabled` bloqueia tudo; o aria-label do app no host não é sobrescrito pelo do idioma.
export const DisabledAndLabel = {
  render: () => {
    const el = createPagination({ page: 2, pageSize: 10, total: 50, pageSizes: "10,25", disabled: true, lang: "pt" });
    el.setAttribute("aria-label", "Páginas de usuários");
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const el = canvasElement.querySelector("ark-pagination") as PaginationEl;
    await expect(el).toHaveAccessibleName("Páginas de usuários");
    for (const button of canvas.getAllByRole("button")) await expect(button).toBeDisabled();
    await expect(canvas.getByRole("combobox")).toBeDisabled();

    el.setAttribute("lang", "en");
    await expect(el).toHaveAccessibleName("Páginas de usuários");
    el.disabled = false;
    await expect(canvas.getByRole("button", { name: "Page 3" })).toBeEnabled();
  }
};

export const TestHooks = {
  render: () => createPagination({ page: 1, pageSize: 10, total: 134, pageSizes: "10,25", lang: "pt", testid: "pag" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hook = (part: string) => canvasElement.querySelector(`[data-ark="pagination${part}"]`);
    await expect(hook("")).toHaveAttribute("data-testid", "pag");
    await expect(hook("-summary")).toHaveAttribute("data-testid", "pag-summary");
    await expect(hook("-page-size")).toHaveAttribute("data-testid", "pag-page-size");
    await expect(hook("-pages")).toHaveAttribute("data-testid", "pag-pages");
    await expect(hook("-previous")).toHaveAttribute("data-testid", "pag-previous");
    await expect(hook("-page")).toHaveAttribute("data-testid", "pag-page");
    await expect(hook("-gap")).toHaveAttribute("data-testid", "pag-gap");
    await expect(hook("-next")).toHaveAttribute("data-testid", "pag-next");
  }
};
