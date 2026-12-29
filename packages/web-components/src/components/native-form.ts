// Um controle com `name` ou `id` vira propriedade do <form> e esconde o membro nativo de mesmo nome: com um campo chamado
// `reset`, `form.reset` é o campo. Estas funções passam pelo protótipo, que o nome não alcança, como faz um botão nativo.
// O protótipo só é lido na hora do uso, porque fora do navegador (SSR) não existe HTMLFormElement.

/** `form.reset()`, também com um controle chamado `reset`. */
export function resetNativeForm(form: HTMLFormElement): void {
  HTMLFormElement.prototype.reset.call(form);
}

/** `form.requestSubmit()`, também com um controle chamado `requestSubmit`. */
export function submitNativeForm(form: HTMLFormElement): void {
  HTMLFormElement.prototype.requestSubmit.call(form);
}

/** Os controles de `form.elements`, também com um chamado `elements`. */
export function nativeFormElements(form: HTMLFormElement): Element[] {
  return Array.from(Reflect.get(HTMLFormElement.prototype, "elements", form) as HTMLFormControlsCollection);
}
