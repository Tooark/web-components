import type { ArkIntent } from "@tooark/core";
import { expect, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkTimeline",
  argTypes: withDocs(
    "ark-timeline",
    { theme: { control: "inline-radio", options: ["auto", "light", "dark"] } },
    {
      children: ["ark-timeline-item"]
    }
  ),
  args: { theme: "auto" },
  parameters: {
    docs: {
      description: {
        component:
          'Linha do tempo: o host `ark-timeline` é a lista (`role="list"`) e cada `ark-timeline-item` é um item, com o marcador (um ponto na cor do `intent`, ou o seu `slot="icon"`), o título (`heading`), a data (`datetime`, num `ark-time` com o formato de `time-format`, padrão `date`) e os seus filhos como descrição. A linha que liga os marcadores para no último item.'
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
  render: (args: { theme: string }) => {
    const timeline = createTimeline();
    if (args.theme && args.theme !== "auto") timeline.setAttribute("theme", args.theme);
    return timeline;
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
