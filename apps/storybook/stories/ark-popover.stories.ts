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

// O que recebe o foco ao abrir é a primeira parada de Tab do conteúdo, como no diálogo: nem um controle escondido, nem a
// opção que não está escolhida, nem o que está num trecho desabilitado.
const FIRST_STOPS: { html: string; stop: string }[] = [
  { html: '<ark-file-input label="Anexo"></ark-file-input>', stop: '[data-ark="file-input-button"]' },
  { html: '<ark-pagination total="50" page-size="10" page="1"></ark-pagination>', stop: '[aria-current="page"]' },
  { html: "<p hidden><button>Antes</button></p><button data-stop>Depois</button>", stop: "[data-stop]" },
  { html: "<p inert><button>Antes</button></p><button data-stop>Depois</button>", stop: "[data-stop]" },
  { html: "<fieldset disabled><input></fieldset><button data-stop>Depois</button>", stop: "[data-stop]" },
  {
    html: '<ark-radio-group label="Ambiente" value="b"><ark-radio value="a" label="A"></ark-radio><ark-radio value="b" label="B"></ark-radio></ark-radio-group>',
    stop: 'ark-radio[value="b"]'
  },
  {
    html: `<ark-color-swatches label="Cor" value="#0a0" colors='[{"name":"Azul","value":"#00f"},{"name":"Verde","value":"#0a0"}]'></ark-color-swatches>`,
    stop: '[aria-checked="true"]'
  },
  { html: '<ark-datepicker input label="Início"></ark-datepicker>', stop: "ark-datepicker input" },
  { html: "<details><summary data-stop>Mais</summary>Texto</details>", stop: "[data-stop]" }
];

export const FocusesTheFirstStop = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createGlossary(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    const link = popover.querySelector("a")!;
    for (const { html, stop } of FIRST_STOPS) {
      popover.innerHTML = html;
      await new Promise((resolve) => setTimeout(resolve, 0));
      popover.show();
      await waitFor(() => expect(popover.contains(document.activeElement)).toBe(true));
      await expect(document.activeElement?.closest(stop), html).not.toBeNull();
      popover.hide();
    }
    popover.replaceChildren(link);
  }
};

// O app escolhe quem recebe o foco: com `autofocus`, com focus() depois do show() ou no `ark-open`. O painel só o leva ao
// primeiro controle quando ninguém escolheu.
export const AppChoosesTheFocus = {
  render: () => {
    const wrap = createGlossary();
    wrap.querySelector("ark-popover")!.innerHTML =
      '<button type="button">Limpar</button> <input type="search" aria-label="Buscar">';
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    const clear = popover.querySelector("button")!;
    const search = popover.querySelector("input")!;
    const settled = async (expected: Element): Promise<void> => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      await expect(document.activeElement).toBe(expected);
      popover.hide();
    };

    popover.show();
    await settled(clear);

    popover.show();
    search.focus();
    await settled(search);

    popover.addEventListener("ark-open", () => search.focus(), { once: true });
    popover.show();
    await settled(search);

    search.autofocus = true;
    popover.show();
    await settled(search);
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
    await waitFor(() => expect(popover.open).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(document.activeElement).toBe(field);

    // Do gatilho para o painel: continua aberto.
    await userEvent.unhover(term);
    await userEvent.hover(popover);
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(popover.open).toBe(true);

    // Saindo dos dois, fecha, e o foco continua no campo.
    await userEvent.unhover(popover);
    await waitFor(() => expect(popover.open).toBe(false));
    await expect(document.activeElement).toBe(field);
  }
};

// Aberto pelo ponteiro, o painel ganha o foco com um clique no gatilho. O clique do mouse é fora do painel, e o navegador
// já o fechou quando o `click` chega; o sintético não fecha nada, e aqui o hidePopover() faz essa parte.
export const HoverThenClick = {
  render: () => createGlossary({ trigger: "hover" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const term = within(canvasElement).getByRole("button", { name: "NAT gateway" });
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    const events: string[] = [];
    popover.addEventListener("ark-open", () => events.push("open"));
    popover.addEventListener("ark-close", () => events.push("close"));
    await userEvent.hover(term);
    await waitFor(() => expect(popover.open).toBe(true));

    term.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    popover.hidePopover();
    term.click();
    const link = within(popover).getByRole("link", { name: "Ver a lição" });
    await waitFor(() => expect(document.activeElement).toBe(link));
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(popover.matches(":popover-open")).toBe(true);
    await expect(events).toEqual(["open"]);

    // Fechado com Esc, o Enter seguinte já abre.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popover.open).toBe(false));
    await expect(document.activeElement).toBe(term);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(document.activeElement).toBe(link));
    popover.hide();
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
