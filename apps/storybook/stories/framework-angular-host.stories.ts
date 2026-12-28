// O compilador JIT precisa estar carregado antes de qualquer classe decorada do Angular.
import "@angular/compiler";
import { Component, createComponent, provideZonelessChangeDetection } from "@angular/core";
import { createApplication } from "@angular/platform-browser";
import {
  ArkAccordionComponent,
  ArkAccordionItemComponent,
  ArkBreadcrumbComponent,
  ArkBreadcrumbItemComponent,
  ArkButtonComponent,
  ArkButtonGroupComponent,
  ArkCommandItemComponent,
  ArkCommandPaletteComponent,
  ArkCopyButtonComponent,
  ArkDialogComponent,
  ArkDrawerComponent,
  ArkInputComponent,
  ArkMenuComponent,
  ArkMenuItemComponent,
  ArkNavComponent,
  ArkNavGroupComponent,
  ArkNavItemComponent,
  ArkPopoverComponent,
  ArkStepComponent,
  ArkStepperComponent,
  ArkTabComponent,
  ArkTabPanelComponent,
  ArkTabsComponent,
  ArkTimelineComponent,
  ArkTimelineItemComponent,
  ArkTreeComponent,
  ArkTreeItemComponent
} from "@tooark/angular";
import { isScrollLocked } from "@tooark/core";
import type { ArkCopyButton } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";

// O wrapper Angular é um elemento próprio em volta do `ark-*`, criado antes dele e sem os atributos, que chegam um a
// um. Aqui fica o que depende disso: nome, `for`, opções de um painel que já nasce aberto e caixa no layout.
const meta = {
  title: "Integration/Angular Wrapper Host",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

const WRAPPERS = [
  ArkAccordionComponent,
  ArkAccordionItemComponent,
  ArkBreadcrumbComponent,
  ArkBreadcrumbItemComponent,
  ArkButtonComponent,
  ArkButtonGroupComponent,
  ArkCommandItemComponent,
  ArkCommandPaletteComponent,
  ArkCopyButtonComponent,
  ArkDialogComponent,
  ArkDrawerComponent,
  ArkInputComponent,
  ArkMenuComponent,
  ArkMenuItemComponent,
  ArkNavComponent,
  ArkNavGroupComponent,
  ArkNavItemComponent,
  ArkPopoverComponent,
  ArkStepComponent,
  ArkStepperComponent,
  ArkTabComponent,
  ArkTabPanelComponent,
  ArkTabsComponent,
  ArkTimelineComponent,
  ArkTimelineItemComponent,
  ArkTreeComponent,
  ArkTreeItemComponent
];

/** Monta o template numa aplicação Angular própria, dentro do canvas da story. */
async function mount(canvasElement: HTMLElement, template: string) {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
  const host = document.createElement("div");
  canvasElement.append(host);
  const Host = Component({ standalone: true, imports: WRAPPERS, template })(class {});
  const ref = createComponent(Host, { environmentInjector: app.injector, hostElement: host });
  app.attachView(ref.hostView);
  ref.changeDetectorRef.detectChanges();
  return {
    host,
    destroy(): void {
      ref.destroy();
      app.destroy();
      host.remove();
    }
  };
}

const TRIGGER = `<ark-button-wrapper id="gatilho">Ações</ark-button-wrapper>`;
const MENU_ITEM = `<ark-menu-item-wrapper value="abrir">Abrir</ark-menu-item-wrapper>`;

// O nome dado pela prop chega ao leitor de tela. O elemento copia o `label` para o próprio aria-label, e o template
// grava depois o `aria-label` do app, que está vazio; no popover e no menu, o nome do gatilho entra com o `for`, antes
// do `aria-label` do app, e o venceria.
export const NameReachesTheElement = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const cases: [role: string, name: string, template: string][] = [
      ["navigation", "Caminho", `<ark-breadcrumb-wrapper label="Caminho"></ark-breadcrumb-wrapper>`],
      ["tree", "Arquivos", `<ark-tree-wrapper label="Arquivos"></ark-tree-wrapper>`],
      [
        "dialog",
        "Filtros",
        `${TRIGGER}<ark-popover-wrapper for="gatilho" label="Filtros" [open]="true"></ark-popover-wrapper>`
      ],
      [
        "dialog",
        "Filtros",
        `${TRIGGER}<ark-popover-wrapper for="gatilho" ariaLabel="Filtros" [open]="true"></ark-popover-wrapper>`
      ],
      ["dialog", "Ações", `${TRIGGER}<ark-popover-wrapper for="gatilho" [open]="true"></ark-popover-wrapper>`],
      [
        "menu",
        "Mais",
        `${TRIGGER}<ark-menu-wrapper for="gatilho" ariaLabel="Mais" [open]="true">${MENU_ITEM}</ark-menu-wrapper>`
      ],
      ["menu", "Ações", `${TRIGGER}<ark-menu-wrapper for="gatilho" [open]="true">${MENU_ITEM}</ark-menu-wrapper>`],
      [
        "dialog",
        "Comandos",
        `<ark-command-palette-wrapper label="Comandos" [open]="true"></ark-command-palette-wrapper>`
      ]
    ];
    for (const [role, name, template] of cases) {
      const { host, destroy } = await mount(canvasElement, template);
      await expect(within(host).getByRole(role)).toHaveAccessibleName(name);
      destroy();
    }
  }
};

// O aviso de painel sem nome sai para quem não deu nome nenhum, e só para ele: num painel que nasce aberto o `label`
// chegava depois da conferência.
export const WarnsOnlyWithoutName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const original = console.warn;
    const calls: string[] = [];
    console.warn = (...args: unknown[]) => {
      if (String(args[0]).startsWith("[ark-")) calls.push(String(args[0]));
    };
    try {
      for (const tag of ["ark-dialog", "ark-drawer", "ark-command-palette"]) {
        const named = await mount(canvasElement, `<${tag}-wrapper label="Perfil" [open]="true"></${tag}-wrapper>`);
        await Promise.resolve();
        await expect(calls).toEqual([]);
        named.destroy();

        const unnamed = await mount(canvasElement, `<${tag}-wrapper [open]="true"></${tag}-wrapper>`);
        await Promise.resolve();
        await expect(calls.splice(0)).toEqual([expect.stringContaining(`[${tag}]`)]);
        unnamed.destroy();
      }
    } finally {
      console.warn = original;
    }
  }
};

// O `open` chega por último: o que decide como o painel abre (modal ou no fluxo, com ou sem trava da rolagem) já está
// no elemento.
export const PanelsBornOpenKeepTheirOptions = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const inline = await mount(
      canvasElement,
      `<div style="display: flex">
        <ark-drawer-wrapper mode="inline" label="Filtros" [open]="true"></ark-drawer-wrapper>
        <main style="flex: 1">Conteúdo</main>
      </div>`
    );
    const drawer = inline.host.querySelector("ark-drawer") as HTMLElement;
    await expect(drawer.matches(":popover-open")).toBe(false);
    await expect(isScrollLocked()).toBe(false);
    await waitFor(() => {
      const main = inline.host.querySelector("main") as HTMLElement;
      expect(Math.round(main.getBoundingClientRect().left)).toBe(Math.round(drawer.getBoundingClientRect().right));
    });
    inline.destroy();

    for (const tag of ["ark-dialog", "ark-drawer", "ark-command-palette"]) {
      const free = await mount(
        canvasElement,
        `<${tag}-wrapper label="Perfil" [noScrollLock]="true" [open]="true"></${tag}-wrapper>`
      );
      await expect(free.host.querySelector(tag)?.matches(":popover-open")).toBe(true);
      await expect(isScrollLocked()).toBe(false);
      free.destroy();
    }
  }
};

// O `id` escrito na tag do wrapper fica no wrapper; o `for` chega ao `ark-*` de dentro, que é quem recebe o foco, tem o
// valor e uma caixa para ancorar o painel. Num grupo de botões o wrapper não tem caixa, e o menu abria no canto da tela.
export const ForReachesTheInnerElement = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const panels: [tag: string, popup: string, gap: number, template: string][] = [
      ["ark-menu", "menu", 4, `${TRIGGER}<ark-menu-wrapper for="gatilho">${MENU_ITEM}</ark-menu-wrapper>`],
      // O painel antes do gatilho: o wrapper já está na página, ainda sem o ark-button.
      ["ark-menu", "menu", 4, `<ark-menu-wrapper for="gatilho">${MENU_ITEM}</ark-menu-wrapper>${TRIGGER}`],
      [
        "ark-menu",
        "menu",
        4,
        `<ark-button-group-wrapper label="Salvar">
          <ark-button-wrapper>Salvar</ark-button-wrapper>
          <ark-button-wrapper id="gatilho" ariaLabel="Mais"></ark-button-wrapper>
        </ark-button-group-wrapper>
        <ark-menu-wrapper for="gatilho">${MENU_ITEM}</ark-menu-wrapper>`
      ],
      ["ark-popover", "dialog", 6, `${TRIGGER}<ark-popover-wrapper for="gatilho">Texto</ark-popover-wrapper>`]
    ];
    for (const [tag, popup, gap, template] of panels) {
      const { host, destroy } = await mount(canvasElement, `<div style="padding: 80px 0 0 160px">${template}</div>`);
      const wrapper = host.querySelector("#gatilho") as HTMLElement;
      const button = wrapper.querySelector("ark-button") as HTMLElement;
      const panel = host.querySelector(tag) as HTMLElement;
      await waitFor(() => expect(button).toHaveAttribute("aria-haspopup", popup));
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(button).toHaveAttribute("aria-controls", panel.id);
      await expect(wrapper).not.toHaveAttribute("aria-haspopup");

      await userEvent.click(button);
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await waitFor(() => {
        const anchor = button.getBoundingClientRect();
        const box = panel.getBoundingClientRect();
        expect(Math.round(box.left)).toBe(Math.round(anchor.left));
        expect(Math.round(box.top - anchor.bottom)).toBe(gap);
      });
      destroy();
    }

    const copy = await mount(
      canvasElement,
      `<ark-input-wrapper id="token" label="Token" value="abc-123"></ark-input-wrapper>
       <ark-copy-button-wrapper for="token">Copiar</ark-copy-button-wrapper>`
    );
    await expect((copy.host.querySelector("ark-copy-button") as ArkCopyButton).value).toBe("abc-123");
    copy.destroy();

    const tabs = await mount(
      canvasElement,
      `<div>
        <ark-tab-panel-wrapper for="faixa" value="um">Painel um</ark-tab-panel-wrapper>
        <ark-tab-panel-wrapper for="faixa" value="dois">Painel dois</ark-tab-panel-wrapper>
      </div>
      <ark-tabs-wrapper id="faixa" label="Seções">
        <ark-tab-wrapper value="um">Um</ark-tab-wrapper>
        <ark-tab-wrapper value="dois">Dois</ark-tab-wrapper>
      </ark-tabs-wrapper>`
    );
    await userEvent.click(within(tabs.host).getByRole("tab", { name: "Dois" }));
    await waitFor(() => expect(within(tabs.host).getByText("Painel um")).not.toBeVisible());
    await expect(within(tabs.host).getByRole("tabpanel", { name: "Dois" })).toHaveTextContent("Painel dois");
    tabs.destroy();
  }
};

// Sem caixa própria, e pelo CSS da biblioteca: um atributo `style` no wrapper seria barrado por uma CSP sem
// 'unsafe-inline' em style-src.
export const WrappersWithoutABox = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const { host, destroy } = await mount(
      canvasElement,
      `<ark-accordion-wrapper><ark-accordion-item-wrapper heading="Seção"></ark-accordion-item-wrapper></ark-accordion-wrapper>
       <ark-breadcrumb-wrapper><ark-breadcrumb-item-wrapper>Início</ark-breadcrumb-item-wrapper></ark-breadcrumb-wrapper>
       <ark-command-palette-wrapper label="Comandos">
         <ark-command-item-wrapper value="a" label="A"></ark-command-item-wrapper>
       </ark-command-palette-wrapper>
       <ark-nav-wrapper label="Menu">
         <ark-nav-group-wrapper label="Conta">
           <ark-nav-item-wrapper value="perfil" label="Perfil"></ark-nav-item-wrapper>
           <ark-nav-item-wrapper hidden value="admin" label="Admin"></ark-nav-item-wrapper>
         </ark-nav-group-wrapper>
       </ark-nav-wrapper>
       <ark-stepper-wrapper label="Etapas"><ark-step-wrapper label="Dados"></ark-step-wrapper></ark-stepper-wrapper>
       <ark-tabs-wrapper label="Seções"><ark-tab-wrapper value="um">Um</ark-tab-wrapper></ark-tabs-wrapper>
       <ark-tab-panel-wrapper value="um">Painel</ark-tab-panel-wrapper>
       <ark-timeline-wrapper><ark-timeline-item-wrapper heading="Evento"></ark-timeline-item-wrapper></ark-timeline-wrapper>
       <ark-tree-wrapper label="Arquivos"><ark-tree-item-wrapper label="a" value="a"></ark-tree-item-wrapper></ark-tree-wrapper>
       <ark-dialog-wrapper label="Diálogo"></ark-dialog-wrapper>
       <ark-drawer-wrapper label="Gaveta"></ark-drawer-wrapper>
       <ark-menu-wrapper ariaLabel="Menu"></ark-menu-wrapper>
       <ark-popover-wrapper label="Painel"></ark-popover-wrapper>`
    );
    const selectors = [
      "ark-accordion-item-wrapper",
      "ark-breadcrumb-item-wrapper",
      "ark-command-item-wrapper",
      "ark-command-palette-wrapper",
      "ark-dialog-wrapper",
      "ark-drawer-wrapper",
      "ark-menu-wrapper",
      "ark-nav-group-wrapper",
      "ark-nav-item-wrapper",
      "ark-popover-wrapper",
      "ark-step-wrapper",
      "ark-tab-panel-wrapper",
      "ark-timeline-item-wrapper",
      "ark-tree-item-wrapper"
    ];
    const found = selectors.map((selector) => host.querySelector(selector) as HTMLElement);
    await expect(found.map((el) => [el.localName, getComputedStyle(el).display, el.hasAttribute("style")])).toEqual(
      selectors.map((selector) => [selector, "contents", false])
    );
    await expect(within(host).getByText("Perfil")).toBeVisible();
    await expect(within(host).getByText("Admin")).not.toBeVisible();
    destroy();

    // Numa grade do app, o wrapper de um painel fechado não ocupa uma célula.
    for (const tag of ["ark-dialog", "ark-drawer", "ark-menu", "ark-popover", "ark-command-palette"]) {
      const grid = await mount(
        canvasElement,
        `<div style="display: grid; grid-template-columns: repeat(2, 100px)">
          <b>A</b><${tag}-wrapper ariaLabel="Painel"></${tag}-wrapper><b>B</b>
        </div>`
      );
      const [a, b] = Array.from(grid.host.querySelectorAll("b"));
      await expect(b.offsetTop).toBe(a.offsetTop);
      await expect(b.offsetLeft - a.offsetLeft).toBe(100);
      grid.destroy();
    }
  }
};
