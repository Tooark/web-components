import { expect } from "storybook/test";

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
