import type { ArkIntent, ArkRounded, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkInput",
  parameters: {
    docs: {
      description: {
        component:
          'Campo de texto padronizado da família Ark. Serve como componente público e como base visual de orquestradores (ark-datepicker), que colocam seus botões na área de sufixo (`slot="suffix"`) e acessam o campo nativo via `inputElement`/`focus()`. O `label` vira um `<label for>` real e a mensagem de erro tem precedência sobre o helper, refletida em `aria-invalid`/`aria-describedby`.'
      }
    }
  },
  argTypes: withDocs("ark-input", {
    type: {
      control: "select",
      options: ["text", "password", "email", "number", "tel", "url", "search"],
      description: "Tipo do input nativo; valores fora da lista caem para text"
    },
    label: { control: "text", description: "Rótulo acessível; vazio esconde o label" },
    placeholder: { control: "text" },
    value: { control: "text", description: "Valor inicial do campo (também disponível como propriedade JS)" },
    name: { control: "text", description: "Nome do campo para envio em formulário" },
    helper: { control: "text", description: "Texto de ajuda abaixo do campo" },
    errorMessage: { control: "text", description: "Mensagem de erro; substitui o helper e liga o estado de erro" },
    error: { control: "boolean", description: "Estado de erro sem mensagem (borda + aria-invalid)" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    readonly: { control: "boolean", description: "Campo somente leitura" },
    reveal: { control: "boolean", description: "Com type=password, botão de mostrar/ocultar na ponta direita" },
    lang: { control: "select", options: ["en", "pt", "es"], description: "Idioma dos rótulos internos (reveal)" },
    prefix: { control: "text", description: 'Conteúdo do slot="prefix" (ex.: R$); vazio não renderiza prefixo' },
    suffix: { control: "text", description: 'Conteúdo do slot="suffix" (ex.: um ícone); vazio não renderiza sufixo' },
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
      description: "Propaga data-testid para o input e suas partes (`<testid>`-label, -suffix, -helper/-error)"
    }
  }),
  args: {
    type: "text",
    label: "Nome",
    placeholder: "Digite seu nome",
    value: "",
    name: "",
    helper: "",
    errorMessage: "",
    error: false,
    disabled: false,
    required: false,
    readonly: false,
    reveal: false,
    lang: "pt",
    prefix: "",
    suffix: "",
    size: "md",
    intent: "primary",
    theme: "auto",
    rounded: "lg",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  type: string;
  label: string;
  placeholder: string;
  value: string;
  name: string;
  helper: string;
  errorMessage: string;
  error: boolean;
  disabled: boolean;
  required: boolean;
  readonly: boolean;
  reveal: boolean;
  lang: string;
  prefix: string;
  suffix: string;
  size: ArkSize;
  intent: ArkIntent;
  theme: ArkTheme;
  rounded: ArkRounded;
  testid: string;
};

function createInput(args: Partial<StoryArgs>): HTMLElement {
  const el = document.createElement("ark-input");
  el.setAttribute("type", args.type || "text");
  el.setAttribute("size", args.size || "md");
  el.setAttribute("intent", args.intent || "primary");
  el.setAttribute("theme", args.theme || "auto");
  el.setAttribute("rounded", args.rounded || "lg");
  if (args.label) el.setAttribute("label", args.label);
  if (args.placeholder) el.setAttribute("placeholder", args.placeholder);
  if (args.value) el.setAttribute("value", args.value);
  if (args.name) el.setAttribute("name", args.name);
  if (args.helper) el.setAttribute("helper", args.helper);
  if (args.errorMessage) el.setAttribute("error-message", args.errorMessage);
  if (args.error) el.setAttribute("error", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.required) el.setAttribute("required", "");
  if (args.readonly) el.setAttribute("readonly", "");
  if (args.reveal) el.setAttribute("reveal", "");
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.testid) el.setAttribute("testid", args.testid);

  if (args.prefix) {
    const prefix = document.createElement("span");
    prefix.setAttribute("slot", "prefix");
    prefix.textContent = args.prefix;
    el.appendChild(prefix);
  }

  if (args.suffix) {
    // O sufixo precisa existir antes do primeiro render (light DOM).
    const suffix = document.createElement("span");
    suffix.setAttribute("slot", "suffix");
    suffix.textContent = args.suffix;
    el.appendChild(suffix);
  }

  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createInput(args)
};

export const States = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";
    wrap.style.maxWidth = "280px";

    const normal = document.createElement("ark-input");
    normal.setAttribute("label", "Com helper");
    normal.setAttribute("placeholder", "Digite algo");
    normal.setAttribute("helper", "Texto de ajuda opcional");
    wrap.appendChild(normal);

    const error = document.createElement("ark-input");
    error.setAttribute("label", "Com erro");
    error.setAttribute("value", "valor inválido");
    error.setAttribute("error-message", "Este campo está inválido");
    wrap.appendChild(error);

    const disabled = document.createElement("ark-input");
    disabled.setAttribute("label", "Desabilitado");
    disabled.setAttribute("value", "Não editável");
    disabled.setAttribute("disabled", "");
    wrap.appendChild(disabled);

    return wrap;
  }
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "12px";
    wrap.style.maxWidth = "280px";

    ["xs", "sm", "md", "lg", "xl"].forEach((size) => {
      const el = document.createElement("ark-input");
      el.setAttribute("size", size);
      el.setAttribute("placeholder", size);
      wrap.appendChild(el);
    });

    return wrap;
  }
};

export const WithSuffix = {
  args: { label: "Buscar", placeholder: "Pesquisar...", suffix: "🔍" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const suffix = host.querySelector<HTMLElement>('[slot="suffix"]')!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    // O sufixo do usuário continua filho direto do host e é posicionado por
    // CSS sobre a ponta direita do campo.
    await expect(suffix.parentElement).toBe(host);
    await expect(suffix).toHaveAttribute("data-ark", "input-suffix");

    const inputRect = input.getBoundingClientRect();
    const suffixRect = suffix.getBoundingClientRect();
    await expect(suffixRect.right).toBeLessThanOrEqual(inputRect.right);
    await expect(suffixRect.left).toBeGreaterThan(inputRect.left + inputRect.width / 2);
    await expect(suffixRect.top).toBeGreaterThanOrEqual(inputRect.top - 1);
    await expect(suffixRect.bottom).toBeLessThanOrEqual(inputRect.bottom + 1);

    // Sufixo removido depois da montagem: o padding extra do campo some.
    const paddedRight = getComputedStyle(input).paddingRight;
    suffix.remove();
    await waitFor(() => expect(getComputedStyle(input).paddingRight).not.toBe(paddedRight));

    // De volta, para a tela terminar como o exemplo: o padding extra reaparece com ele.
    host.appendChild(suffix);
    await waitFor(() => expect(getComputedStyle(input).paddingRight).toBe(paddedRight));
  }
};

export const ReadOnly = {
  args: { label: "Protocolo", value: "2026-000123", readonly: true, helper: "Gerado automaticamente" },
  render: Playground.render
};

export const TypingUpdatesValue = {
  args: { label: "Nome", placeholder: "", testid: "campo-nome" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    await expect(input).toHaveAttribute("data-testid", "campo-nome");
    await userEvent.type(input, "Tooark");

    const host = canvasElement.querySelector("ark-input") as HTMLElement & { value: string };
    await expect(host.value).toBe("Tooark");
  }
};

// O app guarda o texto no estado e o devolve a cada tecla, pela propriedade (React 19, Vue) ou pelo atributo (React 18,
// Angular). Num campo de número o valor lido não é sempre o texto na tela ("1." é lido como 1 ou como vazio): reescrever
// um valor igual ao do campo apagava o separador, e 1.5 virava 5 ou 15.
export const ControlledByTheApp = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex w-72 flex-col gap-3";
    for (const [via, type] of [
      ["prop", "number"],
      ["attr", "number"],
      ["prop", "text"],
      ["attr", "text"]
    ]) {
      const el = document.createElement("ark-input") as HTMLElement & { value: string };
      el.setAttribute("label", `${type} por ${via}`);
      el.setAttribute("type", type);
      if (type === "number") el.setAttribute("step", "any");
      el.addEventListener("input", () => {
        const text = el.value;
        if (via === "prop") el.value = text;
        else el.setAttribute("value", text);
      });
      wrap.append(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hosts = Array.from(canvasElement.querySelectorAll("ark-input")) as Array<HTMLElement & { value: string }>;
    for (const host of hosts) {
      const input = host.querySelector("input") as HTMLInputElement;
      await userEvent.type(input, "1.5");
      await expect(host.value).toBe("1.5");
      await userEvent.clear(input);
      await userEvent.type(input, "1.25{Backspace}{Backspace}7");
      await expect(host.value).toBe("1.7");
      await expect(input).toHaveFocus();
      // Um valor diferente do app continua valendo, inclusive vazio.
      host.value = "42";
      await expect(input.value).toBe("42");
      host.value = "";
      await expect(input.value).toBe("");
    }
  }
};

export const WithPrefix = {
  args: { label: "Preco", placeholder: "0,00", prefix: "R$" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const prefix = host.querySelector<HTMLElement>('[slot="prefix"]')!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    // O prefixo do usuário continua filho direto do host, posicionado por CSS sobre a ponta esquerda.
    await expect(prefix.parentElement).toBe(host);
    await expect(prefix).toHaveAttribute("data-ark", "input-prefix");

    const inputRect = input.getBoundingClientRect();
    const prefixRect = prefix.getBoundingClientRect();
    await expect(prefixRect.left).toBeGreaterThanOrEqual(inputRect.left);
    await expect(prefixRect.right).toBeLessThan(inputRect.left + inputRect.width / 2);

    // Prefixo removido depois da montagem: o padding extra some.
    const paddedLeft = getComputedStyle(input).paddingLeft;
    prefix.remove();
    await waitFor(() => expect(getComputedStyle(input).paddingLeft).not.toBe(paddedLeft));

    // De volta, para a tela terminar como o exemplo: o padding extra reaparece com ele.
    host.appendChild(prefix);
    await waitFor(() => expect(getComputedStyle(input).paddingLeft).toBe(paddedLeft));
  }
};

export const RevealPassword = {
  args: { type: "password", label: "Senha", value: "segredo", reveal: true, lang: "pt" },
  render: Playground.render,
  // O botão alterna o type do input, reflete aria-pressed e fala o idioma do host.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const button = host.querySelector<HTMLButtonElement>('[data-ark="input-reveal"]')!;

    await expect(input.type).toBe("password");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(button).toHaveAttribute("aria-label", "Mostrar senha");

    await userEvent.click(button);
    await expect(input.type).toBe("text");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(button).toHaveAttribute("aria-label", "Ocultar senha");
    await expect(input.value).toBe("segredo");

    host.setAttribute("lang", "en");
    await expect(button).toHaveAttribute("aria-label", "Hide password");

    await userEvent.click(button);
    await expect(input.type).toBe("password");

    // Sem `reveal` o botão some e o campo volta a ser uma senha comum.
    host.removeAttribute("reveal");
    await expect(host.querySelector('[data-ark="input-reveal"]')).toBeNull();
    await expect(input.type).toBe("password");
  }
};

export const RevealWithSuffix = {
  args: { type: "password", label: "Senha", reveal: true, suffix: "🔒" },
  render: Playground.render,
  // Sufixo do usuário e botão de revelar convivem: o sufixo abre espaço e não sobrepõe o botão.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const suffix = host.querySelector<HTMLElement>('[slot="suffix"]')!;
    const button = host.querySelector<HTMLButtonElement>('[data-ark="input-reveal"]')!;

    const suffixRect = suffix.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    await expect(suffixRect.right).toBeLessThanOrEqual(buttonRect.left + 0.5);
  }
};

export const PassThroughAttributes = {
  render: () => {
    const el = createInput({ label: "CEP" });
    el.setAttribute("inputmode", "numeric");
    el.setAttribute("maxlength", "9");
    el.setAttribute("pattern", "[0-9-]*");
    el.setAttribute("autocomplete", "postal-code");
    el.setAttribute("aria-label", "CEP");
    return el;
  },
  // Atributos nativos do host chegam ao <input> sem interpretação e somem quando removidos.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    await expect(input).toHaveAttribute("inputmode", "numeric");
    await expect(input).toHaveAttribute("maxlength", "9");
    await expect(input).toHaveAttribute("pattern", "[0-9-]*");
    await expect(input).toHaveAttribute("autocomplete", "postal-code");
    await expect(input).toHaveAttribute("aria-label", "CEP");

    host.removeAttribute("maxlength");
    await expect(input).not.toHaveAttribute("maxlength");
  }
};

// `list` chega ao <input>, que passa a oferecer as sugestões de um <datalist> da página (o campo é light DOM, então
// o id é resolvido no mesmo documento).
export const Datalist = {
  render: () => {
    const wrap = document.createElement("div");
    const el = createInput({ label: "Fruta", placeholder: "Digite ou escolha" });
    el.setAttribute("list", "ark-input-frutas");
    const datalist = document.createElement("datalist");
    datalist.id = "ark-input-frutas";
    for (const name of ["Abacaxi", "Banana", "Caju"]) {
      const option = document.createElement("option");
      option.value = name;
      datalist.appendChild(option);
    }
    wrap.append(el, datalist);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const datalist = canvasElement.querySelector("datalist")!;

    await expect(input).toHaveAttribute("list", "ark-input-frutas");
    await expect(input.list === datalist).toBe(true);

    host.removeAttribute("list");
    await expect(input).not.toHaveAttribute("list");
    await expect(input.list).toBe(null);
  }
};

// Light DOM com atributos como API: `placeholder` e `aria-label` ficam no host (é onde o app escreve) e são
// espelhados no <input>, então consultas pelo atributo acham os dois. O que acha só o campo: papel + nome (com
// `label` ou `aria-label`; o Testing Library não usa o placeholder como nome), o `<label for>` do `label`, o testid e
// qualquer consulta dentro do host. A story fixa esse contrato, que o README documenta.
export const TestingQueries = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    const search = document.createElement("ark-input");
    search.setAttribute("placeholder", "Buscar pedidos");
    search.setAttribute("aria-label", "Busca");
    search.setAttribute("testid", "busca");
    const email = document.createElement("ark-input");
    email.setAttribute("label", "E-mail");
    email.setAttribute("placeholder", "voce@empresa.com");
    wrap.append(search, email);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [search, email] = Array.from(canvasElement.querySelectorAll("ark-input"));
    const searchInput = search.querySelector("input") as HTMLInputElement;
    const emailInput = email.querySelector("input") as HTMLInputElement;

    // Pelo atributo: host e <input>.
    await expect(canvas.getAllByPlaceholderText("Buscar pedidos")).toEqual([search, searchInput]);
    await expect(canvas.getAllByLabelText("Busca")).toEqual([search, searchInput]);

    // Só o campo.
    await expect(canvas.getByRole("textbox", { name: "Busca" })).toBe(searchInput);
    await expect(canvas.getByRole("textbox", { name: "E-mail" })).toBe(emailInput);
    await expect(canvas.getByLabelText("E-mail")).toBe(emailInput);
    await expect(canvas.getByTestId("busca")).toBe(searchInput);
    await expect(within(search).getByPlaceholderText("Buscar pedidos")).toBe(searchInput);

    await userEvent.type(canvas.getByRole("textbox", { name: "Busca" }), "123");
    await expect(searchInput).toHaveValue("123");
  }
};

// Um reset do formulário devolve o `value` do HTML: o atributo é o valor padrão do campo, como no <input> nativo (antes o
// campo ficava vazio com o atributo ainda lá). Um reset cancelado não muda nada.
export const FormReset = {
  render: () => {
    const form = document.createElement("form");
    const field = document.createElement("ark-input");
    field.setAttribute("label", "Cidade");
    field.setAttribute("name", "cidade");
    field.setAttribute("value", "Recife");
    const reset = document.createElement("button");
    reset.type = "reset";
    reset.className = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700";
    reset.textContent = "Limpar";
    form.className = "grid justify-items-start gap-3";
    form.append(field, reset);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const host = canvasElement.querySelector("ark-input") as HTMLElement & { value: string };
    const input = host.querySelector("input") as HTMLInputElement;
    await userEvent.clear(input);
    await userEvent.type(input, "Olinda");
    await expect(new FormData(form).get("cidade")).toBe("Olinda");

    form.reset();
    await waitFor(() => expect(input).toHaveValue("Recife"));
    await expect(host.value).toBe("Recife");
    await expect(new FormData(form).get("cidade")).toBe("Recife");

    host.setAttribute("value", "Caruaru");
    await userEvent.clear(input);
    await userEvent.type(input, "Garanhuns");
    form.reset();
    await waitFor(() => expect(input).toHaveValue("Caruaru"));

    await userEvent.clear(input);
    await userEvent.type(input, "Petrolina");
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 30));
    await expect(input).toHaveValue("Petrolina");
  }
};
