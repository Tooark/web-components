import { setTooarkRegisterAll } from "@tooark/angular/elements";
import { ensureTooarkComponentsRegistered } from "./register";

// A entrada principal registra todos os elementos no primeiro wrapper, como sempre (uma tag crua ao lado de um wrapper
// conta com isso): injeta o registro de todos na entrada `elements`, cujos wrappers sozinhos registram só o próprio
// elemento. É o único efeito colateral do pacote, que o `sideEffects` do package.json declara.
setTooarkRegisterAll(ensureTooarkComponentsRegistered);

export * from "@tooark/angular/elements";
