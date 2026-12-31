// O fundo inerte de um painel modal, para o `trapFocus` com `inertOutside`. O `showModal()` de um <dialog> dá esse
// fundo e a Popover API não: sem ele, um leitor de tela que não respeita o `aria-modal` ainda lê a página de trás.
// Interno ao core.

/** Um painel na tela que pediu o fundo inerte. */
export type InertPanel = {
  container: HTMLElement;
  /** O elemento está por cima do painel, aberto depois dele: continua ao alcance. */
  isAbove(el: Element): boolean;
};

/**
 * O valor do `inert` escrito aqui. Uma página copiada com o painel aberto, como a que o Turbo ou o htmx guarda para o
 * Voltar, traz as marcas: o painel da cópia as reconhece por ele, e as tira ao fechar.
 */
const MARK = "ark";

/** O que não é desenhado nem lido: marcar seria só escrever no DOM do app à toa. */
const NOT_RENDERED = "head, link, noscript, script, style, template";

// Só o que foi marcado aqui: um elemento que o app já tinha posto em `inert` não é marcado, nem solto no fim.
const marked = new Set<HTMLElement>();
const watched = new WeakSet<Document>();
let panels: InertPanel[] = [];
/** Todos os painéis que prendem o foco, também os que não pediram o fundo inerte. */
let layers: HTMLElement[] = [];
let observer: MutationObserver | null = null;

/** Os popovers abertos do documento. */
function openPopovers(doc: Document): Element[] {
  try {
    return Array.from(doc.querySelectorAll(":popover-open"));
  } catch {
    // Sem :popover-open no navegador não há popover aberto para considerar.
    return [];
  }
}

/** Guarda `el` e o que o contém, pela árvore e pelo slot em que um shadow root o mostra. */
function addPath(el: Node, path: Set<Node>): void {
  let node: Node | null = el;
  while (node && !path.has(node)) {
    path.add(node);
    if (node instanceof Element && node.assignedSlot) addPath(node.assignedSlot, path);
    node = node instanceof ShadowRoot ? node.host : node.parentNode;
  }
}

/**
 * Junta em `outside` o que fica fora do painel. O `inert` não se desfaz num elemento de dentro: do que contém o painel,
 * ou contém algo que continua ao alcance (os avisos do `announce()`, o que abriu por cima), entram só as outras partes.
 * Esses contêineres vão para `parents`: o que entrar neles depois também é fundo.
 */
function collect(panel: InertPanel, opening: Element | null, outside: Set<HTMLElement>, parents: Set<Node>): void {
  // Tirado da página sem ser liberado, ele não segura mais nada.
  if (!panel.container.isConnected) return;
  const doc = panel.container.ownerDocument;
  const free = new Set<Element>([panel.container, ...doc.querySelectorAll('[data-ark="announcer"]')]);
  for (const el of [...openPopovers(doc), ...layers]) if (panel.isAbove(el)) free.add(el);
  if (opening) free.add(opening);

  const path = new Set<Node>();
  for (const el of free) addPath(el, path);

  const visit = (el: Element): void => {
    if (free.has(el)) return;
    if (!path.has(el)) {
      const own = el.hasAttribute("inert") && el.getAttribute("inert") !== MARK && !marked.has(el as HTMLElement);
      if (el instanceof HTMLElement && !own && !el.matches(NOT_RENDERED)) outside.add(el);
      return;
    }
    for (const parent of [el, el.shadowRoot]) {
      if (!parent) continue;
      parents.add(parent);
      for (const child of parent.children) visit(child);
    }
  };
  visit(doc.documentElement);
}

/** Acerta as marcas com os painéis de agora. Com `mark: false`, só tira as que sobraram. */
function update(mark: boolean, opening: Element | null = null): void {
  const outside = new Set<HTMLElement>();
  const parents = new Set<Node>();
  for (const panel of panels) collect(panel, opening, outside, parents);

  for (const el of marked) {
    if (outside.has(el)) continue;
    marked.delete(el);
    el.removeAttribute("inert");
  }
  if (!mark) return;
  for (const el of outside) {
    marked.add(el);
    if (!el.hasAttribute("inert")) el.setAttribute("inert", MARK);
  }

  observer?.disconnect();
  if (parents.size === 0) return;
  observer ??= new MutationObserver(() => update(true));
  for (const parent of parents) observer.observe(parent, { childList: true });
}

// O popover que abre num trecho inerte está por cima dos painéis: um toast, um menu que fica fora do diálogo. O
// `beforetoggle` chega antes de ele aparecer, a tempo de o foco entrar nele. O `toggle` chega depois: o que fechou
// volta a ser fundo.
const handleToggle = (event: Event): void => {
  if (panels.length === 0) return;
  if (event.type === "toggle") {
    update(true);
    return;
  }
  const target = event.target;
  const opening = (event as ToggleEvent).newState === "open" && target instanceof Element ? target : null;
  if (opening?.closest("[inert]")) update(true, opening);
};

/**
 * Troca os painéis que pediram o fundo inerte. `open` são todos os que prendem o foco, para um deles não ficar inerte
 * por estar fora do de baixo. Tira já a marca do que voltou ao alcance e devolve quem marca o resto: entre uma coisa e
 * outra o foco entra no painel, que não pode estar inerte, e sai de um elemento que ainda não ficou.
 */
export function setInertPanels(next: InertPanel[], open: HTMLElement[]): () => void {
  if (panels.length === 0 && next.length === 0) return () => undefined;
  panels = next;
  layers = open;
  for (const { container } of next) {
    const doc = container.ownerDocument;
    if (watched.has(doc)) continue;
    watched.add(doc);
    doc.addEventListener("beforetoggle", handleToggle, true);
    doc.addEventListener("toggle", handleToggle, true);
  }
  update(false);
  return () => update(true);
}
