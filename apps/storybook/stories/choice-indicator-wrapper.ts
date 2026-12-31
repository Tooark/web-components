import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do `indicator` (não é uma story: o nome do arquivo fica
// fora do glob). A cena, igual nos três: um ark-toggle-group com `indicator` e dois itens sem ele, um ark-toggle solto e
// um ark-shape-picker, os dois com `indicator`. `set` desenha a cena de novo com o `indicator` dos três ligado ou não.

export async function expectChoiceIndicatorWrapper(
  scope: HTMLElement,
  set: (on: boolean) => void | Promise<void>
): Promise<void> {
  const elements = Array.from(
    scope.querySelectorAll<HTMLElement & { indicator: boolean }>("ark-toggle-group, ark-toggle, ark-shape-picker")
  );
  await expect(elements).toHaveLength(5);
  const marked = (): (string | null)[] => elements.map((element) => element.getAttribute("indicator"));

  // O grupo grava nos dois itens o que só ele recebeu.
  await waitFor(() => expect(marked()).toEqual(["", "", "", "", ""]));
  await expect(elements.every((element) => element.indicator)).toBe(true);
  await set(false);
  await waitFor(() => expect(marked()).toEqual([null, null, null, null, null]));
  await set(true);
  await waitFor(() => expect(marked()).toEqual(["", "", "", "", ""]));
}
