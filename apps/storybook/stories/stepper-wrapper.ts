import { expect, userEvent, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-stepper (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: um ark-stepper "Lição" com `controls` e os passos "Região", "AZs" (com um
// <input type="checkbox"> "Revisar" na descrição) e "VPC"; o handler de troca escreve `change:<value>` no log.

export async function expectStepperWrapper(scope: HTMLElement, log: string[]): Promise<void> {
  const group = await within(scope).findByRole("group", { name: "Lição" });
  const steps = () => Array.from(group.querySelectorAll<HTMLButtonElement>('[data-ark-chrome="step"]'));
  await waitFor(() => expect(steps()).toHaveLength(3));
  await waitFor(() => expect(steps()[0]).toHaveAttribute("aria-current", "step"));

  await userEvent.click(steps()[1]);
  await expect(log).toEqual(["change:1"]);
  // O change do campo de dentro da descrição não chega ao handler do indicador.
  await userEvent.click(within(group).getByRole("checkbox", { name: "Revisar" }));
  await expect(log).toEqual(["change:1"]);
  await userEvent.click(within(group).getByRole("button", { name: "Next step" }));
  await expect(log).toEqual(["change:1", "change:2"]);
}
