import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular das opções de faixa do ark-tabs e do ark-nav (não é
// uma story: o nome do arquivo fica fora do glob). A cena, igual nos três: um ark-tabs "Abas" com activation="manual",
// overflow="arrows", as ações separadas e as abas a e b; um ark-nav "Barra" em navbar com overflow="fade"; e um ark-nav
// "Menu" recolhido, com os nomes no trilho. `turnOff` desenha a cena de novo com as três opções booleanas em `false`.

export async function expectStripOptionsWrapper(scope: HTMLElement, turnOff: () => void): Promise<void> {
  const tabs = await waitFor(() => {
    const el = scope.querySelector<HTMLElement>("ark-tabs");
    expect(el?.querySelectorAll("ark-tab[role='tab']")).toHaveLength(2);
    return el!;
  });
  await expect(tabs).toHaveAttribute("activation", "manual");
  await expect(tabs).toHaveAttribute("overflow", "arrows");
  await expect(tabs.querySelector('[data-ark="tabs-scroll-end"]')).not.toBeNull();
  const list = tabs.querySelector('[data-ark="tabs-list"]')!;
  await expect(list).toHaveAttribute("role", "tablist");
  await expect(list).toHaveAccessibleName("Abas");
  await expect(tabs).not.toHaveAttribute("role");
  const ids = Array.from(tabs.querySelectorAll("ark-tab"), (tab) => tab.id);
  await waitFor(() => expect(list).toHaveAttribute("aria-owns", ids.join(" ")));

  const [bar, menu] = Array.from(scope.querySelectorAll<HTMLElement>("ark-nav"));
  await expect(bar).toHaveAttribute("overflow", "fade");
  await expect(bar.querySelectorAll('[data-ark-chrome^="edge-"]')).toHaveLength(2);
  await expect(menu).toHaveAttribute("rail-labels", "");

  // `false` tira o atributo: o `role="tablist"` volta para o host.
  turnOff();
  await waitFor(() => expect(tabs).toHaveAttribute("role", "tablist"));
  await expect(tabs).not.toHaveAttribute("separate-actions");
  await expect(tabs.querySelector('[data-ark="tabs-list"]')).toBeNull();
  await expect(menu).not.toHaveAttribute("rail-labels");
}
