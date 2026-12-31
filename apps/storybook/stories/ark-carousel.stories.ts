import type { ArkCarouselSnap, ArkCarouselStyleOptions } from "@tooark/core";
import { expect, userEvent, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";
import { withMotionPreference } from "./motion-preference";

const meta = {
  title: "Core/ArkCarousel",
  parameters: {
    docs: {
      description: {
        component:
          "Carousel baseado no comportamento do Embla: suporte a drag/swipe, snap configurável, loop, autoplay, navegação por setas e dots. O conteúdo dos slides é livre e pode ser qualquer HTML."
      }
    }
  },
  argTypes: withDocs("ark-carousel", {
    theme: { control: "select", options: ["auto", "light", "dark"] },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    accentColor: { control: "color" },
    slidesPerView: { control: { type: "number", min: 1, max: 4, step: 1 } },
    minSlideWidth: { control: { type: "number", min: 0, max: 400, step: 20 } },
    gap: { control: { type: "number", min: 0, max: 40, step: 2 } },
    startIndex: { control: { type: "number", min: 0, max: 10, step: 1 } },
    loop: { control: "boolean" },
    autoplay: { control: "boolean" },
    autoplayDelay: { control: { type: "number", min: 1200, max: 12000, step: 200 } },
    showDots: { control: "boolean" },
    showArrows: { control: "boolean" },
    dragFree: { control: "boolean" },
    snap: { control: "radio", options: ["mandatory", "proximity"] }
  }),
  args: {
    theme: "light",
    intent: "primary",
    accentColor: "",
    slidesPerView: 1,
    minSlideWidth: 0,
    gap: 12,
    startIndex: 0,
    loop: false,
    autoplay: false,
    autoplayDelay: 4200,
    showDots: true,
    showArrows: true,
    dragFree: false,
    snap: "mandatory"
  }
};

export default meta;

type StoryArgs = {
  theme: NonNullable<ArkCarouselStyleOptions["theme"]>;
  intent: NonNullable<ArkCarouselStyleOptions["intent"]>;
  accentColor: string;
  slidesPerView: number;
  minSlideWidth: number;
  gap: number;
  startIndex: number;
  loop: boolean;
  autoplay: boolean;
  autoplayDelay: number;
  showDots: boolean;
  showArrows: boolean;
  dragFree: boolean;
  snap: ArkCarouselSnap;
};

function createSlide(title: string, text: string, bg: string): HTMLElement {
  const slide = document.createElement("article");
  slide.style.minHeight = "180px";
  slide.style.background = bg;
  slide.style.display = "grid";
  slide.style.alignContent = "end";
  slide.style.gap = "6px";

  const h3 = document.createElement("h3");
  h3.textContent = title;
  h3.style.fontSize = "18px";
  h3.style.fontWeight = "700";

  const p = document.createElement("p");
  p.textContent = text;
  p.style.fontSize = "13px";
  p.style.opacity = "0.85";

  slide.appendChild(h3);
  slide.appendChild(p);

  return slide;
}

function renderCarousel(args: StoryArgs): HTMLElement {
  const el = document.createElement("ark-carousel");
  el.setAttribute("theme", args.theme);
  el.setAttribute("intent", args.intent);
  el.setAttribute("slides-per-view", String(args.slidesPerView));
  if (args.minSlideWidth) el.setAttribute("min-slide-width", String(args.minSlideWidth));
  el.setAttribute("gap", String(args.gap));
  el.setAttribute("start-index", String(args.startIndex));
  el.setAttribute("autoplay-delay", String(args.autoplayDelay));
  el.setAttribute("snap", args.snap);

  if (args.accentColor) el.setAttribute("accent-color", args.accentColor);
  if (args.loop) el.setAttribute("loop", "");
  if (args.autoplay) el.setAttribute("autoplay", "");
  if (!args.showDots) el.setAttribute("show-dots", "false");
  if (!args.showArrows) el.setAttribute("show-arrows", "false");
  if (args.dragFree) el.setAttribute("drag-free", "");

  const slides = [
    createSlide(
      "Lago Azul",
      "Coleção de paisagens autorais",
      "linear-gradient(130deg, #bae6fd 0%, #7dd3fc 45%, #0ea5e9 100%)"
    ),
    createSlide(
      "Studio Portrait",
      "Retratos com contraste cinematográfico",
      "linear-gradient(130deg, #fecdd3 0%, #fda4af 45%, #fb7185 100%)"
    ),
    createSlide(
      "Editorial Neon",
      "Moodboard para campanha urbana",
      "linear-gradient(130deg, #d8b4fe 0%, #c084fc 45%, #a855f7 100%)"
    ),
    createSlide(
      "Deserto Dourado",
      "Texturas e tons quentes para branding",
      "linear-gradient(130deg, #fde68a 0%, #fbbf24 45%, #d97706 100%)"
    ),
    createSlide(
      "Minimal Product",
      "Composição clean para catálogo digital",
      "linear-gradient(130deg, #bbf7d0 0%, #4ade80 45%, #16a34a 100%)"
    )
  ];

  for (const slide of slides) el.appendChild(slide);
  el.style.maxWidth = "860px";

  el.addEventListener("ark-slide-change", (event) => {
    console.log("ark-slide-change", (event as CustomEvent).detail);
  });

  return el;
}

export const Playground = {
  render: renderCarousel
};

export const AutoPlayLoop = {
  args: {
    autoplay: true,
    loop: true,
    theme: "dark",
    intent: "info",
    autoplayDelay: 2800
  },
  render: renderCarousel
};

export const MultiSlideViewport = {
  args: {
    slidesPerView: 2,
    gap: 16,
    showDots: true,
    theme: "light",
    intent: "success"
  },
  render: renderCarousel
};

// Quantos slides cabem sai da largura do carrossel: três no largo, um no celular, e nenhum mais estreito que o mínimo.
export const MinSlideWidth = {
  parameters: {
    docs: {
      description: {
        story:
          'Com `slides-per-view="3"` e `min-slide-width="240"`, aparecem três slides ou, quando eles ficariam com menos de 240 px, dois ou um. Estreite a janela para ver a troca.'
      }
    }
  },
  args: { slidesPerView: 3, minSlideWidth: 240 },
  render: renderCarousel,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector("ark-carousel") as CarouselElement;
    const changes: number[] = [];
    carousel.addEventListener("ark-slide-change", (event) => changes.push((event as CustomEvent).detail.index));
    const slides = Array.from(canvasElement.querySelectorAll<HTMLElement>("article"));
    const next = canvasElement.querySelector<HTMLButtonElement>('[data-ark="carousel-arrow-next"]')!;
    const left = (el: HTMLElement): number => el.getBoundingClientRect().left;
    /** Slides por vez, com a posição de cada um no carrossel. */
    const shows = (count: number, first: number): Promise<void> =>
      waitFor(() => {
        const room = carousel.clientWidth;
        const width = (room - (count - 1) * 12) / count;
        expect(width, "largura do slide").toBeGreaterThanOrEqual(Math.min(room, 240));
        for (const slide of slides) expect(slide.getBoundingClientRect().width).toBeCloseTo(width, 0);
        // Uma parada para cada posição, e a atual encostada na borda.
        expect(carousel.querySelectorAll('[data-ark^="carousel-dot-"]')).toHaveLength(slides.length - count + 1);
        expect(carousel.index).toBe(first);
        expect(left(slides[first]) - left(carousel) - carousel.clientLeft).toBeCloseTo(0, 0);
      });

    carousel.style.width = "860px";
    await shows(3, 0);
    carousel.style.width = "560px";
    await shows(2, 0);
    carousel.style.width = "360px";
    await shows(1, 0);
    await expect(changes).toEqual([]);

    // No último slide, alargar deixa a posição 4 sem existir: o carrossel volta à última que há, e avisa.
    await userEvent.click(canvasElement.querySelector('[data-ark="carousel-dot-4"]') as HTMLElement);
    await shows(1, 4);
    changes.length = 0;
    carousel.style.width = "860px";
    await shows(3, 2);
    await expect(changes).toEqual([2]);
    await expect(next).toHaveAttribute("aria-disabled", "true");

    // O terceiro slide volta com folga: a barra de rolagem da página que some e aparece não faz oscilar.
    carousel.style.width = "560px";
    await shows(2, 2);
    carousel.style.width = "752px";
    await shows(2, 2);
    carousel.style.width = "780px";
    await shows(3, 2);
    carousel.style.width = "752px";
    await shows(3, 2);

    // Sem o atributo, os três de sempre, em qualquer largura.
    carousel.removeAttribute("min-slide-width");
    carousel.style.width = "360px";
    await waitFor(() => expect(slides[0].getBoundingClientRect().width).toBeCloseTo((358 - 24) / 3, 0));
  }
};

// Dentro de uma aba escondida não há largura para medir: a conta espera a aba abrir.
export const MinSlideWidthInHiddenTab = {
  tags: ["!autodocs"],
  args: { slidesPerView: 3, minSlideWidth: 240 },
  render: (args: StoryArgs) => {
    const tab = document.createElement("section");
    tab.style.width = "360px";
    tab.hidden = true;
    tab.append(renderCarousel(args));
    return tab;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tab = canvasElement.querySelector("section") as HTMLElement;
    const slide = canvasElement.querySelector("article") as HTMLElement;
    const width = (): number => slide.getBoundingClientRect().width;
    tab.hidden = false;
    await waitFor(() => expect(width()).toBeCloseTo(358, 0));
    // Escondida e mostrada de novo, ela já volta certa: nada foi refeito enquanto não havia largura.
    tab.hidden = true;
    await new Promise((done) => setTimeout(done, 60));
    tab.hidden = false;
    await expect(width()).toBeCloseTo(358, 0);
  }
};

export const MinimalNavigation = {
  args: {
    showDots: false,
    showArrows: true,
    snap: "proximity",
    dragFree: true,
    accentColor: "#f97316"
  },
  render: renderCarousel
};

export const ArrowsNavigate = {
  render: renderCarousel,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector("ark-carousel") as HTMLElement & { index: number };
    const changes: number[] = [];
    carousel.addEventListener("ark-slide-change", (event) => changes.push((event as CustomEvent).detail.index));

    // Os slides continuam filhos diretos do host, na ordem declarada.
    const slides = Array.from(carousel.children).filter((el) => !el.hasAttribute("data-ark-chrome"));
    await expect(slides.length).toBe(5);
    await expect(slides[0].tagName).toBe("ARTICLE");
    await expect(slides[0]).toHaveAttribute("data-ark", "carousel-slide-0");

    // Setas e dots ficam sobre a área visível do host rolável.
    const hostRect = carousel.getBoundingClientRect();
    const next = canvasElement.querySelector<HTMLButtonElement>('[data-ark="carousel-arrow-next"]')!;
    const nextRect = next.getBoundingClientRect();
    await expect(nextRect.right).toBeLessThanOrEqual(hostRect.right);
    await expect(nextRect.left).toBeGreaterThan(hostRect.right - 80);

    await userEvent.click(next);
    await waitFor(() => expect(carousel.index).toBe(1));
    await waitFor(() => expect(carousel.scrollLeft).toBeGreaterThan(0));
    await expect(changes).toEqual([1]);

    // O overlay acompanha a rolagem: a seta continua no mesmo lugar da tela.
    await waitFor(() => expect(Math.abs(next.getBoundingClientRect().left - nextRect.left)).toBeLessThan(2));
    await expect(canvasElement.querySelector('[data-ark="carousel-dot-1"]')).toHaveAttribute("aria-current", "true");
  }
};

// O navegador guarda o atraso de um timer em 32 bits: 2 ** 31 virava zero, e o carousel trocava de slide sem parar.
export const HugeAutoplayDelayDoesNotRush = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const el = document.createElement("ark-carousel");
    for (const text of ["Um", "Dois", "Três"]) {
      const slide = document.createElement("div");
      slide.textContent = text;
      el.append(slide);
    }
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector<HTMLElement>("ark-carousel")!;
    let changes = 0;
    el.addEventListener("ark-slide-change", () => {
      changes++;
    });
    el.setAttribute("loop", "");
    el.setAttribute("autoplay-delay", String(2 ** 31));
    el.setAttribute("autoplay", "");
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(changes).toBe(0);
  }
};

// Quem liga o movimento reduzido com a página aberta não precisa recarregá-la para o carousel parar.
export const ReducedMotionTurnedOnStops = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const box = document.createElement("div");
    // Longe do canto em que o Chromium sem tela do Linux deixa o mouse: o ponteiro em cima segura o carousel.
    box.style.paddingTop = "3rem";
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await withMotionPreference(async (setReduced) => {
      const el = document.createElement("ark-carousel") as CarouselElement;
      el.setAttribute("autoplay", "");
      // O menor intervalo que o carousel aceita.
      el.setAttribute("autoplay-delay", "1200");
      el.setAttribute("loop", "");
      el.style.width = "320px";
      for (const text of ["Um", "Dois", "Três"]) {
        const slide = document.createElement("div");
        slide.textContent = text;
        el.append(slide);
      }
      let changes = 0;
      el.addEventListener("ark-slide-change", () => {
        changes++;
      });
      canvasElement.querySelector("div")!.append(el);
      await waitFor(() => expect(changes).toBeGreaterThan(0));

      setReduced(true);
      const stopped = changes;
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await expect(changes).toBe(stopped);
    });
  }
};

export const NextBeforeFirstFrame = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Um `next()` no mesmo frame da montagem (um framework chamando a API logo após o mount) vale: o posicionamento inicial, que espera um frame pelo layout, parte do índice atual e não volta ao `start-index`, então `ark-slide-change` dispara uma única vez."
      }
    }
  },
  render: (): HTMLElement => document.createElement("div"),
  play: async ({ canvasElement, args }: { canvasElement: HTMLElement; args: StoryArgs }) => {
    const host = canvasElement.querySelector("div")!;
    const carousel = renderCarousel(args) as HTMLElement & { index: number; next(): void };
    const changes: number[] = [];
    carousel.addEventListener("ark-slide-change", (event) => changes.push((event as CustomEvent).detail.index));

    // Conecta e avança sincronamente, antes do requestAnimationFrame da montagem.
    host.appendChild(carousel);
    carousel.next();
    await expect(carousel.index).toBe(1);
    await expect(changes).toEqual([1]);

    const target = canvasElement.querySelector<HTMLElement>('[data-ark="carousel-slide-1"]')!;
    await waitFor(() => expect(Math.abs(carousel.scrollLeft - target.offsetLeft)).toBeLessThan(2));
    // A sincronização por rolagem (80 ms após parar) não pode emitir de novo nem voltar o índice.
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect(carousel.index).toBe(1);
    await expect(changes).toEqual([1]);
    await expect(canvasElement.querySelector('[data-ark="carousel-dot-1"]')).toHaveAttribute("aria-current", "true");
  }
};

export const DynamicSlides = {
  render: renderCarousel,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector("ark-carousel")!;
    const dots = () => canvasElement.querySelectorAll('[data-ark^="carousel-dot-"]').length;
    await expect(dots()).toBe(5);

    // Slide adicionado depois da montagem (como um framework faria).
    carousel.appendChild(createSlide("Novo", "Slide adicionado dinamicamente", "#e2e8f0"));
    await waitFor(() => expect(dots()).toBe(6));
    await expect(carousel.lastElementChild).toHaveAttribute("data-ark", "carousel-slide-5");

    carousel.removeChild(carousel.lastElementChild!);
    await waitFor(() => expect(dots()).toBe(5));
  }
};

type CarouselElement = HTMLElement & { index: number };

// Mouse simulado: o arrasto olha `buttons`, que num evento criado à mão nasce 0.
function mouse(target: Element, type: string, clientX: number): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId: 1,
      pointerType: "mouse",
      isPrimary: true,
      button: type === "pointermove" ? -1 : 0,
      buttons: type === "pointerup" ? 0 : 1,
      clientX,
      clientY: 40,
      bubbles: true,
      cancelable: true
    })
  );
}

// Um carousel com controles de verdade no primeiro slide, e os ouvidos que as cenas de arrasto usam.
function renderControls(attributes: Record<string, string> = {}): HTMLElement {
  const el = document.createElement("ark-carousel");
  el.style.maxWidth = "480px";
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  for (const title of ["Um", "Dois", "Três"]) {
    const slide = createSlide(title, "Arraste a partir daqui", "#e2e8f0");
    slide.insertAdjacentHTML(
      "beforeend",
      `<button type="button">Abrir ${title}</button><input aria-label="Nota ${title}" value="texto">
       <img alt="" width="40" height="20" draggable="true"><img alt="" width="40" height="20" class="comum">`
    );
    el.append(slide);
  }
  return el;
}

// Capturar o ponteiro no aperto levava o click para o host: nenhum botão ou link do slide respondia ao mouse.
export const PressIsAClickUntilItMoves = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => renderControls(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector<CarouselElement>("ark-carousel")!;
    const button = carousel.querySelector<HTMLButtonElement>("article button")!;
    const captures: number[] = [];
    carousel.setPointerCapture = (id) => captures.push(id);
    let clicks = 0;
    button.addEventListener("click", () => {
      clicks++;
    });

    // Até 4 px é um clique: sem captura, sem o estado de arrasto e com o click entregue ao botão.
    mouse(button, "pointerdown", 200);
    mouse(button, "pointermove", 197);
    await expect(captures).toEqual([]);
    await expect(carousel).not.toHaveAttribute("data-ark-dragging");
    mouse(button, "pointerup", 197);
    button.click();
    await expect(clicks).toBe(1);

    // Dali em diante é arrasto: uma captura só, a rolagem própria do navegador desligada, e o click não vale.
    mouse(button, "pointerdown", 200);
    mouse(button, "pointermove", 190);
    mouse(button, "pointermove", 150);
    await expect(captures).toEqual([1]);
    await expect(carousel).toHaveAttribute("data-ark-dragging");
    await expect(getComputedStyle(carousel).overflowX).toBe("hidden");
    await expect(carousel.scrollLeft).toBe(50);
    mouse(button, "pointerup", 150);
    button.click();
    await expect(clicks).toBe(1);
    await expect(carousel).not.toHaveAttribute("data-ark-dragging");
    await expect(getComputedStyle(carousel).overflowX).toBe("auto");

    // O click seguinte não paga pelo arrasto, mesmo quando o do próprio arrasto não chega.
    mouse(button, "pointerdown", 200);
    mouse(button, "pointermove", 180);
    mouse(button, "pointerup", 180);
    await new Promise((resolve) => setTimeout(resolve, 20));
    button.click();
    await expect(clicks).toBe(2);

    // Soltou fora antes de virar arrasto: o ponteiro volta sem botão apertado, e a faixa não o segue.
    await waitFor(() => expect(carousel.scrollLeft).toBe(0));
    mouse(button, "pointerdown", 200);
    carousel.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 1, pointerType: "mouse", clientX: 60, bubbles: true })
    );
    mouse(button, "pointermove", 40);
    await expect(carousel.scrollLeft).toBe(0);
  }
};

export const FieldsAndChildrenKeepThePointer = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => renderControls(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector<CarouselElement>("ark-carousel")!;
    const field = carousel.querySelector<HTMLInputElement>("article input")!;
    const text = carousel.querySelector<HTMLElement>("article p")!;

    // Num campo, o mouse marca o texto: o carousel nem começa.
    mouse(field, "pointerdown", 200);
    mouse(field, "pointermove", 120);
    await expect(carousel).not.toHaveAttribute("data-ark-dragging");
    mouse(field, "pointerup", 120);

    // Um filho que capturou o ponteiro (um slider, uma alça) fica com o gesto.
    mouse(text, "pointerdown", 200);
    text.dispatchEvent(new PointerEvent("gotpointercapture", { pointerId: 1, pointerType: "mouse", bubbles: true }));
    mouse(text, "pointermove", 120);
    await expect(carousel).not.toHaveAttribute("data-ark-dragging");
    await expect(carousel.scrollLeft).toBe(0);
    mouse(text, "pointerup", 120);

    // O arrastar e soltar do navegador numa imagem tomaria o ponteiro; só o que o app pediu segue.
    const nativeDrag = (target: Element): boolean =>
      target.dispatchEvent(new DragEvent("dragstart", { bubbles: true, cancelable: true }));
    const [asked, plain] = Array.from(carousel.querySelectorAll<HTMLImageElement>("article:nth-of-type(1) img"));
    mouse(plain, "pointerdown", 200);
    mouse(plain, "pointermove", 180);
    await expect(nativeDrag(plain)).toBe(false);
    await expect(carousel).toHaveAttribute("data-ark-dragging");
    mouse(plain, "pointerup", 180);
    await waitFor(() => expect(carousel.scrollLeft).toBe(0));

    mouse(asked, "pointerdown", 200);
    mouse(asked, "pointermove", 180);
    await expect(nativeDrag(asked)).toBe(true);
    await expect(carousel).not.toHaveAttribute("data-ark-dragging");
    await waitFor(() => expect(carousel.scrollLeft).toBe(0));
    // Sem gesto do carousel, o arrastar e soltar da página é dela.
    await expect(nativeDrag(plain)).toBe(true);
  }
};

export const DragFreeStaysWhereItStops = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const root = document.createElement("div");
    root.append(renderControls({ "drag-free": "" }), renderControls());
    return root;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [free, snapped] = Array.from(canvasElement.querySelectorAll<CarouselElement>("ark-carousel"));
    const drag = (carousel: CarouselElement, distance: number): void => {
      const text = carousel.querySelector<HTMLElement>("article p")!;
      mouse(text, "pointerdown", 400);
      mouse(text, "pointermove", 390);
      mouse(text, "pointermove", 400 - distance);
      mouse(text, "pointerup", 400 - distance);
    };

    // O posicionamento inicial espera um quadro, e o ResizeObserver avisa uma vez ao começar.
    await new Promise((resolve) => setTimeout(resolve, 100));
    drag(free, 140);
    drag(snapped, 140);
    await waitFor(() => expect(snapped.scrollLeft).toBe(0));
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(free.scrollLeft).toBe(140);
    await expect(free.index).toBe(0);

    // O índice e o evento saem da própria rolagem.
    const changes: number[] = [];
    free.addEventListener("ark-slide-change", (event) => changes.push((event as CustomEvent).detail.index));
    drag(free, 200);
    await waitFor(() => expect(changes).toEqual([1]));
    await expect(free.scrollLeft).toBe(340);
  }
};

// Os pontos e as setas eram refeitos a cada troca, e a seta da ponta ficava `disabled`: o foco caía no <body>.
export const KeyboardKeepsItsPlace = {
  render: renderCarousel,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector<CarouselElement>("ark-carousel")!;
    const part = (name: string) => carousel.querySelector<HTMLButtonElement>(`[data-ark="carousel-${name}"]`)!;
    const changes: number[] = [];
    carousel.addEventListener("ark-slide-change", (event) => changes.push((event as CustomEvent).detail.index));

    // Ponto a ponto: um Tab até o seguinte, e o Enter não tira o foco dele.
    part("dot-0").focus();
    for (const index of [1, 2]) {
      await userEvent.tab();
      const dot = part(`dot-${index}`);
      await expect(dot).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      await expect(carousel.index).toBe(index);
      await expect(dot).toHaveFocus();
      await expect(dot).toHaveAttribute("aria-current", "true");
    }
    await expect(carousel.querySelectorAll("[aria-current]").length).toBe(1);

    // Rolagem, atributo e slide novo também não refazem o botão com foco.
    const dot = part("dot-2");
    carousel.setAttribute("intent", "danger");
    carousel.setAttribute("gap", "20");
    carousel.append(createSlide("Seis", "Entrou depois", "#e2e8f0"));
    await waitFor(() => expect(part("dot-5")).toBeInTheDocument());
    await expect(dot).toHaveFocus();

    // Na ponta a seta avisa que não há mais slide, sem perder o foco nem emitir de novo.
    const next = part("arrow-next");
    next.focus();
    await userEvent.keyboard("{Enter}{Enter}{Enter}");
    await expect(carousel.index).toBe(5);
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}{Enter}");
    await expect(carousel.index).toBe(5);
    await expect(changes).toEqual([1, 2, 3, 4, 5]);
    await userEvent.click(part("arrow-prev"));
    await expect(next).not.toHaveAttribute("aria-disabled");

    // Regravar o mesmo start-index volta ao slide pedido, como antes.
    carousel.setAttribute("start-index", "0");
    await expect(carousel.index).toBe(0);
    await expect(part("arrow-prev")).toHaveAttribute("aria-disabled", "true");
  }
};

// A rolagem é lida 80 ms depois de parar. Um `next()` nesse intervalo voltava ao slide anterior e repetia o evento.
export const NextRightAfterTheScrollStops = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: renderCarousel,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector<CarouselElement & { next(): void }>("ark-carousel")!;
    const changes: number[] = [];
    carousel.addEventListener("ark-slide-change", (event) => changes.push((event as CustomEvent).detail.index));
    await new Promise((resolve) => setTimeout(resolve, 100));

    carousel.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) => setTimeout(resolve, 70));
    carousel.next();
    const slide = canvasElement.querySelector<HTMLElement>('[data-ark="carousel-slide-1"]')!;
    await waitFor(() => expect(Math.abs(carousel.scrollLeft - slide.offsetLeft)).toBeLessThan(2));
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(carousel.index).toBe(1);
    await expect(changes).toEqual([1]);
  }
};

// Página ocupada no meio da rolagem suave: os 80 ms passam antes do quadro seguinte, e o slide mais próximo ainda é o de
// antes. O índice voltava a ele e avançava de novo, com três eventos para uma troca.
export const BusyPageDoesNotGoBack = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: renderCarousel,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const carousel = canvasElement.querySelector<CarouselElement & { next(): void }>("ark-carousel")!;
    const slide = canvasElement.querySelector<HTMLElement>('[data-ark="carousel-slide-1"]')!;
    const changes: number[] = [];
    carousel.addEventListener("ark-slide-change", (event) => changes.push((event as CustomEvent).detail.index));
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Prende a página por mais de 80 ms no primeiro quadro da rolagem e em cada um até a metade do caminho.
    let busy = false;
    carousel.addEventListener("scroll", () => {
      if (busy && carousel.scrollLeft > slide.offsetLeft / 2) return;
      busy = true;
      const end = performance.now() + 100;
      while (performance.now() < end);
    });
    carousel.next();
    await waitFor(() => expect(Math.abs(carousel.scrollLeft - slide.offsetLeft)).toBeLessThan(2));
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(busy).toBe(true);
    await expect(carousel.index).toBe(1);
    await expect(changes).toEqual([1]);
  }
};

export const DotsAreVisibleAndLargeEnough = {
  // Cena de teste: fica fora da Docs (uma grade de todos os intents nos dois temas), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const root = document.createElement("div");
    root.style.cssText = "display:grid;gap:12px;max-width:360px";
    for (const theme of ["light", "dark"]) {
      for (const intent of ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]) {
        const el = document.createElement("ark-carousel");
        el.setAttribute("theme", theme);
        el.setAttribute("intent", intent);
        for (let i = 0; i < 3; i++) {
          const slide = document.createElement("p");
          slide.textContent = `${intent} ${i + 1}`;
          el.append(slide);
        }
        root.append(el);
      }
    }
    return root;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const carousel of canvasElement.querySelectorAll<CarouselElement>("ark-carousel")) {
      const dots = Array.from(carousel.querySelectorAll<HTMLElement>('[data-ark^="carousel-dot-"]'));
      const [current, other] = dots.map((dot) => dot.firstElementChild as HTMLElement);
      const name = `${carousel.getAttribute("intent")} no ${carousel.getAttribute("theme")}`;

      // WCAG 2.5.8: 24 px por alvo, sem espaço morto entre eles; o desenho continua com 10 px.
      for (const dot of dots) await expect(dot.getBoundingClientRect().width, name).toBeCloseTo(24, 0);
      await expect(current.getBoundingClientRect().width, name).toBeCloseTo(10, 0);

      // WCAG 1.4.11: o ponto atual é cheio na cor do intent, os outros são um anel vazio, e os dois passam de 3:1.
      const painted = (el: HTMLElement, color: string): number => {
        const probe = document.createElement("span");
        probe.style.color = color;
        el.parentElement!.append(probe);
        const ratio = textContrast(probe);
        probe.remove();
        return ratio;
      };
      await expect(painted(current, getComputedStyle(current).backgroundColor), name).toBeGreaterThanOrEqual(3);
      await expect(painted(other, getComputedStyle(other).borderTopColor), name).toBeGreaterThanOrEqual(3);
      await expect(getComputedStyle(other).backgroundColor, name).toBe("rgba(0, 0, 0, 0)");
    }
  }
};
