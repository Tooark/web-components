import type { ArkButton, ArkDialog, ArkMenu, ArkPopover } from "@tooark/web-components";
import type { ArkWysiwygEditor } from "@tooark/wysiwyg";
import { expect, userEvent, waitFor, within } from "storybook/test";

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
