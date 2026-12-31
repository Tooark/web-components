import { expect, waitFor } from "storybook/test";

// Os popups da biblioteca abrem na top layer, acima de qualquer `z-index` do app. O que fica na página não passa de
// `z-index: 1`: um cabeçalho fixo do app com 2 ou mais fica por cima do que rola embaixo dele.
const meta = {
  title: "Core/Stacking",
  // Só teste: roda na suíte, mas fica fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

const COMPONENTS = `
  <ark-scheduler view="week" date="2026-06-10" lang="pt" hour-start="8" hour-end="12"></ark-scheduler>
  <ark-drawer mode="inline" side="bottom" open label="Console" style="height: 160px">
    <span slot="actions"><button type="button">Limpar</button></span>
    <p style="height: 240px">Saída</p>
  </ark-drawer>
  <ark-nav aria-label="Menu" collapsible style="height: 200px">
    <strong slot="header">App</strong>
    <ark-nav-item value="a" label="Início"></ark-nav-item>
    <ark-nav-item value="b" label="Relatórios"></ark-nav-item>
  </ark-nav>
  <ark-nav aria-label="Seções" variant="navbar" overflow="arrows" style="width: 160px">
    <ark-nav-item value="a" label="Início"></ark-nav-item>
    <ark-nav-item value="b" label="Relatórios"></ark-nav-item>
  </ark-nav>
  <ark-tabs label="Arquivos" overflow="arrows" style="width: 100px">
    <ark-tab value="a">Primeiro</ark-tab>
    <ark-tab value="b">Segundo</ark-tab>
  </ark-tabs>
  <ark-carousel label="Fotos">
    <div style="height: 120px">Um</div>
    <div style="height: 120px">Dois</div>
  </ark-carousel>
  <ark-breadcrumb>
    <ark-breadcrumb-item href="#a">Início</ark-breadcrumb-item>
    <ark-breadcrumb-item href="#b">Relatórios</ark-breadcrumb-item>
    <ark-breadcrumb-item>Junho</ark-breadcrumb-item>
  </ark-breadcrumb>
  <ark-input label="Valor"><span slot="prefix">R$</span></ark-input>
  <ark-card href="#c">Relatório<div slot="footer"><button type="button">Baixar</button></div></ark-card>
  <ark-tree aria-label="Arquivos">
    <ark-tree-item label="src" expanded><ark-tree-item label="main.ts"></ark-tree-item></ark-tree-item>
  </ark-tree>`;

export const FixedHeader = {
  render: () => {
    const page = document.createElement("div");
    page.style.cssText = "position: relative; height: 320px; width: 720px; overflow: auto";
    page.innerHTML = `
      <header style="position: sticky; top: 0; z-index: 2; height: 56px; background: #1e293b; color: #fff">Cabeçalho do app</header>
      <div style="display: grid; gap: 24px; padding: 24px 0 400px">${COMPONENTS}</div>`;
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = canvasElement.firstElementChild as HTMLElement;
    const header = page.querySelector("header") as HTMLElement;
    const content = header.nextElementSibling as HTMLElement;
    page.scrollIntoView({ block: "nearest" });
    // As partes com z-index de cada componente, sem uma lista delas: uma parte nova entra na conta.
    const partsOf = (host: Element): HTMLElement[] =>
      Array.from(host.querySelectorAll<HTMLElement>("*")).filter(
        (el) => Number(getComputedStyle(el).zIndex) >= 1 && el.getClientRects().length > 0
      );
    await waitFor(() => expect(partsOf(content.querySelector("ark-scheduler")!).length).toBeGreaterThan(0));
    // A gaveta entra deslizando: mede com ela parada.
    await Promise.all(content.getAnimations({ subtree: true }).map((animation) => animation.finished));

    for (const host of Array.from(content.children)) {
      const parts = partsOf(host);
      await expect(parts.length, host.localName).toBeGreaterThan(0);
      for (const part of parts) {
        // Rola a página até a parte ficar embaixo do cabeçalho.
        const bar = header.getBoundingClientRect();
        const middle = bar.top + bar.height / 2;
        const before = part.getBoundingClientRect();
        page.scrollTop += before.top + before.height / 2 - middle;
        const box = part.getBoundingClientRect();
        await expect(Math.abs(box.top + box.height / 2 - middle), host.localName).toBeLessThan(2);
        const hit = document.elementFromPoint(box.left + box.width / 2, middle);
        await expect(hit, `${host.localName} ${part.getAttribute("data-ark") ?? part.localName}`).toBe(header);
      }
    }
  }
};
