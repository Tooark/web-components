import { arkEnter } from "@tooark/core";
import type { ArkSwipeDirection, ArkSwipeInfo } from "@tooark/motion";
import { arkFlip, arkReveal, arkStaggerEnter, arkSwipe } from "@tooark/motion";
import { expect, userEvent, waitFor, within } from "storybook/test";

const meta = {
  title: "Motion/ArkMotion",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Camada 3 do motion Tooark (@tooark/motion): helpers de alto nível sobre a lib Motion (motion.dev) — stagger, scroll reveal, FLIP e swipe com física de spring. Pacote opt-in, integrado aos tokens --ark-*."
      }
    }
  }
};

export default meta;

function createCard(label: string, hue: number): HTMLElement {
  const card = document.createElement("div");
  card.className =
    "flex h-20 select-none items-center justify-center rounded-xl border text-sm font-semibold shadow-sm";
  card.style.background = `oklch(0.96 0.03 ${hue})`;
  card.style.borderColor = `oklch(0.85 0.06 ${hue})`;
  card.style.color = `oklch(0.35 0.08 ${hue})`;
  card.textContent = label;
  return card;
}

function createActionButton(label: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-100";
  button.textContent = label;
  return button;
}

// Cleanup do reveal de cada página, para o play parar a observação no fim.
const revealStops = new WeakMap<HTMLElement, () => void>();

const tick = (ms: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, ms));
const nextFrame = (): Promise<number> => new Promise((resolve) => requestAnimationFrame(resolve));

// Estado que só existe durante uma animação curta. O waitFor olha a cada 50 ms e, com a máquina ocupada, chega depois
// do fim. Aqui a leitura é quadro a quadro, e a primeira não espera o quadro, que também pode chegar depois do fim.
const seenInMotion = async (check: () => boolean): Promise<boolean> => {
  const limit = performance.now() + 10_000;
  await tick(0);
  while (performance.now() < limit) {
    if (check()) return true;
    await nextFrame();
  }
  return false;
};

// Deslocamento em curso de um elemento. A lib Motion anima x/y/scale pela WAAPI, no compositor: o `style.transform`
// inline não muda do primeiro ao último quadro, e o que se move é o transform computado.
const offset = (el: HTMLElement): { x: number; y: number } => {
  const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
  return { x: matrix.m41, y: matrix.m42 };
};

// Fim de uma entrada: sem animação, no lugar e opaco. A lib Motion só cria a animação depois que a chamada volta, antes
// do quadro seguinte, e o waitFor relê a cada atributo que muda: no instante em que o arkReveal mostra o alvo, as três
// coisas já valem. Conta a leitura que se repete no quadro seguinte.
const settled = async (...elements: HTMLElement[]): Promise<void> => {
  const inPlace = (): void => {
    for (const el of elements) {
      const style = getComputedStyle(el);
      expect(el.getAnimations()).toHaveLength(0);
      expect(style.transform).toBe("none");
      expect(style.opacity).toBe("1");
    }
  };
  await waitFor(inPlace);
  await nextFrame();
  await waitFor(inPlace);
};

// O Chromium dos testes roda sem movimento reduzido: troca o matchMedia enquanto `run` executa, como as stories
// de ark-motion fazem com as media queries do CSS.
async function withReducedMotion(run: () => Promise<void> | void): Promise<void> {
  const original = window.matchMedia;
  window.matchMedia = (query: string): MediaQueryList => {
    const list = original.call(window, query);
    if (!query.includes("prefers-reduced-motion")) return list;
    // `matches` é um getter do protótipo sem setter: a propriedade própria sombreia sem atribuir.
    return Object.defineProperty(Object.create(list) as MediaQueryList, "matches", { value: true });
  };
  try {
    await run();
  } finally {
    window.matchMedia = original;
  }
}

// Relógio dos gestos. O swipe tira a velocidade do `timeStamp` dos eventos, e uma espera de verdade entre eles dura mais
// numa máquina ocupada. O construtor do evento não aceita o valor; a propriedade própria, sim.
let gestureTime = 0;
const pass = (ms: number): void => {
  gestureTime += ms;
};

// Evento de ponteiro sintético: o swipe exige `isPrimary`. No Firefox nenhum id vale antes do primeiro evento real do
// mouse, e o setPointerCapture lança; o helper segue sem a captura.
function pointer(target: HTMLElement, type: string, x: number, y: number, init: PointerEventInit = {}): void {
  const event = new PointerEvent(type, {
    pointerId: 1,
    isPrimary: true,
    clientX: x,
    clientY: y,
    bubbles: true,
    ...init
  });
  target.dispatchEvent(Object.defineProperty(event, "timeStamp", { value: gestureTime }));
}

export const Stagger = {
  parameters: {
    docs: { description: { story: "arkStaggerEnter: entrada escalonada de listas com presets e tokens --ark-*." } }
  },
  render: (): HTMLElement => {
    const container = document.createElement("div");
    container.className = "mx-auto flex max-w-2xl flex-col gap-4";

    const grid = document.createElement("div");
    grid.className = "grid grid-cols-3 gap-3";
    const cards = Array.from({ length: 9 }, (_, i) => createCard(`Item ${i + 1}`, 200 + i * 18));
    for (const card of cards) grid.appendChild(card);

    const replay = createActionButton("Reexecutar stagger");
    replay.addEventListener("click", () => {
      void arkStaggerEnter(cards, { preset: "slide-up", interval: 55 });
    });

    container.appendChild(replay);
    container.appendChild(grid);

    queueMicrotask(() => {
      void arkStaggerEnter(cards, { preset: "slide-up", interval: 55 });
    });

    return container;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const cards = Array.from(canvasElement.querySelectorAll<HTMLElement>(".grid > div"));
    expect(cards).toHaveLength(9);

    // A entrada inicial roda num microtask e termina com todos visíveis e sem transform residual.
    await settled(...cards);

    // Os itens ainda no intervalo ficam invisíveis (fill both). A janela do botão da demo (9 x 55 ms) é curta para
    // um waitFor sob carga, então o teste roda o mesmo stagger com um intervalo longo; depois, o botão, até o fim.
    void arkStaggerEnter(cards, { preset: "slide-up", interval: 250 });
    await waitFor(() => expect(cards.map((card) => getComputedStyle(card).opacity)).toContain("0"));
    await waitFor(() => expect(cards.every((card) => getComputedStyle(card).opacity === "1")).toBe(true));
    await userEvent.click(canvas.getByRole("button", { name: "Reexecutar stagger" }));
    await settled(...cards);
  }
};

// Os helpers leem os tokens da página (aqui sobrescritos no contêiner) antes dos espelhos JS.
export const UsesPageTokens = {
  render: (): HTMLElement => {
    const container = document.createElement("div");
    container.className = "mx-auto grid max-w-md grid-cols-2 gap-3";
    container.style.setProperty("--ark-duration-default", "1500ms");
    container.style.setProperty("--ark-ease-out", "linear");
    for (let i = 0; i < 2; i++) container.appendChild(createCard(`Lento ${i + 1}`, 140 + i * 30));
    return container;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const cards = Array.from(canvasElement.querySelectorAll<HTMLElement>(".grid > div"));
    const done = arkStaggerEnter(cards, { interval: 0 });
    // Com o espelho JS (250 ms) a entrada já teria acabado; com o token da página (1500 ms, linear) está no meio.
    await tick(400);
    const opacity = Number(getComputedStyle(cards[0]).opacity);
    await expect(opacity).toBeGreaterThan(0);
    await expect(opacity).toBeLessThan(0.9);
    await done;
    await settled(...cards);
  }
};

export const ScrollReveal = {
  parameters: {
    layout: "fullscreen",
    docs: {
      description: { story: "arkReveal: anima a entrada de cada bloco quando ele aparece na viewport (role a página)." }
    }
  },
  render: (): HTMLElement => {
    const page = document.createElement("div");
    page.className = "mx-auto flex max-w-xl flex-col gap-10 p-8";

    const hint = document.createElement("p");
    hint.className = "text-sm text-slate-500";
    hint.textContent = "Role para baixo — cada bloco revela ao entrar na viewport.";
    page.appendChild(hint);

    const blocks: HTMLElement[] = [];
    for (let i = 1; i <= 10; i++) {
      const block = createCard(`Bloco ${i}`, 140 + i * 20);
      block.style.height = "8rem";
      page.appendChild(block);
      blocks.push(block);
    }

    queueMicrotask(() => {
      revealStops.set(page, arkReveal(blocks, { preset: "slide-up", once: false, amount: 0.35 }));
    });

    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = canvasElement.querySelector<HTMLElement>(".flex")!;
    const blocks = Array.from(page.querySelectorAll<HTMLElement>("div"));
    const first = blocks[0];
    const last = blocks[blocks.length - 1];

    // O primeiro bloco já está na viewport: revela e anima até ficar visível; o último espera escondido.
    await settled(first);
    expect(last.style.opacity).toBe("0");
    expect(last.style.willChange).toBe("opacity, transform");

    last.scrollIntoView({ block: "center" });
    await settled(last);

    // once: false — sair da viewport esconde de novo e a próxima entrada revela outra vez.
    window.scrollTo(0, 0);
    await waitFor(() => expect(last.style.opacity).toBe("0"));
    last.scrollIntoView({ block: "center" });
    await waitFor(() => expect(last.style.opacity).not.toBe("0"));
    await settled(last);

    // Cleanup: para de observar; voltar à viewport não revela mais.
    window.scrollTo(0, 0);
    await waitFor(() => expect(last.style.opacity).toBe("0"));
    revealStops.get(page)!();
    last.scrollIntoView({ block: "center" });
    await tick(150);
    expect(last.style.opacity).toBe("0");
    window.scrollTo(0, 0);
  }
};

export const RevealOnce = {
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story: "arkReveal com `once` (padrão): cada bloco anima na primeira entrada e fica visível ao sair da viewport."
      }
    }
  },
  render: (): HTMLElement => {
    const page = document.createElement("div");
    page.className = "mx-auto flex max-w-xl flex-col gap-10 p-8";

    const blocks: HTMLElement[] = [];
    for (let i = 1; i <= 8; i++) {
      const block = createCard(`Bloco ${i}`, 20 + i * 30);
      block.style.height = "8rem";
      page.appendChild(block);
      blocks.push(block);
    }

    queueMicrotask(() => {
      revealStops.set(page, arkReveal(blocks, { preset: "scale", duration: "quick" }));
    });

    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = canvasElement.querySelector<HTMLElement>(".flex")!;
    const blocks = Array.from(page.querySelectorAll<HTMLElement>("div"));
    const last = blocks[blocks.length - 1];

    await settled(blocks[0]);
    expect(last.style.opacity).toBe("0");

    last.scrollIntoView({ block: "center" });
    await settled(last);

    // Sair da viewport não esconde: a observação do bloco termina na primeira entrada.
    window.scrollTo(0, 0);
    await tick(150);
    expect(last.style.opacity).not.toBe("0");
    expect(getComputedStyle(last).opacity).toBe("1");
    revealStops.get(page)!();
  }
};

export const FlipReorder = {
  parameters: {
    docs: {
      description: {
        story: "arkFlip: embaralha a lista mudando o DOM e anima cada item da posição antiga para a nova com spring."
      }
    }
  },
  render: (): HTMLElement => {
    const container = document.createElement("div");
    container.className = "mx-auto flex max-w-2xl flex-col gap-4";

    const grid = document.createElement("div");
    grid.className = "grid grid-cols-3 gap-3";
    const cards = Array.from({ length: 9 }, (_, i) => createCard(`Item ${i + 1}`, 20 + i * 30));
    for (const card of cards) grid.appendChild(card);

    const shuffle = createActionButton("Embaralhar (FLIP)");
    shuffle.addEventListener("click", () => {
      void arkFlip(cards, () => {
        const shuffled = [...grid.children].sort(() => Math.random() - 0.5);
        for (const child of shuffled) grid.appendChild(child);
      });
    });

    container.appendChild(shuffle);
    container.appendChild(grid);
    return container;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const grid = canvasElement.querySelector<HTMLElement>(".grid")!;
    const shuffle = canvas.getByRole("button", { name: "Embaralhar (FLIP)" });
    const cards = Array.from(grid.children) as HTMLElement[];
    const [first, second] = cards;
    const last = cards[cards.length - 1];
    const slotOfEighth = cards[7].getBoundingClientRect();

    // Primeiro vai para o fim e o último sai do DOM: o primeiro cruza a grade (x e y), o segundo só anda em x e
    // o removido, desconectado, é pulado. Alvos por seletor.
    const run = arkFlip(".grid > div", () => {
      last.remove();
      grid.appendChild(first);
    });
    expect(grid.children).toHaveLength(8);
    expect(grid.lastElementChild).toBe(first);
    // Cada um parte da posição antiga: o primeiro vem de cima e da esquerda, o segundo da direita.
    const crossing = await seenInMotion(() => {
      const [a, b] = [offset(first), offset(second)];
      return a.x < 0 && a.y < 0 && b.x > 0 && Math.abs(b.y) < 0.01;
    });
    expect(crossing).toBe(true);
    expect(last.style.transform).toBe("");
    await run;
    expect(first.style.transform).toBe("none");
    expect(second.style.transform).toBe("none");
    const rect = first.getBoundingClientRect();
    expect(rect.left).toBeCloseTo(slotOfEighth.left, 0);
    expect(rect.top).toBeCloseTo(slotOfEighth.top, 0);

    // Um espaçador no topo empurra todos só em y; o botão, fora da grade, não se move e não recebe animação.
    const spacer = document.createElement("div");
    spacer.className = "col-span-3 h-8";
    const push = arkFlip([shuffle, ...cards], () => grid.prepend(spacer), { stiffness: 600, damping: 40 });
    expect(await seenInMotion(() => offset(first).y < 0 && Math.abs(offset(first).x) < 0.01)).toBe(true);
    expect(shuffle.style.transform).toBe("");
    await push;
    expect(first.style.transform).toBe("none");

    // Sem alvos ou com movimento reduzido a mutação é aplicada e nada anima.
    let mutated = 0;
    await arkFlip([], () => {
      mutated += 1;
    });
    expect(mutated).toBe(1);
    await withReducedMotion(async () => {
      const reduced = arkFlip(cards, () => {
        mutated += 1;
        spacer.remove();
      });
      await nextFrame();
      expect(getComputedStyle(first).transform).toBe("none");
      await reduced;
    });
    expect(mutated).toBe(2);
    expect(grid.contains(spacer)).toBe(false);

    // O botão da demo embaralha de verdade.
    await userEvent.click(shuffle);
    expect(grid.children).toHaveLength(8);
  }
};

export const Swipe = {
  parameters: {
    docs: {
      description: {
        story:
          "arkSwipe: gesto de arrastar com feedback visual, detecção por distância/velocidade e retorno com spring."
      }
    }
  },
  render: (): HTMLElement => {
    const container = document.createElement("div");
    container.className = "mx-auto flex max-w-md flex-col items-center gap-4";

    const status = document.createElement("p");
    status.className = "text-sm text-slate-500";
    status.textContent = "Arraste o cartão para os lados";

    const card = createCard("Arraste-me", 260);
    card.style.height = "8rem";
    card.style.width = "100%";
    card.style.cursor = "grab";

    let count = 0;
    arkSwipe(card, {
      onSwipe: (direction: ArkSwipeDirection, info) => {
        count += 1;
        const arrow = direction === "left" ? "←" : direction === "right" ? "→" : direction === "up" ? "↑" : "↓";
        status.textContent = `Swipe ${arrow} #${count} (delta ${Math.round(info.delta)}px, ${Math.round(info.velocity)}px/s)`;
      }
    });

    container.appendChild(status);
    container.appendChild(card);
    return container;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByText("Arraste-me");
    const status = canvas.getByText("Arraste o cartão para os lados");
    const box = card.getBoundingClientRect();
    const x0 = box.left + box.width / 2;
    const y0 = box.top + box.height / 2;
    // Cartão parado, para o gesto seguinte não começar no meio do retorno: a lib grava `transform: none` inline já no
    // começo dele, então o fim é não haver mais animação.
    const atRest = (): Promise<void> =>
      waitFor(
        () => {
          expect(card.getAnimations()).toHaveLength(0);
          expect(card.style.transform).toBe("none");
        },
        { timeout: 10_000 }
      );

    expect(card.style.touchAction).toBe("pan-y");

    // Arrasto curto e lento: o cartão acompanha com resistência (0.4 -> 60% do delta), não é swipe e volta com
    // spring até a posição original.
    pointer(card, "pointerdown", x0, y0);
    pass(20);
    pointer(card, "pointermove", x0 + 20, y0);
    expect(card.style.transform).toBe("translateX(12px)");
    // Outro ponteiro e um evento com id diferente são ignorados enquanto o gesto está ativo.
    pointer(card, "pointerdown", x0, y0, { pointerId: 2 });
    pointer(card, "pointermove", x0 + 200, y0, { pointerId: 2 });
    pointer(card, "pointerup", x0 + 200, y0, { pointerId: 2 });
    expect(card.style.transform).toBe("translateX(12px)");
    pass(300);
    pointer(card, "pointermove", x0 + 21, y0);
    pointer(card, "pointerup", x0 + 21, y0);
    expect(status.textContent).toBe("Arraste o cartão para os lados");
    // O retorno parte de onde o cartão foi solto.
    expect(await seenInMotion(() => offset(card).x > 0)).toBe(true);
    await atRest();

    // Distância acima do threshold (48px) com velocidade baixa: swipe para a direita.
    pointer(card, "pointerdown", x0, y0);
    pass(20);
    pointer(card, "pointermove", x0 + 80, y0);
    pass(300);
    pointer(card, "pointermove", x0 + 81, y0);
    pointer(card, "pointerup", x0 + 81, y0);
    expect(status.textContent).toMatch(/^Swipe → #1 \(delta 81px, \d+px\/s\)$/);
    await atRest();

    // Abaixo do threshold mas rápido (>= 500px/s): swipe para a esquerda pela velocidade.
    pointer(card, "pointerdown", x0, y0);
    pass(5);
    pointer(card, "pointermove", x0 - 40, y0);
    pointer(card, "pointerup", x0 - 40, y0);
    expect(status.textContent).toMatch(/^Swipe ← #2 \(delta -40px, -\d+px\/s\)$/);
    await atRest();

    // O mesmo gesto num pointercancel: o navegador assumiu o ponteiro para rolar a página e ninguém soltou nada. O
    // cartão volta ao lugar sem swipe.
    pointer(card, "pointerdown", x0, y0);
    pass(5);
    pointer(card, "pointermove", x0 - 40, y0);
    expect(card.style.transform).toBe("translateX(-24px)");
    pointer(card, "pointercancel", x0 - 40, y0);
    expect(status.textContent).toMatch(/#2 /);
    await atRest();

    // Rápido, mas parado antes de soltar: a velocidade do último movimento já não vale.
    pointer(card, "pointerdown", x0, y0);
    pass(5);
    pointer(card, "pointermove", x0 - 40, y0);
    pass(160);
    pointer(card, "pointerup", x0 - 40, y0);
    expect(status.textContent).toMatch(/#2 /);
    await atRest();

    // Ponteiro não primário não inicia gesto.
    pointer(card, "pointerdown", x0, y0, { isPrimary: false });
    pointer(card, "pointermove", x0 + 100, y0, { isPrimary: false });
    pointer(card, "pointerup", x0 + 100, y0, { isPrimary: false });
    expect(card.style.transform).toBe("none");
    expect(status.textContent).toMatch(/#2 /);

    // Com movimento reduzido o retorno é imediato, sem spring.
    await withReducedMotion(async () => {
      pointer(card, "pointerdown", x0, y0);
      pass(20);
      pointer(card, "pointermove", x0 + 10, y0);
      pointer(card, "pointerup", x0 + 10, y0);
      expect(card.style.transform).toBe("");
      await nextFrame();
      await nextFrame();
      expect(card.style.transform).toBe("");
    });

    // Eixo y sem feedback: nada de transform; resistência fora de 0-1 é limitada; cleanup restaura touch-action e
    // remove os listeners.
    const column = createCard("Vertical", 120);
    column.style.height = "6rem";
    column.style.width = "100%";
    column.style.touchAction = "manipulation";
    canvasElement.appendChild(column);
    const swipes: Array<[ArkSwipeDirection, ArkSwipeInfo]> = [];
    const stop = arkSwipe(column, {
      axis: "y",
      feedback: false,
      resistance: 2,
      threshold: 30,
      onSwipe: (direction, info) => swipes.push([direction, info])
    });
    expect(column.style.touchAction).toBe("pan-x");
    const cy = column.getBoundingClientRect();
    const cx0 = cy.left + cy.width / 2;
    const cy0 = cy.top + cy.height / 2;
    pointer(column, "pointerdown", cx0, cy0);
    pass(20);
    pointer(column, "pointermove", cx0, cy0 - 50);
    expect(column.style.transform).toBe("");
    pointer(column, "pointerup", cx0, cy0 - 50);
    expect(swipes).toHaveLength(1);
    expect(swipes[0][0]).toBe("up");
    expect(swipes[0][1].delta).toBe(-50);
    pointer(column, "pointerdown", cx0, cy0);
    pass(20);
    pointer(column, "pointermove", cx0, cy0 + 40);
    pointer(column, "pointerup", cx0, cy0 + 40);
    expect(swipes[1][0]).toBe("down");

    stop();
    expect(column.style.touchAction).toBe("manipulation");
    pointer(column, "pointerdown", cx0, cy0);
    pass(20);
    pointer(column, "pointermove", cx0, cy0 + 80);
    pointer(column, "pointerup", cx0, cy0 + 80);
    expect(swipes).toHaveLength(2);
    column.remove();
  }
};

export const SwipeKeepsTheControlsInside = {
  parameters: {
    docs: {
      description: {
        story:
          "Uma linha com arkSwipe e um botão, um link e um campo dentro: o clique e a seleção de texto continuam valendo, porque o aperto só vira gesto depois de 4 px."
      }
    }
  },
  render: (): HTMLElement => {
    const row = createCard("", 200);
    row.classList.add("mx-auto", "max-w-md", "gap-3", "px-4");
    row.innerHTML = `<span>Relatório mensal</span><button type="button">Abrir</button><a href="#relatorio">Link</a>
      <input aria-label="Nota" value="texto" class="w-24"><img alt="" width="24" height="24">`;
    return row;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const row = canvasElement.firstElementChild as HTMLElement;
    const button = row.querySelector("button")!;
    const swipes: ArkSwipeDirection[] = [];
    const captures: number[] = [];
    const clicks: string[] = [];
    row.setPointerCapture = (id) => captures.push(id);
    button.addEventListener("click", () => clicks.push("botão"));
    row.addEventListener("click", () => clicks.push("linha"));
    const stop = arkSwipe(row, { onSwipe: (direction) => swipes.push(direction) });
    const mouse = (target: HTMLElement, type: string, x: number): void =>
      pointer(target, type, x, 20, { pointerType: "mouse", buttons: type === "pointerup" ? 0 : 1 });

    // Até 4 px é um clique: capturar já no aperto levava o click para a linha, e o botão não respondia.
    mouse(button, "pointerdown", 200);
    mouse(button, "pointermove", 197);
    mouse(button, "pointerup", 197);
    button.click();
    expect(captures).toEqual([]);
    expect(row.style.transform).toBe("");
    expect(clicks).toEqual(["botão", "linha"]);

    // Dali em diante é gesto: captura uma vez, não marca texto e não vira clique ao soltar.
    mouse(button, "pointerdown", 200);
    mouse(button, "pointermove", 190);
    mouse(button, "pointermove", 130);
    expect(captures).toEqual([1]);
    expect(row.style.webkitUserSelect).toBe("none");
    mouse(button, "pointerup", 130);
    button.click();
    expect(swipes).toEqual(["left"]);
    expect(clicks).toEqual(["botão", "linha"]);
    expect(row.style.webkitUserSelect).toBe("");
    await tick(20);
    button.click();
    expect(clicks).toEqual(["botão", "linha", "botão", "linha"]);

    // Num campo o mouse marca o texto, e um filho que captura o ponteiro (um slider) fica com o gesto.
    mouse(row.querySelector("input")!, "pointerdown", 200);
    mouse(row.querySelector("input")!, "pointermove", 100);
    expect(captures).toEqual([1]);
    mouse(button, "pointerdown", 200);
    pointer(button, "gotpointercapture", 200, 20, { pointerType: "mouse" });
    mouse(button, "pointermove", 100);
    mouse(button, "pointerup", 100);
    expect(captures).toEqual([1]);

    // O arrastar e soltar do navegador numa imagem tomaria o ponteiro no meio do gesto. Fora dele, é da página.
    const image = row.querySelector("img")!;
    const nativeDrag = (): boolean =>
      image.dispatchEvent(new DragEvent("dragstart", { bubbles: true, cancelable: true }));
    mouse(image, "pointerdown", 200);
    expect(nativeDrag()).toBe(false);
    // Soltou fora antes de virar gesto: o ponteiro volta sem botão apertado, e a linha não o segue.
    pointer(image, "pointermove", 100, 20, { pointerType: "mouse", buttons: 0 });
    mouse(image, "pointermove", 60);
    expect(captures).toEqual([1]);
    expect(nativeDrag()).toBe(true);

    // Desligado no meio do gesto, a linha não fica fora do lugar.
    mouse(button, "pointerdown", 200);
    mouse(button, "pointermove", 150);
    expect(row.style.transform).toBe("translateX(-30px)");
    stop();
    expect(row.style.transform).toBe("");
    expect(row.style.webkitUserSelect).toBe("");
    expect(swipes).toEqual(["left"]);
  }
};

// Com mais de quatro telas de altura, 25% do alvo nunca cabe na tela: ele ficava invisível para sempre, sem erro.
export const RevealTallBlock = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  render: (): HTMLElement => {
    const page = document.createElement("div");
    for (const name of ["alto", "que cresce", "inteiro"]) {
      const spacer = document.createElement("div");
      spacer.style.height = "150vh";
      const block = createCard(name, 200);
      block.style.height = name === "alto" ? "500vh" : "60vh";
      page.append(spacer, block);
    }
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [tall, growing, whole] = Array.from(canvasElement.querySelectorAll<HTMLElement>(".rounded-xl"));
    const stops = [arkReveal(tall), arkReveal(growing), arkReveal(whole, { amount: "all" })];
    // Quanto do alvo já entrou na tela, em alturas dela.
    const enter = (el: HTMLElement, screens: number): void => {
      window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - window.innerHeight * (1 - screens));
    };

    enter(tall, 0.4);
    await tick(150);
    expect(tall.style.opacity).toBe("0");
    enter(tall, 0.6);
    await settled(tall);

    // O bloco que cresce depois da chamada (uma lista que chega da rede) também passa dos quatro.
    growing.style.height = "500vh";
    enter(growing, 0.6);
    await settled(growing);

    // O que cabe na tela segue o `amount` pedido: inteiro é inteiro.
    enter(whole, 0.55);
    await tick(150);
    expect(whole.style.opacity).toBe("0");
    enter(whole, 0.65);
    await settled(whole);

    for (const stop of stops) stop();
    window.scrollTo(0, 0);
  }
};

// Numa área rolável mais baixa que a tela, e com um `margin` que encolhe a conta, cabe ainda menos do alvo: um bloco de
// duas telas e meia ficava invisível para sempre.
export const RevealTallBlockInScrollArea = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  render: (): HTMLElement => {
    const spacer = (): HTMLElement => {
      const el = document.createElement("div");
      el.style.height = "70vh";
      return el;
    };
    const area = document.createElement("div");
    area.className = "relative h-[50vh] overflow-y-auto";
    area.tabIndex = 0;
    area.setAttribute("role", "region");
    area.setAttribute("aria-label", "Lista");
    const [tall, growing, shrunk] = ["alto", "que cresce", "com margem"].map((name) => createCard(name, 200));
    tall.style.height = "250vh";
    shrunk.style.height = "250vh";
    area.append(spacer(), tall, spacer(), growing, spacer());
    const page = document.createElement("div");
    page.append(area, spacer(), shrunk);
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const area = canvasElement.querySelector("[role='region']") as HTMLElement;
    const [tall, growing, shrunk] = Array.from(canvasElement.querySelectorAll<HTMLElement>(".rounded-xl"));
    const stops = [arkReveal(tall, { once: false }), arkReveal(growing), arkReveal(shrunk, { margin: "-30% 0px" })];
    // Quanto do alvo já entrou na área, em alturas dela.
    const enter = (el: HTMLElement, areas: number): void => {
      area.scrollTop = el.offsetTop - area.clientHeight * (1 - areas);
    };

    enter(tall, 0.4);
    await tick(150);
    expect(tall.style.opacity).toBe("0");
    enter(tall, 0.6);
    await settled(tall);
    // Com `once: false`, o fim do bloco continua à mostra enquanto sai, e só fora de vista ele volta a se esconder.
    area.scrollTop = tall.offsetTop + tall.offsetHeight - area.clientHeight * 0.2;
    await tick(150);
    expect(tall.style.opacity).not.toBe("0");
    area.scrollTop = tall.offsetTop + tall.offsetHeight + 10;
    await waitFor(() => expect(tall.style.opacity).toBe("0"));

    // A lista que chega da rede cresce antes de aparecer.
    growing.style.height = "250vh";
    enter(growing, 0.6);
    await settled(growing);

    // A margem tira 30% de cada lado da tela: sobram 40%, e o bloco entra com metade disso.
    const line = (screens: number): void => {
      window.scrollTo(0, window.scrollY + shrunk.getBoundingClientRect().top - window.innerHeight * screens);
    };
    line(0.6);
    await tick(150);
    expect(shrunk.style.opacity).toBe("0");
    line(0.45);
    await settled(shrunk);

    for (const stop of stops) stop();
    window.scrollTo(0, 0);
  }
};

// A entrada desloca o bloco, e com `once: false` o observador via nisso uma saída: perto do ponto de entrada o bloco
// piscava sem parar. E o que saía de vista no meio da entrada terminava à mostra, e não entrava de novo na volta.
export const RevealLeavesMidEntrance = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  render: (): HTMLElement => {
    const page = document.createElement("div");
    for (const name of ["que sai", "na borda", "por um fio"]) {
      const spacer = document.createElement("div");
      spacer.style.height = "150vh";
      page.append(spacer, createCard(name, 200));
    }
    const rest = document.createElement("div");
    rest.style.height = "150vh";
    page.append(rest);
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [leaving, edge, sliver] = Array.from(canvasElement.querySelectorAll<HTMLElement>(".rounded-xl"));
    const opacity = (el: HTMLElement): number => Number(getComputedStyle(el).opacity);
    // Quantos pixels do alvo ficam à vista, no pé da tela.
    const show = (el: HTMLElement, pixels: number): void => {
      window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - window.innerHeight + pixels);
    };
    const stops = [arkReveal(leaving, { once: false, duration: 600 })];

    for (const round of ["primeira", "segunda"]) {
      show(leaving, 300);
      expect(await seenInMotion(() => opacity(leaving) > 0 && opacity(leaving) < 1), `${round} entrada`).toBe(true);
      window.scrollTo(0, 0);
      expect(leaving.getAnimations(), `${round} entrada: saiu antes do fim dela`).not.toHaveLength(0);
      await waitFor(() => expect(leaving.getAnimations()).toHaveLength(0));
      await waitFor(() => expect(leaving.style.opacity).toBe("0"));
      await tick(100);
      expect(opacity(leaving)).toBe(0);
      expect(getComputedStyle(leaving).transform).toBe("none");
    }
    // Quem sai e volta durante a mesma entrada fica à mostra.
    show(leaving, 300);
    await seenInMotion(() => opacity(leaving) > 0 && opacity(leaving) < 1);
    window.scrollTo(0, 0);
    await nextFrame();
    show(leaving, 300);
    await settled(leaving);

    // Parado com 24 dos 80 pixels à vista, 25% dele mais um pouco; e com 6, para quem pede qualquer pedaço.
    stops.push(arkReveal(edge, { once: false }), arkReveal(sliver, { once: false, amount: "some" }));
    for (const [el, pixels] of [
      [edge, 24],
      [sliver, 6]
    ] as const) {
      show(el, pixels);
      await settled(el);
      let changes = 0;
      const watcher = new MutationObserver((records) => {
        changes += records.length;
      });
      watcher.observe(el, { attributes: true, attributeFilter: ["style"] });
      await tick(500);
      watcher.disconnect();
      expect(changes, `${el.textContent}: parado`).toBe(0);
      expect(opacity(el)).toBe(1);
    }

    for (const stop of stops) stop();
    window.scrollTo(0, 0);
  }
};

// Com uma curva ou uma duração que a lib Motion não conhece a lista aparecia, mas a promessa não terminava, e o código
// depois do `await` nunca rodava.
export const UnknownOptionsStillFinish = {
  render: (): HTMLElement => {
    const container = document.createElement("div");
    container.className = "mx-auto grid max-w-md grid-cols-2 gap-3";
    for (let i = 0; i < 2; i++) container.appendChild(createCard(`Item ${i + 1}`, 60 + i * 30));
    return container;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const cards = Array.from(canvasElement.querySelectorAll<HTMLElement>(".grid > div"));
    const finishes = async (options: object): Promise<boolean> => {
      const run = arkStaggerEnter(cards, { interval: 0, duration: 60, ...options }).then(() => true);
      // Prazo folgado: o WebKit sem placa de vídeo leva segundos para desenhar o quadro que encerra uma animação.
      return Promise.race([run, tick(10_000).then(() => false)]);
    };
    // As curvas do CSS, que o arkEnter do core aceita, os nomes da lib e os que não existem.
    for (const ease of ["ease-in-out", "cubic-bezier(0.2, 0, 0, 1)", "backOut", "foo", "constructor", [0, 1]]) {
      expect(await finishes({ ease }), `curva ${ease}`).toBe(true);
    }
    for (const duration of ["fast", "300", "constructor", Number.NaN]) {
      expect(await finishes({ duration }), `duração ${duration}`).toBe(true);
    }
    await settled(...cards);

    // No core, um texto fora da lista não animava, e um NaN lançava erro.
    for (const duration of ["fast", Number.NaN]) {
      void arkEnter(cards[0], "fade", { duration: duration as number });
      const [animation] = cards[0].getAnimations();
      expect(animation.effect!.getTiming().duration).toBe(250);
      animation.finish();
    }

    // A curva que não é token chega ao navegador como veio, também com o nome de algo que todo objeto traz.
    const eases: unknown[] = [];
    const target = document.createElement("div");
    target.animate = (_keyframes, options) => {
      eases.push((options as KeyframeAnimationOptions).easing);
      return { finished: Promise.resolve() } as unknown as Animation;
    };
    for (const easing of ["linear", "ease-in", "constructor"]) await arkEnter(target, "fade", { easing });
    expect(eases).toEqual(["linear", "ease-in", "constructor"]);
  }
};

export const TargetsAndOptions = {
  parameters: {
    docs: {
      description: {
        story:
          "Alvos aceitos (seletor, elemento, lista, NodeList; SVG é ignorado), presets, distância em rem/em/px, easing por token, curva ou nome da lib e o atalho com movimento reduzido."
      }
    }
  },
  render: (): HTMLElement => {
    const container = document.createElement("div");
    container.className = "mx-auto flex max-w-md flex-col gap-3";
    for (let i = 1; i <= 3; i++) {
      const card = createCard(`Alvo ${i}`, 300 + i * 20);
      card.classList.add("motion-target");
      container.appendChild(card);
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("aria-hidden", "true");
    container.appendChild(svg);
    return container;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const cards = Array.from(canvasElement.querySelectorAll<HTMLElement>(".motion-target"));
    const svg = canvasElement.querySelector<SVGSVGElement>("svg")!;

    // Sem alvos, ou só com elementos que não são HTMLElement, resolve na hora.
    await arkStaggerEnter([]);
    await arkStaggerEnter(svg);
    await arkStaggerEnter([svg]);
    expect(svg.getAnimations()).toHaveLength(0);

    // Seletor + scale + duração em ms.
    await arkStaggerEnter(".motion-target", { preset: "scale", duration: 80, interval: 0 });
    await settled(...cards);

    // Elemento único + slide-left com distância em rem, easing por token e duração por token.
    await arkStaggerEnter(cards[0], { preset: "slide-left", distance: "1rem", ease: "overshoot", duration: "quick" });
    await settled(...cards);

    // NodeList + slide-right com distância em em, curva custom e escalonamento a partir do último.
    const list = canvasElement.querySelectorAll(".motion-target");
    const run = arkStaggerEnter(list, {
      preset: "slide-right",
      distance: "2em",
      ease: [0.2, 0, 0, 1],
      from: "last",
      // Longa o bastante para o waitFor abaixo (a cada 50 ms, sem mutação de DOM que o acorde) ver o cartão no meio
      // do caminho também com a suíte inteira e a cobertura rodando; com 150 ms a janela passava inteira entre duas
      // conferências.
      duration: 400,
      interval: 40
    });
    await waitFor(() => expect(offset(cards[2]).x).toBeGreaterThan(0));
    await run;
    await settled(...cards);

    // Array misto (SVG filtrado) + slide-down em px com nome de easing da lib Motion.
    const down = arkStaggerEnter([svg, cards[1]], {
      preset: "slide-down",
      distance: "24px",
      ease: "easeInOut",
      duration: 400
    });
    await waitFor(() => expect(offset(cards[1]).y).toBeLessThan(0));
    await down;
    await settled(...cards);

    // Distância inválida cai no padrão; fade não tem deslocamento.
    await arkStaggerEnter(cards, { preset: "slide-up", distance: "abc", duration: 50, interval: 0 });
    await arkStaggerEnter(cards, { preset: "fade", duration: 50, interval: 0 });
    await settled(...cards);

    // Movimento reduzido: limpa opacity/transform residuais e resolve; o reveal vira um no-op.
    await withReducedMotion(async () => {
      cards[0].style.opacity = "0";
      cards[0].style.transform = "scale(0.5)";
      await arkStaggerEnter(cards[0]);
      expect(cards[0].style.opacity).toBe("");
      expect(cards[0].style.transform).toBe("");
      const stop = arkReveal(cards);
      expect(cards[0].style.opacity).toBe("");
      stop();
    });
    const none = arkReveal([]);
    none();
  }
};
