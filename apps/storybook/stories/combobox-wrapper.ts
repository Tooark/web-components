import { expect, userEvent, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-combobox (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: um combobox "Pessoa" com COMBOBOX_OPTIONS, value "ana", e handlers que
// escrevem `change:<value>` e `search:<query>` no log.

export const COMBOBOX_OPTIONS = [
  { value: "ana", label: "Ana Souza", description: "ana@exemplo.com" },
  { value: "joao", label: "João Lima", description: "joao@exemplo.com" }
];

export async function expectComboboxWrapper(scope: HTMLElement, log: string[]): Promise<void> {
  const el = scope.querySelector("ark-combobox") as HTMLElement & { value: string };
  const input = el.querySelector<HTMLInputElement>('input[role="combobox"]') as HTMLInputElement;
  await waitFor(() => expect(input).toHaveValue("Ana Souza"));
  await expect(input).toHaveAccessibleName("Pessoa");

  log.length = 0;
  await userEvent.clear(input);
  await userEvent.type(input, "jo");
  await expect(log).toEqual(["search:", "search:j", "search:jo"]);
  await userEvent.keyboard("{Enter}");
  await expect(log.at(-1)).toBe("change:joao");
  await expect(el.value).toBe("joao");
  await expect(input).toHaveValue("João Lima");
}
