import { type ArkLocale, type ArkSplitPaneDirection, resolveLocale } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Passo das setas em pontos percentuais; com Shift, o grande. */
const STEP = 2;
const BIG_STEP = 10;

/** Um painel desenhado, com os tamanhos em percentual do espaço que os painéis desenhados dividem. */
type Track = {
  /** Posição do painel entre todos os filhos, os escondidos também: é a dele em `sizes`. */
  index: number;
  /** O que `sizes` pede. */
  asked: number;
  /** `data-min` e `data-max` no espaço de agora. */
  min: number;
  max: number;
  /** O que aparece na tela. */
  size: number;
};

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
 * DOM, sem que o componente os toque (`data-min`/`data-max` só são lidos).
 * Alças são `role="separator"` focáveis: setas redimensionam por teclado e o
 * arrasto usa pointer capture. `sizes` é a fonte da verdade (o atributo é
 * reescrito a cada mudança) e `ark-resize` publica os tamanhos; persistir é
 * do app. O que aparece é `sizes` dentro dos limites, só entre os painéis
 * desenhados: um painel escondido, ou um espaço pequeno demais para o que foi
 * pedido, não reescreve o atributo. Nada anima: redimensionar é interação de
 * alta frequência.
 */
export class ArkSplitPane extends HTMLElementBase {
  static readonly tagName = "ark-split-pane";

  private handles: HTMLDivElement[] = [];
  private observer: MutationObserver | null = null;
  private resize: ResizeObserver | null = null;
  /** Os filhos que os dois observadores acompanham. */
  private watched: HTMLElement[] = [];
  /** O que está na tela, da última conta. */
  private shown: Track[] = [];
  /** Eixo e quantidade de faixas da grid atual: com outra, as alças ainda não têm largura para medir. */
  private grid = "";
  private frame = 0;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private drag: Drag | null = null;

  static get observedAttributes(): string[] {
    return ["direction", "sizes", "lang", "locale-json", "theme", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.observer) {
      this.observer = new MutationObserver(() => this.updateAppearance());
      if (typeof ResizeObserver !== "undefined") this.resize = new ResizeObserver(this.handleResize);
      this.watch([]);
    }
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
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;
    this.updateAppearance();
  }

  /** Eixo dos painéis. Padrão: "horizontal" (lado a lado). */
  get direction(): ArkSplitPaneDirection {
    return (this.getAttribute("direction") || "").toLowerCase() === "vertical" ? "vertical" : "horizontal";
  }

  set direction(value: ArkSplitPaneDirection | null | undefined) {
    reflectAttr(this, "direction", value);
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
      index,
      asked: sizes[index],
      min: this.constraint(panel, "min", space),
      max: this.constraint(panel, "max", space),
      size: 0
    }));
    return fit(tracks.filter((track) => this.isShown(panels[track.index])));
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
        attributeFilter: ["hidden", "style", "class", "data-min", "data-max"]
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

  // --- Redimensionamento ---

  /** Até onde a alça `index` leva o painel anterior, com os limites dos dois lados dela. */
  private pairRange(index: number, tracks: Track[]): { pair: number; min: number; max: number } {
    const [a, b] = [tracks[index], tracks[index + 1]];
    const pair = a.size + b.size;
    return { pair, min: Math.max(a.min, pair - b.max), max: Math.min(a.max, pair - b.min) };
  }

  // Leva o painel anterior à alça `index` a `wanted`%, a partir do que estava na tela em `tracks`, e grava em `sizes`.
  // Sem espaço para os dois mínimos não há para onde ir. Se nada se move na tela nada é gravado, mesmo que `sizes` peça
  // outra coisa. Um painel escondido fica com a parte dele, para voltar do tamanho que tinha.
  private resizePair(index: number, wanted: number, tracks: Track[]): void {
    if (index + 1 >= tracks.length) return;
    const { pair, min, max } = this.pairRange(index, tracks);
    if (min > max) return;
    const next = tracks.map((track) => track.size);
    next[index] = Math.min(Math.max(wanted, min), max);
    next[index + 1] = pair - next[index];
    if (next.every((size, i) => Math.abs(size - this.shown[i]?.size) < 0.001)) return;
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
    this.resizePair(drag.handle, (drag.tracks[drag.handle]?.size ?? 0) + delta, drag.tracks);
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
    const step = event.shiftKey ? BIG_STEP : STEP;
    let wanted: number | null = null;
    const size = tracks[index]?.size ?? 0;
    if (event.key === decrease) wanted = size - step;
    else if (event.key === increase) wanted = size + step;
    else if (event.key === "Home") wanted = 0;
    else if (event.key === "End") wanted = 100;
    if (wanted === null) return;
    event.preventDefault();
    this.resizePair(index, wanted, tracks);
  };

  // --- Aparência ---

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  // Uma alça a menos que painéis, sempre ao fim do host: um painel que o usuário acrescenta depois entra
  // atrás das alças existentes, então elas são reencaixadas no fim (nós próprios podem se mover).
  private syncHandles(count: number): void {
    while (this.handles.length > count) this.handles.pop()?.remove();
    if (this.handles.length > 0 && this.handles[0] !== this.children[this.children.length - this.handles.length]) {
      this.append(...this.handles);
    }
    while (this.handles.length < count) {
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
      this.appendChild(handle);
      this.handles.push(handle);
    }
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
      handle.style.gridColumn = horizontal ? track : "1";
      handle.style.gridRow = horizontal ? "1" : track;
    });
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
    this.shown = this.measure(space);
    this.layOut(this.shown.map((track) => track.size));

    this.handles.forEach((handle, index) => {
      handle.setAttribute("aria-orientation", horizontal ? "vertical" : "horizontal");
      handle.setAttribute("aria-label", locale.resize);
      const { min, max } = this.pairRange(index, this.shown);
      const now = this.shown[index].size;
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
      // primary com hover/foco (e a faixa, o tint soft) para a alça ser reconhecível sem ser pesada.
      handle.className = [
        "ark:group ark:relative ark:flex ark:shrink-0 ark:items-center ark:justify-center ark:outline-none ark:select-none ark:transition-colors ark:duration-(--ark-duration-quick) ark:hover:bg-primary-soft ark:focus-visible:bg-primary-soft ark:data-[ark-active]:bg-primary-soft",
        // Lado a lado, o dedo que sobe ou desce a partir da alça rola a página: ela só fica com o gesto do eixo dela.
        horizontal ? "ark:cursor-col-resize ark:touch-pan-y" : "ark:cursor-row-resize ark:touch-none"
      ].join(" ");
      handle.toggleAttribute("data-ark-active", this.drag?.handle === index);
      const line = handle.firstElementChild as HTMLSpanElement | null;
      if (line) {
        line.className = [
          "ark:pointer-events-none ark:absolute ark:bg-border-strong ark:forced-colors:bg-[CanvasText]",
          horizontal
            ? "ark:inset-y-0 ark:left-1/2 ark:w-px ark:-translate-x-1/2"
            : "ark:inset-x-0 ark:top-1/2 ark:h-px ark:-translate-y-1/2"
        ].join(" ");
      }
      const grip = handle.lastElementChild as HTMLSpanElement | null;
      if (grip && grip !== line) {
        grip.className = [
          "ark:pointer-events-none ark:relative ark:rounded-full ark:bg-border-strong ark:group-hover:bg-primary ark:group-focus-visible:bg-primary ark:group-data-[ark-active]:bg-primary ark:forced-colors:bg-[CanvasText]!",
          horizontal ? "ark:h-8 ark:w-1" : "ark:h-1 ark:w-8"
        ].join(" ");
      }
      applyTestHooks(this, "split-pane", handle, "handle");
    });

    applyTestHooks(this, "split-pane", this);
  }
}

export default ArkSplitPane;
