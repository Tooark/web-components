// Focus trap para overlays modais abertos pela Popover API, que não aplica
// `inert` ao resto da página: o trap cobre teclado e ponteiro no lugar dele.

import { canHoldFocus, focusableElements, mayTakeFocus, tabRoute } from "./focusable";
import { setInertPanels } from "./inert-outside";
import { isOffScreen, watchScreen } from "./on-screen";
import { isPopoverClosing, isPopoverOpen } from "./popover";
import { isScrollLocked } from "./scroll-lock";

/** Opções do focus trap. */
export type ArkFocusTrapOptions = {
  /** Quem recebe o foco ao ativar. Padrão: o primeiro focável do container, ou o próprio container. */
  initial?: HTMLElement | null;
  /** Quem recebe o foco de volta ao liberar. Padrão: o elemento focado no momento da ativação. */
  returnTo?: HTMLElement | null;
  /**
   * Põe `inert` no resto da página enquanto o container está na tela: nem o leitor de tela o alcança. Ficam de fora os
   * avisos do `announce()` e o que abrir por cima, como um popover ou o container de outro trap. Padrão: false.
   */
  inertOutside?: boolean;
  /** Chamado a cada pointerdown iniciado fora do container (o evento já foi cancelado); serve para fechar no scrim. */
  onOutsidePointer?: (event: PointerEvent) => void;
};

type Trap = {
  container: HTMLElement;
  inertOutside: boolean;
  activate(): void;
  pause(): void;
  /** Traz o foco para dentro: o último elemento focado, senão `initial`, senão o container. */
  restore(): void;
  /** O painel ficou por cima sem ter aberto agora: o foco entra nele, se não está nele nem num popover por cima. */
  enter(): void;
};

/** Eventos de ponteiro cancelados na captura fora do container. Os do arraste são os de um arquivo solto num campo. */
const POINTER_EVENTS = [
  "pointerdown",
  "pointerup",
  "pointercancel",
  "mousedown",
  "mouseup",
  "click",
  "auxclick",
  "dblclick",
  "contextmenu",
  "touchstart",
  "touchend",
  "touchcancel",
  "dragenter",
  "dragover",
  "drop"
];

/**
 * A passagem do ponteiro, que abria por cima do painel a dica ou o popover `hover` de um botão de trás. Os eventos de
 * saída seguem para a página: o que já estava aberto precisa deles para fechar.
 */
const HOVER_EVENTS = ["pointerenter", "pointerover", "mouseenter", "mouseover"];

/**
 * Eventos que encerram um gesto iniciado fora: depois deles não vem mais nenhum click daquele pointerdown. No toque é o
 * `touchend`, que o trap cancela junto com o `touchstart`: de um toque cancelado o navegador não gera click.
 */
const GESTURE_END = ["click", "auxclick", "contextmenu", "pointercancel", "touchend", "touchcancel"];

// Traps aninhados (dialog que abre dialog): só o do topo escuta; os de baixo pausam até ele ser liberado.
const stack: Trap[] = [];

/** O trap que vale: o mais recente entre os que estão na tela. O de um painel escondido com a página espera a vez. */
function topTrap(): Trap | undefined {
  return stack.filter((trap) => !isOffScreen(trap.container)).pop();
}

/** Passa a escuta ao trap que vale agora, e o devolve. */
function arrange(): Trap | undefined {
  const top = topTrap();
  for (const trap of stack) if (trap !== top) trap.pause();
  top?.activate();
  return top;
}

// Para onde o foco de cada container volta. O `returnTo` de um overlay pode estar em outro que fechou antes dele (um
// diálogo trocado por outro): a devolução sobe por aqui até achar um elemento que ainda aceite o foco.
const returns = new WeakMap<HTMLElement, HTMLElement | null>();

/**
 * Diz para onde o foco segue a partir de um painel que não o prende (um menu, um popover). O botão dele que abriu um
 * diálogo já sumiu quando o diálogo fecha, e a devolução do `trapFocus` vai então a `returnTo`. Chame a cada abertura:
 * vale também depois que o painel fecha.
 */
export function setFocusReturn(panel: HTMLElement, returnTo: HTMLElement | null): void {
  returns.set(panel, returnTo);
}

// Os popovers de light dismiss que já estavam abertos quando cada painel abriu: ficaram embaixo dele.
const below = new WeakMap<HTMLElement, WeakSet<Element>>();

/** Anota os popovers de light dismiss abertos agora como os que ficam embaixo de `panel`. Chame antes de mostrá-lo. */
export function markPopoversBelow(panel: HTMLElement): void {
  const open = lightDismissOpen(panel.ownerDocument);
  const marked = new WeakSet(open);
  below.set(panel, marked);
  // O que fecha e volta a abrir com o painel na tela fica por cima dele.
  for (const el of open) el.addEventListener("beforetoggle", () => marked.delete(el), { once: true });
}

/**
 * Há um popover de light dismiss aberto por cima de `panel`: o Esc é dele, e o navegador o fecha se ninguém cancelar a
 * tecla. Os anotados por `markPopoversBelow` não contam; sem a anotação, conta qualquer um da página.
 */
export function hasPopoverAbove(panel: HTMLElement): boolean {
  return lightDismissOpen(panel.ownerDocument).some((el) => !below.get(panel)?.has(el));
}

/** Os popovers de light dismiss abertos (`auto`, `hint` ou `popover=""`), que o navegador fecha com o próprio Esc. */
function lightDismissOpen(doc: Document): Element[] {
  try {
    return Array.from(doc.querySelectorAll(':is([popover=""], [popover="auto" i], [popover="hint" i]):popover-open'));
  } catch {
    // Sem :popover-open no navegador não há popover aberto para considerar.
    return [];
  }
}

/**
 * Marca a página enquanto um painel aberto como popover prende o foco, e os painéis que ficaram embaixo de outro. O que
 * acontece dentro de um iframe não passa por este documento, então o trap não cancela um clique nele: com a marca, o
 * `components.css` tira do ponteiro os iframes de trás, e o clique cai na página, como em qualquer ponto de fora.
 */
function markModals(doc: Document): void {
  const open = stack
    .map((trap) => trap.container)
    .filter((el) => el.ownerDocument === doc && isPopoverOpen(el) && !isOffScreen(el));
  doc.documentElement.toggleAttribute("data-ark-modal", open.length > 0);
  open.forEach((el, index) => {
    el.toggleAttribute("data-ark-covered", index < open.length - 1);
  });
}

/** `el` está por cima do container de `trap`: abriu depois dele e não o contém. */
function isAbove(trap: Trap, el: Element): boolean {
  if (el.contains(trap.container) || below.get(trap.container)?.has(el)) return false;
  const index = stack.findIndex((other) => other.container === el);
  return index < 0 || index > stack.indexOf(trap);
}

/**
 * Refaz o fundo inerte dos painéis que o pediram. `enter` leva o foco ao painel no meio do caminho: ele já saiu do
 * fundo de outro, e o elemento que perde o foco ainda não entrou no dele.
 */
function coverPage(enter?: () => void): void {
  const open = stack.filter((trap) => !isOffScreen(trap.container));
  const cover = setInertPanels(
    open
      .filter((trap) => trap.inertOutside)
      .map((trap) => ({ container: trap.container, isAbove: (el: Element) => isAbove(trap, el) })),
    open.map((trap) => trap.container)
  );
  enter?.();
  cover();
}

/** O elemento focado, também dentro de um shadow root aberto. */
function deepActiveElement(doc: Document): Element | null {
  let active = doc.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** Limite da subida pela cadeia de `returnTo`, contra um ciclo entre dois overlays que se abrem um ao outro. */
const MAX_RETURN_HOPS = 8;

/** Quantas vezes seguidas o foco é tirado de um iframe da página: com um que o retoma sempre, a disputa não teria fim. */
const MAX_FRAME_PULLS = 3;

/** O alvo está num popover na saída do `closePopover`: ainda `:popover-open`, só até a animação acabar. */
function isInsideClosingPopover(target: Element): boolean {
  try {
    for (
      let host = target.closest(":popover-open");
      host;
      host = host.parentElement?.closest(":popover-open") ?? null
    ) {
      if (isPopoverClosing(host)) return true;
    }
  } catch {
    // Sem :popover-open no navegador não há saída em curso para considerar.
  }
  return false;
}

/**
 * O alvo está num popover aberto por cima do container. Com `leaving: false`, um popover na saída do `closePopover`
 * (ainda `:popover-open` até a animação acabar) não conta: é a regra do foco, que não pode ficar num painel que some.
 */
function isInsideOpenPopover(target: Element, leaving = true): boolean {
  try {
    if (!target.closest(":popover-open")) return false;
  } catch {
    // Sem :popover-open no navegador não há top layer para considerar.
    return false;
  }
  return leaving || !isInsideClosingPopover(target);
}

/**
 * Leva o foco a `target` ou, quando ele não o aceita mais (sumiu com o overlay em que estava), a quem abriu esse overlay, e
 * assim por diante. Diz se alguém o aceitou.
 */
export function returnFocus(target: HTMLElement | null): boolean {
  let next = target;
  for (let hops = 0; next && hops < MAX_RETURN_HOPS; hops++) {
    const doc = next.ownerDocument;
    // O body não é destino: é onde o foco estava quando nada tinha o foco.
    if (next !== doc.body && next.isConnected && !isInsideClosingPopover(next)) {
      next.focus();
      // `contains`: um elemento pode delegar o foco a um filho.
      if (next.contains(doc.activeElement)) return true;
    }
    // A busca começa no próprio alvo: quem abriu pode ser o painel de outro overlay (um clique num texto dele foca
    // o host), e começar no pai pulava esse painel.
    let owner: HTMLElement | null = next;
    while (owner && !returns.has(owner)) owner = owner.parentElement;
    next = owner ? (returns.get(owner) ?? null) : null;
  }
  return false;
}

/**
 * Prende o foco em `container` enquanto um overlay modal está aberto e devolve a função que o libera. A Popover
 * API não aplica `inert` ao resto da página, então o trap cobre o que `inert` cobriria: Tab e Shift+Tab ciclam
 * entre os focáveis do container, foco que escapa volta para onde estava (o último elemento focado no container; se
 * ele saiu, `initial`; se ele não aceita o foco agora, ou sem nenhum dos dois, o próprio container), e eventos de
 * ponteiro iniciados fora são cancelados na captura antes de chegar ao alvo (e reportados em `onOutsidePointer`). A
 * passagem do ponteiro também não chega ao que está fora e, com a página travada por `lockScroll`, nem a roda do mouse.
 * O leitor de tela, que não passa por nenhum desses eventos, só deixa de alcançar a página com `inertOutside`.
 * Quem leva o foco de uma parada à outra é o navegador, que conhece as que não se veem daqui (um shadow root, uma área
 * que rola, um iframe); o trap só age na ponta do container, ou quando o Tab o tira de lá, e dá a volta. Um iframe da
 * página não recebe o ponteiro nem fica com o foco enquanto o container, aberto como popover, está por cima.
 * Popovers abertos por cima (menu, tooltip, toaster) ficam fora do trap: são o próprio overlay em uso; um que está na
 * saída do `closePopover` ainda recebe o ponteiro, mas já não segura o foco. Traps aninhados empilham: só o mais
 * recente escuta, e o container de um trap de baixo (o diálogo que abriu este) não conta como popover por cima, nem
 * para o foco nem para o ponteiro. O foco que cai no body porque o elemento focado deixou de aceitá-lo (saiu da
 * página, ficou `disabled`, entrou em `inert`, deixou de ser desenhado) vai para o container, nunca para outro
 * controle; se o elemento estava num popover por cima (um botão de toast), volta para onde estava. Um Esc com o foco no
 * body (depois de um blur() do app, de um clique no texto de um toast) é entregue ao container, salvo se o app já o
 * cancelou ou com um popover `auto` aberto por cima, que o navegador fecha com ele. Enquanto o app esconde a parte da
 * página em que o container está, o trap espera e a página fica livre; quando ele volta à tela, o foco entra nele.
 *
 * Ao liberar, o foco volta a `returnTo` num microtask, e só se ainda estiver no container ou sem dono (`body`): um
 * framework que refoca ao fim da própria atualização o elemento focado antes dela (o React, a cada commit) desfaria
 * uma devolução síncrona, e o app que levou o foco a outro lugar de propósito fica com a escolha dele. Se `returnTo`
 * já não aceita o foco (está num overlay que fechou, ou é o painel dele, ou saiu da página), vale o `returnTo` do trap
 * desse overlay; um `returnTo` no body conta como nenhum. No-op sem DOM.
 */
export function trapFocus(container: HTMLElement, options: ArkFocusTrapOptions = {}): () => void {
  if (typeof document === "undefined") return () => undefined;

  const doc = container.ownerDocument;
  // Um `returnTo` no body é o mesmo que nenhum: é onde o foco estava quando nada o tinha (o botão que abriu este overlay
  // ficou `disabled` no mesmo passo). Vale então o elemento focado agora, se está fora do container: o trap do overlay
  // que fechou nesse passo já devolveu o foco a quem o tinha aberto.
  const held = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
  const outside = container.contains(held) ? null : held;
  const returnTo = options.returnTo === doc.body ? outside : (options.returnTo ?? held);

  // O container de outro trap da pilha é um popover aberto, mas está embaixo deste: sem esta regra o diálogo que
  // abriu outro continuava recebendo o foco e os cliques com o de cima aberto.
  const isBelow = (target: Node): boolean => stack.some((other) => other !== trap && other.container.contains(target));

  // `leaving`: um popover em saída ainda conta como dono do alvo. Vale para o ponteiro (o segundo clique de um duplo
  // clique no botão de um diálogo que fecha não é um clique no scrim do de baixo) e não vale para o foco.
  const owns = (target: EventTarget | null, leaving: boolean): boolean =>
    target instanceof Node &&
    (target === container ||
      container.contains(target) ||
      (target instanceof Element && !isBelow(target) && isInsideOpenPopover(target, leaving)));

  const focusContainer = (): void => {
    if (!container.hasAttribute("tabindex")) container.setAttribute("tabindex", "-1");
    container.focus();
  };

  // Último elemento do container que teve o foco: é para onde o foco volta quando escapa.
  let lastFocused: HTMLElement | null = null;
  // O elemento focado num popover por cima (o botão de um toast), enquanto o foco está nele.
  let aboveFocused: HTMLElement | null = null;
  // De onde o foco pode sair do container sem que o trap veja a tecla chegar ao fim: um Tab que ficou com o navegador, ou
  // um iframe do container, cujo teclado é do documento dele e não diz o sentido (sem `back`).
  let leaving: { from: Element; back?: boolean } | null = null;
  // Vezes em que o foco foi tirado de um iframe da página desde a última tecla.
  let framePulls = 0;

  // Foca um elemento do container e diz se o foco ficou lá dentro: `focus()` não faz nada num elemento desabilitado
  // ou sem caixa, e nesse caso nenhum focusin avisaria que o foco continua fora.
  const tryFocus = (el: HTMLElement | null | undefined): boolean => {
    if (!el || el === container || !container.contains(el)) return false;
    el.focus();
    return container.contains(doc.activeElement);
  };

  // O foco volta para onde estava, e não para o primeiro focável do DOM: quem devolve o foco ao opener depois de o
  // overlay abrir (o React refoca, ao fim do commit, o elemento focado antes dele; um menu que fecha; o próprio app)
  // tirava o foco do campo escolhido e ele terminava no botão de fechar do cabeçalho. Um último focado que continua no
  // container mas não aceita o foco agora (o campo desabilitado durante um envio, com uma confirmação fechando por
  // cima) deixa o foco no painel: no botão de fechar, o Enter seguinte fechava o diálogo.
  const focusInside = (): void => {
    if (tryFocus(lastFocused)) return;
    if (!container.contains(lastFocused) && tryFocus(options.initial)) return;
    focusContainer();
  };

  // Aberto fora da tela, o painel recebe o foco inicial só quando aparece.
  let entered = false;
  const focusFirst = (): void => {
    entered = true;
    const initial = options.initial;
    if (initial !== container && tryFocus(initial)) return;
    const first = initial === container ? undefined : focusableElements(container)[0];
    if (first) first.focus();
    else focusContainer();
  };

  // Foca um destino do Tab e diz se o foco andou: numa área que rola, só o navegador sabe se ela o aceita.
  const enter = (el: HTMLElement): boolean => {
    const before = deepActiveElement(doc);
    el.focus();
    const active = deepActiveElement(doc);
    if (active === el || active !== before) return true;
    if (!(el instanceof HTMLIFrameElement)) return false;
    // O Firefox ignora o focus() num iframe de outra origem enquanto trata uma tecla. Depois dela, aceita.
    setTimeout(() => {
      if (listening) el.focus();
    });
    return true;
  };

  const follow = (candidates: HTMLElement[]): void => {
    if (!candidates.some((el) => mayTakeFocus(el) && enter(el))) focusContainer();
  };

  // O foco apareceu fora do container. Levado por um Tab, ou saindo de um iframe do container, ele segue a volta a partir
  // de onde estava: devolvê-lo para lá prendia o teclado na última parada. Em qualquer outro caso, volta para onde estava.
  const bringBack = (): void => {
    const exit = leaving;
    leaving = null;
    if (!exit) {
      focusInside();
      return;
    }
    // De um iframe só se sabe que o foco saiu. Com parada adiante, o Tab teria ido a ela: foi o Shift+Tab.
    const back = exit.back ?? tabRoute(container, exit.from, false).open;
    follow(tabRoute(container, exit.from, back).candidates);
  };

  // Um Esc com o foco no body (um blur() do app, um clique no texto de um toast) não passa pelo container, que é quem o
  // trata: o trap o entrega como se a tecla fosse dele, e os listeners do app no host valem igual. Fica de fora o que o
  // app já cancelou e o de um popover `auto` aberto por cima (um menu), que o navegador fecha com esse mesmo Esc. O
  // evento entregue passa por aqui de novo, com o container como alvo, e segue.
  const handleEscape = (event: KeyboardEvent): void => {
    const active = doc.activeElement;
    if (event.target === container || (active && active !== doc.body)) return;
    if (event.defaultPrevented || event.isComposing || hasPopoverAbove(container)) return;
    event.preventDefault();
    event.stopPropagation();
    container.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true, composed: true })
    );
  };

  const handleKeydown = (event: KeyboardEvent): void => {
    framePulls = 0;
    if (event.key === "Escape") handleEscape(event);
    // Anotado já na captura: um componente que segura a tecla (stopPropagation) não a deixa chegar ao handleTab.
    const from = container.contains(doc.activeElement) ? deepActiveElement(doc) : null;
    leaving = event.key === "Tab" && from ? { from, back: event.shiftKey } : null;
  };

  // O Tab é decidido na volta do evento, depois de quem está no container: um menu que fecha com ele já devolveu o foco ao
  // gatilho, e um editor que o usa para recuar o texto já o cancelou. Enquanto há parada adiante, o Tab é do navegador; na
  // ponta o foco dá a volta. Com o foco no container, o Shift+Tab vai ao último; fora dele, os dois vão à ponta.
  const handleTab = (event: KeyboardEvent): void => {
    if (event.key !== "Tab") return;
    leaving = null;
    if (event.defaultPrevented) return;
    const active = doc.activeElement;
    // Foco num popover aberto por cima (um menu do próprio overlay): o Tab é dele.
    if (active instanceof Element && !container.contains(active) && owns(active, false)) return;

    const from = deepActiveElement(doc);
    const { open, candidates } = tabRoute(container, from, event.shiftKey);
    if (open) {
      leaving = from && { from, back: event.shiftKey };
      return;
    }
    event.preventDefault();
    follow(candidates);
  };

  const handleFocusIn = (event: FocusEvent): void => {
    const target = event.target;
    if (target instanceof HTMLElement && target !== container && container.contains(target)) {
      lastFocused = target;
      aboveFocused = null;
      leaving = null;
      return;
    }
    if (owns(target, false)) aboveFocused = target instanceof HTMLElement && target !== container ? target : null;
    else bringBack();
  };

  // O foco entrou num iframe, e nenhum focusin avisa: o Chromium e o WebKit dão o `blur` da janela, o Firefox um focusout
  // sem destino. Num iframe do container, o trap anota de onde ele vai sair; um da página, clicado antes ou que toma o
  // foco por script, deixava o teclado e o Esc fora do overlay.
  const handleFrame = (): void => {
    const active = doc.activeElement;
    const frame = deepActiveElement(doc);
    if (!listening || !(frame instanceof HTMLIFrameElement)) return;
    if (container.contains(active)) {
      lastFocused = active as HTMLElement;
      leaving = { from: frame };
    } else if (!owns(active, false)) {
      // Num timer: durante o blur da janela o Chromium e o WebKit aceitam o focus(), mas deixam o teclado no iframe.
      setTimeout(() => {
        if (!listening || doc.activeElement !== active || framePulls >= MAX_FRAME_PULLS) return;
        framePulls++;
        bringBack();
      });
    }
  };

  // O elemento focado deixou de aceitar o foco com o trap ativo: saiu da página ou deixou de ser desenhado (o botão
  // "remover" de uma linha que some com ela), ficou `disabled` (um campo durante o envio, um `<fieldset disabled>`),
  // entrou num `inert`, ou perdeu o que o tornava focável. O navegador põe o foco no body, onde o teclado fica sem dono
  // e o Esc não chega ao overlay. Nenhum focusin avisa, então a conferência vem do focusout, um microtask depois, e da
  // remoção observada no DOM (o Firefox e o WebKit não disparam focusout quando o elemento focado sai da página). O
  // foco vai para o painel, nunca para outro controle: no botão de fechar ou num campo, o Enter que o usuário repete
  // durante um envio fechava o diálogo ou enviava de novo. Só o de um elemento de fora do container (o botão de um toast,
  // que some com ele) volta para onde estava. Um blur() do app, com o elemento ainda focável, é escolha dele; a janela
  // perdendo o foco não muda o `activeElement`.
  const recover = (target: HTMLElement): void => {
    if (!listening) return;
    const active = doc.activeElement;
    if (active && active !== doc.body) return;
    if (canHoldFocus(target)) return;
    if (target !== lastFocused) {
      focusInside();
      return;
    }
    if (!target.isConnected) lastFocused = null;
    focusContainer();
  };

  const handleFocusOut = (event: FocusEvent): void => {
    const target = event.target;
    if (event.relatedTarget || !(target instanceof HTMLElement)) return;
    queueMicrotask(() => {
      handleFrame();
      recover(target);
      // Com o foco entrando num iframe por um clique ou, no 162, pelo Tab, o Firefox ainda responde o body aqui. O
      // iframe só aparece em `activeElement` depois, e sem ele o trap não sabe de onde o foco vai sair.
      if (doc.activeElement === doc.body) setTimeout(handleFrame);
    });
  };

  const removals = new MutationObserver(() => {
    if (lastFocused && !lastFocused.isConnected) recover(lastFocused);
    if (aboveFocused && !aboveFocused.isConnected) {
      const lost = aboveFocused;
      aboveFocused = null;
      recover(lost);
    }
  });

  // O ponteiro é solto só no fim do gesto: se o pointerdown fora fechar o overlay (e liberar o trap), o click do
  // mesmo gesto ainda seria entregue ao que está atrás do scrim.
  let listening = false;
  let pointerBound = false;
  let gesture = false;

  const bindPointer = (): void => {
    if (pointerBound) return;
    pointerBound = true;
    for (const type of POINTER_EVENTS) doc.addEventListener(type, handlePointer, { capture: true, passive: false });
  };

  const unbindPointer = (): void => {
    if (!pointerBound) return;
    pointerBound = false;
    for (const type of POINTER_EVENTS) doc.removeEventListener(type, handlePointer, true);
  };

  function handlePointer(event: Event): void {
    // Um gesto novo com o trap já liberado ou em pausa: o anterior acabou sem nenhum dos eventos de GESTURE_END (o botão do
    // mouse solto fora da janela), e este não é dele. Segue para a página, ou para o overlay de cima.
    if (event.type === "pointerdown" && !listening) {
      gesture = false;
      unbindPointer();
      return;
    }
    if (owns(event.target, true)) return;
    event.preventDefault();
    event.stopPropagation();
    // Cancelar o dragover diz ao navegador que ali se pode soltar: sem isto o cursor prometia copiar o arquivo.
    const transfer = (event as DragEvent).dataTransfer;
    if (transfer) transfer.dropEffect = "none";
    if (event.type === "pointerdown") {
      gesture = true;
      options.onOutsidePointer?.(event as PointerEvent);
    } else if (GESTURE_END.includes(event.type)) {
      gesture = false;
      if (!listening) unbindPointer();
    }
  }

  // Passar o ponteiro por um botão de trás não abre nada por cima do painel.
  const handleHover = (event: Event): void => {
    if (!owns(event.target, true)) event.stopPropagation();
  };

  // Com a página travada, a roda também não rola a área de trás que tem rolagem própria. O Ctrl com a roda é o zoom.
  const handleWheel = (event: WheelEvent): void => {
    if (event.ctrlKey || owns(event.target, true)) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const trap: Trap = {
    container,
    inertOutside: options.inertOutside === true,
    activate(): void {
      if (listening) return;
      listening = true;
      doc.addEventListener("keydown", handleKeydown, true);
      doc.addEventListener("keydown", handleTab);
      doc.addEventListener("focusin", handleFocusIn, true);
      doc.addEventListener("focusout", handleFocusOut, true);
      doc.defaultView?.addEventListener("blur", handleFrame);
      for (const type of HOVER_EVENTS) doc.addEventListener(type, handleHover, true);
      // Só com a página travada: um listener que pode cancelar a roda faz o navegador esperar por ele para rolar.
      if (isScrollLocked()) doc.addEventListener("wheel", handleWheel, { capture: true, passive: false });
      // O documento inteiro: um popover por cima fica fora do container. O container vai à parte porque pode estar num
      // shadow root, que o documento não observa.
      removals.observe(container, { childList: true, subtree: true });
      removals.observe(doc, { childList: true, subtree: true });
      bindPointer();
    },
    pause(): void {
      listening = false;
      doc.removeEventListener("keydown", handleKeydown, true);
      doc.removeEventListener("keydown", handleTab);
      doc.removeEventListener("focusin", handleFocusIn, true);
      doc.removeEventListener("focusout", handleFocusOut, true);
      doc.defaultView?.removeEventListener("blur", handleFrame);
      for (const type of HOVER_EVENTS) doc.removeEventListener(type, handleHover, true);
      doc.removeEventListener("wheel", handleWheel, true);
      removals.disconnect();
      aboveFocused = null;
      leaving = null;
      if (!gesture) unbindPointer();
    },
    restore: focusInside,
    enter(): void {
      if (owns(doc.activeElement, false)) return;
      if (entered) focusInside();
      else focusFirst();
    }
  };

  returns.set(container, returnTo);
  stack.push(trap);
  const onScreen = arrange() === trap;
  markModals(doc);
  coverPage(() => {
    if (onScreen) focusFirst();
  });

  const unwatch = watchScreen(container, () => {
    const top = arrange();
    markModals(doc);
    coverPage(() => top?.enter());
  });

  let released = false;
  return () => {
    if (released) return;
    released = true;
    unwatch();
    trap.pause();

    const index = stack.indexOf(trap);
    if (index >= 0) stack.splice(index, 1);
    arrange();
    container.removeAttribute("data-ark-covered");
    markModals(doc);
    // Já, e não no microtask: num elemento inerte o foco não entra.
    coverPage();

    // Depois da atualização em curso do framework, e só se o foco não foi levado a outro lugar nesse meio tempo.
    queueMicrotask(() => {
      const active = doc.activeElement;
      if (active && active !== doc.body && !container.contains(active)) return;
      // O container voltou a ter um trap (reaberto no mesmo passo): o foco é dele.
      if (stack.some((other) => other.container === container)) return;
      if (returnFocus(returnTo)) return;
      // Ninguém aceitou o foco (quem abriu saiu da página junto com o fechamento). Com outro overlay embaixo o foco
      // vai para ele: no body, com um modal aberto, o teclado ficava sem dono e o Esc não chegava ao diálogo. Sem
      // overlay embaixo fica como no <dialog> nativo, e o app escolhe o destino.
      topTrap()?.restore();
    });
  };
}
