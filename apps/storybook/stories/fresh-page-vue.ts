import * as wrappers from "@tooark/vue/elements";
import * as vue from "vue";

// Executado dentro da página nova (fresh-page.ts): o Vue e os wrappers dela, com o registro de elementos dela.
const page = { vue, wrappers };

/** O que a página nova do Vue deixa no `window`. */
export type VuePage = typeof page;

Object.assign(globalThis, page);
