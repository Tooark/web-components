import { expect, userEvent, waitFor } from "storybook/test";

// Conferência comum às cenas dos wrappers React, Vue e Angular com o valor do campo no estado do app (não é uma story: o
// nome do arquivo fica fora do glob). O atributo `value` é o valor inicial, ao qual um reset volta, e aparece no HTML da
// página: o que a pessoa digita não pode ir para lá. A cena, igual nos três, é um <form> com:
//  - um ArkInput `name="nome"`, que começa com "Ana", e um ArkTextarea `name="nota"`, que começa com "Ligar";
//  - um ArkInput `name="senha"` com `type="password"`, que começa vazio e que o botão `[data-step]` tira da tela e traz
//    de volta;
//  - um <output> com o tamanho dos três valores no estado, que mostra que o framework já devolveu o que foi digitado.
// Cada campo guarda no estado o texto digitado e o recebe de volta em `value`.
export async function expectFieldValueWrapper(scope: HTMLElement): Promise<void> {
  const form = scope.querySelector("form") as HTMLFormElement;
  const step = scope.querySelector("[data-step]") as HTMLElement;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
  const type = async (name: string, text: string, sizes: string): Promise<void> => {
    await userEvent.type(field(name), text);
    await waitFor(() => expect(form.querySelector("output")?.textContent).toBe(sizes));
  };

  await type("senha", "S3nha-forte", "3/5/11");
  await expect(field("senha")).toHaveValue("S3nha-forte");
  await expect(form.outerHTML, "a senha enquanto é digitada").not.toContain("S3nha");

  // Quem volta um passo num cadastro: o campo é criado de novo, com a senha já no estado.
  await userEvent.click(step);
  await waitFor(() => expect(field("senha")).toBeNull());
  await userEvent.click(step);
  await waitFor(() => expect(field("senha")).toHaveValue("S3nha-forte"));
  await expect(form.outerHTML, "a senha de volta à tela").not.toContain("S3nha");
  await type("senha", "!", "3/5/12");
  await expect(field("senha")).toHaveValue("S3nha-forte!");
  await expect(form.outerHTML, "a senha editada depois de voltar").not.toContain("S3nha");

  await type("nome", "Bia", "6/5/12");
  await type("nota", "Bia", "6/8/12");
  await expect(field("nome")).toHaveValue("AnaBia");
  await expect(field("nota")).toHaveValue("LigarBia");
  await expect(form.outerHTML, "o texto digitado").not.toContain("Bia");
  form.reset();
  await waitFor(() => expect(field("nome")).toHaveValue("Ana"));
  await expect(field("nota")).toHaveValue("Ligar");
  await expect(field("senha")).toHaveValue("");
}
