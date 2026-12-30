import type { ArkSplitPaneDirection, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { expectTabPath } from "./tab-path";

const meta = {
  title: "Core/ArkSplitPane",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Painéis redimensionáveis. Os filhos do host `ark-split-pane` são os painéis e ficam onde estão; as alças são nós próprios ao fim do host, posicionados na grid por coluna/linha explícita. `sizes` (percentuais) é a fonte da verdade e é reescrito a cada arrasto ou seta; `data-min`/`data-max` nos filhos limitam, `data-label` dá nome à alça deles e `data-collapsible` deixa o Enter recolher e devolver o painel. Com `step-buttons`, dois botões por alça mudam o tamanho com toques; com `breakpoint`, os painéis se empilham quando o componente é mais estreito que ele. Emite `ark-resize`; persistir é do app."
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
  stepButtons?: boolean;
};

type SplitPaneEl = HTMLElement & { sizes: number[]; direction: ArkSplitPaneDirection };

type Panel = {
  label: string;
  min?: string;
  max?: string;
  hint?: string;
  /** `data-label`. */
  name?: string;
  /** `data-collapsible`. */
  collapsible?: boolean;
  /** Texto de um botão no painel. */
  button?: string;
};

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
  if (panel.name) el.dataset.label = panel.name;
  if (panel.collapsible) el.dataset.collapsible = "";
  if (panel.button) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "self-start underline";
    button.textContent = panel.button;
    el.appendChild(button);
  }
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
  if (args.stepButtons) el.setAttribute("step-buttons", "");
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

const IDE: Panel[] = [
  { label: "Árvore", name: "Árvore", min: "15", collapsible: true, button: "Novo arquivo" },
  { label: "Editor", name: "Editor", min: "30", button: "Salvar" },
  { label: "Resposta", name: "Resposta", min: "15", collapsible: true, button: "Copiar" }
];

const splitPanes = (root: HTMLElement): SplitPaneEl[] => Array.from(root.querySelectorAll("ark-split-pane"));

/** Quantas vezes o `ark-resize` saiu, e os últimos tamanhos. */
function countResizes(pane: HTMLElement): { count: number; last: number[] } {
  const seen = { count: 0, last: [] as number[] };
  pane.addEventListener("ark-resize", (event) => {
    seen.count += 1;
    seen.last = (event as CustomEvent<{ sizes: number[] }>).detail.sizes.map(Math.round);
  });
  return seen;
}

// `step-buttons`: quem não arrasta (tremor, olhar, um toque) muda o tamanho com dois botões por alça. Eles têm o nome
// do painel (`data-label`) e ficam fora do Tab, porque pelo teclado as setas da alça já fazem o mesmo.
export const StepButtons = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    wrap.append(
      createSplitPane({ sizes: "25,50,25", lang: "pt", stepButtons: true }, IDE),
      createSplitPane({ direction: "vertical", sizes: "60,40", lang: "pt", stepButtons: true }, [
        { label: "Editor", min: "20" },
        { label: "Terminal", min: "20" }
      ])
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [pane, stacked] = splitPanes(canvasElement);
    const events = countResizes(pane);
    const button = (name: string) => within(pane).getByRole("button", { name });
    const [first, second] = within(pane).getAllByRole("separator");
    await expect(first).toHaveAccessibleName("Redimensionar Árvore");
    await expect(second).toHaveAccessibleName("Redimensionar Editor");

    // 24 px, dentro da faixa da alça: eles não cobrem a borda dos painéis, onde fica a barra de rolagem.
    const track = first.getBoundingClientRect();
    for (const name of ["Diminuir Árvore", "Aumentar Árvore"]) {
      const box = button(name).getBoundingClientRect();
      await expect([box.width, box.height]).toEqual([24, 24]);
      await expect(box.left).toBeGreaterThanOrEqual(track.left - 0.5);
      await expect(box.right).toBeLessThanOrEqual(track.right + 0.5);
    }

    // Cada toque move 5 pontos, avisa o app e deixa o foco onde está.
    const save = within(pane).getByRole("button", { name: "Salvar" });
    save.focus();
    await userEvent.click(button("Aumentar Árvore"));
    await expect(pane).toHaveAttribute("sizes", "30,45,25");
    await expect(events).toEqual({ count: 1, last: [30, 45, 25] });
    await userEvent.click(button("Diminuir Editor"));
    await expect(pane).toHaveAttribute("sizes", "30,40,30");
    await expect(save).toHaveFocus();
    await expectTabPath(["Copiar", "Redimensionar Árvore", "Redimensionar Editor"]);

    // No mínimo do Editor não há para onde ir: o botão se desliga e o toque não grava nada.
    await userEvent.click(button("Aumentar Árvore"));
    await userEvent.click(button("Aumentar Árvore"));
    await expect(pane).toHaveAttribute("sizes", "40,30,30");
    await expect(button("Aumentar Árvore")).toHaveAttribute("aria-disabled", "true");
    const { count } = events;
    await userEvent.click(button("Aumentar Árvore"));
    await expect(events.count).toBe(count);

    // A Árvore recolhe (`data-collapsible`): o toque depois do mínimo a leva a 0, e o contrário a devolve.
    pane.sizes = [20, 50, 30];
    await userEvent.click(button("Diminuir Árvore"));
    await expect(pane).toHaveAttribute("sizes", "15,55,30");
    await userEvent.click(button("Diminuir Árvore"));
    await expect(pane).toHaveAttribute("sizes", "0,70,30");
    await expect(button("Diminuir Árvore")).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(button("Aumentar Árvore"));
    await expect(pane).toHaveAttribute("sizes", "15,55,30");
    await expect(button("Diminuir Árvore")).not.toHaveAttribute("aria-disabled");

    // Empilhados e sem `data-label`: a alça tem o nome de sempre, e os botões dizem a posição do painel.
    await expect(within(stacked).getByRole("separator")).toHaveAccessibleName("Redimensionar");
    await userEvent.click(within(stacked).getByRole("button", { name: "Diminuir painel 1" }));
    await expect(stacked).toHaveAttribute("sizes", "55,45");

    // Um painel novo entra antes das alças, cada uma com os botões dela; sem o atributo tudo volta ao de sempre.
    pane.append(createPanel({ label: "Quarto" }));
    const own = (): (string | null)[] =>
      Array.from(pane.children, (child) => child.getAttribute("data-ark-chrome")).slice(4);
    await waitFor(() => expect(own()).toEqual(["handle", "steps", "handle", "steps", "handle", "steps"]));
    pane.toggleAttribute("step-buttons", false);
    await expect(own()).toEqual(["handle", "handle", "handle"]);
    await expect(Math.round(first.getBoundingClientRect().width)).toBe(6);
  }
};

// `data-collapsible` no painel: Enter na alça o recolhe e devolve o tamanho que ele tinha. Recolhido, ele sai do Tab e
// do leitor de tela, e a alça fica. Vale também para um painel da ponta, que é o de depois da alça.
export const Collapsible = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    const before = document.createElement("button");
    before.type = "button";
    before.className = "self-start underline";
    before.textContent = "Antes";
    wrap.append(
      before,
      createSplitPane({ sizes: "25,50,25", lang: "pt" }, IDE),
      createSplitPane({ sizes: "0,100", lang: "pt" }, [
        { label: "Filtros", name: "Filtros", max: "30", collapsible: true },
        { label: "Lista" }
      ])
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [pane, opened] = splitPanes(canvasElement);
    const events = countResizes(pane);
    const [tree, , response] = Array.from(pane.children) as HTMLElement[];
    const [first, second] = within(pane).getAllByRole("separator");
    const width = (panel: HTMLElement): number => Math.round(panel.getBoundingClientRect().width);

    first.focus();
    await userEvent.keyboard("{Enter}");
    await expect(pane).toHaveAttribute("sizes", "0,75,25");
    await expect(events).toEqual({ count: 1, last: [0, 75, 25] });
    await expect(first).toHaveFocus();
    await expect(["min", "now", "max"].map((name) => first.getAttribute(`aria-value${name}`))).toEqual([
      "0",
      "0",
      "45"
    ]);
    await expect(tree).not.toBeVisible();
    // Nem o respiro do painel sobra na faixa.
    await expect(width(tree)).toBe(0);

    // O Tab não passa pelo botão que não se vê.
    within(pane).getByRole("button", { name: "Salvar" }).focus();
    await expectTabPath(["Antes"], true);
    await expectTabPath(["Salvar"]);

    // A seta que diminui e o Home não abrem o que está recolhido; Enter devolve.
    first.focus();
    await userEvent.keyboard("{ArrowLeft}{Home}");
    await expect(pane).toHaveAttribute("sizes", "0,75,25");
    await expect(events.count).toBe(1);
    await userEvent.keyboard("{Enter}");
    await expect(pane).toHaveAttribute("sizes", "25,50,25");
    await expect(tree).toBeVisible();

    // O Editor não recolhe: a alça dele recolhe a Resposta, sem alargar a página, e a seta que a aumenta a abre no
    // mínimo dela.
    second.focus();
    await userEvent.keyboard("{Enter}");
    await expect(pane).toHaveAttribute("sizes", "25,75,0");
    await expect(width(response)).toBe(0);
    await expect(pane.scrollWidth).toBeLessThanOrEqual(pane.clientWidth);
    await userEvent.keyboard("{ArrowRight}{End}");
    await expect(pane).toHaveAttribute("sizes", "25,75,0");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(pane).toHaveAttribute("sizes", "25,60,15");

    // Recolhido pelo app, com o foco dentro: o foco vai para a alça, e o Enter devolve o tamanho de antes.
    within(pane).getByRole("button", { name: "Novo arquivo" }).focus();
    pane.sizes = [0, 70, 30];
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(pane).toHaveAttribute("sizes", "25,45,30");

    // Já aberto recolhido, sem tamanho guardado: volta com uma parte igual, até o máximo dele.
    within(opened).getByRole("separator").focus();
    await userEvent.keyboard("{Enter}");
    await expect(opened).toHaveAttribute("sizes", "30,70");

    // O React escreve "false" num atributo data-*: vale como desligado, e a alça volta a não ouvir o Enter.
    tree.dataset.collapsible = "false";
    const { count } = events;
    first.focus();
    await userEvent.keyboard("{Enter}");
    await expect(events.count).toBe(count);
  }
};

// Arrastado até 0 e solto, o painel volta com o Enter ao tamanho do começo do arrasto; a alça aponta para o painel que
// tem `id`.
export const CollapsedByDragging = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const pane = createSplitPane({ sizes: "40,60", lang: "pt" }, [
      { label: "Lateral", name: "Lateral", collapsible: true },
      { label: "Conteúdo" }
    ]);
    (pane.firstElementChild as HTMLElement).id = "painel-lateral";
    return pane;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [pane] = splitPanes(canvasElement);
    const handle = within(pane).getByRole("separator");
    await expect(handle).toHaveAttribute("aria-controls", "painel-lateral");
    const box = handle.getBoundingClientRect();
    const point = (type: string, x: number): boolean =>
      handle.dispatchEvent(
        new PointerEvent(type, { pointerId: 1, clientX: x, clientY: box.top + 10, button: 0, bubbles: true })
      );
    point("pointerdown", box.left);
    for (const step of [80, 160, 400]) point("pointermove", box.left - step);
    point("pointerup", box.left - 400);
    await expect(pane).toHaveAttribute("sizes", "0,100");
    await expect(pane.firstElementChild).not.toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(pane).toHaveAttribute("sizes", "40,60");

    // Seta a seta até o fim, o último passo não é um tamanho que alguém escolheu: vale o de antes.
    pane.sizes = [4, 96];
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(pane).toHaveAttribute("sizes", "0,100");
    await userEvent.keyboard("{Enter}");
    await expect(pane).toHaveAttribute("sizes", "40,60");
  }
};

// Abaixo de `breakpoint` os painéis se empilham, com os mesmos `sizes`: a alça, as setas e um limite em px passam a
// contar no outro eixo. O que o app escreveu continua escrito, e volta a valer quando há largura.
export const Breakpoint = {
  parameters: {
    docs: {
      description: {
        story:
          "Lado a lado numa tela larga e empilhados num celular, pela largura do próprio componente. Estreite a janela para ver a troca."
      }
    }
  },
  render: () => {
    const pane = createSplitPane({ direction: "horizontal", sizes: "30,70", lang: "pt" }, [
      { label: "Conversas", name: "Conversas", min: "100px" },
      { label: "Mensagens" }
    ]);
    pane.setAttribute("breakpoint", "480");
    pane.style.width = "";
    pane.style.maxWidth = "40rem";
    return pane;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const pane = canvasElement.querySelector("ark-split-pane") as SplitPaneEl;
    const events = countResizes(pane);
    const handle = within(pane).getByRole("separator");
    const share = (side: "width" | "height"): number => {
      const [first, second] = panelSizes(pane, side);
      return Math.round((first / (first + second)) * 100);
    };
    /** Largura do componente, e a disposição que ela dá. */
    const at = async (width: number, direction: ArkSplitPaneDirection): Promise<void> => {
      pane.style.width = `${width}px`;
      await waitFor(() => expect(pane.direction).toBe(direction));
      await expect(handle).toHaveAttribute("aria-orientation", direction === "vertical" ? "horizontal" : "vertical");
      const [first, second] = Array.from(pane.children, (child) => child.getBoundingClientRect());
      if (direction === "vertical") await expect([first.left, first.width]).toEqual([second.left, second.width]);
      else await expect([first.top, first.height]).toEqual([second.top, second.height]);
    };
    await at(600, "horizontal");
    await expect(share("width")).toBe(30);

    // Empilhados: 30% da altura seriam 74 px, e o mínimo de 100 px agora é de altura.
    await at(400, "vertical");
    await expect(panelSizes(pane, "height")[0]).toBe(100);
    pane.sizes = [50, 50];
    await expect(share("height")).toBe(50);
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(events.count).toBe(0);
    await userEvent.keyboard("{ArrowDown}");
    await expect(pane).toHaveAttribute("sizes", "52,48");
    await expect(events).toEqual({ count: 1, last: [52, 48] });

    // De volta, a folga de 24 px não deixa a barra de rolagem da página que some e aparece trocar a disposição.
    pane.style.width = "496px";
    await waitFor(() => expect(panelSizes(pane)).toEqual([494, 494]));
    await expect(pane.direction).toBe("vertical");
    await at(520, "horizontal");
    await at(496, "horizontal");
    // Trocar de disposição não é mudar o tamanho: nada é gravado nem publicado.
    await expect(pane).toHaveAttribute("sizes", "52,48");
    await expect(pane).toHaveAttribute("direction", "horizontal");
    await expect(events.count).toBe(1);
    await expect(handle).toHaveFocus();

    // O celular gira no meio de um arrasto: ele contava no outro eixo, e termina ali.
    const box = handle.getBoundingClientRect();
    const point = (type: string, x: number, y: number): boolean =>
      handle.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: x, clientY: y, button: 0, bubbles: true }));
    point("pointerdown", box.left, box.top);
    await expect(pane).toHaveAttribute("data-ark-dragging");
    await at(400, "vertical");
    await expect(pane).not.toHaveAttribute("data-ark-dragging");
    point("pointermove", box.left + 60, box.top + 60);
    await expect(pane).toHaveAttribute("sizes", "52,48");

    // Já nasce empilhado, sem passar pelo lado a lado; sem o atributo, lado a lado em qualquer largura.
    const born = pane.cloneNode(true) as SplitPaneEl;
    for (const own of Array.from(born.querySelectorAll("[data-ark-chrome]"))) own.remove();
    pane.replaceWith(born);
    await expect(born.direction).toBe("vertical");
    born.removeAttribute("breakpoint");
    await expect(born.direction).toBe("horizontal");
  }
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
  render: () => createSplitPane({ sizes: "50,50", lang: "pt", testid: "paineis", stepButtons: true }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="split-pane"]')).toHaveAttribute("data-testid", "paineis");
    for (const part of ["handle", "steps", "decrease", "increase"]) {
      await expect(canvasElement.querySelector(`[data-ark="split-pane-${part}"]`)).toHaveAttribute(
        "data-testid",
        `paineis-${part}`
      );
    }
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
    // Recolhido de propósito com 0: o mínimo não o traz de volta, nem a seta que diminui; a que aumenta o abre nele.
    await expect(panelSizes(collapsed)).toEqual([0, 1000]);
    (collapsed.querySelector('[role="separator"]') as HTMLElement).focus();
    await userEvent.keyboard("{ArrowLeft}{Home}");
    await expect(collapsed).toHaveAttribute("sizes", "0,100");
    await userEvent.keyboard("{ArrowRight}");
    await expect(panelSizes(collapsed)).toEqual([200, 800]);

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
