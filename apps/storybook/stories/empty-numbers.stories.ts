import type { ArkCommandPalette, ArkCopyButton } from "@tooark/web-components";
import { expect, spyOn } from "storybook/test";

// `Number("")` é 0. Um atributo numérico vazio, o que um template de servidor escreve quando o valor falta, deixava a
// agenda com uma hora só e a busca da paleta sem espera. Ele vale como ausente. (O ark-slider tem a story dele.)
const meta = {
  title: "Core/Empty Numbers",
  // Só teste: roda na suíte, mas fica fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" }
};

export default meta;

const slots = (scheduler: HTMLElement): number => scheduler.querySelectorAll('[data-ark="scheduler-slot"]').length;

/** Quanto a dica espera para abrir quando o ponteiro chega ao gatilho; `[]` se ela abre na hora. */
const hoverDelay = (tooltip: HTMLElement): unknown[] => {
  const timers = spyOn(window, "setTimeout");
  try {
    tooltip.firstElementChild?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    return timers.mock.calls.map(([, delay]) => delay);
  } finally {
    timers.mockRestore();
  }
};

type Case = {
  tag: string;
  attrs: Record<string, string>;
  /** O atributo numérico, e um valor que não é o padrão. */
  name: string;
  other: string;
  /** O que o atributo muda no componente. */
  read: (el: HTMLElement) => unknown;
};

const DAY = { view: "day", date: "2026-03-10", lang: "pt" };

const CASES: Case[] = [
  { tag: "ark-scheduler", attrs: DAY, name: "hour-start", other: "8", read: slots },
  { tag: "ark-scheduler", attrs: DAY, name: "hour-end", other: "18", read: slots },
  { tag: "ark-scheduler", attrs: DAY, name: "slot-minutes", other: "30", read: slots },
  { tag: "ark-tooltip", attrs: { content: "Dica" }, name: "delay", other: "50", read: hoverDelay },
  {
    tag: "ark-command-palette",
    attrs: { label: "Comandos" },
    name: "query-delay",
    other: "10",
    read: (el) => (el as ArkCommandPalette).queryDelay
  },
  {
    tag: "ark-copy-button",
    attrs: { value: "a" },
    name: "feedback-ms",
    other: "300",
    read: (el) => (el as ArkCopyButton).feedbackMs
  }
];

export const CountAsAbsent = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scene = canvasElement.firstElementChild as HTMLElement;
    for (const { tag, attrs, name, other, read } of CASES) {
      const readWith = (value: string | null): unknown => {
        const el = document.createElement(tag);
        for (const [attr, text] of Object.entries(attrs)) el.setAttribute(attr, text);
        if (value !== null) el.setAttribute(name, value);
        if (tag === "ark-tooltip") {
          const trigger = document.createElement("button");
          trigger.textContent = "Gatilho";
          el.append(trigger);
        }
        scene.replaceChildren(el);
        return read(el);
      };
      const absent = readWith(null);
      await expect(readWith(other), `${tag} ${name}="${other}"`).not.toEqual(absent);
      await expect(readWith(""), `${tag} ${name}=""`).toEqual(absent);
    }
    scene.replaceChildren();
  }
};
