// Medidas do rótulo em filhos do ark-checkbox, do ark-radio e do ark-switch, para as stories que provam que uma frase
// corre como texto ao lado do controle.

/** O nome do caso numa falha: a tag e os atributos que mudam o arranjo. */
export function caseOf(host: Element): string {
  const attrs = ["variant", "label-position", "size"].map((name) => host.getAttribute(name)).filter(Boolean);
  return [host.localName, ...attrs, host.hasAttribute("helper") ? "com helper" : ""].filter(Boolean).join(" ");
}

export const controlOf = (host: Element): Element =>
  host.querySelector('[role="checkbox"], [role="radio"], [role="switch"]')!;
export const helperOf = (host: Element): Element | null => host.querySelector('[data-ark-chrome="helper"]');

/** Um retângulo por linha de cada trecho do rótulo (um texto solto ou um link), na ordem da leitura. */
export function runsOf(host: Element): DOMRect[][] {
  return Array.from(host.childNodes)
    .filter((node) => (node instanceof Text ? node.data.trim() !== "" : node instanceof HTMLAnchorElement))
    .map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return Array.from(range.getClientRects()).filter((line) => line.width > 0);
    });
}

const middle = (rect: DOMRect): number => (rect.top + rect.bottom) / 2;

/** O que há de errado num rótulo que é uma frase; vazio quando ela corre como texto ao lado do controle. */
export function flowProblems(host: HTMLElement): string[] {
  const wrong: string[] = [];
  const say = (what: string): number => wrong.push(`${caseOf(host)}: ${what}`);
  const runs = runsOf(host);
  const lines = runs.flat();
  const box = controlOf(host).getBoundingClientRect();
  const helper = helperOf(host)?.getBoundingClientRect();

  // Cada trecho começa onde o anterior acabou, ou na linha de baixo; numa coluna própria ele começava ao lado.
  for (let i = 1; i < runs.length; i++) {
    const before = runs[i - 1][runs[i - 1].length - 1];
    const after = runs[i][0];
    const sameLine = Math.abs(after.bottom - before.bottom) < 2;
    if (sameLine ? Math.abs(after.left - before.right) > 1 : after.top < before.bottom - 2)
      say(`o trecho ${i + 1} saltou`);
  }

  // Nenhuma linha passa por baixo do controle.
  const before = host.getAttribute("label-position") === "start";
  const gap = before
    ? box.left - Math.max(...lines.map((line) => line.right))
    : Math.min(...lines.map((line) => line.left)) - box.right;
  if (gap < 7.5) say(`a ${gap.toFixed(1)} px do controle`);

  // O trilho fica no meio da frase; a caixa, e o trilho com a dica embaixo, na altura da primeira linha.
  if (host.getAttribute("variant") !== "card") {
    const all = host.localName === "ark-switch" && !helper;
    const wanted = all ? (lines[0].top + lines[lines.length - 1].bottom) / 2 : middle(lines[0]);
    const off = middle(box) - wanted;
    if (Math.abs(off) > 1.5) say(`o controle a ${off.toFixed(1)} px da altura certa`);
  }

  if (helper && helper.top < lines[lines.length - 1].bottom - 2) say("a dica não está embaixo da frase");
  if (host.scrollWidth > host.clientWidth + 1) say(`${host.scrollWidth - host.clientWidth} px para fora`);
  return wrong;
}
