// Espera um elemento existir. O `waitFor` resolve assim que o callback não lança, e um `querySelector` que devolve
// `null` não lança: `await waitFor(() => root.querySelector("a")!)` volta `null` na hora quando o nó ainda não chegou
// (sob carga, a inserção do link do wysiwyg perdia essa corrida). Aqui o `null` vira erro, e a espera continua.
import { waitFor } from "storybook/test";

export function waitForElement<T extends Element = HTMLElement>(root: ParentNode, selector: string): Promise<T> {
  return waitFor(() => {
    const found = root.querySelector<T>(selector);
    if (!found) throw new Error(`ainda sem ${selector}`);
    return found;
  });
}
