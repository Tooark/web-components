import { expect } from "storybook/test";

/** O que um app passa em `hasNext`. */
export type HasNext = boolean | null | undefined;

// `false` é a última página de uma lista sem `total`, e não a falta da prop: sem ela as páginas voltam a ser contadas.
const CASES: Array<[HasNext, string | null]> = [
  [undefined, null],
  [true, ""],
  [false, "false"],
  [null, null]
];

/** Confere a prop no ark-data-view e num ark-pagination avulso (`aria-label="Avulsa"`), os dois na mesma cena. */
export async function expectHasNextWrapper(
  canvasElement: HTMLElement,
  set: (value: HasNext) => void | Promise<void>
): Promise<void> {
  for (const [value, attribute] of CASES) {
    await set(value);
    const found = ["ark-data-view", 'ark-pagination[aria-label="Avulsa"]'].map((selector) =>
      canvasElement.querySelector(selector)?.getAttribute("has-next")
    );
    await expect(found).toEqual([attribute, attribute]);
  }
}
