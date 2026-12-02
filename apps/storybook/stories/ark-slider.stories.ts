import type { ArkSlider } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkSlider",
  argTypes: withDocs("ark-slider", {
    value: { control: "text" },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    range: { control: "boolean" },
    showValue: { control: "boolean" },
    marks: { control: "text" },
    label: { control: "text" },
    disabled: { control: "boolean" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] }
  }),
  args: {
    value: "3",
    min: 1,
    max: 10,
    step: 1,
    range: false,
    showValue: true,
    marks: "",
    label: "Tarefas simultâneas",
    disabled: false,
    size: "md",
    intent: "primary"
  },
  parameters: {
    docs: {
      description: {
        component:
          'Controle deslizante (padrão "slider" da WAI-ARIA): `label`, `show-value`, uma alça `role="slider"` (ou duas, com `range`) que responde a setas, PageUp/PageDown, Home/End e ao arraste, e inputs ocultos com `name` para o formulário. `min`/`max`/`step` (0, 100, 1); `value` é o número (ou "baixo,alto"); `marks` desenha marcas. Emite `input` durante o movimento e `change` ao soltar; `format` (propriedade JS) escreve o valor.'
      }
    }
  }
};

export default meta;

const createSlider = (attrs: Record<string, string>): ArkSlider => {
  const slider = document.createElement("ark-slider") as ArkSlider;
  // Largura própria: o layout centralizado da Storybook encolhe o host ao conteúdo, e a trilha ficava com poucos
  // pixels (as marcas se sobrepunham).
  slider.style.width = "24rem";
  slider.style.maxWidth = "100%";
  for (const [name, value] of Object.entries(attrs)) slider.setAttribute(name, value);
  return slider;
};

type StoryArgs = {
  value: string;
  min: number;
  max: number;
  step: number;
  range: boolean;
  showValue: boolean;
  marks: string;
  label: string;
  disabled: boolean;
  size: string;
  intent: string;
};

export const Playground = {
  render: (args: StoryArgs) => {
    const attrs: Record<string, string> = {
      label: args.label,
      value: args.range && !args.value.includes(",") ? `${args.min},${args.max}` : args.value,
      min: String(args.min),
      max: String(args.max),
      step: String(args.step),
      size: args.size,
      intent: args.intent
    };
    if (args.range) attrs.range = "";
    if (args.showValue) attrs["show-value"] = "";
    if (args.marks) attrs.marks = args.marks;
    if (args.disabled) attrs.disabled = "";
    return createSlider(attrs);
  }
};

// Teclado: um passo nas setas, dez em PageUp/PageDown, pontas em Home/End; input e change a cada tecla.
export const Keyboard = {
  render: () => createSlider({ label: "Volume", value: "40", "show-value": "" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const slider = canvasElement.querySelector<ArkSlider>("ark-slider")!;
    const thumb = await within(canvasElement).findByRole("slider", { name: "Volume" });
    await expect(thumb).toHaveAttribute("aria-valuenow", "40");
    await expect(thumb).toHaveAttribute("aria-valuemin", "0");
    await expect(thumb).toHaveAttribute("aria-valuemax", "100");
    const events: string[] = [];
    slider.addEventListener("input", (event) => events.push(`input:${(event as Event as CustomEvent).detail.value}`));
    slider.addEventListener("change", (event) => events.push(`change:${(event as CustomEvent).detail.value}`));

    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "41");
    await userEvent.keyboard("{PageDown}");
    await expect(slider.value).toBe("31");
    await userEvent.keyboard("{End}");
    await expect(slider.value).toBe("100");
    await userEvent.keyboard("{ArrowUp}");
    await expect(slider.value).toBe("100");
    await expect(events).toEqual(["input:41", "change:41", "input:31", "change:31", "input:100", "change:100"]);
    await expect(slider.querySelector('[data-ark="slider-label"]')).toHaveTextContent("100");
  }
};

// range: duas alças nomeadas "mínimo" e "máximo"; uma não passa da outra; o arraste pega a mais perto.
export const Range = {
  render: () => createSlider({ label: "Preço", range: "", value: "20,80", lang: "pt", "show-value": "" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const slider = canvasElement.querySelector<ArkSlider>("ark-slider")!;
    const low = await within(canvasElement).findByRole("slider", { name: "Preço, mínimo" });
    const high = within(canvasElement).getByRole("slider", { name: "Preço, máximo" });
    await expect(low).toHaveAttribute("aria-valuemax", "80");
    await expect(high).toHaveAttribute("aria-valuemin", "20");
    low.focus();
    await userEvent.keyboard("{End}");
    await expect(slider.values).toEqual([80, 80]);

    // Arraste na faixa perto do fim leva a alça de cima.
    const track = slider.querySelector<HTMLElement>('[data-ark="slider-track"]')!;
    const rect = track.getBoundingClientRect();
    const changes: number[][] = [];
    slider.addEventListener("change", (event) => changes.push((event as CustomEvent).detail.values));
    const at = (ratio: number) => rect.left + rect.width * ratio;
    const pointer = (type: string, x: number) =>
      track.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          clientX: x,
          clientY: rect.top + rect.height / 2,
          pointerId: 1,
          isPrimary: true,
          button: 0
        })
      );
    pointer("pointerdown", at(0.95));
    pointer("pointermove", at(0.9));
    pointer("pointerup", at(0.9));
    await expect(slider.values).toEqual([80, 90]);
    await expect(changes).toEqual([[80, 90]]);
  }
};

// marks e format: marcas embaixo da faixa e o valor escrito pelo app (também no aria-valuetext).
export const MarksAndFormat = {
  render: () => {
    const slider = createSlider({
      label: "Instância",
      min: "0",
      max: "3",
      value: "1",
      "show-value": "",
      marks:
        '[{"value":0,"label":"micro"},{"value":1,"label":"small"},{"value":2,"label":"medium"},{"value":3,"label":"large"}]'
    });
    const names = ["t3.micro", "t3.small", "t3.medium", "t3.large"];
    slider.format = (value: number) => names[value] ?? String(value);
    return slider;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const thumb = await within(canvasElement).findByRole("slider", { name: "Instância" });
    await waitFor(() => expect(thumb).toHaveAttribute("aria-valuetext", "t3.small"));
    const marks = canvasElement.querySelector('[data-ark="slider-marks"]')!;
    await expect(marks.children).toHaveLength(4);
    await expect(marks).toHaveTextContent("medium");
  }
};

// name vai ao formulário pelos inputs ocultos; um reset volta ao value do HTML.
export const FormParticipation = {
  render: () => {
    const form = document.createElement("form");
    const slider = createSlider({ label: "Réplicas", name: "replicas", value: "2", max: "10" });
    form.appendChild(slider);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form")!;
    const slider = form.querySelector<ArkSlider>("ark-slider")!;
    await waitFor(() => expect(new FormData(form).get("replicas")).toBe("2"));
    (await within(form).findByRole("slider")).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(new FormData(form).get("replicas")).toBe("4");
    form.reset();
    await waitFor(() => expect(slider.value).toBe("2"));
  }
};

// disabled: fora do Tab, aria-disabled, e o teclado não muda nada.
export const Disabled = {
  render: () => createSlider({ label: "Bloqueado", value: "50", disabled: "" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const thumb = await within(canvasElement).findByRole("slider", { name: "Bloqueado" });
    await expect(thumb).toHaveAttribute("aria-disabled", "true");
    await expect(thumb).toHaveAttribute("tabindex", "-1");
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "50");
  }
};

export const TestHooks = {
  render: () => createSlider({ label: "Volume", value: "10", testid: "volume", marks: "[0,100]" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const slider = canvasElement.querySelector("ark-slider")!;
    await expect(slider).toHaveAttribute("data-ark", "slider");
    await expect(slider).toHaveAttribute("data-testid", "volume");
    for (const part of ["label", "track", "fill", "thumb", "marks"]) {
      await expect(slider.querySelector(`[data-ark="slider-${part}"]`)).not.toBeNull();
    }
  }
};

// Dentro de um <fieldset disabled> as teclas e o ponteiro não mudam o valor e o host esmaece; ligado de novo, volta a
// responder (antes o slider só olhava o próprio atributo `disabled`).
export const FieldsetDisabled = {
  render: () => {
    const form = document.createElement("form");
    const fieldset = document.createElement("fieldset");
    fieldset.disabled = true;
    fieldset.append(createSlider({ label: "Volume", value: "40", name: "volume" }));
    form.append(fieldset);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const fieldset = canvasElement.querySelector("fieldset") as HTMLFieldSetElement;
    const slider = canvasElement.querySelector("ark-slider") as ArkSlider;
    const thumb = slider.querySelector('[role="slider"]') as HTMLElement;
    const press = (key: string) =>
      thumb.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await expect(Number.parseFloat(getComputedStyle(slider).opacity)).toBeLessThan(1);
    press("ArrowRight");
    await expect(slider.value).toBe("40");
    const track = slider.querySelector('[data-ark="slider-track"]') as HTMLElement;
    const rect = track.getBoundingClientRect();
    track.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        isPrimary: true,
        button: 0,
        clientX: rect.right - 2,
        clientY: rect.top + rect.height / 2,
        bubbles: true
      })
    );
    await expect(slider.value).toBe("40");

    fieldset.disabled = false;
    await waitFor(() => expect(getComputedStyle(slider).opacity).toBe("1"));
    press("ArrowRight");
    await expect(slider.value).toBe("41");

    // O host é form-associated: o fieldset ligando e desligando tira e devolve as alças da ordem de Tab.
    await expect(thumb.tabIndex).toBe(0);
    fieldset.disabled = true;
    await waitFor(() => expect(thumb.tabIndex).toBe(-1));
    fieldset.disabled = false;
    await waitFor(() => expect(thumb.tabIndex).toBe(0));
  }
};

// No primeiro `<legend>` de um `<fieldset disabled>` o slider continua ativo, como um input nativo; um `<label for>`
// leva o foco à primeira alça. `defaultValue` é o valor que o `reset` devolve.
export const LegendLabelAndDefault = {
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    const fieldset = document.createElement("fieldset");
    fieldset.disabled = true;
    const legend = document.createElement("legend");
    const inLegend = createSlider({ label: "No legend", value: "10", name: "a" });
    legend.append(inLegend);
    const label = document.createElement("label");
    label.htmlFor = "volume-slider";
    label.textContent = "Volume";
    const outside = createSlider({ value: "40", name: "volume", "aria-label": "Volume" });
    outside.id = "volume-slider";
    fieldset.append(legend);
    form.append(fieldset, label, outside);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const [inLegend, outside] = Array.from(canvasElement.querySelectorAll("ark-slider")) as Array<
      ArkSlider & { defaultValue: string | null }
    >;
    const thumbOf = (el: HTMLElement) => el.querySelector('[role="slider"]') as HTMLElement;
    await expect(thumbOf(inLegend).tabIndex).toBe(0);
    await expect(inLegend.matches(":disabled")).toBe(false);

    // O clique do user-event no rótulo não dispara a ativação do <label> (o navegador dispara, num clique de verdade);
    // o click() do próprio rótulo dispara.
    (canvasElement.querySelector("label") as HTMLLabelElement).click();
    await expect(document.activeElement).toBe(thumbOf(outside));

    await expect(outside.defaultValue).toBe("40");
    outside.defaultValue = "75";
    outside.value = "20";
    form.reset();
    await waitFor(() => expect(outside.value).toBe("75"));
    outside.defaultValue = null;
    form.reset();
    await waitFor(() => expect(outside.value).toBe("40"));
  }
};
