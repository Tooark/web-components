import type { ArkIntent, ArkRounded, ArkSize, ArkTextareaResize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkTextarea",
  parameters: {
    docs: {
      description: {
        component:
          "Área de texto padronizada: a mesma grid label / campo / mensagem do ark-input e os mesmos atributos de label, helper e erro. `rows` dá a altura inicial, `autosize` cresce com o conteúdo (field-sizing nativo, com fallback por JS), `monospace` usa fonte mono (edição em massa, código) e `resize` limita o redimensionamento. Atributos nativos como maxlength e spellcheck são espelhados no <textarea>. Emite `input` e `change` nativos."
      }
    }
  },
  argTypes: withDocs("ark-textarea", {
    label: { control: "text", description: "Rótulo acessível; vazio esconde o label" },
    placeholder: { control: "text" },
    value: { control: "text", description: "Valor inicial (também disponível como propriedade JS)" },
    name: { control: "text" },
    rows: { control: "number", description: "Linhas visíveis iniciais. Padrão: 3" },
    autosize: { control: "boolean", description: "Cresce com o conteúdo" },
    monospace: { control: "boolean", description: "Fonte monoespaçada" },
    resize: { control: "inline-radio", options: ["vertical", "none"] },
    helper: { control: "text" },
    errorMessage: { control: "text", description: "Mensagem de erro; substitui o helper e liga o estado de erro" },
    error: { control: "boolean" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    readonly: { control: "boolean" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    intent: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
      description: "Define a cor do anel de foco"
    },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    rounded: { control: "inline-radio", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
    testid: { control: "text" }
  }),
  args: {
    label: "Descrição",
    placeholder: "Escreva aqui",
    value: "",
    name: "",
    rows: 3,
    autosize: false,
    monospace: false,
    resize: "vertical",
    helper: "",
    errorMessage: "",
    error: false,
    disabled: false,
    required: false,
    readonly: false,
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
  rows: number;
  autosize: boolean;
  monospace: boolean;
  resize: ArkTextareaResize;
  helper: string;
  errorMessage: string;
  error: boolean;
  disabled: boolean;
  required: boolean;
  readonly: boolean;
  size: ArkSize;
  intent: ArkIntent;
  theme: ArkTheme;
  rounded: ArkRounded;
  testid: string;
};

function createTextarea(args: Partial<StoryArgs>): HTMLElement {
  const el = document.createElement("ark-textarea");
  // Largura própria: o layout centralizado da Storybook encolhe o host ao conteúdo (com autosize, a poucos pixels).
  el.style.width = "20rem";
  el.style.maxWidth = "100%";
  el.setAttribute("size", args.size || "md");
  el.setAttribute("intent", args.intent || "primary");
  el.setAttribute("theme", args.theme || "auto");
  el.setAttribute("rounded", args.rounded || "lg");
  el.setAttribute("resize", args.resize || "vertical");
  if (args.label) el.setAttribute("label", args.label);
  if (args.placeholder) el.setAttribute("placeholder", args.placeholder);
  if (args.value) el.setAttribute("value", args.value);
  if (args.name) el.setAttribute("name", args.name);
  if (args.rows) el.setAttribute("rows", String(args.rows));
  if (args.autosize) el.setAttribute("autosize", "");
  if (args.monospace) el.setAttribute("monospace", "");
  if (args.helper) el.setAttribute("helper", args.helper);
  if (args.errorMessage) el.setAttribute("error-message", args.errorMessage);
  if (args.error) el.setAttribute("error", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.required) el.setAttribute("required", "");
  if (args.readonly) el.setAttribute("readonly", "");
  if (args.testid) el.setAttribute("testid", args.testid);
  return el;
}

function createStack(): HTMLElement {
  const wrap = document.createElement("div");
  wrap.style.display = "grid";
  wrap.style.gap = "16px";
  wrap.style.maxWidth = "360px";
  return wrap;
}

export const Playground = {
  render: (args: StoryArgs) => createTextarea(args)
};

export const States = {
  render: () => {
    const wrap = createStack();
    wrap.appendChild(createTextarea({ label: "Com helper", placeholder: "Escreva", helper: "Até 500 caracteres" }));
    wrap.appendChild(createTextarea({ label: "Com erro", value: "texto", errorMessage: "Descrição obrigatória" }));
    wrap.appendChild(createTextarea({ label: "Desabilitada", value: "Não editável", disabled: true }));
    wrap.appendChild(createTextarea({ label: "Somente leitura", value: "Gerado pelo sistema", readonly: true }));
    return wrap;
  }
};

export const Sizes = {
  render: () => {
    const wrap = createStack();
    wrap.style.gap = "12px";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      wrap.appendChild(createTextarea({ size, placeholder: size, rows: 2 }));
    }
    return wrap;
  }
};

export const Monospace = {
  args: {
    label: "Cabeçalhos",
    monospace: true,
    rows: 4,
    value: "Content-Type: application/json\nAuthorization: Bearer {{token}}",
    helper: "Uma chave:valor por linha"
  },
  render: Playground.render
};

export const NoResize = {
  args: { label: "Observacoes", resize: "none", rows: 2 },
  render: Playground.render
};

export const DarkTheme = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.style.borderRadius = "12px";
    wrap.style.background = "#0f172a";
    wrap.appendChild(createTextarea({ label: "Descrição", theme: "dark", value: "Tema escuro forcado" }));
    return wrap;
  }
};

export const Autosize = {
  args: { label: "Corpo", autosize: true, rows: 1, placeholder: "Cresce enquanto você digita" },
  render: Playground.render,
  // A altura acompanha o conteúdo: field-sizing nativo onde existe, senão a medição por JS.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const textarea = canvasElement.querySelector<HTMLTextAreaElement>('[data-ark="textarea"]')!;
    const before = textarea.getBoundingClientRect().height;

    await userEvent.type(textarea, "linha 1{enter}linha 2{enter}linha 3{enter}linha 4");

    await waitFor(() => expect(textarea.getBoundingClientRect().height).toBeGreaterThan(before + 30));
    await expect(textarea.scrollHeight).toBeLessThanOrEqual(textarea.clientHeight + 1);
  }
};

// Com autosize, `field-sizing: content` ignora o `rows` do <textarea>: o campo de quatro linhas nascia com uma.
// Um `rows` explícito vira a altura mínima; sem o atributo o autosize continua começando em uma linha.
export const AutosizeMinRows = {
  render: () => {
    const wrap = createStack();
    const cases: [string, Partial<StoryArgs>][] = [
      ["auto", { label: "Autosize sem rows", autosize: true }],
      ["auto-rows", { label: "Autosize com rows=4", autosize: true, rows: 4 }],
      ["fixed-rows", { label: "rows=4, sem autosize", rows: 4 }]
    ];
    for (const [id, args] of cases) {
      const el = createTextarea(args);
      el.dataset.case = id;
      wrap.appendChild(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const field = (id: string) =>
      canvasElement.querySelector<HTMLTextAreaElement>(`[data-case="${id}"] [data-ark="textarea"]`)!;
    const height = (id: string) => Math.round(field(id).getBoundingClientRect().height);

    // Sem `rows`: uma linha, a altura do token (36 px no md), como sempre foi.
    await expect(height("auto")).toBe(36);
    await expect(field("auto").style.minHeight).toBe("");
    // Com `rows`: a mesma altura do campo de quatro linhas sem autosize.
    await expect(height("auto-rows")).toBe(height("fixed-rows"));

    // E continua crescendo com o conteúdo.
    const before = height("auto-rows");
    await userEvent.type(field("auto-rows"), "1{enter}2{enter}3{enter}4{enter}5{enter}6");
    await waitFor(() => expect(height("auto-rows")).toBeGreaterThan(before + 30));

    // Tirar o `rows` devolve o início em uma linha.
    const host = canvasElement.querySelector('[data-case="auto-rows"]') as HTMLElement;
    host.removeAttribute("rows");
    await expect(field("auto-rows").style.minHeight).toBe("");
  }
};

// `max-rows` é o teto do autosize: o campo cresce até ali e passa a rolar, também no caminho por JS (sem field-sizing,
// o caso do Firefox), que fixa `height` a cada input. Sem o atributo, cresce sem teto como antes.
export const AutosizeMaxRows = {
  render: () => {
    const wrap = createStack();
    const cases: [string, Partial<StoryArgs>, number?][] = [
      ["capped", { label: "rows=3, max-rows=6", autosize: true, rows: 3 }, 6],
      ["free", { label: "Autosize sem max-rows", autosize: true, rows: 3 }],
      ["six", { label: "rows=6, sem autosize", rows: 6 }]
    ];
    for (const [id, args, maxRows] of cases) {
      const el = createTextarea(args);
      el.dataset.case = id;
      if (maxRows) el.setAttribute("max-rows", String(maxRows));
      wrap.appendChild(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const field = (root: ParentNode, id: string) =>
      root.querySelector<HTMLTextAreaElement>(`[data-case="${id}"] [data-ark="textarea"]`)!;
    const height = (el: HTMLElement) => Math.round(el.getBoundingClientRect().height);
    const lines = "1{enter}2{enter}3{enter}4{enter}5{enter}6{enter}7{enter}8{enter}9{enter}10";
    const six = height(field(canvasElement, "six"));

    const capped = field(canvasElement, "capped");
    const empty = height(capped);
    await userEvent.type(capped, lines);
    await waitFor(() => expect(height(capped)).toBe(six));
    await expect(height(capped)).toBeGreaterThan(empty);
    await expect(capped.scrollHeight).toBeGreaterThan(capped.clientHeight);

    const free = field(canvasElement, "free");
    await userEvent.type(free, lines);
    await waitFor(() => expect(height(free)).toBeGreaterThan(six + 40));
    await expect(free.style.maxHeight).toBe("");

    // Tirar o atributo devolve o crescimento sem teto.
    (canvasElement.querySelector('[data-case="capped"]') as HTMLElement).removeAttribute("max-rows");
    await expect(capped.style.maxHeight).toBe("");
    await waitFor(() => expect(height(capped)).toBeGreaterThan(six + 40));

    // Caminho por JS: sem field-sizing, a altura medida a cada input também para no teto.
    const supports = CSS.supports;
    const original = supports.bind(CSS);
    CSS.supports = ((property: string, value?: string) => {
      if (property === "field-sizing") return false;
      return value === undefined ? original(property) : original(property, value);
    }) as typeof CSS.supports;
    try {
      const host = createTextarea({ label: "Fallback por JS", autosize: true, rows: 3 });
      host.setAttribute("max-rows", "6");
      host.dataset.case = "js";
      canvasElement.firstElementChild!.appendChild(host);
      const js = field(canvasElement, "js");
      await expect(js.className).not.toContain("field-sizing");
      await userEvent.type(js, lines);
      await waitFor(() => expect(js.style.height).not.toBe(""));
      await expect(height(js)).toBe(six);
      await expect(js.scrollHeight).toBeGreaterThan(js.clientHeight);
    } finally {
      CSS.supports = supports;
    }
  }
};

// Um e-mail no rótulo, na ajuda ou na mensagem quebra a linha: inteiro, ele alargava a página no celular com a letra grande.
export const LongWordsFit = {
  render: () => {
    const email = "maria.fernanda.de.souza.albuquerque@exemplo.com.br";
    const wrap = createStack();
    wrap.append(
      createTextarea({ label: email, helper: `Avisaremos em ${email}` }),
      createTextarea({ label: "Convite", errorMessage: `Sem acesso: ${email}` })
    );
    for (const host of Array.from(wrap.children) as HTMLElement[]) host.style.width = "12rem";
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const parts = canvasElement.querySelectorAll(
      '[data-ark="textarea-label"], [data-ark="textarea-helper"], [data-ark="textarea-error"]'
    );
    await expect(parts).toHaveLength(4);
    for (const part of parts) await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth);
  }
};

export const TypingUpdatesValue = {
  render: () => {
    const el = createTextarea({ label: "Nota", testid: "campo-nota" });
    el.setAttribute("maxlength", "20");
    el.setAttribute("spellcheck", "false");
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const textarea = canvasElement.querySelector<HTMLTextAreaElement>('[data-ark="textarea"]')!;

    await expect(textarea).toHaveAttribute("data-testid", "campo-nota");
    await expect(textarea).toHaveAttribute("maxlength", "20");
    await expect(textarea).toHaveAttribute("spellcheck", "false");
    await expect(textarea.rows).toBe(3);

    await userEvent.type(textarea, "Tooark");

    const host = canvasElement.querySelector("ark-textarea") as HTMLElement & { value: string };
    await expect(host.value).toBe("Tooark");

    host.value = "Editado";
    await expect(textarea.value).toBe("Editado");
  }
};

export const TestHooks = {
  args: { label: "Descrição", helper: "Ajuda", testid: "descricao" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-textarea")!;
    const textarea = host.querySelector('[data-ark="textarea"]')!;
    const label = host.querySelector('[data-ark="textarea-label"]')!;
    const helper = host.querySelector('[data-ark="textarea-helper"]')!;

    await expect(textarea).toHaveAttribute("data-testid", "descricao");
    await expect(label).toHaveAttribute("data-testid", "descricao-label");
    await expect(helper).toHaveAttribute("data-testid", "descricao-helper");
    await expect(textarea).toHaveAttribute("aria-describedby", helper.id);

    host.setAttribute("error-message", "Inválido");
    await expect(host.querySelector('[data-ark="textarea-error"]')).toHaveAttribute("data-testid", "descricao-error");
    await expect(textarea).toHaveAttribute("aria-invalid", "true");
  }
};

// Um reset do formulário devolve o `value` do HTML (o atributo é o padrão, como no <textarea> nativo) e o autosize por
// JS mede a altura de novo.
export const FormReset = {
  render: () => {
    const form = document.createElement("form");
    const field = document.createElement("ark-textarea");
    field.style.width = "20rem";
    field.setAttribute("label", "Notas");
    field.setAttribute("name", "notas");
    field.setAttribute("value", "Uma linha");
    field.setAttribute("autosize", "");
    field.setAttribute("rows", "2");
    form.append(field);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const host = canvasElement.querySelector("ark-textarea") as HTMLElement & { value: string };
    const textarea = host.querySelector("textarea") as HTMLTextAreaElement;
    const before = textarea.getBoundingClientRect().height;
    host.value = "1\n2\n3\n4\n5\n6";
    await waitFor(() => expect(textarea.getBoundingClientRect().height).toBeGreaterThan(before));
    await expect(new FormData(form).get("notas")).toBe("1\n2\n3\n4\n5\n6");

    form.reset();
    await waitFor(() => expect(textarea).toHaveValue("Uma linha"));
    await expect(host.value).toBe("Uma linha");
    await waitFor(() => expect(textarea.getBoundingClientRect().height).toBeLessThanOrEqual(before + 1));
  }
};
