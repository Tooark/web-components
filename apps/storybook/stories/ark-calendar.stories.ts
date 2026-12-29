import type { ArkCalendarStyleOptions, ArkDatepickerLang } from "@tooark/core";
import { expect, userEvent, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/ArkCalendar",
  parameters: {
    docs: {
      description: {
        component:
          "Grid de mês inline no estilo DateCalendar do MUI. O título alterna dias → meses → anos, a navegação por teclado segue o padrão WAI-ARIA (setas, Home/End no mês, PageUp/PageDown troca de mês) e `value` é sempre interpretado no fuso local. Aceita eventos por dia (atributo `events` em JSON ou propriedade JS `events`) exibidos como `dots`, `count` ou `list`. Emite `ark-change` com `detail: { value, date, events }`."
      }
    }
  },
  argTypes: withDocs("ark-calendar", {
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
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    accentColor: {
      control: "color",
      description: "Cor custom dos estados selecionado/hoje (tem precedência sobre intent)"
    },
    value: { control: "text", description: "Selected date in YYYY-MM-DD format" },
    min: { control: "text", description: "Menor data selecionável (YYYY-MM-DD)" },
    max: { control: "text", description: "Maior data selecionável (YYYY-MM-DD)" },
    events: {
      control: "text",
      description: "JSON com os eventos: [{ date, label?, color?, intent? }]"
    },
    eventDisplay: {
      control: "inline-radio",
      options: ["dots", "count", "list"],
      description: "Como os eventos do dia são exibidos"
    },
    testid: { control: "text", description: "Propaga data-testid para o calendário e suas partes" }
  }),
  args: {
    lang: "en",
    localeJson: "",
    theme: "auto",
    intent: "primary",
    accentColor: "",
    value: "",
    min: "",
    max: "",
    events: "",
    eventDisplay: "dots",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  lang: ArkDatepickerLang;
  localeJson: string;
  theme: NonNullable<ArkCalendarStyleOptions["theme"]>;
  intent: NonNullable<ArkCalendarStyleOptions["intent"]>;
  accentColor: string;
  value: string;
  min: string;
  max: string;
  events: string;
  eventDisplay: "dots" | "count" | "list";
  testid: string;
};

function createCalendar(args: Partial<StoryArgs>): HTMLElement {
  const el = document.createElement("ark-calendar");
  el.setAttribute("lang", args.lang || "en");
  el.setAttribute("theme", args.theme || "auto");
  el.setAttribute("intent", args.intent || "primary");
  if (args.value) el.setAttribute("value", args.value);
  if (args.min) el.setAttribute("min", args.min);
  if (args.max) el.setAttribute("max", args.max);
  if (args.accentColor) el.setAttribute("accent-color", args.accentColor);
  if (args.lang === "custom" && args.localeJson) el.setAttribute("locale-json", args.localeJson);
  if (args.events) el.setAttribute("events", args.events);
  if (args.events && args.eventDisplay) el.setAttribute("event-display", args.eventDisplay);
  if (args.testid) el.setAttribute("testid", args.testid);
  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createCalendar(args)
};

export const WithMinMax = {
  args: {
    lang: "pt",
    // "sv" escreve a data local como YYYY-MM-DD; o toISOString() a daria em UTC, que pode ser outro dia.
    min: new Date(new Date().getFullYear(), new Date().getMonth(), 5).toLocaleDateString("sv"),
    max: new Date(new Date().getFullYear(), new Date().getMonth(), 25).toLocaleDateString("sv")
  },
  render: Playground.render
};

export const DarkTheme = {
  args: { theme: "dark", intent: "info" },
  render: Playground.render
};

export const CustomLocale = {
  // `lang="custom"` não é um idioma: só avisa ao componente que os textos vêm de `locale-json`.
  parameters: { a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } },
  args: {
    lang: "custom",
    localeJson: JSON.stringify({
      months: [
        "Yanvar",
        "Fevral",
        "Mart",
        "Aprel",
        "May",
        "İyun",
        "İyul",
        "Avqust",
        "Sentyabr",
        "Oktyabr",
        "Noyabr",
        "Dekabr"
      ],
      weekdaysMin: ["B", "BE", "ÇA", "Ç", "CA", "C", "Ş"],
      today: "Bu gün",
      clear: "Təmizlə"
    })
  },
  render: Playground.render
};

export const SelectsClickedDay = {
  args: { lang: "en" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendar = canvasElement.querySelector("ark-calendar")!;
    const day = canvasElement.querySelector<HTMLButtonElement>('[data-ark="calendar-day"][data-date$="-15"]')!;
    const iso = day.getAttribute("data-date")!;

    await userEvent.click(day);

    // Regressão do off-by-one de timezone: o valor deve ser EXATAMENTE o dia clicado.
    await expect(calendar).toHaveAttribute("value", iso);
    const selected = canvasElement.querySelector(`[data-date="${iso}"]`);
    await expect(selected).toHaveAttribute("aria-pressed", "true");
  }
};

function sampleEvents(): string {
  const now = new Date();
  const iso = (day: number): string => {
    const d = new Date(now.getFullYear(), now.getMonth(), day);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  return JSON.stringify([
    { date: iso(5), label: "Reunião de equipe", intent: "info" },
    { date: iso(5), label: "Entrega do relatório", intent: "danger" },
    { date: iso(12), label: "Aniversário", color: "#7c3aed" },
    { date: iso(18), label: "Sprint review", intent: "success" },
    { date: iso(18), label: "Retro", intent: "warning" },
    { date: iso(18), label: "Planning", intent: "info" }
  ]);
}

export const EventsDots = {
  args: { lang: "pt", events: sampleEvents(), eventDisplay: "dots" },
  render: Playground.render
};

export const EventsCount = {
  args: { lang: "pt", events: sampleEvents(), eventDisplay: "count" },
  render: Playground.render
};

export const EventsList = {
  args: { lang: "pt", events: sampleEvents(), eventDisplay: "list" },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.style.maxWidth = "640px";
    wrap.appendChild(createCalendar(args));
    return wrap;
  }
};

export const EventsRender = {
  args: EventsDots.args,
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Dia 5 tem 2 eventos: marcadores visíveis e aria-label anunciando.
    const day = canvasElement.querySelector<HTMLButtonElement>('[data-ark="calendar-day"][data-date$="-05"]')!;
    const dots = day.querySelector('[data-ark="calendar-event"]');

    await expect(dots).not.toBeNull();
    await expect(day.getAttribute("aria-label")).toMatch(/, eventos: 2$/);
  }
};

export const ViewsNavigation = {
  args: { lang: "en" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const title = canvasElement.querySelector<HTMLButtonElement>('[data-ark="calendar-title"]')!;

    // dias → meses
    await userEvent.click(title);
    const month = canvasElement.querySelector<HTMLButtonElement>('[data-ark="calendar-month"][data-month="0"]');
    await expect(month).not.toBeNull();

    // meses → anos
    await userEvent.click(canvasElement.querySelector<HTMLButtonElement>('[data-ark="calendar-title"]')!);
    const year = canvasElement.querySelector<HTMLButtonElement>('[data-ark="calendar-year"]');
    await expect(year).not.toBeNull();

    // ano → meses → mês → dias
    await userEvent.click(year!);
    await userEvent.click(
      canvasElement.querySelector<HTMLButtonElement>('[data-ark="calendar-month"][data-month="2"]')!
    );
    const day = canvasElement.querySelector('[data-ark="calendar-day"][data-date$="-03-01"]');
    await expect(day).not.toBeNull();
  }
};

export const KeyboardNavigation = {
  args: { lang: "en" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const day15 = canvasElement.querySelector<HTMLButtonElement>('[data-date$="-15"]')!;
    day15.focus();

    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement?.getAttribute("data-date")).toMatch(/-16$/);

    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement?.getAttribute("data-date")).toMatch(/-23$/);

    await userEvent.keyboard("{Home}");
    await expect(document.activeElement?.getAttribute("data-date")).toMatch(/-01$/);
  }
};

// A troca de mês vai ao leitor de tela pelo anunciador do core, não por um aria-live no botão do título.
export const AnnouncesPeriod = {
  args: { lang: "pt", value: "2026-09-15" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const title = canvasElement.querySelector('[data-ark="calendar-title"]') as HTMLElement;
    const announcer = (): string => document.querySelector('[data-ark="announcer"]')?.textContent ?? "";
    await expect(title).not.toHaveAttribute("aria-live");
    await userEvent.click(canvasElement.querySelector('[data-ark="calendar-next"]')!);
    const next = (canvasElement.querySelector('[data-ark="calendar-title"]') as HTMLElement).textContent ?? "";
    await expect(next).not.toBe(title.textContent);
    await waitFor(() => expect(announcer()).toContain(next));
  }
};

// O host é `display: block`: um `width` nele vale (um custom element nasce inline, onde a largura é ignorada).
export const HostWidth = {
  render: () => {
    const box = document.createElement("div");
    box.style.width = "480px";
    const el = createCalendar({ lang: "pt" });
    el.style.width = "320px";
    box.append(el);
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-calendar") as HTMLElement;
    await expect(getComputedStyle(el).display).toBe("block");
    await expect(Math.round(el.getBoundingClientRect().width)).toBe(320);
  }
};

// Uma data que não existe (31 de fevereiro, a data zero do MySQL) não marca dia nenhum, e um limite impossível não limita,
// como no campo nativo: o calendário marcava 3 de março, um dia que ninguém escolheu.
export const ImpossibleDateSelectsNothing = {
  render: () => createCalendar({ lang: "pt", value: "2026-02-31" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendar = canvasElement.querySelector("ark-calendar") as HTMLElement;
    const chosen = (): string[] =>
      Array.from(calendar.querySelectorAll<HTMLElement>('[aria-pressed="true"]'), (day) => day.dataset.date ?? "");
    for (const value of ["2026-02-31", "2026-13-45", "0000-00-00", "2027-02-29"]) {
      calendar.setAttribute("value", value);
      await expect(chosen(), value).toEqual([]);
    }
    calendar.setAttribute("value", "2028-02-29");
    await expect(chosen()).toEqual(["2028-02-29"]);

    calendar.setAttribute("value", "2026-03-15");
    for (const limit of ["min", "max"]) {
      calendar.setAttribute(limit, "2026-02-31");
      await expect(calendar.querySelectorAll('[data-ark="calendar-day"]:disabled'), limit).toHaveLength(0);
      calendar.removeAttribute(limit);
    }
  }
};

// Com a letra a 200% o botão do dia para na largura da coluna. Ele mantinha os 2.25rem, cobria o vizinho da esquerda, e
// tocar na metade direita do 24 escolhia o 25.
export const LargeTextKeepsTheDays = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const box = document.createElement("div");
    box.style.width = "288px";
    box.append(createCalendar({ lang: "pt", value: "2026-12-10" }));
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root = document.documentElement;
    const days = (): HTMLElement[] =>
      Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-ark="calendar-day"]'));
    /** Dias que o toque a três quartos do número não escolhe. */
    const missed = (): string[] => {
      const lost: string[] = [];
      for (const day of days()) {
        const number = document.createRange();
        number.selectNodeContents(day);
        const { left, top, width, height } = number.getBoundingClientRect();
        const hit = document.elementFromPoint(left + width * 0.75, top + height / 2);
        if (!day.contains(hit)) lost.push(day.dataset.date ?? "");
      }
      return lost;
    };
    await expect(Math.round(days()[0].getBoundingClientRect().width)).toBe(36);
    try {
      root.style.fontSize = "200%";
      await expect(missed()).toEqual([]);
      const column = (days()[0].parentElement as HTMLElement).getBoundingClientRect().width / 7;
      await expect(days()[0].getBoundingClientRect().width).toBeLessThanOrEqual(column + 0.5);
    } finally {
      root.style.fontSize = "";
    }
  }
};

/** Data local em ISO, a `days` dias de hoje. */
function isoFromToday(days: number): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Dia `day` do mês que está a `months` meses do atual, em ISO. */
function isoInMonth(months: number, day: number): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + months, day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const part = (root: Element, name: string): HTMLButtonElement =>
  root.querySelector<HTMLButtonElement>(`[data-ark="calendar-${name}"]`) as HTMLButtonElement;
const dayOf = (root: Element, iso: string): HTMLButtonElement =>
  root.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`) as HTMLButtonElement;
/** O que tem o foco, por um nome curto: a data do dia, a parte do calendário ou a tag. */
const focused = (): string => {
  const active = document.activeElement as HTMLElement | null;
  return active?.dataset.date ?? active?.dataset.ark?.replace("calendar-", "") ?? active?.tagName ?? "";
};
const tabStops = (root: Element): string[] =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-date][tabindex="0"]'), (day) => day.dataset.date ?? "");

// O Tab da grade vai a um dia que dá para escolher: com hoje ou o dia 1 fora de `min` e `max`, a parada era um botão
// desabilitado, o Tab pulava todos os dias e, num intervalo fechado, nenhuma tecla escolhia a data. Sem data escolhida,
// o calendário abre no mês mais próximo com algum dia habilitado, e as teclas param nas pontas do intervalo.
export const KeyboardReachesTheEnabledDays = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-start gap-4";
    wrap.append(
      createCalendar({ lang: "pt", min: isoFromToday(1), testid: "tomorrow" }),
      createCalendar({ lang: "pt", min: isoInMonth(1, 10), max: isoInMonth(1, 20), testid: "window" }),
      createCalendar({ lang: "pt", max: isoInMonth(-2, 14), testid: "past" }),
      createCalendar({ lang: "pt", value: "2020-03-10", min: "2020-06-16", testid: "closed-month" }),
      createCalendar({ lang: "pt", min: isoFromToday(5), max: isoFromToday(2), testid: "empty" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendar = (testid: string): HTMLElement =>
      canvasElement.querySelector(`ark-calendar[testid="${testid}"]`) as HTMLElement;

    const tomorrow = calendar("tomorrow");
    part(tomorrow, "next").focus();
    await userEvent.tab();
    await expect(focused()).toBe(isoFromToday(1));
    await userEvent.keyboard("{Enter}");
    await expect(tomorrow).toHaveAttribute("value", isoFromToday(1));

    const range = calendar("window");
    const [first, last] = [isoInMonth(1, 10), isoInMonth(1, 20)];
    part(range, "next").focus();
    await userEvent.tab();
    await expect(focused()).toBe(first);
    for (const [key, expected] of [
      ["ArrowLeft", first],
      ["PageDown", last],
      ["ArrowDown", last],
      ["PageUp", first],
      ["End", last],
      ["Home", first],
      ["ArrowRight", isoInMonth(1, 11)]
    ]) {
      await userEvent.keyboard(`{${key}}`);
      await expect(focused(), key).toBe(expected);
    }
    await userEvent.keyboard("{Enter}");
    await expect(range).toHaveAttribute("value", isoInMonth(1, 11));

    // Só datas passadas: abre no mês do `max`.
    await expect(tabStops(calendar("past"))).toEqual([isoInMonth(-2, 1)]);

    // Um `max` que chega depois, sem data escolhida, leva a tela junto; com data escolhida ela fica onde está.
    const late = calendar("past");
    late.setAttribute("max", isoInMonth(-3, 9));
    await expect(dayOf(late, isoInMonth(-3, 9))).toBeEnabled();
    range.setAttribute("max", isoInMonth(4, 1));
    range.setAttribute("min", isoInMonth(3, 1));
    await expect(dayOf(range, isoInMonth(1, 11))).not.toBeNull();

    // Nenhum dia para escolher à vista: a grade sai do Tab, e nada quebra.
    await expect(tabStops(calendar("closed-month"))).toEqual([]);
    await expect(tabStops(calendar("empty"))).toEqual([]);
    part(calendar("closed-month"), "next").focus();
    await userEvent.tab();
    await expect(focused()).toBe("today");
  }
};

// A parada do Tab segue o foco: depois de uma seta, o Tab sai da grade em vez de voltar ao dia de origem. Um redesenho
// no meio do caminho (`events` novo) não muda isso.
export const TabStopFollowsTheFocus = {
  render: () => createCalendar({ lang: "pt", value: "2026-06-10" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendar = canvasElement.querySelector("ark-calendar") as HTMLElement;
    dayOf(calendar, "2026-06-10").focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(focused()).toBe("2026-06-09");
    await expect(tabStops(calendar)).toEqual(["2026-06-09"]);
    calendar.setAttribute("events", '[{"date":"2026-06-20","label":"Entrega"}]');
    await expect(focused()).toBe("2026-06-09");
    await expect(tabStops(calendar)).toEqual(["2026-06-09"]);
    await userEvent.tab();
    await expect(focused()).toBe("today");
    await userEvent.tab({ shift: true });
    await expect(focused()).toBe("2026-06-09");
    // O dia com o foco sai da tela: o foco vai à parada do Tab do mês novo.
    calendar.setAttribute("value", "2026-08-21");
    await expect(focused()).toBe("2026-08-21");
  }
};

// Trocar de mês ou de ano pelo título mantém o foco no calendário: no mesmo controle ou, quando ele saiu da tela, no
// título. O foco caía no `body`, e a segunda tecla não fazia nada.
export const MonthsAndYearsKeepTheFocus = {
  render: () => createCalendar({ lang: "pt", value: "2026-06-15" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendar = canvasElement.querySelector("ark-calendar") as HTMLElement;
    const title = (): string => part(calendar, "title").textContent ?? "";
    const press = async (key: string): Promise<void> => {
      await userEvent.keyboard(`{${key}}`);
    };

    part(calendar, "title").focus();
    await press("Enter");
    await expect([focused(), title()]).toEqual(["title", "2026"]);
    await press("Enter");
    await expect([focused(), title()]).toEqual(["title", "2016–2027"]);
    await press("Enter");
    await expect([focused(), title()]).toEqual(["title", "Junho 2026"]);

    await press("Enter");
    part(calendar, "prev").focus();
    await press("Enter");
    await press("Enter");
    await expect([focused(), title()]).toEqual(["prev", "2024"]);
    calendar.querySelector<HTMLElement>('[data-month="2"]')?.focus();
    await press("Enter");
    await expect([focused(), title()]).toEqual(["title", "Março 2024"]);

    await press("Enter");
    await press("Enter");
    part(calendar, "next").focus();
    await press("Enter");
    await press("Enter");
    await expect([focused(), title()]).toEqual(["next", "2040–2051"]);
    calendar.querySelector<HTMLElement>('[data-year="2041"]')?.focus();
    await press("Enter");
    await expect([focused(), title()]).toEqual(["title", "2041"]);

    // Um atributo trocado pelo app com o foco num mês também o devolve ao mês.
    calendar.querySelector<HTMLElement>('[data-month="7"]')?.focus();
    calendar.setAttribute("intent", "success");
    await expect((document.activeElement as HTMLElement).dataset.month).toBe("7");
  }
};

// O nome do dia traz o dia da semana, que na tela vem da coluna; as setas dizem o que pulam em cada lista; e o mês e o
// ano escolhidos e os atuais têm o mesmo estado que os dias já tinham.
export const NamesAndStates = {
  render: () => createCalendar({ lang: "pt", value: "2026-12-17" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendar = canvasElement.querySelector("ark-calendar") as HTMLElement;
    const label = (el: Element | null): string => el?.getAttribute("aria-label") ?? "";
    const now = new Date();

    await expect(label(dayOf(calendar, "2026-12-17"))).toBe("Quinta, 17 Dezembro 2026");
    await expect(calendar.querySelector('[title="Quinta"]')?.closest("[aria-hidden]")).not.toBeNull();
    for (const [lang, day, month, year, years] of [
      [
        "pt",
        "Quinta, 17 Dezembro 2026",
        "Mês anterior|Próximo mês",
        "Ano anterior|Próximo ano",
        "12 anos anteriores|Próximos 12 anos"
      ],
      [
        "en",
        "Thursday, 17 December 2026",
        "Previous month|Next month",
        "Previous year|Next year",
        "Previous 12 years|Next 12 years"
      ],
      [
        "es",
        "Jueves, 17 Diciembre 2026",
        "Mes anterior|Mes siguiente",
        "Año anterior|Año siguiente",
        "12 años anteriores|12 años siguientes"
      ]
    ]) {
      calendar.setAttribute("lang", lang);
      const arrows = (): string => `${label(part(calendar, "prev"))}|${label(part(calendar, "next"))}`;
      await expect(label(dayOf(calendar, "2026-12-17"))).toBe(day);
      await expect(arrows()).toBe(month);
      part(calendar, "title").click();
      await expect(arrows()).toBe(year);
      part(calendar, "title").click();
      await expect(arrows()).toBe(years);
      part(calendar, "title").click();
    }

    const pressed = (): string[] =>
      Array.from(calendar.querySelectorAll('[aria-pressed="true"]'), (el) => el.textContent ?? "");
    const current = (): string[] =>
      Array.from(calendar.querySelectorAll('[aria-current="date"]'), (el) => el.textContent ?? "");
    calendar.setAttribute("value", `${now.getFullYear()}-${now.getMonth() === 0 ? "02" : "01"}-10`);
    part(calendar, "title").click();
    await expect(pressed()).toEqual([now.getMonth() === 0 ? "Feb" : "Ene"]);
    await expect(current()).toHaveLength(1);
    await expect(current()).not.toEqual(pressed());
    part(calendar, "title").click();
    await expect(pressed()).toEqual([String(now.getFullYear())]);
    await expect(current()).toEqual([String(now.getFullYear())]);
  }
};

// Em `list` os eventos estão escritos no dia, e o nome do botão, que substitui o texto de dentro dele, os leva também:
// os três primeiros e quantos faltam. O `+N` herda a cor do dia, legível no dia escolhido em todos os intents.
export const ListNamesTheEvents = {
  render: () => {
    const events = JSON.stringify([
      { date: "2026-06-10", label: "Consulta" },
      { date: "2026-06-11", label: "Retro" },
      { date: "2026-06-11", label: "Entrega" },
      ...["Planejamento", "Revisão", "Almoço", "Aula", "Treino"].map((label) => ({ date: "2026-06-12", label })),
      { date: "2026-06-15" }
    ]);
    const wrap = document.createElement("div");
    wrap.className = "grid gap-3";
    for (const theme of ["light", "dark"] as const) {
      for (const intent of ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const) {
        wrap.append(createCalendar({ lang: "pt", value: "2026-06-12", theme, intent, events, eventDisplay: "list" }));
      }
    }
    wrap.append(createCalendar({ lang: "pt", value: "2026-06-12", events, eventDisplay: "count", testid: "count" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendars = Array.from(canvasElement.querySelectorAll<HTMLElement>('ark-calendar[event-display="list"]'));
    const name = (root: Element, day: string): string | null =>
      dayOf(root, `2026-06-${day}`).getAttribute("aria-label");
    await expect(name(calendars[0], "10")).toBe("Quarta, 10 Junho 2026, eventos: 1 (Consulta)");
    await expect(name(calendars[0], "11")).toBe("Quinta, 11 Junho 2026, eventos: 2 (Retro, Entrega)");
    await expect(name(calendars[0], "12")).toBe("Sexta, 12 Junho 2026, eventos: 5 (Planejamento, Revisão, Almoço, +2)");
    await expect(name(calendars[0], "15")).toBe("Segunda, 15 Junho 2026, eventos: 1");
    const count = canvasElement.querySelector('ark-calendar[testid="count"]') as HTMLElement;
    await expect(name(count, "12")).toBe("Sexta, 12 Junho 2026, eventos: 5");

    for (const calendar of calendars) {
      const more = calendar.querySelector('[aria-pressed="true"] [data-ark="calendar-event-more"]') as HTMLElement;
      const label = `${calendar.getAttribute("theme")} ${calendar.getAttribute("intent")}`;
      await expect(more.textContent).toBe("+3");
      await expect(textContrast(more), label).toBeGreaterThanOrEqual(4.5);
    }
  }
};

// O `ark-change` leva uma cópia da data: o app que soma um dia nela não muda o dia marcado. E quem leva o foco adiante
// no evento (ao campo seguinte do formulário) fica com ele.
export const ChangeEventIsSafeToUse = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-3";
    const next = document.createElement("input");
    next.setAttribute("aria-label", "Observação");
    wrap.append(createCalendar({ lang: "pt", value: "2026-06-15" }), next);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const calendar = canvasElement.querySelector("ark-calendar") as HTMLElement;
    const next = canvasElement.querySelector("input") as HTMLInputElement;
    const chosen = (): string[] =>
      Array.from(calendar.querySelectorAll<HTMLElement>('[aria-pressed="true"]'), (day) => day.dataset.date ?? "");
    calendar.addEventListener("ark-change", (event) => {
      const { date } = (event as CustomEvent<{ date: Date }>).detail;
      date.setDate(date.getDate() + 1);
    });

    await userEvent.click(dayOf(calendar, "2026-06-10"));
    await expect(chosen()).toEqual(["2026-06-10"]);
    await expect(focused()).toBe("2026-06-10");
    part(calendar, "next").click();
    part(calendar, "prev").click();
    await expect(chosen()).toEqual(["2026-06-10"]);

    calendar.addEventListener("ark-change", () => next.focus());
    await userEvent.click(dayOf(calendar, "2026-06-18"));
    await expect(calendar).toHaveAttribute("value", "2026-06-18");
    await expect(next).toHaveFocus();
  }
};
