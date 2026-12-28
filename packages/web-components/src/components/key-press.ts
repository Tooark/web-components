// Teclado comum aos componentes: Enter e Espaço de um host que é o próprio botão, e a guarda da composição de texto.

/**
 * A tecla ainda é do editor de composição (IME): o Enter que confirma uma palavra em japonês e o Esc que a cancela não
 * são comandos. O Safari entrega esse Enter depois do fim da composição, com `isComposing` falso e `keyCode` 229.
 */
export function isComposingKey(event: KeyboardEvent): boolean {
  return event.isComposing || event.keyCode === 229;
}

/**
 * Enter e Espaço clicam o host, como num `<button>` nativo: o Enter ao apertar e o Espaço ao soltar, e só quando a tecla
 * desceu no próprio host. Sem essa conferência, o Espaço que escolhe um item de menu acionaria, ao subir, o botão que
 * acabou de receber o foco. A tecla segurada repete o clique só onde ela começou.
 */
export function clickOnKeys(host: HTMLElement, enabled: () => boolean): void {
  let pressed = "";
  host.addEventListener("keydown", (event) => {
    if (event.target !== host || (event.key !== "Enter" && event.key !== " ") || !enabled()) return;
    // No Espaço, evita o scroll da página.
    event.preventDefault();
    if (!event.repeat) pressed = event.key;
    if (event.key === "Enter" && pressed === "Enter") host.click();
  });
  host.addEventListener("keyup", (event) => {
    if (event.target !== host || event.key !== pressed) return;
    pressed = "";
    if (event.key !== " " || !enabled()) return;
    event.preventDefault();
    host.click();
  });
  host.addEventListener("blur", () => {
    pressed = "";
  });
}
