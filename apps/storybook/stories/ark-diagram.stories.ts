import { setArkLocale } from "@tooark/core";
import type { ArkDiagram, ArkDiagramHighlight, ArkDiagramSelectDetail, ArkDiagramSpec } from "@tooark/diagram";
import { createDiagram, inferDiagramZones } from "@tooark/diagram";
import type { ArkDrawer } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { SAMPLE_SPEC, SAMPLE_STEPS } from "./diagram-sample";

const meta = {
  title: "Diagram/ArkDiagram",
  parameters: {
    // O diagrama nasce com a acessibilidade medida: violação do axe falha a story.
    a11y: { test: "error" },
    docs: {
      description: {
        component:
          'Diagrama de zonas aninhadas, nós e arestas em SVG, exposto como Custom Element `<ark-diagram>` (pacote `@tooark/diagram`). O desenho e o destaque são propriedades JS: `spec` (`{ width, height, zones, nodes, edges }`, coordenadas absolutas no `viewBox`) e `highlight` (`{ nodes, edges, zones, failedNodes, failedEdges }`). Atributos: `selected`, `interactive`, `no-flow`, `theme`, `lang`/`locale-json`, `testid`. Sem `interactive` é uma imagem (`role="img"`) com a descrição gerada; com ele, cada nó é um botão com `aria-pressed`, uma parada de Tab e setas. Eventos `ark-select` e `ark-hover` (`detail: { id }`).'
      }
    }
  },
  argTypes: withDocs("ark-diagram", {
    step: {
      control: { type: "range", min: 0, max: 4, step: 1 },
      description: "Passo do destaque da story (0 = nenhum)."
    },
    interactive: { control: "boolean" },
    selectableEdges: { control: "boolean" },
    edgeRouting: { control: "inline-radio", options: ["straight", "orthogonal"] },
    noFlow: { control: "boolean" },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    lang: { control: "select", options: ["en", "pt", "es"] }
  }),
  args: {
    step: 1,
    interactive: true,
    selectableEdges: false,
    edgeRouting: "straight",
    noFlow: false,
    theme: "light",
    lang: "pt"
  }
};

export default meta;

type StoryArgs = {
  step: number;
  interactive: boolean;
  selectableEdges: boolean;
  edgeRouting: "straight" | "orthogonal";
  noFlow: boolean;
  theme: "auto" | "light" | "dark";
  lang: string;
};

function createDiagramElement(options: {
  spec?: ArkDiagramSpec;
  highlight?: ArkDiagramHighlight;
  label?: string;
  interactive?: boolean;
  lang?: string;
  theme?: string;
}): ArkDiagram {
  const el = document.createElement("ark-diagram");
  if (options.label !== undefined) el.setAttribute("aria-label", options.label);
  if (options.interactive) el.setAttribute("interactive", "");
  if (options.lang) el.setAttribute("lang", options.lang);
  if (options.theme) el.setAttribute("theme", options.theme);
  el.spec = options.spec ?? SAMPLE_SPEC;
  if (options.highlight) el.highlight = options.highlight;
  return el;
}

function frame(width = 760): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.style.width = `min(${width}px, 92vw)`;
  return wrap;
}

const node = (root: ParentNode, id: string): SVGGElement =>
  root.querySelector(`[data-ark="diagram-node"][data-id="${id}"]`) as SVGGElement;
const edge = (root: ParentNode, id: string): SVGGElement =>
  root.querySelector(`[data-ark="diagram-edge"][data-id="${id}"]`) as SVGGElement;

export const Playground = {
  render: ({ step, interactive, selectableEdges, edgeRouting, noFlow, theme, lang }: StoryArgs) => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Arquitetura da aplicação", interactive, lang, theme });
    el.highlight = SAMPLE_STEPS[step] ?? null;
    el.toggleAttribute("no-flow", noFlow);
    el.toggleAttribute("selectable-edges", selectableEdges);
    if (edgeRouting === "orthogonal") el.setAttribute("edge-routing", "orthogonal");
    wrap.append(el);
    return wrap;
  }
};

const STEP_TEXTS = [
  "",
  "Passo 1 de 4: a requisição chega ao gateway.",
  "Passo 2 de 4: o gateway passa ao balanceador, na sub-rede pública.",
  "Passo 3 de 4: o balanceador escolhe a aplicação.",
  "Passo 4 de 4: a aplicação não chega ao banco de dados."
];

// O destaque por passo: os ids acesos ganham a cor ativa (e o ponto animado nas arestas), o resto esmaece; as zonas
// só esmaecem quando o passo escolhe zonas. O ponto não para sozinho: o app dá um botão de pausa, que liga e desliga o
// `no-flow`. O texto do passo fica num `role="status"`, para quem usa leitor de tela ouvir o que mudou.
export const Steps = {
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Caminho da requisição", lang: "pt", theme: "light" });
    el.highlight = SAMPLE_STEPS[1];
    const controls = document.createElement("div");
    controls.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center";
    let step = 1;
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    status.textContent = STEP_TEXTS[step];
    for (const [label, delta] of [
      ["Anterior", -1],
      ["Próximo", 1]
    ] as const) {
      const button = document.createElement("ark-button");
      button.setAttribute("variant", "outline");
      button.setAttribute("size", "sm");
      button.textContent = label;
      button.addEventListener("click", () => {
        step = Math.min(4, Math.max(1, step + delta));
        el.highlight = SAMPLE_STEPS[step];
        status.textContent = STEP_TEXTS[step];
      });
      controls.append(button);
    }
    const pause = document.createElement("button");
    pause.type = "button";
    pause.textContent = "Pausar animação";
    pause.style.cssText = "border:1px solid;border-radius:6px;padding:4px 10px;font-size:13px";
    pause.setAttribute("aria-pressed", "false");
    pause.addEventListener("click", () => {
      el.noFlow = !el.noFlow;
      pause.setAttribute("aria-pressed", String(el.noFlow));
    });
    controls.append(pause, status);
    wrap.append(el, controls);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const canvas = within(canvasElement);
    await expect(node(el, "internet")).toHaveAttribute("data-state", "active");
    await expect(edge(el, "e1")).toHaveAttribute("data-state", "active");
    // O resto esmaece; as zonas não, porque o passo não escolhe zonas.
    await expect(node(el, "app").classList.contains("ark-diagram__dim")).toBe(true);
    await expect(edge(el, "e3").classList.contains("ark-diagram__dim")).toBe(true);
    await expect(el.querySelector('[data-ark="diagram-zone"].ark-diagram__dim')).toBeNull();
    // O ponto animado percorre a aresta acesa, e só ela.
    const flows = Array.from(el.querySelectorAll('[data-ark="diagram-flow"]'));
    await expect(flows.map((dot) => dot.getAttribute("data-id"))).toEqual(["e1"]);
    await expect(flows[0].querySelector("animateMotion")?.getAttribute("path")).toBe(
      edge(el, "e1").querySelector(".ark-diagram__edge-line")?.getAttribute("d")
    );

    // A pausa tira o ponto e vale para os passos seguintes, até ser solta.
    const pause = canvas.getByRole("button", { name: "Pausar animação" });
    const dots = () => el.querySelectorAll('[data-ark="diagram-flow"]').length;
    await userEvent.click(pause);
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await expect(dots()).toBe(0);
    await userEvent.click(canvas.getByRole("button", { name: "Próximo" }));
    await expect(dots()).toBe(0);
    await expect(canvas.getByRole("status")).toHaveTextContent("Passo 2 de 4: o gateway passa ao balanceador");
    await userEvent.click(pause);
    await expect(dots()).toBe(1);

    await expect(node(el, "internet")).not.toHaveAttribute("data-state");
    await expect(node(el, "lb")).toHaveAttribute("data-state", "active");
    // Com zona no passo, as outras zonas esmaecem.
    const zones = Array.from(el.querySelectorAll('[data-ark="diagram-zone"]'));
    await expect(
      zones.filter((zone) => !zone.classList.contains("ark-diagram__dim")).map((z) => z.getAttribute("data-id"))
    ).toEqual(["public"]);

    // Sem destaque, nada esmaece e nenhum ponto anda.
    el.highlight = null;
    await expect(el.querySelector(".ark-diagram__dim")).toBeNull();
    await expect(el.querySelector('[data-ark="diagram-flow"]')).toBeNull();
    // Volta ao passo que o texto mostra.
    el.highlight = SAMPLE_STEPS[2];
  }
};

// Falha: cor de perigo mais um selo com X no nó e traço tracejado na aresta (nunca só a cor), sem ponto animado, e o
// estado na descrição.
export const Failure = {
  render: () => {
    const wrap = frame();
    wrap.append(
      createDiagramElement({ label: "Falha no banco", lang: "pt", theme: "light", highlight: SAMPLE_STEPS[4] })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    await expect(node(el, "db")).toHaveAttribute("data-state", "failed");
    await expect(node(el, "db").querySelector(".ark-diagram__badge-group")).not.toBeNull();
    await expect(edge(el, "e4")).toHaveAttribute("data-state", "failed");
    await expect(
      getComputedStyle(edge(el, "e4").querySelector(".ark-diagram__edge-line") as Element).strokeDasharray
    ).not.toBe("none");
    await expect(el.querySelector('[data-ark="diagram-flow"]')).toBeNull();
    await expect(el).toHaveAccessibleDescription(/Banco de dados.*falhou/);
    await expect(el).toHaveAccessibleDescription(/Aplicação para Banco de dados: :5432, falhou/);
    // Tirada a falha, o selo sai.
    el.highlight = { nodes: ["db"] };
    await expect(node(el, "db").querySelector(".ark-diagram__badge-group")).toBeNull();
    // Ao lado de uma conexão tracejada e acesa (e5), a que falhou não se distingue só pela cor.
    const dash = (id: string): string =>
      getComputedStyle(edge(el, id).querySelector(".ark-diagram__edge-line") as Element).strokeDasharray;
    el.highlight = { edges: ["e5"], failedEdges: ["e4"] };
    await expect(dash("e5")).not.toBe("none");
    await expect(dash("e4")).not.toBe("none");
    await expect(dash("e4")).not.toBe(dash("e5"));
    // A story termina com a falha à vista.
    el.highlight = SAMPLE_STEPS[4];
  }
};

// Conexão bloqueada em todos os passos, só com o que o pacote já tem: o estado vai no `label` (é o que o leitor de tela
// ouve), a cor vem de uma categoria do app, e o prefixo no `id` deixa o CSS alcançar a linha, o rótulo e o ponto.
export const BlockedConnection = {
  render: () => {
    const wrap = frame(640);
    const style = document.createElement("style");
    style.textContent = `
      ark-diagram { --ark-diagram-category-blocked: var(--ark-color-danger); }
      ark-diagram [data-ark^="diagram-edge"][data-id^="blocked-"] {
        opacity: 1;
        --ark-diagram-active: var(--ark-diagram-category-blocked);
      }
      ark-diagram [data-ark="diagram-flow"][data-id^="blocked-"] { display: none; }`;
    const el = createDiagramElement({
      label: "Conexão bloqueada",
      lang: "pt",
      theme: "light",
      spec: {
        width: 640,
        height: 230,
        nodes: [
          { id: "site", label: "Site", x: 20, y: 90 },
          { id: "api", label: "API", x: 250, y: 90 },
          { id: "queue", label: "Fila", x: 490, y: 20 },
          { id: "db", label: "Banco de dados", x: 490, y: 160 }
        ],
        edges: [
          { id: "site-api", from: "site", to: "api", label: ":8080" },
          { id: "api-queue", from: "api", to: "queue", dashed: true },
          { id: "blocked-api-db", from: "api", to: "db", label: "bloqueada", category: "blocked", dashed: true }
        ]
      }
    });
    el.highlight = { nodes: ["site", "api"], edges: ["site-api"] };
    wrap.append(style, el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const step = el.highlight;
    const blocked = () => {
      const line = getComputedStyle(edge(el, "blocked-api-db").querySelector(".ark-diagram__edge-line") as Element);
      const label = el.querySelector('[data-ark="diagram-edge-label"][data-id="blocked-api-db"]') as Element;
      const dot = el.querySelector('[data-ark="diagram-flow"][data-id="blocked-api-db"]');
      return {
        color: line.stroke,
        line: getComputedStyle(edge(el, "blocked-api-db")).opacity,
        label: getComputedStyle(label).opacity,
        dot: dot ? getComputedStyle(dot).display : "none"
      };
    };
    el.highlight = null;
    const still = blocked();
    await expect(still).toMatchObject({ line: "1", label: "1", dot: "none" });
    await expect(still.color).not.toBe(
      getComputedStyle(edge(el, "api-queue").querySelector(".ark-diagram__edge-line") as Element).stroke
    );
    // Igual no passo que não a cita (as outras esmaecem) e no que a cita.
    el.highlight = step;
    await expect(blocked()).toEqual(still);
    await expect(edge(el, "api-queue").classList.contains("ark-diagram__dim")).toBe(true);
    el.highlight = { nodes: ["api"], edges: ["blocked-api-db"] };
    await expect(blocked()).toEqual(still);
    // O estado chega ao leitor de tela nos dois modos.
    await expect(el).toHaveAccessibleDescription(/API para Banco de dados: bloqueada/);
    el.interactive = true;
    await expect(node(el, "db")).toHaveAccessibleDescription("Recebe de API (bloqueada, em destaque)");
    el.interactive = false;
    el.highlight = step;
  }
};

// Imagem com descrição: sem `interactive` o host é `role="img"`, o SVG fica fora da árvore de acessibilidade e a
// descrição gerada (zonas, nós e conexões) chega pelo `aria-describedby`.
export const Description = {
  render: () => {
    const wrap = frame();
    wrap.append(createDiagramElement({ label: "Arquitetura da aplicação", lang: "pt", theme: "light" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Arquitetura da aplicação" })).toBe(el);
    await expect(el.querySelector('[data-ark="diagram"]')).toHaveAttribute("aria-hidden", "true");
    await expect(el).toHaveAccessibleDescription(
      /Zonas: Nuvem; Região sa-east-1, em Nuvem; Rede principal, em Região sa-east-1, Nuvem;/
    );
    await expect(el).toHaveAccessibleDescription(
      /Nós: Internet, Usuários; Gateway, Entrada, em Sub-rede pública, Rede principal/
    );
    await expect(el).toHaveAccessibleDescription(
      /Conexões: Internet para Gateway: 0\.0\.0\.0\/0; Gateway para Balanceador;/
    );

    // Sem nome do app, o nome padrão no idioma do elemento; o do app volta a valer quando ele grava.
    el.removeAttribute("aria-label");
    await expect(el).toHaveAccessibleName("Diagrama");
    el.setAttribute("lang", "en");
    await expect(el).toHaveAccessibleName("Diagram");
    await expect(el).toHaveAccessibleDescription(/Connections: Internet to Gateway/);
    el.setAttribute("aria-label", "Rede");
    await expect(el).toHaveAccessibleName("Rede");
    el.setAttribute("lang", "pt");
    await expect(el).toHaveAccessibleName("Rede");

    // Um `aria-describedby` do app fica como está.
    const note = document.createElement("p");
    note.id = "diagram-note";
    note.textContent = "Resumo escrito pelo app.";
    canvasElement.append(note);
    el.setAttribute("aria-describedby", "diagram-note");
    el.highlight = { nodes: ["app"] };
    await expect(el).toHaveAccessibleDescription("Resumo escrito pelo app.");
    el.removeAttribute("aria-describedby");
    note.remove();
    el.setAttribute("aria-label", "Arquitetura da aplicação");

    // Sem `interactive` a seleção do app aparece (o anel) e entra na descrição, e o ponteiro ainda vira `ark-hover`.
    const ring = node(el, "app").querySelector(".ark-diagram__ring--selected") as Element;
    await expect(getComputedStyle(ring).visibility).toBe("hidden");
    el.selected = "app";
    await expect(getComputedStyle(ring).visibility).toBe("visible");
    await expect(node(el, "app")).not.toHaveAttribute("aria-pressed");
    await expect(el).toHaveAccessibleDescription(
      /Aplicação, 2 instâncias, em Sub-rede privada[^;]*, em destaque, selecionado/
    );
    const hovers: Array<string | null> = [];
    el.addEventListener("ark-hover", (event) => hovers.push((event as CustomEvent<{ id: string | null }>).detail.id));
    await userEvent.hover(node(el, "db"));
    await userEvent.unhover(node(el, "db"));
    await expect(hovers).toEqual(["db", null]);
    el.selected = null;
    el.highlight = null;
  }
};

// Um `role` que o app grava com o diagrama já montado fica, seja o que for que mude depois; tirado, volta o do
// componente. E as propriedades booleanas seguem o JavaScript, como nos outros componentes: `1` liga.
export const AppRole = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    wrap.append(createDiagramElement({ label: "Arquitetura da aplicação", theme: "light" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const wrap = el.parentElement as HTMLElement;
    await expect(el).toHaveAttribute("role", "img");
    el.setAttribute("role", "figure");
    const lost: string[] = [];
    const check = (change: string): void => {
      if (el.getAttribute("role") !== "figure") lost.push(`${change}: ${el.getAttribute("role")}`);
      el.setAttribute("role", "figure");
    };
    el.spec = { ...SAMPLE_SPEC };
    check("spec");
    el.highlight = SAMPLE_STEPS[1];
    check("highlight");
    setArkLocale("es");
    check("setArkLocale");
    setArkLocale(null);
    el.setAttribute("lang", "pt");
    check("lang");
    el.setAttribute("aria-label", "Rede");
    check("aria-label");
    wrap.append(el);
    check("reconexão");
    el.interactive = true;
    check("interactive");
    await expect(lost).toEqual([]);
    // Também um igual ao que o componente gravou antes.
    el.setAttribute("role", "img");
    el.spec = { ...SAMPLE_SPEC };
    await expect(el).toHaveAttribute("role", "img");

    el.interactive = false;
    el.removeAttribute("role");
    el.spec = SAMPLE_SPEC;
    await expect(el).toHaveAttribute("role", "img");
    el.interactive = 1 as unknown as boolean;
    await expect(el).toHaveAttribute("role", "group");
    el.interactive = 0 as unknown as boolean;
    await expect(el).toHaveAttribute("role", "img");
    el.highlight = null;
  }
};

// Dentro de um pai `display: none` (dialog fechado, aba inativa) o texto não tem largura: o corte com reticências e o
// fundo dos rótulos de aresta esperam o diagrama aparecer.
export const InsideClosedDialog = {
  tags: ["!autodocs"],
  render: () => {
    const dialog = document.createElement("ark-dialog");
    dialog.setAttribute("label", "Rótulos compridos");
    const el = createDiagramElement({
      label: "Rótulos compridos",
      lang: "pt",
      spec: {
        width: 520,
        height: 120,
        nodes: [
          { id: "long", label: "Serviço de processamento de pagamentos recorrentes", x: 20, y: 30, width: 200 },
          { id: "short", label: "Curto", x: 300, y: 30, width: 200 }
        ],
        edges: [{ id: "e", from: "long", to: "short", label: "eventos" }]
      }
    });
    dialog.append(el);
    return dialog;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = canvasElement.querySelector("ark-dialog") as HTMLElement & { show(): void; close(): void };
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const label = node(el, "long").querySelector(".ark-diagram__node-label") as SVGTextElement;
    const labelBox = el.querySelector(".ark-diagram__edge-label-box") as SVGRectElement;
    // Fechado: nada foi medido, o texto está inteiro.
    await expect(label.firstChild?.textContent).toBe("Serviço de processamento de pagamentos recorrentes");
    dialog.show();
    await waitFor(() => expect(label.firstChild?.textContent?.endsWith("…")).toBe(true));
    await expect(Number(labelBox.getAttribute("width"))).toBeGreaterThan(30);
    dialog.close();
    // O axe da story roda depois do play: a animação de saída precisa ter acabado (no meio dela o título está
    // esmaecido e reprovaria no contraste).
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(false));
  }
};

// Interação por teclado e mouse: uma parada de Tab, setas para o nó mais próximo na direção, Home e End, Enter e Espaço
// selecionam, Esc limpa e só é consumido com uma seleção.
export const Interactive = {
  render: () => {
    const wrap = frame();
    const before = document.createElement("button");
    before.type = "button";
    before.textContent = "Antes do diagrama";
    before.style.marginBottom = "8px";
    const el = createDiagramElement({
      label: "Arquitetura da aplicação",
      interactive: true,
      lang: "pt",
      theme: "light"
    });
    const log = document.createElement("output");
    log.style.cssText = "display:block;margin-top:8px;font-size:13px";
    log.textContent = "Selecione um nó.";
    el.addEventListener("ark-select", (event) => {
      const { id } = (event as CustomEvent<{ id: string | null }>).detail;
      log.textContent = id ? `Selecionado: ${id}` : "Seleção limpa.";
    });
    wrap.append(before, el, log);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const canvas = within(canvasElement);
    const selects: Array<string | null> = [];
    const hovers: Array<string | null> = [];
    el.addEventListener("ark-select", (event) => selects.push((event as CustomEvent<{ id: string | null }>).detail.id));
    el.addEventListener("ark-hover", (event) => hovers.push((event as CustomEvent<{ id: string | null }>).detail.id));
    let escapesOutside = 0;
    const onOutsideKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") escapesOutside++;
    };
    canvasElement.addEventListener("keydown", onOutsideKey);

    await expect(canvas.getByRole("group", { name: "Arquitetura da aplicação" })).toBe(el);
    const gateway = canvas.getByRole("button", {
      name: "Gateway, Entrada, em Sub-rede pública, Rede principal, Região sa-east-1, Nuvem"
    });
    await expect(gateway).toHaveAccessibleDescription("Envia para Balanceador. Recebe de Internet (0.0.0.0/0)");
    await expect(gateway).toHaveAttribute("aria-pressed", "false");
    // Uma parada de Tab só: o primeiro nó.
    await expect(el.querySelectorAll('[data-ark="diagram-node"][tabindex="0"]')).toHaveLength(1);

    await userEvent.click(canvas.getByRole("button", { name: "Antes do diagrama" }));
    await userEvent.tab();
    await expect(document.activeElement).toBe(node(el, "internet"));
    await expect(hovers.at(-1)).toBe("internet");
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(node(el, "gateway"));
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(node(el, "lb"));
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(node(el, "db"));
    await userEvent.keyboard("{Home}");
    await expect(document.activeElement).toBe(node(el, "internet"));
    await userEvent.keyboard("{End}");
    await expect(document.activeElement).toBe(node(el, "db"));
    // A parada de Tab acompanha o foco.
    await expect(node(el, "db")).toHaveAttribute("tabindex", "0");
    await expect(node(el, "internet")).toHaveAttribute("tabindex", "-1");

    await userEvent.keyboard("{Enter}");
    await expect(selects).toEqual(["db"]);
    await expect(el).toHaveAttribute("selected", "db");
    await expect(el.selected).toBe("db");
    await expect(node(el, "db")).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{ArrowUp}");
    await userEvent.keyboard(" ");
    await expect(selects).toEqual(["db", "app"]);
    await expect(node(el, "db")).toHaveAttribute("aria-pressed", "false");
    // Selecionar o mesmo nó de novo não repete o evento.
    await userEvent.keyboard("{Enter}");
    await expect(selects).toEqual(["db", "app"]);

    // Esc com seleção: limpa, avisa e não sai do diagrama; sem seleção segue adiante.
    await userEvent.keyboard("{Escape}");
    await expect(selects).toEqual(["db", "app", null]);
    await expect(el).not.toHaveAttribute("selected");
    await expect(escapesOutside).toBe(0);
    await userEvent.keyboard("{Escape}");
    await expect(selects).toEqual(["db", "app", null]);
    await expect(escapesOutside).toBe(1);

    // Clique seleciona; o ponteiro sobre um nó vira `ark-hover`. O user-event não dispara `pointerout` no elemento
    // anterior quando o ponteiro vai a outro (o navegador dispara): a saída do nó é o `unhover`.
    await userEvent.click(node(el, "gateway"));
    await expect(selects.at(-1)).toBe("gateway");
    await expect(hovers.at(-1)).toBe("gateway");
    await userEvent.unhover(node(el, "gateway"));
    await userEvent.click(canvas.getByRole("button", { name: "Antes do diagrama" }));
    await expect(hovers.at(-1)).toBe(null);
    await userEvent.hover(node(el, "lb"));
    await expect(hovers.at(-1)).toBe("lb");
    await userEvent.unhover(node(el, "lb"));
    await expect(hovers.at(-1)).toBe(null);

    // `selected` gravado pelo app muda a seleção sem evento.
    const count = selects.length;
    el.selected = "app";
    await expect(node(el, "app")).toHaveAttribute("aria-pressed", "true");
    await expect(selects).toHaveLength(count);
    // `focusNode` foca pelo id.
    await expect(el.focusNode("lb")).toBe(true);
    await expect(document.activeElement).toBe(node(el, "lb"));
    await expect(el.focusNode("nada")).toBe(false);
    canvasElement.removeEventListener("keydown", onOutsideKey);
  }
};

// No toque não há Esc, e tocar de novo no nó selecionado não avisa o app: um botão limpa a seleção, e a gaveta que ela abriu
// a limpa ao fechar, para o mesmo nó abrir os detalhes outra vez. É a receita do README.
export const SelectionWithADetailsDrawer = {
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({
      label: "Arquitetura da aplicação",
      interactive: true,
      lang: "pt",
      theme: "light"
    });
    const clear = document.createElement("button");
    clear.type = "button";
    clear.textContent = "Limpar seleção";
    clear.style.marginTop = "8px";
    clear.addEventListener("click", () => {
      el.selected = null;
      el.selectedEdge = null;
    });
    const drawer = document.createElement("ark-drawer");
    drawer.setAttribute("label", "Detalhes");
    drawer.setAttribute("lang", "pt");
    const details = document.createElement("p");
    drawer.append(details);
    el.addEventListener("ark-select", (event) => {
      const { id } = (event as CustomEvent<{ id: string | null }>).detail;
      if (!id) return;
      details.textContent = id;
      drawer.show();
    });
    drawer.addEventListener("ark-close", (event) => {
      // O `ark-close` de um componente de dentro também sobe até a gaveta.
      if (event.target === drawer) el.selected = null;
    });
    wrap.append(el, clear, drawer);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const drawer = canvasElement.querySelector("ark-drawer") as ArkDrawer;
    // Fechada a gaveta, o mesmo nó a abre outra vez.
    for (let time = 1; time <= 2; time++) {
      await userEvent.click(node(el, "app"));
      await waitFor(() => expect(drawer.open, `${time}ª vez`).toBe(true));
      await expect(el).toHaveAttribute("selected", "app");
      drawer.close();
      await expect(el).not.toHaveAttribute("selected");
      await waitFor(() => expect(drawer).not.toHaveAttribute("data-ark-state"));
    }
    el.selected = "db";
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Limpar seleção" }));
    await expect(el).not.toHaveAttribute("selected");
  }
};

// Com `clearable`, escolher de novo o item selecionado limpa a seleção, e a área vazia do desenho também: é a saída de
// quem usa o dedo, que não tem Esc. O `ark-select` sai com `id: null`, como no Esc.
export const ClearableSelection = {
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({
      label: "Arquitetura da aplicação",
      interactive: true,
      lang: "pt",
      theme: "light"
    });
    el.setAttribute("clearable", "");
    el.setAttribute("selectable-edges", "");
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const svg = el.querySelector("svg") as SVGSVGElement;
    const log: string[] = [];
    el.addEventListener("ark-select", (event) => {
      const { id, kind } = (event as CustomEvent<ArkDiagramSelectDetail>).detail;
      log.push(`${kind} ${id}`);
    });

    // O nó, pelo clique e pelo teclado: escolhe, limpa, escolhe.
    const app = node(el, "app");
    await userEvent.click(app);
    await expect(app).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(app);
    await expect(app).toHaveAttribute("aria-pressed", "false");
    await expect(el).not.toHaveAttribute("selected");
    el.focusNode("db");
    await userEvent.keyboard("{Enter}{Enter} ");
    await expect(el).toHaveAttribute("selected", "db");
    await expect(log.splice(0)).toEqual(["node app", "node null", "node db", "node null", "node db"]);
    // Com outro item, a seleção só muda de lugar.
    await userEvent.click(app);
    await expect(log.splice(0)).toEqual(["node app"]);
    // Segurada, a tecla se repete e vale uma vez.
    el.focusNode("db");
    for (const repeat of [false, true, true]) {
      node(el, "db").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, repeat }));
    }
    await expect(log.splice(0)).toEqual(["node db"]);

    // A aresta, pela linha e pelo rótulo dela.
    await userEvent.click(edge(el, "e3").querySelector(".ark-diagram__edge-hit") as Element);
    await userEvent.click(el.querySelector('[data-ark="diagram-edge-label"][data-id="e3"]') as Element);
    await expect(el).not.toHaveAttribute("selected-edge");
    await expect(log.splice(0)).toEqual(["edge e3", "edge null"]);

    // A área vazia: um ponto do desenho sem nada, e uma zona. Sem seleção, ela não avisa.
    const { left, top } = svg.getBoundingClientRect();
    const blank = document.elementFromPoint(left + 4, top + 4) as Element;
    await expect(blank === svg).toBe(true);
    for (const place of [blank, el.querySelector('[data-ark="diagram-zone"][data-id="vpc"] rect') as Element]) {
      el.selected = "app";
      await userEvent.click(place);
      await expect(el).not.toHaveAttribute("selected");
      await userEvent.click(place);
      await expect(log.splice(0)).toEqual(["node null"]);
    }

    // Sem o atributo, a seleção fica até o Esc.
    el.clearable = false;
    await userEvent.click(app);
    await userEvent.click(app);
    await userEvent.click(blank);
    await expect(el).toHaveAttribute("selected", "app");
    await expect(log.splice(0)).toEqual(["node app"]);
    el.clearable = true;
    el.selected = null;
  }
};

const DESCRIBED_SPEC: ArkDiagramSpec = {
  ...SAMPLE_SPEC,
  zones: (SAMPLE_SPEC.zones ?? []).map((z) =>
    z.id === "private" ? { ...z, description: "Sem saída para a internet" } : z
  ),
  nodes: SAMPLE_SPEC.nodes.map((n) => (n.id === "db" ? { ...n, description: "Versão 16" } : n)),
  edges: (SAMPLE_SPEC.edges ?? []).map((e) => {
    if (e.id === "e2") return { ...e, direction: "both" as const };
    if (e.id === "e4") return { ...e, description: "Bloqueada pelo firewall" };
    return e.id === "e5" ? { ...e, direction: "none" as const } : e;
  })
};

// O que um botão diz além do nome: o estado, o texto extra e as conexões com o sentido da seta, cada uma com o estado e o
// texto extra dela. A zona acesa ou com texto extra, que nenhum botão conta, fica na descrição do host.
export const InteractiveDescriptions = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    wrap.append(
      createDiagramElement({
        label: "Falha no banco",
        interactive: true,
        lang: "pt",
        theme: "light",
        spec: DESCRIBED_SPEC,
        highlight: { nodes: ["app"], edges: ["e3"], zones: ["private"], failedNodes: ["db"], failedEdges: ["e4"] }
      })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const step = el.highlight;
    await expect(node(el, "app")).toHaveAccessibleDescription(
      "em destaque. Envia para Banco de dados (:5432, falhou, Bloqueada pelo firewall). Recebe de Balanceador (:8080, em destaque)"
    );
    // Nos dois sentidos a conexão está nas duas frases; sem seta, numa frase própria.
    await expect(node(el, "gateway")).toHaveAccessibleDescription(
      "Envia para Balanceador. Recebe de Internet (0.0.0.0/0), Balanceador"
    );
    await expect(node(el, "lb")).toHaveAccessibleDescription(
      "Envia para Gateway, Aplicação (:8080, em destaque). Recebe de Gateway. Conecta a Banco de dados (leitura)"
    );
    await expect(node(el, "db")).toHaveAccessibleDescription(
      "falhou. Versão 16. Recebe de Aplicação (:5432, falhou, Bloqueada pelo firewall). Conecta a Balanceador (leitura)"
    );
    await expect(el).toHaveAccessibleDescription("Zonas: Sub-rede privada, em destaque, Sem saída para a internet.");

    // A aresta clicável tem o próprio botão: ao lado do vizinho fica só o estado dela.
    el.selectableEdges = true;
    await expect(node(el, "app")).toHaveAccessibleDescription(
      "em destaque. Envia para Banco de dados (:5432, falhou). Recebe de Balanceador (:8080, em destaque)"
    );
    await expect(edge(el, "e4")).toHaveAccessibleDescription("falhou. Bloqueada pelo firewall");
    el.selectableEdges = false;

    // Sem zona acesa nem texto extra o host não tem descrição, e ela chega e sai com o passo.
    el.spec = SAMPLE_SPEC;
    el.highlight = null;
    await expect(el).not.toHaveAttribute("aria-describedby");
    el.highlight = SAMPLE_STEPS[2];
    await expect(el).toHaveAccessibleDescription("Zonas: Sub-rede pública, em destaque.");
    el.highlight = SAMPLE_STEPS[3];
    await expect(el).not.toHaveAttribute("aria-describedby");
    for (const [lang, text] of [
      ["en", "Sends to Balanceador. Receives from Internet (0.0.0.0/0)"],
      ["es", "Envía a Balanceador. Recibe de Internet (0.0.0.0/0)"],
      ["pt", "Envia para Balanceador. Recebe de Internet (0.0.0.0/0)"]
    ]) {
      el.setAttribute("lang", lang);
      await expect(node(el, "gateway")).toHaveAccessibleDescription(text);
    }

    // Um `aria-describedby` do app fica como está, com a zona acesa também.
    el.setAttribute("aria-describedby", "do-app");
    el.highlight = SAMPLE_STEPS[2];
    await expect(el).toHaveAttribute("aria-describedby", "do-app");
    el.removeAttribute("aria-describedby");
    el.spec = DESCRIBED_SPEC;
    el.highlight = step;
  }
};

// O Tab de verdade, pelo Playwright: é o navegador que escolhe onde ele para e que rola até lá, e o `userEvent.tab()` da
// Storybook decide por conta própria. Esse teclado só existe na suíte.
async function pressTab(): Promise<void> {
  const before = document.activeElement;
  const { userEvent: keyboard } = await import("vitest/browser");
  await keyboard.tab();
  await waitFor(() => expect(document.activeElement === before).toBe(false));
}

function plainButton(label: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  return button;
}

// As paradas de Tab entre dois botões: nenhuma no diagrama que é uma imagem, uma só no interativo.
export const TabStops = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Arquitetura da aplicação", lang: "pt", theme: "light" });
    wrap.append(plainButton("Antes"), el, plainButton("Depois"));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    if (!("__vitest_browser__" in globalThis)) return;
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const [before, after] = Array.from(canvasElement.querySelectorAll("button"));
    const stops = async (): Promise<string[]> => {
      const seen: string[] = [];
      before.focus();
      await pressTab();
      while (document.activeElement !== after && seen.length < 4) {
        const stop = document.activeElement as Element;
        seen.push(`${stop.localName} ${stop.getAttribute("data-id") ?? ""}`.trim());
        await pressTab();
      }
      return seen;
    };
    await expect(await stops()).toEqual([]);
    el.interactive = true;
    await expect(await stops()).toEqual(["g internet"]);
  }
};

const TALL_SPEC: ArkDiagramSpec = {
  width: 900,
  height: 900,
  nodes: [
    { id: "a", label: "Primeiro", x: 20, y: 20 },
    { id: "b", label: "Segundo", x: 20, y: 420 },
    { id: "c", label: "Terceiro", x: 20, y: 820 },
    { id: "d", label: "Quarto", x: 320, y: 820 },
    { id: "e", label: "Quinto", x: 752, y: 640 },
    { id: "f", label: "Sexto", x: 752, y: 820 }
  ],
  // Uma aresta deitada e uma em pé: a marca de foco delas é uma linha, sem altura ou sem largura.
  edges: [
    { id: "cd", from: "c", to: "d" },
    { id: "ef", from: "e", to: "f" }
  ]
};

// O item que recebe o foco fica inteiro à vista quando o diagrama é maior que a caixa que rola. Sozinho, o Firefox não
// rola até um elemento de dentro do SVG, e os outros deixam cortado, na horizontal, o que já aparece em parte.
export const FocusStaysInView = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame(320);
    const box = document.createElement("div");
    box.style.cssText = "width:320px;height:240px;overflow:auto;border:1px solid";
    const el = createDiagramElement({
      label: "Diagrama maior que a caixa",
      interactive: true,
      lang: "pt",
      theme: "light",
      spec: TALL_SPEC
    });
    el.style.width = "900px";
    box.append(el);
    wrap.append(plainButton("Antes"), box);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const box = el.parentElement as HTMLElement;
    const expectInView = async (item: SVGGElement): Promise<void> => {
      await expect(document.activeElement).toBe(item);
      const shape = item.querySelector(".ark-diagram__node-box, .ark-diagram__edge-line") as Element;
      // O WebKit rola um instante depois do `focus()`.
      await waitFor(() => {
        const s = shape.getBoundingClientRect();
        const b = box.getBoundingClientRect();
        const hidden = Math.max(b.left - s.left, s.right - b.right, b.top - s.top, s.bottom - b.bottom);
        expect(`${item.getAttribute("data-id")}: ${hidden > 1 ? `${Math.round(hidden)} px fora` : "à vista"}`).toBe(
          `${item.getAttribute("data-id")}: à vista`
        );
      });
    };
    await expect(el.focusNode("a")).toBe(true);
    for (const [key, id] of [
      ["ArrowDown", "b"],
      ["ArrowDown", "c"],
      ["ArrowRight", "d"],
      ["ArrowRight", "f"],
      ["Home", "a"],
      ["End", "f"]
    ]) {
      await userEvent.keyboard(`{${key}}`);
      await expectInView(node(el, id));
    }
    el.selectableEdges = true;
    for (const id of ["ef", "cd"]) {
      box.scrollTo(600, 0);
      await expect(el.focusEdge(id)).toBe(true);
      await expectInView(edge(el, id));
    }

    // Um redesenho devolve o foco ao mesmo item sem rolar: a pessoa pode ter rolado para outro lado.
    box.scrollTo(0, 0);
    el.spec = { ...TALL_SPEC };
    await expect(document.activeElement).toBe(edge(el, "cd"));
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect([box.scrollLeft, box.scrollTop]).toEqual([0, 0]);

    if (!("__vitest_browser__" in globalThis)) return;
    el.focusNode("f");
    (canvasElement.querySelector("button") as HTMLButtonElement).focus();
    box.scrollTo(0, 0);
    await pressTab();
    // Um navegador pode parar também na caixa que rola, antes do diagrama.
    if (document.activeElement === box) await pressTab();
    await expectInView(node(el, "f"));
  }
};

/** Quantos px da caixa de um nó estão fora da parte visível do diagrama, no lado em que falta mais. */
function hiddenPart(el: ArkDiagram, id: string): number {
  const box = (node(el, id).querySelector(".ark-diagram__node-box") as Element).getBoundingClientRect();
  const view = el.getBoundingClientRect();
  return Math.round(Math.max(0, view.left - box.left, box.right - view.right));
}

/** O tamanho do desenho na tela: 1 é o do `spec`. */
function scaleOf(el: ArkDiagram): number {
  const svg = el.querySelector("svg") as SVGSVGElement;
  return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
}

// Num celular, o desenho inteiro cabe na largura e o texto fica com uns 5 px. Com `min-scale`, ele para de encolher nessa
// escala e o próprio elemento rola na horizontal; com `follow-highlight`, cada passo traz os nós acesos à vista.
export const NarrowScreen = {
  render: () => {
    const wrap = frame(328);
    const el = createDiagramElement({ label: "Caminho da requisição", lang: "pt", theme: "light" });
    el.setAttribute("min-scale", "0.8");
    el.setAttribute("follow-highlight", "");
    let step = 1;
    el.highlight = SAMPLE_STEPS[step];
    const next = plainButton("Próximo passo");
    next.style.marginTop = "12px";
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.textContent = STEP_TEXTS[step];
    next.addEventListener("click", () => {
      step = (step % 4) + 1;
      el.highlight = SAMPLE_STEPS[step];
      status.textContent = STEP_TEXTS[step];
    });
    wrap.append(el, next, status);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const wrap = el.parentElement as HTMLElement;
    const next = within(canvasElement).getByRole("button", { name: "Próximo passo" });
    // Quem rola é o elemento, e não a página; ele entra no Tab, para o teclado rolar.
    await expect(scaleOf(el)).toBeCloseTo(0.8, 3);
    await expect(el.scrollWidth).toBeGreaterThan(el.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
    await expect(el).toHaveAttribute("tabindex", "0");
    // O espaço do anel de foco entra no desenho, para a borda do elemento não o cortar.
    await expect(el.querySelector("svg")).toHaveAttribute("viewBox", "-8 -8 916 456");

    // O passo 1 já nasce à vista. No 3, os dois nós estão do outro lado; no 4, um ao lado do outro.
    await expect(hiddenPart(el, "internet")).toBe(0);
    await expect(hiddenPart(el, "app")).toBeGreaterThan(0);
    const page = [window.scrollX, window.scrollY];
    for (const ids of [["gateway", "lb"], ["lb"], ["app", "db"], ["internet"]]) {
      next.click();
      await waitFor(() => expect(ids.map((id) => hiddenPart(el, id))).toEqual(ids.map(() => 0)));
    }
    await expect([window.scrollX, window.scrollY]).toEqual(page);

    // Num espaço em que o desenho cabe, nada muda: nem rolagem, nem parada de Tab, nem margem.
    wrap.style.width = "900px";
    await waitFor(() => expect(el).not.toHaveAttribute("data-ark-scrolls"));
    await expect(el).not.toHaveAttribute("tabindex");
    await expect(el.querySelector("svg")).toHaveAttribute("viewBox", "0 0 900 440");
    await expect(getComputedStyle(el).overflowX).toBe("visible");
    await expect(scaleOf(el)).toBeCloseTo(1, 3);
    el.highlight = SAMPLE_STEPS[4];
    // De volta ao estreito, o passo que está na tela aparece sem ninguém pedir.
    wrap.style.removeProperty("width");
    wrap.style.width = "328px";
    await waitFor(() => expect([hiddenPart(el, "app"), hiddenPart(el, "db")]).toEqual([0, 0]));
    el.highlight = SAMPLE_STEPS[1];
    await waitFor(() => expect(hiddenPart(el, "internet")).toBe(0));
  }
};

// O que `min-scale` não estraga (teste): um elemento que toma a largura do conteúdo não pode ficar trocando de estado a
// cada quadro, o `tabindex` do app fica, e com nós clicáveis a parada de Tab continua neles.
export const MinScaleInEveryContainer = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:12px;justify-items:start";
    for (const [name, css] of [
      ["flex", "display:flex;width:1000px"],
      ["conteudo", "width:fit-content;max-width:1000px"],
      ["flex-estreito", "display:flex;width:300px"],
      ["escondido", "display:none;width:300px"],
      ["tabindex", "width:300px"],
      ["interativo", "width:300px"]
    ]) {
      const box = document.createElement("div");
      box.id = name;
      box.style.cssText = css;
      const el = createDiagramElement({
        label: name,
        lang: "pt",
        theme: "light",
        interactive: name === "interativo"
      });
      if (name === "tabindex") el.setAttribute("tabindex", "-1");
      el.minScale = 0.8;
      el.style.minWidth = "0";
      box.append(el);
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = (name: string) => canvasElement.querySelector(`#${name}`) as HTMLElement;
    const at = (name: string) => box(name).querySelector("ark-diagram") as ArkDiagram;
    const frames = async (count: number): Promise<void> => {
      for (let n = 0; n < count; n++) await new Promise((resolve) => requestAnimationFrame(resolve));
    };
    box("escondido").style.display = "block";
    await frames(3);
    const changes: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) changes.push((record.target as Element).getAttribute("aria-label") ?? "");
    });
    observer.observe(canvasElement, { subtree: true, attributes: true, attributeFilter: ["data-ark-scrolls"] });
    await frames(6);
    observer.disconnect();
    await expect(changes).toEqual([]);

    const names = ["flex", "conteudo", "flex-estreito", "escondido", "tabindex", "interativo"];
    await expect(names.map((name) => [name, Math.round(scaleOf(at(name)) * 100) >= 80])).toEqual(
      names.map((name) => [name, true])
    );
    // Só para no Tab quem tem o que rolar, e nunca por cima do que o app escreveu.
    await expect(names.map((name) => `${name} ${at(name).getAttribute("tabindex")}`)).toEqual([
      "flex null",
      "conteudo null",
      "flex-estreito 0",
      "escondido 0",
      "tabindex -1",
      "interativo null"
    ]);
    at("flex-estreito").interactive = true;
    await expect(at("flex-estreito")).not.toHaveAttribute("tabindex");
    at("flex-estreito").interactive = false;
    await expect(at("flex-estreito")).toHaveAttribute("tabindex", "0");
    // Sem o atributo, ou com um valor que não é uma escala, o desenho volta a encolher até caber.
    for (const value of [null, "muito", "-1"]) {
      at("escondido").setAttribute("min-scale", "0.8");
      await expect(at("escondido")).toHaveAttribute("data-ark-scrolls");
      if (value === null) at("escondido").minScale = null;
      else at("escondido").setAttribute("min-scale", value);
      await expect(at("escondido")).not.toHaveAttribute("data-ark-scrolls");
      await expect(at("escondido")).not.toHaveAttribute("tabindex");
      await expect(at("escondido").querySelector("svg")).toHaveAttribute("viewBox", "0 0 900 440");
    }
    // Tirado da página, o elemento não leva a parada de Tab dele; de volta, ela também volta.
    const moved = at("flex-estreito");
    moved.remove();
    await expect(moved).not.toHaveAttribute("tabindex");
    box("flex-estreito").append(moved);
    await expect(moved).toHaveAttribute("tabindex", "0");
    at("tabindex").minScale = null;
    await expect(at("tabindex")).toHaveAttribute("tabindex", "-1");

    // As setas do teclado rolam o diagrama que recebeu o Tab.
    if (!("__vitest_browser__" in globalThis)) return;
    const { userEvent: keyboard } = await import("vitest/browser");
    moved.focus();
    moved.scrollLeft = 0;
    await keyboard.keyboard("{ArrowRight}");
    await waitFor(() => expect(moved.scrollLeft).toBeGreaterThan(0));
  }
};

// Para onde `follow-highlight` rola (teste): todos os nós do passo quando cabem juntos, senão o primeiro, com o caminho até
// o seguinte; nada quando já estão à vista; sem animação com movimento reduzido; e, num elemento com altura limitada,
// também na vertical.
export const FollowHighlight = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame(328);
    const el = createDiagramElement({ label: "Diagrama alto", lang: "pt", theme: "light", spec: TALL_SPEC });
    el.style.maxHeight = "240px";
    el.minScale = 0.8;
    el.followHighlight = true;
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const original = window.matchMedia;
    const jumps: unknown[] = [];
    const scrollBy = el.scrollBy.bind(el);
    el.scrollBy = ((options: ScrollToOptions) => {
      jumps.push(options.behavior);
      scrollBy({ ...options, behavior: "instant" });
    }) as typeof el.scrollBy;
    const seen = (...ids: string[]): boolean[] =>
      ids.map((id) => {
        const b = (node(el, id).querySelector(".ark-diagram__node-box") as Element).getBoundingClientRect();
        const v = el.getBoundingClientRect();
        return b.left >= v.left && b.right <= v.right && b.top >= v.top && b.bottom <= v.bottom;
      });

    await expect(seen("a", "f")).toEqual([true, false]);
    el.highlight = { nodes: ["e", "f"] };
    await expect(seen("e", "f")).toEqual([true, true]);
    // Longe demais um do outro: vale o primeiro da lista, encostado na borda oposta ao outro.
    const gaps = (id: string): number[] => {
      const b = (node(el, id).querySelector(".ark-diagram__ring--focus") as Element).getBoundingClientRect();
      const v = el.getBoundingClientRect();
      return [b.left - v.left, v.left + el.clientWidth - b.right].map(Math.round);
    };
    el.highlight = { nodes: ["d", "f"] };
    await expect(seen("d", "f")).toEqual([true, false]);
    await expect(Math.abs(gaps("d")[0])).toBeLessThanOrEqual(1);
    el.highlight = { nodes: ["f", "d"] };
    await expect(seen("d", "f")).toEqual([false, true]);
    await expect(Math.abs(gaps("f")[1])).toBeLessThanOrEqual(1);
    // O nó com falha conta, e sem nó nenhum vale a aresta.
    el.highlight = { failedNodes: ["c"] };
    await expect(seen("c")).toEqual([true]);
    el.highlight = { edges: ["ef"] };
    await expect(seen("c")).toEqual([false]);
    await expect(jumps.splice(0)).toEqual(["smooth", "smooth", "smooth", "smooth", "smooth"]);
    // Já à vista, um id que não existe, sem destaque: nada rola.
    const place = [el.scrollLeft, el.scrollTop];
    for (const highlight of [{ edges: ["ef"] }, { nodes: ["nenhum"] }, {}, null]) el.highlight = highlight;
    await expect([el.scrollLeft, el.scrollTop]).toEqual(place);
    await expect(jumps).toEqual([]);

    try {
      window.matchMedia = ((query: string) => {
        const list = original.call(window, query);
        if (!query.includes("prefers-reduced-motion")) return list;
        return Object.defineProperty(Object.create(list), "matches", { value: true });
      }) as typeof window.matchMedia;
      el.highlight = { nodes: ["a"] };
      await expect(jumps.splice(0)).toEqual(["instant"]);
    } finally {
      window.matchMedia = original;
    }

    // Sem o atributo o passo não rola nada; ligado depois, ele traz o passo que está na tela.
    el.followHighlight = false;
    el.highlight = { nodes: ["f"] };
    await expect(seen("a", "f")).toEqual([true, false]);
    el.followHighlight = true;
    await expect(seen("a", "f")).toEqual([false, true]);
    // O destaque que chega antes do desenho dele espera por ele.
    el.highlight = { nodes: ["novo"] };
    el.spec = { ...TALL_SPEC, nodes: [...TALL_SPEC.nodes, { id: "novo", label: "Novo", x: 20, y: 20 }] };
    await expect(seen("novo")).toEqual([true]);
    el.spec = TALL_SPEC;
    el.highlight = null;
  }
};

// Pontos de um `d` de linha (M x y L x y ...).
function pointsOf(d: string | null): Array<{ x: number; y: number }> {
  return Array.from((d ?? "").matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g), (m) => ({ x: Number(m[1]), y: Number(m[2]) }));
}

// O traçado inteiro de uma aresta (a faixa de seleção corre por ele sem o recuo da seta).
const fullPath = (root: ParentNode, id: string) =>
  pointsOf(edge(root, id).querySelector(".ark-diagram__edge-halo--selected")?.getAttribute("d") ?? null);

// Trechos que não são horizontais nem verticais, ou que têm comprimento zero.
function badSegments(points: Array<{ x: number; y: number }>): string[] {
  const bad: string[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    if (dx > 0.01 && dy > 0.01) bad.push(`diagonal ${i}`);
    if (dx <= 0.01 && dy <= 0.01) bad.push(`zero ${i}`);
  }
  return bad;
}

const ORTHOGONAL_SPEC: ArkDiagramSpec = {
  width: 1100,
  height: 640,
  nodes: [
    { id: "c", label: "Centro", x: 380, y: 200 },
    { id: "r", label: "Direita", x: 680, y: 200 },
    { id: "l", label: "Esquerda", x: 60, y: 200 },
    { id: "a", label: "Acima", x: 380, y: 40 },
    { id: "b", label: "Abaixo", x: 380, y: 380 },
    { id: "ne", label: "Nordeste", x: 680, y: 40 },
    { id: "nw", label: "Noroeste", x: 60, y: 40 },
    { id: "se", label: "Sudeste", x: 680, y: 380 },
    { id: "sw", label: "Sudoeste", x: 60, y: 380 },
    { id: "o", label: "Sobreposto", x: 430, y: 230, width: 100 },
    { id: "far", label: "Com rota", x: 680, y: 460, height: 40 },
    { id: "narrow", label: "Faixa estreita", x: 920, y: 250 },
    { id: "p1", label: "Perto 1", x: 60, y: 570, height: 40 },
    { id: "p2", label: "Perto 2", x: 210, y: 595, height: 40 }
  ],
  edges: [
    { id: "c-r", from: "c", to: "r", label: "direita" },
    { id: "c-l", from: "c", to: "l" },
    { id: "c-a", from: "c", to: "a" },
    { id: "c-b", from: "c", to: "b" },
    { id: "c-ne", from: "c", to: "ne", label: "diagonal" },
    { id: "c-nw", from: "c", to: "nw" },
    { id: "c-se", from: "c", to: "se" },
    { id: "c-sw", from: "c", to: "sw" },
    { id: "c-o", from: "c", to: "o" },
    {
      id: "rota",
      from: "l",
      to: "far",
      label: "rota",
      points: [
        [120, 470],
        [600, 500]
      ]
    },
    { id: "reta", from: "sw", to: "a", routing: "straight", dashed: true },
    { id: "r-narrow", from: "r", to: "narrow" },
    { id: "p1-p2", from: "p1", to: "p2" }
  ]
};

// Linhas com quinas em ângulo reto: `edge-routing="orthogonal"` no diagrama de exemplo. A rota "leitura" passa pelos
// pontos dados; as outras saem pelo lado que encara o destino.
export const Orthogonal = {
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Arquitetura da aplicação", lang: "pt", theme: "light" });
    el.setAttribute("edge-routing", "orthogonal");
    el.highlight = SAMPLE_STEPS[3];
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    for (const id of ["e1", "e2", "e3", "e4", "e5"])
      await expect({ id, bad: badSegments(fullPath(el, id)) }).toEqual({ id, bad: [] });
  }
};

// A matriz da rota ortogonal (teste): `edge-routing="orthogonal"` no diagrama e uma aresta com `routing` próprio por
// cima. Conferido pela propriedade (todo trecho horizontal ou vertical, nenhum de comprimento zero) em toda posição
// relativa: lados, diagonais, centros alinhados, caixas sobrepostas e com pontos de rota.
export const OrthogonalMatrix = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame(760);
    const el = createDiagramElement({
      label: "Linhas em ângulo reto",
      lang: "pt",
      theme: "light",
      spec: ORTHOGONAL_SPEC
    });
    el.setAttribute("edge-routing", "orthogonal");
    el.highlight = { edges: ["c-ne", "rota"] };
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const ids = ["c-r", "c-l", "c-a", "c-b", "c-ne", "c-nw", "c-se", "c-sw", "c-o", "rota", "r-narrow", "p1-p2"];
    const problems = ids.flatMap((id) => badSegments(fullPath(el, id)).map((p) => `${id}: ${p}`));
    await expect(problems).toEqual([]);
    // Com quina, o primeiro e o último trecho andam pelo menos 20 (ou a metade de um vão menor que 40) antes de virar.
    const box = (id: string) => {
      const n = (ORTHOGONAL_SPEC.nodes ?? []).find((node) => node.id === id) as {
        x: number;
        y: number;
        width?: number;
        height?: number;
      };
      return { x: n.x, y: n.y, w: n.width ?? 128, h: n.height ?? 56 };
    };
    const stubs: string[] = [];
    for (const id of ["c-ne", "c-nw", "c-se", "c-sw", "r-narrow", "p1-p2"]) {
      const spec = (ORTHOGONAL_SPEC.edges ?? []).find((e) => e.id === id) as { from: string; to: string };
      const [f, t] = [box(spec.from), box(spec.to)];
      const path = fullPath(el, id);
      const horizontal = Math.abs(path[0].y - path[1].y) < 0.01;
      const gap = horizontal
        ? Math.max(t.x - (f.x + f.w), f.x - (t.x + t.w))
        : Math.max(t.y - (f.y + f.h), f.y - (t.y + t.h));
      const min = Math.min(20, gap / 2) - 0.01;
      const length = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
      if (length(path[0], path[1]) < min) stubs.push(`${id}: primeira quina perto demais`);
      if (length(path[path.length - 2], path[path.length - 1]) < min) stubs.push(`${id}: última quina perto demais`);
    }
    await expect(stubs).toEqual([]);
    // Faixa estreita em comum (6 de 56): duas quinas, sem a reta colada à borda; a saída é o meio do lado.
    await expect(fullPath(el, "r-narrow")).toHaveLength(4);
    await expect(fullPath(el, "r-narrow")[0]).toEqual({ x: 808, y: 228 });
    // Vão de 22 (menor que 40): as quinas ficam no meio dele, a 11 de cada borda.
    await expect(fullPath(el, "p1-p2")[1].x).toBe(199);
    // A linha desenhada (com o recuo da seta) continua em ângulo reto.
    const linePoints = (id: string) =>
      pointsOf(edge(el, id).querySelector(".ark-diagram__edge-line")?.getAttribute("d") ?? null);
    await expect(ids.flatMap((id) => badSegments(linePoints(id)).map((p) => `${id}: ${p}`))).toEqual([]);
    // Centros alinhados: uma reta só, sem quina.
    await expect(fullPath(el, "c-r")).toHaveLength(2);
    await expect(fullPath(el, "c-a")).toHaveLength(2);
    // Diagonal: sai pelo lado e faz duas quinas.
    await expect(fullPath(el, "c-ne")).toHaveLength(4);
    // A rota passa pelos pontos dados.
    const route = fullPath(el, "rota");
    await expect(route.some((p) => p.x === 120 && p.y === 470)).toBe(true);
    await expect(route.some((p) => p.x === 600 && p.y === 500)).toBe(true);
    // A aresta com `routing: "straight"` fica reta, na diagonal, num diagrama ortogonal.
    await expect(fullPath(el, "reta")).toHaveLength(2);
    await expect(badSegments(fullPath(el, "reta"))).toEqual(["diagonal 1"]);

    // O contrário: diagrama reto (o padrão) e uma aresta ortogonal por conta própria.
    el.removeAttribute("edge-routing");
    await expect(badSegments(fullPath(el, "c-ne"))).toEqual(["diagonal 1"]);
    el.spec = {
      ...ORTHOGONAL_SPEC,
      edges: (ORTHOGONAL_SPEC.edges ?? []).map((e) => (e.id === "c-ne" ? { ...e, routing: "orthogonal" as const } : e))
    };
    await expect(badSegments(fullPath(el, "c-ne"))).toEqual([]);
    await expect(badSegments(fullPath(el, "c-nw"))).toEqual(["diagonal 1"]);
    el.spec = ORTHOGONAL_SPEC;
    el.setAttribute("edge-routing", "orthogonal");
  }
};

const EDGES_SPEC: ArkDiagramSpec = {
  ...SAMPLE_SPEC,
  edges: (SAMPLE_SPEC.edges ?? []).map((e) =>
    e.id === "e5"
      ? { ...e, selectable: false }
      : e.id === "e4"
        ? { ...e, selectable: true, description: "Porta do banco." }
        : e
  )
};

// Conexões clicáveis: com `interactive` e `selectable-edges`, cada aresta é um botão (a linha, com uma faixa larga de
// clique, e o rótulo dela). A seleção é uma só, de um nó ou de uma aresta, nos atributos `selected` e
// `selected-edge`; uma aresta do `spec` pode dizer o próprio `selectable`.
export const SelectableEdges = {
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({
      label: "Arquitetura da aplicação",
      interactive: true,
      lang: "pt",
      theme: "light",
      spec: EDGES_SPEC
    });
    el.setAttribute("selectable-edges", "");
    el.setAttribute("edge-routing", "orthogonal");
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const canvas = within(canvasElement);
    const selects: Array<string> = [];
    const hovers: Array<string> = [];
    el.addEventListener("ark-select", (event) => {
      const { id, kind } = (event as CustomEvent<{ id: string | null; kind: string | null }>).detail;
      selects.push(`${kind}:${id}`);
    });
    el.addEventListener("ark-hover", (event) => {
      const { id, kind } = (event as CustomEvent<{ id: string | null; kind: string | null }>).detail;
      hovers.push(`${kind}:${id}`);
    });

    const e3 = canvas.getByRole("button", { name: "Balanceador para Aplicação: :8080" });
    await expect(e3).toBe(edge(el, "e3"));
    await expect(e3).toHaveAttribute("aria-pressed", "false");
    await expect(
      canvas.getByRole("button", { name: "Aplicação para Banco de dados: :5432" })
    ).toHaveAccessibleDescription("Porta do banco.");
    // A aresta com `selectable: false` não é botão.
    await expect(canvas.queryByRole("button", { name: /leitura/ })).toBeNull();
    await expect(edge(el, "e5")).toHaveAttribute("aria-hidden", "true");

    // Clique na faixa da linha: seleciona a aresta, grava `selected-edge` e tira `selected`.
    el.selected = "app";
    await userEvent.click(edge(el, "e3").querySelector(".ark-diagram__edge-hit") as Element);
    await expect(selects).toEqual(["edge:e3"]);
    await expect(el).toHaveAttribute("selected-edge", "e3");
    await expect(el).not.toHaveAttribute("selected");
    await expect(e3).toHaveAttribute("aria-pressed", "true");
    await expect(node(el, "app")).toHaveAttribute("aria-pressed", "false");
    const selectedHalo = edge(el, "e3").querySelector(".ark-diagram__edge-halo--selected") as Element;
    await expect(getComputedStyle(selectedHalo).visibility).toBe("visible");
    await expect(hovers.at(-1)).toBe("edge:e3");
    await userEvent.unhover(edge(el, "e3").querySelector(".ark-diagram__edge-hit") as Element);

    // Clique no rótulo: é da aresta.
    await userEvent.click(el.querySelector('[data-ark="diagram-edge-label"][data-id="e1"]') as Element);
    await expect(selects.at(-1)).toBe("edge:e1");
    // Clique num nó: a seleção passa para ele.
    await userEvent.click(node(el, "db"));
    await expect(selects.at(-1)).toBe("node:db");
    await expect(el).toHaveAttribute("selected", "db");
    await expect(el).not.toHaveAttribute("selected-edge");

    // Teclado: as setas também chegam às arestas (pelo meio do trajeto), com o foco visível na linha.
    await expect(el.focusNode("lb")).toBe(true);
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(edge(el, "e3"));
    const focusHalo = edge(el, "e3").querySelector(".ark-diagram__edge-halo--focus") as Element;
    await waitFor(() => expect(getComputedStyle(focusHalo).visibility).toBe("visible"));
    await userEvent.keyboard("{Enter}");
    await expect(selects.at(-1)).toBe("edge:e3");
    await userEvent.keyboard("{Escape}");
    await expect(selects.at(-1)).toBe("edge:null");
    await expect(el).not.toHaveAttribute("selected-edge");
    // End vai ao último item: as arestas vêm depois dos nós.
    await userEvent.keyboard("{End}");
    await expect(document.activeElement).toBe(edge(el, "e4"));

    // O ponto animado não toma o clique.
    el.highlight = SAMPLE_STEPS[3];
    const dot = el.querySelector('[data-ark="diagram-flow"]') as Element;
    await expect(getComputedStyle(dot).pointerEvents).toBe("none");

    // Pelo app, sem evento: `selectedEdge` seleciona a aresta e tira o nó.
    const count = selects.length;
    el.selected = "app";
    el.selectedEdge = "e2";
    await expect(el).not.toHaveAttribute("selected");
    await expect(edge(el, "e2")).toHaveAttribute("aria-pressed", "true");
    await expect(selects).toHaveLength(count);
    await expect(el.focusEdge("e5")).toBe(false);

    // Sem `selectable-edges`, só a aresta que diz `selectable: true` continua botão.
    el.removeAttribute("selectable-edges");
    await expect(canvas.queryByRole("button", { name: "Balanceador para Aplicação: :8080" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Aplicação para Banco de dados: :5432" })).toBeInTheDocument();
    el.setAttribute("selectable-edges", "");
    el.highlight = null;
  }
};

// Três serviços ligados a três bancos: as arestas se cruzam no meio, no mesmo ponto.
const CROSSED_SPEC: ArkDiagramSpec = {
  width: 640,
  height: 330,
  nodes: [1, 2, 3].flatMap((row) => [
    { id: `s${row}`, label: `Serviço ${row}`, x: 20, y: 110 * row - 90 },
    { id: `b${row}`, label: `Banco ${row}`, x: 490, y: 110 * row - 90 }
  ]),
  edges: [1, 2, 3].flatMap((from) => [1, 2, 3].map((to) => ({ id: `s${from}-b${to}`, from: `s${from}`, to: `b${to}` })))
};

// Estados com ida e volta entre os mesmos nós: uma linha em cima da outra.
const ROUND_TRIP_SPEC: ArkDiagramSpec = {
  width: 640,
  height: 100,
  nodes: [
    { id: "draft", label: "Rascunho", x: 20, y: 22 },
    { id: "review", label: "Revisão", x: 256, y: 22 },
    { id: "live", label: "Publicado", x: 490, y: 22 }
  ],
  edges: [
    { id: "send", from: "draft", to: "review" },
    { id: "return", from: "review", to: "draft" },
    { id: "approve", from: "review", to: "live" },
    { id: "reopen", from: "live", to: "review" }
  ]
};

// Pelas setas se chega a todo item, também às arestas que têm o meio no mesmo ponto.
export const ArrowsReachEveryItem = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame(640);
    for (const [label, spec] of [
      ["Serviços e bancos", CROSSED_SPEC],
      ["Estados", ROUND_TRIP_SPEC]
    ] as const) {
      const el = createDiagramElement({ label, interactive: true, lang: "pt", theme: "light", spec });
      el.selectableEdges = true;
      wrap.append(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const el of Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[]) {
      const all = Array.from(el.querySelectorAll<SVGGElement>('[role="button"]'));
      const reached = new Set([all[0]]);
      for (const item of reached) {
        for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) {
          item.focus();
          await userEvent.keyboard(`{${key}}`);
          reached.add(document.activeElement as SVGGElement);
        }
      }
      const missed = all.filter((item) => !reached.has(item)).map((item) => item.getAttribute("data-id"));
      await expect({ name: el.getAttribute("aria-label"), missed }).toEqual({
        name: el.getAttribute("aria-label"),
        missed: []
      });
    }
  }
};

// Sem `interactive`, nada é clicável; a aresta de `selected-edge` aparece marcada e entra na descrição.
export const SelectedEdgeWithoutInteractive = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Rede", lang: "pt", theme: "light" });
    el.setAttribute("selectable-edges", "");
    el.selectedEdge = "e3";
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    await expect(edge(el, "e3")).not.toHaveAttribute("role");
    await expect(
      getComputedStyle(edge(el, "e3").querySelector(".ark-diagram__edge-halo--selected") as Element).visibility
    ).toBe("visible");
    await expect(el).toHaveAccessibleDescription(/Balanceador para Aplicação: :8080, selecionado/);
  }
};

// Um HTML que já chega com `selected` e `selected-edge`, em qualquer ordem: a seleção é uma só, e a aresta vence.
export const SelectionAttributes = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    wrap.innerHTML =
      '<ark-diagram aria-label="A" lang="pt" interactive selectable-edges selected="app" selected-edge="e3"></ark-diagram>' +
      '<ark-diagram aria-label="B" lang="pt" interactive selectable-edges selected-edge="e3" selected="app"></ark-diagram>';
    for (const el of Array.from(wrap.querySelectorAll("ark-diagram"))) (el as ArkDiagram).spec = SAMPLE_SPEC;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const el of Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[]) {
      const name = el.getAttribute("aria-label");
      await expect({ name, selected: el.selected, edge: el.selectedEdge }).toEqual({
        name,
        selected: null,
        edge: "e3"
      });
      await expect(edge(el, "e3")).toHaveAttribute("aria-pressed", "true");
      await expect(node(el, "app")).toHaveAttribute("aria-pressed", "false");
    }
  }
};

// Cor de qualquer sintaxe CSS (os tokens são oklch) em RGB, pelo canvas.
function rgbOf(color: string): [number, number, number] {
  const ctx = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

function contrast(a: [number, number, number], b: [number, number, number]): number {
  const lum = ([r, g, bl]: [number, number, number]) => {
    const c = [r, g, bl].map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// A moldura da aresta selecionada é opaca, na cor do anel: pelo menos 3:1 contra a superfície nos dois temas (WCAG
// 1.4.11), como o anel do nó.
export const SelectedEdgeContrast = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:12px;width:min(760px,92vw)";
    for (const theme of ["light", "dark"]) {
      const box = document.createElement("div");
      box.style.cssText = `padding:8px;color-scheme:${theme}`;
      const el = createDiagramElement({ label: `Tema ${theme}`, lang: "pt", theme });
      el.selectedEdge = "e3";
      box.append(el);
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const el of Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[]) {
      const casing = getComputedStyle(edge(el, "e3").querySelector(".ark-diagram__edge-halo--selected") as Element);
      await expect(casing.visibility).toBe("visible");
      await expect(casing.opacity).toBe("1");
      const surface = getComputedStyle(node(el, "app").querySelector(".ark-diagram__node-box") as Element).fill;
      const ratio = contrast(rgbOf(casing.stroke), rgbOf(surface));
      await expect({
        theme: el.getAttribute("theme"),
        ok: ratio >= 3,
        ratio: Math.round(ratio * 100) / 100
      }).toMatchObject({
        ok: true
      });
    }
  }
};

// O rótulo da zona contra o fundo dele: o de cada zona é translúcido, e o das zonas em volta soma. Pelo menos 4,5:1 (WCAG
// 1.4.3) até o quarto nível, nos dois temas; o axe não mede texto de dentro do SVG.
export const ZoneLabelContrast = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:12px;width:min(640px,92vw)";
    for (const theme of ["light", "dark"]) {
      const box = document.createElement("div");
      box.style.cssText = `padding:8px;color-scheme:${theme};background:var(--ark-color-surface)`;
      const zones = [undefined, "secondary"].flatMap((category, side) =>
        [1, 2, 3, 4].map((level) => ({
          id: `${category ?? "none"}-${level}`,
          label: `Nível ${level}`,
          x: 310 * side + 10 * level,
          y: 30 * level - 20,
          width: 310 - 20 * level,
          height: 260 - 40 * level,
          parent: level > 1 ? `${category ?? "none"}-${level - 1}` : undefined,
          category
        }))
      );
      box.append(
        createDiagramElement({
          label: `Tema ${theme}`,
          lang: "pt",
          theme,
          spec: { width: 640, height: 240, zones, nodes: [] }
        })
      );
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const ctx = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true
    }) as CanvasRenderingContext2D;
    const low: string[] = [];
    for (const el of Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[]) {
      for (const zone of el.spec?.zones ?? []) {
        // A superfície e, por cima dela, o fundo de cada zona, da de fora à do rótulo.
        const [group, level] = zone.id.split("-");
        const view = (n: number) => el.querySelector(`[data-ark="diagram-zone"][data-id="${group}-${n}"]`) as Element;
        const layers = [getComputedStyle(el.parentElement as Element).backgroundColor];
        for (let n = 1; n <= Number(level); n++)
          layers.push(getComputedStyle(view(n).querySelector(".ark-diagram__zone-box") as Element).fill);
        for (const layer of layers) {
          ctx.fillStyle = layer;
          ctx.fillRect(0, 0, 1, 1);
        }
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        const label = getComputedStyle(view(Number(level)).querySelector(".ark-diagram__zone-label") as Element).fill;
        const ratio = contrast(rgbOf(label), [r, g, b]);
        if (ratio < 4.5) low.push(`${el.getAttribute("theme")} ${zone.id}: ${ratio.toFixed(2)}`);
      }
    }
    await expect(low).toEqual([]);
  }
};

// Um `spec` sem `parent` nem `zone`, com as zonas em qualquer ordem: `inferDiagramZones` lê a hierarquia nas caixas, e o
// desenho e o texto ficam iguais aos de quem a declara. Sem ela, a zona de fora listada por último cobre as outras, e o
// leitor de tela não ouve onde cada nó está.
export const InferredZones = {
  render: () => {
    const wrap = frame();
    const { zones = [], nodes } = SAMPLE_SPEC;
    const spec = {
      ...SAMPLE_SPEC,
      zones: zones.map(({ parent, ...zone }) => zone).reverse(),
      nodes: nodes.map(({ zone, ...item }) => item)
    };
    wrap.append(
      createDiagramElement({
        label: "Hierarquia pelas caixas",
        lang: "pt",
        theme: "light",
        spec: inferDiagramZones(spec)
      })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const parents = (spec: ArkDiagramSpec | null) =>
      Object.fromEntries((spec?.zones ?? []).map((zone) => [zone.id, zone.parent]));
    const places = (spec: ArkDiagramSpec | null) =>
      Object.fromEntries((spec?.nodes ?? []).map((item) => [item.id, item.zone]));
    await expect(parents(el.spec)).toEqual(parents(SAMPLE_SPEC));
    await expect(places(el.spec)).toEqual(places(SAMPLE_SPEC));
    await expect(el).toHaveAccessibleDescription(
      /Banco de dados, Réplica em espera, em Sub-rede privada, Rede principal/
    );

    // O declarado vence, e um texto vazio deixa o nó fora. Zonas que só se cruzam não têm mãe, e nem o nó que passa da
    // borda. Entre caixas iguais, a de dentro é a listada depois. O `spec` do app fica como está.
    const box = { x: 0, y: 0, width: 300, height: 200 };
    const given: ArkDiagramSpec = {
      width: 800,
      height: 400,
      zones: [
        { id: "fora", label: "Fora", ...box },
        { id: "igual", label: "Igual", ...box },
        { id: "cruza", label: "Cruza", ...box, x: 250 },
        { id: "dito", label: "Dito", ...box, x: 10, y: 10, width: 200, height: 100, parent: "cruza" }
      ],
      nodes: [
        { id: "dentro", label: "Dentro", x: 20, y: 20 },
        { id: "padrao", label: "Do tamanho padrão", x: 100, y: 20 },
        { id: "solto", label: "Solto", x: 20, y: 20, zone: "" },
        { id: "declarado", label: "Declarado", x: 20, y: 20, zone: "fora" }
      ]
    };
    const copy = structuredClone(given);
    const inferred = inferDiagramZones(given);
    await expect(parents(inferred)).toEqual({ fora: undefined, igual: "fora", cruza: undefined, dito: "cruza" });
    await expect(places(inferred)).toEqual({ dentro: "dito", padrao: "igual", solto: "", declarado: "fora" });
    await expect(given).toEqual(copy);
    // Dado de autor: o que falta ou não serve não derruba o resto, como no elemento.
    const broken = { width: 10, height: 10, zones: [null, { id: "x" }], nodes: [null, { id: "n", x: "1" }] };
    await expect(inferDiagramZones(broken as unknown as ArkDiagramSpec).nodes).toHaveLength(1);
    await expect(inferDiagramZones({ width: 10, height: 10 } as ArkDiagramSpec).nodes).toEqual([]);
  }
};

// Esc dentro de um ark-dialog: com um nó selecionado o primeiro Esc limpa a seleção e o dialog continua aberto; o
// segundo fecha o dialog.
export const EscapeInsideDialog = {
  tags: ["!autodocs"],
  render: () => {
    const dialog = document.createElement("ark-dialog");
    dialog.setAttribute("label", "Arquitetura");
    dialog.setAttribute("size", "lg");
    const el = createDiagramElement({ label: "Arquitetura da aplicação", interactive: true, lang: "pt" });
    el.selected = "app";
    dialog.append(el);
    return dialog;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = canvasElement.querySelector("ark-dialog") as HTMLElement & { show(): void; open: boolean };
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    dialog.show();
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(true));
    // O foco inicial do dialog cai na parada de Tab do diagrama, que é o nó selecionado.
    await waitFor(() => expect(document.activeElement).toBe(node(el, "app")));
    await userEvent.keyboard("{Escape}");
    await expect(el).not.toHaveAttribute("selected");
    await expect(dialog.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog.open).toBe(false));
    // O axe da story roda depois do play: espera a animação de saída, que esmaece o título.
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(false));
  }
};

// Cores por categoria: o nome da categoria é do app, a cor vem da variável `--ark-diagram-category-<nome>` que ele
// define (com `light-dark()` para os dois temas); os sete intents já funcionam sem CSS.
export const Categories = {
  render: () => {
    const wrap = frame(640);
    wrap.style.setProperty("--ark-diagram-category-rede", "light-dark(#7c3aed, #a78bfa)");
    wrap.style.setProperty("--ark-diagram-category-dados", "light-dark(#be185d, #f472b6)");
    const el = createDiagramElement({
      label: "Categorias",
      lang: "pt",
      theme: "light",
      spec: {
        width: 640,
        height: 230,
        zones: [{ id: "z", label: "Rede (categoria do app)", x: 10, y: 10, width: 620, height: 210, category: "rede" }],
        nodes: [
          { id: "a", label: "Serviço", sublabel: "category: primary", x: 40, y: 60, width: 170, category: "primary" },
          { id: "b", label: "Fila", sublabel: "category: warning", x: 240, y: 60, width: 170, category: "warning" },
          { id: "c", label: "Armazém", sublabel: "category: dados", x: 440, y: 60, width: 170, category: "dados" },
          { id: "d", label: "Sem categoria", sublabel: "cor neutra", x: 240, y: 150, width: 170 }
        ],
        edges: [
          { id: "ab", from: "a", to: "b", category: "primary" },
          { id: "bc", from: "b", to: "c", category: "dados", direction: "both" },
          { id: "bd", from: "b", to: "d", direction: "none" }
        ]
      }
    });
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const stripe = (id: string) =>
      getComputedStyle(node(el, id).querySelector(".ark-diagram__node-stripe") as Element).fill;
    // A categoria do app pega a cor da variável dele; o intent, a do token; sem categoria, a neutra.
    await expect(stripe("c")).toBe("rgb(190, 24, 93)");
    await expect(stripe("a")).not.toBe(stripe("d"));
    await expect(node(el, "c")).toHaveAttribute("data-category", "dados");
    // Duas pontas no "both", nenhuma no "none".
    await expect(edge(el, "bc").querySelectorAll(".ark-diagram__edge-head")).toHaveLength(2);
    await expect(edge(el, "bd").querySelectorAll(".ark-diagram__edge-head")).toHaveLength(0);
  }
};

// O traço e o rótulo das zonas por variáveis: `--ark-diagram-zone-dash` (`none` é uma linha contínua) e
// `--ark-diagram-zone-fg`, para todas ou, pelo `data-category`, para as de uma categoria. A zona acesa fica contínua.
export const ZoneOutline = {
  render: () => {
    const wrap = frame(640);
    const style = document.createElement("style");
    style.textContent = `
      ark-diagram { --ark-diagram-zone-dash: none; }
      ark-diagram [data-ark="diagram-zone"][data-category="info"] {
        --ark-diagram-zone-dash: 2 3;
        --ark-diagram-zone-fg: var(--ark-color-info);
      }`;
    const el = createDiagramElement({
      label: "Traço das zonas",
      lang: "pt",
      theme: "light",
      spec: {
        width: 640,
        height: 160,
        zones: [
          { id: "a", label: "Linha contínua", x: 10, y: 10, width: 300, height: 140 },
          { id: "b", label: "Pontilhada, com a cor dela", x: 330, y: 10, width: 300, height: 140, category: "info" }
        ],
        nodes: [
          { id: "n1", label: "Serviço", x: 90, y: 60, zone: "a" },
          { id: "n2", label: "Fila", x: 410, y: 60, zone: "b" }
        ]
      }
    });
    wrap.append(style, el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const part = (id: string, name: string): CSSStyleDeclaration =>
      getComputedStyle(el.querySelector(`[data-ark="diagram-zone"][data-id="${id}"] .ark-diagram__${name}`) as Element);
    const dashes = (): string[] =>
      ["a", "b"].map((id) => part(id, "zone-box").strokeDasharray.replace(/px|,/g, "").replace(/\s+/g, " "));
    await expect(dashes()).toEqual(["none", "2 3"]);
    await expect(part("a", "zone-label").fill).not.toBe(part("b", "zone-label").fill);
    el.highlight = { zones: ["b"] };
    await expect(dashes()).toEqual(["none", "none"]);
    el.highlight = null;
    // Sem as variáveis, o tracejado de sempre.
    const style = canvasElement.querySelector("style") as HTMLStyleElement;
    const css = style.textContent;
    style.textContent = "";
    await expect(dashes()).toEqual(["5 4", "5 4"]);
    await expect(part("a", "zone-label").fill).toBe(part("b", "zone-label").fill);
    style.textContent = css;
  }
};

// A faixa do nó e a borda da zona de cada intent contra o fundo: pelo menos 3:1 (WCAG 1.4.11) nos dois temas. O amarelo
// do `warning` tinha 1,9:1 no claro.
export const CategoryContrast = {
  tags: ["!autodocs"],
  render: () => {
    const intents = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"];
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:12px;width:min(760px,92vw)";
    for (const theme of ["light", "dark"]) {
      const box = document.createElement("div");
      box.style.cssText = `padding:8px;color-scheme:${theme};background:var(--ark-color-surface)`;
      const place = (index: number) => ({ x: 10 + 180 * (index % 4), y: 10 + 130 * Math.floor(index / 4) });
      const zones = intents.map((category, index) => ({
        id: `z-${category}`,
        label: category,
        ...place(index),
        width: 170,
        height: 120,
        category
      }));
      const nodes = zones.map(({ category, x, y }) => ({
        id: category,
        label: category,
        x: x + 15,
        y: y + 40,
        category
      }));
      box.append(
        createDiagramElement({
          label: `Tema ${theme}`,
          lang: "pt",
          theme,
          spec: { width: 740, height: 270, zones, nodes }
        })
      );
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const low: string[] = [];
    for (const el of Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[]) {
      const page = getComputedStyle(el.parentElement as Element).backgroundColor;
      for (const { id } of el.spec?.nodes ?? []) {
        const zone = el.querySelector(`[data-ark="diagram-zone"][data-id="z-${id}"] .ark-diagram__zone-box`) as Element;
        const part = (name: string): CSSStyleDeclaration =>
          getComputedStyle(node(el, id).querySelector(`.ark-diagram__${name}`) as Element);
        const pairs = {
          faixa: contrast(rgbOf(part("node-stripe").fill), rgbOf(part("node-box").fill)),
          borda: contrast(rgbOf(getComputedStyle(zone).stroke), rgbOf(page))
        };
        for (const [where, ratio] of Object.entries(pairs))
          if (ratio < 3) low.push(`${el.getAttribute("theme")}, ${where} de ${id}: ${ratio.toFixed(2)}`);
      }
    }
    await expect(low).toEqual([]);
  }
};

// Os dois temas lado a lado: `theme` fixa o lado no próprio diagrama, sem depender da página.
export const Themes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:16px;width:min(760px,92vw)";
    for (const theme of ["light", "dark"]) {
      const box = document.createElement("div");
      box.style.cssText = `padding:12px;border-radius:12px;color-scheme:${theme};background:${theme === "dark" ? "#0f172a" : "#ffffff"}`;
      box.append(createDiagramElement({ label: `Tema ${theme}`, lang: "pt", theme, highlight: SAMPLE_STEPS[3] }));
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [light, dark] = Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[];
    await expect(light.resolvedTheme).toBe("light");
    await expect(dark.resolvedTheme).toBe("dark");
    const fill = (el: ArkDiagram) =>
      getComputedStyle(node(el, "app").querySelector(".ark-diagram__node-box") as Element).fill;
    await expect(fill(light)).not.toBe(fill(dark));
  }
};

// Movimento reduzido: nenhum ponto anda nas arestas acesas, e ele volta quando a preferência muda. `no-flow` desliga
// o ponto de propósito.
export const ReducedMotion = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    wrap.append(
      createDiagramElement({ label: "Movimento reduzido", lang: "pt", theme: "light", highlight: SAMPLE_STEPS[1] })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const flows = () => el.querySelectorAll('[data-ark="diagram-flow"]').length;
    await expect(flows()).toBe(1);

    el.setAttribute("no-flow", "");
    await expect(flows()).toBe(0);
    el.removeAttribute("no-flow");
    await expect(flows()).toBe(1);

    // A duração zerada (o que o app faz para desligar por CSS) também tira o ponto.
    el.style.setProperty("--ark-diagram-flow-duration", "0ms");
    el.highlight = { ...SAMPLE_STEPS[1] };
    await expect(flows()).toBe(0);
    el.style.removeProperty("--ark-diagram-flow-duration");

    const original = window.matchMedia;
    try {
      window.matchMedia = ((query: string) => {
        const list = original.call(window, query);
        if (!query.includes("prefers-reduced-motion")) return list;
        return Object.defineProperty(Object.create(list), "matches", { value: true });
      }) as typeof window.matchMedia;
      el.highlight = { ...SAMPLE_STEPS[1] };
      await expect(flows()).toBe(0);
    } finally {
      window.matchMedia = original;
    }
    el.highlight = { ...SAMPLE_STEPS[1] };
    await expect(flows()).toBe(1);
  }
};

// O `spec` é dado de autor: texto entra como texto, ícone só com URL de imagem permitida, categoria filtrada, e o que
// não tem geometria ou referência válida fica de fora sem derrubar o resto.
export const UntrustedSpec = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame(640);
    const pixel =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='10' fill='%2316a34a'/%3E%3C/svg%3E";
    wrap.append(
      createDiagramElement({
        label: "Entrada não confiável",
        lang: "pt",
        theme: "light",
        spec: {
          width: 640,
          height: 200,
          nodes: [
            {
              id: "html",
              label: '<img src=x onerror="alert(1)">',
              x: 20,
              y: 20,
              width: 200,
              icon: "javascript:alert(1)"
            },
            {
              id: "ok",
              label: "Com ícone",
              x: 240,
              y: 20,
              width: 180,
              icon: pixel,
              category: "red;}body{display:none"
            },
            {
              id: "rel",
              label: "Ícone relativo",
              x: 440,
              y: 20,
              width: 180,
              icon: "/favicon.svg",
              category: "constructor"
            },
            { id: "nan", label: "Sem posição", x: Number.NaN, y: 10 },
            { id: "ok", label: "Id repetido", x: 20, y: 120 }
          ] as ArkDiagramSpec["nodes"],
          edges: [
            { id: "x", from: "html", to: "ok" },
            { id: "y", from: "html", to: "fantasma" }
          ]
        }
      })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    await expect(el.querySelector("img")).toBeNull();
    await expect(node(el, "html").querySelector("text")?.textContent).toContain("<img");
    await expect(node(el, "html").querySelector("image")).toBeNull();
    await expect(node(el, "ok").querySelector("image")?.getAttribute("href")).toMatch(/^data:image\/svg\+xml/);
    await expect(node(el, "rel").querySelector("image")?.getAttribute("href")).toBe("/favicon.svg");
    await expect(node(el, "ok")).toHaveAttribute("data-category", "redbodydisplaynone");
    // Um nome que todo objeto do JS traz é uma categoria sem cor própria: fica na neutra, como a falta de categoria.
    const stripe = (id: string) => getComputedStyle(node(el, id).querySelector(".ark-diagram__node-stripe")!).fill;
    await expect(node(el, "rel")).toHaveAttribute("data-category", "constructor");
    await expect(stripe("rel")).toBe(stripe("html"));
    await expect(node(el, "nan")).toBeNull();
    await expect(el.querySelectorAll('[data-ark="diagram-node"][data-id="ok"]')).toHaveLength(1);
    await expect(edge(el, "x")).not.toBeNull();
    await expect(edge(el, "y")).toBeNull();
  }
};

// Rótulo comprido: cortado com reticências para caber, também com espaços em dobro (o SVG os desenha como um só); o
// texto inteiro fica na dica (`<title>`) sem `interactive` e no nome do botão com ele.
export const LongLabels = {
  render: () => {
    const wrap = frame(520);
    const spec: ArkDiagramSpec = {
      width: 520,
      height: 200,
      nodes: [
        {
          id: "long",
          label: "Serviço de processamento de pagamentos recorrentes",
          sublabel: "Fila de mensagens com reprocessamento automático",
          x: 20,
          y: 30,
          width: 200
        },
        { id: "short", label: "Curto", x: 300, y: 30, width: 200 },
        { id: "spaces", label: "Fila  de   mensagens  com  reprocessamento", x: 20, y: 120, width: 200 }
      ],
      edges: [{ id: "e", from: "long", to: "short", label: "eventos" }]
    };
    wrap.append(createDiagramElement({ label: "Rótulos compridos", lang: "pt", theme: "light", spec }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const label = node(el, "long").querySelector(".ark-diagram__node-label") as SVGTextElement;
    // O `<title>` da dica fica dentro do `<text>`: o texto desenhado é o primeiro nó.
    await waitFor(() => expect(label.firstChild?.textContent?.endsWith("…")).toBe(true));
    await expect(label.getComputedTextLength()).toBeLessThanOrEqual(200 - 24);
    await expect(label.querySelector("title")?.textContent).toBe("Serviço de processamento de pagamentos recorrentes");
    await expect(node(el, "short").querySelector(".ark-diagram__node-label")?.textContent).toBe("Curto");
    const spaces = node(el, "spaces").querySelector(".ark-diagram__node-label") as SVGTextElement;
    await expect(spaces.firstChild?.textContent).toMatch(/^Fila de mensagens .*…$/);
    await expect(spaces.getComputedTextLength()).toBeLessThanOrEqual(200 - 24);
    await expect(spaces.querySelector("title")?.textContent).toBe("Fila de mensagens com reprocessamento");

    el.setAttribute("interactive", "");
    await expect(
      within(canvasElement).getByRole("button", {
        name: "Serviço de processamento de pagamentos recorrentes, Fila de mensagens com reprocessamento automático"
      })
    ).toBeInTheDocument();
    await expect(node(el, "long").querySelector("title")).toBeNull();
    el.removeAttribute("interactive");
  }
};

/** As linhas de um rótulo, na ordem do desenho, sem a dica do texto inteiro. */
const rowsOf = (el: ArkDiagram, id: string): string[] =>
  Array.from((node(el, id).querySelector(".ark-diagram__node-label") as Element).childNodes)
    .filter((child) => child.nodeName !== "title")
    .map((child) => child.textContent ?? "");

// Com `label-lines`, o rótulo quebra em mais de uma linha antes de ser cortado: no toque, o nome cortado não aparece em
// lugar nenhum. A quebra é num espaço, depois de um hífen ou no meio de uma palavra maior que a linha, e só acontece
// onde a altura do nó dá.
export const WrappedLabels = {
  render: () => {
    const wrap = frame(620);
    const place = (index: number) => ({ x: 20 + 200 * (index % 3), y: 20 + 80 * Math.floor(index / 3), width: 180 });
    const spec: ArkDiagramSpec = {
      width: 620,
      height: 180,
      nodes: [
        { id: "words", label: "Pagamentos das assinaturas", sublabel: "3 instâncias" },
        { id: "hyphens", label: "gateway-de-pagamentos-web" },
        { id: "word", label: "Anticonstitucionalissimamente" },
        { id: "cut", label: "Processamento de pagamentos recorrentes com reprocessamento automático" },
        { id: "low", label: "Pagamentos das assinaturas", height: 30 },
        { id: "short", label: "Curto", sublabel: "Uma linha só" }
      ].map((item, index) => ({ ...item, ...place(index) }))
    };
    const el = createDiagramElement({ label: "Rótulos em duas linhas", lang: "pt", theme: "light", spec });
    el.setAttribute("label-lines", "2");
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const labelOf = (id: string) => node(el, id).querySelector(".ark-diagram__node-label") as SVGTextElement;
    await waitFor(() => expect(rowsOf(el, "words")).toHaveLength(2));
    // O nome inteiro, em duas linhas que cabem no nó.
    for (const [id, name, end] of [
      ["words", "Pagamentos das assinaturas", " "],
      ["hyphens", "gateway-de-pagamentos-web", "-"],
      ["word", "Anticonstitucionalissimamente", ""]
    ]) {
      const rows = rowsOf(el, id);
      await expect(rows).toHaveLength(2);
      await expect(rows.join("")).toBe(name);
      await expect(rows[0].endsWith(end)).toBe(true);
      await expect(labelOf(id).querySelector("title")).toBeNull();
    }
    // O que não cabe em duas linhas é cortado na segunda, com o texto inteiro na dica.
    const cut = rowsOf(el, "cut");
    await expect(cut).toHaveLength(2);
    await expect(cut[1].endsWith("…")).toBe(true);
    await expect(labelOf("cut").querySelector("title")?.textContent).toMatch(/reprocessamento automático$/);
    await expect(rowsOf(el, "short")).toEqual(["Curto"]);
    // Sem altura para duas linhas, vale uma só.
    await expect(rowsOf(el, "low")).toEqual([expect.stringMatching(/…$/)]);
    // Nenhum texto sai da caixa do nó.
    const out: string[] = [];
    for (const { id } of el.spec?.nodes ?? []) {
      const box = (node(el, id).querySelector(".ark-diagram__node-box") as SVGRectElement).getBBox();
      for (const text of Array.from(node(el, id).querySelectorAll("text"))) {
        const t = text.getBBox();
        const past = Math.max(box.y - t.y, t.y + t.height - box.y - box.height, t.x + t.width - box.x - box.width);
        if (past > 0) out.push(`${id}: ${past.toFixed(1)}`);
      }
    }
    await expect(out).toEqual([]);

    // Sem o atributo, uma linha, na altura de sempre; o segundo texto acompanha.
    const heights = () =>
      Array.from(node(el, "words").querySelectorAll("text")).map((text) => Number(text.getAttribute("y")));
    await expect(heights()).toEqual([37.5, 67.5]);
    el.labelLines = null;
    await expect(rowsOf(el, "words")).toEqual([expect.stringMatching(/…$/)]);
    await expect(heights()).toEqual([45, 60]);
    el.labelLines = 2;
  }
};

// O selo de texto do nó, no lugar do ícone: até 4 caracteres na cor da categoria, que segue o tema, ao contrário de uma
// imagem. É enfeite: o que ele diz e importa vai no rótulo ou na segunda linha.
export const NodeTags = {
  render: () => {
    const wrap = frame(640);
    const icon =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='10' fill='%230369a1'/%3E%3C/svg%3E";
    const spec: ArkDiagramSpec = {
      width: 640,
      height: 90,
      nodes: [
        { id: "lb", label: "Entrada", sublabel: "Balanceador", x: 10, y: 15, tag: "ALB", category: "primary" },
        { id: "app", label: "Pedidos", sublabel: "Contêineres", x: 170, y: 15, tag: "ECS", category: "info", icon },
        { id: "db", label: "Dados", sublabel: "PostgreSQL", x: 330, y: 15, tag: "Postgres", category: "success" },
        { id: "cdn", label: "Imagens", x: 490, y: 15, icon }
      ],
      edges: [
        { id: "e1", from: "lb", to: "app" },
        { id: "e2", from: "app", to: "db" }
      ]
    };
    wrap.append(createDiagramElement({ label: "Selos", lang: "pt", theme: "light", spec }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const tag = (id: string) => node(el, id).querySelector('[data-ark="diagram-node-tag"]') as SVGGElement;
    // Vence o ícone, para no quarto caractere, e quem não tem selo fica com o ícone.
    await expect(node(el, "app").querySelector("image")).toBeNull();
    await expect(tag("db").textContent).toBe("Post");
    await expect(tag("cdn")).toBeNull();
    await expect(node(el, "cdn").querySelector("image")).not.toBeNull();
    // O texto cabe no selo, e o rótulo começa depois dele.
    for (const id of ["lb", "app", "db"]) {
      const box = (tag(id).querySelector("rect") as SVGRectElement).getBBox();
      const text = (tag(id).querySelector("text") as SVGTextElement).getBBox();
      const label = (node(el, id).querySelector(".ark-diagram__node-label") as SVGTextElement).getBBox();
      await expect([text.x > box.x, text.x + text.width < box.x + box.width, label.x > box.x + box.width]).toEqual([
        true,
        true,
        true
      ]);
    }
    // Na cor da categoria, como a faixa. O leitor de tela ouve o rótulo, e não o selo.
    const fill = (id: string, name: string) =>
      getComputedStyle(node(el, id).querySelector(`.ark-diagram__${name}`) as Element).fill;
    await expect(fill("lb", "tag-box")).toBe(fill("lb", "node-stripe"));
    await expect(fill("lb", "tag-box")).not.toBe(fill("db", "tag-box"));
    el.interactive = true;
    await expect(within(canvasElement).getByRole("button", { name: "Entrada, Balanceador" })).toBeInTheDocument();
    await expect(tag("lb")).toHaveAttribute("aria-hidden", "true");
    el.interactive = false;
  }
};

// O texto do selo sobre a cor de cada intent: pelo menos 4,5:1 (WCAG 1.4.3) nos dois temas.
export const TagContrast = {
  tags: ["!autodocs"],
  render: () => {
    const intents = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"];
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:12px;width:min(640px,92vw)";
    for (const theme of ["light", "dark"]) {
      const box = document.createElement("div");
      box.style.cssText = `padding:8px;color-scheme:${theme};background:var(--ark-color-surface)`;
      const nodes = intents.map((category, index) => ({
        id: category,
        label: category,
        tag: "ABCD",
        x: 10 + 155 * (index % 4),
        y: 10 + 70 * Math.floor(index / 4),
        category
      }));
      box.append(
        createDiagramElement({ label: `Tema ${theme}`, lang: "pt", theme, spec: { width: 640, height: 150, nodes } })
      );
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const low: string[] = [];
    for (const el of Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[]) {
      for (const { id } of el.spec?.nodes ?? []) {
        const color = (name: string) =>
          rgbOf(getComputedStyle(node(el, id).querySelector(`.ark-diagram__tag-${name}`) as Element).fill);
        const ratio = contrast(color("text"), color("box"));
        if (ratio < 4.5) low.push(`${el.getAttribute("theme")} ${id}: ${ratio.toFixed(2)}`);
      }
    }
    await expect(low).toEqual([]);
  }
};

// Textos seguem o `lang` do elemento e, sem ele, o padrão de `setArkLocale()`; `locale-json` troca chave a chave.
export const Locale = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    wrap.append(createDiagramElement({ theme: "light" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    await expect(el).toHaveAccessibleName("Diagram");
    try {
      setArkLocale("es");
      await waitFor(() => expect(el).toHaveAccessibleName("Diagrama"));
      await expect(el).toHaveAccessibleDescription(/Conexiones: Internet a Gateway/);
      el.setAttribute("lang", "pt-BR");
      await expect(el).toHaveAccessibleDescription(/Conexões: Internet para Gateway/);
      el.setAttribute("locale-json", JSON.stringify({ connections: "Ligações", diagram: "Mapa" }));
      await expect(el).toHaveAccessibleName("Mapa");
      await expect(el).toHaveAccessibleDescription(/Ligações: Internet para Gateway/);
    } finally {
      setArkLocale(null);
    }
    el.removeAttribute("lang");
    el.removeAttribute("locale-json");
    await expect(el).toHaveAccessibleName("Diagram");
  }
};

// O engine sem o elemento: o app dá papel, nome e descrição ao próprio contêiner.
export const Engine = {
  render: () => {
    const wrap = frame();
    const host = document.createElement("div");
    host.setAttribute("role", "img");
    host.setAttribute("aria-label", "Diagrama pelo engine");
    wrap.append(host);
    const instance = createDiagram(host, {
      spec: SAMPLE_SPEC,
      highlight: SAMPLE_STEPS[3],
      theme: "light",
      labels: { connections: "Conexões" }
    });
    host.setAttribute("aria-describedby", instance.descriptionId);
    (host as HTMLElement & { diagram?: unknown }).diagram = instance;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector('[role="img"]') as HTMLElement & {
      diagram: ReturnType<typeof createDiagram>;
    };
    const instance = host.diagram;
    await expect(node(host, "app")).toHaveAttribute("data-state", "active");
    await expect(host).toHaveAccessibleDescription(/Conexões: Internet to Gateway/);
    instance.setHighlight(SAMPLE_STEPS[4]);
    await expect(node(host, "db")).toHaveAttribute("data-state", "failed");
    instance.setSpec({ width: 300, height: 100, nodes: [{ id: "only", label: "Único", x: 20, y: 20 }] });
    await expect(host.querySelectorAll('[data-ark="diagram-node"]')).toHaveLength(1);
    await expect(instance.svg.getAttribute("viewBox")).toBe("0 0 300 100");
    instance.setSpec(SAMPLE_SPEC);
    instance.setHighlight(SAMPLE_STEPS[3]);
  }
};

export const TestHooks = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    const spec = {
      ...SAMPLE_SPEC,
      nodes: SAMPLE_SPEC.nodes.map((n) => (n.id === "db" ? { ...n, tag: "DB" } : n)),
      edges: (SAMPLE_SPEC.edges ?? []).map((e) => (e.id === "e2" ? { ...e, category: "info" } : e))
    };
    const el = createDiagramElement({ label: "Hooks", lang: "pt", theme: "light", spec, highlight: SAMPLE_STEPS[2] });
    el.setAttribute("testid", "rede");
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    await expect(el.querySelector('[data-ark="diagram"]')).toHaveAttribute("data-testid", "rede");
    await expect(el.querySelector('[data-ark="diagram-zone"]')).toHaveAttribute("data-testid", "rede-zone");
    await expect(node(el, "app")).toHaveAttribute("data-testid", "rede-node");
    await expect(node(el, "db").querySelector('[data-ark="diagram-node-tag"]')).toHaveAttribute(
      "data-testid",
      "rede-node-tag"
    );
    await expect(edge(el, "e1")).toHaveAttribute("data-testid", "rede-edge");
    await expect(el.querySelector('[data-ark="diagram-edge-label"]')).toHaveAttribute("data-testid", "rede-edge-label");
    await expect(el.querySelector('[data-ark="diagram-flow"]')).toHaveAttribute("data-testid", "rede-flow");
    await expect(el.querySelector('[data-ark="diagram-description"]')).toHaveAttribute(
      "data-testid",
      "rede-description"
    );
    const items = el.querySelector('[data-ark="diagram-item-descriptions"]');
    await expect(items).toHaveAttribute("data-testid", "rede-item-descriptions");
    // A categoria e o destaque, na zona, no nó e na aresta; a seleção, no nó ou na aresta.
    const zone = (id: string) => el.querySelector(`[data-ark="diagram-zone"][data-id="${id}"]`);
    await expect(zone("public")).toHaveAttribute("data-category", "success");
    await expect(node(el, "app")).toHaveAttribute("data-category", "primary");
    await expect(edge(el, "e2")).toHaveAttribute("data-category", "info");
    await expect(zone("cloud")).not.toHaveAttribute("data-category");
    await expect(zone("public")).toHaveAttribute("data-state", "active");
    await expect(node(el, "lb")).toHaveAttribute("data-state", "active");
    await expect(edge(el, "e2")).toHaveAttribute("data-state", "active");
    await expect(zone("private")).not.toHaveAttribute("data-state");
    el.selected = "app";
    await expect(node(el, "app")).toHaveAttribute("data-selected");
    el.selectedEdge = "e2";
    await expect(edge(el, "e2")).toHaveAttribute("data-selected");
    await expect(node(el, "app")).not.toHaveAttribute("data-selected");
    el.selectedEdge = null;
    el.setAttribute("testid", "outra");
    await expect(node(el, "app")).toHaveAttribute("data-testid", "outra-node");
    await expect(items).toHaveAttribute("data-testid", "outra-item-descriptions");
    el.removeAttribute("testid");
    await expect(node(el, "app")).not.toHaveAttribute("data-testid");
  }
};
