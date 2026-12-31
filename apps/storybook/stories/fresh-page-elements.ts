import { registerTooarkComponents } from "@tooark/web-components";

// Executado dentro da página nova (fresh-page.ts): só o registro dos elementos dela, sem framework, para o teste
// chamar.
const page = { registerTooarkComponents };

/** O que a página nova sem framework deixa no `window`. */
export type ElementsPage = typeof page;

Object.assign(globalThis, page);
