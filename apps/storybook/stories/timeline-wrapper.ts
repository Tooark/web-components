import { expect, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-timeline (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: um ark-timeline com `orientation="horizontal"` e dois itens, "Concluiu"
// (datetime 2026-11-20, intent success, descrição "Seis lições") e "Começou".

export async function expectTimelineWrapper(scope: HTMLElement): Promise<void> {
  const list = await within(scope).findByRole("list");
  const items = within(list).getAllByRole("listitem");
  await expect(items).toHaveLength(2);
  await waitFor(() => expect(items[0].querySelector("time")).toHaveAttribute("datetime"));
  await expect(items[0]).toHaveTextContent("Concluiu");
  await expect(items[0]).toHaveTextContent("Seis lições");
  await expect(items[0].querySelector('[data-ark="timeline-item-marker"]')).toHaveClass("ark:bg-success");
  await waitFor(() => expect(items[1]).toHaveAttribute("data-ark-last"));
  await expect(items[0]).not.toHaveAttribute("data-ark-last");
  // A prop orientation chega ao elemento, que grava a direção nos itens (também atrás do wrapper Angular).
  await expect(list).toHaveAttribute("orientation", "horizontal");
  await waitFor(() => expect(items[1]).toHaveAttribute("data-ark-orientation", "horizontal"));
  await expect(items[1].getBoundingClientRect().left).toBeGreaterThanOrEqual(
    items[0].getBoundingClientRect().right - 1
  );
}
