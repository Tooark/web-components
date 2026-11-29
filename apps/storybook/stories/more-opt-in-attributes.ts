import { expect, waitFor } from "storybook/test";

/**
 * Confere os recursos opt-in que a 1.10.0 acrescentou a elementos existentes, renderizados por um wrapper (React, Vue
 * ou Angular), na mesma cena nos três: cada prop nova chega ao elemento e produz o efeito dela. A cena tem um
 * ark-toggle-group com `orientation="vertical"` e três toggles (a, b, c); um ark-radio-group `variant="card"` com dois
 * rádios com helper; um ark-checkbox `variant="card"` com helper.
 */
export async function expectMoreOptInAttributes(canvasElement: HTMLElement): Promise<void> {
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
}
