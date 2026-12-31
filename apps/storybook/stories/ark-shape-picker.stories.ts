import type { ArkMarkShape, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { colorContrast } from "./contrast";

const meta = {
  title: "Core/ArkShapePicker",
  parameters: {
    docs: {
      description: {
        component:
          'Seletor de forma: o host é o `role="radiogroup"` (nomeado por `label`, que vence, ou pelo seu `aria-label`) com uma opção `role="radio"` por forma do `ark-mark`, desenhada em `color`; `shapes` escolhe quais e em que ordem. Mesmo teclado do `ark-color-swatches` (uma parada de Tab, setas, Home/End, Espaço ou Enter). `indicator` contorna a escolhida. Emite `change` com `{ value }`.'
      }
    }
  },
  argTypes: withDocs("ark-shape-picker", {
    value: {
      control: "select",
      options: ["circle", "square", "triangle", "diamond", "star", "hexagon", "cross", "pentagon", "moon", "asterisk"]
    },
    shapes: { control: "text" },
    color: { control: "color" },
    disabled: { control: "boolean" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    value: "hexagon",
    shapes: "",
    color: "#2563eb",
    disabled: false,
    size: "md",
    lang: "pt",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  value: ArkMarkShape;
  shapes: string;
  color: string;
  disabled: boolean;
  size: ArkSize;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
  testid?: string;
};

type PickerEl = HTMLElement & {
  value: ArkMarkShape | "";
  shapes: ArkMarkShape[];
  select: (value: ArkMarkShape) => void;
};

function createPicker(args: Partial<StoryArgs>): PickerEl {
  const el = document.createElement("ark-shape-picker") as PickerEl;
  el.setAttribute("label", "Forma do workspace");
  if (args.value) el.setAttribute("value", args.value);
  if (args.shapes) el.setAttribute("shapes", args.shapes);
  if (args.color) el.setAttribute("color", args.color);
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.size) el.setAttribute("size", args.size);
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createPicker(args)
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[])
      wrap.appendChild(createPicker({ size, value: "star", color: "#16a34a", lang: "pt" }));
    return wrap;
  }
};

// O par cor + forma do escopo: a paleta alimenta a cor das formas e a marca ao lado mostra o resultado.
export const WithSwatches = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3 text-sm";
    const swatches = document.createElement("ark-color-swatches");
    swatches.setAttribute("label", "Cor");
    swatches.setAttribute("size", "sm");
    swatches.setAttribute(
      "colors",
      JSON.stringify([
        { name: "Vermelho", value: "#dc2626" },
        { name: "Ambar", value: "#d97706" },
        { name: "Verde", value: "#16a34a" },
        { name: "Azul", value: "#2563eb" },
        { name: "Violeta", value: "#7c3aed" }
      ])
    );
    swatches.setAttribute("value", "#2563eb");
    const picker = createPicker({ value: "hexagon", color: "#2563eb", lang: "pt" });
    const preview = document.createElement("div");
    preview.className = "flex items-center gap-2";
    const mark = document.createElement("ark-mark");
    mark.setAttribute("shape", "hexagon");
    mark.setAttribute("color", "#2563eb");
    mark.setAttribute("size", "20");
    preview.append(mark, "Producao");
    swatches.addEventListener("change", (event) => {
      const value = (event as CustomEvent<{ value: string }>).detail.value;
      picker.setAttribute("color", value);
      mark.setAttribute("color", value);
    });
    picker.addEventListener("change", (event) =>
      mark.setAttribute("shape", (event as CustomEvent<{ value: string }>).detail.value)
    );
    wrap.append(swatches, picker, preview);
    return wrap;
  }
};

// Dez radios nomeados no idioma; clique e setas selecionam e emitem change; cada opção é um ark-mark na cor.
export const Selection = {
  render: () => createPicker({ value: "circle", color: "rgb(37, 99, 235)", lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const host = canvasElement.querySelector("ark-shape-picker") as PickerEl;
    const values: string[] = [];
    host.addEventListener("change", (event) => values.push((event as CustomEvent<{ value: string }>).detail.value));

    await expect(canvas.getByRole("radiogroup", { name: "Forma do workspace" })).toBe(host);
    await expect(canvas.getAllByRole("radio").map((radio) => radio.getAttribute("aria-label"))).toEqual([
      "Círculo",
      "Quadrado",
      "Triângulo",
      "Losango",
      "Estrela",
      "Hexágono",
      "Cruz",
      "Pentágono",
      "Lua",
      "Asterisco"
    ]);
    await expect(canvas.getByRole("radio", { name: "Círculo" })).toHaveAttribute("aria-checked", "true");
    const marks = Array.from(host.querySelectorAll("ark-mark"));
    await expect(marks.map((mark) => mark.getAttribute("shape"))).toEqual([
      "circle",
      "square",
      "triangle",
      "diamond",
      "star",
      "hexagon",
      "cross",
      "pentagon",
      "moon",
      "asterisk"
    ]);
    await expect(getComputedStyle(marks[0].querySelector("path") as SVGPathElement).fill).toBe("rgb(37, 99, 235)");

    await userEvent.click(canvas.getByRole("radio", { name: "Estrela" }));
    await expect(host.value).toBe("star");
    await expect(values).toEqual(["star"]);
    canvas.getByRole("radio", { name: "Estrela" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(host.value).toBe("hexagon");
    await userEvent.keyboard("{End}");
    await expect(host.value).toBe("asterisk");
    await userEvent.keyboard("{ArrowRight}");
    await expect(host.value).toBe("circle");
    await expect(values).toEqual(["star", "hexagon", "asterisk", "circle"]);

    host.setAttribute("lang", "en");
    await expect(canvas.getByRole("radio", { name: "Hexagon" })).toBeVisible();
    host.setAttribute("color", "rgb(220, 38, 38)");
    await expect(getComputedStyle(marks[0].querySelector("path") as SVGPathElement).fill).toBe("rgb(220, 38, 38)");
    host.setAttribute("disabled", "");
    await userEvent.click(canvas.getByRole("radio", { name: "Square" }));
    await expect(host.value).toBe("circle");
  }
};

export const TestHooks = {
  render: () => createPicker({ value: "diamond", lang: "pt", testid: "formas" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="shape-picker"]')).toHaveAttribute("data-testid", "formas");
    const options = canvasElement.querySelectorAll('[data-ark="shape-picker-option"]');
    await expect(options).toHaveLength(10);
    await expect(options[3]).toHaveAttribute("data-testid", "formas-option");
    await expect(options[3]).toHaveAttribute("data-value", "diamond");
  }
};

// Opcional: `shapes` escolhe quais formas e em que ordem ("all", como sem o atributo, oferece as dez).
export const CustomShapes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    const all = createPicker({ value: "moon", shapes: "all", color: "#7c3aed", lang: "pt" });
    all.setAttribute("label", "Todas as formas");
    const subset = createPicker({
      value: "hexagon",
      shapes: "moon, cross, star, moon, nada",
      color: "#16a34a",
      lang: "pt"
    });
    subset.setAttribute("label", "Algumas formas");
    wrap.append(all, subset);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [all, subset] = Array.from(canvasElement.querySelectorAll("ark-shape-picker")) as PickerEl[];
    const names = (host: PickerEl) =>
      within(host)
        .getAllByRole("radio")
        .map((radio) => radio.getAttribute("aria-label"));

    await expect(names(all)).toEqual([
      "Círculo",
      "Quadrado",
      "Triângulo",
      "Losango",
      "Estrela",
      "Hexágono",
      "Cruz",
      "Pentágono",
      "Lua",
      "Asterisco"
    ]);
    await expect(within(all).getByRole("radio", { name: "Lua" })).toHaveAttribute("aria-checked", "true");
    within(all).getByRole("radio", { name: "Lua" }).focus();
    await userEvent.keyboard("{End}");
    await expect(all.value).toBe("asterisk");
    await userEvent.keyboard("{ArrowRight}");
    await expect(all.value).toBe("circle");

    // Ordem do atributo, repetidas e inválidas descartadas; um valor fora da lista não marca nenhuma opção.
    await expect(subset.shapes).toEqual(["moon", "cross", "star"]);
    await expect(names(subset)).toEqual(["Lua", "Cruz", "Estrela"]);
    const radios = within(subset).getAllByRole("radio");
    await expect(radios.every((radio) => radio.getAttribute("aria-checked") === "false")).toBe(true);
    await expect(radios[0].tabIndex).toBe(0);
    subset.select("square");
    await expect(subset.value).toBe("hexagon");
    await userEvent.click(within(subset).getByRole("radio", { name: "Cruz" }));
    await expect(subset.value).toBe("cross");
    await userEvent.keyboard("{ArrowRight}");
    await expect(subset.value).toBe("star");

    // A propriedade aceita a lista; a string do atributo (o que um wrapper grava) também.
    subset.shapes = ["pentagon", "asterisk"];
    await expect(subset.getAttribute("shapes")).toBe("pentagon,asterisk");
    await expect(names(subset)).toEqual(["Pentágono", "Asterisco"]);
    (subset as unknown as { shapes: string }).shapes = "hexagon,circle";
    await expect(names(subset)).toEqual(["Hexágono", "Círculo"]);
    // Nenhuma válida (ou atributo removido) volta às dez.
    subset.setAttribute("shapes", "nada");
    await expect(names(subset)).toHaveLength(10);
    subset.removeAttribute("shapes");
    await expect(names(subset)).toEqual(names(all));
  }
};

// indicator, opt-in: a forma escolhida ganha um contorno de 2 px na cor do texto, com 3:1 contra o fundo dela e contra o
// da página, nos dois temas, sem mudar o tamanho de nenhuma opção.
export const Indicator = {
  parameters: {
    docs: {
      description: {
        story:
          "Sem `indicator`, a forma escolhida se distingue por um fundo e um fio claros. Com ele, por um contorno de 2 px na cor do texto, sem mudar de tamanho."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    for (const theme of ["light", "dark"]) {
      const panel = document.createElement("div");
      panel.className = "justify-self-start rounded-lg p-4";
      panel.style.colorScheme = theme;
      panel.style.background = "var(--ark-color-surface)";
      const picker = createPicker({ value: "star", color: theme === "light" ? "#2563eb" : "#60a5fa", lang: "pt" });
      picker.setAttribute("indicator", "");
      panel.append(picker);
      wrap.append(panel);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const outlined = (option: HTMLElement): boolean =>
      / 0px 0px 0px 1px inset/.test(getComputedStyle(option).boxShadow);
    for (const picker of canvasElement.querySelectorAll<PickerEl & { indicator: boolean }>("ark-shape-picker")) {
      const options = within(picker).getAllByRole("radio");
      const names = (): (string | undefined)[] => options.filter(outlined).map((option) => option.dataset.value);
      const boxes = (): number[][] =>
        options.map((option) => {
          const { x, y, width, height } = option.getBoundingClientRect();
          return [x, y, width, height];
        });
      const before = boxes();
      await waitFor(() => expect(names()).toEqual(["star"]));
      const star = options[4];
      // A cor da borda chega numa transição.
      await waitFor(() => {
        const { borderTopColor } = getComputedStyle(star);
        expect(colorContrast(borderTopColor, star)).toBeGreaterThan(3);
        expect(colorContrast(borderTopColor, picker)).toBeGreaterThan(3);
      });

      picker.select("moon");
      await waitFor(() => expect(names()).toEqual(["moon"]));
      await expect(boxes()).toEqual(before);
      picker.indicator = false;
      await waitFor(() => expect(names()).toEqual([]));
      await expect(boxes()).toEqual(before);
      picker.indicator = true;
      await waitFor(() => expect(names()).toEqual(["moon"]));
    }
  }
};

// name: a forma selecionada entra no FormData do formulário, e um reset devolve a inicial sem change.
export const InForm = {
  parameters: {
    docs: {
      description: {
        story:
          "`name` põe a forma selecionada no `FormData` do formulário e faz o `reset` devolver a inicial. Sem `name` o seletor fica fora do formulário."
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "grid gap-3";
    const picker = createPicker({ value: "circle" });
    picker.setAttribute("name", "forma");
    const reset = document.createElement("button");
    reset.type = "reset";
    reset.className = "justify-self-start rounded border px-3 py-1 text-sm";
    reset.textContent = "Restaurar";
    form.append(picker, reset);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const picker = form.querySelector("ark-shape-picker") as PickerEl;
    const data = () => new FormData(form);
    let changes = 0;
    picker.addEventListener("change", () => changes++);

    await expect(data().get("forma")).toBe("circle");
    await expect(picker.querySelector("input")).toBeNull();
    picker.select("star");
    await expect(data().get("forma")).toBe("star");
    await expect(changes).toBe(1);

    await userEvent.click(within(canvasElement).getByRole("button", { name: "Restaurar" }));
    await waitFor(() => expect(picker.value).toBe("circle"));
    await expect(data().get("forma")).toBe("circle");
    await expect(changes).toBe(1);

    picker.setAttribute("disabled", "");
    await expect(data().has("forma")).toBe(false);
    picker.removeAttribute("disabled");
    picker.removeAttribute("name");
    await expect(Array.from(data().keys())).toEqual([]);
  }
};
