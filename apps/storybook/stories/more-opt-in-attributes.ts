import { expect, userEvent, waitFor, within } from "storybook/test";

/**
 * Confere os recursos opt-in que a 1.10.0 acrescentou a elementos existentes, renderizados por um wrapper (React, Vue
 * ou Angular), na mesma cena nos três: cada prop nova chega ao elemento e produz o efeito dela. A cena tem um
 * ark-toggle-group com `orientation="vertical"` e três toggles (a, b, c); um ark-radio-group `variant="card"` com dois
 * rádios com helper; um ark-checkbox `variant="card"` com helper; um ark-card "Detalhe" com `href="#detalhe"`, um
 * `slot="media"` e um ark-button com `href="#interno"` em `slot="actions"`, cujo handler de navegação cancela e escreve
 * `card:<href>` no log; dois ark-progress sem `label`, um `variant="ring"` com valor 40, `show-value` e `lang="pt"` e
 * um com `segments="4"` e um `locale-json` que troca `progress` por "Etapas"; um ark-badge "Tag" com `removable`, cujo
 * handler escreve `remove` no log; um ark-breadcrumb `separator="slash"` com dois itens.
 */
export async function expectMoreOptInAttributes(canvasElement: HTMLElement, log: string[]): Promise<void> {
  const group = canvasElement.querySelector("ark-toggle-group") as HTMLElement;
  await waitFor(() => expect(group).toHaveAttribute("orientation", "vertical"));
  await waitFor(() => expect(getComputedStyle(group).flexDirection).toBe("column"));

  // variant="card" no grupo chega a cada rádio (que vira um cartão com borda), e no checkbox direto.
  const radios = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-radio"));
  await waitFor(() => expect(radios.map((radio) => radio.getAttribute("variant"))).toEqual(["card", "card"]));
  await expect(getComputedStyle(radios[0]).borderTopWidth).toBe("1px");
  const box = canvasElement.querySelector("ark-checkbox") as HTMLElement;
  await waitFor(() => expect(box).toHaveAttribute("variant", "card"));
  await expect(getComputedStyle(box).borderTopWidth).toBe("1px");

  // href no card: um link nomeado pelo título, e o handler do wrapper recebe só o ark-navigate do próprio card.
  const card = canvasElement.querySelector("ark-card") as HTMLElement;
  await expect(card.querySelector('[slot="media"]')).toHaveAttribute("data-ark", "card-media");
  // O ark-navigate do botão de dentro, que o handler do card não recebe, é cancelado aqui para o teste não navegar.
  canvasElement.addEventListener("ark-navigate", (event) => event.preventDefault());
  await userEvent.click(await within(card).findByRole("link", { name: "Detalhe" }));
  await expect(log).toEqual(["card:#detalhe"]);
  await userEvent.click(card.querySelector('ark-button [data-ark="button-link"]') as HTMLElement);
  await expect(log).toEqual(["card:#detalhe"]);

  // Anel e blocos no ark-progress.
  const [ring, steps] = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-progress"));
  await waitFor(() => expect(ring.querySelectorAll("circle")[1]).toHaveAttribute("stroke-dasharray", "40 100"));
  await expect(ring.querySelector('[data-ark="progress-value"]')).toHaveTextContent("40%");
  await expect(steps).toHaveAttribute("segments", "4");
  // Sem `label`, o nome da barra é a string do idioma, que o wrapper escolhe por `lang` e troca por `locale-json`.
  await expect(ring).toHaveAccessibleName("Progresso");
  await expect(steps).toHaveAccessibleName("Etapas");
  await expect((steps.querySelector('[data-ark="progress-track"]') as HTMLElement).style.maskImage).toContain(
    "repeating"
  );

  // removable no ark-badge: o botão próprio, nomeado com o texto, chega ao handler do wrapper.
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Remove Tag" }));
  await expect(log).toEqual(["card:#detalhe", "remove"]);

  // separator no ark-breadcrumb: o glifo do item depois do primeiro.
  const separator = canvasElement.querySelector('[data-ark="breadcrumb-item-separator"]') as HTMLElement;
  await waitFor(() => expect(separator).toHaveTextContent("/"));
}
