import type { ArkOtpInput } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkOtpInput",
  argTypes: withDocs("ark-otp-input", {
    length: { control: "number" },
    type: { control: "inline-radio", options: ["numeric", "alphanumeric"] },
    value: { control: "text" },
    label: { control: "text" },
    disabled: { control: "boolean" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] }
  }),
  args: {
    length: 6,
    type: "numeric",
    value: "",
    label: "Código de verificação",
    disabled: false,
    size: "md",
    intent: "primary"
  },
  parameters: {
    docs: {
      description: {
        component:
          'Código de uso único: um só `<input autocomplete="one-time-code">` por cima de `length` caixas visuais (padrão 6). Colar distribui o código, o teclado do celular sugere o código do SMS e o leitor de tela lê um campo só, nomeado por `label`. `type` (`numeric` ou `alphanumeric`) filtra o que entra; `name` vai ao formulário. Emite `ark-complete` com `{ value }` quando o código fica completo.'
      }
    }
  }
};

export default meta;

const createOtp = (attrs: Record<string, string> = {}): ArkOtpInput => {
  const otp = document.createElement("ark-otp-input") as ArkOtpInput;
  otp.setAttribute("label", "Código de verificação");
  for (const [name, value] of Object.entries(attrs)) otp.setAttribute(name, value);
  return otp;
};

const boxes = (otp: HTMLElement): string[] =>
  Array.from(otp.querySelectorAll('[data-ark="otp-input-boxes"] > span')).map((box) => box.textContent ?? "");

type StoryArgs = {
  length: number;
  type: string;
  value: string;
  label: string;
  disabled: boolean;
  size: string;
  intent: string;
};

export const Playground = {
  render: (args: StoryArgs) => {
    const attrs: Record<string, string> = {
      length: String(args.length),
      type: args.type,
      label: args.label,
      size: args.size,
      intent: args.intent
    };
    if (args.value) attrs.value = args.value;
    if (args.disabled) attrs.disabled = "";
    return createOtp(attrs);
  }
};

// Digitar filtra o que não é dígito, preenche as caixas e, completo, emite ark-complete uma vez.
export const TypeFiltersAndCompletes = {
  render: () => createOtp({ length: "4" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const otp = canvasElement.querySelector<ArkOtpInput>("ark-otp-input")!;
    const input = within(canvasElement).getByLabelText("Código de verificação");
    await expect(input).toHaveAttribute("autocomplete", "one-time-code");
    await expect(input).toHaveAttribute("inputmode", "numeric");
    const completed: string[] = [];
    otp.addEventListener("ark-complete", (event) => completed.push((event as CustomEvent).detail.value));

    await userEvent.click(input);
    await userEvent.keyboard("1a2");
    await expect(otp.value).toBe("12");
    await expect(boxes(otp)).toEqual(["1", "2", "", ""]);
    await userEvent.keyboard("34");
    await expect(otp.value).toBe("1234");
    await expect(completed).toEqual(["1234"]);
    await userEvent.keyboard("{Backspace}");
    await expect(boxes(otp)).toEqual(["1", "2", "3", ""]);
  }
};

// Colar o código inteiro (com espaço e traço) distribui pelas caixas e completa.
export const PasteDistributes = {
  render: () => createOtp(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const otp = canvasElement.querySelector<ArkOtpInput>("ark-otp-input")!;
    const input = within(canvasElement).getByLabelText("Código de verificação");
    const completed: string[] = [];
    otp.addEventListener("ark-complete", (event) => completed.push((event as CustomEvent).detail.value));
    await userEvent.click(input);
    await userEvent.paste("123-456");
    await expect(otp.value).toBe("123456");
    await expect(boxes(otp)).toEqual(["1", "2", "3", "4", "5", "6"]);
    await expect(completed).toEqual(["123456"]);
  }
};

// alphanumeric aceita letras; a caixa ativa (a próxima) fica marcada com o foco no campo.
export const AlphanumericAndActiveBox = {
  render: () => createOtp({ type: "alphanumeric", length: "5", value: "AB" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const otp = canvasElement.querySelector<ArkOtpInput>("ark-otp-input")!;
    const input = within(canvasElement).getByLabelText("Código de verificação");
    await expect(input).toHaveAttribute("inputmode", "text");
    await userEvent.click(input);
    await userEvent.keyboard("c-9");
    await expect(otp.value).toBe("ABc9");
    const active = otp.querySelectorAll('[data-ark="otp-input-boxes"] > span')[4];
    await waitFor(() => expect(active.className).toContain("ark:ring-2"));
  }
};

// name vai ao formulário pelo próprio campo; um reset do formulário esvazia as caixas.
export const FormParticipation = {
  render: () => {
    const form = document.createElement("form");
    form.appendChild(createOtp({ name: "codigo", value: "4321", length: "4" }));
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form")!;
    const otp = form.querySelector<ArkOtpInput>("ark-otp-input")!;
    await waitFor(() => expect(new FormData(form).get("codigo")).toBe("4321"));
    within(form).getByLabelText("Código de verificação").focus();
    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}{Backspace}9");
    await expect(new FormData(form).get("codigo")).toBe("9");
    form.reset();
    await waitFor(() => expect(boxes(otp).join("")).toBe(otp.value));
  }
};

export const TestHooks = {
  render: () => createOtp({ testid: "verificacao" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const otp = canvasElement.querySelector("ark-otp-input")!;
    await expect(otp).toHaveAttribute("data-ark", "otp-input");
    await expect(otp).toHaveAttribute("data-testid", "verificacao");
    for (const part of ["label", "input", "boxes"]) {
      await expect(otp.querySelector(`[data-ark="otp-input-${part}"]`)).not.toBeNull();
    }
  }
};
