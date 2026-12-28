import { toast } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";

// O axe só examina o que está na tela quando a story termina, e as stories de overlay costumam terminar fechando o
// painel. Aqui cada um termina aberto, nos dois temas: os nomes, os papéis e as cores do que fica por cima da página
// também passam por ele.
const meta = {
  title: "Core/OpenOverlays",
  // Verificação, não um componente: roda na suíte, mas fica fora da barra lateral e das docs.
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "fullscreen" }
};

export default meta;

type Theme = "light" | "dark";

type Scene = {
  /** A página de um app, com o overlay dentro. */
  html: string;
  /** Seletor do painel que tem de estar aberto no fim. */
  panel: string;
  open: (page: HTMLElement) => void | Promise<void>;
};

function openIn(theme: Theme, { html, panel, open }: Scene) {
  return {
    render: () => {
      const page = document.createElement("main");
      page.style.cssText = `color-scheme: ${theme}; background: var(--ark-color-surface); color: var(--ark-color-fg); min-height: 100vh; padding: 24px;`;
      page.innerHTML = html;
      return page;
    },
    play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
      await open(canvasElement);
      await waitFor(() => expect(canvasElement.querySelector(panel)).toBeVisible());
    }
  };
}

const click = async (page: HTMLElement, name: string): Promise<void> => {
  await userEvent.click(within(page).getByRole("button", { name }));
};

const DIALOG: Scene = {
  html: `
    <ark-button>Excluir projeto</ark-button>
    <ark-dialog label="Excluir o projeto Alfa?" lang="pt">
      <p>As requisições e os ambientes saem junto.</p>
      <ark-input label="Nome do projeto" helper="Digite Alfa para confirmar." error-message="O nome não confere."></ark-input>
      <div slot="footer">
        <ark-button variant="ghost">Cancelar</ark-button>
        <ark-button intent="danger">Excluir</ark-button>
      </div>
    </ark-dialog>`,
  panel: "ark-dialog",
  open: async (page) => {
    const dialog = page.querySelector("ark-dialog")!;
    page.querySelector("ark-button")!.addEventListener("click", () => dialog.show());
    await click(page, "Excluir projeto");
  }
};

const DRAWER: Scene = {
  html: `
    <ark-button>Filtros</ark-button>
    <ark-drawer label="Filtros" side="right" lang="pt">
      <ark-select label="Ambiente" options='[{"value":"prod","label":"Produção"},{"value":"hml","label":"Homologação"}]'></ark-select>
      <ark-checkbox helper="Inclui o que já foi arquivado.">Arquivados</ark-checkbox>
      <div slot="footer">
        <ark-button variant="outline">Limpar</ark-button>
        <ark-button>Aplicar</ark-button>
      </div>
    </ark-drawer>`,
  panel: "ark-drawer",
  open: async (page) => {
    const drawer = page.querySelector("ark-drawer")!;
    page.querySelector("ark-button")!.addEventListener("click", () => drawer.show());
    await click(page, "Filtros");
  }
};

const MENU: Scene = {
  html: `
    <ark-button id="acoes">Ações</ark-button>
    <ark-menu for="acoes">
      <ark-menu-item static>dev@exemplo.com</ark-menu-item>
      <ark-menu-item divider></ark-menu-item>
      <ark-menu-group label="Arquivo">
        <ark-menu-item value="rename">Renomear<kbd slot="trailing">F2</kbd></ark-menu-item>
        <ark-menu-item value="share" disabled>Compartilhar</ark-menu-item>
        <ark-menu-item value="pin" checked>Fixar no topo</ark-menu-item>
      </ark-menu-group>
      <ark-menu-item divider></ark-menu-item>
      <ark-menu-item value="delete" intent="danger">Excluir</ark-menu-item>
    </ark-menu>`,
  panel: "ark-menu",
  open: (page) => click(page, "Ações")
};

const POPOVER: Scene = {
  html: `
    <p>O tráfego sai pelo <button type="button" id="termo">NAT gateway</button>.</p>
    <ark-popover for="termo" label="NAT gateway">
      <p>Traduz os endereços privados na saída.</p>
      <a href="#nat">Ver a documentação</a>
    </ark-popover>`,
  panel: "ark-popover",
  open: (page) => click(page, "NAT gateway")
};

const TOOLTIP: Scene = {
  html: `
    <ark-tooltip content="Salvar (Ctrl+S)" delay="0">
      <ark-button icon-only aria-label="Salvar">S</ark-button>
    </ark-tooltip>`,
  panel: '[data-ark="tooltip-bubble"]',
  open: async () => {
    await userEvent.tab();
  }
};

const PALETTE: Scene = {
  html: `
    <ark-command-palette label="Comandos" placeholder="Busque um comando" filter lang="pt">
      <ark-command-item value="new" group="Projeto">Novo projeto<ark-kbd slot="trailing" size="sm">N</ark-kbd></ark-command-item>
      <ark-command-item value="open" group="Projeto">Abrir projeto</ark-command-item>
      <ark-command-item value="publish" group="Projeto" disabled>Publicar</ark-command-item>
      <ark-command-item value="theme" group="Preferências">Trocar o tema</ark-command-item>
    </ark-command-palette>`,
  panel: "ark-command-palette",
  open: async (page) => {
    page.querySelector("ark-command-palette")!.show();
    await waitFor(() =>
      expect(
        page.querySelector('ark-command-item [aria-selected="true"], ark-command-item[aria-selected="true"]')
      ).not.toBeNull()
    );
  }
};

const COMBOBOX: Scene = {
  html: `
    <ark-combobox label="Responsável" value="ana" clearable lang="pt"
      options='[{"value":"ana","label":"Ana Souza","description":"ana@exemplo.com"},{"value":"bia","label":"Bia Lima","description":"bia@exemplo.com"},{"value":"caio","label":"Caio Reis","description":"caio@exemplo.com","disabled":true}]'
    ></ark-combobox>`,
  panel: '[data-ark="combobox-popup"]',
  open: async (page) => {
    within(page).getByRole("combobox", { name: "Responsável" }).focus();
    await userEvent.keyboard("{ArrowDown}");
  }
};

const DATEPICKER: Scene = {
  html: `
    <ark-datepicker input label="Entrega" lang="pt" value="2026-09-15T13:30" min="2026-09-04"
      events='[{"date":"2026-09-22","title":"Feriado","intent":"danger"}]'
    ></ark-datepicker>`,
  panel: '[data-ark="datepicker-popup"]',
  open: async (page) => {
    page.querySelector<HTMLElement>('[data-ark="datepicker-toggle"]')!.click();
  }
};

function toasts(rich: boolean): Scene {
  return {
    html: `<h3>Publicação</h3><ark-toaster duration="0" max-visible="5" close-button lang="pt"${rich ? " rich-colors" : ""}></ark-toaster>`,
    panel: '[data-ark="toaster-toast"]',
    open: async (page) => {
      toast("Projeto salvo", { description: "A última versão está no servidor." });
      toast.success("Publicado", { actionLabel: "Ver a página" });
      toast.error("Falha ao publicar", { description: "Sem resposta do servidor.", cancelLabel: "Dispensar" });
      toast.warning("Cota quase no fim");
      toast.info("Nova versão disponível");
      await waitFor(() => expect(page.querySelectorAll('[data-ark="toaster-toast"]')).toHaveLength(5));
    }
  };
}

export const DialogLight = openIn("light", DIALOG);
export const DialogDark = openIn("dark", DIALOG);
export const DrawerLight = openIn("light", DRAWER);
export const DrawerDark = openIn("dark", DRAWER);
export const MenuLight = openIn("light", MENU);
export const MenuDark = openIn("dark", MENU);
export const PopoverLight = openIn("light", POPOVER);
export const PopoverDark = openIn("dark", POPOVER);
export const TooltipLight = openIn("light", TOOLTIP);
export const TooltipDark = openIn("dark", TOOLTIP);
export const CommandPaletteLight = openIn("light", PALETTE);
export const CommandPaletteDark = openIn("dark", PALETTE);
export const ComboboxLight = openIn("light", COMBOBOX);
export const ComboboxDark = openIn("dark", COMBOBOX);
export const DatepickerLight = openIn("light", DATEPICKER);
export const DatepickerDark = openIn("dark", DATEPICKER);
export const ToasterLight = openIn("light", toasts(false));
export const ToasterDark = openIn("dark", toasts(false));
export const ToasterRichLight = openIn("light", toasts(true));
export const ToasterRichDark = openIn("dark", toasts(true));
