import type {
  ArkComboboxKnownOption,
  ArkComboboxOption,
  ArkComboboxSelectionState,
  ArkIntent,
  ArkRounded,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/ArkCombobox",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Campo com busca e lista: a pessoa digita, a lista filtra (sem caixa e sem acento, no rótulo e na descrição) e o valor só pode ser uma das opções. Padrão combobox da WAI-ARIA: `<input role="combobox">` com `aria-activedescendant` e uma lista `role="listbox"` num popover ancorado. Setas abrem e movem, Enter escolhe, Esc fecha e volta ao rótulo; ao sair, um texto que não é o rótulo de uma opção volta ao da escolhida. Emite `change` com `detail: { value, option }` e `ark-query` com `detail: { query }`; `mode="server"` não filtra.'
      }
    }
  },
  argTypes: withDocs("ark-combobox", {
    label: { control: "text" },
    placeholder: { control: "text" },
    helper: { control: "text" },
    errorMessage: { control: "text" },
    clearable: { control: "boolean" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    rounded: { control: "select", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    label: "Responsável",
    placeholder: "Busque por nome ou e-mail",
    helper: "",
    errorMessage: "",
    clearable: true,
    disabled: false,
    required: false,
    size: "md",
    intent: "primary",
    rounded: "lg",
    lang: "pt",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  label: string;
  placeholder: string;
  helper: string;
  errorMessage: string;
  clearable: boolean;
  disabled: boolean;
  required: boolean;
  size: ArkSize;
  intent: ArkIntent;
  rounded: ArkRounded;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
};

type ComboboxEl = HTMLElement & {
  value: string;
  options: ArkComboboxOption[];
  knownOptions: ArkComboboxKnownOption[];
  inputElement: HTMLInputElement;
  selectedOption: ArkComboboxOption | null;
  selectionState: ArkComboboxSelectionState;
};

const PEOPLE: ArkComboboxOption[] = [
  { value: "ana", label: "Ana Souza", description: "ana@exemplo.com" },
  { value: "joao", label: "João Lima", description: "joao@exemplo.com" },
  { value: "joana", label: "Joana Reis", description: "joana@exemplo.com" },
  { value: "bruno", label: "Bruno Alves", description: "bruno@exemplo.com", disabled: true },
  { value: "carla", label: "Carla Dias", description: "carla@exemplo.com" }
];

function createCombobox(args: Partial<StoryArgs> & { value?: string; name?: string }): ComboboxEl {
  const el = document.createElement("ark-combobox") as ComboboxEl;
  if (args.label) el.setAttribute("label", args.label);
  if (args.placeholder) el.setAttribute("placeholder", args.placeholder);
  if (args.helper) el.setAttribute("helper", args.helper);
  if (args.errorMessage) el.setAttribute("error-message", args.errorMessage);
  if (args.clearable) el.setAttribute("clearable", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.required) el.setAttribute("required", "");
  if (args.size) el.setAttribute("size", args.size);
  if (args.intent) el.setAttribute("intent", args.intent);
  if (args.rounded) el.setAttribute("rounded", args.rounded);
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.value) el.setAttribute("value", args.value);
  if (args.name) el.setAttribute("name", args.name);
  el.setAttribute("options", JSON.stringify(PEOPLE));
  el.style.width = "20rem";
  return el;
}

const optionNames = (el: HTMLElement): string[] =>
  Array.from(el.querySelectorAll('[role="option"]')).map((item) => item.querySelector("span span")?.textContent ?? "");

const part = <T extends HTMLElement = HTMLElement>(el: HTMLElement, name: string): T =>
  el.querySelector<T>(`[data-ark="combobox-${name}"]`)!;

/** O que o leitor de tela ouviu por último. */
const spoken = (): string => document.querySelector('[data-ark="announcer-polite"]')?.textContent ?? "";

export const Playground = {
  render: (args: StoryArgs) => createCombobox(args)
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "12px";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      wrap.append(createCombobox({ size, placeholder: `size="${size}"`, value: "ana", clearable: true }));
    }
    return wrap;
  }
};

// Abrir e limpar têm 24 px de lado em todos os tamanhos (WCAG 2.5.8), com o ícone de sempre e sem cobrir o texto. Eles
// ficam por cima do campo, que também é clicável e não abre a lista: quem errava o botão por pouco acertava o campo.
export const ButtonTargets = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => Sizes.render(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const icons = { xs: 10, sm: 10, md: 12, lg: 12, xl: 16 };
    for (const el of Array.from(canvasElement.querySelectorAll<ComboboxEl>("ark-combobox"))) {
      const size = el.getAttribute("size") as ArkSize;
      const measure = (clearable: boolean) => {
        el.toggleAttribute("clearable", clearable);
        const field = el.inputElement.getBoundingClientRect();
        const style = getComputedStyle(el.inputElement);
        const textEnd = field.right - Number.parseFloat(style.borderRightWidth) - Number.parseFloat(style.paddingRight);
        const buttons = [part(el, "clear"), part(el, "toggle")].filter((button) => !button.hidden);
        return {
          size,
          height: Math.round(field.height),
          buttons: buttons.map((button) => {
            const box = button.getBoundingClientRect();
            const middle = [box.left + box.width / 2, box.top + box.height / 2];
            return {
              box: [Math.round(box.width), Math.round(box.height)],
              icon: Math.round(button.querySelector("svg")!.getBoundingClientRect().width),
              // A 10 px do centro, para os dois lados, o clique ainda é do botão.
              hit: [-10, 10].every(
                (x) => document.elementFromPoint(middle[0] + x, middle[1])?.closest("button") === button
              )
            };
          }),
          coversText: Math.min(...buttons.map((button) => button.getBoundingClientRect().left)) < textEnd - 1
        };
      };
      const button = { box: [24, 24], icon: icons[size], hit: true };
      const height = { xs: 24, sm: 28, md: 36, lg: 44, xl: 52 }[size];
      await expect(measure(true)).toEqual({ size, height, buttons: [button, button], coversText: false });
      await expect(measure(false)).toEqual({ size, height, buttons: [button], coversText: false });
    }
  }
};

// O botão que abre a lista chega ao leitor de tela, com nome e estado, e continua fora do Tab: num celular não há seta
// para abri-la, e nada dizia que digitar a abriria.
export const ButtonOpensTheList = {
  render: () => createCombobox({ label: "Responsável", lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    const toggle = within(el).getByRole("button", { name: "Mostrar opções" });
    await expect(toggle.tabIndex).toBe(-1);
    await expect(toggle).toHaveAttribute("aria-controls", el.querySelector('[role="listbox"]')!.id);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(optionNames(el)).toHaveLength(PEOPLE.length);
    await expect(document.activeElement).toBe(el.inputElement);
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    // O estado acompanha a lista também quando ela abre e fecha pelo teclado.
    await userEvent.keyboard("{ArrowDown}");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    el.setAttribute("lang", "es");
    await expect(toggle).toHaveAccessibleName("Mostrar opciones");
    el.setAttribute("lang", "en");
    await expect(toggle).toHaveAccessibleName("Show options");
  }
};

// A segunda linha da opção tem 4,5:1 (WCAG 1.4.3) nos sete intents e nos dois temas, parada ou destacada: a destacada é
// a que o Enter escolhe, e o fundo dela é o tom suave do intent.
export const DescriptionContrast = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    for (const theme of ["light", "dark"] as const) {
      const box = document.createElement("div");
      box.style.cssText = `color-scheme: ${theme}; background: var(--ark-color-surface); padding: 12px;`;
      box.append(createCombobox({ label: theme, theme, lang: "pt" }));
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const below: string[] = [];
    for (const el of Array.from(canvasElement.querySelectorAll<ComboboxEl>("ark-combobox"))) {
      for (const intent of ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]) {
        el.setAttribute("intent", intent);
        el.inputElement.focus();
        await userEvent.keyboard("{ArrowDown}");
        const description = (selected: boolean): HTMLElement =>
          el.querySelector<HTMLElement>(
            `[role="option"][aria-selected="${selected}"]:not([aria-disabled]) span span:last-child`
          )!;
        await waitFor(() => expect(description(true)).not.toBeNull());
        for (const selected of [true, false]) {
          const node = description(selected);
          await expect(node.textContent).toContain("@exemplo.com");
          await expect(getComputedStyle(node).opacity).toBe("1");
          const ratio = textContrast(node);
          if (ratio < 4.5) {
            below.push(
              `${el.getAttribute("theme")} ${intent} ${selected ? "destacada" : "parada"}: ${ratio.toFixed(2)}`
            );
          }
        }
        await userEvent.keyboard("{Escape}");
      }
    }
    await expect(below).toEqual([]);
  }
};

// Digitar filtra sem caixa e sem acento, a primeira habilitada fica ativa, as setas pulam a desabilitada e Enter
// escolhe sem enviar o formulário.
export const FiltersAndChooses = {
  render: () => {
    const form = document.createElement("form");
    form.className = "flex items-end gap-2";
    form.append(createCombobox({ label: "Responsável", name: "dono", lang: "pt" }));
    const submit = document.createElement("ark-button");
    submit.setAttribute("type", "submit");
    submit.textContent = "Salvar";
    form.append(submit);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    const input = within(canvasElement).getByRole("combobox", { name: "Responsável" });
    let submits = 0;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits += 1;
    });
    const changes: string[] = [];
    el.addEventListener("change", (event) => {
      const { value, option } = (event as CustomEvent<{ value: string; option: ArkComboboxOption | null }>).detail;
      changes.push(`${value}:${option?.label ?? "-"}`);
    });
    const queries: string[] = [];
    el.addEventListener("ark-query", (event) => queries.push((event as CustomEvent<{ query: string }>).detail.query));

    await expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.type(input, "joa");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(optionNames(el)).toEqual(["João Lima", "Joana Reis"]);
    await expect(queries).toEqual(["j", "jo", "joa"]);
    const listbox = within(canvasElement).getByRole("listbox", { hidden: true });
    await expect(input).toHaveAttribute("aria-controls", listbox.id);
    const first = el.querySelector('[role="option"]') as HTMLElement;
    await expect(input).toHaveAttribute("aria-activedescendant", first.id);
    await expect(first).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    await expect(changes).toEqual(["joana:Joana Reis"]);
    await expect(input).toHaveValue("Joana Reis");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(new FormData(form).get("dono")).toBe("joana");
    await expect(submits).toBe(0);

    // A desabilitada fica na lista mas as setas a pulam.
    await userEvent.clear(input);
    await userEvent.type(input, "a");
    await expect(optionNames(el)).toContain("Bruno Alves");
    const active = () => el.querySelector('[role="option"][aria-selected="true"]')?.textContent ?? "";
    for (let i = 0; i < 5; i += 1) {
      await expect(active()).not.toContain("Bruno");
      await userEvent.keyboard("{ArrowDown}");
    }

    // Com a lista fechada e nada digitado, o Enter segue para o formulário.
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveValue("Joana Reis");
    await userEvent.keyboard("{Enter}");
    await expect(submits).toBe(1);
  }
};

// O valor só pode ser uma opção: um texto qualquer volta ao rótulo ao sair, o rótulo exato (sem caixa e sem acento)
// escolhe, e o campo vazio limpa a escolha.
export const RestrictsToOptions = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-3";
    wrap.append(createCombobox({ label: "Responsável", value: "ana", lang: "pt" }));
    const after = document.createElement("button");
    after.type = "button";
    after.className = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700";
    after.textContent = "Depois";
    wrap.append(after);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    const input = el.inputElement;
    const changes: string[] = [];
    el.addEventListener("change", (event) => changes.push((event as CustomEvent<{ value: string }>).detail.value));
    await expect(input).toHaveValue("Ana Souza");

    await userEvent.clear(input);
    await userEvent.type(input, "ninguém");
    await expect(el.querySelector('[data-ark="combobox-empty"]')).toHaveTextContent("Nenhum resultado");
    await userEvent.tab();
    await expect(input).toHaveValue("Ana Souza");
    await expect(el.value).toBe("ana");
    await expect(changes).toEqual([]);

    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, "JOAO LIMA");
    await userEvent.tab();
    await expect(el.value).toBe("joao");
    await expect(input).toHaveValue("João Lima");

    // A desabilitada não vale nem digitada por inteiro.
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, "Bruno Alves");
    await userEvent.tab();
    await expect(el.value).toBe("joao");

    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.tab();
    await expect(el.value).toBe("");
    await expect(el.hasAttribute("value")).toBe(false);
    await expect(changes).toEqual(["joao", ""]);

    // O app troca o value: o campo mostra o rótulo, sem change.
    el.value = "carla";
    await expect(input).toHaveValue("Carla Dias");
    await expect(changes).toEqual(["joao", ""]);
  }
};

// Esc fecha a lista e volta ao rótulo sem chegar ao diálogo em volta; ponteiro: o chevron abre, a opção escolhe, o X
// limpa e um clique fora fecha.
export const EscapeAndPointer = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.append(createCombobox({ label: "Responsável", value: "ana", clearable: true, lang: "pt" }));
    const outside = document.createElement("p");
    outside.className = "mt-3 text-sm text-slate-600";
    outside.textContent = "Fora";
    wrap.append(outside);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    const input = el.inputElement;
    const escapes: boolean[] = [];
    canvasElement.addEventListener("keydown", (event) => {
      if (event.key === "Escape") escapes.push(true);
    });

    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    // Aberta pela seta, a ativa é a escolhida.
    await expect(el.querySelector('[role="option"][aria-selected="true"]')).toHaveTextContent("Ana Souza");
    await userEvent.type(input, "x");
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(input).toHaveValue("Ana Souza");
    await expect(escapes).toEqual([]);
    // Sem lista e sem texto digitado, o Esc segue (para fechar um diálogo, por exemplo).
    await userEvent.keyboard("{Escape}");
    await expect(escapes).toEqual([true]);

    await userEvent.click(el.querySelector('[data-ark="combobox-toggle"]') as HTMLElement);
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(optionNames(el)).toHaveLength(PEOPLE.length);
    await userEvent.click(within(el).getByRole("option", { name: /Carla Dias/, hidden: true }));
    await expect(el.value).toBe("carla");
    await expect(document.activeElement).toBe(input);

    // Opção desabilitada: o clique não escolhe.
    await userEvent.click(el.querySelector('[data-ark="combobox-toggle"]') as HTMLElement);
    within(el)
      .getByRole("option", { name: /Bruno Alves/, hidden: true })
      .click();
    await expect(el.value).toBe("carla");
    await userEvent.click(within(canvasElement).getByText("Fora"));
    await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "false"));

    const clear = within(el).getByRole("button", { name: "Limpar", hidden: true });
    await expect(clear).toBeVisible();
    await userEvent.click(clear);
    await expect(el.value).toBe("");
    await expect(input).toHaveValue("");
    await expect(clear).not.toBeVisible();
  }
};

// mode="server": nada é filtrado, o app troca as opções a partir do ark-query; `loading` mostra e anuncia "Buscando…".
export const ServerMode = {
  render: () => {
    const el = createCombobox({ label: "Pessoa", lang: "pt" });
    el.setAttribute("mode", "server");
    el.options = [];
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    // O "servidor" responde quando a story manda, e não num timer: sob a carga da suíte inteira um atraso fixo acabava
    // antes da conferência do carregando.
    const replies: Array<() => void> = [];
    el.addEventListener("ark-query", () => {
      el.setAttribute("loading", "");
      replies.push(() => {
        el.options = PEOPLE.slice(0, 2);
        el.removeAttribute("loading");
      });
    });
    await userEvent.type(el.inputElement, "zz");
    await expect(el.querySelector('[data-ark="combobox-empty"]')).toHaveTextContent("Buscando");
    // O anúncio é o que a lista mostra: ele dizia "Nenhum resultado" antes de a resposta chegar.
    await waitFor(() => expect(spoken()).toMatch(/^(Buscando…|Nenhum resultado)$/));
    await expect(spoken()).toBe("Buscando…");
    await expect(replies.length).toBeGreaterThan(0);
    replies.at(-1)?.();
    await waitFor(() => expect(optionNames(el)).toEqual(["Ana Souza", "João Lima"]));
    await waitFor(() => expect(spoken()).toBe("Resultados: 2"));
    await userEvent.keyboard("{Enter}");
    await expect(el.value).toBe("ana");
  }
};

const LONG_OPTIONS: ArkComboboxOption[] = Array.from({ length: 8 }, (_, index) => ({
  value: String(index + 1),
  label: `Convênio de cooperação técnica com a Secretaria de Educação nº ${index + 1}`,
  description: `convenio.de.cooperacao.tecnica.${index + 1}@secretaria.educacao.exemplo.gov.br`
}));

// Numa tela estreita e baixa (ou com o zoom em 400%) a lista cabe na janela, também com o campo de ponta a ponta: o rótulo
// longo quebra a linha e a lista rola por dentro. O fim do texto e a opção ativa ficavam fora da tela, sem como chegar lá.
export const SmallScreen = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  globals: { viewport: { value: "story" } },
  parameters: {
    layout: "fullscreen",
    viewport: { options: { story: { name: "320 × 256", styles: { width: "320px", height: "256px" } } } }
  },
  render: () => {
    const el = createCombobox({ label: "Convênio", lang: "pt" });
    el.style.width = "100%";
    el.options = LONG_OPTIONS;
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    const popup = part(el, "popup");
    el.inputElement.focus();
    // Aberta pela seta para cima, a ativa é a última.
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(true));
    const box = popup.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(0);
    await expect(box.top).toBeGreaterThanOrEqual(0);
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);

    const active = popup.querySelector<HTMLElement>('[role="option"][aria-selected="true"]')!;
    await expect(active).toHaveTextContent("nº 8");
    await expect(active.getBoundingClientRect().top).toBeGreaterThanOrEqual(box.top);
    await expect(active.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.bottom);
    for (const line of Array.from(active.querySelectorAll<HTMLElement>("span span"))) {
      await expect(line.scrollWidth).toBeLessThanOrEqual(line.clientWidth);
      await expect(line.getBoundingClientRect().right).toBeLessThanOrEqual(box.right);
    }
  }
};

// Numa janela larga a opção longa continua numa linha só, também com o campo encostado na direita: a lista desliza para a
// esquerda, em vez de se apertar no espaço que sobra ao lado dele.
export const LongOptionsAtTheRightEdge = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex justify-end";
    const el = createCombobox({ label: "Convênio", lang: "pt" });
    el.style.width = "14rem";
    el.options = LONG_OPTIONS;
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    // Também ao reabrir, quando a posição da vez anterior ainda está no estilo.
    for (let round = 0; round < 2; round += 1) {
      el.inputElement.focus();
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(part(el, "popup").matches(":popover-open")).toBe(true));
      const name = part(el, "option").querySelector<HTMLElement>("span span")!;
      const lines = name.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(name).lineHeight);
      await expect(Math.round(lines)).toBe(1);
      await expect(part(el, "popup").getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(part(el, "popup").matches(":popover-open")).toBe(false));
    }
  }
};

// Uma palavra longa (um e-mail) no rótulo ou na mensagem quebra dentro do campo: com a letra a 200% ela passava da tela, e
// a página rolava de lado.
export const LongWords = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const el = createCombobox({
      label: "maria.fernanda.albuquerque@secretaria.exemplo.gov.br",
      errorMessage: "Avise maria.fernanda.albuquerque@secretaria.exemplo.gov.br",
      lang: "pt"
    });
    el.style.width = "12rem";
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    for (const name of ["label", "error"]) {
      await expect(part(el, name).scrollWidth, name).toBeLessThanOrEqual(part(el, name).clientWidth);
      await expect(part(el, name).getBoundingClientRect().right, name).toBeLessThanOrEqual(
        el.getBoundingClientRect().right + 0.5
      );
    }
  }
};

// A lista abre com a escolhida à vista, também quando ela está longe do começo.
export const OpensAtTheChoice = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const el = createCombobox({ label: "Turma", lang: "pt" });
    el.options = Array.from({ length: 40 }, (_, i) => ({ value: String(i + 1), label: `Turma ${i + 1}` }));
    el.value = "30";
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    const popup = part(el, "popup");
    const list = part(el, "listbox");
    const inView = async (name: string): Promise<void> => {
      const option = within(popup).getByRole("option", { name, selected: true });
      const box = list.getBoundingClientRect();
      await expect(option.getBoundingClientRect().top).toBeGreaterThanOrEqual(box.top);
      await expect(option.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.bottom);
    };
    el.inputElement.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(true));
    await inView("Turma 30");

    // Fechada e aberta de novo com outra escolha, a lista rola de volta.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
    el.value = "2";
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(true));
    await inView("Turma 2");
  }
};

// Uma busca no servidor troca a lista: desistir dela (Esc, Tab, clique fora) devolve o rótulo da escolhida mesmo quando
// a lista nova não a traz, e o campo, o envio e a validação do `required` contam a mesma história.
export const KeepsChoiceAcrossSearches = {
  render: () => {
    const form = document.createElement("form");
    form.className = "grid justify-items-start gap-3";
    const el = createCombobox({ label: "Responsável", name: "dono", value: "ana", required: true, lang: "pt" });
    el.setAttribute("mode", "server");
    el.options = PEOPLE.slice(0, 1);
    const outside = document.createElement("p");
    outside.className = "text-sm text-slate-600";
    outside.textContent = "Fora";
    form.append(el, outside);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = form.querySelector("ark-combobox") as ComboboxEl;
    const input = el.inputElement;
    const sent = () => new FormData(form).get("dono");
    el.addEventListener("ark-query", (event) => {
      const { query } = (event as CustomEvent<{ query: string }>).detail;
      el.options = PEOPLE.filter((person) => person.label?.toLowerCase().includes(query));
    });
    const search = async (text: string) => {
      await userEvent.click(input);
      await userEvent.clear(input);
      await userEvent.type(input, text);
    };

    await search("xyz");
    await expect(optionNames(el)).toEqual([]);
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveValue("Ana Souza");
    await expect(el.selectedOption?.label).toBe("Ana Souza");
    await expect(sent()).toBe("ana");
    await expect(form.checkValidity()).toBe(true);

    // Também a escolha feita na própria busca, seguida de outra.
    await search("carla");
    await userEvent.keyboard("{Enter}");
    await expect(input).toHaveValue("Carla Dias");
    await search("joa");
    await userEvent.tab();
    await expect(input).toHaveValue("Carla Dias");
    await search("joa");
    await userEvent.click(within(canvasElement).getByText("Fora"));
    await waitFor(() => expect(input).toHaveValue("Carla Dias"));
    await expect(sent()).toBe("carla");

    // O reset volta à do HTML, que já não está na lista; e um `value` que nunca esteve nela não ganha rótulo inventado.
    form.reset();
    await waitFor(() => expect(input).toHaveValue("Ana Souza"));
    await expect(sent()).toBe("ana");
    el.value = "desconhecido";
    await expect(input).toHaveValue("");
    await expect(el.selectedOption).toBeNull();
    el.options = [{ value: "desconhecido", label: "Chegou depois" }];
    await expect(input).toHaveValue("Chegou depois");
  }
};

// --- A escolha que veio de fora ---

const NAMELESS = "Há uma opção escolhida";
const REFUSED = "Esta opção não está mais disponível. Escolha outra.";

/** Um campo com busca no servidor e um `value` que o app gravou, sem lista. */
function createChosen(args: { label: string; name: string; value: string; required?: boolean }): ComboboxEl {
  const el = createCombobox({ ...args, placeholder: "Busque por nome", lang: "pt" });
  el.setAttribute("mode", "server");
  el.options = [];
  return el;
}

/** Os valores por que o elemento pergunta ao app. */
function questionsOf(el: HTMLElement): string[] {
  const asked: string[] = [];
  el.addEventListener("ark-resolve", (event) => asked.push((event as CustomEvent<{ value: string }>).detail.value));
  return asked;
}

const pause = (ms = 30): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** O que a pessoa lê no campo: o texto, ou o aviso no lugar dele. */
const reads = (el: ComboboxEl): string => el.inputElement.value || el.inputElement.placeholder;

// Quatro situações, e em cada uma o texto do campo, o `value`, o formulário e a validação contam a mesma história. Não
// estar na lista não quer dizer nada: quem diz que uma escolha não vale mais é o app, com `invalid`.
export const SelectionStates = {
  render: () => {
    const form = document.createElement("form");
    form.className = "grid justify-items-start gap-4";
    const known = createChosen({ label: "Responsável", name: "known", value: "ana", required: true });
    known.knownOptions = [{ value: "ana", label: "Ana Souza" }];
    const unknown = createChosen({ label: "Revisor", name: "unknown", value: "7f3a-91", required: true });
    const refused = createChosen({ label: "Aprovador", name: "invalid", value: "bruno", required: true });
    refused.knownOptions = [{ value: "bruno", label: "Bruno Alves", invalid: true }];
    const empty = createChosen({ label: "Cópia para", name: "none", value: "", required: true });
    form.append(known, unknown, refused, empty);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const seen = Array.from(form.querySelectorAll<ComboboxEl>("ark-combobox")).map((el) => {
      const { validity } = el.inputElement;
      return {
        state: el.selectionState,
        reads: reads(el),
        value: el.value,
        sent: new FormData(form).get(el.getAttribute("name") ?? ""),
        refuses: validity.customError ? "invalid" : validity.valueMissing ? "required" : "",
        required: el.inputElement.required || el.inputElement.getAttribute("aria-required") === "true"
      };
    });
    await expect(seen).toEqual([
      { state: "known", reads: "Ana Souza", value: "ana", sent: "ana", refuses: "", required: true },
      { state: "unknown", reads: NAMELESS, value: "7f3a-91", sent: "7f3a-91", refuses: "", required: true },
      { state: "invalid", reads: "Bruno Alves", value: "bruno", sent: null, refuses: "invalid", required: true },
      { state: "none", reads: "Busque por nome", value: "", sent: "", refuses: "required", required: true }
    ]);
    // O `value` cru não aparece em lugar nenhum: ele pode ser um código interno.
    await expect(form.textContent).not.toContain("7f3a-91");
  }
};

// O app só tem o código da pessoa. O elemento pergunta por ela uma vez, e até a resposta chegar não supõe nada: guarda o
// `value`, envia, e nenhuma busca que não a traga muda isso. A resposta dá o rótulo sem pôr a opção na lista.
export const AppAnswersWithTheOption = {
  render: () => {
    const form = document.createElement("form");
    form.append(createChosen({ label: "Responsável", name: "dono", value: "joao", required: true }));
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = form.querySelector("ark-combobox") as ComboboxEl;
    const input = el.inputElement;
    const asked = questionsOf(el);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    await waitFor(() => expect(asked).toEqual(["joao"]));
    const waiting = async (): Promise<void> => {
      await expect([el.selectionState, reads(el), new FormData(form).get("dono")]).toEqual([
        "unknown",
        NAMELESS,
        "joao"
      ]);
      await expect(form.checkValidity()).toBe(true);
      await expect(input).toHaveAttribute("aria-required", "true");
    };
    await waiting();

    // Duas buscas sem ela, e a desistência no fim de cada uma.
    for (const [query, found] of [
      ["ana", PEOPLE.slice(0, 1)],
      ["xyz", []]
    ] as const) {
      await userEvent.click(input);
      await userEvent.type(input, query);
      el.options = [...found];
      await userEvent.keyboard("{Escape}");
      await waiting();
    }
    await pause();
    await expect(asked).toEqual(["joao"]);

    el.knownOptions = [{ value: "joao", label: "João Lima" }];
    await expect([el.selectionState, input.value, el.selectedOption?.label]).toEqual([
      "known",
      "João Lima",
      "João Lima"
    ]);
    await expect(input).toHaveAttribute("placeholder", "Busque por nome");
    await expect(input.required).toBe(true);
    await expect(input).not.toHaveAttribute("aria-required");
    el.options = PEOPLE.slice(0, 1);
    await userEvent.click(part(el, "toggle"));
    await expect(optionNames(el)).toEqual(["Ana Souza"]);
    await userEvent.keyboard("{Escape}");

    // O rótulo fica guardado, também quando o app troca a resposta pela de outro registro. E um segundo valor
    // desconhecido faz uma pergunta nova.
    el.knownOptions = [];
    await expect(input).toHaveValue("João Lima");
    el.value = "carla";
    await expect(reads(el)).toBe(NAMELESS);
    await waitFor(() => expect(asked).toEqual(["joao", "carla"]));
    el.value = "joao";
    await expect(input).toHaveValue("João Lima");
    await expect(changes).toEqual([]);
  }
};

// O app respondeu que a escolha não vale mais. Ela continua à vista, em erro, e o formulário não a leva, nem quando se
// envia sem validar. Outra escolha resolve na hora, sem o app desfazer nada.
export const RefusedChoiceNeedsAnother = {
  render: () => {
    const form = document.createElement("form");
    const el = createChosen({ label: "Aprovador", name: "aprovador", value: "bruno", required: true });
    el.setAttribute("helper", "Quem libera a compra");
    form.append(el);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = form.querySelector("ark-combobox") as ComboboxEl;
    const input = el.inputElement;
    const sent = () => new FormData(form).get("aprovador");
    let submits = 0;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits++;
    });
    const changes: unknown[] = [];
    el.addEventListener("change", (event) => changes.push((event as CustomEvent<{ value: string }>).detail.value));

    el.knownOptions = [{ value: "bruno", label: "Bruno Alves", invalid: true }];
    const refused = async (): Promise<void> => {
      await expect([el.selectionState, input.value, el.value, sent()]).toEqual([
        "invalid",
        "Bruno Alves",
        "bruno",
        null
      ]);
      await expect([input.validity.customError, input.validity.valueMissing]).toEqual([true, false]);
      await expect(input.validationMessage).toBe(REFUSED);
      await expect(input).toHaveAttribute("aria-invalid", "true");
      await expect(input).toHaveAccessibleDescription(REFUSED);
      form.requestSubmit();
      await expect(submits).toBe(0);
    };
    await refused();
    await expect(part(el, "error")).toHaveTextContent(REFUSED);

    // Uma busca que não acha nada e a desistência dela não apagam a escolha nem a recusa.
    await userEvent.click(input);
    await userEvent.type(input, "x");
    await userEvent.keyboard("{Escape}");
    await refused();

    // A mesma opção numa resposta do servidor não volta a valer: ela aparece, e não se escolhe.
    el.options = PEOPLE.map(({ disabled, ...person }) => person);
    await userEvent.click(part(el, "toggle"));
    const listed = within(part(el, "listbox")).getByText("Bruno Alves").closest('[role="option"]') as HTMLElement;
    await expect(listed).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(listed);
    await expect(changes).toEqual([]);
    await userEvent.click(within(part(el, "listbox")).getByText("Carla Dias"));
    await expect(changes).toEqual(["carla"]);
    await expect([el.selectionState, input.value, sent()]).toEqual(["known", "Carla Dias", "carla"]);
    await expect(input).toHaveAttribute("aria-invalid", "false");
    await expect(part(el, "helper")).toHaveTextContent("Quem libera a compra");
    form.requestSubmit();
    await expect(submits).toBe(1);

    // O app grava de novo a que não vale, e depois a libera.
    el.value = "bruno";
    submits = 0;
    await refused();
    el.knownOptions = [{ value: "bruno", label: "Bruno Alves" }];
    await expect([el.selectionState, input.value, sent()]).toEqual(["known", "Bruno Alves", "bruno"]);
    await expect(form.checkValidity()).toBe(true);
    await expect(changes).toEqual(["carla"]);
  }
};

// `invalid` também vale numa opção da lista, e difere de `disabled`: a desligada não se escolhe, e quem já a tinha fica
// com ela; a recusada tira a escolha do envio.
export const RefusedOptionInTheList = {
  render: () => {
    const form = document.createElement("form");
    const el = createCombobox({ label: "Responsável", name: "dono", value: "bruno", lang: "pt" });
    form.append(el);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = form.querySelector("ark-combobox") as ComboboxEl;
    const input = el.inputElement;
    const sent = () => new FormData(form).get("dono");
    await expect([el.selectionState, input.value, sent()]).toEqual(["known", "Bruno Alves", "bruno"]);

    el.options = PEOPLE.map((person) => ({ ...person, disabled: false, invalid: person.value === "bruno" }));
    await expect([el.selectionState, input.value, sent()]).toEqual(["invalid", "Bruno Alves", null]);
    // A recusa não some quando a busca seguinte não traz a opção.
    el.options = PEOPLE.slice(0, 1);
    await expect([el.selectionState, input.value, sent()]).toEqual(["invalid", "Bruno Alves", null]);

    // Nem pelo teclado, nem escrita por extenso.
    el.options = PEOPLE.map((person) => ({ ...person, disabled: false, invalid: person.value === "joao" }));
    el.value = "";
    await userEvent.click(input);
    await userEvent.type(input, "João Lima");
    await userEvent.keyboard("{Enter}");
    await expect(el.value).toBe("");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(part(el, "listbox").querySelector('[aria-selected="true"]')).toHaveTextContent("Joana Reis");
    await userEvent.keyboard("{Escape}");
  }
};

// A pergunta espera a lista: no modo que filtra aqui, as opções podem estar a caminho, e com `loading` o app avisou que
// estão. A resposta que não tem o rótulo não o inventa.
export const AsksOnlyWhenTheListIsHere = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-3";
    const late = createCombobox({ label: "Lista que atrasa", value: "ana", lang: "pt" });
    late.options = [];
    const absent = createCombobox({ label: "Lista sem ela", value: "7f3a-91", lang: "pt" });
    absent.options = [];
    wrap.append(late, absent);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [late, absent] = Array.from(canvasElement.querySelectorAll<ComboboxEl>("ark-combobox"));
    const asked = [late, absent].map(questionsOf);
    await pause();
    await expect(asked).toEqual([[], []]);
    await expect([reads(late), reads(absent)]).toEqual([NAMELESS, NAMELESS]);

    for (const el of [late, absent]) el.setAttribute("loading", "");
    late.options = PEOPLE;
    absent.options = PEOPLE;
    await pause();
    await expect(asked).toEqual([[], []]);
    for (const el of [late, absent]) el.removeAttribute("loading");
    await waitFor(() => expect(asked).toEqual([[], ["7f3a-91"]]));
    await expect(late.inputElement).toHaveValue("Ana Souza");

    absent.knownOptions = [{ value: "7f3a-91", invalid: true }];
    await expect([absent.selectionState, reads(absent)]).toEqual(["invalid", NAMELESS]);
    await expect(part(absent, "error")).toHaveTextContent(REFUSED);
    await expect(absent.textContent).not.toContain("7f3a-91");
    // Trocar de lugar na página não refaz a pergunta.
    canvasElement.append(absent);
    await pause();
    await expect(asked[1]).toEqual(["7f3a-91"]);
  }
};

// O reset volta ao `value` do HTML, e a situação dele vem junto: a que não vale mais volta recusada, e a que não tem
// opção volta sem rótulo. O que o app pôs no campo por conta própria fica.
export const ResetBringsTheStateBack = {
  render: () => {
    const form = document.createElement("form");
    form.className = "grid justify-items-start gap-3";
    const refused = createChosen({ label: "Aprovador", name: "aprovador", value: "bruno" });
    refused.knownOptions = [{ value: "bruno", label: "Bruno Alves", invalid: true }];
    form.append(refused, createChosen({ label: "Revisor", name: "revisor", value: "7f3a-91" }));
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const fields = Array.from(form.querySelectorAll<ComboboxEl>("ark-combobox"));
    const states = () => fields.map((el) => [el.selectionState, reads(el)]);
    const first = [
      ["invalid", "Bruno Alves"],
      ["unknown", NAMELESS]
    ];
    await expect(states()).toEqual(first);
    for (const el of fields) {
      el.options = PEOPLE;
      el.value = "ana";
    }
    await expect(states()).toEqual([
      ["known", "Ana Souza"],
      ["known", "Ana Souza"]
    ]);
    await expect(form.checkValidity()).toBe(true);
    form.reset();
    await waitFor(() => expect(states()).toEqual(first));
    await expect(form.checkValidity()).toBe(false);

    const own = fields[1].inputElement;
    own.setCustomValidity("Recusa do app");
    fields[1].setAttribute("helper", "Outra ajuda");
    fields[1].value = "ana";
    await expect(own.validationMessage).toBe("Recusa do app");
  }
};

// Um campo sem `label` leva o nome do `placeholder`: o aviso que ocupa o lugar dele não pode trocar esse nome.
export const NameStaysWithoutALabel = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.append(createChosen({ label: "", name: "dono", value: "7f3a-91" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    await expect(reads(el)).toBe(NAMELESS);
    await expect(el.inputElement).toHaveAccessibleName("Busque por nome");
    el.knownOptions = [{ value: "7f3a-91", label: "Ana Souza" }];
    await expect(el.inputElement).toHaveAttribute("placeholder", "Busque por nome");
    await expect(el.inputElement).not.toHaveAttribute("aria-label");
  }
};

// O preenchimento automático do navegador escreve no campo e dispara `input` e `change`, sem os eventos de foco: o
// texto vira escolha ali mesmo, e a lista não fica aberta sobre o campo seguinte.
export const BrowserAutofill = {
  render: () => {
    const form = document.createElement("form");
    form.append(createCombobox({ label: "Responsável", name: "dono", required: true, lang: "pt" }));
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = form.querySelector("ark-combobox") as ComboboxEl;
    const input = el.inputElement;
    const changes: string[] = [];
    form.addEventListener("change", (event) => changes.push((event as CustomEvent<{ value: string }>).detail?.value));
    const fill = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };

    fill("João Lima");
    await expect(new FormData(form).get("dono")).toBe("joao");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(changes).toEqual(["joao"]);

    // O valor da opção no lugar do rótulo só vale quando é o navegador que preenche: digitado, o campo volta à escolhida.
    fill("carla");
    await expect(input).toHaveValue("João Lima");
    await expect(changes).toEqual(["joao"]);
    // A marca do navegador (`:autofill`) não se simula por evento: a story responde por ela.
    Object.defineProperty(input, "matches", {
      value: (selector: string) => selector === ":autofill" || Element.prototype.matches.call(input, selector)
    });
    fill("carla");
    await expect(input).toHaveValue("Carla Dias");
    await expect(new FormData(form).get("dono")).toBe("carla");
    await expect(changes).toEqual(["joao", "carla"]);
  }
};

// Formulário: `required` valida pelo campo visível, `disabled` (e um <fieldset disabled>) tira os dois inputs do envio,
// e um reset do formulário volta ao `value` do HTML (sem um, limpa), sem `change`, como nos outros campos.
export const FormParticipation = {
  render: () => {
    const form = document.createElement("form");
    const fieldset = document.createElement("fieldset");
    fieldset.append(createCombobox({ label: "Responsável", name: "dono", required: true, lang: "pt" }));
    const reset = document.createElement("button");
    reset.type = "reset";
    reset.className = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700";
    reset.textContent = "Limpar formulário";
    form.className = "grid justify-items-start gap-3";
    form.append(fieldset, reset);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const fieldset = form.querySelector("fieldset") as HTMLFieldSetElement;
    const el = form.querySelector("ark-combobox") as ComboboxEl;
    await expect(form.checkValidity()).toBe(false);
    el.value = "ana";
    await expect(form.checkValidity()).toBe(true);
    await expect(new FormData(form).get("dono")).toBe("ana");

    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    await userEvent.click(within(form).getByRole("button", { name: "Limpar formulário" }));
    await waitFor(() => expect(el.value).toBe(""));
    await expect(el.inputElement).toHaveValue("");
    await expect(new FormData(form).get("dono")).toBe("");
    await expect(changes).toEqual([]);

    fieldset.disabled = true;
    await expect(new FormData(form).get("dono")).toBeNull();
    await expect(el.inputElement.matches(":disabled")).toBe(true);
  }
};

export const TestHooks = {
  render: () => {
    const el = createCombobox({ label: "Hooks", helper: "Ajuda", value: "ana", clearable: true, lang: "pt" });
    el.setAttribute("testid", "dono");
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-combobox") as ComboboxEl;
    await expect(el.querySelector('[data-ark="combobox"]')?.tagName).toBe("INPUT");
    await userEvent.click(el.querySelector('[data-ark="combobox-toggle"]') as HTMLElement);
    for (const part of ["", "-label", "-buttons", "-toggle", "-clear", "-popup", "-listbox", "-option", "-helper"]) {
      await expect(el.querySelector(`[data-ark="combobox${part}"]`)).toHaveAttribute("data-testid", `dono${part}`);
    }
  }
};

// Com `value` no HTML, o reset volta a ele: a escolha do usuário e o texto digitado são descartados, sem `change`;
// um reset cancelado não muda nada.
export const FormResetToHtmlValue = {
  render: () => {
    const form = document.createElement("form");
    form.append(createCombobox({ label: "Responsável", name: "dono", value: "ana", lang: "pt" }));
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = form.querySelector("ark-combobox") as ComboboxEl;
    await expect(el.inputElement).toHaveValue("Ana Souza");
    el.value = "joao";
    await waitFor(() => expect(el.inputElement).toHaveValue("João Lima"));
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));

    form.reset();
    await waitFor(() => expect(el.value).toBe("ana"));
    await expect(el.inputElement).toHaveValue("Ana Souza");
    await expect(new FormData(form).get("dono")).toBe("ana");
    await expect(changes).toEqual([]);

    el.value = "joao";
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 30));
    await expect(el.value).toBe("joao");
  }
};
