// Posicionamento ancorado por JS para overlays no top layer (menu, tooltip):
// CSS anchor positioning não é dependência. O painel precisa ser position:
// fixed (o padrão de [popover]) e já estar aberto, porque a conta usa o
// tamanho dele; a posição vai em left/top inline.

/** Lado da âncora onde o painel abre. */
export type ArkAnchorSide = "top" | "bottom" | "left" | "right";

/** Alinhamento do painel ao longo do lado escolhido. */
export type ArkAnchorAlign = "start" | "center" | "end";

/** Retângulo em coordenadas da viewport; um ponto é um retângulo de largura e altura zero. */
export type ArkAnchorRect = { x: number; y: number; width: number; height: number };

/** Lado e alinhamento efetivos depois do flip, para transform-origin e setas. */
export type ArkAnchorPlacement = { side: ArkAnchorSide; align: ArkAnchorAlign };

/** Opções de `positionAnchored`. */
export type ArkPositionAnchoredOptions = {
  /** Lado preferido. Padrão: "bottom". */
  side?: ArkAnchorSide;
  /** Alinhamento ao longo do lado. Padrão: "start". */
  align?: ArkAnchorAlign;
  /** Distância entre âncora e painel, em px. Padrão: 4. */
  offset?: number;
  /** Margem mínima até as bordas da tela, em px, mais a área segura do aparelho (`--ark-safe-area-*`). Padrão: 8. */
  padding?: number;
  /** Chamado a cada posicionamento com o lado e o alinhamento efetivos. */
  onPlace?: (placement: ArkAnchorPlacement) => void;
  /**
   * Chamado quando a âncora sai da vista: da janela, ou de uma área com rolagem que a contém. Só depois de ter sido
   * vista (a de uma gaveta que ainda entra não conta) e nunca com um retângulo no lugar da âncora. Padrão: sem aviso.
   */
  onAnchorHidden?: () => void;
};

const OPPOSITE: Record<ArkAnchorSide, ArkAnchorSide> = { top: "bottom", bottom: "top", left: "right", right: "left" };

function toRect(anchor: Element | ArkAnchorRect): ArkAnchorRect {
  if (anchor instanceof Element) {
    const rect = anchor.getBoundingClientRect();
    return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
  }
  return anchor;
}

// Quando o painel é maior que a viewport, prevalece a margem inicial.
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function spaceOn(side: ArkAnchorSide, rect: ArkAnchorRect, viewportWidth: number, viewportHeight: number): number {
  if (side === "bottom") return viewportHeight - (rect.y + rect.height);
  if (side === "top") return rect.y;
  if (side === "right") return viewportWidth - (rect.x + rect.width);
  return rect.x;
}

// Quanto o aparelho ocupa de cada borda, em px: o que o app informou em `--ark-safe-area-*`. O tokens.css registra as
// quatro como comprimento, e elas chegam aqui já em px; sem ele, só vale o que o app escreveu assim.
function safeArea(panel: HTMLElement): Record<ArkAnchorSide, number> {
  const style = getComputedStyle(panel);
  const read = (side: ArkAnchorSide): number => {
    const value = style.getPropertyValue(`--ark-safe-area-${side}`).trim();
    return /^\d*\.?\d+px$/.test(value) ? Number.parseFloat(value) : 0;
  };
  return { top: read("top"), right: read("right"), bottom: read("bottom"), left: read("left") };
}

// Na ordem em que o CSSOM serializa (horizontal, vertical). No Firefox o valor lido traz também a profundidade (`0px`).
function transformOrigin(side: ArkAnchorSide, align: ArkAnchorAlign): string {
  if (side === "top" || side === "bottom") {
    const horizontal = align === "start" ? "left" : align === "end" ? "right" : "center";
    return `${horizontal} ${side === "bottom" ? "top" : "bottom"}`;
  }
  const vertical = align === "start" ? "top" : align === "end" ? "bottom" : "center";
  return `${side === "right" ? "left" : "right"} ${vertical}`;
}

// Animações em curso na âncora ou em quem a contém (a entrada de uma gaveta), que a movem sem rolagem nem resize. As
// sem fim e as ligadas à rolagem ficam de fora: não levam a âncora a um lugar em que ela pare.
function movingAnimations(anchor: Element): Animation[] {
  const found: Animation[] = [];
  let el: Element | null = anchor;
  while (el && typeof el.getAnimations === "function") {
    for (const animation of el.getAnimations()) {
      const ends = animation.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY;
      if (animation.playState === "running" && ends && animation.timeline === document.timeline) found.push(animation);
    }
    el = el.assignedSlot ?? el.parentElement ?? (el.getRootNode() as ShadowRoot).host ?? null;
  }
  return found;
}

/**
 * Posiciona `panel` (position: fixed, em geral um popover, já aberto) junto de `anchor`, a partir de
 * `getBoundingClientRect()`: lado preferido com flip para o oposto quando não cabe e o oposto tem mais espaço,
 * alinhamento ao longo do lado e deslizamento para caber na viewport, fora da área que o aparelho ocupa, quando o app a
 * informa em `--ark-safe-area-*`. Escreve left/top e transform-origin inline e `data-ark-side`/`data-ark-align` no
 * painel, e reposiciona até o dispose devolvido rodar: em scroll e resize, quando o tamanho do painel muda e enquanto
 * uma animação de quem contém a âncora a move. Mede o painel por offsetWidth/offsetHeight, então um transform de
 * entrada não entra na conta. No-op sem DOM.
 */
export function positionAnchored(
  panel: HTMLElement,
  anchor: Element | ArkAnchorRect,
  options: ArkPositionAnchoredOptions = {}
): () => void {
  if (typeof window === "undefined") return () => undefined;

  const offset = options.offset ?? 4;
  const padding = options.padding ?? 8;
  const align = options.align ?? "start";
  let width = 0;
  let height = 0;

  // O navegador dá `inset: 0` a um [popover]: com o right e o bottom dele, o painel iria para o meio do espaço que sobra
  // depois do left/top. O que o app escreveu no próprio elemento fica.
  if (!panel.style.right) panel.style.right = "auto";
  if (!panel.style.bottom) panel.style.bottom = "auto";

  const place = (): void => {
    // Um painel sem largura própria só ocupa do left até a borda da janela: medido no lugar da vez anterior, perto da
    // borda direita, sairia espremido. Com um right do app, essa largura é a que ele quer.
    if (panel.style.right === "auto") panel.style.left = "0px";
    const rect = toRect(anchor);
    width = panel.offsetWidth;
    height = panel.offsetHeight;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const area = safeArea(panel);
    const free = (on: ArkAnchorSide): number => spaceOn(on, rect, viewportWidth, viewportHeight) - area[on];

    let side = options.side ?? "bottom";
    const needed = (side === "top" || side === "bottom" ? height : width) + offset + padding;
    if (free(side) < needed && free(OPPOSITE[side]) > free(side)) side = OPPOSITE[side];

    let x: number;
    let y: number;
    if (side === "top" || side === "bottom") {
      y = side === "bottom" ? rect.y + rect.height + offset : rect.y - height - offset;
      x =
        align === "start" ? rect.x : align === "end" ? rect.x + rect.width - width : rect.x + (rect.width - width) / 2;
    } else {
      x = side === "right" ? rect.x + rect.width + offset : rect.x - width - offset;
      y =
        align === "start"
          ? rect.y
          : align === "end"
            ? rect.y + rect.height - height
            : rect.y + (rect.height - height) / 2;
    }
    x = clamp(x, padding + area.left, viewportWidth - width - padding - area.right);
    y = clamp(y, padding + area.top, viewportHeight - height - padding - area.bottom);

    panel.style.left = `${Math.round(x)}px`;
    panel.style.top = `${Math.round(y)}px`;
    panel.style.transformOrigin = transformOrigin(side, align);
    panel.setAttribute("data-ark-side", side);
    panel.setAttribute("data-ark-align", align);
    options.onPlace?.({ side, align });
  };

  // Com quem contém a âncora em movimento, o painel a segue a cada quadro, e mais uma vez no quadro depois do fim: com
  // a página ocupada, o WebKit às vezes dá a animação como terminada e ainda responde o lugar em que a âncora estava.
  const animations = anchor instanceof Element ? movingAnimations(anchor) : [];
  let settled = animations.length === 0;
  let frame = 0;
  const follow = (): void => {
    place();
    const moving = animations.some((animation) => animation.playState === "running");
    frame = moving || !settled ? requestAnimationFrame(follow) : 0;
    settled = !moving;
  };
  follow();
  window.addEventListener("scroll", place, { capture: true, passive: true });
  window.addEventListener("resize", place);

  // O conteúdo que chega com o painel aberto muda o tamanho dele. O observador também avisa ao começar, com o tamanho que
  // a conta já usou. Refaz no quadro seguinte: um painel sem largura própria muda de tamanho ao mudar de lugar, e fazê-lo
  // dentro do aviso seria um laço, que o navegador acusa como erro na página.
  const sizes =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          const resized = panel.offsetWidth !== width || panel.offsetHeight !== height;
          if (resized && !frame) frame = requestAnimationFrame(follow);
        })
      : null;
  sizes?.observe(panel, { box: "border-box" });

  const { onAnchorHidden } = options;
  let seen = false;
  const visibility =
    onAnchorHidden && anchor instanceof Element && typeof IntersectionObserver === "function"
      ? new IntersectionObserver((entries) => {
          const visible = entries[entries.length - 1].isIntersecting;
          if (seen && !visible) onAnchorHidden();
          seen = visible;
        })
      : null;
  if (anchor instanceof Element) visibility?.observe(anchor);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", place, true);
    window.removeEventListener("resize", place);
    sizes?.disconnect();
    visibility?.disconnect();
  };
}
