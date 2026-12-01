import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do `variant="chip"` (não é uma story: o nome do
// arquivo fica fora do glob). A cena, igual nos três: um ark-toggle-group com `variant="chip"` e dois itens sem
// variante própria, "Design" e "Código N" (N muda a cada render), e um ark-toggle solto com `variant="chip"`.
// `rerender` desenha a cena de novo com outro N: o wrapper do item não pode tirar a variante que o grupo gravou.

export async function expectChipGroupWrapper(scope: HTMLElement, rerender: () => void | Promise<void>): Promise<void> {
  const group = scope.querySelector("ark-toggle-group") as HTMLElement;
  const items = (): HTMLElement[] => Array.from(group.querySelectorAll<HTMLElement>("ark-toggle"));
  const alone = Array.from(scope.querySelectorAll<HTMLElement>("ark-toggle")).find(
    (toggle) => !group.contains(toggle)
  ) as HTMLElement;
  const chips = async (): Promise<void> => {
    await waitFor(() => expect(items().map((item) => item.getAttribute("variant"))).toEqual(["chip", "chip"]));
    for (const item of items()) await expect(item).toHaveClass("ark:rounded-full");
  };

  await expect(group).toHaveAttribute("variant", "chip");
  // O grupo chip não desenha a trilha: os itens são pílulas soltas com espaço entre elas.
  await expect(group).toHaveClass("ark:flex-wrap");
  await expect(items()).toHaveLength(2);
  await chips();
  await expect(alone).toHaveAttribute("variant", "chip");
  await expect(alone).toHaveClass("ark:rounded-full");

  await rerender();
  await waitFor(() => expect(items()[1]).toHaveTextContent("Código 2"));
  await chips();
  await expect(alone).toHaveAttribute("variant", "chip");
}
