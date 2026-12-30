import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do que os campos têm para o celular (não é uma story:
// o nome do arquivo fica fora do glob). A cena, igual nos três: um campo de cada tag de SCENE, na ordem, com as props
// ligadas ou nenhuma delas.

const CORRECTION = { autocapitalize: "none", autocorrect: "off" };
const KEYBOARD = { inputmode: "numeric", enterkeyhint: "next", ...CORRECTION };

type Attrs = Record<string, string>;

/** O que cada wrapper escreve no elemento e, disso, o que chega ao controle de dentro. */
const SCENE: Array<{ tag: string; attrs: Attrs; control: string; copied?: Attrs }> = [
  { tag: "ark-input", attrs: KEYBOARD, control: "input", copied: KEYBOARD },
  { tag: "ark-textarea", attrs: KEYBOARD, control: "textarea", copied: KEYBOARD },
  { tag: "ark-combobox", attrs: KEYBOARD, control: '[role="combobox"]', copied: KEYBOARD },
  { tag: "ark-datepicker", attrs: { ...KEYBOARD, "done-button": "" }, control: "input", copied: KEYBOARD },
  {
    tag: "ark-file-input",
    attrs: { capture: "environment" },
    control: 'input[type="file"]',
    copied: { capture: "environment" }
  },
  { tag: "ark-otp-input", attrs: { rows: "auto" }, control: "input" },
  {
    tag: "ark-kv-editor",
    attrs: { ...CORRECTION, "stack-rows": "" },
    control: '[data-ark="kv-editor-bulk"] textarea',
    copied: CORRECTION
  }
];

export async function expectPhoneFieldsWrapper(
  scope: HTMLElement,
  show: (on: boolean) => void | Promise<void>
): Promise<void> {
  const read = (attrs: Attrs, el: Element | null): Array<string | null | undefined> =>
    Object.keys(attrs).map((name) => el?.getAttribute(name));
  for (const on of [true, false, true]) {
    await show(on);
    for (const { tag, attrs, control, copied = {} } of SCENE) {
      const host = scope.querySelector(tag);
      const expected = (values: Attrs): Array<string | null> =>
        Object.values(values).map((value) => (on ? value : null));
      await waitFor(() => expect([tag, ...read(attrs, host)]).toEqual([tag, ...expected(attrs)]));
      const field = host?.querySelector(control) ?? null;
      await expect([tag, ...read(copied, field)]).toEqual([tag, ...expected(copied)]);
    }
    await expect(scope.querySelectorAll('[data-ark="datepicker-done"]')).toHaveLength(on ? 1 : 0);
  }
}
