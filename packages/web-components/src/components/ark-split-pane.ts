import { type ArkLocale, type ArkSplitPaneDirection, coerceBooleanAttr, resolveLocale } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { NarrowHost, pxAttr } from "./narrow-host";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Passo das setas em pontos percentuais; com Shift, o grande. */
const STEP = 2;
const BIG_STEP = 10;
/** Passo de um toque nos botões de `step-buttons`. */
const TAP_STEP = 5;

/** Seta que diminui o painel anterior: para a esquerda ou, com os painéis empilhados, girada para cima. */
const DECREASE_SVG = `
  <svg class="ark:h-3.5 ark:w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12.5 5l-5 5 5 5"></path>
  </svg>`;

/** Seta que aumenta o painel anterior: para a direita ou para baixo. */
const INCREASE_SVG = `
  <svg class="ark:h-3.5 ark:w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M7.5 5l5 5-5 5"></path>
  </svg>`;

/** Um painel desenhado, com os tamanhos em percentual do espaço que os painéis desenhados dividem. */
type Track = {
  panel: HTMLElement;
  /** Posição do painel entre todos os filhos, os escondidos também: é a dele em `sizes`. */
  index: number;
  /** O que `sizes` pede. */
  asked: number;
  /** `data-min` e `data-max` no espaço de agora. */
  min: number;
  max: number;
  /** `data-collapsible`: o painel pode ir a 0, abaixo do mínimo dele, e voltar. */
  collapsible: boolean;
  /** O que aparece na tela. */
  size: number;
};

const isCollapsed = (track: Track): boolean => track.collapsible && track.size === 0;

type Drag = {
  handle: number;
  pointerId: number;
  start: number;
  tracks: Track[];
  space: number;
};

/**
 * Reparte 100% entre os painéis, na proporção do que cada um pede e dentro do limite dele: quem bate no limite fica
 * nele e os outros dividem o resto, a mesma conta do flexbox. Um painel pedido em 0 está recolhido de propósito e não
 * volta por causa do mínimo. Quando os mínimos não cabem, ou os máximos não enchem o espaço, vale a proporção deles.
 */
function fit(tracks: Track[]): Track[] {
  let free = tracks;
  let room = 100;
  while (free.length > 0) {
    const asked = free.reduce((sum, track) => sum + track.asked, 0);
    const shares = free.map((track) => (asked > 0 ? (track.asked / asked) * room : room / free.length));
    let excess = 0;
    free.forEach((track, index) => {
      const floor = track.asked === 0 && asked > 0 ? 0 : track.min;
      track.size = Math.max(floor, Math.min(track.max, shares[index]));
      excess += track.size - shares[index];
    });
    if (Math.abs(excess) < 1e-6) break;
    // Os mínimos tomaram espaço demais: quem subiu fica, e os outros cedem. Com os máximos, o contrário.
    const settled = free.filter((track, index) =>
      excess > 0 ? track.size > shares[index] : track.size < shares[index]
    );
    room -= settled.reduce((sum, track) => sum + track.size, 0);
    free = free.filter((track) => !settled.includes(track));
    if (room <= 0) {
      for (const track of free) track.size = track.asked === 0 ? 0 : track.min;
      break;
    }
  }
  const total = tracks.reduce((sum, track) => sum + track.size, 0);
  if (total > 0) for (const track of tracks) track.size = (track.size / total) * 100;
  return tracks;
}

/** O valor de `sizes`: duas casas, sem zeros à toa. */
const listSizes = (sizes: number[]): string => sizes.map((size) => size.toFixed(2).replace(/\.?0+$/, "")).join(",");

/**
 * Painéis redimensionáveis. Os filhos do usuário são os painéis e ficam onde
 * estão; as alças são nós próprios acrescentados ao FIM do host (marcados
 * `data-ark-chrome`), nunca intercalados. O host é uma grid cujas faixas vêm
 * de `sizes` (painel, alça, painel...): cada alça recebe a coluna/linha
 * explícita e os painéis se auto-posicionam nas faixas restantes na ordem do
 * DOM, sem que o componente os toque (`data-min`, `data-max`, `data-label` e
 * `data-collapsible` só são lidos; um painel recolhido ganha a marca
 * `data-ark-collapsed`, que o tira do Tab e do leitor de tela). Alças são
 * `role="separator"` focáveis: setas redimensionam por teclado, Enter recolhe
 * e devolve um painel com `data-collapsible`, e o arrasto usa pointer capture.
 * Com `step-buttons`, dois botões por alça fazem o mesmo com toques, para quem
 * não arrasta. `sizes` é a fonte da verdade (o atributo é reescrito a cada
 * mudança) e `ark-resize` publica os tamanhos; persistir é do app. O que
 * aparece é `sizes` dentro dos limites, só entre os painéis desenhados: um
 * painel escondido, ou um espaço pequeno demais para o que foi pedido, não
 * reescreve o atributo. Com `breakpoint`, os painéis se empilham enquanto o
 * PRÓPRIO componente é mais estreito que ele. Nada anima: redimensionar é
 * interação de alta frequência.
 */
export class ArkSplitPane extends HTMLElementBase {
  static readonly tagName = "ark-split-pane";

  private handles: HTMLDivElement[] = [];
  /** Os dois botões de cada alça, na ordem delas; só com `step-buttons`. */
  private steps: HTMLDivElement[] = [];
  private observer: MutationObserver | null = null;
  private resize: ResizeObserver | null = null;
  /** Os filhos que os dois observadores acompanham. */
  private watched: HTMLElement[] = [];
  /** O que está na tela, da última conta. */
  private shown: Track[] = [];
  /** O tamanho que um painel recolhido tinha, para voltar com ele. */
  private readonly lastSizes = new WeakMap<HTMLElement, number>();
  /** Eixo e quantidade de faixas da grid atual: com outra, as alças ainda não têm largura para medir. */
  private grid = "";
  private frame = 0;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private drag: Drag | null = null;
  /** A largura que empilha os painéis; sem `breakpoint` nada é medido. */
  private readonly width = new NarrowHost(
    this,
    () => this.breakpoint,
    () => this.turn()
  );

  static get observedAttributes(): string[] {
    return ["direction", "breakpoint", "sizes", "step-buttons", "lang", "locale-json", "theme", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.observer) {
      this.observer = new MutationObserver(() => this.updateAppearance());
      if (typeof ResizeObserver !== "undefined") this.resize = new ResizeObserver(this.handleResize);
      this.watch([]);
    }
    this.width.sync();
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.endDrag();
    this.observer?.disconnect();
    this.observer = null;
    this.resize?.disconnect();
    this.resize = null;
    this.watched = [];
    cancelAnimationFrame(this.frame);
    this.width.disconnect();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;
    if (name === "breakpoint") this.width.sync();
    this.updateAppearance();
  }

  /** Eixo dos painéis na tela: abaixo de `breakpoint`, sempre "vertical". Padrão: "horizontal" (lado a lado). */
  get direction(): ArkSplitPaneDirection {
    if (this.width.narrow) return "vertical";
    return (this.getAttribute("direction") || "").toLowerCase() === "vertical" ? "vertical" : "horizontal";
  }

  set direction(value: ArkSplitPaneDirection | null | undefined) {
    reflectAttr(this, "direction", value);
  }

  /** Largura do componente, em px, abaixo da qual os painéis se empilham. Sem o atributo, `null`: nunca. */
  get breakpoint(): number | null {
    return pxAttr(this, "breakpoint", null);
  }

  set breakpoint(value: number | string | null | undefined) {
    reflectAttr(this, "breakpoint", value);
  }

  /** Tamanhos dos painéis em percentuais que somam 100, na ordem do DOM (faltantes são distribuídos). */
  get sizes(): number[] {
    return this.normalizedSizes(this.panels().length);
  }

  set sizes(value: number[] | string | null | undefined) {
    // Prop ausente: o Vue grava undefined aqui a cada render, e o React grava null quando a prop deixa de existir.
    if (value === null || value === undefined) {
      this.removeAttribute("sizes");
      return;
    }
    // React 19 e Vue entregam aqui a string do atributo ("30,70") quando a prop vem do wrapper.
    this.setAttribute("sizes", typeof value === "string" ? value : value.map((size) => String(size)).join(","));
  }

  /** Dois botões em cada alça, para mudar o tamanho com toques, sem arrastar. Padrão: false. */
  get stepButtons(): boolean {
    return this.hasAttribute("step-buttons");
  }

  set stepButtons(value: boolean) {
    this.toggleAttribute("step-buttons", coerceBooleanAttr(value));
  }

  // --- Painéis e medidas ---

  /** Os filhos do usuário: tudo que não é chrome do componente. */
  private panels(): HTMLElement[] {
    return Array.from(this.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement && !child.hasAttribute("data-ark-chrome")
    );
  }

  // Lê `sizes`, completa o que falta em partes iguais e normaliza para somar 100. Uma entrada vazia (sem o atributo, ou
  // com uma vírgula sobrando) é um tamanho que falta, e não 0, que é o que `Number("")` diria.
  private normalizedSizes(count: number): number[] {
    if (count === 0) return [];
    const raw = (this.getAttribute("sizes") || "")
      .split(",")
      .map((part) => part.trim().replace("%", ""))
      .filter(Boolean)
      .map(Number)
      .filter((size) => Number.isFinite(size) && size >= 0);
    const sizes = raw.slice(0, count);
    const missing = count - sizes.length;
    if (missing > 0) {
      const used = sizes.reduce((sum, size) => sum + size, 0);
      const rest = sizes.length > 0 && used < 100 ? 100 - used : 100;
      const each = sizes.length > 0 && used < 100 ? rest / missing : 100 / count;
      if (sizes.length > 0 && used >= 100)
        for (let i = 0; i < sizes.length; i += 1) sizes[i] = ((sizes[i] / used) * 100 * (count - missing)) / count;
      for (let i = 0; i < missing; i += 1) sizes.push(each);
    }
    const total = sizes.reduce((sum, size) => sum + size, 0) || 1;
    return sizes.map((size) => (size / total) * 100);
  }

  /** Espaço em px ocupado pelos painéis no eixo (o host menos as alças). */
  private panelSpace(): number {
    const horizontal = this.direction === "horizontal";
    const total = horizontal ? this.clientWidth : this.clientHeight;
    const handleSize = this.handles.reduce(
      (sum, handle) => sum + (horizontal ? handle.offsetWidth : handle.offsetHeight),
      0
    );
    return Math.max(0, total - handleSize);
  }

  // `data-min`/`data-max` do painel em percentual: número ou "N%" é percentual, "Npx" é convertido pelo espaço.
  private constraint(panel: HTMLElement, name: "min" | "max", space: number): number {
    const raw = (panel.dataset[name] || "").trim();
    const fallback = name === "min" ? 0 : 100;
    if (!raw) return fallback;
    const value = Number.parseFloat(raw);
    if (!Number.isFinite(value)) return fallback;
    if (raw.endsWith("px")) return space > 0 ? (value / space) * 100 : fallback;
    return Math.min(100, Math.max(0, value));
  }

  // Só os painéis desenhados dividem o espaço. Quem decide é o `display` do próprio painel, e não a largura: dentro de
  // uma aba escondida todos têm largura zero.
  private isShown(panel: HTMLElement): boolean {
    return getComputedStyle(panel).display !== "none";
  }

  // O que vai para a tela no espaço `space`: `sizes` entre os painéis desenhados, cada um dentro do próprio limite.
  private measure(space: number): Track[] {
    const panels = this.panels();
    const sizes = this.normalizedSizes(panels.length);
    const tracks = panels.map((panel, index) => ({
      panel,
      index,
      asked: sizes[index],
      min: this.constraint(panel, "min", space),
      max: this.constraint(panel, "max", space),
      collapsible: coerceBooleanAttr(panel.getAttribute("data-collapsible")),
      size: 0
    }));
    return fit(tracks.filter((track) => this.isShown(track.panel)));
  }

  // --- Observadores ---

  // Um painel que entra, sai, se esconde ou troca de limite refaz a conta antes da pintura (`MutationObserver`). O
  // `ResizeObserver` vê o que ele não vê: o espaço do host, que muda o que um limite em px vale, e um painel escondido
  // por uma media query ou pela classe de um ancestral.
  private watch(panels: HTMLElement[]): void {
    this.observer?.disconnect();
    this.resize?.disconnect();
    this.observer?.observe(this, { childList: true });
    this.resize?.observe(this);
    for (const panel of panels) {
      this.observer?.observe(panel, {
        attributes: true,
        attributeFilter: ["hidden", "style", "class", "id", "data-min", "data-max", "data-label", "data-collapsible"]
      });
      this.resize?.observe(panel);
    }
    this.watched = panels;
  }

  private readonly handleResize = (entries: ResizeObserverEntry[]): void => {
    if (entries.some((entry) => entry.target === this)) {
      this.updateAppearance();
      return;
    }
    const panels = this.panels();
    const shown = panels.filter((panel) => this.isShown(panel));
    if (shown.length === this.shown.length && shown.every((panel, i) => panel === panels[this.shown[i].index])) return;
    // No quadro seguinte: aqui, mudar o tamanho dos outros painéis no meio da entrega faria o navegador lançar o erro
    // "ResizeObserver loop" na página.
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.updateAppearance());
  };

  // A largura cruzou o `breakpoint` (o celular girou). Um arrasto em andamento contava no outro eixo, e termina aqui.
  private turn(): void {
    this.endDrag();
    this.updateAppearance();
  }

  // --- Redimensionamento ---

  /** Até onde a alça `index` leva o painel anterior, com os limites dos dois lados dela. */
  private pairRange(index: number, tracks: Track[]): { pair: number; min: number; max: number } {
    const [a, b] = [tracks[index], tracks[index + 1]];
    const pair = a.size + b.size;
    return { pair, min: Math.max(a.min, pair - b.max), max: Math.min(a.max, pair - b.min) };
  }

  // Os tamanhos com o painel anterior à alça `index` em `wanted`%, a partir do que estava na tela em `tracks`. Sem
  // espaço para os dois mínimos não há para onde ir, e o limite não leva para o lado contrário do pedido: a seta que
  // diminui não abre um painel recolhido em 0.
  private moved(index: number, wanted: number, tracks: Track[]): number[] | null {
    if (index + 1 >= tracks.length) return null;
    const { pair, min, max } = this.pairRange(index, tracks);
    const from = tracks[index].size;
    const to = Math.min(Math.max(wanted, min), max);
    if (min > max || (to !== from && Math.sign(to - from) !== Math.sign(wanted - from))) return null;
    return this.withPair(index, to, pair, tracks);
  }

  /** Os tamanhos com `size`% no painel anterior à alça `index` e o resto do par no seguinte. */
  private withPair(index: number, size: number, pair: number, tracks: Track[]): number[] {
    return tracks.map((track, i) => (i === index ? size : i === index + 1 ? pair - size : track.size));
  }

  // Recolhe `track`, um dos dois painéis da alça `index`, e o vizinho fica com o espaço; já recolhido, ele volta ao
  // tamanho que tinha. Sem um tamanho guardado (a página abriu assim), volta com uma parte igual. Os limites valem se
  // couberem os dois.
  private flipped(index: number, track: Track, tracks: Track[]): number[] {
    const { pair, min, max } = this.pairRange(index, tracks);
    const size = track.size > 0 ? 0 : Math.min(this.lastSizes.get(track.panel) ?? 100 / tracks.length, pair);
    let to = track === tracks[index] ? size : pair - size;
    if (size > 0 && min <= max) to = Math.min(Math.max(to, min), max);
    return this.withPair(index, to, pair, tracks);
  }

  // Os tamanhos depois de um toque num botão da alça `index`: `sign` é -1 no que diminui o painel anterior e 1 no que o
  // aumenta. O toque que passa do mínimo recolhe um painel com `data-collapsible`, e o toque contrário o devolve.
  private tapped(index: number, sign: number, tracks: Track[]): number[] | null {
    const pair = [tracks[index], tracks[index + 1]];
    const [shrinks, grows] = sign < 0 ? pair : pair.reverse();
    if (isCollapsed(grows)) return this.flipped(index, grows, tracks);
    const next = this.moved(index, tracks[index].size + sign * TAP_STEP, tracks);
    if (this.changes(next)) return next;
    return shrinks.collapsible && shrinks.size > 0 ? this.flipped(index, shrinks, tracks) : null;
  }

  private changes(next: number[] | null): next is number[] {
    return next !== null && !next.every((size, i) => Math.abs(size - this.shown[i]?.size) < 0.001);
  }

  // Grava em `sizes` os tamanhos `next` e avisa o app. Se nada se move na tela nada é gravado, mesmo que `sizes` peça
  // outra coisa. Um painel escondido fica com a parte dele, para voltar do tamanho que tinha.
  private commit(next: number[] | null, tracks: Track[]): void {
    if (!this.changes(next)) return;
    const sizes = this.sizes;
    const share = tracks.reduce((sum, track) => sum + sizes[track.index], 0) || 100;
    tracks.forEach((track, i) => {
      sizes[track.index] = (next[i] * share) / 100;
    });
    const value = listSizes(sizes);
    if (value === listSizes(this.sizes)) return;
    this.setAttribute("sizes", value);
    this.dispatchEvent(new CustomEvent("ark-resize", { detail: { sizes: this.sizes }, bubbles: true, composed: true }));
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    const handle = event.currentTarget as HTMLDivElement;
    const index = this.handles.indexOf(handle);
    if (index < 0) return;
    event.preventDefault();
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      // Ponteiro simulado (testes): sem captura, o arrasto segue enquanto ele está sobre a alça.
    }
    handle.focus();
    const space = this.panelSpace();
    this.drag = {
      handle: index,
      pointerId: event.pointerId,
      start: this.direction === "horizontal" ? event.clientX : event.clientY,
      tracks: this.measure(space),
      space
    };
    this.setAttribute("data-ark-dragging", "");
    handle.setAttribute("data-ark-active", "");
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId || drag.space === 0) return;
    const position = this.direction === "horizontal" ? event.clientX : event.clientY;
    const delta = ((position - drag.start) / drag.space) * 100;
    this.commit(this.moved(drag.handle, (drag.tracks[drag.handle]?.size ?? 0) + delta, drag.tracks), drag.tracks);
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (event.pointerId === this.drag?.pointerId) this.endDrag();
  };

  private endDrag(): void {
    if (!this.drag) return;
    const { handle: index, pointerId } = this.drag;
    this.drag = null;
    this.removeAttribute("data-ark-dragging");
    const handle = this.handles[index];
    handle?.removeAttribute("data-ark-active");
    if (handle?.hasPointerCapture?.(pointerId)) handle.releasePointerCapture(pointerId);
  }

  // Setas no eixo redimensionam (Shift acelera); Home/End levam o painel anterior ao mínimo/máximo.
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const handle = event.currentTarget as HTMLDivElement;
    const index = this.handles.indexOf(handle);
    if (index < 0) return;
    const horizontal = this.direction === "horizontal";
    const decrease = horizontal ? "ArrowLeft" : "ArrowUp";
    const increase = horizontal ? "ArrowRight" : "ArrowDown";
    const tracks = this.measure(this.panelSpace());
    // Enter recolhe e devolve o painel anterior ou, se só ele tem `data-collapsible`, o seguinte (uma lateral à direita,
    // um terminal embaixo).
    if (event.key === "Enter") {
      const pair = tracks.slice(index, index + 2);
      const target = pair.find(isCollapsed) ?? pair.find((track) => track.collapsible);
      if (!target || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      this.commit(this.flipped(index, target, tracks), tracks);
      return;
    }
    const step = event.shiftKey ? BIG_STEP : STEP;
    let wanted: number | null = null;
    const size = tracks[index]?.size ?? 0;
    if (event.key === decrease) wanted = size - step;
    else if (event.key === increase) wanted = size + step;
    else if (event.key === "Home") wanted = 0;
    else if (event.key === "End") wanted = 100;
    if (wanted === null) return;
    event.preventDefault();
    this.commit(this.moved(index, wanted, tracks), tracks);
  };

  private readonly handleStep = (event: MouseEvent): void => {
    const button = event.currentTarget as HTMLButtonElement;
    const index = this.steps.findIndex((steps) => steps.contains(button));
    if (index < 0) return;
    const tracks = this.measure(this.panelSpace());
    this.commit(this.tapped(index, button.previousElementSibling ? 1 : -1, tracks), tracks);
  };

  // --- Aparência ---

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  // Uma alça a menos que painéis, cada uma seguida dos botões dela, sempre ao fim do host: um painel que o usuário
  // acrescenta depois entra atrás delas, então quem ficou fora do lugar volta ao fim (nós próprios podem se mover). De
  // trás para a frente, e só quem está fora: mover uma alça tiraria o foco dela.
  private syncHandles(count: number): void {
    const stepped = this.stepButtons ? count : 0;
    while (this.handles.length > count) this.handles.pop()?.remove();
    while (this.steps.length > stepped) this.steps.pop()?.remove();
    while (this.handles.length < count) this.handles.push(this.createHandle());
    while (this.steps.length < stepped) this.steps.push(this.createSteps());
    const own = this.handles.flatMap((handle, i) => (this.steps[i] ? [handle, this.steps[i]] : [handle]));
    let next: Element | null = null;
    for (const node of own.reverse()) {
      if (node.parentNode !== this || node.nextElementSibling !== next) this.insertBefore(node, next);
      next = node;
    }
  }

  private createHandle(): HTMLDivElement {
    const handle = document.createElement("div");
    handle.setAttribute("data-ark-chrome", "handle");
    handle.setAttribute("role", "separator");
    handle.tabIndex = 0;
    const line = document.createElement("span");
    line.setAttribute("aria-hidden", "true");
    const grip = document.createElement("span");
    grip.setAttribute("aria-hidden", "true");
    handle.append(line, grip);
    handle.addEventListener("pointerdown", this.handlePointerDown);
    handle.addEventListener("pointermove", this.handlePointerMove);
    handle.addEventListener("pointerup", this.handlePointerUp);
    handle.addEventListener("pointercancel", this.handlePointerUp);
    handle.addEventListener("keydown", this.handleKeydown);
    return handle;
  }

  // Os botões ficam ao lado da alça no DOM, e não dentro: o leitor de tela não vê o que há dentro de um `separator`.
  // Fora do Tab, porque pelo teclado as setas da alça já fazem o mesmo.
  private createSteps(): HTMLDivElement {
    const steps = document.createElement("div");
    steps.setAttribute("data-ark-chrome", "steps");
    for (const icon of [DECREASE_SVG, INCREASE_SVG]) {
      const button = document.createElement("button");
      button.type = "button";
      button.tabIndex = -1;
      button.innerHTML = icon;
      // O aperto não tira o foco de onde ele está.
      button.addEventListener("mousedown", (event) => event.preventDefault());
      button.addEventListener("click", this.handleStep);
      steps.appendChild(button);
    }
    return steps;
  }

  private applyOwnClasses(next: string[]): void {
    this.syncingClass = true;
    for (const cls of this.ownClasses) {
      if (!next.includes(cls)) this.classList.remove(cls);
    }
    for (const cls of next) {
      if (!this.classList.contains(cls)) this.classList.add(cls);
    }
    this.ownClasses = next;
    this.syncingClass = false;
  }

  // Faixas: painel, alça, painel... (fr para os painéis, a largura da alça para as alças), com cada alça na dela.
  private layOut(sizes: number[]): void {
    const horizontal = this.direction === "horizontal";
    const tracks = sizes.map((size) => `minmax(0, ${size}fr)`).join(" var(--ark-split-pane-handle, 0.375rem) ");
    this.style.gridTemplateColumns = horizontal ? tracks : "minmax(0, 1fr)";
    this.style.gridTemplateRows = horizontal ? "minmax(0, 1fr)" : tracks;
    this.handles.forEach((handle, index) => {
      const track = String(index * 2 + 2);
      for (const node of [handle, this.steps[index]]) {
        if (!node) continue;
        node.style.gridColumn = horizontal ? track : "1";
        node.style.gridRow = horizontal ? "1" : track;
      }
    });
  }

  // Guarda o tamanho de um painel que acaba de chegar a 0, para ele voltar com o mesmo: o do começo do arrasto ou, sem
  // arrasto, o que estava na tela. Seta a seta até o fim, o último passo não é um tamanho que alguém escolheu.
  private remember(before: Track[]): void {
    for (const { panel, size } of this.shown) {
      const was = before.find((track) => track.panel === panel)?.size ?? 0;
      if (size === 0 && was > STEP) this.lastSizes.set(panel, was);
    }
  }

  private updateAppearance(): void {
    const panels = this.panels();
    const horizontal = this.direction === "horizontal";
    const locale = this.getLocale();
    if (panels.length !== this.watched.length || panels.some((panel, index) => panel !== this.watched[index])) {
      this.watch(panels);
    }

    const count = panels.filter((panel) => this.isShown(panel)).length;
    // Quem arrasta uma alça até o app esconder o painel dela não chega a soltá-la: ela sai da página antes.
    if (this.drag && this.drag.handle >= count - 1) this.endDrag();
    this.syncHandles(Math.max(0, count - 1));
    this.setAttribute("data-ark-direction", this.direction);
    this.applyOwnClasses(["ark:min-h-0", "ark:min-w-0"]);

    // O espaço dos painéis é o do host menos o das alças, e uma alça só tem largura depois de ter faixa na grid.
    const grid = `${this.direction} ${count}`;
    if (this.grid !== grid) this.layOut(Array.from({ length: count }, () => 1));
    this.grid = grid;
    const space = this.panelSpace();
    const before = this.drag?.tracks ?? this.shown;
    this.shown = this.measure(space);
    this.remember(before);
    this.layOut(this.shown.map((track) => track.size));
    this.shown.forEach((track, index) => {
      const collapsed = isCollapsed(track);
      // O foco que estava no painel não some com ele: vai para a alça que o devolve.
      if (collapsed && track.panel.matches(":focus-within")) {
        this.handles[Math.min(index, this.handles.length - 1)]?.focus({ preventScroll: true });
      }
      track.panel.toggleAttribute("data-ark-collapsed", collapsed);
    });

    this.handles.forEach((handle, index) => {
      const { panel, index: position, size: now } = this.shown[index];
      const steps = this.steps[index];
      const name = panel.getAttribute("data-label")?.trim();
      handle.setAttribute("aria-orientation", horizontal ? "vertical" : "horizontal");
      handle.setAttribute("aria-label", name ? locale.resizePanel.replace("{label}", () => name) : locale.resize);
      reflectAttr(handle, "aria-controls", (name && panel.id) || null);
      const { min, max } = this.pairRange(index, this.shown);
      // O valor fica dentro da faixa também num painel recolhido em 0, ou apertado abaixo do mínimo dele.
      handle.setAttribute("aria-valuemin", String(Math.round(Math.min(min, now))));
      handle.setAttribute("aria-valuemax", String(Math.round(Math.max(max, now))));
      handle.setAttribute("aria-valuenow", String(Math.round(now)));
      // No toque a alça tem uma área de 24px (components.css), que passa dela o que falta para isso, mas não dos painéis:
      // ao lado de um recolhido em 0 ela cobriria a alça seguinte ou, na ponta, sairia do host, e a página rolaria.
      const touch = [now, this.shown[index + 1].size].map(
        (size) => `clamp(${(-size * space) / 100}px, (var(--ark-split-pane-handle, 0.375rem) - 1.5rem) / 2, 0px)`
      );
      handle.style.setProperty("--ark-split-pane-touch", touch.join(" "));
      // A faixa inteira é a área de arrasto: divisor de 1px ao fundo e um pegador no meio, que ganha a cor
      // primary com hover/foco (e a faixa, o tint soft) para a alça ser reconhecível sem ser pesada. Com os botões no
      // lugar do pegador, a cor vai para o divisor, e o foco ganha um anel.
      handle.className = [
        "ark:group ark:relative ark:flex ark:shrink-0 ark:items-center ark:justify-center ark:outline-none ark:select-none ark:transition-colors ark:duration-(--ark-duration-quick) ark:hover:bg-primary-soft ark:focus-visible:bg-primary-soft ark:data-[ark-active]:bg-primary-soft",
        steps ? "ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring ark:focus-visible:ring-inset" : "",
        // Lado a lado, o dedo que sobe ou desce a partir da alça rola a página: ela só fica com o gesto do eixo dela.
        horizontal ? "ark:cursor-col-resize ark:touch-pan-y" : "ark:cursor-row-resize ark:touch-none"
      ].join(" ");
      handle.toggleAttribute("data-ark-active", this.drag?.handle === index);
      const line = handle.firstElementChild as HTMLSpanElement | null;
      if (line) {
        line.className = [
          "ark:pointer-events-none ark:absolute ark:bg-border-strong ark:forced-colors:bg-[CanvasText]",
          steps
            ? "ark:group-hover:bg-primary ark:group-focus-visible:bg-primary ark:group-data-[ark-active]:bg-primary"
            : "",
          horizontal
            ? "ark:inset-y-0 ark:left-1/2 ark:w-px ark:-translate-x-1/2"
            : "ark:inset-x-0 ark:top-1/2 ark:h-px ark:-translate-y-1/2"
        ].join(" ");
      }
      const grip = handle.lastElementChild as HTMLSpanElement | null;
      if (grip && grip !== line) {
        grip.className = [
          "ark:pointer-events-none ark:relative ark:rounded-full ark:bg-border-strong ark:group-hover:bg-primary ark:group-focus-visible:bg-primary ark:group-data-[ark-active]:bg-primary ark:forced-colors:bg-[CanvasText]!",
          horizontal ? "ark:h-8 ark:w-1" : "ark:h-1 ark:w-8",
          steps ? "ark:hidden" : ""
        ].join(" ");
      }
      applyTestHooks(this, "split-pane", handle, "handle");
      if (steps) {
        this.updateSteps(steps, index, name || locale.panelNumber.replace("{panel}", String(position + 1)), locale);
      }
    });

    applyTestHooks(this, "split-pane", this);
  }

  /** Nome, desenho e estado dos dois botões da alça `index`; `name` é o painel que eles diminuem e aumentam. */
  private updateSteps(steps: HTMLDivElement, index: number, name: string, locale: ArkLocale): void {
    const horizontal = this.direction === "horizontal";
    // Posicionados, como a alça: sem isso ela ficaria por cima deles.
    steps.className = [
      "ark:relative ark:flex ark:gap-1 ark:place-self-center",
      horizontal ? "ark:flex-col" : "ark:flex-row"
    ].join(" ");
    const [decrease, increase] = Array.from(steps.children) as HTMLButtonElement[];
    for (const [button, sign, label, part] of [
      [decrease, -1, locale.shrinkPanel, "decrease"],
      [increase, 1, locale.growPanel, "increase"]
    ] as const) {
      button.setAttribute(
        "aria-label",
        label.replace("{label}", () => name)
      );
      // `aria-disabled`, e não `disabled`: quem chegou ao limite pelo leitor de tela continua no botão.
      reflectAttr(button, "aria-disabled", this.changes(this.tapped(index, sign, this.shown)) ? null : "true");
      button.className = [
        "ark:flex ark:h-6 ark:w-6 ark:shrink-0 ark:cursor-pointer ark:touch-manipulation ark:items-center ark:justify-center ark:rounded-full ark:border ark:border-border-strong ark:bg-surface ark:text-fg-muted ark:outline-none ark:transition-colors ark:hover:bg-primary-soft ark:hover:text-fg ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring ark:aria-disabled:cursor-not-allowed ark:aria-disabled:bg-surface ark:aria-disabled:[&>svg]:opacity-40",
        horizontal ? "" : "ark:[&>svg]:rotate-90"
      ].join(" ");
      applyTestHooks(this, "split-pane", button, part);
    }
    applyTestHooks(this, "split-pane", steps, "steps");
  }
}

export default ArkSplitPane;
