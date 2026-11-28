import { expect, userEvent, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-breadcrumb (não é uma story: o nome do
// arquivo fica fora do glob). A cena, igual nos três: um breadcrumb "Trilha" com os itens "Início" (#inicio),
// "Docs" (#docs) e "Atual" (sem href), este com um ark-button href="#botao" "Botão" dentro; o onNavigate escreve
// `navigate:<href>` no log e cancela a navegação.
export async function expectBreadcrumbWrapper(scope: HTMLElement, log: string[]): Promise<void> {
  const nav = within(scope).getByRole("navigation", { name: "Trilha" });
  const items = Array.from(nav.querySelectorAll("ark-breadcrumb-item"));
  await expect(items[2]).toHaveAttribute("aria-current", "page");

  log.length = 0;
  await userEvent.click(within(nav).getByRole("link", { name: "Docs" }));
  await expect(log).toEqual(["navigate:#docs"]);

  // O ark-navigate de um ark-button dentro do breadcrumb não chega ao onNavigate (quem cancela aqui é a cena).
  const cancel = (event: Event) => event.preventDefault();
  scope.addEventListener("ark-navigate", cancel);
  await userEvent.click(within(nav).getByRole("link", { name: "Botão" }));
  scope.removeEventListener("ark-navigate", cancel);
  await expect(log).toEqual(["navigate:#docs"]);
}
