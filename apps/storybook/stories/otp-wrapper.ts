import { expect, userEvent, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-otp-input (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: um ark-otp-input "Código" com length 4; o handler de completo escreve
// `complete:<value>` no log.

export async function expectOtpWrapper(scope: HTMLElement, log: string[]): Promise<void> {
  const input = await within(scope).findByLabelText("Código");
  await expect(input).toHaveAttribute("autocomplete", "one-time-code");
  await userEvent.click(input);
  await userEvent.keyboard("12a34");
  await expect(log).toEqual(["complete:1234"]);
}
