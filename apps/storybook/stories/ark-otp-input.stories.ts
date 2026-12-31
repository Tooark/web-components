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

// rows: as caixas em linhas iguais, para um código longo caber numa tela estreita. O campo continua um só, por cima
// de todas as linhas: digitar e colar preenchem na ordem, e a caixa ativa segue o cursor para a segunda linha.
export const Rows = {
  parameters: {
    docs: {
      description: {
        story:
          '`rows` distribui as caixas em linhas iguais: `length="8" rows="2"` são duas linhas de quatro, que cabem onde uma linha de oito sairia da tela. O padrão é uma linha.'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-6";
    wrap.style.width = "288px";
    wrap.append(
      createOtp({ length: "8", rows: "2", label: "Código de recuperação" }),
      createOtp({ length: "12", rows: "3", type: "alphanumeric", label: "Chave", size: "sm" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [otp, key] = Array.from(canvasElement.querySelectorAll<ArkOtpInput>("ark-otp-input"));
    const spans = (host: HTMLElement) =>
      Array.from(host.querySelectorAll<HTMLElement>('[data-ark="otp-input-boxes"] > span'));
    const lines = (host: HTMLElement) =>
      new Set(spans(host).map((box) => Math.round(box.getBoundingClientRect().top))).size;

    // Duas linhas de quatro, dentro dos 288 px em que oito numa linha não cabiam; três de quatro na chave.
    await expect(spans(otp)).toHaveLength(8);
    await expect(lines(otp)).toBe(2);
    await expect(otp.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    await expect(lines(key)).toBe(3);
    await expect((otp as unknown as { rows: number }).rows).toBe(2);

    // Um campo só por cima de todas as linhas: digitar preenche na ordem e a caixa ativa passa à segunda linha.
    const input = otp.querySelector("input") as HTMLInputElement;
    const field = input.parentElement as HTMLElement;
    await expect(Math.round(input.getBoundingClientRect().height)).toBe(
      Math.round(field.getBoundingClientRect().height)
    );
    await userEvent.click(input);
    await userEvent.keyboard("12345");
    await expect(boxes(otp)).toEqual(["1", "2", "3", "4", "5", "", "", ""]);
    const active = spans(otp)[5];
    await expect(active).toHaveClass("ark:ring-2");
    await expect(active.getBoundingClientRect().top).toBeGreaterThan(spans(otp)[0].getBoundingClientRect().bottom);

    // Sem rows (ou com 1) volta à linha única, que é o padrão.
    otp.removeAttribute("rows");
    await waitFor(() => expect(lines(otp)).toBe(1));
    otp.setAttribute("rows", "2");
    await waitFor(() => expect(lines(otp)).toBe(2));
  }
};

// rows="auto": o número de linhas sai da largura. Numa tela de 320 px seis caixas grandes não cabem, e a última ficava
// fora dela.
export const RowsAuto = {
  parameters: {
    docs: {
      description: {
        story:
          '`rows="auto"` deixa as caixas numa linha e só quebra em mais onde elas não cabem: o mesmo código sai em uma linha no desktop e em duas num celular estreito.'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-6";
    for (const width of ["296px", "560px"]) {
      const column = document.createElement("div");
      column.className = "grid gap-6";
      column.style.width = width;
      column.append(
        createOtp({ rows: "auto", size: "lg", label: "Código do SMS" }),
        createOtp({ length: "10", rows: "auto", label: "Código de recuperação" })
      );
      wrap.append(column);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hosts = Array.from(canvasElement.querySelectorAll<ArkOtpInput>("ark-otp-input"));
    const spans = (host: HTMLElement) =>
      Array.from(host.querySelectorAll<HTMLElement>('[data-ark="otp-input-boxes"] > span'));
    const lines = (host: HTMLElement) => {
      const tops = spans(host).map((box) => Math.round(box.getBoundingClientRect().top));
      return Array.from(new Set(tops), (top) => tops.filter((other) => other === top).length);
    };
    // Na coluna estreita quebram; na larga, uma linha só.
    await expect(hosts.map(lines)).toEqual([[5, 1], [6, 4], [6], [10]]);

    // O campo cobre todas as linhas, e a caixa ativa passa à segunda.
    const [sms] = hosts;
    const input = sms.querySelector("input") as HTMLInputElement;
    const field = input.getBoundingClientRect();
    await expect(field.right).toBeLessThanOrEqual((sms.parentElement as HTMLElement).getBoundingClientRect().right);
    for (const box of spans(sms)) {
      const { left, top, right, bottom } = box.getBoundingClientRect();
      await expect(left).toBeGreaterThanOrEqual(field.left - 0.5);
      await expect(top).toBeGreaterThanOrEqual(field.top - 0.5);
      await expect(right).toBeLessThanOrEqual(field.right + 0.5);
      await expect(bottom).toBeLessThanOrEqual(field.bottom + 0.5);
    }
    await userEvent.click(input);
    await userEvent.keyboard("12345");
    await expect(boxes(sms)).toEqual(["1", "2", "3", "4", "5", ""]);
    await expect(spans(sms)[5]).toHaveClass("ark:ring-2");

    // O teto de linhas de "auto" é o próprio código, e um número volta a valer como antes.
    await expect(sms.rows).toBe(6);
    sms.setAttribute("rows", "2");
    await expect(lines(sms)).toEqual([3, 3]);
    await expect(sms.rows).toBe(2);
    sms.setAttribute("rows", "AUTO");
    await expect(lines(sms)).toEqual([5, 1]);
    sms.removeAttribute("rows");
    await expect(lines(sms)).toEqual([6]);
    await expect(sms.rows).toBe(1);
  }
};
