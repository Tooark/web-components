import * as wrappers from "@tooark/react/elements";
import * as react from "react";
import * as dom from "react-dom/client";

// Executado dentro da página nova (fresh-page.ts): o React e os wrappers dela, com o registro de elementos dela.
const page = { react, dom, wrappers };

/** O que a página nova do React deixa no `window`. */
export type ReactPage = typeof page;

Object.assign(globalThis, page);
