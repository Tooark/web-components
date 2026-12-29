import type { ArkDatepickerInvalidDetail } from "@tooark/core";
import { expect, userEvent, waitFor } from "storybook/test";

/** A cena, igual nos três frameworks: um campo de data com `max` e `keepInvalid`. */
export const REFUSED_PROPS = {
  input: true,
  mode: "date",
  lang: "pt",
  label: "Entrega",
  max: "2026-12-20",
  keepInvalid: true
} as const;

/** O que o handler do wrapper recebeu. */
export type RefusedLog = ArkDatepickerInvalidDetail[];

/**
 * Confere o texto recusado do ark-datepicker por um wrapper (React, Vue ou Angular): o handler recebe o detalhe do
 * evento, como o do `ark-change`, e o `keepInvalid` chega ao elemento.
 */
export async function expectDatepickerRefusedWrapper(canvasElement: HTMLElement, refused: RefusedLog): Promise<void> {
  const picker = canvasElement.querySelector("ark-datepicker") as HTMLElement;
  await waitFor(() => expect(picker.querySelector("ark-input")).toHaveAttribute("label", "Entrega"));
  const field = picker.querySelector('[data-ark="input"]') as HTMLInputElement;
  const message = "Use uma data até 20/12/2026";
  field.focus();
  await userEvent.keyboard("25/12/2026");
  await userEvent.tab();
  await expect(refused).toEqual([{ text: "25/12/2026", reason: "max", message }]);
  await expect(field.value).toBe("25/12/2026");
  await expect(picker.querySelector('[data-ark="input-error"]')).toHaveTextContent(message);
}
