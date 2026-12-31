import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-nav e do ark-tabs (não é uma story: o nome do
// arquivo fica fora do glob). A cena, igual nos três: um nav e uma faixa com um filho cada e a mesma prop `indicator`.
// `set` a liga e desliga como o app faria, e o atributo segue no contêiner, que o repassa ao filho.
export async function expectIndicatorWrapper(scope: HTMLElement, set: (on: boolean) => void): Promise<void> {
  const tags = ["ark-nav", "ark-nav-item", "ark-tabs", "ark-tab"];
  for (const on of [false, true, false]) {
    set(on);
    await waitFor(() => {
      const written = tags.map((tag) => scope.querySelector(tag)?.getAttribute("indicator"));
      expect(written).toEqual(tags.map(() => (on ? "" : null)));
    });
  }
}
