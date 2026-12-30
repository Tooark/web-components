import { expect, waitFor } from "storybook/test";
import { hearAnnouncements } from "./announcements";

// Conferência comum às stories dos wrappers React, Vue e Angular do estado dos campos (não é uma story: o nome do
// arquivo fica fora do glob). A cena, igual nos três: um parágrafo de id "estado-nota" com "Nota da página." e, depois
// dele, um campo de cada tipo, na ordem de FIELD_STATE_TAGS e com a tag no `label`. Com uma mensagem, todos têm
// `required`, `requiredMark` (menos o interruptor, que não o tem), `error`, `errorMessage`, `announceError` e o
// `aria-describedby` na nota. Sem ela, nada disso, e o `aria-labelledby` na nota.

/** Os campos da cena, na ordem. */
export const FIELD_STATE_TAGS = [
  "ark-input",
  "ark-textarea",
  "ark-select",
  "ark-combobox",
  "ark-datepicker",
  "ark-file-input",
  "ark-otp-input",
  "ark-checkbox",
  "ark-switch",
  "ark-radio-group"
];

/** A mensagem com que a cena nasce. */
export const FIELD_STATE_MESSAGE = "Veja este campo.";

const STATE_ATTRS = ["required", "required-mark", "error", "error-message", "announce-error", "aria-describedby"];

export async function expectFieldStateWrapper(
  scope: HTMLElement,
  show: (message?: string) => void | Promise<void>
): Promise<void> {
  const { said, stop } = hearAnnouncements();
  const hosts = FIELD_STATE_TAGS.map((tag) => scope.querySelector(tag) as HTMLElement);
  const controls: HTMLElement[] = [];
  for (const host of hosts) {
    await waitFor(() => expect(host).toHaveAttribute("announce-error", ""));
    await expect(host).toHaveAttribute("required", "");
    await expect(host).toHaveAttribute("error", "");
    await expect(host).toHaveAttribute("error-message", FIELD_STATE_MESSAGE);
    await expect(host.querySelectorAll('[data-ark$="-required-mark"]')).toHaveLength(
      host.localName === "ark-switch" ? 0 : 1
    );
    const invalid = '[aria-invalid="true"]';
    await waitFor(() => expect(host.matches(invalid) || host.querySelector(invalid)).toBeTruthy());
    const control = host.matches(invalid) ? host : (host.querySelector(invalid) as HTMLElement);
    // O campo de arquivo diz antes que é obrigatório: o papel de botão não tem `aria-required`.
    await expect(control).toHaveAccessibleDescription(/^(Required )?Veja este campo\. Nota da página\.$/);
    controls.push(control);
  }

  // O erro que veio com o campo não é anunciado; o que muda depois, sim, os dez num texto só.
  await new Promise((resolve) => setTimeout(resolve, 600));
  await expect(said).toEqual([]);
  await show("Outra mensagem.");
  await waitFor(() => expect(said).toEqual([FIELD_STATE_TAGS.map((tag) => `${tag}: Outra mensagem.`).join(" ")]));

  await show();
  for (const [index, host] of hosts.entries()) {
    await waitFor(() => expect(STATE_ATTRS.filter((name) => host.hasAttribute(name))).toEqual([]));
    await expect(controls[index]).toHaveAccessibleName(/^Nota da página\.( Choose file)?$/);
    await expect(controls[index]).not.toHaveAttribute("aria-invalid", "true");
    await expect(host.querySelector('[data-ark$="-required-mark"]')).toBeNull();
  }
  stop();
}
