import { toast } from "@tooark/core";
import type { ArkCombobox, ArkDatepicker, ArkDialog, ArkDrawer, ArkMenu } from "@tooark/web-components";
import { expect, userEvent, waitFor } from "storybook/test";
import { withMotionPreference } from "./motion-preference";

const meta = {
  title: "Core/PhoneScreen",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "fullscreen" }
};

export default meta;

/** O que o diálogo, a gaveta e a paleta têm em comum. */
type Panel = HTMLElement & { show(): void; close(): void };
type Side = "top" | "right" | "bottom" | "left";
type SafeArea = Record<Side, number>;

const SIDES: Side[] = ["top", "right", "bottom", "left"];

function mount(html: string): HTMLElement {
  const wrap = document.createElement("div");
  wrap.innerHTML = html;
  return wrap;
}

const viewport = (width: number, height: number) => ({
  globals: { viewport: { value: "story" } },
  parameters: {
    viewport: {
      options: { story: { name: `${width} × ${height}`, styles: { width: `${width}px`, height: `${height}px` } } }
    }
  }
});

const isShown = (panel: Element): boolean => panel.getAttribute("data-ark-state") === "open";
const closed = (panel: Element) => waitFor(() => expect(panel).not.toHaveAttribute("data-ark-state"));
const still = (el: Element) => waitFor(() => expect(el.getAnimations({ subtree: true }).length).toBe(0));

/** Abre um painel e espera a entrada acabar. */
async function show(panel: Panel): Promise<void> {
  panel.show();
  await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
  await still(panel);
}

// --- Área segura ---

/** Escreve a área segura na raiz, como o app faz com `env(safe-area-inset-*)`. */
function setSafeArea(area: Partial<Record<Side, string>>): void {
  for (const side of SIDES) {
    const name = `--ark-safe-area-${side}`;
    if (area[side]) document.documentElement.style.setProperty(name, area[side]);
    else document.documentElement.style.removeProperty(name);
  }
}

/** Quanto falta para o elemento chegar a cada borda da área segura; negativo é o que passou dela. */
function room(el: Element, area: SafeArea): SafeArea {
  const rect = el.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  return {
    top: rect.top - area.top,
    right: clientWidth - area.right - rect.right,
    bottom: clientHeight - area.bottom - rect.bottom,
    left: rect.left - area.left
  };
}

async function expectInside(el: Element, area: SafeArea, what: string, margin = 0): Promise<void> {
  const free = room(el, area);
  for (const side of SIDES) {
    // Meio pixel para o arredondamento da posição.
    await expect(free[side], `${what}, ${side}`).toBeGreaterThanOrEqual(margin - 0.5);
  }
}

const FIELDS = Array.from({ length: 12 }, (_, index) => `<ark-input label="Campo ${index + 1}"></ark-input>`).join("");
const FOOTER = `<div slot="footer"><ark-button variant="outline">Cancelar</ark-button><ark-button>Salvar</ark-button></div>`;
const ACTIONS = `<div slot="actions"><ark-button size="xs" variant="ghost">Limpar</ark-button></div>`;

const SCREEN = `
  <ark-dialog label="Comum">${FIELDS}${FOOTER}</ark-dialog>
  <ark-dialog label="Com medidas" width="2000" height="2000">${FIELDS}${FOOTER}</ark-dialog>
  <ark-dialog label="Tela inteira" size="full">${FIELDS}${FOOTER}</ark-dialog>
  <ark-dialog aria-label="Só o corpo" size="full" no-close-button><button type="button">Primeiro</button></ark-dialog>
  ${["left", "right", "top", "bottom"]
    .map(
      (side) => `
        <ark-drawer side="${side}" label="Filtros">${FIELDS}${FOOTER}</ark-drawer>
        <ark-drawer side="${side}" size="100%" label="Filtros, com ações">${FIELDS}${FOOTER}${ACTIONS}</ark-drawer>
        <ark-drawer side="${side}" aria-label="Só o corpo" no-close-button><button type="button">Primeiro</button></ark-drawer>`
    )
    .join("")}
  <ark-nav variant="tabbar" label="Principal" style="position: fixed; inset: auto 0 0">
    <ark-nav-item variant="tabbar" href="#a" current>Início</ark-nav-item>
    <ark-nav-item variant="tabbar" href="#b">Pedidos</ark-nav-item>
    <ark-nav-item variant="tabbar" href="#c">Conta</ark-nav-item>
  </ark-nav>
  <ark-toaster duration="0" position="bottom-right"></ark-toaster>
  <ark-menu aria-label="Ações">${Array.from({ length: 30 }, (_, index) => `<ark-menu-item value="${index}">Ação ${index + 1}</ark-menu-item>`).join("")}</ark-menu>
  <ark-menu aria-label="Curto"><ark-menu-item value="a">Editar</ark-menu-item><ark-menu-item value="b">Excluir</ark-menu-item></ark-menu>`;

async function expectScreenInside(canvasElement: HTMLElement, area: SafeArea): Promise<void> {
  const { clientWidth, clientHeight } = document.documentElement;
  setSafeArea({ top: `${area.top}px`, right: `${area.right}px`, bottom: `${area.bottom}px`, left: `${area.left}px` });
  // Aqui só importam as medidas: sem as animações, a cena não espera os quadros delas.
  await withMotionPreference(async (setReduced) => {
    setReduced(true);
    // Diálogos e gavetas: o título, o fechar, os botões do rodapé e das ações, e o corpo de quem não tem faixas.
    for (const panel of canvasElement.querySelectorAll<Panel>("ark-dialog, ark-drawer")) {
      const what = [panel.localName, panel.getAttribute("side"), panel.getAttribute("label") ?? "só o corpo"].join(" ");
      await show(panel);
      const box = panel.getBoundingClientRect();
      const full = panel.getAttribute("size") === "full";
      if (panel.localName === "ark-dialog" && !full) {
        // O diálogo comum fica inteiro dentro dela, com a margem de sempre.
        await expectInside(panel, area, what, 16);
      } else {
        // O fundo vai até as bordas em que o painel encosta, sem faixa da página por trás do recorte.
        const side = panel.getAttribute("side");
        if (side !== "bottom") await expect(box.top, what).toBeCloseTo(0, 0);
        if (side !== "top") await expect(box.bottom, what).toBeCloseTo(clientHeight, 0);
        if (side !== "right") await expect(box.left, what).toBeCloseTo(0, 0);
        if (side !== "left") await expect(box.right, what).toBeCloseTo(clientWidth, 0);
      }
      for (const [part, selector] of [
        ["título", '[data-ark="dialog-title"], [data-ark="drawer-title"]'],
        ["fechar", '[data-ark="dialog-close"], [data-ark="drawer-close"]'],
        ["ações", ':scope > [slot="actions"] > *'],
        ["rodapé", ':scope > [slot="footer"] > *'],
        ["corpo", ":scope > button"]
      ]) {
        for (const el of panel.querySelectorAll(selector)) await expectInside(el, area, `${what}: ${part}`);
      }
      const actions = panel.querySelector(':scope > [slot="actions"]');
      if (actions) {
        // Na linha do título, como sem a área segura.
        const line = panel.querySelector('[data-ark="drawer-title"]')!.getBoundingClientRect();
        const { top, height } = actions.getBoundingClientRect();
        await expect(top + height / 2, `${what}: ações na linha do título`).toBeCloseTo(line.top + line.height / 2, 0);
      }
      panel.close();
      await closed(panel);
    }

    // Barra de abas: o fundo chega à borda da tela, os itens não.
    const nav = canvasElement.querySelector("ark-nav")!;
    await expect(nav.getBoundingClientRect().bottom).toBeCloseTo(clientHeight, 0);
    for (const item of nav.querySelectorAll("ark-nav-item")) await expectInside(item, area, "item da barra");

    // Avisos, nos quatro cantos.
    const toaster = canvasElement.querySelector("ark-toaster")!;
    for (const position of ["bottom-right", "bottom-left", "top-right", "top-left"]) {
      toaster.setAttribute("position", position);
      toast.success("Pedido salvo.", { duration: 0 });
      const card = await waitFor(() => {
        const found = toaster.querySelector("[data-toast-id]");
        expect(found).not.toBeNull();
        return found as HTMLElement;
      });
      await still(card);
      await expectInside(card, area, `aviso ${position}`, 16);
      toast.dismiss();
      await waitFor(() => expect(toaster.querySelector("[data-toast-id]")).toBeNull());
    }

    // Menus: abertos num canto da tela, param a 8 px da área segura; o comprido rola por dentro.
    for (const menu of canvasElement.querySelectorAll<ArkMenu>("ark-menu")) {
      for (const [x, y] of [
        [0, 0],
        [clientWidth, clientHeight]
      ]) {
        menu.openAt(x, y);
        await waitFor(() => expect(menu.matches(":popover-open")).toBe(true));
        await still(menu);
        await expectInside(menu, area, `menu ${menu.getAttribute("aria-label")} em ${x}, ${y}`, 8);
        menu.hide();
        await waitFor(() => expect(menu.matches(":popover-open")).toBe(false));
      }
    }
  }).finally(() => setSafeArea({}));
}

// iPhone em pé, com o app em tela inteira: o recorte em cima, a barra de gestos embaixo.
export const SafeAreaUpright = {
  ...viewport(390, 664),
  render: () => mount(SCREEN),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) =>
    expectScreenInside(canvasElement, { top: 47, right: 0, bottom: 34, left: 0 })
};

// Deitado: o recorte fica num dos lados, e o iPhone reserva os dois.
export const SafeAreaSideways = {
  ...viewport(750, 342),
  render: () => mount(SCREEN),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) =>
    expectScreenInside(canvasElement, { top: 0, right: 47, bottom: 21, left: 47 })
};

// As quatro propriedades são registradas como comprimento. O navegador de mesa responde 0 a `env(safe-area-inset-*)`, o
// mesmo que sem elas: um nome que não existe, com um valor reserva, prova que um `env()` passa por elas e chega em px a
// quem as lê por script. Sem a variável, as medidas são as de sempre.
export const SafeAreaTakesEnv = {
  ...viewport(390, 664),
  render: () =>
    mount(`<ark-dialog label="Tela inteira" size="full">${FIELDS}${FOOTER}</ark-dialog><ark-menu aria-label="Ações">
      <ark-menu-item value="a">Editar</ark-menu-item></ark-menu>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
    const menu = canvasElement.querySelector<ArkMenu>("ark-menu")!;
    const read = (el: Element, side: Side) => getComputedStyle(el).getPropertyValue(`--ark-safe-area-${side}`);
    const header = () => getComputedStyle(dialog.querySelector('[data-ark="dialog-header"]')!).paddingTop;

    for (const side of SIDES) await expect(read(canvasElement, side)).toBe("0px");
    await show(dialog);
    await expect(header()).toBe("24px");
    menu.openAt(0, 0);
    await waitFor(() => expect(menu.style.top).toBe("8px"));

    try {
      setSafeArea({ top: "env(ark-nao-existe, 40px)", left: "max(env(ark-nao-existe, 12px), 1rem)" });
      await expect(read(canvasElement, "top")).toBe("40px");
      await expect(read(canvasElement, "left")).toBe("16px");
      await expect(header()).toBe("48px");
      // O menu já aberto volta a se posicionar quando a tela gira.
      window.dispatchEvent(new Event("resize"));
      await waitFor(() => expect([menu.style.top, menu.style.left]).toEqual(["48px", "24px"]));
    } finally {
      setSafeArea({});
    }
    menu.hide();
    dialog.close();
    await closed(dialog);
  }
};

// --- Toques rápidos ---

// Dois toques seguidos num botão (as setas do mês) não aproximam a página no iPhone. O que arrasta com o dedo mantém o
// seu: a alça de uma linha não rola a página, a trilha do slider rola só na vertical.
export const QuickTapsDoNotZoom = {
  render: () =>
    mount(`
      <ark-button>Mais</ark-button> <ark-button href="#x">Abrir</ark-button> <ark-toggle>Negrito</ark-toggle>
      <ark-nav label="Principal" collapsible><ark-nav-item href="#a" label="Início"></ark-nav-item></ark-nav>
      <ark-calendar value="2026-12-30"></ark-calendar>
      <ark-pagination total="90" page-size="10"></ark-pagination>
      <ark-data-view label="Pessoas" reorderable columns='[{"key":"name","label":"Nome"}]' rows='[{"id":1,"name":"Ana"}]'>
      </ark-data-view>
      <ark-slider label="Volume"></ark-slider>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const action = (el: Element) => getComputedStyle(el).touchAction;
    const handle = canvasElement.querySelector('[data-ark="data-view-handle"]')!;
    await expect(action(handle)).toBe("none");
    await expect(action(canvasElement.querySelector('[data-ark="slider-track"]')!)).toBe("pan-y");
    const buttons = Array.from(canvasElement.querySelectorAll("ark-button, ark-toggle, ark-nav-item, button")).filter(
      (el) => el !== handle
    );
    await expect(buttons.length).toBeGreaterThan(50);
    for (const el of buttons) await expect(action(el), el.outerHTML.slice(0, 90)).toBe("manipulation");
  }
};

// --- O Voltar do Android ---

const real = async () => (await import("vitest/browser")).userEvent;

/** A tecla que faltaria para o navegador saber que há uma pessoa ali. O foco tem de estar num botão, que a ignora. */
const gesture = async (): Promise<void> => (await real()).keyboard("x");

/**
 * Aperta o Voltar. Ele não existe no computador, mas para o navegador é um pedido de fechar, o mesmo que o Esc faz
 * quando ninguém cancela a tecla: aqui é um Esc de verdade que nenhum código da página vê.
 */
type PressBack = () => Promise<void>;

/**
 * Roda a cena com o Voltar, sem as animações, salvo com `animated`. Só na suíte: a tela da Storybook não tem o teclado
 * de verdade.
 */
async function withBack(run: (back: PressBack) => Promise<void>, animated = false): Promise<void> {
  if (!("__vitest_browser__" in globalThis) || !("CloseWatcher" in window)) return;
  let hidden = false;
  const hide = (event: KeyboardEvent): void => {
    if (hidden && event.isTrusted && event.key === "Escape") event.stopImmediatePropagation();
  };
  // Antes de abrir qualquer painel, para rodar antes do listener dele.
  window.addEventListener("keydown", hide, true);
  const back = async () => {
    hidden = true;
    await (await real()).keyboard("{Escape}");
    hidden = false;
  };
  await withMotionPreference(async (setReduced) => {
    setReduced(!animated);
    await run(back);
  }).finally(() => window.removeEventListener("keydown", hide, true));
}

/** Uma vigia por baixo de tudo: conta os pedidos de fechar que nenhum painel quis, os que sairiam da página. */
function watchPage(): { left: () => number } {
  let count = 0;
  const { CloseWatcher } = window as unknown as { CloseWatcher: new () => { onclose: (() => void) | null } };
  new CloseWatcher().onclose = () => {
    count++;
  };
  return { left: () => count };
}

const openWith = async (opener: HTMLElement, panel: Panel): Promise<void> => {
  opener.focus();
  await gesture();
  panel.show();
  await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
};

// O Voltar fecha o painel e devolve o foco a quem o abriu; o seguinte já é da página. Sem o atributo, com `persistent`
// e na gaveta no fluxo, ele é da página desde o primeiro. Os atributos valem também quando mudam com o painel aberto.
export const BackClosesThePanel = {
  render: () =>
    mount(`
      <button type="button">Abrir</button>
      <ark-dialog label="Editar" close-on-back><ark-input label="Nome"></ark-input></ark-dialog>
      <ark-drawer label="Filtros" close-on-back><ark-input label="Nome"></ark-input></ark-drawer>
      <ark-command-palette label="Comandos" close-on-back><ark-command-item value="a">Abrir</ark-command-item></ark-command-palette>
      <ark-drawer label="Console" mode="inline" close-on-back><button type="button">Limpar</button></ark-drawer>`),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) =>
    withBack(async (back) => {
      const opener = canvasElement.querySelector("button")!;
      const panels = Array.from(canvasElement.querySelectorAll<Panel>("[close-on-back]"));
      const inline = panels.pop() as ArkDrawer;
      const reasons: string[] = [];
      canvasElement.addEventListener("ark-close", (event) => {
        reasons.push((event as CustomEvent<{ reason?: string } | null>).detail?.reason ?? "");
      });

      for (const panel of panels) {
        const palette = panel.localName === "ark-command-palette";
        reasons.length = 0;
        const page = watchPage();
        await openWith(opener, panel);
        await back();
        await closed(panel);
        await expect(reasons, panel.localName).toEqual([palette ? "" : "escape"]);
        await waitFor(() => expect(opener).toHaveFocus());
        await expect(page.left(), panel.localName).toBe(0);
        await back();
        await expect(page.left(), `${panel.localName}, já fechado`).toBe(1);

        for (const change of palette ? ["close-on-back"] : ["close-on-back", "persistent"]) {
          const label = `${panel.localName}, ${change}`;
          const wants = change === "close-on-back";
          const untouched = watchPage();
          await openWith(opener, panel);
          panel.toggleAttribute(change, !wants);
          await back();
          await expect(isShown(panel), label).toBe(true);
          await expect(untouched.left(), label).toBe(1);
          panel.toggleAttribute(change, wants);
          await back();
          await closed(panel);
        }
      }

      const page = watchPage();
      opener.focus();
      await gesture();
      inline.show();
      await waitFor(() => expect(inline.getAnimations().length).toBe(0));
      await back();
      await expect(isShown(inline)).toBe(true);
      await expect(page.left()).toBe(1);
      inline.close();
      await closed(inline);
    })
};

// Um Voltar, uma camada. O navegador junta num pedido só as vigias que nascem sem um gesto da pessoa entre elas, e o
// diálogo que o app abre por cima do outro sem um clique novo fecharia os dois. Com um painel sem o atributo por cima,
// o Voltar é da página: o de baixo não fecha por trás dele.
export const BackClosesOnePanelAtATime = {
  render: () =>
    mount(`
      <button type="button">Abrir</button>
      <ark-drawer label="Pedido" close-on-back><button type="button">Excluir</button></ark-drawer>
      <ark-dialog label="Excluir o pedido?" close-on-back><button type="button">Sim</button></ark-dialog>`),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) =>
    withBack(async (back) => {
      const drawer = canvasElement.querySelector<ArkDrawer>("ark-drawer")!;
      const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
      await openWith(canvasElement.querySelector("button")!, drawer);
      dialog.show();
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
      await back();
      await closed(dialog);
      await expect(isShown(drawer)).toBe(true);

      dialog.removeAttribute("close-on-back");
      dialog.show();
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
      await back();
      await expect([isShown(dialog), isShown(drawer)]).toEqual([true, true]);
      dialog.close();
      await closed(dialog);

      await back();
      await closed(drawer);
    })
};

// O que está aberto dentro do painel fecha antes dele: o calendário de um campo de data e a lista de um ark-combobox,
// que não têm vigia própria, e um menu, que o navegador fecha. Uma dica não conta.
export const BackClosesWhatIsInsideFirst = {
  render: () =>
    mount(`
      <button type="button">Abrir</button>
      <ark-dialog label="Agendar" close-on-back lang="pt">
        <ark-datepicker input label="Dia"></ark-datepicker>
        <ark-combobox label="Cidade" options='["Recife","Olinda"]'></ark-combobox>
        <button type="button" id="ps-more">Mais</button>
        <ark-menu for="ps-more" aria-label="Mais"><ark-menu-item value="a">Duplicar</ark-menu-item></ark-menu>
        <ark-tooltip content="Copiar"><button type="button" data-copy>Copiar</button></ark-tooltip>
      </ark-dialog>`),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) =>
    withBack(async (back) => {
      const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
      const picker = dialog.querySelector<ArkDatepicker>("ark-datepicker")!;
      const combobox = dialog.querySelector<ArkCombobox>("ark-combobox")!;
      const menu = dialog.querySelector<ArkMenu>("ark-menu")!;
      const more = dialog.querySelector<HTMLElement>("#ps-more")!;
      const opened = () => dialog.querySelectorAll(":popover-open").length;
      await openWith(canvasElement.querySelector("button")!, dialog);

      for (const [what, open] of [
        ["calendário", () => userEvent.click(picker.querySelector('[data-ark="datepicker-toggle"]')!)],
        ["lista", () => userEvent.click(combobox.querySelector('[data-ark="combobox-toggle"]')!)],
        [
          "menu",
          async () => {
            more.focus();
            await gesture();
            menu.show();
          }
        ]
      ] as [string, () => Promise<void>][]) {
        await open();
        await waitFor(() => expect(opened(), what).toBe(1));
        await back();
        await waitFor(() => expect(opened(), what).toBe(0));
        await expect(isShown(dialog), what).toBe(true);
      }

      dialog.querySelector<HTMLElement>("[data-copy]")!.focus();
      await waitFor(() => expect(opened()).toBe(1));
      await back();
      await closed(dialog);

      // Dois seguidos, sem esperar a saída do calendário acabar.
      await openWith(canvasElement.querySelector("button")!, dialog);
      await userEvent.click(picker.querySelector('[data-ark="datepicker-toggle"]')!);
      await waitFor(() => expect(opened()).toBe(1));
      await back();
      await back();
      await closed(dialog);
    }, true)
};

// O popover de onde um segundo painel foi aberto continua por cima do primeiro: fechado o segundo, o Voltar é do
// popover, e só depois do primeiro. Vale também para um popover do app, que só o navegador sabe fechar.
export const BackFollowsTheOrderOnScreen = {
  render: () =>
    mount(`
      <button type="button">Abrir</button>
      <ark-drawer label="Pedido" close-on-back>
        <button type="button" id="ps-info">Detalhes</button>
        <ark-popover for="ps-info"><button type="button">Excluir</button></ark-popover>
        <div popover><button type="button" autofocus>Excluir</button></div>
      </ark-drawer>
      <ark-dialog label="Excluir o pedido?" close-on-back><button type="button">Sim</button></ark-dialog>`),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) =>
    withBack(async (back) => {
      const drawer = canvasElement.querySelector<ArkDrawer>("ark-drawer")!;
      const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
      for (const popover of drawer.querySelectorAll<HTMLElement>("[popover]")) {
        const isOpen = () => [isShown(drawer), popover.matches(":popover-open"), isShown(dialog)];
        await openWith(canvasElement.querySelector("button")!, drawer);
        await gesture();
        popover.showPopover();
        await waitFor(() => expect(popover.contains(document.activeElement)).toBe(true));
        await gesture();
        dialog.show();
        await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

        await back();
        await waitFor(() => expect(isOpen(), popover.localName).toEqual([true, true, false]));
        await back();
        await waitFor(() => expect(isOpen(), popover.localName).toEqual([true, false, false]));
        await back();
        await waitFor(() => expect(isOpen(), popover.localName).toEqual([false, false, false]));
        await closed(drawer);
      }
    })
};

// O Esc não muda com o atributo. O navegador também o entrega às vigias quando ninguém o cancela, e o calendário que o
// usa para fechar só para a propagação: o diálogo fecharia junto. E um painel que sai da página aberto, ou que o app
// esconde com a parte da página em que está, não fica com o Voltar dela.
export const BackLeavesTheRestAlone = {
  render: () =>
    mount(`
      <button type="button">Abrir</button>
      <div>
        <ark-dialog label="Agendar" close-on-back lang="pt"><ark-datepicker input label="Dia"></ark-datepicker></ark-dialog>
      </div>`),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) =>
    withBack(async (back) => {
      const opener = canvasElement.querySelector("button")!;
      const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
      const view = dialog.parentElement!;
      const calendar = () => dialog.querySelector(":popover-open");
      await openWith(opener, dialog);
      await userEvent.click(dialog.querySelector('[data-ark="datepicker-toggle"]')!);
      await waitFor(() => expect(calendar()).not.toBeNull());
      await (await real()).keyboard("{Escape}");
      await waitFor(() => expect(calendar()).toBeNull());
      await expect(isShown(dialog)).toBe(true);
      // Depois do Esc, o Voltar continua do diálogo.
      await back();
      await closed(dialog);

      const hidden = watchPage();
      await openWith(opener, dialog);
      view.hidden = true;
      await waitFor(() => expect(document.documentElement).not.toHaveAttribute("data-ark-modal"));
      await back();
      await expect(isShown(dialog)).toBe(true);
      await expect(hidden.left()).toBe(1);
      view.hidden = false;
      await waitFor(() => expect(document.documentElement).toHaveAttribute("data-ark-modal"));
      await back();
      await closed(dialog);

      const removed = watchPage();
      await openWith(opener, dialog);
      dialog.remove();
      await back();
      await expect(removed.left()).toBe(1);
      dialog.removeAttribute("open");
      view.append(dialog);
    })
};
