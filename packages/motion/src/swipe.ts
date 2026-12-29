import { prefersReducedMotion } from "@tooark/core";
import { animate } from "motion";
import type { ArkSwipeDirection, ArkSwipeOptions } from "./types";

/** Quanto o ponteiro anda, em px, para o aperto deixar de ser clique e virar gesto. */
const DRAG_THRESHOLD = 4;

/** Depois de tanto tempo parado, em ms, a velocidade do último movimento já não conta. */
const STILL_MS = 100;

/** Campos onde o mouse marca o texto ou move o valor: o gesto não começa neles. */
const FIELD_SELECTOR = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/**
 * Gesto de swipe com feedback visual e retorno com física de spring. Os botões e links de dentro do elemento
 * continuam respondendo: o aperto só vira gesto depois de alguns pixels. Retorna uma função de cleanup que remove os
 * listeners.
 */
export function arkSwipe(element: HTMLElement, options: ArkSwipeOptions): () => void {
  const axis = options.axis ?? "x";
  const threshold = options.threshold ?? 48;
  const velocityThreshold = options.velocityThreshold ?? 500;
  const feedback = options.feedback ?? true;
  const resistance = Math.min(1, Math.max(0, options.resistance ?? 0.4));

  let pointerId: number | null = null;
  let dragging = false;
  let swallowClick = false;
  let previousUserSelect = "";
  let startPos = 0;
  let delta = 0;
  let lastPos = 0;
  let lastTime = 0;
  let velocity = 0;

  // Lê a posição atual do ponteiro com base no eixo configurado.
  const readPos = (event: PointerEvent): number => (axis === "x" ? event.clientX : event.clientY);

  // Aplica o feedback visual de swipe enquanto o usuário arrasta o elemento.
  const applyFeedback = (value: number): void => {
    // Se o feedback visual estiver desativado, não aplica a transformação.
    if (!feedback) {
      return;
    }

    // Aplica a resistência ao valor do swipe.
    const damped = value * (1 - resistance);

    // Atualiza a transformação do elemento com base no valor amortecido.
    element.style.transform = axis === "x" ? `translateX(${damped}px)` : `translateY(${damped}px)`;
  };

  // Anima o elemento de volta à posição original com física de spring.
  const springBack = (): void => {
    // Se o feedback visual estiver desativado, não aplica a animação de retorno.
    if (!feedback) {
      return;
    }

    // Remove a transformação do elemento antes de aplicar a animação de retorno.
    element.style.transform = "";

    // Se o usuário preferir animações reduzidas, não aplica a animação de retorno.
    if (prefersReducedMotion()) {
      return;
    }

    // Calcula o valor amortecido com base na resistência configurada.
    const damped = delta * (1 - resistance);

    // Cria os keyframes para a animação de retorno com base no valor amortecido.
    const keyframes = axis === "x" ? { x: [damped, 0] } : { y: [damped, 0] };

    // Aplica a animação de retorno usando a biblioteca de animação.
    animate(element, keyframes as never, {
      type: "spring",
      stiffness: 420,
      damping: 34,
      velocity: -velocity * (1 - resistance)
    });
  };

  // Capturar já no aperto mandaria o click para o elemento, e nada dentro dele responderia ao mouse.
  const beginDrag = (event: PointerEvent): void => {
    dragging = true;
    swallowClick = true;

    // Com o mouse, arrastar marca texto. O Safari só conhece a forma com prefixo, que os outros também aceitam.
    previousUserSelect = element.style.webkitUserSelect;
    element.style.webkitUserSelect = "none";
    if (event.pointerType !== "touch") {
      window.getSelection()?.removeAllRanges();
    }

    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      // Ponteiro simulado (testes): sem captura, o gesto segue enquanto ele está sobre o elemento.
    }
  };

  // Encerra o acompanhamento do ponteiro e devolve ao elemento o que o gesto mudou nele.
  const release = (): void => {
    const captured = pointerId;
    pointerId = null;
    if (!dragging) {
      return;
    }

    dragging = false;
    element.style.webkitUserSelect = previousUserSelect;
    if (captured !== null && element.hasPointerCapture?.(captured)) {
      element.releasePointerCapture(captured);
    }
    // O click do arrasto vem na mesma leva de eventos. Quando não vem, a marca não pode engolir o clique seguinte.
    window.setTimeout(() => {
      swallowClick = false;
    }, 0);
  };

  // Encerra o gesto sem swipe: o elemento volta ao lugar.
  const cancel = (): void => {
    const dragged = dragging;
    release();
    if (dragged) {
      springBack();
      delta = 0;
    }
  };

  // Manipulador de evento para quando o ponteiro é pressionado.
  const onPointerDown = (event: PointerEvent): void => {
    // Ignora o evento se já houver um gesto em curso ou se o ponteiro não for primário.
    if (dragging || !event.isPrimary) {
      return;
    }
    if (event.pointerType === "mouse" && (event.target as Element).closest(FIELD_SELECTOR)) {
      return;
    }

    pointerId = event.pointerId;
    startPos = lastPos = readPos(event);
    lastTime = event.timeStamp;
    delta = 0;
    velocity = 0;
  };

  // Manipulador de evento para quando o ponteiro é movido.
  const onPointerMove = (event: PointerEvent): void => {
    // Ignora o evento se o ponteiro não for o ativo.
    if (event.pointerId !== pointerId) {
      return;
    }

    // Soltou o botão fora do elemento antes da captura: o pointerup não passou por aqui.
    if (event.pointerType === "mouse" && event.buttons === 0) {
      cancel();
      return;
    }

    // Calcula a posição atual do ponteiro e o tempo decorrido desde o último evento.
    const pos = readPos(event);
    const elapsed = event.timeStamp - lastTime;

    // Calcula a velocidade do ponteiro com base na mudança de posição e no tempo decorrido.
    if (elapsed > 0) {
      velocity = ((pos - lastPos) / elapsed) * 1000;
    }

    // Atualiza a posição e o tempo do último evento para o próximo cálculo de velocidade.
    lastPos = pos;
    lastTime = event.timeStamp;
    delta = pos - startPos;

    if (!dragging) {
      if (Math.abs(delta) <= DRAG_THRESHOLD) {
        return;
      }
      beginDrag(event);
    }

    // Aplica o feedback visual com base no deslocamento atual.
    applyFeedback(delta);
  };

  // Manipulador de evento para quando o ponteiro é liberado.
  const onPointerUp = (event: PointerEvent): void => {
    // Ignora o evento se o ponteiro não for o ativo.
    if (event.pointerId !== pointerId) {
      return;
    }

    // Libera o ponteiro e redefine o estado interno. Abaixo do limiar foi um clique, que segue o caminho dele.
    const dragged = dragging;
    release();
    if (!dragged) {
      return;
    }

    // Parado antes de soltar, a velocidade do último movimento não diz mais nada.
    if (event.timeStamp - lastTime > STILL_MS) {
      velocity = 0;
    }

    // Determina se o gesto de swipe foi acionado com base no deslocamento e na velocidade.
    const triggered = Math.abs(delta) >= threshold || Math.abs(velocity) >= velocityThreshold;

    // Aciona o callback de swipe se o gesto foi detectado e o deslocamento não for zero.
    if (triggered && delta !== 0) {
      const direction: ArkSwipeDirection = axis === "x" ? (delta < 0 ? "left" : "right") : delta < 0 ? "up" : "down";
      options.onSwipe(direction, { delta, velocity });
    }

    // Restaura o elemento à sua posição original usando a animação de spring back.
    springBack();
    delta = 0;
  };

  // No pointercancel ninguém soltou nada: o navegador assumiu o ponteiro para rolar a página.
  const onPointerCancel = (event: PointerEvent): void => {
    if (event.pointerId === pointerId) {
      cancel();
    }
  };

  // Um slider ou uma alça dentro do elemento capturou o ponteiro: o gesto é dele. No toque o navegador captura sozinho
  // para o alvo de cada aperto, e o evento não diz nada.
  const onChildCapture = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && event.target !== element && event.pointerId === pointerId) {
      cancel();
    }
  };

  // O arrastar e soltar do navegador (imagem, link) tomaria o ponteiro no meio do gesto; só segue o que o app pediu.
  const onDragStart = (event: DragEvent): void => {
    const source = event.target instanceof Element ? event.target.closest('[draggable="true"]') : null;
    if (pointerId !== null && !(source && element.contains(source))) {
      event.preventDefault();
    }
  };

  // Um arrasto não é clique no elemento nem no que está dentro dele.
  const onClick = (event: MouseEvent): void => {
    if (swallowClick) {
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };

  // Armazena a ação de toque anterior e define a ação de toque apropriada para o eixo do swipe.
  const previousTouchAction = element.style.touchAction;
  element.style.touchAction = axis === "x" ? "pan-y" : "pan-x";

  // Adiciona os manipuladores de eventos para o ponteiro.
  element.addEventListener("pointerdown", onPointerDown);
  element.addEventListener("pointermove", onPointerMove);
  element.addEventListener("pointerup", onPointerUp);
  element.addEventListener("pointercancel", onPointerCancel);
  element.addEventListener("gotpointercapture", onChildCapture);
  element.addEventListener("dragstart", onDragStart);
  element.addEventListener("click", onClick, { capture: true });

  // Retorna uma função de limpeza que remove os manipuladores de eventos e restaura a ação de toque original.
  return () => {
    // Desligado no meio de um gesto, o elemento não pode ficar fora do lugar.
    if (dragging && feedback) {
      element.style.transform = "";
    }
    release();
    element.style.touchAction = previousTouchAction;
    element.removeEventListener("pointerdown", onPointerDown);
    element.removeEventListener("pointermove", onPointerMove);
    element.removeEventListener("pointerup", onPointerUp);
    element.removeEventListener("pointercancel", onPointerCancel);
    element.removeEventListener("gotpointercapture", onChildCapture);
    element.removeEventListener("dragstart", onDragStart);
    element.removeEventListener("click", onClick, { capture: true });
  };
}
