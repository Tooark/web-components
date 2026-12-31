// O que todo campo de formulário tem além do próprio desenho: os ids que nomeiam e descrevem o controle de dentro, a
// marca de obrigatório no rótulo e o erro anunciado ao leitor de tela.
import { announce } from "@tooark/core";
import { applyTestHooks } from "./test-hooks";

/** Atributos do host que um campo lê por aqui, todos opcionais. */
export const FIELD_STATE_ATTRS = ["aria-labelledby", "aria-describedby", "required-mark", "announce-error"];

// --- Nome e descrição ---

type IdsAttr = "aria-labelledby" | "aria-describedby";

/** Os ids que o componente gravou em cada elemento, por atributo. */
const written = new WeakMap<Element, Partial<Record<IdsAttr, readonly string[]>>>();

/** Os ids de um atributo do elemento, na ordem. */
export function idsOf(el: Element, name: IdsAttr): string[] {
  return (el.getAttribute(name) ?? "").split(/\s+/).filter(Boolean);
}

/**
 * Grava os ids do componente num elemento e deixa os que não são dele: o balão de um ark-tooltip, que entra com o foco,
 * ou o que o app pôs direto ali. Trocar o atributo inteiro os apagava no primeiro redesenho. Um id que chega pelos dois
 * caminhos fica uma vez só.
 */
export function writeIds(el: Element, name: IdsAttr, ids: readonly string[]): void {
  const lists = written.get(el) ?? {};
  const mine = lists[name] ?? [];
  const others = idsOf(el, name).filter((id) => !mine.includes(id));
  written.set(el, { ...lists, [name]: ids });
  const next = Array.from(new Set([...ids, ...others])).join(" ");
  if (!next) {
    el.removeAttribute(name);
  } else if (el.getAttribute(name) !== next) {
    el.setAttribute(name, next);
  }
}

/**
 * Leva ao controle o nome e a descrição que o app escreveu no host. O `aria-labelledby` vale no lugar do `label`, como
 * no ARIA; o `aria-describedby` se soma às descrições do componente (`own`), que vêm antes.
 */
export function syncRefs(host: Element, control: Element, own: readonly string[]): void {
  writeIds(control, "aria-labelledby", idsOf(host, "aria-labelledby"));
  writeIds(control, "aria-describedby", [...own, ...idsOf(host, "aria-describedby")]);
}

/** O nome do campo em texto, para o anúncio: o que o app apontou, senão o `label`, senão o `aria-label`. */
function fieldName(host: HTMLElement): string {
  const root = host.getRootNode();
  const scope = root instanceof ShadowRoot ? root : host.ownerDocument;
  const pointed = idsOf(host, "aria-labelledby").map((id) => scope.getElementById(id)?.textContent ?? "");
  const text = pointed.join(" ").replace(/\s+/g, " ").trim();
  return text || host.getAttribute("label") || host.getAttribute("aria-label") || "";
}

// --- Marca de obrigatório ---

/**
 * Texto do rótulo e, com `required` e `required-mark`, o asterisco. Ele é um `::after` num nó fora da árvore de
 * acessibilidade: não entra no nome do campo, que já é lido como obrigatório, nem no texto do rótulo, por onde um teste
 * acha o campo. Só escreve o que mudou, porque o observer de um grupo vê a subárvore.
 */
export function writeLabel(host: HTMLElement, component: string, label: HTMLElement, text: string): void {
  if (label.textContent !== text) label.textContent = text;
  let mark = label.querySelector(":scope > [aria-hidden]");
  if (!text || !host.hasAttribute("required") || !host.hasAttribute("required-mark")) {
    mark?.remove();
    return;
  }
  if (!mark) {
    mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.className = "ark:text-danger-soft-fg ark:after:ms-0.5 ark:after:content-['*']";
    label.append(mark);
  }
  applyTestHooks(host, component, mark, "required-mark");
}

// --- Erro anunciado ---

/** Pausa antes de falar: junta os erros da mesma validação e espera o foco assentar e a digitação parar. */
const ERROR_DELAY_MS = 400;

type PendingError = {
  text: string;
  /** Se o foco já estava no campo quando o erro apareceu. */
  focused: boolean;
};

/** A última mensagem de cada campo. */
const messages = new WeakMap<Element, string>();
/** Campos novos: a mensagem que chega até o fim desta tarefa veio com o campo (o Angular a grava depois de o criar). */
const fresh = new Set<Element>();
const pending = new Map<HTMLElement, PendingError>();
let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * Chamar a cada redesenho com o `error-message` do app. Com `announce-error`, uma mensagem que aparece ou muda é falada
 * ao leitor de tela com o nome do campo (`ownName`, quando o host não o traz num atributo); a que já veio com o campo,
 * não.
 */
export function noteError(host: HTMLElement, message: string, ownName?: () => string): void {
  const before = messages.get(host);
  if (before === message) return;
  messages.set(host, message);
  if (before === undefined) {
    if (fresh.size === 0) setTimeout(() => fresh.clear(), 0);
    fresh.add(host);
  }
  if (fresh.has(host)) return;
  if (message && host.hasAttribute("announce-error")) queueError(host, message, ownName);
  else pending.delete(host);
}

/** Põe um erro na fila do anúncio; o de um campo que já está nela toma o lugar do anterior. */
export function queueError(host: HTMLElement, message: string, ownName?: () => string): void {
  const name = fieldName(host) || ownName?.();
  pending.set(host, { text: name ? `${name}: ${message}` : message, focused: host.matches(":focus-within") });
  clearTimeout(timer);
  timer = setTimeout(speakErrors, ERROR_DELAY_MS);
}

// Um texto só para todos, na ordem da página: a região viva fica com a última mensagem. Nada é dito quando o foco
// chegou a um deles depois do erro (o app o levou ao primeiro campo errado): o leitor de tela lê a mensagem desse com o
// foco, e a pessoa passa pelos outros em seguida.
function speakErrors(): void {
  const errors = Array.from(pending).filter(([host]) => host.isConnected);
  pending.clear();
  if (errors.some(([host, { focused }]) => !focused && host.matches(":focus-within"))) return;
  errors.sort(([a], [b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  // Sem um ponto no fim de cada um, a voz emenda o erro no nome do campo seguinte.
  const text = errors.map(([, error]) => error.text.replace(/[^.!?…]$/, "$&.")).join(" ");
  if (text) announce(text);
}
