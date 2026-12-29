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

const trackOf = (slider: Element): HTMLElement => slider.querySelector('[data-ark="slider-track"]') as HTMLElement;

const thumbOf = (slider: Element): HTMLElement => slider.querySelector('[role="slider"]') as HTMLElement;

type Point = { dx?: number; dy?: number; pointerType?: string; target?: Element };

/** Evento de ponteiro a `ratio` (0 a 1) da largura da faixa, mais `dx` e `dy` em px. */
const point = (slider: Element, type: string, ratio: number, options: Point = {}): void => {
  const { dx = 0, dy = 0, pointerType = "mouse", target = trackOf(slider) } = options;
  const rect = trackOf(slider).getBoundingClientRect();
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      isPrimary: true,
      button: 0,
      buttons: type === "pointerup" ? 0 : 1,
      pointerType,
      clientX: rect.left + rect.width * ratio + dx,
      clientY: rect.top + rect.height / 2 + dy
    })
  );
};

/** Os `input` e `change` do slider a partir de agora, com o valor de cada um. */
const record = (slider: ArkSlider): string[] => {
  const log: string[] = [];
  for (const type of ["input", "change"])
    slider.addEventListener(type, (event) => {
      if (event.target === slider) log.push(`${type} ${slider.value}`);
    });
  return log;
};

const stack = (...sliders: ArkSlider[]): HTMLElement => {
  const wrap = document.createElement("div");
  wrap.style.display = "grid";
  wrap.style.gap = "1.5rem";
  wrap.append(...sliders);
  return wrap;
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

// A escala parte do `min`. Com mais casas nele que no `step`, todos os valores dela continuam ao alcance das setas e do
// clique; o arredondamento pelas casas do passo levava 1,5 a 2.
export const DecimalMinimum = {
  render: () =>
    stack(
      createSlider({ label: "Passo de meio", min: "0", max: "3", step: "0.5" }),
      createSlider({ label: "Mínimo de meio", min: "0.5", max: "5.5", step: "1" }),
      createSlider({ label: "Passo escrito com casa", min: "0.5", max: "5.5", step: "1.0" }),
      createSlider({ label: "Mínimo de um quarto", min: "0.25", max: "2.25", step: "0.5" })
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const slider of canvasElement.querySelectorAll<ArkSlider>("ark-slider")) {
      const { min, max, step } = slider;
      const scale: string[] = [];
      for (let value = min; value <= max; value += step) scale.push(String(value));
      const walk = async (key: string): Promise<string[]> => {
        const seen = [slider.value];
        while (seen.length < scale.length) {
          await userEvent.keyboard(key);
          seen.push(slider.value);
        }
        return seen;
      };
      thumbOf(slider).focus();
      await expect(await walk("{ArrowRight}")).toEqual(scale);
      await expect(await walk("{ArrowLeft}")).toEqual([...scale].reverse());
      for (const value of scale) {
        const ratio = (Number(value) - min) / (max - min);
        point(slider, "pointerdown", ratio);
        point(slider, "pointerup", ratio);
        await expect(slider.value, slider.getAttribute("label") ?? "").toBe(value);
      }
    }
  }
};

// Sem `value` a alça começa no mínimo, também negativo, e com `range` no intervalo inteiro. Uma ponta que falta em `value`
// vale o mesmo, e um atributo vazio, o que um template de servidor escreve quando o número falta, é um atributo ausente.
export const MissingNumbers = {
  render: () =>
    stack(
      ...(
        [
          [{ min: "-50", max: "50" }, "-50"],
          [{ min: "-20", max: "-10" }, "-20"],
          [{ min: "10" }, "10"],
          [{ min: "-50", max: "50", range: "" }, "-50,50"],
          [{ min: "-50", max: "50", range: "", value: "10," }, "10,50"],
          [{ min: "-50", max: "50", range: "", value: ",10" }, "-50,10"],
          [{ min: "", max: "", step: "", value: "100" }, "100"]
        ] as Array<[Record<string, string>, string]>
      ).map(([attrs, value]) => createSlider({ ...attrs, label: `Começa em ${value}`, "data-value": value }))
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const sliders = Array.from(canvasElement.querySelectorAll<ArkSlider>("ark-slider"));
    await expect(sliders.map((slider) => slider.value)).toEqual(sliders.map((slider) => slider.dataset.value));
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

// Apertar a alça só dá o foco a ela, também fora do centro, e o arraste desconta essa distância: ela não salta para o
// ponteiro. O clique na faixa continua levando a alça ao ponto.
export const ThumbGrip = {
  // Um passo a cada 9,6 px: fora do centro por 6,5 px, a posição do ponteiro já é a de outro valor.
  render: () => createSlider({ label: "Limite", max: "1000", step: "25", value: "300" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const slider = canvasElement.querySelector<ArkSlider>("ark-slider")!;
    const target = thumbOf(slider);
    const log = record(slider);
    for (const pointerType of ["mouse", "touch"]) {
      slider.value = "300";
      target.blur();
      point(slider, "pointerdown", 0.3, { dx: 6.5, pointerType, target });
      point(slider, "pointerup", 0.3, { dx: 6.5, pointerType, target });
      await expect(document.activeElement).toBe(target);
      await expect(log, pointerType).toEqual([]);

      point(slider, "pointerdown", 0.3, { dx: 6.5, pointerType, target });
      point(slider, "pointermove", 0.6, { dx: 6.5, pointerType });
      point(slider, "pointerup", 0.6, { dx: 6.5, pointerType });
      await expect(log.splice(0), pointerType).toEqual(["input 600", "change 600"]);
    }
    point(slider, "pointerdown", 0.8);
    point(slider, "pointerup", 0.8);
    await expect(log).toEqual(["input 800", "change 800"]);
  }
};

// Com o dedo a página rola a partir da faixa, e o valor espera o gesto se decidir: muda depois de 6 px para o lado, ou ao
// soltar sem ter andado. Um `pointercancel` antes disso é o navegador que ficou com o gesto para rolar.
export const TouchGestures = {
  render: () => createSlider({ label: "Volume", value: "20" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const slider = canvasElement.querySelector<ArkSlider>("ark-slider")!;
    const log = record(slider);
    const touch = (type: string, ratio: number, dx = 0, dy = 0): void =>
      point(slider, type, ratio, { dx, dy, pointerType: "touch" });
    await expect(getComputedStyle(trackOf(slider)).touchAction).toBe("pan-y");

    for (const dx of [0, 4, 14]) {
      touch("pointerdown", 0.75);
      touch("pointermove", 0.75, dx, -16);
      touch("pointercancel", 0.75, dx, -16);
      await expect({ log, value: slider.value }, `rolar, ${dx} px para o lado`).toEqual({ log: [], value: "20" });
    }
    await expect(document.activeElement).not.toBe(thumbOf(slider));

    touch("pointerdown", 0.75);
    touch("pointermove", 0.75, 5);
    await expect(log).toEqual([]);
    touch("pointermove", 0.8, 0, 9);
    touch("pointermove", 0.9, 0, 40);
    touch("pointerup", 0.9, 0, 40);
    await expect(log.splice(0)).toEqual(["input 80", "input 90", "change 90"]);
    await expect(document.activeElement).toBe(thumbOf(slider));

    touch("pointerdown", 0.5);
    touch("pointerup", 0.5);
    await expect(log).toEqual(["input 50", "change 50"]);
  }
};

// A área de clique da faixa vai a 12 px do centro, acima e abaixo, sem encostar no rótulo nem nas marcas. Do lado em que
// não há nada, ela para na borda do host: não cobre o vizinho nem faz rolar um recipiente do tamanho do slider.
export const HitArea = {
  render: () => {
    const wrap = document.createElement("div");
    for (const size of ["xs", "sm", "md", "lg", "xl"]) {
      const scroller = document.createElement("div");
      scroller.className = "overflow-auto";
      scroller.append(createSlider({ size, "aria-label": `Sozinho, ${size}` }));
      wrap.append(createSlider({ size, label: `Com marcas, ${size}`, marks: "[0,50,100]" }), scroller);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const slider of canvasElement.querySelectorAll<ArkSlider>("ark-slider")) {
      const track = trackOf(slider);
      slider.scrollIntoView({ block: "center" });
      const box = track.getBoundingClientRect();
      const host = slider.getBoundingClientRect();
      const [x, center] = [box.left + box.width * 0.7, box.top + box.height / 2];
      const hits = (y: number): boolean => document.elementFromPoint(x, y) === track;
      const parts = Array.from(
        slider.querySelectorAll('[data-ark="slider-label"], [data-ark="slider-marks"]'),
        (part) => part.getBoundingClientRect()
      ).filter((part) => part.height > 0);
      const name = slider.getAttribute("size") ?? "";
      const reach = parts.length > 0 ? 11 : 9;
      await expect([hits(center - reach), hits(center + reach)], name).toEqual([true, true]);
      const edges = parts.length > 0 ? [parts[0].bottom, parts[1].top] : [host.top, host.bottom];
      await expect([hits(edges[0] - 1), hits(edges[1] + 1)], name).toEqual([false, false]);
      const scroller = slider.parentElement as HTMLElement;
      if (parts.length === 0) await expect(scroller.scrollHeight, name).toBe(scroller.clientHeight);
    }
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

// Uma marca sem rótulo é escrita como o valor da alça: segue o `format` que chega depois dela (nos wrappers React e Vue é
// sempre assim) e a troca de idioma.
export const MarksFollowTheValue = {
  render: () => createSlider({ label: "Aluguel", max: "5000", value: "2500", marks: "[0,2500,5000]", lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const slider = canvasElement.querySelector<ArkSlider>("ark-slider")!;
    const middle = (): Array<string | null | undefined> => [
      slider.querySelector('[data-ark="slider-marks"]')?.children[1].textContent,
      thumbOf(slider).getAttribute("aria-valuetext")
    ];
    await expect(middle()).toEqual(["2.500", "2.500"]);
    slider.setAttribute("lang", "en");
    await expect(middle()).toEqual(["2,500", "2,500"]);
    slider.format = (value) => `R$ ${value}`;
    await expect(middle()).toEqual(["R$ 2500", "R$ 2500"]);
    slider.format = (value) => `US$ ${value}`;
    await expect(middle()).toEqual(["US$ 2500", "US$ 2500"]);
  }
};

// O texto de uma marca é centrado no ponto dela, mas o das pontas passa no máximo meio rem do fim da faixa: num formulário
// de celular, o resto sairia da tela.
export const EndMarks = {
  render: () => {
    const long = createSlider({
      label: "Satisfação",
      max: "10",
      value: "5",
      marks:
        '[{"value":0,"label":"Nada satisfeito"},{"value":5,"label":"Indiferente"},{"value":10,"label":"Muito satisfeito"}]'
    });
    // Fora da escala ela é desenhada na ponta, e vale a mesma regra.
    const beyond = createSlider({
      label: "Preço",
      min: "100",
      max: "900",
      marks: '[{"value":0,"label":"Abaixo de tudo"},{"value":5000,"label":"Acima de tudo"}]'
    });
    return stack(long, beyond, createSlider({ label: "Volume", marks: "[0,50,100]" }));
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const slider of canvasElement.querySelectorAll("ark-slider")) {
      const track = trackOf(slider).getBoundingClientRect();
      const marks = Array.from(slider.querySelectorAll('[data-ark="slider-marks"] > *'), (mark) =>
        mark.getBoundingClientRect()
      );
      const [first, last] = [marks[0], marks[marks.length - 1]];
      await expect(track.left - first.left).toBeLessThanOrEqual(8.1);
      await expect(last.right - track.right).toBeLessThanOrEqual(8.1);
      // A do meio, e uma curta como o 0, ficam no centro do ponto.
      const centered = marks.length === 3 ? [marks[1]] : [];
      if (first.width < 16) centered.push(first);
      for (const mark of centered) {
        const ratio = mark === first ? 0 : 0.5;
        await expect(Math.abs(mark.left + mark.width / 2 - (track.left + track.width * ratio))).toBeLessThan(0.6);
      }
    }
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

// O formulário que abre bloqueado cria o slider já dentro do `<fieldset disabled>`, e no Chromium e no Firefox o aviso do
// navegador chega no meio do primeiro desenho: a alça nasce fora da ordem de Tab e, liberado, o slider volta por inteiro.
export const BornInDisabledFieldset = {
  tags: ["!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root = canvasElement.firstElementChild as HTMLElement;
    root.innerHTML =
      '<fieldset disabled><ark-slider label="Volume" value="40" style="width: 24rem"></ark-slider></fieldset>';
    const fieldset = root.firstElementChild as HTMLFieldSetElement;
    const slider = root.querySelector("ark-slider") as ArkSlider;
    const thumb = thumbOf(slider);
    await waitFor(() => expect(thumb.tabIndex).toBe(-1));
    await expect(thumb).toHaveAttribute("aria-disabled", "true");
    fieldset.disabled = false;
    await waitFor(() => expect(thumb.tabIndex).toBe(0));
    await expect(thumb).not.toHaveAttribute("aria-disabled");
    await expect(getComputedStyle(slider).opacity).toBe("1");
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
