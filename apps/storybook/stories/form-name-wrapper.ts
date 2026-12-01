import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do `name` dos seletores desenhados (não é uma
// story: o nome do arquivo fica fora do glob). A cena, igual nos três: um <form> com um ark-toggle-group
// (name="filtros", multiple, value="a,b", itens a, b e c), um ark-shape-picker (name="forma", value="circle") e um
// ark-color-swatches (name="cor", value="#111111", cores #111111 e #222222).

export async function expectFormNameWrapper(scope: HTMLElement): Promise<void> {
  const form = scope.querySelector("form") as HTMLFormElement;
  const data = (): FormData => new FormData(form);
  await waitFor(() => expect(data().getAll("filtros")).toEqual(["a", "b"]));
  await expect(data().get("forma")).toBe("circle");
  await expect(data().get("cor")).toBe("#111111");
  await expect(form.querySelector("ark-toggle-group")).toHaveAttribute("name", "filtros");
  await expect(form.querySelector("ark-shape-picker")).toHaveAttribute("name", "forma");
  await expect(form.querySelector("ark-color-swatches")).toHaveAttribute("name", "cor");

  // Uma escolha da pessoa muda o que vai, e o reset devolve o inicial.
  (form.querySelector('ark-toggle[value="c"]') as HTMLElement).click();
  (form.querySelector("ark-color-swatches") as HTMLElement & { select(value: string): void }).select("#222222");
  await expect(data().getAll("filtros")).toEqual(["a", "b", "c"]);
  await expect(data().get("cor")).toBe("#222222");
  form.reset();
  // Cada seletor volta na própria tarefa, depois dos campos nativos.
  await waitFor(() => expect(data().getAll("filtros")).toEqual(["a", "b"]));
  await waitFor(() => expect(data().get("cor")).toBe("#111111"));
}
