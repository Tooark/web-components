// Os nós do componente convivem no host com o conteúdo do usuário, e um `textContent =` apaga todos os filhos de uma
// vez. É o que o React faz com um filho único de texto que muda (quando o elemento tem outros filhos, ele não troca o
// texto no lugar) e o Vue com uma interpolação única numa tag crua: um rótulo trocado levava junto o controle, o link,
// o título ou o botão de fechar. `replaceChildren` e `innerHTML` fazem o mesmo com o conteúdo que são outros elementos:
// as opções de uma busca, os passos, o prefixo de um campo. Este observer devolve ao lugar os nós próprios que saíram do
// host sem o componente pedir. Ele só insere o que está fora, então não reentra quando nada saiu, e é criado antes do
// observer do próprio componente, que roda depois e já encontra os nós no lugar.

/** Nó próprio que pode não existir (o spinner só existe com `loading`). */
type OwnNode = Node | null | undefined;

/** Nós próprios do host: `start` fica no início, na ordem dada; `end` fica no fim, na ordem dada. */
export interface OwnNodesLayout {
  /** Nós no início do host, antes do conteúdo do usuário. */
  start?: readonly OwnNode[];
  /** Nós no fim do host, depois do conteúdo do usuário. */
  end?: readonly OwnNode[];
}

/** Devolve ao host os nós próprios que um framework ou o app tiraram dele, e o foco que estava num deles. */
export class OwnNodes {
  /** Observer dos filhos do host, criado no primeiro `connect()`. */
  private observer: MutationObserver | null = null;
  /** Último elemento focado dentro do host, enquanto o foco não foi para outro lugar de propósito. */
  private focused: Element | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly layout: () => OwnNodesLayout
  ) {}

  /** Começa a observar os filhos do host (chamar no `connectedCallback`, antes de criar o observer do componente). */
  connect(): void {
    if (this.observer) {
      // Trocados com o elemento fora da página, ou no mesmo passo em que ele mudou de lugar: ninguém observava.
      this.restore();
    } else {
      this.observer = new MutationObserver(() => this.restore());
      this.host.addEventListener("focusin", this.handleFocusIn);
      this.host.addEventListener("focusout", this.handleFocusOut);
    }
    this.observer.observe(this.host, { childList: true });
  }

  /** Para de observar (chamar no `disconnectedCallback`). O foco que saiu da página com o elemento não volta com ele. */
  disconnect(): void {
    this.observer?.disconnect();
    this.focused = null;
  }

  /** Recoloca os nós próprios que estão fora do host e devolve se algum voltou. */
  restore(): boolean {
    const host = this.host;
    const { start = [], end = [] } = this.layout();
    let restored = false;

    // Cada nó do início vai logo depois do anterior da lista (ou para o começo), então a ordem entre eles se mantém.
    let previous: Node | null = null;
    for (const node of start) {
      if (!node) continue;
      if (node.parentNode !== host) {
        host.insertBefore(node, previous ? previous.nextSibling : host.firstChild);
        restored = true;
      }
      previous = node;
    }

    // Os do fim, de trás para a frente: cada um antes do seguinte da lista (ou no fim).
    let next: Node | null = null;
    for (let index = end.length - 1; index >= 0; index--) {
      const node = end[index];
      if (!node) continue;
      if (node.parentNode !== host) {
        host.insertBefore(node, next);
        restored = true;
      }
      next = node;
    }

    if (restored) this.refocus();
    return restored;
  }

  // Um nó focado que sai da página leva o foco para o <body>, ou para o painel com focus trap em volta (que pode ser o
  // próprio host). Se ele voltou e nada mais pegou o foco, o foco volta para ele: o rótulo de um switch trocado no clique
  // que o focou não tira a pessoa do lugar.
  private refocus(): void {
    const target = this.focused;
    if (!(target instanceof HTMLElement) || !target.isConnected || !this.host.contains(target)) return;
    const active = document.activeElement;
    if (active && active !== document.body && !active.contains(this.host)) return;
    target.focus({ preventScroll: true });
  }

  // Num host que é o painel, o focus trap pode pôr o foco nele antes de o observer rodar: o foco continua sendo do nó que
  // saiu.
  private readonly handleFocusIn = (event: FocusEvent): void => {
    if (event.target === this.host && this.focused && !this.focused.isConnected) return;
    this.focused = event.target instanceof Element ? event.target : null;
  };

  // O foco que foi para outro elemento, ou que saiu com o nó ainda na página (um clique fora), deixa de contar. Fica só
  // o caso do nó removido, que é o que `restore()` devolve. O Chromium dispara o focusout de um nó removido antes de
  // tirá-lo (ainda conectado, sem relatedTarget), então a decisão espera um microtask: o nó já saiu (fica), já voltou
  // com o foco (fica, para a próxima troca) ou continua na página sem ele (deixa de contar). O segundo caso é o do host
  // com algum observer de `subtree`, o do componente ou o do focus trap: nele o Chromium roda os observers antes deste
  // microtask. Firefox e WebKit não disparam nada na remoção.
  private readonly handleFocusOut = (event: FocusEvent): void => {
    if (event.relatedTarget) {
      this.focused = null;
      return;
    }
    const target = event.target;
    queueMicrotask(() => {
      if (!(target instanceof Element) || !target.isConnected || target === document.activeElement) return;
      if (this.focused === target) this.focused = null;
    });
  };
}
