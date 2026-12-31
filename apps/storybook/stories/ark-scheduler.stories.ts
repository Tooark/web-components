import type { ArkIntent, ArkSchedulerEvent, ArkSchedulerView, ArkTheme } from "@tooark/core";
import type { ArkScheduler } from "@tooark/web-components";
import { expect, spyOn, userEvent, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/ArkScheduler",
  parameters: {
    docs: {
      description: {
        component:
          "Agenda com quatro views: `week` e `day` desenham a timeline por horário (eventos posicionados pelo horário, sobreposições resolvidas em colunas lado a lado e marcador da hora atual), `month` mostra o grid de células e `agenda` a lista cronológica. Os eventos vêm do atributo `events` (JSON) ou da propriedade JS `events`. Emite `ark-event-click`, `ark-slot-click`, `ark-view-change` e `ark-range-change`."
      }
    }
  },
  argTypes: withDocs("ark-scheduler", {
    view: {
      control: "inline-radio",
      options: ["auto", "day", "week", "month", "agenda"],
      description: "View ativa; sincronizada ao clicar no seletor do cabeçalho. Com `auto`, a largura escolhe"
    },
    breakpoint: {
      control: { type: "number", min: 0, step: 20 },
      description: 'Largura do componente, em px, abaixo da qual `view="auto"` mostra a agenda'
    },
    date: { control: "text", description: "Data de referência (YYYY-MM-DD); vazio usa hoje. Muda ao navegar" },
    views: {
      control: "text",
      description: 'Limita as views do seletor, separadas por vírgula (ex.: "day,week"). Vazio mostra as quatro'
    },
    lang: {
      control: "select",
      options: ["en", "pt", "es", "custom"],
      description: "Locale embutido ou 'custom' para usar o locale-json"
    },
    localeJson: {
      control: "text",
      description: "JSON com sobrescritas parciais do locale (usado quando lang='custom')"
    },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    intent: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
      description: "Cor padrão dos eventos sem color/intent próprios"
    },
    hourStart: { control: { type: "number", min: 0, max: 23 }, description: "Primeira hora da timeline (0 a 23)" },
    hourEnd: {
      control: { type: "number", min: 1, max: 24 },
      description: "Última hora da timeline (sempre maior que hourStart)"
    },
    slotMinutes: {
      control: "inline-radio",
      options: [15, 30, 60],
      description: "Granularidade dos slots clicáveis (15 a 60)"
    },
    hoursFormat: { control: "inline-radio", options: ["24", "12"], description: "12 exibe as horas com AM/PM" },
    testid: { control: "text", description: "Propaga data-testid para a agenda e suas partes" }
  }),
  args: {
    view: "week",
    breakpoint: 640,
    date: "",
    views: "",
    lang: "pt",
    localeJson: "",
    theme: "auto",
    intent: "primary",
    hourStart: 7,
    hourEnd: 20,
    slotMinutes: 30,
    hoursFormat: "24",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  view: ArkSchedulerView | "auto";
  breakpoint: number;
  date: string;
  views: string;
  lang: string;
  localeJson: string;
  theme: ArkTheme;
  intent: ArkIntent;
  hourStart: number;
  hourEnd: number;
  slotMinutes: number;
  hoursFormat: "24" | "12";
  testid: string;
};

// Os eventos de exemplo ficam em volta de hoje, a data que a agenda mostra sem o atributo `date`.
const REFERENCE = new Date();

function at(dayOffset: number, hour: number, minute = 0): string {
  const base = new Date(REFERENCE.getFullYear(), REFERENCE.getMonth(), REFERENCE.getDate() + dayOffset, hour, minute);
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}T${pad(base.getHours())}:${pad(base.getMinutes())}`;
}

function day(dayOffset: number): string {
  const base = new Date(REFERENCE.getFullYear(), REFERENCE.getMonth(), REFERENCE.getDate() + dayOffset);
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}`;
}

const SAMPLE_EVENTS: ArkSchedulerEvent[] = [
  { id: "1", title: "Daily standup", start: at(0, 9), end: at(0, 9, 15), intent: "info" },
  { id: "2", title: "Revisão de design", start: at(0, 9), end: at(0, 10, 30), intent: "success", location: "Sala 2" },
  { id: "3", title: "1:1 com a líder", start: at(0, 10), end: at(0, 11), color: "#7c3aed" },
  { id: "4", title: "Almoço", start: at(0, 12), end: at(0, 13), intent: "neutral" },
  { id: "5", title: "Deploy da release", start: at(1, 15), end: at(1, 17), intent: "danger" },
  { id: "6", title: "Planning", start: at(2, 14), end: at(2, 16), intent: "warning" },
  { id: "7", title: "Feriado", start: day(3), allDay: true, intent: "info" },
  { id: "8", title: "Retro", start: at(-1, 16), end: at(-1, 17) }
];

function createScheduler(args: Partial<StoryArgs> & { events?: ArkSchedulerEvent[] }): HTMLElement {
  const el = document.createElement("ark-scheduler");
  el.setAttribute("view", args.view || "week");
  if (args.breakpoint !== undefined) el.setAttribute("breakpoint", String(args.breakpoint));
  el.setAttribute("lang", args.lang || "pt");
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.intent) el.setAttribute("intent", args.intent);
  if (args.date) el.setAttribute("date", args.date);
  if (args.views) el.setAttribute("views", args.views);
  if (args.lang === "custom" && args.localeJson) el.setAttribute("locale-json", args.localeJson);
  if (args.hourStart !== undefined) el.setAttribute("hour-start", String(args.hourStart));
  if (args.hourEnd !== undefined) el.setAttribute("hour-end", String(args.hourEnd));
  if (args.slotMinutes) el.setAttribute("slot-minutes", String(args.slotMinutes));
  if (args.hoursFormat) el.setAttribute("hours-format", args.hoursFormat);
  if (args.testid) el.setAttribute("testid", args.testid);
  el.setAttribute("events", JSON.stringify(args.events ?? SAMPLE_EVENTS));

  el.addEventListener("ark-event-click", (e) => console.log("ark-event-click", (e as CustomEvent).detail));
  el.addEventListener("ark-slot-click", (e) => console.log("ark-slot-click", (e as CustomEvent).detail));
  el.addEventListener("ark-view-change", (e) => console.log("ark-view-change", (e as CustomEvent).detail));
  el.addEventListener("ark-range-change", (e) => console.log("ark-range-change", (e as CustomEvent).detail));

  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createScheduler(args)
};

export const WeekView = {
  args: { view: "week", hourStart: 7, hourEnd: 20 },
  render: Playground.render
};

export const DayView = {
  args: { view: "day", hourStart: 7, hourEnd: 20 },
  render: Playground.render
};

export const MonthView = {
  args: { view: "month" },
  render: Playground.render
};

export const AgendaView = {
  args: { view: "agenda" },
  render: Playground.render
};

export const LimitedViews = {
  args: { view: "day", views: "day,week", hourStart: 8, hourEnd: 18 },
  render: Playground.render
};

export const TwelveHours = {
  args: { view: "day", lang: "en", hoursFormat: "12", hourStart: 8, hourEnd: 18 },
  render: Playground.render
};

export const DarkTheme = {
  args: { view: "week", theme: "dark", hourStart: 8, hourEnd: 18 },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.style.background = "#0f172a";
    wrap.appendChild(createScheduler({ ...args, theme: "dark" }));
    return wrap;
  }
};

export const EmptyAgenda = {
  args: { view: "agenda" },
  render: (args: StoryArgs) => createScheduler({ ...args, events: [] })
};

export const OverlappingEvents = {
  args: { view: "day", hourStart: 8, hourEnd: 14 },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Três eventos se cruzam entre 9h e 11h: devem dividir a largura em colunas
    // distintas, enquanto o almoço (sem conflito) segue ocupando a coluna inteira.
    const column = canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-day"]')!;
    // O holder posicionado é o pai direto de cada botão de evento (hook estável,
    // independente das classes utilitárias).
    const holders = Array.from(column.querySelectorAll<HTMLElement>('[data-ark="scheduler-event"]')).map(
      (el) => el.parentElement as HTMLElement
    );

    const shared = holders.filter((el) => el.style.width !== "100%");
    await expect(shared.length).toBeGreaterThanOrEqual(2);

    // Cada evento do cluster fica numa coluna própria (offsets diferentes).
    const offsets = new Set(shared.map((el) => el.style.left));
    await expect(offsets.size).toBeGreaterThanOrEqual(2);
  }
};

export const ClickingEventEmits = {
  args: { view: "day", hourStart: 8, hourEnd: 14 },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler")!;
    const received: Array<{ id: string | null }> = [];
    scheduler.addEventListener("ark-event-click", (event) => {
      received.push((event as CustomEvent).detail);
    });

    const event = canvasElement.querySelector<HTMLButtonElement>('[data-event-id="2"]')!;
    await userEvent.click(event);

    await expect(received).toHaveLength(1);
    await expect(received[0].id).toBe("2");
  }
};

// O texto do evento costuma ser cortado no bloco (um evento curto, a célula do mês): título, horário e local ficam
// no `title` do corpo do bloco, lidos ao passar o mouse. O botão em si não leva `title`, que viraria descrição ao
// lado do aria-label e faria o leitor de tela ler o evento duas vezes.
export const EventHoverText = {
  args: { view: "day", hourStart: 8, hourEnd: 14 },
  parameters: {
    docs: {
      description: {
        story:
          "Passe o mouse sobre um evento: o navegador mostra o título inteiro, o horário e o local, mesmo quando o bloco é pequeno demais para o texto."
      }
    }
  },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler") as HTMLElement;
    const check = async (): Promise<number> => {
      const buttons = Array.from(scheduler.querySelectorAll<HTMLElement>("button[data-event-id]"));
      for (const button of buttons) {
        const body = button.firstElementChild as HTMLElement;
        const [title, time] = body.title.split("\n");
        await expect(title.length).toBeGreaterThan(0);
        await expect(button.getAttribute("aria-label")?.startsWith(title)).toBe(true);
        await expect(time).toMatch(/\d|\p{L}/u);
        await expect(button).not.toHaveAttribute("title");
        await expect(button).toHaveAccessibleDescription("");
        // O corpo ocupa o bloco: o mouse em qualquer ponto do evento acha o title.
        const [outer, inner] = [button.getBoundingClientRect(), body.getBoundingClientRect()];
        await expect(inner.width).toBeGreaterThan(outer.width - 16);
        await expect(inner.height).toBeGreaterThan(outer.height - 12);
      }
      return buttons.length;
    };
    await expect(await check()).toBeGreaterThan(2);
    const withPlace = Array.from(scheduler.querySelectorAll<HTMLElement>("button[data-event-id] > span")).find((body) =>
      body.title.includes(" · ")
    );
    await expect(withPlace).toBeDefined();

    // Nos blocos compactos do mês, onde só o título cabe, o horário também está no title.
    scheduler.setAttribute("view", "month");
    await waitFor(() =>
      expect(scheduler.querySelector('[data-ark="scheduler-month"], [data-ark="scheduler-grid"]')).not.toBeNull()
    );
    await expect(await check()).toBeGreaterThan(2);
    scheduler.setAttribute("view", "day");
  }
};

// Cada nome de dia fica sobre a coluna dele: mesma posição e mesma largura.
function expectHeaderOverColumns(canvasElement: HTMLElement): void {
  const headerColumns = Array.from(
    canvasElement.querySelectorAll<HTMLElement>('[data-ark="scheduler-days"] > :not(:first-child)')
  );
  const dayColumns = Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-ark="scheduler-day"]'));
  expect(headerColumns).toHaveLength(7);
  expect(dayColumns).toHaveLength(7);
  headerColumns.forEach((header, index) => {
    const top = header.getBoundingClientRect();
    const grid = dayColumns[index].getBoundingClientRect();
    expect(Math.abs(top.left - grid.left)).toBeLessThan(1);
    expect(Math.abs(top.width - grid.width)).toBeLessThan(1);
  });
}

export const HeaderAlignsWithGrid = {
  args: { view: "week", hourStart: 0, hourEnd: 24 },
  render: Playground.render,
  // A barra de rolagem do corpo não pode encolher só as colunas de baixo: cabeçalho e grade dividem o scroller.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scroller = canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-scroller"]')!;
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    expectHeaderOverColumns(canvasElement);
  }
};

// Um evento de dia inteiro não alarga a coluna do cabeçalho: o título é cortado, e os nomes dos dias ficam no lugar.
export const LongAllDayTitle = {
  render: () =>
    createScheduler({
      date: "2026-06-10",
      hourStart: 8,
      hourEnd: 12,
      events: [
        {
          id: "long",
          title:
            "Treinamento obrigatório de segurança da informação para todas as equipes da empresa, com prova no fim e certificado",
          start: "2026-06-10",
          allDay: true
        },
        { id: "short", title: "Reunião", start: "2026-06-10T09:00", end: "2026-06-10T10:00" }
      ]
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    expectHeaderOverColumns(canvasElement);
  }
};

// Uma hora tem 48 px, e o bloco de um evento, no mínimo 24: um evento de 15 minutos divide a largura com o seguinte em
// vez de ficar embaixo dele.
export const ShortEvents = {
  render: () =>
    createScheduler({
      view: "day",
      date: "2026-06-10",
      hourStart: 8,
      hourEnd: 13,
      events: [
        { id: "a", title: "Triagem", start: "2026-06-10T09:00", end: "2026-06-10T09:15" },
        { id: "b", title: "Retorno", start: "2026-06-10T09:15", end: "2026-06-10T09:30", intent: "success" },
        { id: "c", title: "Consulta", start: "2026-06-10T09:30", end: "2026-06-10T10:30", intent: "danger" },
        { id: "d", title: "Exame", start: "2026-06-10T11:00", end: "2026-06-10T11:30", intent: "warning" },
        { id: "e", title: "Laudo", start: "2026-06-10T11:30", end: "2026-06-10T12:30", intent: "info" }
      ]
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler") as HTMLElement;
    scheduler.scrollIntoView({ block: "nearest" });
    const blocks = Array.from(scheduler.querySelectorAll<HTMLElement>("button[data-event-id]"));
    await expect(blocks).toHaveLength(5);
    for (const block of blocks) {
      const box = block.getBoundingClientRect();
      await expect(box.height, block.dataset.eventId).toBeGreaterThanOrEqual(24);
      // Perto da base também é o próprio evento que recebe o clique, não o que começa logo depois.
      const hit = document.elementFromPoint(box.left + box.width / 2, box.bottom - 3);
      await expect(hit?.closest("button"), block.dataset.eventId).toBe(block);
      // O título aparece inteiro na altura, também no bloco mais baixo.
      const title = block.querySelector("span > span") as HTMLElement;
      await expect(title.scrollHeight, block.dataset.eventId).toBeLessThanOrEqual(title.clientHeight);
    }
    // Meia hora já vale os 24 px: quem vem depois dela continua com a largura inteira.
    const holder = (id: string): HTMLElement =>
      scheduler.querySelector(`button[data-event-id="${id}"]`)?.parentElement as HTMLElement;
    await expect(holder("d").style.width).toBe("100%");
    await expect(holder("e").style.width).toBe("100%");
    // Fora das horas da grade o evento não aparece, e também não tira a largura de quem aparece.
    scheduler.setAttribute("hour-start", "11");
    await waitFor(() => expect(scheduler.querySelectorAll("button[data-event-id]")).toHaveLength(2));
    await expect(holder("d").style.width).toBe("100%");
  }
};

// No mês, cada evento e o "+N" têm os 24 px do alvo de clique (WCAG 2.5.8): ficam empilhados, sem espaço entre eles.
export const MonthTargets = {
  render: () =>
    createScheduler({
      view: "month",
      date: "2026-06-10",
      events: ["Triagem", "Retorno", "Consulta", "Exame", "Laudo"].map((title, index) => ({
        id: title,
        title,
        start: `2026-06-10T${10 + index}:00`
      }))
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const events = Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-ark="scheduler-event"]'));
    const more = canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-event-more"]')!;
    await expect(events).toHaveLength(3);
    await expect(more).toHaveTextContent("+2");
    for (const target of [...events, more]) {
      await expect(target.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    }
  }
};

// Num celular em pé a agenda quebra a linha: o título fica inteiro, embaixo do horário, e a lista não rola para o lado.
export const AgendaOnNarrowScreen = {
  parameters: {
    docs: {
      description: {
        story:
          "Numa caixa de 360 px o dia, o horário e o título não cabem lado a lado: o título passa para a linha de baixo, inteiro, em vez de sair da área visível."
      }
    }
  },
  render: () => {
    const box = document.createElement("div");
    box.style.width = "360px";
    box.append(
      createScheduler({
        view: "agenda",
        date: "2026-06-10",
        events: [
          { id: "short", title: "Dentista", start: "2026-06-10T09:00", end: "2026-06-10T10:00" },
          {
            id: "long",
            title: "Vistoria do apartamento com o corretor e entrega das chaves do depósito",
            start: "2026-06-10T14:00",
            end: "2026-06-10T15:30",
            intent: "success"
          },
          { id: "day", title: "Aniversário da Beatriz", start: "2026-06-12", allDay: true, intent: "info" }
        ]
      })
    );
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scroller = canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-scroller"]')!;
    await expect(scroller.scrollWidth).toBe(scroller.clientWidth);
    const list = scroller.getBoundingClientRect();
    const events = Array.from(scroller.querySelectorAll<HTMLElement>("button[data-event-id]"));
    await expect(events).toHaveLength(3);
    for (const event of events) {
      const [dot, time, title] = Array.from(event.children) as HTMLElement[];
      const text = document.createRange();
      text.selectNodeContents(title);
      // O texto inteiro na área visível, sem reticências.
      await expect(title.scrollWidth, event.dataset.eventId).toBeLessThanOrEqual(title.clientWidth);
      await expect(text.getBoundingClientRect().right, event.dataset.eventId).toBeLessThanOrEqual(list.right);
      // O ponto da cor continua na linha do horário.
      const [mark, hour] = [dot.getBoundingClientRect(), time.getBoundingClientRect()];
      await expect(mark.top).toBeGreaterThanOrEqual(hour.top);
      await expect(mark.bottom).toBeLessThanOrEqual(hour.bottom);
    }
    // O seletor de views também cabe no cartão.
    const header = canvasElement.querySelector('[data-ark="scheduler-header"]') as HTMLElement;
    const views = canvasElement.querySelector('[data-ark="scheduler-views"]') as HTMLElement;
    await expect(views.getBoundingClientRect().right).toBeLessThanOrEqual(header.getBoundingClientRect().right);
  }
};

// Dois eventos em cada dia de junho: a lista do mês passa muito da altura dela.
const FULL_MONTH: ArkSchedulerEvent[] = Array.from({ length: 30 }, (_, index) => {
  const date = `2026-06-${String(index + 1).padStart(2, "0")}`;
  return [
    { id: `ward-${index + 1}`, title: "Visita à ala", start: `${date}T09:00`, end: `${date}T10:00` },
    { id: `call-${index + 1}`, title: "Ligação", start: `${date}T14:00`, end: `${date}T14:30` }
  ];
}).flat();

/** A agenda desse mês, no dia 24, numa caixa de `width` px. */
function inBox(width: number, args: Parameters<typeof createScheduler>[0]): HTMLElement {
  const box = document.createElement("div");
  box.style.cssText = `width: ${width}px; max-width: 100%`;
  box.append(createScheduler({ date: "2026-06-24", events: FULL_MONTH, ...args }));
  return box;
}

/** O que a agenda da caixa emite daqui em diante, e as partes dela pelo nome. */
function watch(box: HTMLElement) {
  const scheduler = box.querySelector("ark-scheduler") as ArkScheduler;
  const log: string[] = [];
  scheduler.addEventListener("ark-view-change", (event) => log.push(`view:${(event as CustomEvent).detail.view}`));
  scheduler.addEventListener("ark-range-change", (event) => {
    const { start, end, view } = (event as CustomEvent).detail;
    log.push(`range:${view} ${start} ${end}`);
  });
  const part = (name: string): HTMLElement => scheduler.querySelector(`[data-ark="scheduler-${name}"]`) as HTMLElement;
  return { box, scheduler, log, part };
}

/** Um redesenho por largura espera um quadro: dá tempo de um que não devia vir. */
const frames = async (count = 3): Promise<void> => {
  for (let i = 0; i < count; i++) await new Promise((done) => requestAnimationFrame(done));
};

// A largura do COMPONENTE escolhe a view, como no `view="auto"` do ark-data-view: a semana no largo, a agenda no
// estreito, e a semana de novo quando o celular gira.
export const AutoView = {
  parameters: {
    docs: {
      description: {
        story:
          'Com `view="auto"`, a largura do componente escolhe: a semana ou, abaixo de `breakpoint` (640 px), a agenda, aberta no dia de `date`. Estreite a janela para ver a troca.'
      }
    }
  },
  render: () => inBox(800, { view: "auto" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { box, scheduler, log, part } = watch(canvasElement.firstElementChild as HTMLElement);
    const announcer = (): string => document.querySelector('[data-ark="announcer"]')?.textContent ?? "";
    const said = announcer();
    await expect(scheduler.view).toBe("week");
    await expect(part("view-week")).toHaveAttribute("pressed");
    const event = (id: string): HTMLElement => scheduler.querySelector(`[data-event-id="${id}"]`) as HTMLElement;
    event("call-24").focus();

    box.style.width = "360px";
    await waitFor(() => expect(scheduler.view).toBe("agenda"));
    // O atributo continua "auto", e a troca publica só o intervalo novo.
    await expect(scheduler).toHaveAttribute("view", "auto");
    await expect(log).toEqual(["range:agenda 2026-06-01 2026-06-30"]);
    await expect(part("view-agenda")).toHaveAttribute("pressed");
    await expect(announcer()).toBe(said);
    // O foco segue no mesmo evento, e a lista abre no dia de `date`, não no dia 1.
    await expect(event("call-24")).toHaveFocus();
    const topOf = (iso: string): number =>
      Math.round(
        scheduler.querySelector(`[data-date="${iso}"]`)!.getBoundingClientRect().top -
          part("scroller").getBoundingClientRect().top
      );
    await expect(topOf("2026-06-24")).toBe(0);

    // Eventos novos deixam a lista onde a pessoa a pôs; um dia novo a leva a ele.
    part("scroller").scrollTop = 120;
    await frames();
    scheduler.events = [...FULL_MONTH];
    await expect(part("scroller").scrollTop).toBe(120);
    scheduler.date = "2026-06-10";
    await expect(topOf("2026-06-10")).toBe(0);

    box.style.width = "800px";
    await waitFor(() => expect(scheduler.view).toBe("week"));
    await expect(log.slice(1)).toEqual(["range:week 2026-06-07 2026-06-13"]);
    await expect(part("slot")).not.toBeNull();
  }
};

// A escolha da pessoa sai do "auto" e fica, também quando o celular gira.
export const AutoViewEndsWithAChoice = {
  tags: ["!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { box, scheduler, log, part } = watch(inBox(360, { view: "auto" }));
    canvasElement.append(box);
    // Medida antes do primeiro desenho: já nasce na agenda, sem emitir nada.
    await expect(scheduler.view).toBe("agenda");
    await frames();
    await expect(log).toEqual([]);

    await userEvent.click(part("view-month"));
    await expect(scheduler).toHaveAttribute("view", "month");
    await expect(log.map((entry) => entry.split(" ")[0])).toEqual(["view:month", "range:month"]);
    box.style.width = "900px";
    await frames();
    await expect(scheduler.view).toBe("month");
    await expect(log).toHaveLength(2);

    // O app volta a "auto" pela propriedade.
    scheduler.view = "auto";
    await expect(scheduler.view).toBe("week");
  }
};

// "auto" só escolhe entre as views de `views`, segue o `breakpoint` e tem uma folga para voltar ao largo.
export const AutoViewWithinTheOffer = {
  tags: ["!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const at = async (width: number, args: Parameters<typeof createScheduler>[0]) => {
      const scene = watch(inBox(width, args));
      canvasElement.replaceChildren(scene.box);
      await frames();
      return scene;
    };
    const { scheduler: noAgenda } = await at(360, { view: "auto", views: "day,week" });
    await expect(noAgenda.view).toBe("day");
    const { scheduler: noWeek } = await at(900, { view: "auto", views: "month,agenda" });
    await expect(noWeek.view).toBe("month");

    // Sem agenda nem dia, a view é a mesma nas duas larguras: nada é refeito nem publicado.
    const same = await at(900, { view: "auto", views: "week,month" });
    const before = same.part("body");
    same.box.style.width = "360px";
    await frames();
    await expect(same.scheduler.view).toBe("week");
    await expect(same.part("body")).toBe(before);
    await expect(same.log).toEqual([]);

    // Sem "auto", o `breakpoint` não faz nada.
    const { scheduler: fixed } = await at(360, { view: "week", breakpoint: 640 });
    await expect(fixed.view).toBe("week");

    const { box, scheduler } = await at(510, { view: "auto", breakpoint: 500 });
    await expect(scheduler.view).toBe("week");
    box.style.width = "495px";
    await waitFor(() => expect(scheduler.view).toBe("agenda"));
    // A barra de rolagem que some devolve uns 15 px: a agenda fica.
    box.style.width = "510px";
    await frames();
    await expect(scheduler.view).toBe("agenda");
    box.style.width = "530px";
    await waitFor(() => expect(scheduler.view).toBe("week"));
    scheduler.breakpoint = 600;
    await expect(scheduler.view).toBe("agenda");
  }
};

// A lista de eventos é lida uma vez por desenho e separada por dia; o resultado não depende da ordem dela.
export const EventsByDay = {
  render: () =>
    createScheduler({
      view: "month",
      date: "2026-06-10",
      events: [
        { id: "late", title: "Tarde", start: "2026-06-10T15:00" },
        { id: "early", title: "Manhã", start: "2026-06-10T08:00" },
        // Começa em maio e termina em julho: aparece em todos os dias da tela, e só neles.
        { id: "season", title: "Temporada", start: "2026-05-02", end: "2026-07-20", allDay: true },
        { id: "trip", title: "Viagem", start: "2026-06-29", end: "2026-07-02", allDay: true },
        null as unknown as ArkSchedulerEvent,
        { id: "broken", title: "Sem data", start: "amanhã" },
        // Horas que não existem: o primeiro ia para a madrugada do dia seguinte. "24:00" é o fim do dia, e vale.
        { id: "broken-hour", title: "Hora errada", start: "2026-06-16T25:61" },
        { id: "midnight", title: "Até a meia-noite", start: "2026-06-23T20:00", end: "2026-06-23T24:00" }
      ]
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler") as HTMLElement;
    const idsOn = (date: string): string[] =>
      Array.from(scheduler.querySelectorAll<HTMLElement>(`[data-date="${date}"] button[data-event-id]`)).map(
        (button) => button.dataset.eventId as string
      );
    const cells = scheduler.querySelectorAll('[data-ark="scheduler-day"]').length;
    await expect(scheduler.querySelectorAll('[data-event-id="season"]')).toHaveLength(cells);
    // Os de dia inteiro primeiro, depois os com hora, em ordem.
    await expect(idsOn("2026-06-10")).toEqual(["season", "early", "late"]);
    // Os dias do mês seguinte que completam a última semana também mostram os eventos deles.
    await expect(idsOn("2026-07-02")).toEqual(["season", "trip"]);
    await expect(idsOn("2026-07-03")).toEqual(["season"]);
    await expect(scheduler.querySelector('[data-event-id="broken"]')).toBeNull();
    await expect(scheduler.querySelector('[data-event-id="broken-hour"]')).toBeNull();
    await expect(idsOn("2026-06-23")).toEqual(["season", "midnight"]);
    await expect(idsOn("2026-06-24")).toEqual(["season"]);

    const json = scheduler.getAttribute("events");
    const parse = spyOn(JSON, "parse");
    try {
      await userEvent.click(scheduler.querySelector('[data-ark="scheduler-next"]') as HTMLElement);
      await expect(idsOn("2026-07-02")).toEqual(["season", "trip"]);
      await expect(parse.mock.calls.filter(([text]) => text === json)).toHaveLength(1);
    } finally {
      parse.mockRestore();
    }
  }
};

export const SwitchingViews = {
  args: { view: "week", date: "2026-09-15" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler")!;
    const events: Array<{ type: string; detail: Record<string, string> }> = [];
    for (const type of ["ark-view-change", "ark-range-change"]) {
      scheduler.addEventListener(type, (event) => events.push({ type, detail: (event as CustomEvent).detail }));
    }
    // O ark-toggle é o próprio controle; o scheduler o marca como parte sua.
    const monthToggle = canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-view-month"]')!;

    await userEvent.click(monthToggle);

    await expect(scheduler).toHaveAttribute("view", "month");
    // A view de mês renderiza o grid de células, não a timeline.
    await expect(canvasElement.querySelector('[data-ark="scheduler-grid"]')).not.toBeNull();
    // Trocar de view também troca o intervalo visível: ark-range-change vem logo depois do ark-view-change.
    await expect(events.map((event) => event.type)).toEqual(["ark-view-change", "ark-range-change"]);
    const range = events[1].detail;
    await expect(range.view).toBe("month");
    await expect(range.start <= "2026-09-01" && range.end >= "2026-09-30").toBe(true);
  }
};

// Clicar na view em uso não a solta: ela continua marcada, e a agenda não emite nada.
export const ClickingActiveView = {
  args: { view: "week" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler")!;
    const events: string[] = [];
    for (const type of ["ark-view-change", "ark-range-change", "change"]) {
      scheduler.addEventListener(type, () => events.push(type));
    }
    const week = canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-view-week"]')!;
    await expect(week).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(week);
    await waitFor(() => expect(week).toHaveAttribute("aria-pressed", "true"));
    await expect(week).toBeInTheDocument();
    await expect(scheduler).toHaveAttribute("view", "week");
    await expect(events).toEqual([]);

    // E a troca de view continua valendo depois disso.
    await userEvent.click(canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-view-day"]')!);
    await expect(scheduler).toHaveAttribute("view", "day");
    await expect(events).toEqual(["ark-view-change", "ark-range-change"]);
  }
};

export const NavigatingPeriod = {
  args: { view: "day" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler") as HTMLElement & { date: string };
    const initial = scheduler.date;

    await userEvent.click(canvasElement.querySelector<HTMLButtonElement>('[data-ark="scheduler-next"]')!);
    await expect(scheduler.date).not.toBe(initial);

    // Ida e volta retorna exatamente ao mesmo período.
    await userEvent.click(canvasElement.querySelector<HTMLButtonElement>('[data-ark="scheduler-prev"]')!);
    await expect(scheduler.date).toBe(initial);
  }
};

export const ClickingSlotEmits = {
  args: { view: "day", hourStart: 9, hourEnd: 12, slotMinutes: 60 },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler")!;
    const received: Array<{ start: string }> = [];
    scheduler.addEventListener("ark-slot-click", (event) => {
      received.push((event as CustomEvent).detail);
    });

    const slot = canvasElement.querySelector<HTMLElement>('[data-ark="scheduler-slot"]')!;
    await userEvent.click(slot);

    await expect(received).toHaveLength(1);
    await expect(received[0].start).toMatch(/T09:00$/);
  }
};

// A troca de período vai ao leitor de tela pelo anunciador do core, não por um aria-live no título.
export const AnnouncesPeriod = {
  // Uma semana sem eventos não tem nada focável, e a grade rola só com o ponteiro.
  parameters: { a11y: { config: { rules: [{ id: "scrollable-region-focusable", enabled: false }] } } },
  args: { view: "week", date: "2026-09-15" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const titleText = (): string => canvasElement.querySelector('[data-ark="scheduler-title"]')?.textContent ?? "";
    const announcer = (): string => document.querySelector('[data-ark="announcer"]')?.textContent ?? "";
    await expect(canvasElement.querySelector('[data-ark="scheduler-title"]')).not.toHaveAttribute("aria-live");
    const before = titleText();
    await userEvent.click(canvasElement.querySelector('[data-ark="scheduler-next"]')!);
    await expect(titleText()).not.toBe(before);
    await waitFor(() => expect(announcer()).toContain(titleText()));
  }
};

// A mesma terça com cinco eventos (no mês, dois ficam no "+2"), um deles sem `id`, e uma viagem de quatro dias.
const BUSY_WEEK: ArkSchedulerEvent[] = [
  { id: "trip", title: "Viagem", start: "2026-03-09", end: "2026-03-12", allDay: true },
  { id: "plan", title: "Planejamento", start: "2026-03-10T09:00", end: "2026-03-10T10:00" },
  { title: "Sem id", start: "2026-03-10T11:00", end: "2026-03-10T12:00" },
  { id: "review", title: "Revisão", start: "2026-03-10T13:00", end: "2026-03-10T14:00" },
  { id: "retro", title: "Retrospectiva", start: "2026-03-10T15:00", end: "2026-03-10T16:00" }
];

// Cada período e cada visão refazem a agenda inteira, e o foco segue no botão acionado: o segundo Enter avança de novo,
// sem voltar ao botão com o Tab. O teclado é o de verdade, porque o foco muda no meio da tecla.
export const NavigationKeepsFocus = {
  render: () => createScheduler({ view: "week", date: "2026-03-10", events: BUSY_WEEK }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { userEvent: real } = await import("vitest/browser");
    const scheduler = canvasElement.querySelector("ark-scheduler") as ArkScheduler;
    const part = (name: string): HTMLElement =>
      scheduler.querySelector(`[data-ark="scheduler-${name}"]`) as HTMLElement;
    const shown = (): string => `${scheduler.view} ${scheduler.date}`;
    const press = async (key: string, from: string, now: string, focused = from): Promise<void> => {
      await real.keyboard(key);
      const active = document.activeElement;
      await expect(
        { now: shown(), focused: active?.getAttribute("data-ark"), ring: active?.matches(":focus-visible") },
        `${key} em ${from}`
      ).toEqual({ now, focused: `scheduler-${focused}`, ring: true });
      await expect(active).toBe(part(focused));
    };

    part("next").focus();
    await press("{Enter}", "next", "week 2026-03-17");
    await press("{Enter}", "next", "week 2026-03-24");
    part("prev").focus();
    await press("[Space]", "prev", "week 2026-03-17");
    await press("[Space]", "prev", "week 2026-03-10");
    part("view-month").focus();
    await press("{Enter}", "view-month", "month 2026-03-10");
    // O "+2" não existe na visão do dia: o foco vai ao botão dela.
    part("event-more").focus();
    await press("{Enter}", "event-more", "day 2026-03-10", "view-day");
    part("view-agenda").focus();
    await press("[Space]", "view-agenda", "agenda 2026-03-10");
    part("today").focus();
    await press("{Enter}", "today", `agenda ${day(0)}`);

    // Sem a visão do dia no seletor, sobra o botão de hoje.
    scheduler.setAttribute("views", "month");
    scheduler.view = "month";
    scheduler.date = "2026-03-10";
    part("event-more").focus();
    await press("{Enter}", "event-more", "day 2026-03-10", "today");
  }
};

// Uma lista nova de `events` com o foco num evento: ele segue no mesmo evento, também sem `id`, no mesmo dia de um evento
// longo e no número do dia. O app que carrega cada período pelo `ark-range-change` faz essa troca a cada passo.
export const NewEventsKeepFocus = {
  render: () => {
    const wrap = document.createElement("div");
    const outside = document.createElement("button");
    outside.type = "button";
    outside.textContent = "Fora da agenda";
    wrap.append(createScheduler({ view: "week", date: "2026-03-10", events: BUSY_WEEK }), outside);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector("ark-scheduler") as ArkScheduler;
    const named = (name: string): HTMLElement[] =>
      Array.from(scheduler.querySelectorAll<HTMLElement>("button")).filter((el) =>
        el.getAttribute("aria-label")?.startsWith(name)
      );
    // Nome da peça com o foco, com a posição dela entre as de mesmo nome.
    const focused = (): string => {
      const active = document.activeElement as HTMLElement;
      const label = active.getAttribute("aria-label");
      return label ? `${label} (${named(label).indexOf(active)})` : (active.getAttribute("data-ark") ?? active.tagName);
    };
    /** Troca `events` com o foco na peça de nome `name` e diz onde ele estava e onde ficou. */
    const swap = (name: string, events: ArkSchedulerEvent[], nth = 0): { before: string; after: string } => {
      scheduler.events = BUSY_WEEK;
      named(name)[nth].focus();
      const before = focused();
      scheduler.events = events;
      return { before, after: focused() };
    };
    // Entra antes dos outros do dia, e empurra a posição de todos.
    const early = { id: "early", title: "Café", start: "2026-03-10T08:00", end: "2026-03-10T08:30" };

    for (const view of ["week", "day", "agenda"] as const) {
      scheduler.view = view;
      for (const title of ["Revisão", "Sem id"]) {
        const { before, after } = swap(title, [early, ...BUSY_WEEK]);
        await expect(before).toContain(title);
        await expect(after, view).toBe(before);
      }
    }
    // Quatro dias na faixa de dia inteiro da semana e quatro células no mês, onde o número do dia também recebe o foco.
    scheduler.view = "week";
    await expect(swap("Viagem", [early, ...BUSY_WEEK], 2)).toEqual({
      before: "Viagem, Dia inteiro (2)",
      after: "Viagem, Dia inteiro (2)"
    });
    scheduler.view = "month";
    await expect(swap("Viagem", [early, ...BUSY_WEEK], 2).after).toBe("Viagem, Dia inteiro (2)");
    await expect(swap("18 Março", []).after).toBe("18 Março 2026 (0)");

    // O evento que saiu dá o foco ao que ficou no lugar dele; sem nenhum no dia, ele vai ao botão da visão atual.
    scheduler.view = "day";
    const without = BUSY_WEEK.filter((event) => event.title !== "Sem id");
    await expect(swap("Sem id", without).after).toContain("Revisão");
    await expect(swap("Sem id", []).after).toBe("scheduler-view-day");

    // O app que carrega cada período troca os eventos no meio da navegação.
    scheduler.addEventListener("ark-range-change", () => {
      scheduler.events = BUSY_WEEK;
    });
    const next = scheduler.querySelector('[data-ark="scheduler-next"]') as HTMLElement;
    next.focus();
    next.click();
    await expect(document.activeElement).toHaveAttribute("data-ark", "scheduler-next");

    // Com o foco fora da agenda, ela não o toma.
    const outside = scheduler.nextElementSibling as HTMLElement;
    outside.focus();
    scheduler.events = BUSY_WEEK.slice(0, 1);
    await expect(document.activeElement).toHaveTextContent("Fora da agenda");

    // Dentro de um shadow root, o elemento com o foco é o dele, e não o do documento.
    const shadow = document.createElement("div").attachShadow({ mode: "open" });
    canvasElement.append(shadow.host);
    shadow.append(createScheduler({ view: "week", date: "2026-03-10", events: BUSY_WEEK }));
    const inner = shadow.querySelector('[data-ark="scheduler-next"]') as HTMLElement;
    inner.focus();
    inner.click();
    await expect(inner.isConnected).toBe(false);
    await expect(shadow.activeElement).toHaveAttribute("data-ark", "scheduler-next");
    shadow.host.remove();
  }
};

// Texto do horário no bloco do evento: sem a opacidade de 90%, o par `-fg` sobre a cor do intent dá ao menos 4,5:1.
export const EventTextContrast = {
  render: () =>
    createScheduler({
      view: "day",
      date: "2026-03-10",
      hourStart: 8,
      hourEnd: 18,
      events: [
        { id: "danger", title: "Plantão", start: "2026-03-10T09:00", end: "2026-03-10T11:00", intent: "danger" },
        { id: "primary", title: "Revisão", start: "2026-03-10T11:30", end: "2026-03-10T13:00", intent: "primary" },
        { id: "success", title: "Entrega", start: "2026-03-10T14:00", end: "2026-03-10T16:00", intent: "success" }
      ]
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const buttons = Array.from(canvasElement.querySelectorAll<HTMLElement>("button[data-event-id]"));
    await expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      const time = Array.from(button.querySelectorAll("span")).at(-1) as HTMLElement;
      await expect(time.textContent).toMatch(/\d{2}:\d{2}/);
      await expect(getComputedStyle(time).opacity).toBe("1");
      await expect(textContrast(time), button.dataset.eventId).toBeGreaterThanOrEqual(4.5);
    }
  }
};

// O host é `display: block`: um `width` nele vale (um custom element nasce inline, onde a largura é ignorada).
export const HostWidth = {
  render: () => {
    const box = document.createElement("div");
    box.style.width = "640px";
    const el = createScheduler({ view: "week" });
    el.style.width = "420px";
    box.append(el);
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-scheduler") as HTMLElement;
    await expect(getComputedStyle(el).display).toBe("block");
    await expect(Math.round(el.getBoundingClientRect().width)).toBe(420);
  }
};
