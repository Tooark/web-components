import { expect, waitFor } from "storybook/test";

/**
 * Confere os recursos opt-in que a 1.10.0 acrescentou a elementos existentes, renderizados por um wrapper (React, Vue
 * ou Angular), na mesma cena nos três: cada prop nova chega ao elemento e produz o efeito dela. A cena tem um
 * ark-toggle-group com `orientation="vertical"` e três toggles (a, b, c).
 */
export async function expectMoreOptInAttributes(canvasElement: HTMLElement): Promise<void> {
  const group = canvasElement.querySelector("ark-toggle-group") as HTMLElement;
  await waitFor(() => expect(group).toHaveAttribute("orientation", "vertical"));
  await waitFor(() => expect(getComputedStyle(group).flexDirection).toBe("column"));
}
