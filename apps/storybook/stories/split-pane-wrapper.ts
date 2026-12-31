import type { ArkSplitPane } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-split-pane (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: dois painéis, o primeiro com data-label="Lateral" e data-collapsible,
// `stepButtons` ligado e um `breakpoint` maior que qualquer tela. `turnOff` desenha a cena de novo com `stepButtons` em
// `false` e sem `breakpoint`.

export async function expectSplitPaneWrapper(scope: HTMLElement, turnOff: () => void): Promise<void> {
  const pane = await waitFor(() => {
    const el = scope.querySelector<ArkSplitPane>("ark-split-pane");
    expect(el?.querySelector('[data-ark="split-pane-steps"]')).toBeTruthy();
    return el!;
  });
  await expect(pane).toHaveAttribute("step-buttons", "");
  await expect(pane.direction).toBe("vertical");
  await userEvent.click(within(pane).getByRole("button", { name: "Enlarge Lateral" }));
  await expect(pane).toHaveAttribute("sizes", "35,65");
  within(pane).getByRole("separator", { name: "Resize Lateral" }).focus();
  await userEvent.keyboard("{Enter}");
  await expect(pane).toHaveAttribute("sizes", "0,100");

  turnOff();
  await waitFor(() => expect(pane).not.toHaveAttribute("step-buttons"));
  await expect(pane.querySelector('[data-ark="split-pane-steps"]')).toBeNull();
  await waitFor(() => expect(pane).not.toHaveAttribute("breakpoint"));
  await expect(pane.direction).toBe("horizontal");
}
