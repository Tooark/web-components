import { setArkLocale } from "@tooark/core";
import type { ArkDiagram, ArkDiagramHighlight, ArkDiagramSpec } from "@tooark/diagram";
import { createDiagram } from "@tooark/diagram";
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
// `no-flow`. O texto do passo fica num `role="status"`, para quem usa leitor de tela ouvir o que mudou, e vai no
// `highlight`, onde abre a descrição do diagrama para quem chega a ele depois.
export const Steps = {
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Caminho da requisição", lang: "pt", theme: "light" });
    const stepAt = (index: number): ArkDiagramHighlight => ({ ...SAMPLE_STEPS[index], description: STEP_TEXTS[index] });
    el.highlight = stepAt(1);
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
        el.highlight = stepAt(step);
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
    await expect(canvas.getByRole("status")).toHaveTextContent(STEP_TEXTS[2]);
    await expect(el).toHaveAccessibleDescription(/^Passo 2 de 4: o gateway passa ao balanceador, .* Zonas: Nuvem;/);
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
    el.highlight = { ...SAMPLE_STEPS[2], description: STEP_TEXTS[2] };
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
        --ark-diagram-dim-opacity: 1;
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
        shape: line.opacity,
        line: getComputedStyle(edge(el, "blocked-api-db")).opacity,
        label: getComputedStyle(label).opacity,
        dot: dot ? getComputedStyle(dot).display : "none"
      };
    };
    el.highlight = null;
    const still = blocked();
    await expect(still).toMatchObject({ shape: "1", line: "1", label: "1", dot: "none" });
    await expect(still.color).not.toBe(
      getComputedStyle(edge(el, "api-queue").querySelector(".ark-diagram__edge-line") as Element).stroke
    );
    // Igual no passo que não a cita (as outras esmaecem) e no que a cita.
    el.highlight = step;
    await expect(blocked()).toEqual(still);
    await expect(edge(el, "api-queue").classList.contains("ark-diagram__dim")).toBe(true);
    el.style.setProperty("--ark-diagram-dim-text-opacity", "1");
    await expect(blocked()).toEqual(still);
    el.style.removeProperty("--ark-diagram-dim-text-opacity");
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

// `description-format="list"`: a mesma descrição em listas, fora da tela, que o leitor de tela percorre item por item.
// O host vira uma figura, porque o ARIA torna apresentacional o que está dentro de uma imagem. Um passo só troca o
// texto dos itens que mudaram: os nós do DOM ficam, e com eles o lugar de quem está lendo.
export const DescriptionList = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Caminho da requisição", lang: "pt", theme: "light" });
    el.setAttribute("description-format", "list");
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const box = el.querySelector('[data-ark="diagram-description"]') as HTMLElement;
    const items = (name: string): Array<string | null> =>
      within(within(el).getByRole("list", { name }))
        .getAllByRole("listitem")
        .map((item) => item.textContent);
    await expect(within(canvasElement).getByRole("figure", { name: "Caminho da requisição" })).toBe(el);
    await expect(el).not.toHaveAttribute("aria-describedby");
    await expect(el.querySelector('[data-ark="diagram"]')).toHaveAttribute("aria-hidden", "true");
    await expect(items("Zonas").slice(0, 2)).toEqual(["Nuvem", "Região sa-east-1, em Nuvem"]);
    await expect(items("Nós")[0]).toBe("Internet, Usuários");
    await expect(items("Conexões")).toEqual([
      "Internet para Gateway: 0.0.0.0/0",
      "Gateway para Balanceador",
      "Balanceador para Aplicação: :8080",
      "Aplicação para Banco de dados: :5432",
      "Balanceador para Banco de dados: leitura"
    ]);
    await expect(box.getBoundingClientRect().width).toBeLessThanOrEqual(1);

    const parts = Array.from(box.querySelectorAll("*"));
    el.highlight = { ...SAMPLE_STEPS[4], description: STEP_TEXTS[4] };
    await expect(box.firstElementChild).toHaveTextContent(STEP_TEXTS[4]);
    await expect(items("Conexões")[3]).toBe("Aplicação para Banco de dados: :5432, falhou");
    await expect(Array.from(box.querySelectorAll("*")).every((part, index) => part === parts[index])).toBe(true);

    // Com `interactive` os botões já contam tudo: as listas saem, e voltam com a imagem.
    el.interactive = true;
    await expect(el).toHaveAttribute("role", "group");
    await expect(within(el).queryByRole("list")).toBeNull();
    await expect(box).not.toBeVisible();
    await expect(el).toHaveAccessibleDescription(STEP_TEXTS[4]);
    el.interactive = false;
    await expect(el).toHaveAttribute("role", "figure");
    await expect(items("Zonas")).toHaveLength(5);

    // Outro desenho, sem zonas: a lista delas sai. Sem o atributo, a imagem de sempre.
    el.spec = { width: 300, height: 100, nodes: [{ id: "only", label: "Único", x: 20, y: 20 }] };
    await expect(within(el).getAllByRole("list")).toHaveLength(1);
    await expect(items("Nós")).toEqual(["Único"]);
    el.spec = SAMPLE_SPEC;
    el.descriptionFormat = "text";
    await expect(el).toHaveAttribute("role", "img");
    await expect(el).toHaveAccessibleDescription(/^Passo 4 de 4: .* Zonas: Nuvem; Região sa-east-1, em Nuvem;/);
    await expect(box).not.toHaveAttribute("style");
    await expect(box.hidden).toBe(true);

    // Um `role` do app fica.
    el.setAttribute("role", "region");
    el.descriptionFormat = "list";
    await expect(el).toHaveAttribute("role", "region");
    el.removeAttribute("role");
    el.removeAttribute("description-format");
    el.highlight = null;
    await expect(el).toHaveAttribute("role", "img");
  }
};

// Um framework grava as propriedades antes do registro: ao montar, o `interactive` chega antes de existir o desenho, e a
// descrição do grupo entra quando ele fica pronto.
export const InteractiveBeforeRegistration = {
  tags: ["!autodocs"],
  render: () => frame(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const errors: string[] = [];
    const note = (event: ErrorEvent): void => {
      errors.push(event.message);
    };
    const el = document.implementation.createHTMLDocument("").createElement("ark-diagram") as ArkDiagram;
    el.interactive = true;
    el.spec = SAMPLE_SPEC;
    el.highlight = { ...SAMPLE_STEPS[2], description: "Passo 2 de 4." };
    el.setAttribute("lang", "pt");
    el.setAttribute("aria-label", "Arquitetura da aplicação");
    window.addEventListener("error", note);
    canvasElement.firstElementChild!.append(document.adoptNode(el));
    window.removeEventListener("error", note);
    await expect(errors).toEqual([]);
    await expect(el).toHaveAttribute("role", "group");
    await expect(el).toHaveAccessibleDescription("Passo 2 de 4. Zonas: Sub-rede pública, em destaque.");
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
    el.highlight = { ...SAMPLE_STEPS[2], description: "Passo 2 de 4." };
    await expect(el).toHaveAccessibleDescription("Passo 2 de 4. Zonas: Sub-rede pública, em destaque.");
    el.highlight = { ...SAMPLE_STEPS[3], description: "Passo 3 de 4." };
    await expect(el).toHaveAccessibleDescription("Passo 3 de 4.");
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

// Fora do destaque o texto esmaece com as formas e cai abaixo de 4,5:1 (WCAG 1.4.3). Com
// `--ark-diagram-dim-text-opacity: 1` ele e a caixa atrás dele ficam como estão, nos dois temas, e só o resto esmaece.
// Sem a variável, tudo leva a opacidade do grupo, como antes dela.
export const ReadableDimText = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;gap:12px;width:min(760px,92vw)";
    for (const theme of ["light", "dark"]) {
      for (const text of ["1", ""]) {
        const box = document.createElement("div");
        box.style.cssText = `padding:8px;color-scheme:${theme};background:var(--ark-color-surface)`;
        const label = `Tema ${theme}, texto ${text ? "legível" : "esmaecido"}`;
        const el = createDiagramElement({ label, lang: "pt", theme, highlight: SAMPLE_STEPS[1] });
        if (text) el.style.setProperty("--ark-diagram-dim-text-opacity", text);
        box.append(el);
        wrap.append(box);
      }
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await waitFor(() => expect(canvasElement.getAnimations({ subtree: true }).length).toBe(0));
    for (const el of Array.from(canvasElement.querySelectorAll("ark-diagram")) as ArkDiagram[]) {
      const name = el.getAttribute("aria-label") ?? "";
      const readable = name.endsWith("legível");
      const seen = {
        text: new Set<string>(),
        box: new Set<string>(),
        outline: new Set<string>(),
        rest: new Set<string>()
      };
      const low: string[] = [];
      for (const group of Array.from(el.querySelectorAll(".ark-diagram__dim"))) {
        const box = group.querySelector(".ark-diagram__node-box, .ark-diagram__edge-label-box");
        for (const part of Array.from(group.children)) {
          const style = getComputedStyle(part);
          const opacity = Number(getComputedStyle(group).opacity) * Number(style.opacity);
          seen[part === box ? "box" : part.localName === "text" ? "text" : "rest"].add(opacity.toFixed(2));
          if (part === box) seen.outline.add((opacity * Number(style.strokeOpacity)).toFixed(2));
          if (!readable || part.localName !== "text") continue;
          const ratio = contrast(rgbOf(style.fill), rgbOf(getComputedStyle(box as Element).fill));
          if (ratio < 4.5) low.push(`${part.textContent}: ${ratio.toFixed(2)}`);
        }
      }
      const kept = [readable ? "1.00" : "0.35"];
      await expect({
        name,
        text: [...seen.text],
        box: [...seen.box],
        outline: [...seen.outline],
        rest: [...seen.rest],
        low
      }).toEqual({ name, text: kept, box: kept, outline: ["0.35"], rest: ["0.35"], low: [] });
    }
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

// Com `--ark-diagram-flow-iterations` o ponto sai depois das voltas: até cinco segundos ao todo, a página não precisa
// do botão de pausa (WCAG 2.2.2). A conta é de cada aresta, desde que ela acendeu: um `highlight` novo e igual, que um
// app React ou Vue grava a cada render, não a recomeça.
export const FlowIterations = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "Voltas contadas", lang: "pt", theme: "light" });
    el.style.setProperty("--ark-diagram-flow-duration", "200ms");
    el.style.setProperty("--ark-diagram-flow-iterations", "2");
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const wrap = el.parentElement as HTMLElement;
    const dots = (): Array<string | null> =>
      Array.from(el.querySelectorAll('[data-ark="diagram-flow"]')).map((dot) => dot.getAttribute("data-id"));
    const begins = (): string | null | undefined => el.querySelector("animateMotion")?.getAttribute("begin");
    const over = (): Promise<void> => waitFor(() => expect(dots()).toEqual([]), { timeout: 4000 });

    // Sem nenhuma animação, o relógio do SVG no Firefox fica parado: as voltas contam de quando a aresta acendeu.
    await new Promise((resolve) => setTimeout(resolve, 600));
    el.highlight = { edges: ["e1"] };
    const lit = performance.now();
    await expect(dots()).toEqual(["e1"]);
    // Um redesenho no meio das voltas continua de onde elas estavam.
    el.setAttribute("lang", "en");
    const start = begins();
    el.setAttribute("lang", "es");
    await expect(begins()).toBe(start);
    await over();
    await expect(performance.now() - lit).toBeGreaterThan(300);
    el.highlight = { edges: ["e1"] };
    el.selected = "app";
    el.setAttribute("lang", "pt");
    await expect(dots()).toEqual([]);

    // No passo seguinte, só a aresta que acendeu agora; a que se apaga e acende de novo recomeça.
    el.highlight = { edges: ["e1", "e2"] };
    await expect(dots()).toEqual(["e2"]);
    await over();
    el.highlight = { edges: ["e2"] };
    el.highlight = { edges: ["e1", "e2"] };
    await expect(dots()).toEqual(["e1"]);
    await over();
    el.noFlow = true;
    el.noFlow = false;
    await expect(dots()).toEqual(["e1", "e2"]);
    await over();

    // Escondido (dialog fechado, aba inativa), o ponto espera o diagrama aparecer.
    wrap.style.display = "none";
    el.highlight = { edges: ["e3"] };
    await expect(dots()).toEqual([]);
    wrap.style.display = "";
    await waitFor(() => expect(dots()).toEqual(["e3"]));
    await over();

    // Zero voltas: nenhum ponto. Um valor que não é número: sem fim, como sem a variável.
    el.style.setProperty("--ark-diagram-flow-iterations", "0");
    el.highlight = { edges: ["e4"] };
    await expect(dots()).toEqual([]);
    el.style.setProperty("--ark-diagram-flow-iterations", "infinite");
    el.highlight = { edges: ["e4"] };
    await expect(dots()).toEqual(["e4"]);
    await expect(el.querySelector("animateMotion")).toHaveAttribute("repeatCount", "indefinite");
    await expect(begins()).toBeNull();
  }
};

// O ponto das voltas contadas sai sempre, e não fica preso no desenho: redesenhado no instante em que ele sai, redesenhado
// no último quadro antes do fim, e com a página ocupada até depois da última volta.
export const FlowLeavesAfterItsLaps = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    const el = createDiagramElement({ label: "O ponto sai", lang: "pt", theme: "light" });
    el.style.setProperty("--ark-diagram-flow-duration", "200ms");
    el.style.setProperty("--ark-diagram-flow-iterations", "2");
    wrap.append(el);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-diagram") as ArkDiagram;
    const clock = (): number => (el.querySelector("svg") as SVGSVGElement).getCurrentTime();
    const dots = (): number => el.querySelectorAll('[data-ark="diagram-flow"]').length;
    const nextFrame = (): Promise<unknown> => new Promise((resolve) => requestAnimationFrame(resolve));
    const gone = (): Promise<void> => waitFor(() => expect(dots()).toBe(0), { timeout: 3000 });
    const redraw = (): void => {
      el.highlight = { edges: ["e1"] };
    };
    const light = (): void => {
      el.highlight = null;
      redraw();
    };

    light();
    await expect(dots()).toBe(1);
    await expect(el.querySelector("animateMotion")).toHaveAttribute("fill", "freeze");
    await new Promise<void>((resolve) => {
      new MutationObserver((_, observer) => {
        if (dots()) return;
        observer.disconnect();
        redraw();
        resolve();
      }).observe(el, { childList: true, subtree: true });
    });
    await expect(dots()).toBe(0);

    for (let turn = 0; turn < 4; turn++) {
      light();
      const end = clock() + 0.4;
      while (clock() < end - 0.017) await nextFrame();
      redraw();
      await gone();
      redraw();
      await expect(dots()).toBe(0);
    }

    light();
    const busy = performance.now() + 700;
    while (performance.now() < busy);
    await gone();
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

// Rótulo comprido: cortado com reticências para caber; o texto inteiro fica na dica (`<title>`) sem `interactive` e
// no nome do botão com ele.
export const LongLabels = {
  render: () => {
    const wrap = frame(520);
    const spec: ArkDiagramSpec = {
      width: 520,
      height: 120,
      nodes: [
        {
          id: "long",
          label: "Serviço de processamento de pagamentos recorrentes",
          sublabel: "Fila de mensagens com reprocessamento automático",
          x: 20,
          y: 30,
          width: 200
        },
        { id: "short", label: "Curto", x: 300, y: 30, width: 200 }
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
    // A descrição em listas: o papel do contêiner continua sendo do app.
    instance.setDescriptionFormat("list");
    host.setAttribute("role", "figure");
    host.removeAttribute("aria-describedby");
    await expect(
      within(within(host).getByRole("list", { name: "Conexões" })).getAllByRole("listitem")[0]
    ).toHaveTextContent("Internet to Gateway: 0.0.0.0/0");
    instance.setDescriptionFormat("text");
    host.setAttribute("role", "img");
    host.setAttribute("aria-describedby", instance.descriptionId);
    await expect(host).toHaveAccessibleDescription(/Conexões: Internet to Gateway/);
    instance.setHighlight(SAMPLE_STEPS[3]);
  }
};

export const TestHooks = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = frame();
    const spec = {
      ...SAMPLE_SPEC,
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
