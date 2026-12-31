import { announce, isScrollLocked, toast, trapFocus } from "@tooark/core";
import type { ArkButton, ArkDialog, ArkFileInput, ArkMenu, ArkPopover } from "@tooark/web-components";
import type { ArkWysiwygEditor } from "@tooark/wysiwyg";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

const meta = {
  title: "Core/OverlayPanels",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" }
};

export default meta;

/** O que o diálogo, a gaveta e a paleta têm em comum. */
type Panel = HTMLElement & { show(): void; close(): void };
/** O que a cena do editor de código usa dele. */
type CodeEditor = HTMLElement & { completions: { label: string }[] };

const PANELS = ["ark-dialog", "ark-drawer", "ark-command-palette"];

function mount(html: string): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "grid justify-items-start gap-3";
  wrap.innerHTML = html;
  return wrap;
}

const isOpen = (el: Element): boolean => el.matches(":popover-open");
const isShown = (panel: Element): boolean => panel.getAttribute("data-ark-state") === "open";
const closed = (panel: Element) => waitFor(() => expect(panel).not.toHaveAttribute("data-ark-state"));
const hasFocus = (panel: Element) => waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));

// Quem fecha um popover com o Esc, e quem rola o painel até o campo do Tab, é o navegador, que ignora as teclas feitas
// pelo `userEvent` da Storybook. Estas são as de verdade, pelo Playwright.
const real = async () => (await import("vitest/browser")).userEvent;
const pressEscape = async (): Promise<void> => (await real()).keyboard("{Escape}");

// --- De quem é o Esc ---

// Um Esc por camada: com um popover aberto por cima do painel, o navegador fecha o popover, e só o Esc seguinte é do
// painel. Vale para o popover do próprio app e para o `ark-popover` por hover, que deixam o foco onde ele está, e com o
// painel `persistent`, que não fecha com o Esc.
export const EscapeClosesWhatIsOnTop = {
  render: () =>
    mount(
      PANELS.map(
        (tag) => `
          <${tag} label="Editar">
            <input aria-label="Nome" autofocus>
            <button type="button" id="op-term-${tag}">Termo</button>
            <ark-popover for="op-term-${tag}" trigger="hover">O que o termo quer dizer</ark-popover>
            <div popover>Dica do app</div>
          </${tag}>`
      ).join("")
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const tag of PANELS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const hover = panel.querySelector<ArkPopover>("ark-popover")!;
      const native = panel.querySelector<HTMLElement>("div[popover]")!;
      panel.show();
      await hasFocus(panel);

      await userEvent.hover(panel.querySelector("button[id]")!);
      await waitFor(() => expect(isOpen(hover)).toBe(true));
      await pressEscape();
      await waitFor(() => expect(isOpen(hover)).toBe(false));
      await expect(isShown(panel), `${tag}, com um ark-popover por cima`).toBe(true);

      if (tag !== "ark-command-palette") panel.setAttribute("persistent", "");
      native.showPopover();
      await pressEscape();
      await waitFor(() => expect(isOpen(native)).toBe(false));
      await expect(isShown(panel), `${tag}, com um popover do app por cima`).toBe(true);

      panel.removeAttribute("persistent");
      await pressEscape();
      await closed(panel);
    }
  }
};

// O popover de onde o painel foi aberto fica embaixo dele: o Esc fecha o painel e devolve o foco ao botão, e o seguinte
// fecha o popover. Também com o foco solto no body, quando é o trap que entrega a tecla ao painel. Um popover que fecha e
// abre de novo com o painel na tela passa a estar por cima.
export const EscapeSkipsThePopoverBelow = {
  render: () =>
    mount(`
      <button type="button" id="op-more">Mais</button>
      <ark-popover for="op-more"><button type="button" data-edit>Editar</button></ark-popover>
      <div popover>Dica do app</div>
      <ark-dialog label="Editar"><ark-input label="Nome"></ark-input></ark-dialog>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    const edit = canvasElement.querySelector<HTMLElement>("[data-edit]")!;
    const native = canvasElement.querySelector<HTMLElement>("div[popover]")!;
    const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
    edit.addEventListener("click", () => dialog.show());

    popover.show();
    for (const loose of [false, true]) {
      await waitFor(() => expect(edit).toHaveFocus());
      edit.click();
      await waitFor(() => expect(dialog.querySelector("input")).toHaveFocus());
      if (loose) dialog.querySelector("input")!.blur();
      await pressEscape();
      await closed(dialog);
      await expect(isOpen(popover), loose ? "foco no body" : "foco no campo").toBe(true);
    }
    await waitFor(() => expect(edit).toHaveFocus());
    await pressEscape();
    await waitFor(() => expect(isOpen(popover)).toBe(false));
    await expect(canvasElement.querySelector("#op-more")).toHaveFocus();

    native.showPopover();
    dialog.show();
    await hasFocus(dialog);
    native.hidePopover();
    native.showPopover();
    await pressEscape();
    await waitFor(() => expect(isOpen(native)).toBe(false));
    await expect(isShown(dialog)).toBe(true);
    dialog.close();
    await closed(dialog);
  }
};

// O Esc que um componente de dentro usou não é do painel: no editor de código ele fecha a lista de sugestões e a busca,
// num campo do app ele limpa o texto, e só o que ninguém usa fecha o painel.
export const EscapeUsedInside = {
  render: () => {
    const editor = `<ark-code-editor aria-label="Corpo" language="yaml" tab-indent="false"></ark-code-editor>`;
    return mount(`
      <ark-dialog label="Corpo">${editor}</ark-dialog>
      <ark-drawer label="Corpo">${editor}</ark-drawer>
      <ark-command-palette label="Comandos"><input aria-label="Filtro"></ark-command-palette>`);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const list = () => document.querySelector(".cm-tooltip-autocomplete");
    for (const editor of Array.from(canvasElement.querySelectorAll<CodeEditor>("ark-code-editor"))) {
      const panel = editor.closest<Panel>("ark-dialog, ark-drawer")!;
      const search = () => editor.querySelector(".cm-search");
      editor.completions = [{ label: "apiVersion" }];
      panel.show();
      await hasFocus(panel);
      await userEvent.click(editor.querySelector(".cm-content")!);
      await userEvent.keyboard("ap");
      await waitFor(() => expect(list()).not.toBeNull());
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(list()).toBeNull());
      await expect(isShown(panel), `${panel.localName}, lista`).toBe(true);

      await userEvent.keyboard("{Control>}f{/Control}");
      await waitFor(() => expect(search()).not.toBeNull());
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(search()).toBeNull());
      await expect(isShown(panel), `${panel.localName}, busca`).toBe(true);

      await userEvent.keyboard("{Escape}");
      await closed(panel);
    }

    const palette = canvasElement.querySelector<Panel>("ark-command-palette")!;
    const filter = palette.querySelector<HTMLInputElement>('input[aria-label="Filtro"]')!;
    filter.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !filter.value) return;
      event.preventDefault();
      filter.value = "";
    });
    palette.show();
    await hasFocus(palette);
    await userEvent.type(filter, "abc");
    await userEvent.keyboard("{Escape}");
    await expect(filter.value).toBe("");
    await expect(isShown(palette)).toBe(true);
    await userEvent.keyboard("{Escape}");
    await closed(palette);
  }
};

// O Esc dado no texto do editor rico fica livre quando nenhuma extensão o usa: fecha a paleta de cor aberta pelo mouse,
// que deixa o foco no texto, e depois o diálogo em volta, da biblioteca ou um `<dialog>` do app. O popover do link, com o
// foco dentro, também fecha sozinho.
export const EscapeInTheRichText = {
  render: () => {
    const editor = `<ark-wysiwyg-editor aria-label="Texto" toolbar="text-color,link" lang="pt"></ark-wysiwyg-editor>`;
    return mount(`<ark-dialog label="Nota">${editor}</ark-dialog><dialog aria-label="Nota nativa">${editor}</dialog>`);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const editor of Array.from(canvasElement.querySelectorAll<ArkWysiwygEditor>("ark-wysiwyg-editor"))) {
      const panel = editor.parentElement as Panel | HTMLDialogElement;
      if (panel instanceof HTMLDialogElement) panel.showModal();
      else panel.show();
      await hasFocus(panel);
      const text = within(editor).getByRole("textbox", { name: "Texto" });
      text.focus();
      for (const name of ["Cor do texto", "Link"]) {
        const button = within(editor).getByRole("button", { name });
        const popover = document.getElementById(button.getAttribute("popovertarget") ?? "")!;
        // Sem um gesto da pessoa depois do `<dialog>`, o Chromium junta o popover a ele, e um Esc fecharia os dois.
        await (await real()).keyboard("a");
        await userEvent.click(button);
        await waitFor(() => expect(isOpen(popover)).toBe(true));
        await waitFor(() => expect(text.contains(document.activeElement), name).toBe(name === "Cor do texto"));
        await pressEscape();
        await waitFor(() => expect(isOpen(popover)).toBe(false));
        await expect(panel, `${panel.localName}, ${name}`).toHaveAttribute("open");
      }
      text.focus();

      // Uma extensão que usa o Esc o recebe uma vez só, e o diálogo fica; o que ela deixa passar é do diálogo.
      let received = 0;
      editor.editor!.view.setProps({ handleKeyDown: (_view, event) => event.key === "Escape" && ++received === 1 });
      await pressEscape();
      await expect(received).toBe(1);
      await expect(panel, panel.localName).toHaveAttribute("open");
      await pressEscape();
      await waitFor(() => expect(panel).not.toHaveAttribute("open"));
      await expect(received).toBe(2);
    }
  }
};

// --- Para onde o foco volta ---

// O navegador leva o foco ao campo com `autofocus` assim que o painel aparece, e quem abriu é anotado antes disso: ao
// fechar, o foco volta ao botão, e ao segundo quando é ele que abre.
export const FocusReturnsPastAutofocus = {
  render: () => {
    const fields = `<ark-input label="Nome"></ark-input><ark-input label="Cargo" autofocus></ark-input>`;
    return mount(`
      <ark-button>Novo</ark-button>
      <ark-button>Editar</ark-button>
      <ark-dialog label="Pessoa">${fields}</ark-dialog>
      <ark-drawer label="Pessoa">${fields}</ark-drawer>`);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const openers = Array.from(canvasElement.querySelectorAll<ArkButton>("ark-button"));
    for (const panel of Array.from(canvasElement.querySelectorAll<Panel>("ark-dialog, ark-drawer"))) {
      for (const opener of openers) {
        opener.focus();
        panel.show();
        await waitFor(() => expect(within(panel).getByRole("textbox", { name: "Cargo" })).toHaveFocus());
        await userEvent.keyboard("{Escape}");
        await closed(panel);
        await expect(opener, `${panel.localName}, ${opener.textContent}`).toHaveFocus();
      }
    }
  }
};

// O item do menu que abriu o painel já sumiu quando o painel fecha, assim como o botão de um popover que fechou por baixo
// dele: o foco segue para o gatilho ou, no menu de contexto, para quem o tinha antes. Se o `for` mudou com o menu ou o
// popover aberto, o gatilho é o novo.
export const FocusReturnsThroughAMenuOrPopover = {
  render: () => {
    const items = `
      <ark-menu-item value="ark-dialog">Renomear</ark-menu-item>
      <ark-menu-item value="ark-drawer">Detalhes</ark-menu-item>`;
    return mount(`
      <ark-button id="op-actions">Ações</ark-button>
      <ark-menu for="op-actions">${items}</ark-menu>
      <button type="button" id="op-row">Linha 1</button>
      <ark-menu>${items}</ark-menu>
      <ark-button id="op-about">Sobre</ark-button>
      <ark-popover for="op-about"><button type="button" data-edit>Editar</button></ark-popover>
      <ark-dialog label="Renomear"><ark-input label="Nome"></ark-input></ark-dialog>
      <ark-drawer label="Detalhes"><ark-input label="Nome"></ark-input></ark-drawer>`);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const actions = canvasElement.querySelector<ArkButton>("#op-actions")!;
    const row = canvasElement.querySelector<HTMLElement>("#op-row")!;
    const [menu, context] = Array.from(canvasElement.querySelectorAll<ArkMenu>("ark-menu"));
    const leave = async (panel: Panel, back: HTMLElement, from: string): Promise<void> => {
      await waitFor(() => expect(panel.querySelector("input")).toHaveFocus());
      await userEvent.keyboard("{Escape}");
      await closed(panel);
      await expect(back, `${panel.localName}, ${from}`).toHaveFocus();
    };

    for (const tag of ["ark-dialog", "ark-drawer"]) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const show = (event: Event): void => {
        if ((event as CustomEvent<{ value: string }>).detail.value === tag) panel.show();
      };
      menu.addEventListener("ark-select", show);
      context.addEventListener("ark-select", show);
      actions.focus();
      menu.show();
      await userEvent.click(menu.querySelector(`[value="${tag}"]`)!);
      await leave(panel, actions, "menu");

      row.focus();
      context.openAt(8, 8);
      await userEvent.click(context.querySelector(`[value="${tag}"]`)!);
      await leave(panel, row, "menu de contexto");
    }

    const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
    const popover = canvasElement.querySelector<ArkPopover>("ark-popover")!;
    const edit = popover.querySelector<HTMLElement>("[data-edit]")!;
    edit.addEventListener("click", () => dialog.show());
    for (const id of ["op-about", "op-row"]) {
      popover.show();
      await waitFor(() => expect(edit).toHaveFocus());
      popover.setAttribute("for", id);
      edit.click();
      await waitFor(() => expect(dialog.querySelector("input")).toHaveFocus());
      popover.hide();
      await leave(dialog, canvasElement.querySelector<HTMLElement>(`#${id}`)!, `popover de ${id}`);
    }

    menu.show();
    menu.setAttribute("for", "op-about");
    await userEvent.click(menu.querySelector('[value="ark-dialog"]')!);
    await leave(dialog, canvasElement.querySelector<ArkButton>("#op-about")!, "menu de op-about");
  }
};

// No fluxo da página a gaveta não prende o foco, mas o que estava nela volta a quem a abriu: ele ia ao body quando o botão
// de fechar sumia. Fechada com o foco em outro lugar, ou levado a outro lugar pelo app, ele fica onde está.
export const FocusReturnsFromAnInlineDrawer = {
  render: () =>
    mount(`
      <button type="button" data-open>Mostrar</button>
      <button type="button" data-other>Outro</button>
      <ark-button id="op-view">Ver</ark-button>
      <ark-menu for="op-view"><ark-menu-item value="console">Console</ark-menu-item></ark-menu>
      <ark-drawer mode="inline" label="Console" lang="pt"><ark-input label="Comando"></ark-input></ark-drawer>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const opener = canvasElement.querySelector<HTMLElement>("[data-open]")!;
    const other = canvasElement.querySelector<HTMLElement>("[data-other]")!;
    const drawer = canvasElement.querySelector<Panel>("ark-drawer")!;
    const closeWithTheButton = async (): Promise<void> => {
      within(drawer).getByRole("button", { name: "Fechar" }).focus();
      await userEvent.keyboard("{Enter}");
      await closed(drawer);
    };

    opener.focus();
    drawer.show();
    await closeWithTheButton();
    await expect(opener).toHaveFocus();

    // Aberta por um item de menu, que já sumiu: o gatilho do menu.
    const menu = canvasElement.querySelector<ArkMenu>("ark-menu")!;
    menu.addEventListener("ark-select", () => drawer.show());
    menu.show();
    await userEvent.click(menu.querySelector("ark-menu-item")!);
    await closeWithTheButton();
    await expect(canvasElement.querySelector("#op-view")).toHaveFocus();

    drawer.show();
    other.focus();
    drawer.close();
    await closed(drawer);
    await expect(other).toHaveFocus();

    drawer.addEventListener("ark-close", () => other.focus(), { once: true });
    opener.focus();
    drawer.show();
    await closeWithTheButton();
    await expect(other).toHaveFocus();
  }
};

// --- Reaberto ao fechar ---

// O app que responde ao `ark-close` com `show()` (um formulário com mudanças por salvar) fica com o painel aberto. A
// saída seguia depois do evento e escondia o painel já reaberto: ele ficava transparente, com o `open` nele. O diálogo,
// a gaveta sobreposta e a paleta ainda seguravam o foco e os cliques da página.
export const ReopenedInTheCloseEvent = {
  render: () =>
    mount(`
      <ark-dialog label="Editar"><button type="button">Salvar</button></ark-dialog>
      <ark-drawer label="Filtros"><button type="button">Aplicar</button></ark-drawer>
      <ark-command-palette label="Comandos"></ark-command-palette>
      <ark-drawer mode="inline" label="Console"><button type="button">Limpar</button></ark-drawer>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const panel of Array.from(canvasElement.querySelectorAll<Panel>(PANELS.join(",")))) {
      const name = panel.getAttribute("label")!;
      const modal = panel.getAttribute("mode") !== "inline";
      const events: string[] = [];
      for (const type of ["ark-open", "ark-close"]) panel.addEventListener(type, () => events.push(type));
      panel.addEventListener("ark-close", () => panel.show(), { once: true });

      panel.show();
      await waitFor(() => expect(events, name).toEqual(["ark-open"]));
      panel.close();
      await waitFor(() => expect(events, name).toEqual(["ark-open", "ark-close", "ark-open"]));
      // Mais que a animação de saída: é no fim dela que o painel sumia, para não voltar mais.
      await new Promise((resolve) => setTimeout(resolve, 400));
      await waitFor(() => expect(getComputedStyle(panel).opacity, name).toBe("1"));
      await expect(isShown(panel), name).toBe(true);
      await expect(isOpen(panel), name).toBe(modal);
      await expect(isScrollLocked(), name).toBe(modal);
      if (modal) await hasFocus(panel);

      panel.close();
      await closed(panel);
      await expect(events, name).toEqual(["ark-open", "ark-close", "ark-open", "ark-close"]);
      await expect(isScrollLocked(), name).toBe(false);
    }
  }
};

// --- O foco à vista ---

/** Parte de `el` atrás das faixas presas do painel: 0 é todo à vista, 1 é todo coberto. */
function covered(panel: Element, el: Element): number {
  const box = el.getBoundingClientRect();
  const hidden = Array.from(panel.children)
    .filter((child) => getComputedStyle(child).position === "sticky" && !child.contains(el))
    .map((band) => band.getBoundingClientRect())
    .reduce((sum, band) => sum + Math.max(0, Math.min(box.bottom, band.bottom) - Math.max(box.top, band.top)), 0);
  return hidden / box.height;
}

// Para o navegador, um campo atrás do cabeçalho ou do rodapé presos já está à vista, e o painel não rolava até ele. Na
// paleta, a opção que o Enter executaria parava atrás do campo de busca.
export const FocusStaysClearOfTheStickyBands = {
  render: () => {
    const list = (count: number, item: (n: number) => string): string =>
      Array.from({ length: count }, (_, index) => item(index + 1)).join("");
    const form = `
      <div class="grid gap-3">${list(12, (n) => `<ark-input label="Campo ${n}"></ark-input>`)}</div>
      <div slot="footer"><ark-button>Salvar</ark-button></div>`;
    return mount(`
      <ark-dialog label="Cadastro" style="max-height: 22rem">${form}</ark-dialog>
      <ark-drawer label="Cadastro" style="max-height: 22rem">${form}</ark-drawer>
      <ark-command-palette label="Comandos" style="max-height: 20rem">
        ${list(20, (n) => `<ark-command-item value="c${n}">Comando ${n}</ark-command-item>`)}
      </ark-command-palette>`);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const keyboard = await real();
    for (const panel of Array.from(canvasElement.querySelectorAll<Panel>("ark-dialog, ark-drawer"))) {
      panel.show();
      await waitFor(() => expect(within(panel).getByRole("textbox", { name: "Campo 1" })).toHaveFocus());
      // Uma volta inteira em cada sentido: os doze campos, Salvar e fechar.
      for (const shift of [false, true]) {
        for (let step = 1; step <= 14; step++) {
          await keyboard.tab({ shift });
          const where = `${panel.localName}, ${shift ? "Shift+Tab" : "Tab"} ${step}`;
          // O WebKit rola até o foco um instante depois da tecla.
          await waitFor(() => expect(covered(panel, document.activeElement!), where).toBeLessThan(0.5));
        }
      }
      panel.close();
      await closed(panel);
    }

    const palette = canvasElement.querySelector<Panel>("ark-command-palette")!;
    palette.show();
    await hasFocus(palette);
    for (let step = 1; step <= 20; step++) {
      await userEvent.keyboard("{ArrowUp}");
      const option = palette.querySelector('[aria-selected="true"]')!;
      // Inteira à vista: a folga é o arredondamento de subpixel do Firefox.
      await expect(covered(palette, option), `seta ${step}`).toBeLessThan(0.01);
    }
    palette.close();
    await closed(palette);
  }
};

// Um controle das próprias faixas está sempre à vista, e o foco nele não rola o painel. Com a margem valendo também para
// ele, um diálogo de texto longo, cujo primeiro focável é o botão do rodapé, abria no meio do texto.
export const FocusInTheStickyBandsKeepsThePlace = {
  render: () => {
    const text = Array.from({ length: 60 }, (_, index) => `<p>Cláusula ${index + 1} do contrato.</p>`).join("");
    const terms = `
      <div>${text}</div>
      <div slot="footer"><ark-button variant="outline">Recusar</ark-button><ark-button>Aceitar</ark-button></div>`;
    return mount(`
      <ark-dialog label="Termos" style="max-height: 22rem">${terms}</ark-dialog>
      <ark-drawer label="Termos" style="max-height: 22rem">
        ${terms}
        <div slot="actions"><ark-button size="sm" variant="outline">Imprimir</ark-button></div>
      </ark-drawer>`);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const keyboard = await real();
    for (const panel of Array.from(canvasElement.querySelectorAll<Panel>("ark-dialog, ark-drawer"))) {
      // A rolagem até o foco chega ao WebKit um instante depois.
      const stays = async (top: number, when: string): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        await expect(panel.scrollTop, `${panel.localName}, ${when}`).toBe(top);
      };
      panel.show();
      await waitFor(() => expect(within(panel).getByRole("button", { name: "Recusar" })).toHaveFocus());
      await stays(0, "ao abrir");

      panel.scrollTop = 200;
      for (const shift of [false, false, false, true, true, true]) {
        await keyboard.tab({ shift });
        await stays(
          200,
          `${shift ? "Shift+Tab" : "Tab"} para ${document.activeElement?.textContent?.trim() || "fechar"}`
        );
      }
      panel.close();
      await closed(panel);
    }
  }
};

// --- A página por trás ---

// O app esconde a parte da página em que o painel está aberto: uma aba que só esconde o conteúdo, o <Suspense> do React.
// O painel sumia e a página continuava presa a ele: sem rolar, com o Tab parado e o primeiro clique perdido. Ele continua
// aberto, porque quem fecha é o app, e volta a valer quando aparece.
export const HiddenWithThePage = {
  render: () =>
    mount(`
      <button type="button" data-outside>Fora</button>
      ${PANELS.map(
        (tag) => `
          <section>
            <button type="button">Abrir</button>
            <${tag} label="Editar"><input aria-label="Nome"></${tag}>
          </section>`
      ).join("")}`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const outside = canvasElement.querySelector<HTMLElement>("[data-outside]")!;
    const click = fn();
    outside.addEventListener("click", click);
    // Prender e soltar a página dentro do ResizeObserver levantaria nela o erro "ResizeObserver loop".
    const errors: string[] = [];
    const onError = (event: ErrorEvent): number => errors.push(event.message);
    window.addEventListener("error", onError);
    /** A página está livre: rola, o Tab anda e o primeiro clique chega. */
    const free = async (panel: Panel, step: string): Promise<void> => {
      const where = `${panel.localName}, ${step}`;
      await waitFor(() => {
        expect(isScrollLocked(), where).toBe(false);
        expect(document.documentElement, where).not.toHaveAttribute("data-ark-modal");
      });
      click.mockClear();
      await userEvent.click(outside);
      await expect(click, where).toHaveBeenCalledTimes(1);
      await expect(outside, where).toHaveFocus();
      await expect(panel, where).toHaveAttribute("open");
    };

    for (const tag of PANELS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const section = panel.parentElement!;
      const opener = section.querySelector("button")!;
      opener.focus();
      panel.show();
      await hasFocus(panel);
      await expect(isScrollLocked(), tag).toBe(true);

      section.hidden = true;
      await free(panel, "escondido aberto");

      // De volta, prende como antes: o foco entra nele e, com o Esc, vai a quem o abriu.
      section.hidden = false;
      await hasFocus(panel);
      await expect(isScrollLocked(), tag).toBe(true);
      await pressEscape();
      await closed(panel);
      await waitFor(() => expect(opener, tag).toHaveFocus());
      await expect(isScrollLocked(), tag).toBe(false);

      // Aberto com aquela parte já escondida (um aviso que chega noutra aba), ele espera aparecer.
      section.hidden = true;
      panel.show();
      await free(panel, "aberto escondido");
      section.hidden = false;
      await hasFocus(panel);
      await expect(isScrollLocked(), tag).toBe(true);

      // Fechado enquanto está escondido, não deixa nada preso.
      section.hidden = true;
      await free(panel, "escondido outra vez");
      panel.close();
      await closed(panel);
      section.hidden = false;
      await expect(isScrollLocked(), tag).toBe(false);
      await expect(document.documentElement, tag).not.toHaveAttribute("data-ark-modal");
    }
    window.removeEventListener("error", onError);
    await expect(errors).toEqual([]);
  }
};

// Só o painel de cima foi escondido: quem prende a página passa a ser o de baixo, até ele voltar.
export const HiddenOverAnotherPanel = {
  render: () =>
    mount(`
      <ark-dialog label="Pedido" id="op-outer">
        <input aria-label="Cliente">
        <section><ark-dialog label="Endereço" id="op-inner"><input aria-label="Rua"></ark-dialog></section>
      </ark-dialog>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const outer = canvasElement.querySelector<ArkDialog>("#op-outer")!;
    const inner = canvasElement.querySelector<ArkDialog>("#op-inner")!;
    const client = outer.querySelector("input")!;
    outer.show();
    await waitFor(() => expect(client).toHaveFocus());
    inner.show();
    await hasFocus(inner);
    await expect(outer).toHaveAttribute("data-ark-covered");

    inner.parentElement!.hidden = true;
    await waitFor(() => expect(client).toHaveFocus());
    await expect(outer).not.toHaveAttribute("data-ark-covered");
    await expect(isScrollLocked()).toBe(true);

    inner.parentElement!.hidden = false;
    await hasFocus(inner);
    await expect(outer).toHaveAttribute("data-ark-covered");
    for (const panel of [inner, outer]) {
      await pressEscape();
      await closed(panel);
    }
    await expect(isScrollLocked()).toBe(false);
  }
};

// Um arquivo solto num campo coberto pelo painel era aceito, e o cursor prometia a cópia. O campo de dentro o recebe.
export const NothingDropsBehind = {
  render: () => {
    const field = '<ark-file-input label="Anexo"></ark-file-input>';
    return mount(field + PANELS.map((tag) => `<${tag} label="Editar">${field}</${tag}>`).join(""));
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const behind = canvasElement.querySelector<ArkFileInput>("ark-file-input")!;
    /** Arrasta um arquivo sobre o campo e o solta; devolve o efeito que o cursor mostrou. */
    const drop = (field: ArkFileInput): string => {
      const zone = field.querySelector('[data-ark="file-input-zone"]')!;
      const effects = ["dragenter", "dragover", "drop"].map((type) => {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(new File(["x"], "nota.pdf", { type: "application/pdf" }));
        dataTransfer.dropEffect = "copy";
        zone.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
        return dataTransfer.dropEffect;
      });
      return effects[1];
    };
    const doubleClick = fn();
    behind.addEventListener("dblclick", doubleClick);

    for (const tag of PANELS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const inside = panel.querySelector<ArkFileInput>("ark-file-input")!;
      panel.show();
      await hasFocus(panel);

      await expect(drop(behind), tag).toBe("none");
      await expect(behind.files, tag).toHaveLength(0);
      await expect(behind, tag).not.toHaveAttribute("data-ark-dragover");
      behind.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
      await expect(doubleClick, tag).not.toHaveBeenCalled();

      drop(inside);
      await expect(inside.files, tag).toHaveLength(1);
      panel.close();
      await closed(panel);
    }

    drop(behind);
    await expect(behind.files).toHaveLength(1);
  }
};

/** Fora do alcance do teclado, do ponteiro e do leitor de tela, por ele ou por quem o contém. */
const isInert = (el: Element): boolean => el.closest("[inert]") !== null;
const inertElements = (): Element[] => Array.from(document.querySelectorAll("[inert]"));

// Com `inert-outside`, o resto da página sai do alcance também do leitor de tela, e volta como estava quando o painel
// fecha. Continua ao alcance o que está por cima: os avisos do `announce()`, um toast, um menu aberto fora do painel.
export const InertOutside = {
  render: () =>
    mount(`
      <button type="button" data-outside>Fora</button>
      <p inert>Parado pelo app</p>
      <ark-menu aria-label="Ações"><ark-menu-item>Copiar</ark-menu-item></ark-menu>
      <div><ark-toaster duration="0"></ark-toaster><p data-near>Junto dos toasts</p></div>
      ${PANELS.map(
        (tag) => `
          <section>
            <button type="button">Abrir</button>
            <${tag} inert-outside label="Editar"><input aria-label="Nome"></${tag}>
          </section>`
      ).join("")}`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu = canvasElement.querySelector<ArkMenu>("ark-menu")!;
    const item = menu.querySelector<HTMLElement>("ark-menu-item")!;
    const toaster = canvasElement.querySelector("ark-toaster")!;
    const near = canvasElement.querySelector("[data-near]")!;
    const outside = canvasElement.querySelector("[data-outside]")!;
    const card = (): Element | null => toaster.querySelector("[data-toast-id]");
    const before = inertElements();
    announce("Pedido aberto");

    for (const tag of PANELS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      const section = panel.parentElement!;
      const opener = section.querySelector("button")!;
      opener.focus();
      panel.show();
      await hasFocus(panel);
      await expect(
        [outside, opener, menu, toaster, near].filter((el) => !isInert(el)),
        tag
      ).toEqual([]);
      await expect(isInert(panel), tag).toBe(false);
      await expect(isInert(document.querySelector('[data-ark="announcer"]')!), tag).toBe(false);

      // O que entra na página com o painel aberto também é fundo.
      const late = document.createElement("p");
      section.append(late);
      await waitFor(() => expect(isInert(late), tag).toBe(true));

      // O toast aparece e o botão dele responde; o que está ao lado da pilha continua fora do alcance.
      toast("Rascunho salvo");
      await waitFor(() => expect(card()).toBeVisible());
      await expect([card()!, near].map(isInert), tag).toEqual([false, true]);
      await userEvent.click(within(toaster as HTMLElement).getByRole("button"));
      await waitFor(() => expect(card()).toBeNull());
      await expect(isShown(panel), tag).toBe(true);

      // O menu recebe o foco ao abrir, o Esc é dele, e o foco volta ao painel.
      menu.show();
      await waitFor(() => expect(item).toHaveFocus());
      await expect([menu, outside].map(isInert), tag).toEqual([false, true]);
      await pressEscape();
      await waitFor(() => expect(isInert(menu), tag).toBe(true));
      await hasFocus(panel);
      await expect(isShown(panel), tag).toBe(true);

      // Ao fechar, a página volta já, a tempo de o foco voltar a quem abriu.
      panel.close();
      await expect(inertElements(), tag).toEqual(before);
      await closed(panel);
      await waitFor(() => expect(opener, tag).toHaveFocus());
      late.remove();
    }
  }
};

// Um painel por cima de outro: o de baixo sai do alcance, e volta com o foco no botão que abriu o de cima. Cada um pede
// por si: o que abre por cima sem a opção não deixa o de baixo inerte, nem fica inerte por causa dele.
export const InertOutsideStacked = {
  render: () =>
    mount(`
      <ark-dialog inert-outside label="Pedido"><button type="button">Excluir</button></ark-dialog>
      <ark-dialog label="Excluir?"><button type="button">Confirmar</button></ark-dialog>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [order, confirmation] = Array.from(canvasElement.querySelectorAll<ArkDialog>("ark-dialog"));
    const remove = within(order).getByText("Excluir");
    const confirm = within(confirmation).getByText("Confirmar");
    const before = inertElements();

    for (const option of [true, false]) {
      confirmation.inertOutside = option;
      const step = `confirmação ${option ? "com" : "sem"} a opção`;
      order.show();
      await waitFor(() => expect(remove, step).toHaveFocus());
      confirmation.show();
      await waitFor(() => expect(confirm, step).toHaveFocus());
      await expect([order, confirmation].map(isInert), step).toEqual([option, false]);

      confirmation.close();
      await expect([order, confirmation].map(isInert), step).toEqual([false, false]);
      await closed(confirmation);
      await waitFor(() => expect(remove, step).toHaveFocus());
      await waitFor(() => expect(isInert(confirmation), step).toBe(true));
      order.close();
      await expect(inertElements(), step).toEqual(before);
      await closed(order);
    }
  }
};

// Nada fica preso para trás: o app esconde a parte da página em que o painel está, tira o elemento aberto da página, ou
// esquece de soltar um painel dele.
export const InertOutsideLetsGo = {
  render: () =>
    mount(`
      <button type="button" data-outside>Fora</button>
      <section><ark-dialog inert-outside label="Editar"><input aria-label="Nome"></ark-dialog></section>
      <div popover="manual" data-own-panel><button type="button">Meu painel</button></div>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const outside = canvasElement.querySelector("[data-outside]")!;
    const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
    const section = dialog.parentElement!;
    const own = canvasElement.querySelector<HTMLElement>("[data-own-panel]")!;
    const before = inertElements();

    dialog.show();
    await hasFocus(dialog);
    await expect(isInert(outside)).toBe(true);
    section.hidden = true;
    await waitFor(() => expect(inertElements(), "escondido").toEqual(before));
    section.hidden = false;
    await hasFocus(dialog);
    await waitFor(() => expect(isInert(outside), "de volta").toBe(true));
    section.remove();
    await expect(inertElements(), "fora da página").toEqual(before);

    // Um painel do app, com o `trapFocus`: solto por ele, e tirado da página sem ser solto.
    for (const leave of [false, true]) {
      own.showPopover();
      const release = trapFocus(own, { inertOutside: true });
      await expect(isInert(outside)).toBe(true);
      await expect(isInert(own)).toBe(false);
      if (leave) own.remove();
      else release();
      await waitFor(() => expect(inertElements(), leave ? "tirado" : "solto").toEqual(before));
      if (!leave) own.hidePopover();
      release();
    }
  }
};

// Quem sai da página com o painel aberto e volta recebe uma cópia dela, com o painel aberto e as marcas do fundo: ao
// fechar, o que o painel de antes marcou volta ao alcance, e o que o app tinha parado continua parado.
export const InertOutsideInACopiedPage = {
  render: () =>
    mount(`
      <button type="button" data-outside>Fora</button>
      <p inert>Parado pelo app</p>
      <ark-dialog inert-outside label="Editar"><input aria-label="Nome"></ark-dialog>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const count = inertElements().length;
    canvasElement.querySelector<ArkDialog>("ark-dialog")!.show();
    await hasFocus(canvasElement.querySelector<ArkDialog>("ark-dialog")!);

    const page = canvasElement.firstElementChild!;
    const copy = page.cloneNode(true) as HTMLElement;
    page.replaceWith(copy);
    const dialog = copy.querySelector<ArkDialog>("ark-dialog")!;
    const outside = copy.querySelector("[data-outside]")!;
    await hasFocus(dialog);
    await expect(isInert(outside)).toBe(true);
    dialog.close();
    await expect(isInert(outside)).toBe(false);
    await expect(inertElements()).toHaveLength(count);
    await expect(isInert(copy.querySelector("p")!)).toBe(true);
    await closed(dialog);
  }
};

/** A moldura de um app em shadow DOM: a navegação é dela, e a página entra pelo slot. */
class StoryShell extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML =
      '<nav><a href="#inicio">Início</a></nav><main><slot></slot></main><footer>Rodapé</footer>';
  }
}

// O painel dentro de uma moldura em shadow DOM: o que ela desenha em volta também é fundo, e o slot que o mostra não.
export const InertOutsideInAShell = {
  render: () => {
    if (!customElements.get("story-shell")) customElements.define("story-shell", StoryShell);
    return mount(`
      <story-shell>
        <p>Página</p>
        <ark-dialog inert-outside label="Editar"><input aria-label="Nome"></ark-dialog>
      </story-shell>`);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = canvasElement.querySelector<ArkDialog>("ark-dialog")!;
    const shell = canvasElement.querySelector("story-shell")!.shadowRoot!;
    const inShell = (): string[] => Array.from(shell.querySelectorAll("[inert]"), (el) => el.localName);
    dialog.show();
    await waitFor(() => expect(dialog.querySelector("input")).toHaveFocus());
    await expect(inShell()).toEqual(["nav", "footer"]);
    await expect(isInert(canvasElement.querySelector("story-shell > p")!)).toBe(true);
    dialog.close();
    await expect(inShell()).toEqual([]);
    await closed(dialog);
  }
};

// Passar o ponteiro por um botão de trás abria a dica ou o popover dele por cima do painel, e o popover até respondia
// ao clique. Os de dentro do painel abrem, e o que já estava aberto atrás fecha quando o ponteiro sai.
export const NothingOpensBehind = {
  render: () => {
    const triggers = (id: string): string => `
      <ark-tooltip content="Dica" side="right" delay="0"><button type="button">Com dica</button></ark-tooltip>
      <button type="button" id="${id}">Termo</button>
      <ark-popover for="${id}" trigger="hover">O que o termo quer dizer</ark-popover>`;
    return mount(
      triggers("op-behind") +
        PANELS.map((tag) => `<${tag} label="Editar">${triggers(`op-in-${tag}`)}</${tag}>`).join("")
    );
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const mouse = await real();
    const scene = canvasElement.firstElementChild!;
    /** Passa o ponteiro pelos dois gatilhos de `root`; diz quais abriram. */
    const hoverAll = async (root: Element): Promise<string[]> => {
      const tooltip = root.querySelector<HTMLElement>(":scope > ark-tooltip")!;
      const popover = root.querySelector<ArkPopover>(":scope > ark-popover")!;
      const opened: string[] = [];
      await mouse.hover(tooltip.querySelector("button")!);
      // Mais que os 300 ms que o popover espera para abrir: não abrir só se prova depois deles.
      await new Promise((resolve) => setTimeout(resolve, 100));
      if (tooltip.hasAttribute("open")) opened.push("dica");
      await mouse.hover(root.querySelector(":scope > button[id]")!);
      await new Promise((resolve) => setTimeout(resolve, 450));
      if (popover.open) opened.push("popover");
      return opened;
    };

    await expect(await hoverAll(scene), "sem painel").toEqual(["dica", "popover"]);
    const behind = scene.querySelector<ArkPopover>(":scope > ark-popover")!;
    for (const tag of PANELS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      panel.show();
      await hasFocus(panel);
      await Promise.all(panel.getAnimations().map((animation) => animation.finished));
      await expect(await hoverAll(panel), `${tag}, por dentro`).toEqual(["dica", "popover"]);
      await waitFor(() => expect(behind.open, tag).toBe(false));
      await expect(await hoverAll(scene), `${tag}, atrás`).toEqual([]);
      panel.close();
      await closed(panel);
    }
    // De volta ao canto: parado no meio da página, o ponteiro segura o carousel do arquivo que roda depois deste.
    await mouse.hover(document.body, { position: { x: 0, y: 0 } });
  }
};

// Com a página travada, a roda também não rola a área de trás que tem rolagem própria. Seguem valendo a roda dentro do
// painel, o zoom (Ctrl com a roda) e, com `no-scroll-lock`, a página inteira.
export const WheelStaysInThePanel = {
  render: () =>
    mount(`
      <div data-behind class="h-24 w-64 overflow-auto" role="region" aria-label="Lista" tabindex="0">
        <p class="h-96">Lista de trás</p>
      </div>
      ${PANELS.map((tag) => `<${tag} label="Editar"><p data-inside>Conteúdo</p></${tag}>`).join("")}`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const behind = canvasElement.querySelector("[data-behind] p")!;
    const passes = (el: Element, ctrlKey = false): boolean =>
      el.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: 40, ctrlKey }));

    for (const tag of PANELS) {
      const panel = canvasElement.querySelector<Panel>(tag)!;
      for (const free of [false, true]) {
        panel.toggleAttribute("no-scroll-lock", free);
        panel.show();
        await hasFocus(panel);
        const step = free ? `${tag} no-scroll-lock` : tag;
        await expect(passes(behind), `${step}: atrás`).toBe(free);
        await expect(passes(behind, true), `${step}: zoom`).toBe(true);
        await expect(passes(panel.querySelector("[data-inside]")!), `${step}: dentro`).toBe(true);
        panel.close();
        await closed(panel);
        await expect(passes(behind), `${step}: fechado`).toBe(true);
      }
    }
  }
};

// --- O fim da saída ---

type Closable = HTMLElement & { show(): void; close?(): void; hide?(): void };

const CLOSABLE = [...PANELS, "ark-drawer[mode]", "ark-menu", "ark-popover"];
const shut = (panel: Closable): void => (panel.close ? panel.close() : panel.hide?.());
const settled = (panel: Element) => Promise.allSettled(panel.getAnimations().map((animation) => animation.finished));

function closableScene(): HTMLElement {
  return mount(`
    <ark-dialog label="Editar"><p data-content>Conteúdo</p></ark-dialog>
    <ark-drawer label="Editar"><p data-content>Conteúdo</p></ark-drawer>
    <ark-command-palette label="Comandos"><p data-content>Conteúdo</p></ark-command-palette>
    <ark-drawer mode="inline" label="Console"><p data-content>Conteúdo</p></ark-drawer>
    <ark-menu aria-label="Ações"><ark-menu-item data-content>Copiar</ark-menu-item></ark-menu>
    <ark-popover label="Ficha"><p data-content>Conteúdo</p></ark-popover>`);
}

// O `ark-close` sai quando o fechamento começa, com o painel ainda na tela. O `ark-after-close`, com o mesmo `detail`,
// sai quando a animação de saída acaba: é ali que o app tira o conteúdo sem que a pessoa o veja sumir.
export const AfterCloseComesWhenTheExitEnds = {
  render: closableScene,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const selector of CLOSABLE) {
      const panel = canvasElement.querySelector<Closable>(selector)!;
      const content = panel.querySelector("[data-content]")!;
      const events: { type: string; detail: unknown; shown: boolean }[] = [];
      for (const type of ["ark-open", "ark-close", "ark-after-close"]) {
        panel.addEventListener(type, (event) => {
          if (event.target !== panel) return;
          events.push({ type, detail: (event as CustomEvent).detail, shown: content.checkVisibility() });
        });
      }

      panel.show();
      await waitFor(() => expect(content, selector).toBeVisible());
      await settled(panel);
      shut(panel);
      await waitFor(() => expect(events.at(-1)?.type, selector).toBe("ark-after-close"));
      await expect(
        events.map((event) => event.type),
        selector
      ).toEqual(["ark-open", "ark-close", "ark-after-close"]);
      await expect(events[2].detail, selector).toEqual(events[1].detail);
      await expect(events[2].shown, selector).toBe(false);
    }
  }
};

// Um `ark-after-close` por fechamento que chega ao fim: aberto de novo no meio da saída, ou tirado da página, não há.
export const AfterCloseOnlyWhenItEnds = {
  render: closableScene,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const selector of CLOSABLE) {
      const panel = canvasElement.querySelector<Closable>(selector)!;
      const content = panel.querySelector("[data-content]")!;
      const ended = fn();
      panel.addEventListener("ark-after-close", ended);
      const open = async (): Promise<void> => {
        panel.show();
        await waitFor(() => expect(content, selector).toBeVisible());
        await settled(panel);
      };

      await open();
      shut(panel);
      await open();
      await expect(ended, `${selector}, reaberto`).not.toHaveBeenCalled();
      shut(panel);
      panel.show();
      shut(panel);
      await waitFor(() => expect(ended, selector).toHaveBeenCalled());
      await new Promise((resolve) => setTimeout(resolve, 300));
      await expect(ended, `${selector}, fechado duas vezes seguidas`).toHaveBeenCalledTimes(1);

      await open();
      shut(panel);
      panel.remove();
      await new Promise((resolve) => setTimeout(resolve, 300));
      await expect(ended, `${selector}, tirado da página`).toHaveBeenCalledTimes(1);
    }
  }
};

// --- O nome do painel ---

// Vale o texto, e não o atributo: com o nome vazio, só com espaços ou num id que não existe, o leitor de tela diz só
// "diálogo", e o console avisa quem desenvolve.
export const WarnsWithoutAName = {
  render: () =>
    mount(`
      <h2 id="op-title">Pessoa</h2>
      <p id="op-blank"></p>
      <div id="op-logo"><span role="img" aria-label="Loja"></span></div>`),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const original = console.warn;
    const messages: unknown[] = [];
    console.warn = (message: unknown) => {
      messages.push(message);
    };
    const warnings = async (tag: string, attributes: string): Promise<unknown[]> => {
      const panel = mount(`<${tag} ${attributes}></${tag}>`).firstElementChild as Panel;
      canvasElement.append(panel);
      panel.show();
      await Promise.resolve();
      panel.remove();
      return messages.splice(0);
    };

    try {
      for (const [index, tag] of PANELS.entries()) {
        const what = ["dialog", "drawer", "palette"][index];
        const message = `[${tag}] label, aria-label or aria-labelledby is missing or empty: the ${what} has no accessible name.`;
        for (const unnamed of [
          "",
          'label=""',
          'label="  "',
          'aria-label=""',
          'aria-labelledby="op-nobody"',
          'aria-labelledby="op-blank"'
        ]) {
          await expect(await warnings(tag, unnamed), `${tag} ${unnamed}`).toEqual([message]);
        }
        for (const named of [
          'label="Pessoa"',
          'aria-label="Pessoa"',
          'aria-labelledby="op-nobody op-title"',
          'aria-labelledby="op-logo"'
        ]) {
          await expect(await warnings(tag, named), `${tag} ${named}`).toEqual([]);
        }
      }
    } finally {
      console.warn = original;
    }
  }
};
