import { expect, userEvent, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-slider (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: um ark-slider "Volume" com value 30, marcas [0, 50, 100] e um `format`
// que escreve "<n>%"; o handler de change escreve `change:<value>` no log.

export const formatPercent = (value: number): string => `${value}%`;

export async function expectSliderWrapper(scope: HTMLElement, log: string[]): Promise<void> {
  const thumb = await within(scope).findByRole("slider", { name: "Volume" });
  await expect(thumb).toHaveAttribute("aria-valuenow", "30");
  await waitFor(() => expect(thumb).toHaveAttribute("aria-valuetext", "30%"));
  // O React e o Vue entregam o `format` depois de o elemento entrar na página, com as marcas já escritas.
  const marks = scope.querySelectorAll('[data-ark="slider-marks"] > *');
  await expect(Array.from(marks, (mark) => mark.textContent)).toEqual(["0%", "50%", "100%"]);
  thumb.focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect(log).toEqual(["change:31"]);
  await expect(thumb).toHaveAttribute("aria-valuetext", "31%");
}
