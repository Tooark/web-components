import type { ArkSplitPaneDirection, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkSplitPane",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Painéis redimensionáveis. Os filhos do host `ark-split-pane` são os painéis e ficam onde estão; as alças são nós próprios ao fim do host, posicionados na grid por coluna/linha explícita. `sizes` (percentuais) é a fonte da verdade e é reescrito a cada arrasto ou seta; `data-min`/`data-max` nos filhos limitam. Emite `ark-resize`; persistir é do app."
      }
    }
  },
  argTypes: withDocs("ark-split-pane", {
    direction: { control: "inline-radio", options: ["horizontal", "vertical"] },
    sizes: { control: "text" },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    direction: "horizontal",
    sizes: "30,70",
    lang: "pt",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  direction: ArkSplitPaneDirection;
  sizes: string;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
  testid?: string;
};

type SplitPaneEl = HTMLElement & { sizes: number[]; direction: ArkSplitPaneDirection };

type Panel = { label: string; min?: string; max?: string; hint?: string };

function createPanel(panel: Panel): HTMLElement {
  const el = document.createElement("div");
  el.className = "flex flex-col gap-1 overflow-auto p-3 text-sm";
  el.style.background = "var(--ark-color-surface-muted)";
  const title = document.createElement("strong");
  title.textContent = panel.label;
  el.appendChild(title);
  const hint = document.createElement("span");
  hint.className = "text-xs";
  hint.style.color = "var(--ark-color-fg-muted)";
  hint.textContent =
    panel.hint ?? [panel.min && `min ${panel.min}`, panel.max && `max ${panel.max}`].filter(Boolean).join(" · ");
  if (hint.textContent) el.appendChild(hint);
  if (panel.min) el.dataset.min = panel.min;
  if (panel.max) el.dataset.max = panel.max;
  return el;
}

function createSplitPane(
  args: Partial<StoryArgs>,
  panels: Panel[] = [{ label: "Árvore de coleções" }, { label: "Editor" }]
): SplitPaneEl {
  const el = document.createElement("ark-split-pane") as SplitPaneEl;
  if (args.direction) el.setAttribute("direction", args.direction);
  if (args.sizes) el.setAttribute("sizes", args.sizes);
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  el.className = "rounded-lg border";
  el.style.borderColor = "var(--ark-color-border)";
  el.style.width = "40rem";
  el.style.height = "16rem";
  for (const panel of panels) el.appendChild(createPanel(panel));
  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createSplitPane(args)
};

export const Vertical = {
  render: () =>
    createSplitPane({ direction: "vertical", sizes: "60,40", lang: "pt" }, [{ label: "Editor" }, { label: "Resposta" }])
};

export const ThreePanels = {
  render: () =>
    createSplitPane({ sizes: "20,50,30", lang: "pt" }, [
      { label: "Árvore", min: "15" },
      { label: "Editor", min: "30" },
      { label: "Resposta", min: "15", max: "50" }
    ])
};

// Um split-pane divide num eixo só. O layout "um painel inteiro à esquerda, dois empilhados à direita" são dois
// split-panes: o de fora horizontal (árvore | resto) e, como segundo painel dele, um vertical (editor / resposta).
export const Nested = {
  parameters: {
    docs: {
      description: {
        story:
          "Layout de IDE: o `ark-split-pane` de fora é horizontal e tem dois filhos, a árvore e OUTRO `ark-split-pane`, vertical, com editor e resposta. O interno não precisa de largura nem altura: é um painel do externo e ocupa a faixa dele. Arraste a alça vertical (entre árvore e editor) e a horizontal (entre editor e resposta); cada uma pertence ao seu split-pane e emite o próprio `ark-resize`."
      }
    }
  },
  render: () => {
    const outer = createSplitPane({ sizes: "25,75", lang: "pt" }, [
      { label: "Árvore de coleções", min: "15", hint: "painel 1 do split horizontal (min 15%)" }
    ]);
    outer.style.height = "20rem";
    const inner = createSplitPane({ direction: "vertical", sizes: "55,45", lang: "pt" }, [
      { label: "Editor", hint: "painel 1 do split vertical interno" },
      { label: "Resposta", hint: "painel 2 do split vertical interno" }
    ]);
    // O interno é um painel do externo: sem borda, largura ou altura próprias.
    inner.className = "";
    inner.style.width = "";
    inner.style.height = "";
    inner.style.borderColor = "";
    inner.style.background = "var(--ark-color-surface)";
    outer.appendChild(inner);
    return outer;
  }
};

export const PixelConstraints = {
  render: () =>
    createSplitPane({ sizes: "30,70", lang: "pt" }, [
      { label: "Mínimo 120px, máximo 320px", min: "120px", max: "320px" },
      { label: "Livre" }
    ])
};

// Grid com os painéis no lugar e a alça ao fim; sizes normalizado e refletido; setas e arrasto redimensionam
// respeitando data-min/data-max e emitem ark-resize; painéis que entram ganham alça.
export const Resizing = {
  render: () =>
    createSplitPane({ sizes: "30,70", lang: "pt" }, [
      { label: "Esquerda", min: "20" },
      { label: "Direita", min: "25" }
    ]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const pane = canvasElement.querySelector("ark-split-pane") as SplitPaneEl;
    const panels = () =>
      Array.from(pane.children).filter((child) => !child.hasAttribute("data-ark-chrome")) as HTMLElement[];
    const events: number[][] = [];
    pane.addEventListener("ark-resize", (event) =>
      events.push((event as CustomEvent<{ sizes: number[] }>).detail.sizes)
    );
    const handle = canvas.getByRole("separator");

    await expect(pane.sizes).toEqual([30, 70]);
    await expect(getComputedStyle(pane).display).toBe("grid");
    await expect(pane.lastElementChild).toBe(handle);
    await expect(handle).toHaveAttribute("aria-orientation", "vertical");
    await expect(handle).toHaveAccessibleName("Redimensionar");
    await expect(handle).toHaveAttribute("aria-valuenow", "30");
    await expect(handle).toHaveAttribute("aria-valuemin", "20");
    await expect(handle).toHaveAttribute("aria-valuemax", "75");
    const [left, right] = panels();
    const space = left.getBoundingClientRect().width + right.getBoundingClientRect().width;
    await expect(Math.abs(left.getBoundingClientRect().width / space - 0.3)).toBeLessThan(0.01);
    await expect(left.getBoundingClientRect().right).toBeLessThanOrEqual(handle.getBoundingClientRect().left + 0.5);
    await expect(handle.getBoundingClientRect().right).toBeLessThanOrEqual(right.getBoundingClientRect().left + 0.5);

    // Teclado: setas, Shift acelera, limites de data-min, Home/End.
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(pane.sizes).toEqual([32, 68]);
    await expect(pane).toHaveAttribute("sizes", "32,68");
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    await expect(pane.sizes).toEqual([22, 78]);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(pane.sizes).toEqual([20, 80]);
    await userEvent.keyboard("{End}");
    await expect(pane.sizes).toEqual([75, 25]);
    await userEvent.keyboard("{Home}");
    await expect(pane.sizes).toEqual([20, 80]);
    await expect(events).toHaveLength(5);

    // Arrasto: move 10% do espaço dos painéis para a direita.
    pane.sizes = [40, 60];
    await expect(events).toHaveLength(5);
    const box = handle.getBoundingClientRect();
    const startX = box.left + box.width / 2;
    handle.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        clientX: startX,
        clientY: box.top + 10,
        button: 0,
        bubbles: true
      })
    );
    await expect(pane).toHaveAttribute("data-ark-dragging");
    handle.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: 1,
        clientX: startX + space * 0.1,
        clientY: box.top + 10,
        bubbles: true
      })
    );
    await expect(Math.round(pane.sizes[0])).toBe(50);
    handle.dispatchEvent(
      new PointerEvent("pointerup", {
        pointerId: 1,
        clientX: startX + space * 0.1,
        clientY: box.top + 10,
        bubbles: true
      })
    );
    await expect(pane).not.toHaveAttribute("data-ark-dragging");
    await expect(events.at(-1)?.map(Math.round)).toEqual([50, 50]);

    // Um painel novo ganha alça e os tamanhos são redistribuídos.
    pane.appendChild(createPanel({ label: "Terceiro" }));
    // O MutationObserver reage num microtask.
    await waitFor(() => expect(canvas.getAllByRole("separator")).toHaveLength(2));
    await expect(pane.sizes.map(Math.round)).toEqual([33, 33, 33]);
    await expect(
      Array.from(pane.children)
        .slice(-2)
        .every((child) => child.getAttribute("role") === "separator")
    ).toBe(true);

    // Vertical: orientacao e eixo.
    pane.setAttribute("direction", "vertical");
    await expect(canvas.getAllByRole("separator")[0]).toHaveAttribute("aria-orientation", "horizontal");
    await expect(getComputedStyle(pane).gridTemplateColumns.split(" ")).toHaveLength(1);
  }
};

// No toque, a alça só fica com o gesto do eixo dela: com os painéis lado a lado, o dedo que sobe ou desce a partir dela
// rola a página.
export const TouchScrolls = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    wrap.append(createSplitPane({ sizes: "40,60", lang: "pt" }));
    wrap.append(createSplitPane({ sizes: "40,60", direction: "vertical", lang: "pt" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const handles = Array.from(canvasElement.querySelectorAll('[data-ark="split-pane-handle"]'));
    await expect(handles.map((handle) => getComputedStyle(handle).touchAction)).toEqual(["pan-y", "none"]);
  }
};

export const TestHooks = {
  render: () => createSplitPane({ sizes: "50,50", lang: "pt", testid: "paineis" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="split-pane"]')).toHaveAttribute("data-testid", "paineis");
    await expect(canvasElement.querySelector('[data-ark="split-pane-handle"]')).toHaveAttribute(
      "data-testid",
      "paineis-handle"
    );
  }
};

/** Largura (ou altura) de cada painel, em px inteiros. */
function panelSizes(pane: HTMLElement, side: "width" | "height" = "width"): number[] {
  return (Array.from(pane.children) as HTMLElement[])
    .filter((child) => !child.hasAttribute("data-ark-chrome"))
    .map((child) => Math.round(child.getBoundingClientRect()[side]));
}

/** Um split pane com a largura exata, em que 1% do espaço dos painéis são 10px (a alça tem 6px). */
function createWidePane(sizes: string | undefined, panels: Panel[]): SplitPaneEl {
  const pane = createSplitPane({ sizes, lang: "pt" }, panels);
  pane.className = "";
  pane.style.width = `${1000 + 6 * (panels.length - 1)}px`;
  // Sem respiro, um painel de faixa 0 mede 0. E sem rolagem: ela pediria algo focável dentro do painel.
  for (const panel of Array.from(pane.children) as HTMLElement[]) {
    panel.style.padding = "0";
    panel.style.overflow = "hidden";
  }
  return pane;
}

// Sem `sizes`, ou com uma entrada vazia, o tamanho que falta divide o que sobra: o painel não some com 0%.
export const WithoutSizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4 overflow-auto";
    const [a, b, c] = [{ label: "A" }, { label: "B" }, { label: "C" }];
    wrap.append(
      createWidePane(undefined, [a, b]),
      createWidePane(undefined, [a, b, c]),
      createWidePane("30,", [a, b]),
      createWidePane("0,100", [a, b])
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [two, three, comma, zero] = Array.from(canvasElement.querySelectorAll("ark-split-pane")) as SplitPaneEl[];
    await expect(panelSizes(two)).toEqual([500, 500]);
    await expect(two.sizes).toEqual([50, 50]);
    await expect(panelSizes(three)).toEqual([333, 333, 333]);
    await expect(panelSizes(comma)).toEqual([300, 700]);
    // Quem pede 0 continua recolhido.
    await expect(panelSizes(zero)).toEqual([0, 1000]);

    // Um botão de restaurar o layout tira o atributo.
    comma.removeAttribute("sizes");
    await expect(panelSizes(comma)).toEqual([500, 500]);
  }
};

// `data-min` e `data-max` valem para o que aparece, e não só ao mexer na alça: o painel já abre dentro do limite e
// continua nele quando o espaço muda. `sizes` não é reescrito, então o tamanho escolhido volta com o espaço.
export const LimitsHoldWithTheSpace = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4 overflow-auto";
    const limited = createWidePane("30,70", [{ label: "Barra", min: "200px", max: "400px" }, { label: "Conteúdo" }]);
    const out = createWidePane("60,40", [{ label: "Máximo 400px", max: "400px" }, { label: "Conteúdo" }]);
    const collapsed = createWidePane("0,100", [{ label: "Recolhido", min: "200px" }, { label: "Conteúdo" }]);
    wrap.append(limited, out, collapsed);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [pane, out, collapsed] = Array.from(canvasElement.querySelectorAll("ark-split-pane")) as SplitPaneEl[];
    const handle = pane.querySelector('[role="separator"]') as HTMLElement;
    const aria = () => ["min", "now", "max"].map((name) => handle.getAttribute(`aria-value${name}`)).join(" ");
    let events = 0;
    pane.addEventListener("ark-resize", () => {
      events += 1;
    });
    await expect(panelSizes(pane)).toEqual([300, 700]);
    await expect(aria()).toBe("20 30 40");
    await expect(panelSizes(out)).toEqual([400, 600]);
    // Recolhido de propósito com 0: o mínimo não o traz de volta.
    await expect(panelSizes(collapsed)).toEqual([0, 1000]);

    // Metade do espaço: 30% seriam 150px, abaixo do mínimo.
    pane.style.width = "506px";
    await waitFor(() => expect(panelSizes(pane)).toEqual([200, 300]));
    await expect(aria()).toBe("40 40 80");
    await expect(pane).toHaveAttribute("sizes", "30,70");

    // No limite, a seta que diminui não move nada, e nada é gravado; a outra parte do que está na tela.
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(pane).toHaveAttribute("sizes", "30,70");
    await expect(events).toBe(0);
    await userEvent.keyboard("{ArrowRight}");
    await expect(pane).toHaveAttribute("sizes", "42,58");
    await expect(panelSizes(pane)).toEqual([210, 290]);
    await expect(events).toBe(1);

    // De volta ao espaço todo, com o tamanho pedido.
    pane.sizes = [30, 70];
    await expect(panelSizes(pane)).toEqual([200, 300]);
    pane.style.width = "1006px";
    await waitFor(() => expect(panelSizes(pane)).toEqual([300, 700]));
    await expect(aria()).toBe("20 30 40");

    // O app troca o limite.
    (pane.firstElementChild as HTMLElement).dataset.min = "350px";
    await waitFor(() => expect(panelSizes(pane)).toEqual([350, 650]));
  }
};

// Um painel escondido não ocupa faixa nem tem alça: os outros dividem o espaço, a alça que sobra move os dois vizinhos
// dela, e ele volta do tamanho que tinha. Vale para `hidden`, `display: none` e uma classe num ancestral.
export const HiddenPanels = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "overflow-auto";
    const style = document.createElement("style");
    style.textContent = ".sem-lateral ark-split-pane > :first-child { display: none; }";
    wrap.append(style, createWidePane("20,50,30", [{ label: "A" }, { label: "B" }, { label: "C" }]));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const pane = canvasElement.querySelector("ark-split-pane") as SplitPaneEl;
    const [a, b, c] = Array.from(pane.children) as HTMLElement[];
    const handles = () => pane.querySelectorAll<HTMLElement>('[role="separator"]');
    // Um painel escondido devolve ao espaço a alça dele também: 1.006px para os dois que ficam.
    const total = 1006;
    const near = (sizes: number[], ...percent: number[]) =>
      sizes.every((size, index) => Math.abs(size - (total * percent[index]) / 100) <= 1);
    await expect(panelSizes(pane)).toEqual([200, 500, 300]);

    a.hidden = true;
    await waitFor(() => expect(handles()).toHaveLength(1));
    await expect(near(panelSizes(pane), 0, 62.5, 37.5)).toBe(true);
    await expect(pane).toHaveAttribute("sizes", "20,50,30");
    await expect(handles()[0]).toHaveAttribute("aria-valuenow", "63");

    // A alça que sobra move B e C; a parte de A fica guardada.
    handles()[0].focus();
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    await expect(pane).toHaveAttribute("sizes", "20,58,22");
    await expect(near(panelSizes(pane), 0, 72.5, 27.5)).toBe(true);
    a.hidden = false;
    await waitFor(() => expect(panelSizes(pane)).toEqual([200, 580, 220]));
    await expect(handles()).toHaveLength(2);

    b.style.display = "none";
    await waitFor(() => expect(handles()).toHaveLength(1));
    await expect(near(panelSizes(pane), 47.62, 0, 52.38)).toBe(true);
    b.style.display = "";
    c.hidden = true;
    await waitFor(() => expect(near(panelSizes(pane), 25.64, 74.36, 0)).toBe(true));
    c.hidden = false;
    await waitFor(() => expect(panelSizes(pane)).toEqual([200, 580, 220]));

    // Escondido por fora: o componente percebe pela mudança de tamanho.
    canvasElement.classList.add("sem-lateral");
    await waitFor(() => expect(near(panelSizes(pane), 0, 72.5, 27.5)).toBe(true));
    await expect(handles()).toHaveLength(1);
    canvasElement.classList.remove("sem-lateral");
    await waitFor(() => expect(panelSizes(pane)).toEqual([200, 580, 220]));
    await expect(handles()).toHaveLength(2);

    // O app esconde o painel no meio do arrasto (uma lateral que some ao passar de um ponto), e a alça sai da página
    // antes de ser solta: o arrasto termina, e os painéis voltam a responder ao ponteiro.
    const handle = handles()[1];
    const box = handle.getBoundingClientRect();
    handle.dispatchEvent(
      new PointerEvent("pointerdown", { pointerId: 1, clientX: box.left, clientY: box.top, button: 0, bubbles: true })
    );
    await expect(getComputedStyle(b).pointerEvents).toBe("none");
    c.hidden = true;
    await waitFor(() => expect(handles()).toHaveLength(1));
    await expect(getComputedStyle(b).pointerEvents).toBe("auto");
    await expect(handles()[0]).not.toHaveAttribute("data-ark-active");
  }
};
