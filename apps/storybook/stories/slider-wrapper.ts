import { expect, userEvent, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-slider (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: um ark-slider "Volume" com value 30, marcas [0, 50, 100] e um `format`
// que escreve "<n>%"; o handler de change escreve `change:<value>` no log.

export const formatPercent = (value: number): string => `${value}%`;

export async function expectSliderWrapper(scope: HTMLElement, log: string[]): Promise<void> {
  const thumb = await within(scope).findByRole("slider", { name: "Volume" });
  await expect(thumb).toHaveAttribute("aria-valuenow", "30");
  await waitFor(() => expect(thumb).toHaveAttribute("aria-valuetext", "30%"));
  await expect(scope.querySelector('[data-ark="slider-marks"]')?.children).toHaveLength(3);
  thumb.focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect(log).toEqual(["change:31"]);
  await expect(thumb).toHaveAttribute("aria-valuetext", "31%");
}
