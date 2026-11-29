import { expect, userEvent, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-tab-panel (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: um ark-tabs "Seções" com as abas t1 "Um" e t2 "Dois", e depois dele os
// painéis t1 (só texto, "Painel um") e t2 (um botão "Ação").

export async function expectTabPanelsWrapper(scope: HTMLElement): Promise<void> {
  const canvas = within(scope);
  const panel = (value: string) => scope.querySelector<HTMLElement>(`ark-tab-panel[value="${value}"]`)!;
  const one = await canvas.findByRole("tab", { name: "Um" });

  await waitFor(() => expect(panel("t1")).toBeVisible());
  await expect(panel("t1")).toHaveAttribute("role", "tabpanel");
  await expect(panel("t1")).toHaveAccessibleName("Um");
  await expect(one).toHaveAttribute("aria-controls", panel("t1").id);
  await expect(panel("t1")).toHaveAttribute("tabindex", "0");
  await expect(panel("t2")).not.toBeVisible();

  await userEvent.click(canvas.getByRole("tab", { name: "Dois" }));
  await waitFor(() => expect(panel("t2")).toBeVisible());
  await expect(panel("t1")).not.toBeVisible();
  await expect(panel("t2")).not.toHaveAttribute("tabindex");
  await expect(within(panel("t2")).getByRole("button", { name: "Ação" })).toBeVisible();
}
