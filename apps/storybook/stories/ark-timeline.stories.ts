import type { ArkIntent } from "@tooark/core";
import { expect, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkTimeline",
  argTypes: withDocs(
    "ark-timeline",
    {
      orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
      theme: { control: "inline-radio", options: ["auto", "light", "dark"] }
    },
    {
      children: ["ark-timeline-item"]
    }
  ),
  args: { orientation: "vertical", theme: "auto" },
  parameters: {
    docs: {
      description: {
        component:
          'Linha do tempo: o host `ark-timeline` é a lista (`role="list"`) e cada `ark-timeline-item` é um item, com o marcador (um ponto na cor do `intent`, ou o seu `slot="icon"`), o título (`heading`), a data (`datetime`, num `ark-time` com o formato de `time-format`, padrão `date`) e os seus filhos como descrição. A linha que liga os marcadores para no último item. `orientation="horizontal"` põe os itens lado a lado.'
      }
    }
  }
};

export default meta;

type Event = { heading: string; datetime?: string; intent?: ArkIntent; text?: string };

const EVENTS: Event[] = [
  { heading: "Concluiu o nível 1", datetime: "2026-11-20", intent: "success", text: "Seis lições e o teste final." },
  { heading: "Começou a trilha AWS", datetime: "2026-11-02", intent: "primary" },
  { heading: "Criou a conta", datetime: "2026-10-28" }
];

const createTimeline = (events: Event[] = EVENTS, testid?: string): HTMLElement => {
  const timeline = document.createElement("ark-timeline");
  timeline.style.maxWidth = "24rem";
  if (testid) timeline.setAttribute("testid", testid);
  for (const event of events) {
    const item = document.createElement("ark-timeline-item");
    item.setAttribute("heading", event.heading);
    if (event.datetime) item.setAttribute("datetime", event.datetime);
    if (event.intent) item.setAttribute("intent", event.intent);
    if (testid) item.setAttribute("testid", `${testid}-item`);
    if (event.text) {
      const p = document.createElement("p");
      p.textContent = event.text;
      item.appendChild(p);
    }
    timeline.appendChild(item);
  }
  return timeline;
};

export const Playground = {
  render: (args: { theme: string; orientation?: string }) => {
    const timeline = createTimeline();
    if (args.theme && args.theme !== "auto") timeline.setAttribute("theme", args.theme);
    if (args.orientation === "horizontal") {
      timeline.setAttribute("orientation", "horizontal");
      timeline.style.width = "44rem";
      timeline.style.maxWidth = "100%";
    }
    return timeline;
  }
};

// orientation="horizontal": os itens lado a lado, o marcador em cima do conteúdo e a linha entre os marcadores; o
// último item continua sem linha, e a lista e os itens mantêm os papéis. Sem o atributo, volta à coluna.
export const Horizontal = {
  parameters: {
    docs: {
      description: {
        story:
          '`orientation="horizontal"`: os itens ficam lado a lado, com o marcador em cima do conteúdo e a linha ligando um marcador ao seguinte. O host rola na horizontal quando os itens não cabem na largura.'
      }
    }
  },
  render: () => {
    const timeline = createTimeline();
    timeline.setAttribute("orientation", "horizontal");
    timeline.style.width = "44rem";
    timeline.style.maxWidth = "100%";
    return timeline;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const list = within(canvasElement).getByRole("list") as HTMLElement & { orientation: string };
    const items = within(list).getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    await waitFor(() => expect(items[0]).toHaveAttribute("data-ark-orientation", "horizontal"));
    await expect(list.orientation).toBe("horizontal");

    // Lado a lado, na mesma linha, e cada item com o marcador acima do título.
    const rects = items.map((item) => item.getBoundingClientRect());
    await expect(rects[1].left).toBeGreaterThanOrEqual(rects[0].right - 1);
    await expect(rects[2].left).toBeGreaterThanOrEqual(rects[1].right - 1);
    await expect(Math.abs(rects[1].top - rects[0].top)).toBeLessThan(1);
    const marker = items[0].querySelector('[data-ark="timeline-item-marker"]') as HTMLElement;
    const heading = items[0].querySelector('[data-ark="timeline-item-heading"]') as HTMLElement;
    await expect(marker.getBoundingClientRect().bottom).toBeLessThanOrEqual(heading.getBoundingClientRect().top);

    // A linha é horizontal (2 px de altura, larga) e para no último item.
    const line = getComputedStyle(items[0], "::before");
    await expect(line.height).toBe("2px");
    await expect(Number.parseFloat(line.width)).toBeGreaterThan(40);
    await expect(getComputedStyle(items[2], "::before").content).toBe("none");

    // De volta à vertical pela propriedade: a marca sai dos itens e eles se empilham.
    list.orientation = "vertical";
    await waitFor(() => expect(items[0]).not.toHaveAttribute("data-ark-orientation"));
    const stacked = items.map((item) => item.getBoundingClientRect());
    await expect(stacked[1].top).toBeGreaterThanOrEqual(stacked[0].bottom - 1);
    await expect(getComputedStyle(items[0], "::before").width).toBe("2px");

    list.setAttribute("orientation", "horizontal");
    await waitFor(() => expect(items[2]).toHaveAttribute("data-ark-orientation", "horizontal"));
  }
};

// Itens que não cabem na largura: a lista rola, e só então entra na ordem de Tab, para o teclado rolar (o WebKit não dá
// foco sozinho a uma área que rola). O nome dela é o `aria-label` do app, e um `tabindex` do app fica.
export const HorizontalOverflow = {
  render: () => {
    const steps = ["Pedido", "Pagamento", "Separação", "Nota fiscal", "Coleta", "Transporte", "Entrega"];
    const timeline = createTimeline(steps.map((heading) => ({ heading })));
    timeline.setAttribute("orientation", "horizontal");
    timeline.setAttribute("aria-label", "Etapas da entrega");
    timeline.style.width = "22rem";
    return timeline;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const list = within(canvasElement).getByRole("list", { name: "Etapas da entrega" });
    // O quadro a mais deixa a medição (ResizeObserver) acabar antes de a story mudar a largura de novo.
    const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
    const stops = () => waitFor(() => expect(list).toHaveAttribute("tabindex", "0")).then(frame);
    const leaves = () => waitFor(() => expect(list).not.toHaveAttribute("tabindex")).then(frame);
    await stops();
    list.focus();
    await expect(list).toHaveFocus();
    list.blur();

    // Cabendo, ela sai da ordem de Tab: com a caixa mais larga, com menos itens ou de volta à vertical.
    list.style.maxWidth = "none";
    list.style.width = "80rem";
    await leaves();
    list.style.width = "22rem";
    await stops();
    const removed = Array.from(list.children).slice(2);
    for (const item of removed) item.remove();
    await leaves();
    list.append(...removed);
    await stops();
    list.removeAttribute("orientation");
    await leaves();

    list.tabIndex = -1;
    list.setAttribute("orientation", "horizontal");
    await waitFor(() => expect(list.scrollWidth).toBeGreaterThan(list.clientWidth)).then(frame);
    await expect(list.tabIndex).toBe(-1);
    list.removeAttribute("tabindex");
    list.removeAttribute("orientation");
    list.setAttribute("orientation", "horizontal");
    await stops();
  }
};

// Um nome de arquivo não tem onde quebrar, e o título passava da borda do item.
export const LongHeading = {
  render: () => {
    const timeline = createTimeline([{ heading: "Relatorio_consolidado_vendas_2026_12.xlsx", datetime: "2026-11-20" }]);
    timeline.style.width = "14rem";
    return timeline;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const item = canvasElement.querySelector("ark-timeline-item") as HTMLElement;
    const range = document.createRange();
    range.selectNodeContents(item.querySelector('[data-ark="timeline-item-heading"]') as HTMLElement);
    await expect(range.getBoundingClientRect().right).toBeLessThanOrEqual(item.getBoundingClientRect().right);
  }
};

// Lista e itens com os papéis certos, a data num <time datetime> legível por máquina, e a linha até o penúltimo.
export const ListAndTime = {
  render: () => createTimeline(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const list = within(canvasElement).getByRole("list");
    const items = within(list).getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    await waitFor(() => expect(items[0].querySelector("time")).toHaveAttribute("datetime"));
    await expect(items[0]).toHaveTextContent("Concluiu o nível 1");
    await expect(items[0]).toHaveTextContent("Seis lições e o teste final.");
    await expect(items[2]).toHaveAttribute("data-ark-last");
    await expect(items[0]).not.toHaveAttribute("data-ark-last");
    await expect(getComputedStyle(items[0], "::before").content).not.toBe("none");
    await expect(getComputedStyle(items[2], "::before").content).toBe("none");

    // Um item novo no fim passa a ser o último.
    const item = document.createElement("ark-timeline-item");
    item.setAttribute("heading", "Mais um");
    list.appendChild(item);
    await waitFor(() => expect(item).toHaveAttribute("data-ark-last"));
    await expect(items[2]).not.toHaveAttribute("data-ark-last");
  }
};

// slot="icon": o ícone do usuário fica no lugar do ponto, na coluna do marcador.
export const Icon = {
  render: () => {
    const timeline = createTimeline([{ heading: "Deploy em produção", datetime: "2026-11-27T14:30" }]);
    const icon = document.createElement("span");
    icon.setAttribute("slot", "icon");
    icon.textContent = "🚀";
    timeline.querySelector("ark-timeline-item")!.appendChild(icon);
    return timeline;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const item = canvasElement.querySelector<HTMLElement>("ark-timeline-item")!;
    const marker = item.querySelector<HTMLElement>('[data-ark-chrome="marker"]')!;
    const icon = item.querySelector<HTMLElement>('[slot="icon"]')!;
    await waitFor(() => expect(marker).not.toBeVisible());
    const heading = item.querySelector<HTMLElement>('[data-ark-chrome="heading"]')!;
    await expect(icon.getBoundingClientRect().right).toBeLessThanOrEqual(heading.getBoundingClientRect().left);
  }
};

export const TestHooks = {
  render: () => createTimeline(EVENTS, "historico"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timeline = canvasElement.querySelector("ark-timeline")!;
    await expect(timeline).toHaveAttribute("data-ark", "timeline");
    await expect(timeline).toHaveAttribute("data-testid", "historico");
    const item = timeline.querySelector("ark-timeline-item")!;
    await expect(item).toHaveAttribute("data-ark", "timeline-item");
    await expect(item).toHaveAttribute("data-testid", "historico-item");
    await expect(item.querySelector('[data-ark="timeline-item-marker"]')).not.toBeNull();
    await expect(item.querySelector('[data-ark="timeline-item-heading"]')).toHaveTextContent("Concluiu o nível 1");
    await expect(item.querySelector('[data-ark="timeline-item-time"]')).not.toBeNull();
  }
};
