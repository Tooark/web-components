import { expect, waitFor } from "storybook/test";

// Conferência comum às cenas dos wrappers React, Vue e Angular de `defaultChecked` e `defaultValue` (não é uma story: o
// nome do arquivo fica fora do glob). A cena, igual nos três: um <form> com um ArkCheckbox (`name="aceite"`, desmarcado,
// `defaultChecked`) e um ArkToggleGroup (`name="vista"`, `value="lista"`, `defaultValue="grade"`, itens "lista" e
// "grade"). O reset devolve o padrão dado pelo app, não o do primeiro connect.

export async function expectFormDefaultsWrapper(scope: HTMLElement): Promise<void> {
  const form = scope.querySelector("form") as HTMLFormElement;
  const checkbox = scope.querySelector("ark-checkbox") as HTMLElement & { checked: boolean; defaultChecked: boolean };
  const group = scope.querySelector("ark-toggle-group") as HTMLElement & { value: string; defaultValue: string | null };
  await waitFor(() => expect(checkbox.defaultChecked).toBe(true));
  await expect(group.defaultValue).toBe("grade");
  await expect(checkbox.checked).toBe(false);
  await expect(group.value).toBe("lista");
  form.reset();
  await waitFor(() => expect(checkbox.checked).toBe(true));
  await waitFor(() => expect(group.value).toBe("grade"));
}
