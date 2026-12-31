import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-resolve do ark-combobox (não é uma story: o nome
// do arquivo fica fora do glob). A cena, igual nos três: um combobox "Cliente" com `mode="server"`, value "42" e nenhuma
// opção, e um handler que escreve `resolve:<value>` no log e responde com COMBOBOX_ANSWER em `knownOptions`.

export const COMBOBOX_ANSWER = [{ value: "42", label: "Maria Costa" }];

// O app só tem o código do cliente. O evento sai logo depois de o elemento montar, então o ouvinte do wrapper precisa
// estar lá a tempo.
export async function expectComboboxAnswer(scope: HTMLElement, log: string[]): Promise<void> {
  const input = scope.querySelector<HTMLInputElement>('input[role="combobox"]') as HTMLInputElement;
  await waitFor(() => expect(input).toHaveValue("Maria Costa"));
  await expect(input).toHaveAccessibleName("Cliente");
  await new Promise((resolve) => setTimeout(resolve, 30));
  await expect(log).toEqual(["resolve:42"]);
}
