// A regra dos links próprios (o `<a>` esticado do ark-button, do ark-card, do ark-nav-item e do ark-breadcrumb-item).

/**
 * Clique que o app pode rotear por `ark-navigate`: simples e na mesma aba. Modificadores, outro botão do mouse, `target`
 * de outra janela e `download` são do navegador (nova aba, janela, arquivo), e um clique que o app já cancelou é dele.
 */
export function isRoutableClick(event: MouseEvent, anchor: HTMLAnchorElement): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const target = (anchor.getAttribute("target") || "_self").toLowerCase();
  return target === "_self" && !anchor.hasAttribute("download");
}

/** `target` no `<a>`, com o `rel` que uma aba nova pede; o navegador não diferencia maiúsculas em `_blank` e `_self`. */
export function syncLinkTarget(anchor: HTMLAnchorElement, target: string | null): void {
  if (target) {
    if (anchor.getAttribute("target") !== target) anchor.setAttribute("target", target);
  } else {
    anchor.removeAttribute("target");
  }
  if (target?.toLowerCase() === "_blank") {
    anchor.setAttribute("rel", "noopener noreferrer");
  } else {
    anchor.removeAttribute("rel");
  }
}
