import type { ArkIntent, ArkRounded, ArkSelectOption, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";

const LANGUAGES: ArkSelectOption[] = [
  { value: "pt", label: "Português" },
  { value: "en", label: "Inglês" },
  { value: "es", label: "Espanhol" },
  { value: "la", label: "Latim", disabled: true }
];

const GROUPED: ArkSelectOption[] = [
  { value: "sp", label: "São Paulo", group: "Sudeste" },
  { value: "rj", label: "Rio de Janeiro", group: "Sudeste" },
  { value: "pr", label: "Parana", group: "Sul" },
  { value: "rs", label: "Rio Grande do Sul", group: "Sul" },
  { value: "df", label: "Distrito Federal" }
];

const meta = {
  title: "Core/ArkSelect",
  parameters: {
    docs: {
      description: {
        component:
          "Campo de seleção padronizado: um <select> nativo estilizado (teclado, leitor de tela e mobile de graça) com a mesma grid label / campo / mensagem do ark-input e um chevron próprio. As opções vêm do atributo `options` (JSON) ou da propriedade JS `options` ({ value, label, disabled?, group?, lang? }[]; `group` vira <optgroup>, `lang` vai ao <option>), nunca de filhos. `placeholder` vira uma opção vazia desabilitada. Emite `change` com `detail: { value }` (o change nativo não sobe duplicado) e `input`."
      }
    }
  },
  argTypes: withDocs("ark-select", {
    label: { control: "text", description: "Rótulo acessível; vazio esconde o label" },
    placeholder: { control: "text", description: "Opção vazia desabilitada mostrada enquanto nada foi escolhido" },
    value: { control: "text", description: "Valor selecionado (também disponível como propriedade JS)" },
    name: { control: "text", description: "Nome do campo para envio em formulário" },
    helper: { control: "text", description: "Texto de ajuda abaixo do campo" },
    errorMessage: { control: "text", description: "Mensagem de erro; substitui o helper e liga o estado de erro" },
    error: { control: "boolean", description: "Estado de erro sem mensagem (borda + aria-invalid)" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    intent: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
      description: "Define a cor do anel de foco"
    },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    rounded: { control: "inline-radio", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
    testid: {
      control: "text",
      description: "Propaga data-testid para o select e suas partes (`<testid>`-label, -chevron, -helper/-error)"
    }
  }),
  args: {
    label: "Idioma",
    placeholder: "Escolha um idioma",
    value: "",
    name: "",
    helper: "",
    errorMessage: "",
    error: false,
    disabled: false,
    required: false,
    size: "md",
    intent: "primary",
    theme: "auto",
    rounded: "lg",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  label: string;
  placeholder: string;
  value: string;
  name: string;
  helper: string;
  errorMessage: string;
  error: boolean;
  disabled: boolean;
  required: boolean;
  size: ArkSize;
  intent: ArkIntent;
  theme: ArkTheme;
  rounded: ArkRounded;
  testid: string;
};

function createSelect(args: Partial<StoryArgs> & { options?: ArkSelectOption[] }): HTMLElement {
  const el = document.createElement("ark-select");
  el.setAttribute("size", args.size || "md");
  el.setAttribute("intent", args.intent || "primary");
  el.setAttribute("theme", args.theme || "auto");
  el.setAttribute("rounded", args.rounded || "lg");
  el.setAttribute("options", JSON.stringify(args.options ?? LANGUAGES));
  if (args.label) el.setAttribute("label", args.label);
  if (args.placeholder) el.setAttribute("placeholder", args.placeholder);
  if (args.value) el.setAttribute("value", args.value);
  if (args.name) el.setAttribute("name", args.name);
  if (args.helper) el.setAttribute("helper", args.helper);
  if (args.errorMessage) el.setAttribute("error-message", args.errorMessage);
  if (args.error) el.setAttribute("error", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.required) el.setAttribute("required", "");
  if (args.testid) el.setAttribute("testid", args.testid);
  return el;
}

function createStack(): HTMLElement {
  const wrap = document.createElement("div");
  wrap.style.display = "grid";
  wrap.style.gap = "16px";
  wrap.style.maxWidth = "280px";
  return wrap;
}

export const Playground = {
  render: (args: StoryArgs) => createSelect(args)
};

export const States = {
  render: () => {
    const wrap = createStack();
    wrap.appendChild(createSelect({ label: "Com helper", placeholder: "Escolha", helper: "Texto de ajuda opcional" }));
    wrap.appendChild(createSelect({ label: "Com erro", value: "en", errorMessage: "Idioma não disponível" }));
    wrap.appendChild(createSelect({ label: "Desabilitado", value: "pt", disabled: true }));
    wrap.appendChild(createSelect({ label: "Obrigatório", placeholder: "Escolha", required: true }));
    return wrap;
  }
};

export const Sizes = {
  render: () => {
    const wrap = createStack();
    wrap.style.gap = "12px";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      const select = createSelect({ size, placeholder: size });
      // Sem rótulo visível, o nome vem do aria-label (um select sem nome é uma violação crítica do axe).
      select.setAttribute("aria-label", `Idioma, tamanho ${size}`);
      wrap.appendChild(select);
    }
    return wrap;
  }
};

export const Groups = {
  args: { label: "Estado", placeholder: "Escolha um estado" },
  render: (args: StoryArgs) => createSelect({ ...args, options: GROUPED })
};

export const DarkTheme = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.style.borderRadius = "12px";
    wrap.style.background = "#0f172a";
    wrap.appendChild(createSelect({ label: "Idioma", value: "pt", theme: "dark", helper: "Tema escuro forcado" }));
    return wrap;
  }
};

export const SelectingEmitsChange = {
  args: { label: "Idioma", placeholder: "Escolha um idioma", testid: "campo-idioma" },
  render: Playground.render,
  // Um único `change` chega ao consumidor, com detail.value, e o nativo do <select> não sobe duplicado.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-select") as HTMLElement & { value: string };
    const select = canvasElement.querySelector<HTMLSelectElement>('[data-ark="select"]')!;
    const received: Array<{ value: string } | undefined> = [];
    host.addEventListener("change", (event) => received.push((event as CustomEvent<{ value: string }>).detail));

    await expect(select).toHaveAttribute("data-testid", "campo-idioma");
    await expect(host.value).toBe("");
    await expect(select).toHaveClass("ark:text-fg-placeholder");

    await userEvent.selectOptions(select, "en");

    await expect(received).toHaveLength(1);
    await expect(received[0]?.value).toBe("en");
    await expect(host.value).toBe("en");
    await expect(select).not.toHaveClass("ark:text-fg-placeholder");
    await expect(select).toHaveClass("ark:text-fg");
  }
};

export const OptionsPropertyAndValue = {
  render: () => createSelect({ label: "Estado", placeholder: "Escolha" }),
  // A propriedade `options` vence o atributo, `group` vira <optgroup>, e `value` (atributo ou propriedade) seleciona.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-select") as HTMLElement & {
      value: string;
      options: ArkSelectOption[];
    };
    const select = canvasElement.querySelector<HTMLSelectElement>('[data-ark="select"]')!;

    host.options = GROUPED;
    await waitFor(() => expect(select.querySelectorAll("optgroup")).toHaveLength(2));
    await expect(select.querySelector("optgroup")?.label).toBe("Sudeste");
    await expect(select.querySelectorAll("option")).toHaveLength(GROUPED.length + 1);
    await expect(select.querySelector<HTMLOptionElement>('option[value=""]')?.disabled).toBe(true);
    await expect(select.querySelector<HTMLOptionElement>('option[value=""]')?.hidden).toBe(true);

    host.setAttribute("value", "pr");
    await expect(select.value).toBe("pr");
    await expect(host.value).toBe("pr");

    host.value = "df";
    await expect(select.value).toBe("df");

    // Opções iguais não reconstroem o <select> (a seleção do usuário sobrevive a um rerender de atributos).
    host.setAttribute("size", "sm");
    await expect(select.value).toBe("df");
  }
};

const [SP, RJ, MG]: ArkSelectOption[] = [
  { value: "sp", label: "São Paulo" },
  { value: "rj", label: "Rio de Janeiro" },
  { value: "mg", label: "Minas Gerais" }
];

function createStateForm(args: Partial<StoryArgs> = {}): HTMLFormElement {
  const form = document.createElement("form");
  form.append(createSelect({ label: "Estado", placeholder: "Escolha", name: "uf", options: [SP, RJ], ...args }));
  return form;
}

/** O campo de createStateForm: o que a pessoa vê e o que o formulário envia. */
function stateField(canvasElement: HTMLElement) {
  const form = canvasElement.querySelector("form") as HTMLFormElement;
  const host = form.querySelector("ark-select") as HTMLElement & {
    value: string | null | undefined;
    options: ArkSelectOption[];
  };
  const select = host.querySelector("select") as HTMLSelectElement;
  return {
    form,
    host,
    select,
    field: () => [select.selectedOptions[0]?.textContent, new FormData(form).get("uf")]
  };
}

// A lista muda com o campo montado (uma opção a mais, rótulos traduzidos, outro placeholder): a escolha da pessoa fica
// na tela e no envio. Se a opção dela sai da lista, a escolha sai junto e não volta sozinha depois.
export const ChoiceSurvivesNewOptions = {
  render: () => createStateForm(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { host, select, field } = stateField(canvasElement);
    let changes = 0;
    host.addEventListener("change", () => changes++);
    await userEvent.selectOptions(select, "rj");
    await expect(changes).toBe(1);

    host.options = [SP, RJ, MG];
    await expect(field()).toEqual(["Rio de Janeiro", "rj"]);
    host.setAttribute("placeholder", "Choose");
    await expect(field()).toEqual(["Rio de Janeiro", "rj"]);
    host.options = [SP, { value: "rj", label: "Rio" }, MG];
    await expect(field()).toEqual(["Rio", "rj"]);

    host.options = [SP, MG];
    await expect(field()).toEqual(["Choose", null]);
    await expect(select).toHaveClass("ark:text-fg-placeholder");
    host.options = [SP, RJ, MG];
    await expect(field()).toEqual(["Choose", null]);
    // Nada disso foi a pessoa que mudou.
    await expect(changes).toBe(1);
  }
};

// Um valor do app sem opção na lista espera por ela: até lá o campo mostra o placeholder, ou fica em branco sem ele, e
// nada vai ao formulário no lugar dele. Outro valor, ou nenhum, encerra a espera.
export const AppValueWaitsForItsOption = {
  render: () => createStateForm({ value: "sp" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { form, host, field } = stateField(canvasElement);

    host.value = "mg";
    await expect(field()).toEqual(["Escolha", null]);
    host.options = [SP, RJ, MG];
    await expect(field()).toEqual(["Minas Gerais", "mg"]);
    host.options = [SP, RJ];
    await expect(field()).toEqual(["Escolha", null]);
    host.value = "rj";
    host.options = [SP, RJ, MG];
    await expect(field()).toEqual(["Rio de Janeiro", "rj"]);

    // O reset volta ao `value` do HTML, e a lista seguinte não desfaz o reset.
    form.reset();
    await expect(field()).toEqual(["São Paulo", "sp"]);
    host.options = [SP, RJ];
    await expect(field()).toEqual(["São Paulo", "sp"]);

    host.value = undefined;
    await expect(field()).toEqual(["Escolha", null]);
    host.options = [SP, RJ, MG];
    await expect(field()).toEqual(["Escolha", null]);

    host.setAttribute("value", "df");
    host.removeAttribute("placeholder");
    await expect(field()).toEqual([undefined, null]);
    host.options = [SP, { value: "df", label: "Distrito Federal" }];
    await expect(field()).toEqual(["Distrito Federal", "df"]);
  }
};

// Um e-mail no rótulo ou na mensagem quebra a linha: inteiro, ele alargava a página no celular com a letra grande.
export const LongWordsFit = {
  render: () => {
    const email = "maria.fernanda.de.souza.albuquerque@exemplo.com.br";
    const host = createSelect({ label: email, errorMessage: `Sem acesso: ${email}` });
    host.style.width = "12rem";
    return host;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const part of canvasElement.querySelectorAll('[data-ark="select-label"], [data-ark="select-error"]')) {
      await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth);
    }
  }
};

// O plugin de formulários do Tailwind desenha uma seta de fundo em todo <select>, na camada base do app: junto com a do
// componente, o campo mostrava duas.
export const OneArrowWithFormsPlugin = {
  render: () => createSelect({ label: "Idioma", value: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const sheet = document.createElement("style");
    sheet.textContent = '@layer base { select { background-image: url("data:image/svg+xml,%3csvg/%3e"); } }';
    const plain = document.createElement("select");
    canvasElement.append(sheet, plain);
    await expect(getComputedStyle(plain).backgroundImage).toContain("svg");
    plain.remove();
    const select = canvasElement.querySelector('[data-ark="select"]') as HTMLSelectElement;
    await expect(getComputedStyle(select).backgroundImage).toBe("none");
  }
};

export const OptionLang = {
  render: () => createSelect({ label: "Language" }),
  // `lang` de uma opção vai ao <option>, para o leitor de tela ler o nome do idioma na pronúncia dele (WCAG 3.1.2);
  // opção sem `lang` não ganha o atributo, e trocar só o `lang` refaz as opções.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-select") as HTMLElement & { options: ArkSelectOption[] };
    const select = canvasElement.querySelector<HTMLSelectElement>('[data-ark="select"]')!;
    const option = (value: string) => select.querySelector<HTMLOptionElement>(`option[value="${value}"]`)!;

    host.options = [
      { value: "en", label: "English" },
      { value: "pt-BR", label: "Português (Brasil)", lang: "pt-BR" },
      { value: "es", label: "Español", lang: "es", group: "Other" }
    ];
    await waitFor(() => expect(option("pt-BR")).toHaveAttribute("lang", "pt-BR"));
    await expect(option("es")).toHaveAttribute("lang", "es");
    await expect(option("es").parentElement?.tagName).toBe("OPTGROUP");
    await expect(option("en").hasAttribute("lang")).toBe(false);

    host.options = [
      { value: "en", label: "English", lang: "en" },
      { value: "pt-BR", label: "Português (Brasil)" },
      { value: "es", label: "Español", lang: "es", group: "Other" }
    ];
    await waitFor(() => expect(option("en")).toHaveAttribute("lang", "en"));
    await expect(option("pt-BR").hasAttribute("lang")).toBe(false);
  }
};

export const TestHooks = {
  args: { label: "Idioma", helper: "Ajuda", testid: "idioma" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-select")!;
    const select = host.querySelector('[data-ark="select"]')!;
    const label = host.querySelector('[data-ark="select-label"]')!;
    const chevron = host.querySelector('[data-ark="select-chevron"]')!;
    const helper = host.querySelector('[data-ark="select-helper"]')!;

    await expect(select).toHaveAttribute("data-testid", "idioma");
    await expect(label).toHaveAttribute("data-testid", "idioma-label");
    await expect(chevron).toHaveAttribute("data-testid", "idioma-chevron");
    await expect(helper).toHaveAttribute("data-testid", "idioma-helper");
    await expect(select).toHaveAttribute("aria-describedby", helper.id);

    // O chevron fica sobre a ponta direita do campo e não rouba o clique.
    const selectRect = select.getBoundingClientRect();
    const chevronRect = chevron.getBoundingClientRect();
    await expect(chevronRect.right).toBeLessThanOrEqual(selectRect.right);
    await expect(chevronRect.left).toBeGreaterThan(selectRect.left + selectRect.width / 2);
    await expect(getComputedStyle(chevron).pointerEvents).toBe("none");

    host.setAttribute("error-message", "Inválido");
    await expect(host.querySelector('[data-ark="select-error"]')).toHaveAttribute("data-testid", "idioma-error");
    await expect(select).toHaveAttribute("aria-invalid", "true");
  }
};

// Um reset do formulário volta à opção do `value` do HTML (ou ao placeholder), não à primeira opção.
export const FormReset = {
  render: () => {
    const form = document.createElement("form");
    const withValue = createSelect({ label: "Idioma", value: "pt", options: LANGUAGES });
    withValue.setAttribute("name", "idioma");
    const withPlaceholder = createSelect({ label: "Outro", placeholder: "Escolha", options: LANGUAGES });
    withPlaceholder.setAttribute("name", "outro");
    form.className = "flex gap-3";
    form.append(withValue, withPlaceholder);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const [first, second] = Array.from(canvasElement.querySelectorAll("ark-select")) as (HTMLElement & {
      value: string;
    })[];
    const pick = async (host: HTMLElement, value: string) => {
      await userEvent.selectOptions(host.querySelector("select") as HTMLSelectElement, value);
    };
    await pick(first, "en");
    await pick(second, "es");
    await expect(new FormData(form).get("idioma")).toBe("en");
    await expect(new FormData(form).get("outro")).toBe("es");

    form.reset();
    await waitFor(() => expect(first.value).toBe("pt"));
    await expect(second.value).toBe("");
    await expect(new FormData(form).get("idioma")).toBe("pt");
    // O placeholder é uma opção desabilitada: selecionada, o select não vai ao formulário, como antes de escolher.
    await expect(new FormData(form).get("outro")).toBeNull();
  }
};
