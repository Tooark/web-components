import { expect, userEvent, waitFor } from "storybook/test";

const meta = {
  title: "Core/AppUtilities",
  // Verificação do CSS entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Uma utility do Tailwind v4 do app num host `ark-*` vence a classe do componente para a mesma propriedade, em qualquer ordem de import: as utilities da lib ficam na subcamada `components.ark-utilities`. Aqui o `preview.css` (Tailwind sem prefixo) carrega antes do CSS da lib, a ordem em que o app perdia."
      }
    }
  }
};

export default meta;

export const AppUtilityWinsOnHosts = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.width = "320px";
    wrap.innerHTML = `
      <ark-button class="hidden" data-case="hidden">Some</ark-button>
      <ark-badge class="p-0" data-case="p-0">Sem padding</ark-badge>
      <div class="flex">
        <ark-checkbox class="items-start" data-case="items-start" label="Topo"></ark-checkbox>
        <div class="flex items-start" data-case="control"></div>
      </div>
      <ark-empty class="w-full" data-case="w-full" heading="Nada aqui"></ark-empty>
      <ark-button data-case="plain">Sem classe</ark-button>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = (id: string) => canvasElement.querySelector(`[data-case="${id}"]`) as HTMLElement;
    const style = (id: string) => getComputedStyle(host(id));

    // A utility do app vence a da lib no mesmo host (ark:inline-flex, ark:px-*, ark:items-center, ark:w-*).
    await expect(style("hidden").display).toBe("none");
    await expect(style("p-0").paddingLeft).toBe("0px");
    await expect(style("items-start").alignItems).toBe(style("control").alignItems);
    await expect(style("items-start").alignItems).not.toBe("center");
    await expect(host("w-full").getBoundingClientRect().width).toBe(320);
    // Sem classe do app, as da lib valem como sempre.
    await expect(style("plain").display).toBe("inline-flex");
  }
};

// Um utilitário de display do app no host de um overlay (`class="flex flex-col"` num diálogo, `grid` na paleta) ou no
// conteúdo rico de um tooltip, que vira o balão, não pode mostrá-lo fechado: o app vence as regras da lib desde a
// subcamada, e o `display: none` do host fechado perdia. Aberto, o display do app vale.
export const ClosedOverlaysStayHidden = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <button type="button" id="gatilho-popover" class="rounded border border-slate-300 px-2 py-1 text-sm">Popover</button>
      <button type="button" id="gatilho-menu" class="rounded border border-slate-300 px-2 py-1 text-sm">Menu</button>
      <ark-dialog class="flex flex-col" data-case="dialog" label="Diálogo"><p>Corpo</p></ark-dialog>
      <ark-drawer class="flex flex-col" data-case="drawer" label="Gaveta"><p>Corpo</p></ark-drawer>
      <ark-command-palette class="grid" data-case="palette"><ark-command-item value="a">Abrir</ark-command-item></ark-command-palette>
      <ark-menu class="flex" data-case="menu" for="gatilho-menu"><ark-menu-item>Item</ark-menu-item></ark-menu>
      <ark-popover class="flex" data-case="popover" for="gatilho-popover" label="Detalhes"><p>Corpo</p></ark-popover>
      <ark-tooltip data-case="tooltip">
        <button type="button" class="rounded border border-slate-300 px-2 py-1 text-sm">Dica</button>
        <div slot="content" class="flex flex-col gap-1"><strong>Rico</strong><span>Linha</span></div>
      </ark-tooltip>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = (id: string) => canvasElement.querySelector(`[data-case="${id}"]`) as HTMLElement;
    const bubble = (): HTMLElement => host("tooltip").querySelector('[data-ark="tooltip-bubble"]') as HTMLElement;
    const display = (el: HTMLElement): string => getComputedStyle(el).display;

    // Fechados: nada na página, apesar da classe do app.
    await waitFor(() => expect(bubble()).not.toBeNull());
    for (const id of ["dialog", "drawer", "palette", "menu", "popover"]) await expect(display(host(id))).toBe("none");
    await expect(display(bubble())).toBe("none");

    // Aberto, o display do app vale; fechado de novo, some (o diálogo anima a saída antes).
    const dialog = host("dialog") as HTMLElement & { show(): void; close(): void };
    dialog.show();
    await expect(display(dialog)).toBe("flex");
    dialog.close();
    await waitFor(() => expect(display(dialog)).toBe("none"), { timeout: 3000 });

    // Popover auto: a transição de saída (allow-discrete) ainda termina escondendo o painel.
    const popover = host("popover");
    await userEvent.click(canvasElement.querySelector("#gatilho-popover") as HTMLElement);
    await waitFor(() => expect(display(popover)).toBe("flex"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(display(popover)).toBe("none"), { timeout: 3000 });

    const menu = host("menu");
    await userEvent.click(canvasElement.querySelector("#gatilho-menu") as HTMLElement);
    await waitFor(() => expect(display(menu)).toBe("flex"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(display(menu)).toBe("none"), { timeout: 3000 });

    // Conteúdo rico do tooltip: aparece no foco do gatilho e some ao sair.
    const trigger = host("tooltip").querySelector("button") as HTMLElement;
    trigger.focus();
    await waitFor(() => expect(display(bubble())).toBe("flex"), { timeout: 3000 });
    trigger.blur();
    await waitFor(() => expect(display(bubble())).toBe("none"), { timeout: 3000 });
  }
};

// CSS do app fora de camada vence as camadas da lib, qualquer que seja o seletor: um reset global alcança os nós de
// dentro dos componentes. Em `base.app`, a receita dos READMEs, os componentes voltam a vencer, mesmo com a folha do app
// carregada depois da lib, como aqui.
export const GlobalResetInBaseApp = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <ark-button>Salvar</ark-button>
      <ark-input label="Nome" value="Ana"></ark-input>
      <ark-checkbox label="Aceito"></ark-checkbox>
      <ark-switch label="Avisos" checked></ark-switch>
      <ark-badge>Novo</ark-badge>
      <ark-card heading="Título">Conteúdo</ark-card>
      <button type="button" class="border p-4" data-case="do-app">Do app</button>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // O reset escrito à mão e a parte da base do Tailwind v3 que apagava os controles.
    const reset = `
      *, ::before, ::after { margin: 0; padding: 0; border: 0 solid; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000 }
      button, input, select { background-color: transparent; background-image: none; color: inherit }`;
    const props = ["padding", "margin", "border-width", "background-color", "color", "box-shadow"];
    const look = async (): Promise<string[]> => {
      await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
      const nodes = canvasElement.querySelectorAll("[class*='ark:'], [class*='ark:'] *");
      return [...nodes].map((node) => {
        const style = getComputedStyle(node);
        return `${node.localName}: ${props.map((prop) => style.getPropertyValue(prop)).join(" | ")}`;
      });
    };
    await waitFor(() => expect(canvasElement.querySelector("ark-switch button")).not.toBeNull());
    const before = await look();
    await expect(before.length).toBeGreaterThan(10);

    const sheet = document.createElement("style");
    canvasElement.append(sheet);
    sheet.textContent = reset;
    await expect(await look()).not.toEqual(before);

    sheet.textContent = `@layer base.app { ${reset} }`;
    await expect(await look()).toEqual(before);
    // E continua valendo no app, abaixo das classes dele.
    const own = getComputedStyle(canvasElement.querySelector("[data-case='do-app']") as HTMLElement);
    await expect(own.marginTop).toBe("0px");
    await expect(own.paddingTop).toBe("16px");
  }
};
