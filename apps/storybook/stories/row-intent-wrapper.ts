import type { ArkDataViewColumn, ArkIntent } from "@tooark/core";
import { expect, waitFor } from "storybook/test";

// Conferência comum às cenas dos wrappers React, Vue e Angular de `rowIntent` e `rowIntentLabel` (não é uma story: o
// nome do arquivo fica fora do glob). A cena, igual nos três: um data-view em tabela com ROW_INTENT_ROWS e
// ROW_INTENT_COLUMNS, `rowIntent` = rowIntentOf e `rowIntentLabel` = rowIntentLabelOf.

/** Registro das cenas: o segundo está atrasado. */
export type LateRow = { id: number; name: string; late: boolean };

export const ROW_INTENT_ROWS: LateRow[] = [
  { id: 1, name: "Ana", late: false },
  { id: 2, name: "Bia", late: true }
];

export const ROW_INTENT_COLUMNS: ArkDataViewColumn<LateRow>[] = [{ key: "name", label: "Nome", rowHeader: true }];

/** Destaque das cenas: `danger` no atrasado. */
export const rowIntentOf = (row: LateRow): ArkIntent | null => (row.late ? "danger" : null);

/** Texto do destaque das cenas. */
export const rowIntentLabelOf = (row: LateRow): string => (row.late ? "Atrasado" : "");

/** As funções chegam ao elemento como propriedades (a mesma referência) e destacam só o registro atrasado. */
export async function expectRowIntentWrapper(scope: HTMLElement): Promise<void> {
  const view = scope.querySelector("ark-data-view") as HTMLElement & {
    rowIntent: unknown;
    rowIntentLabel: unknown;
  };
  const late = await waitFor(() => view.querySelector('[data-ark-row="2"][data-ark-intent="danger"]') as HTMLElement);
  await expect(view.rowIntent === rowIntentOf).toBe(true);
  await expect(view.rowIntentLabel === rowIntentLabelOf).toBe(true);
  await expect(late.querySelector('[data-ark="data-view-row-intent"]')?.textContent).toBe("Atrasado, ");
  await expect(view.querySelector('[data-ark-row="1"]')?.hasAttribute("data-ark-intent")).toBe(false);
  await expect(view.hasAttribute("row-intent")).toBe(false);
}
