import type { ArkSelectOption } from "@tooark/core";
import { expect, userEvent } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-select (não é uma story: o nome do arquivo fica
// fora do glob). A cena, igual nos três: um <form> com um ark-select `name="uf"`, `placeholder="Escolha"`, `value` e
// `options` no estado do app, que guarda a escolha da pessoa. `set` troca o estado e espera o framework aplicar.
//
// O React grava só a prop que mudou, e `value` antes de `options`: um valor que chegava com a lista, ou antes dela, se
// perdia, e o formulário enviava uma opção diferente do estado do app.

export type SelectState = { value?: string; options?: ArkSelectOption[] };

const SP: ArkSelectOption = { value: "sp", label: "São Paulo" };
const RJ: ArkSelectOption = { value: "rj", label: "Rio de Janeiro" };
const MG: ArkSelectOption = { value: "mg", label: "Minas Gerais" };

export async function expectSelectFollowsState(
  scope: HTMLElement,
  set: (state: SelectState) => Promise<void>
): Promise<void> {
  const select = scope.querySelector("ark-select select") as HTMLSelectElement;
  const field = (): [string | undefined, FormDataEntryValue | null] => [
    select.selectedOptions[0]?.textContent ?? undefined,
    new FormData(scope.querySelector("form") as HTMLFormElement).get("uf")
  ];

  await set({ value: "rj", options: [SP, RJ] });
  await expect(field(), "valor e lista juntos").toEqual(["Rio de Janeiro", "rj"]);

  await set({ value: "mg" });
  await expect(field(), "valor que ainda não está na lista").toEqual(["Escolha", null]);
  await set({ options: [SP, RJ, MG] });
  await expect(field(), "a lista chega depois do valor").toEqual(["Minas Gerais", "mg"]);

  await set({ options: [SP, RJ] });
  await expect(field(), "a opção sai da lista").toEqual(["Escolha", null]);
  await set({ value: "sp" });
  await set({ options: [SP, RJ, MG] });
  await expect(field(), "o app escreveu outro valor antes de ela voltar").toEqual(["São Paulo", "sp"]);

  await userEvent.selectOptions(select, "rj");
  await set({ options: [MG, RJ, SP] });
  await expect(field(), "escolha da pessoa, guardada pelo app").toEqual(["Rio de Janeiro", "rj"]);

  await set({ value: undefined });
  await expect(field(), "valor tirado pelo app").toEqual(["Escolha", null]);
  await set({ options: [SP, RJ, MG] });
  await expect(field(), "valor tirado não volta com a lista").toEqual(["Escolha", null]);
}
