// A regra dos links próprios (o `<a>` esticado do ark-button, do ark-card, do ark-nav-item e do ark-breadcrumb-item).

/**
 * Protocolos que rodam um script na página do app quando alguém clica no link. `data:` fica de fora: roda numa origem à
 * parte, sem alcançar a página, e com `download` é um arquivo. `vbscript:` só existiu no Internet Explorer.
 */
const SCRIPT_PROTOCOLS = new Set(["javascript:"]);

/** O último endereço recusado de cada host: o aviso sai uma vez, e não a cada atualização. */
const refused = new WeakMap<Element, string>();

/** `<a>` fora da página, em que o navegador lê o protocolo de um endereço. */
let probe: HTMLAnchorElement | null = null;

/**
 * O `href` do host como link: null quando falta, e também quando rodaria um script (`javascript:`), que vale como não
 * ter `href`. Quem decide se há link, preenche o `<a>` ou põe o endereço num evento lê daqui; o atributo e o getter
 * `href` continuam como o app escreveu.
 */
export function linkHref(host: HTMLElement): string | null {
  const href = host.getAttribute("href");
  if (href === null) return null;
  // Quem diz o protocolo é o próprio navegador, que não liga para maiúsculas, espaço no começo nem quebra de linha no
  // meio do nome: comparar o texto deixaria passar `java\nscript:`.
  probe ??= document.createElement("a");
  probe.setAttribute("href", href);
  if (!SCRIPT_PROTOCOLS.has(probe.protocol)) return href;
  if (refused.get(host) !== href) {
    refused.set(host, href);
    console.warn(
      `[${host.localName}] the href runs a script ("javascript:"), so it was refused and there is no link. Pass the address of a page, or listen to the click.`,
      host
    );
  }
  return null;
}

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
