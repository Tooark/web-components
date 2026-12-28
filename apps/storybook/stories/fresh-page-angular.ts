// O compilador JIT precisa estar carregado antes de qualquer classe decorada do Angular.
import "@angular/compiler";
import * as core from "@angular/core";
import * as browser from "@angular/platform-browser";
import * as wrappers from "@tooark/angular/elements";

// Executado dentro da página nova (fresh-page.ts): o Angular e os wrappers dela, com o registro de elementos dela.
const page = { core, browser, wrappers };

/** O que a página nova do Angular deixa no `window`. */
export type AngularPage = typeof page;

Object.assign(globalThis, page);
