import type { ArkPopoverSide, ArkPopoverTrigger, ArkTheme } from "@tooark/core";
import type { ArkPopover } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkPopover",
  parameters: {
    docs: {
      description: {
        component:
          'Painel ancorado de conteúdo livre (um verbete de glossário com link): o host é o painel, aberto como `popover="auto"` (top layer, fecha com Esc e com clique fora), e o gatilho é o elemento de id `for`, que ganha `aria-expanded` e `aria-controls`. É um `role="dialog"` não modal: ao abrir, o foco vai para o primeiro focável do conteúdo (ou para o painel) e, ao fechar, volta ao gatilho. `side` escolhe o lado; `trigger="hover"` abre também com o ponteiro. Diferente do `ark-tooltip`, o conteúdo recebe foco; diferente do `ark-menu`, não é uma lista de itens. Emite `ark-open` e `ark-close`.'
      }
    }
  },
  argTypes: withDocs("ark-popover", {
    side: { control: "inline-radio", options: ["bottom", "top", "left", "right"] },
    trigger: { control: "inline-radio", options: ["click", "hover"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: { side: "bottom", trigger: "click", theme: "auto" }
};

export default meta;

type StoryArgs = { side: ArkPopoverSide; trigger: ArkPopoverTrigger; theme: ArkTheme };

// Um sufixo por chamada: na Docs todas as stories vivem na mesma página e `for` resolve pelo id do documento.
let glossarySeq = 0;

const createGlossary = (args: Partial<StoryArgs> = {}, id = "nat"): HTMLElement => {
  const wrap = document.createElement("p");
  wrap.className = "max-w-md text-sm";
  wrap.append("A sub-rede privada sai para a internet por um ");
  const term = document.createElement("button");
  term.type = "button";
  term.id = `termo-${id}-${++glossarySeq}`;
  term.className = "underline decoration-dotted";
  term.textContent = "NAT gateway";
  wrap.appendChild(term);
  wrap.append(", que fica numa sub-rede pública.");

  const popover = document.createElement("ark-popover");
  popover.setAttribute("for", term.id);
  popover.setAttribute("testid", "glossario");
  if (args.side) popover.setAttribute("side", args.side);
  if (args.trigger) popover.setAttribute("trigger", args.trigger);
  if (args.theme && args.theme !== "auto") popover.setAttribute("theme", args.theme);
  const text = document.createElement("p");
  text.textContent = "Traduz endereços privados para um público na saída, sem aceitar conexões de fora.";
  const link = document.createElement("a");
  link.href = "#licao-nat";
  link.textContent = "Ver a lição";
  popover.append(text, link);
  wrap.appendChild(popover);
  return wrap;
};

export const Playground = {
  render: (args: StoryArgs) => createGlossary(args)
};

// Clique abre, o foco vai para o link do conteúdo, Esc fecha e devolve o foco ao gatilho.
export const OpensMovesFocusAndReturns = {
  render: () => createGlossary(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const term = within(canvasElement).getByRole("button", { name: "NAT gateway" });
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    await expect(term).toHaveAttribute("aria-haspopup", "dialog");
    await expect(term).toHaveAttribute("aria-expanded", "false");
    await expect(term).toHaveAttribute("aria-controls", popover.id);

    const opened: string[] = [];
    popover.addEventListener("ark-open", () => opened.push("open"));
    popover.addEventListener("ark-close", () => opened.push("close"));

    await userEvent.click(term);
    await waitFor(() => expect(popover.matches(":popover-open")).toBe(true));
    await expect(popover).toHaveAttribute("open");
    await expect(term).toHaveAttribute("aria-expanded", "true");
    await expect(popover).toHaveAttribute("role", "dialog");
    await expect(popover).toHaveAccessibleName("NAT gateway");
    await waitFor(() =>
      expect(document.activeElement).toBe(within(popover).getByRole("link", { name: "Ver a lição" }))
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popover.matches(":popover-open")).toBe(false));
    await expect(document.activeElement).toBe(term);
    await expect(term).toHaveAttribute("aria-expanded", "false");
    await expect(opened).toEqual(["open", "close"]);
  }
};

// Clicar no gatilho com o painel aberto fecha (o pointerdown já fechou por light dismiss; o click não reabre).
export const TriggerClickToggles = {
  render: () => createGlossary(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const term = within(canvasElement).getByRole("button", { name: "NAT gateway" });
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    await userEvent.click(term);
    await waitFor(() => expect(popover.open).toBe(true));
    await userEvent.click(term);
    await waitFor(() => expect(popover.open).toBe(false));
    popover.open = true;
    await waitFor(() => expect(popover.matches(":popover-open")).toBe(true));
    popover.hide();
    await expect(popover.open).toBe(false);
  }
};

// trigger="hover": abre depois de uma pausa com o ponteiro no gatilho, sem tirar o foco de onde ele está, continua
// aberto com o ponteiro no painel e fecha quando o ponteiro sai dos dois, sem mexer no foco.
export const Hover = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-3";
    const field = document.createElement("ark-input");
    field.setAttribute("label", "Busca");
    field.style.maxWidth = "16rem";
    wrap.append(field, createGlossary({ trigger: "hover" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const field = within(canvasElement).getByRole("textbox", { name: "Busca" });
    const term = within(canvasElement).getByRole("button", { name: "NAT gateway" });
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    field.focus();
    await userEvent.hover(term);
    await waitFor(() => expect(popover.open).toBe(true), { timeout: 2000 });
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(document.activeElement).toBe(field);

    // Do gatilho para o painel: continua aberto.
    await userEvent.unhover(term);
    await userEvent.hover(popover);
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(popover.open).toBe(true);

    // Saindo dos dois, fecha, e o foco continua no campo.
    await userEvent.unhover(popover);
    await waitFor(() => expect(popover.open).toBe(false), { timeout: 2000 });
    await expect(document.activeElement).toBe(field);
  }
};

// label dá o nome do painel no lugar do gatilho; o painel começa aberto com `open` no HTML.
export const LabelAndOpenAttribute = {
  // Fora da Docs: aberto pelo atributo, o painel ficaria flutuando sobre a página inteira ao rolar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = createGlossary();
    const popover = wrap.querySelector("ark-popover")!;
    popover.setAttribute("label", "Verbete");
    popover.setAttribute("open", "");
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    await waitFor(() => expect(popover.matches(":popover-open")).toBe(true));
    await expect(popover).toHaveAccessibleName("Verbete");
    popover.hide();
  }
};

export const TestHooks = {
  render: () => createGlossary(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const popover = canvasElement.querySelector("ark-popover")!;
    await expect(popover).toHaveAttribute("data-ark", "popover");
    await expect(popover).toHaveAttribute("data-testid", "glossario");
  }
};
