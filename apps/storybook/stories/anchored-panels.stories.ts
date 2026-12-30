import { positionAnchored } from "@tooark/core";
import type { ArkCombobox, ArkDrawer, ArkMenu, ArkPopover, ArkTooltip } from "@tooark/web-components";
import { expect, userEvent, waitFor } from "storybook/test";

const meta = {
  title: "Core/AnchoredPanels",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "O que o `ark-menu` e o `ark-popover` têm em comum por serem ancorados num botão: seguem o botão que o app refaz, reabrem no mesmo clique que os fechou, fecham quando saem da página e abrem na largura do conteúdo perto da borda da janela. E o `positionAnchored`, que posiciona os painéis da biblioteca e os do app."
      }
    }
  }
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

type Panel = ArkMenu | ArkPopover;

const TAGS = ["ark-menu", "ark-popover"] as const;

const LONG = "Traduz endereços privados para um público na saída, sem aceitar conexões que venham de fora da rede.";

function createButton(id: string, text = "Ações"): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.textContent = text;
  return button;
}

/** Um menu ou um popover com o que se espera dele: itens, ou um texto e um link. */
function createPanel(tag: (typeof TAGS)[number], forId: string, text = "Editar"): Panel {
  const panel = document.createElement(tag);
  panel.setAttribute("for", forId);
  panel.innerHTML =
    tag === "ark-menu"
      ? `<ark-menu-item value="edit">${text}</ark-menu-item><ark-menu-item value="copy">Copiar</ark-menu-item>`
      : `<p>${text}</p><a href="#mais">Ver mais</a>`;
  return panel;
}

/** Um trecho de tela por componente: o botão numa célula própria, que o app pode refazer, e o painel fora dela. */
function createScreens(): HTMLElement {
  const wrap = document.createElement("div");
  wrap.style.padding = "1rem";
  for (const tag of TAGS) {
    const screen = document.createElement("div");
    screen.dataset.screen = tag;
    const cell = document.createElement("div");
    cell.append(createButton(`anchored-${tag}`));
    screen.append(cell, createPanel(tag, `anchored-${tag}`));
    wrap.append(screen);
  }
  return wrap;
}

const isOpen = (panel: Element): boolean => panel.matches(":popover-open");
const hasFocus = (panel: Element): boolean => panel.contains(document.activeElement);
const leftOf = (el: Element): string => `${Math.round(el.getBoundingClientRect().left)}px`;
const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function eventsOf(panel: Panel): string[] {
  const events: string[] = [];
  for (const name of ["ark-open", "ark-close"]) panel.addEventListener(name, () => events.push(name));
  return events;
}

// Salvar, buscar ou mudar de página redesenha a linha: o botão sai e entra outro com o mesmo id. O painel passa a ser
// dele, também se estava aberto na hora.
export const RecreatedTrigger = {
  render: createScreens,
  play: async ({ canvasElement }: Ctx) => {
    for (const tag of TAGS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const cell = panel.previousElementSibling as HTMLElement;
      const redraw = (): HTMLElement => {
        cell.replaceChildren(createButton(`anchored-${tag}`));
        return cell.firstElementChild as HTMLElement;
      };
      const second = redraw();
      await waitFor(() => expect(second).toHaveAttribute("aria-expanded", "false"));
      second.focus();
      second.click();
      await waitFor(() => expect(hasFocus(panel)).toBe(true));

      cell.style.paddingInlineStart = "7rem";
      const third = redraw();
      await waitFor(() => expect(third).toHaveAttribute("aria-expanded", "true"));
      await expect(panel.style.left).toBe(leftOf(third));
      panel.hide();
      await expect(document.activeElement).toBe(third);

      // Com outro id, o botão deixa de ser o gatilho, e o que chega com o id do `for` toma o lugar dele.
      third.id = "outro";
      await waitFor(() => expect(third).not.toHaveAttribute("aria-expanded"));
      cell.append(createButton(`anchored-${tag}`, "Outras ações"));
      await waitFor(() => expect(cell.lastElementChild).toHaveAttribute("aria-expanded", "false"));
    }
  }
};

// Um painel só para as ações de várias linhas. Com ele aberto na primeira, o clique na segunda faz o navegador fechá-lo
// ao soltar o botão do mouse, e o `toggle` que avisa isso só chega depois do `click` que pede para abrir. O clique
// sintético não fecha nada: quem faz a parte do navegador é o hidePopover().
export const OnePanelForManyButtons = {
  render: createScreens,
  play: async ({ canvasElement }: Ctx) => {
    for (const tag of TAGS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const events = eventsOf(panel);
      const second = createButton(`anchored-${tag}-2`, "Ações da segunda linha");
      second.style.marginInlineStart = "9rem";
      second.addEventListener("click", () => {
        panel.setAttribute("for", second.id);
        panel.show();
      });
      panel.before(second);

      canvasElement.querySelector<HTMLElement>(`#anchored-${tag}`)!.click();
      await waitFor(() => expect(hasFocus(panel)).toBe(true));
      panel.hidePopover();
      second.focus();
      second.click();
      await expect(isOpen(panel)).toBe(true);
      await waitFor(() => expect(hasFocus(panel)).toBe(true));
      await expect(panel.style.left).toBe(leftOf(second));
      await pause(50);
      await expect(isOpen(panel)).toBe(true);
      // Para o app o painel não chegou a fechar.
      await expect(events).toEqual(["ark-open"]);
      panel.hide();
      await expect(events).toEqual(["ark-open", "ark-close"]);

      // O inverso: aberto pelo navegador, e fechado antes de o componente saber.
      panel.showPopover();
      panel.hide();
      await expect(isOpen(panel)).toBe(false);
      await pause(50);
      await expect(isOpen(panel)).toBe(false);
      await expect(events).toEqual(["ark-open", "ark-close"]);
    }
  }
};

// Um roteador que guarda a tela (ou o <KeepAlive> do Vue) tira da página o trecho com o painel aberto e o devolve
// depois: ele avisa que fechou e volta fechado. Quem só muda de lugar segue aberto.
export const LeavesThePageOpen = {
  render: createScreens,
  play: async ({ canvasElement }: Ctx) => {
    for (const tag of TAGS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const screen = panel.parentElement!;
      const parent = screen.parentElement!;
      const events = eventsOf(panel);
      panel.show();
      await waitFor(() => expect(hasFocus(panel)).toBe(true));
      screen.remove();
      await waitFor(() => expect(events).toEqual(["ark-open", "ark-close"]));
      await expect(panel).not.toHaveAttribute("open");

      parent.append(screen);
      await pause(50);
      await expect(isOpen(panel)).toBe(false);
      await expect(hasFocus(panel)).toBe(false);

      panel.show();
      await waitFor(() => expect(hasFocus(panel)).toBe(true));
      parent.prepend(screen);
      await pause(50);
      await expect(isOpen(panel)).toBe(true);
      await expect(events.filter((name) => name === "ark-close")).toHaveLength(1);
      panel.hide();
    }
  }
};

// No canto direito de um cabeçalho, o painel abre na largura que o conteúdo pede, até 20rem, e desliza para a esquerda.
// Também quando o conteúdo entra depois de ele abrir: no `ark-open`, ou quando termina de carregar.
export const RoomNearTheRightEdge = {
  render: () => {
    const wrap = createScreens();
    for (const screen of wrap.children) (screen as HTMLElement).style.cssText = "display: flex; justify-content: end;";
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const viewport = document.documentElement.clientWidth;
    for (const tag of TAGS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const text = panel.firstElementChild!;
      const left = (): number => Number.parseFloat(panel.style.left);
      panel.addEventListener("ark-open", () => text.replaceChildren(LONG), { once: true });
      panel.show();
      const max = 20 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
      await waitFor(() => expect(panel.offsetWidth).toBe(max));
      await expect(left()).toBe(viewport - max - 8);

      text.replaceChildren("Oi");
      await waitFor(() => expect(left()).toBeGreaterThan(viewport - max));
      const narrow = panel.offsetWidth;
      await expect(left() + narrow).toBeLessThanOrEqual(viewport - 8);
      text.replaceChildren(LONG);
      await waitFor(() => expect(left()).toBe(viewport - max - 8));
      panel.hide();
    }
  }
};

// A lista do combobox usa a mesma função: aberta para cima, no fim da janela, não se solta do campo quando a busca a
// encurta.
export const ListThatShrinks = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position: fixed; bottom: 8px; left: 8px; width: 12rem;";
    const combobox = document.createElement("ark-combobox") as ArkCombobox;
    combobox.setAttribute("aria-label", "Cidade");
    combobox.options = ["Campinas", "Curitiba", "Recife", "Santos", "São Paulo", "Sorocaba"].map((name) => ({
      value: name,
      label: name
    }));
    wrap.append(combobox);
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const input = canvasElement.querySelector("input")!;
    const list = canvasElement.querySelector<HTMLElement>("[popover]")!;
    const gap = (): number => Math.round(input.getBoundingClientRect().top - list.getBoundingClientRect().bottom);
    input.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(isOpen(list)).toBe(true));
    await expect(list).toHaveAttribute("data-ark-side", "top");
    await expect(gap()).toBe(4);
    const tall = list.offsetHeight;
    await userEvent.type(input, "santos");
    await waitFor(() => expect(list.offsetHeight).toBeLessThan(tall));
    await waitFor(() => expect(gap()).toBe(4));
    await userEvent.keyboard("{Escape}");
  }
};

// Aberto pelo navegador, e não por show(), o painel já está no lugar antes da primeira pintura; e, fechado antes de o
// `toggle` avisar, para de seguir o botão.
export const OpenedByTheBrowser = {
  render: createScreens,
  play: async ({ canvasElement }: Ctx) => {
    for (const tag of TAGS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const trigger = canvasElement.querySelector(`#anchored-${tag}`)!;
      const events = eventsOf(panel);
      panel.showPopover();
      await Promise.resolve();
      expect(panel.style.left).toBe(leftOf(trigger));
      panel.hidePopover();
      await pause(50);
      await expect(events).toEqual([]);
      panel.style.left = "1px";
      window.dispatchEvent(new Event("resize"));
      await expect(panel.style.left).toBe("1px");

      panel.showPopover();
      await waitFor(() => expect(events).toEqual(["ark-open"]));
      await expect(panel).toHaveAttribute("open");
      panel.hide();
    }
  }
};

// Um painel do app sobre a Popover API, só com o tamanho dele: o `inset: 0` e a margem automática que o navegador dá a
// um [popover] não o tiram do lado do botão. A margem vai escrita aqui porque o preflight do Tailwind da página a zera.
export const PanelOfTheApp = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.padding = "1rem";
    const panel = document.createElement("div");
    panel.popover = "manual";
    panel.style.cssText = "width: 200px; height: 80px; margin: auto;";
    panel.textContent = "Painel do app";
    wrap.append(createButton("anchored-app"), panel);
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const trigger = canvasElement.querySelector("button")!;
    const panel = canvasElement.querySelector<HTMLElement>("[popover]")!;
    panel.showPopover();
    for (const dir of ["ltr", "rtl"]) {
      canvasElement.dir = dir;
      panel.dir = dir;
      const stop = positionAnchored(panel, trigger, { side: "bottom" });
      const anchor = trigger.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      await expect(Math.abs(box.top - anchor.bottom - 4)).toBeLessThanOrEqual(1);
      await expect(Math.abs(box.left - Number.parseFloat(panel.style.left))).toBeLessThanOrEqual(1);
      stop();
    }
    canvasElement.removeAttribute("dir");

    // O que o app escreveu no próprio elemento fica.
    panel.style.cssText = "right: 8px; margin: 0;";
    const stop = positionAnchored(panel, trigger);
    await expect([panel.style.right, panel.style.bottom]).toEqual(["8px", "auto"]);
    await expect(leftOf(panel)).toBe(leftOf(trigger));
    stop();
    panel.hidePopover();
  }
};

// O painel leva o foco ao primeiro controle, e o foco abre a dica com a gaveta ainda no começo da entrada: ela
// acompanha o botão até a gaveta parar.
export const FollowsAMovingAnchor = {
  render: () => {
    const drawer = document.createElement("ark-drawer");
    drawer.setAttribute("label", "Filtros");
    drawer.innerHTML = `<ark-tooltip content="Volta ao que veio de fábrica"><button type="button">Limpar</button></ark-tooltip>`;
    return drawer;
  },
  play: async ({ canvasElement }: Ctx) => {
    const drawer = canvasElement.querySelector<ArkDrawer>("ark-drawer")!;
    const tooltip = canvasElement.querySelector<ArkTooltip>("ark-tooltip")!;
    const bubble = tooltip.querySelector<HTMLElement>('[data-ark="tooltip-bubble"]')!;
    const center = (el: Element): number => {
      const box = el.getBoundingClientRect();
      return box.left + box.width / 2;
    };
    drawer.show();
    await waitFor(() => expect(tooltip.open).toBe(true));
    await expect(drawer.getAnimations()).not.toHaveLength(0);
    await waitFor(() => expect(drawer.getAnimations()).toHaveLength(0));
    const trigger = tooltip.querySelector("button")!;
    await waitFor(() => expect(Math.abs(center(bubble) - center(trigger))).toBeLessThanOrEqual(1));
    await expect(tooltip.open).toBe(true);
    drawer.close();
    await waitFor(() => expect(drawer.matches(":popover-open")).toBe(false));
  }
};

// Com a página ocupada no fim da entrada, o WebKit às vezes dá a animação como terminada e ainda responde o lugar em
// que a âncora estava. A cena repete essa resposta atrasada nos três motores: o painel se acerta no quadro seguinte.
export const AnchorReadLateAtTheEnd = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.padding = "1rem";
    const panel = document.createElement("div");
    panel.popover = "manual";
    panel.textContent = "Painel do app";
    wrap.append(createButton("anchored-late"), panel);
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const trigger = canvasElement.querySelector("button")!;
    const panel = canvasElement.querySelector<HTMLElement>("[popover]")!;
    const entry = trigger.animate([{ transform: "translateX(120px)" }, { transform: "none" }], 150);
    const read = (): DOMRect => Element.prototype.getBoundingClientRect.call(trigger);
    const before = read();
    let late = 0;
    trigger.getBoundingClientRect = () => (entry.playState === "running" || ++late > 1 ? read() : before);
    panel.showPopover();
    const stop = positionAnchored(panel, trigger);
    await waitFor(() => expect(late).toBeGreaterThan(0));
    await waitFor(() => expect(panel.style.left).toBe(`${Math.round(read().left)}px`));
    stop();
    panel.hidePopover();
  }
};
