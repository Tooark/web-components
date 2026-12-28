// Num item de menu, de navegação ou da paleta, numa aba e num toggle, o próprio host é o botão, e um custom element não
// tem `disabled` nativo: sem isto o `click` de um item desabilitado chega ao app.

/**
 * Barra o `click` de um host desabilitado. Na captura, que roda antes de quem escuta no próprio host, mesmo de quem se
 * inscreveu antes de o elemento ser registrado: o Vue ao assumir o HTML do servidor, um `onclick` escrito no HTML.
 */
export function blockDisabledClick(host: HTMLElement, isDisabled: () => boolean): void {
  host.addEventListener(
    "click",
    (event) => {
      if (!isDisabled()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true }
  );
}
