import { expect, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-timer (não é uma story: o nome do arquivo fica
// fora do glob). A cena, igual nos três: um ark-timer "Desafio" com duration 2, rodando; os handlers escrevem
// `tick:<segundos>` e `expire` no log. E um "Prova" que monta rodando com o prazo já vencido: o fim dele não pode sair antes
// de o wrapper ligar os ouvintes, e escreve `late` no log.

export async function expectTimerWrapper(scope: HTMLElement, log: string[]): Promise<void> {
  const timer = await within(scope).findByRole("timer", { name: "Desafio" });
  await waitFor(() => expect(log).toContain("expire"), { timeout: 4000 });
  await expect(log.filter((entry) => entry !== "late")).toEqual(["tick:1", "tick:0", "expire"]);
  await expect(log.filter((entry) => entry === "late")).toHaveLength(1);
  await expect(timer.querySelector('[data-ark="timer-time"]')).toHaveTextContent("00:00");
}
