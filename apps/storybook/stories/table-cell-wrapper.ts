import type { ArkDataViewColumn, ArkDataViewLayout } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";

// Conferência comum às cenas dos wrappers do ark-data-view com controles do app nas células (não é uma story: o nome do
// arquivo fica fora do glob). A cena, igual em cada framework: um data-view com CELL_ROWS e CELL_COLUMNS, em que o
// framework desenha, no nome de cada registro,
//  - `active`: um <button aria-pressed> "Ativo: <nome>", que liga e desliga o próprio registro;
//  - `team`: um <input> controlado "Time de <nome>", que grava o registro a cada tecla e, ao perder o foco, conta em
//    `blurs` e grava uma lista nova, como o campo que salva na saída;
//  - `draft`: um <input> "Rascunho de <nome>", que o app não lê.
// Na segunda montagem (`body`) os três vão no corpo do card, e a apresentação começa em "cards".

export type CellRow = { id: number; name: string; active: boolean; team: string };

export const CELL_ROWS: CellRow[] = [
  { id: 1, name: "Ana Lima", active: true, team: "Plataforma" },
  { id: 2, name: "Bruno Reis", active: true, team: "Produto" },
  { id: 3, name: "Carla Dias", active: false, team: "Suporte" }
];

// O título não é a primeira coluna: nos cards ele passa para a frente das outras.
export const CELL_COLUMNS: ArkDataViewColumn<CellRow>[] = [
  { key: "active", label: "Situação" },
  { key: "name", label: "Nome", cardRole: "title" },
  { key: "team", label: "Time" },
  { key: "draft", label: "Rascunho" }
];

/** O que a cena dá à conferência; cada função só volta com a mudança aplicada pelo framework. */
export type CellScene = {
  update: (change: (rows: CellRow[]) => CellRow[]) => void | Promise<void>;
  show: (view: ArkDataViewLayout) => void | Promise<void>;
  blurs: number;
};

export async function expectCellWrapper(scope: HTMLElement, scene: CellScene, body: boolean): Promise<void> {
  const canvas = within(scope);
  const field = (label: string) => canvas.getByRole("textbox", { name: `${label} de Bruno Reis` }) as HTMLInputElement;
  const toggle = await waitFor(() => canvas.getByRole("button", { name: "Ativo: Bruno Reis" }));
  const team = field("Time");
  const draft = field("Rascunho");

  // O botão que muda o próprio registro continua em foco, e o segundo Espaço age de novo.
  toggle.focus();
  for (const pressed of ["false", "true"]) {
    await userEvent.keyboard(" ");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", pressed));
    await expect(toggle).toHaveFocus();
  }

  // O campo que grava a lista a cada tecla recebe o texto inteiro, e para o app o foco não saiu dele.
  team.focus();
  team.setSelectionRange(7, 7);
  await userEvent.keyboard(" novo");
  await waitFor(() => expect(team).toHaveValue("Produto novo"));
  await expect(team).toHaveFocus();
  await expect(scene.blurs).toBe(0);

  // O que o app não lê fica no campo, com o foco e o cursor, quando outra linha muda e quando a tabela vira cards.
  draft.focus();
  await expect(scene.blurs).toBe(1);
  await userEvent.keyboard("abc");
  draft.setSelectionRange(1, 1);
  const kept = async (): Promise<void> => {
    await expect(draft).toHaveFocus();
    await expect(draft).toHaveValue("abc");
    await expect(draft.selectionStart).toBe(1);
  };
  await scene.update((rows) => rows.map((row) => (row.id === 3 ? { ...row, name: "Carla Nova" } : row)));
  await waitFor(() => expect(field("Time").closest("ark-data-view")).toHaveTextContent("Carla Nova"));
  await kept();
  if (!body) {
    await scene.show("cards");
    await waitFor(() => expect(scope.querySelectorAll("li[data-ark-row]")).toHaveLength(3));
    await kept();
  }

  // Dois registros com a mesma chave aparecem os dois, e o que sai da lista leva o conteúdo junto.
  const drafts = () => canvas.queryAllByRole("textbox", { name: /^Rascunho/ });
  for (let pass = 0; pass < 2; pass += 1) {
    await scene.update((rows) => [rows[0], { ...rows[0], name: "Ana Souza" }]);
    await waitFor(() => expect(drafts()).toHaveLength(2));
    await expect(canvas.getByRole("textbox", { name: "Rascunho de Ana Souza" })).toBeVisible();
  }
  await scene.update(() => []);
  await waitFor(() => expect(drafts()).toHaveLength(0));
}
