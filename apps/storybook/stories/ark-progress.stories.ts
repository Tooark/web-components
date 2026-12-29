import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { expect, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkProgress",
  parameters: {
    docs: {
      description: {
        component:
          'Barra de progresso: o host é o `role="progressbar"` com `value`/`max` em `aria-valuenow`/`aria-valuemax`, nomeado por `label` (sem nome nenhum, pela string `progress` do idioma, que não diz o que está em andamento). `show-value` mostra a porcentagem, `indeterminate` varre a faixa em laço (continua sob movimento reduzido, por ser o único sinal), `intent` colore a barra, `size` dá a altura. Opt-in: `segments` divide a faixa em blocos e `variant="ring"` desenha um anel com o valor (ou um `slot="center"`) no centro.'
      }
    },
    layout: "padded"
  },
  argTypes: withDocs("ark-progress", {
    value: { control: { type: "range", min: 0, max: 100, step: 1 } },
    max: { control: "number" },
    indeterminate: { control: "boolean" },
    label: { control: "text" },
    showValue: { control: "boolean" },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    value: 42,
    max: 100,
    indeterminate: false,
    label: "Carregando o workspace",
    showValue: true,
    intent: "primary",
    size: "md",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  value: number;
  max: number;
  indeterminate: boolean;
  label: string;
  showValue: boolean;
  intent: ArkIntent;
  size: ArkSize;
  theme: ArkTheme;
  testid?: string;
};

type ProgressEl = HTMLElement & { value: number; max: number; indeterminate: boolean; showValue: boolean };

function createProgress(args: Partial<StoryArgs>): ProgressEl {
  const el = document.createElement("ark-progress") as ProgressEl;
  if (args.value !== undefined) el.setAttribute("value", String(args.value));
  if (args.max !== undefined) el.setAttribute("max", String(args.max));
  if (args.indeterminate) el.setAttribute("indeterminate", "");
  if (args.label) el.setAttribute("label", args.label);
  if (args.showValue) el.setAttribute("show-value", "");
  if (args.intent) el.setAttribute("intent", args.intent);
  if (args.size) el.setAttribute("size", args.size);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  el.style.width = "24rem";
  return el;
}

function column(...items: HTMLElement[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col gap-4";
  for (const item of items) wrap.appendChild(item);
  return wrap;
}

export const Playground = {
  render: (args: StoryArgs) => createProgress(args)
};

export const Sizes = {
  render: () =>
    column(
      ...(["xs", "sm", "md", "lg", "xl"] as ArkSize[]).map((size) =>
        createProgress({ size, value: 60, showValue: true, label: `Tamanho ${size}` })
      )
    )
};

export const Intents = {
  render: () =>
    column(
      ...(["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as ArkIntent[]).map(
        (intent, index) => createProgress({ intent, value: 30 + index * 10, label: intent })
      )
    )
};

export const Indeterminate = {
  render: () =>
    column(
      createProgress({ indeterminate: true, label: "Conectando" }),
      createProgress({ indeterminate: true, size: "xs", intent: "info", label: "Sincronizando" })
    )
};

// Tela de inicialização: o valor sobe em etapas e a largura acompanha com a transição dos tokens.
export const Startup = {
  render: () => {
    const wrap = column(createProgress({ value: 0, showValue: true, label: "Inicializando" }));
    const el = wrap.querySelector("ark-progress") as ProgressEl;
    const steps = [15, 40, 65, 90, 100];
    let index = 0;
    const timer = setInterval(() => {
      el.value = steps[index] ?? 100;
      index += 1;
      if (index >= steps.length) clearInterval(timer);
    }, 600);
    return wrap;
  }
};

// aria-valuenow/min/max seguem value/max com clamp; a largura da barra acompanha o valor depois da
// transição; indeterminate tira o valuenow, esconde o texto e anima o segmento em loop.
export const Semantics = {
  render: () => createProgress({ value: 25, showValue: true, label: "Upload" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-progress") as ProgressEl;
    const track = el.querySelector('[data-ark="progress-track"]') as HTMLElement;
    const bar = el.querySelector('[data-ark="progress-bar"]') as HTMLElement;
    const value = el.querySelector('[data-ark="progress-value"]') as HTMLElement;
    const settled = () => waitFor(() => expect(bar.getAnimations()).toHaveLength(0));
    const ratio = () => bar.getBoundingClientRect().width / track.getBoundingClientRect().width;

    await expect(el).toHaveAttribute("role", "progressbar");
    await expect(el).toHaveAttribute("aria-label", "Upload");
    await expect(el).toHaveAttribute("aria-valuenow", "25");
    await expect(el).toHaveAttribute("aria-valuemin", "0");
    await expect(el).toHaveAttribute("aria-valuemax", "100");
    await expect(value.textContent).toBe("25%");
    await settled();
    await expect(Math.abs(ratio() - 0.25)).toBeLessThan(0.01);

    el.value = 70;
    await expect(el).toHaveAttribute("aria-valuenow", "70");
    await expect(value.textContent).toBe("70%");
    await settled();
    await expect(Math.abs(ratio() - 0.7)).toBeLessThan(0.01);

    // Clamp e max próprio.
    el.setAttribute("value", "150");
    await expect(el).toHaveAttribute("aria-valuenow", "100");
    el.setAttribute("value", "-5");
    await expect(el).toHaveAttribute("aria-valuenow", "0");
    el.max = 8;
    el.value = 2;
    await expect(el).toHaveAttribute("aria-valuemax", "8");
    await expect(value.textContent).toBe("25%");
    await expect(el.max).toBe(8);

    // Indeterminado.
    el.indeterminate = true;
    await expect(el).not.toHaveAttribute("aria-valuenow");
    await expect(value).not.toBeVisible();
    await waitFor(() =>
      expect(
        bar
          .getAnimations()
          .some((animation) => (animation as CSSAnimation).animationName === "ark-progress-indeterminate")
      ).toBe(true)
    );
    el.indeterminate = "false" as unknown as boolean;
    await expect(el).toHaveAttribute("aria-valuenow", "2");
    await expect(value).toBeVisible();
  }
};

export const TestHooks = {
  render: () => createProgress({ value: 50, showValue: true, label: "Hooks", testid: "meu-progresso" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="progress"]')).toHaveAttribute("data-testid", "meu-progresso");
    await expect(canvasElement.querySelector('[data-ark="progress-track"]')).toHaveAttribute(
      "data-testid",
      "meu-progresso-track"
    );
    await expect(canvasElement.querySelector('[data-ark="progress-bar"]')).toHaveAttribute(
      "data-testid",
      "meu-progresso-bar"
    );
    await expect(canvasElement.querySelector('[data-ark="progress-value"]')).toHaveAttribute(
      "data-testid",
      "meu-progresso-value"
    );
  }
};

// variant="ring", opt-in: um anel com o valor no centro (show-value) ou um slot="center" do app; mesmo role e ARIA.
export const Ring = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-center gap-6";
    const ring = document.createElement("ark-progress");
    ring.setAttribute("variant", "ring");
    ring.setAttribute("value", "60");
    ring.setAttribute("show-value", "");
    ring.setAttribute("label", "Trilha AWS");
    const custom = document.createElement("ark-progress");
    custom.setAttribute("variant", "ring");
    custom.setAttribute("size", "lg");
    custom.setAttribute("value", "3");
    custom.setAttribute("max", "8");
    custom.setAttribute("intent", "success");
    custom.setAttribute("label", "Nível 1");
    const center = document.createElement("span");
    center.setAttribute("slot", "center");
    center.className = "text-sm font-semibold";
    center.textContent = "3/8";
    custom.appendChild(center);
    const busy = document.createElement("ark-progress");
    busy.setAttribute("variant", "ring");
    busy.setAttribute("indeterminate", "");
    busy.setAttribute("label", "Carregando");
    wrap.append(ring, custom, busy);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [ring, custom, busy] = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-progress"));
    const arc = (el: HTMLElement) => el.querySelectorAll("circle")[1];
    await waitFor(() => expect(arc(ring)).toHaveAttribute("stroke-dasharray", "60 100"));
    await expect(ring).toHaveAttribute("role", "progressbar");
    await expect(ring).toHaveAttribute("aria-valuenow", "60");
    await expect(ring).toHaveAccessibleName("Trilha AWS");
    await expect(ring.querySelector('[data-ark="progress-value"]')).toHaveTextContent("60%");
    await expect(ring.querySelector('[data-ark="progress-track"]')).not.toBeVisible();
    await expect(ring.querySelector('[data-ark="progress-ring"]')).toBeVisible();

    // O slot="center" fica no meio do anel.
    const box = custom.getBoundingClientRect();
    const label = custom.querySelector<HTMLElement>('[slot="center"]')!.getBoundingClientRect();
    await expect(Math.abs(box.left + box.width / 2 - (label.left + label.width / 2))).toBeLessThan(1.5);
    await expect(Math.abs(box.top + box.height / 2 - (label.top + label.height / 2))).toBeLessThan(1.5);
    await expect(arc(custom)).toHaveAttribute("stroke-dasharray", "37.5 100");

    await expect(busy).not.toHaveAttribute("aria-valuenow");
    await expect(busy.querySelector("svg")).toHaveClass("ark-animate-spin");

    // De volta à barra, o anel some e o trilho volta.
    ring.removeAttribute("variant");
    await waitFor(() => expect(ring.querySelector('[data-ark="progress-track"]')).toBeVisible());
    await expect(ring.querySelector('[data-ark="progress-ring"]')).not.toBeVisible();
  }
};

// Sem nome do app a barra se chama pela string `progress` do idioma. Sem nome nenhum ela reprovava no axe, que confere
// as três que ficam na tela, e o leitor de tela dizia um número solto. O nome do app vence, venha de onde vier.
export const DefaultName = {
  render: () => {
    const ring = createProgress({ value: 40 });
    ring.setAttribute("variant", "ring");
    return column(createProgress({ value: 40 }), createProgress({ indeterminate: true }), ring);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const bars = Array.from(canvasElement.querySelectorAll<ProgressEl>("ark-progress"));
    for (const bar of bars) await expect(bar).toHaveAccessibleName("Progress");

    const [bar] = bars;
    bar.setAttribute("lang", "pt");
    await expect(bar).toHaveAccessibleName("Progresso");
    bar.setAttribute("locale-json", '{"progress":"Andamento"}');
    await expect(bar).toHaveAccessibleName("Andamento");

    bar.setAttribute("title", "Envio");
    await expect(bar).toHaveAccessibleName("Envio");
    bar.setAttribute("aria-label", "Envio do arquivo");
    await expect(bar).toHaveAccessibleName("Envio do arquivo");
    bar.setAttribute("label", "Envio do contrato");
    await expect(bar).toHaveAccessibleName("Envio do contrato");
    bar.removeAttribute("label");
    await expect(bar).toHaveAccessibleName("Envio do arquivo");
    // Vazio conta como nada: é o que o Angular grava num `[attr.aria-label]` sem valor.
    bar.removeAttribute("title");
    bar.setAttribute("aria-label", "");
    await expect(bar).toHaveAccessibleName("Andamento");
  }
};

// segments, opt-in: o trilho em blocos (N de M etapas); a barra continua uma só, vista pelos vãos. O leitor de tela
// diria "43 por cento": o `aria-valuetext` é do app, e o componente não mexe nele.
export const Segments = {
  render: () => {
    const bar = document.createElement("ark-progress");
    bar.setAttribute("value", "3");
    bar.setAttribute("max", "7");
    bar.setAttribute("segments", "7");
    bar.setAttribute("label", "Configuração da conta");
    bar.setAttribute("aria-valuetext", "3 de 7 etapas");
    bar.style.width = "20rem";
    return bar;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const bar = canvasElement.querySelector<HTMLElement & { segments: number }>("ark-progress")!;
    const track = bar.querySelector<HTMLElement>('[data-ark="progress-track"]')!;
    await waitFor(() => expect(track.style.maskImage).toContain("repeating-linear-gradient"));
    await expect(bar.segments).toBe(7);
    await expect(bar).toHaveAttribute("aria-valuenow", "3");
    await expect(bar).toHaveAttribute("aria-valuetext", "3 de 7 etapas");
    bar.removeAttribute("segments");
    await waitFor(() => expect(track.style.maskImage).toBe(""));
  }
};
