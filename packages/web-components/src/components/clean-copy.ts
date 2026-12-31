// Um elemento pode nascer da cópia de outro que já estava na página: `cloneNode(true)`, `outerHTML`, a página que o
// Turbo ou o htmx guarda para o Voltar, o HTML salvo de um navegador. A cópia traz as peças que o original desenhou,
// sem nada que as escute, e o elemento novo desenharia as dele ao lado: dois campos e, num formulário, o valor enviado
// em dobro.
//
// A limpeza é na entrada na página, e não ao copiar: quem clona só para imprimir ou guardar o HTML leva o desenho
// junto.

/** Cópias que ainda não entraram na página. */
const copies = new WeakSet<HTMLElement>();

/** As peças de primeiro nível, todas com a marca. */
const partsOf = (host: HTMLElement): Element[] =>
  Array.from(host.children).filter((el) => el.hasAttribute("data-ark-chrome"));

/**
 * Chamada no construtor. Um elemento novo nasce sem nada, então o que já chega com uma peça, ou com o gancho de teste
 * que o host recebe ao se desenhar, é uma cópia.
 */
export function noteCopy(host: HTMLElement): void {
  if (!host.hasAttribute("data-ark") && partsOf(host).length === 0) return;
  copies.add(host);
  // Com o HTML na página antes do registro, as trocas de atributo do upgrade vêm antes do connectedCallback, e já
  // desenham: a limpeza vem antes delas.
  if (host.isConnected) cleanCopy(host);
}

/**
 * Quando uma cópia entra na página, tira o que o original desenhou. Só sai o que o elemento escreve de novo: o conteúdo
 * e os atributos do app ficam, e com eles o estado que está em atributos.
 */
export function cleanCopy(host: HTMLElement): void {
  if (!copies.delete(host)) return;

  // Os ids gerados saem das peças, do host e do conteúdo do app: com o original ainda na página, o nome de um controle
  // da cópia viria do texto dele. Um elemento igual a este aqui dentro cuida dos seus, e pode ter entrado na página
  // antes.
  const ids = new Set<string>();
  for (const part of partsOf(host)) {
    for (const el of [part, ...Array.from(part.querySelectorAll("[id]"))]) if (el.id) ids.add(el.id);
    part.remove();
  }
  const generated = new RegExp(`^${host.localName}-\\d`);
  const kept = [host, ...Array.from(host.querySelectorAll("*"))];
  for (const el of kept) {
    if (!generated.test(el.id) || el.closest(host.localName) !== host) continue;
    ids.add(el.id);
    el.removeAttribute("id");
  }
  for (const el of kept) {
    for (const { name, value } of Array.from(el.attributes)) {
      if (!name.startsWith("aria-")) continue;
      const refs = value.split(" ");
      const left = refs.filter((ref) => !ids.has(ref));
      if (left.length === refs.length) continue;
      if (left.length > 0) el.setAttribute(name, left.join(" "));
      else el.removeAttribute(name);
    }
  }

  // O app pode mudar a cópia antes de pô-la na página: a aparência antiga não fica junto da nova. E um nome igual ao
  // `label` veio dele: volta a segui-lo.
  host.classList.remove(...Array.from(host.classList).filter((name) => name.startsWith("ark:")));
  for (const name of ["aria-label", "title"]) {
    if (host.hasAttribute(name) && host.getAttribute(name) === host.getAttribute("label")) host.removeAttribute(name);
  }
}
