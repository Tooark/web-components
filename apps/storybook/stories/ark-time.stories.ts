import type { ArkTimeFormat } from "@tooark/core";
import type { ArkTime } from "@tooark/web-components";
import { expect, spyOn, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";
import { controlClock } from "./clock";

const meta = {
  title: "Core/ArkTime",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Data e hora pelo `Intl`, sem dependência: `format="relative"` (padrão, "há 3 minutos", "ontem"), `date`, `time` ou `datetime`. `datetime` aceita ISO com fuso (`2026-09-15T13:00:00Z`), hora local sem fuso (`2026-09-15T10:00`) ou só a data (`2026-09-15`, contada em dias de calendário); a propriedade também aceita um `Date` ou ms. O conteúdo é um `<time datetime>` próprio, com a data completa no `title`. O relativo se atualiza sozinho na próxima vez em que o texto muda e para fora do documento ou com a aba oculta. O idioma é o `lang` (qualquer tag, como `pt-BR`), senão o de `setArkLocale()`, senão `en`.'
      }
    }
  },
  argTypes: withDocs("ark-time", {
    offsetMinutes: { control: { type: "number" }, description: "Minutos em relação a agora (negativo é passado)." },
    format: { control: "inline-radio", options: ["relative", "date", "time", "datetime"] },
    lang: { control: "select", options: ["en", "pt-BR", "es", "fr", "ja"] }
  }),
  args: { offsetMinutes: -180, format: "relative", lang: "pt-BR" }
};

export default meta;

type StoryArgs = { offsetMinutes: number; format: ArkTimeFormat; lang: string };

function createTime(datetime: string, attrs: Record<string, string> = {}): ArkTime {
  const el = document.createElement("ark-time");
  el.setAttribute("datetime", datetime);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
}

function ago(ms: number): string {
  return new Date(Date.now() - ms).toISOString();
}

function localDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const pad = (value: number): string => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const text = (el: Element): string => el.querySelector("time")?.textContent ?? "";

export const Playground = {
  render: (args: StoryArgs) => {
    const el = createTime(new Date(Date.now() + args.offsetMinutes * 60000).toISOString(), {
      format: args.format,
      lang: args.lang
    });
    const wrap = document.createElement("p");
    wrap.className = "text-sm";
    wrap.append("Atualizado ", el);
    return wrap;
  }
};

export const Formats = {
  parameters: {
    docs: {
      description: {
        story: "Os quatro formatos em três idiomas. Passe o mouse para ver a data completa no `title`."
      }
    }
  },
  render: () => {
    const table = document.createElement("table");
    table.className = "text-sm border-separate border-spacing-x-4 border-spacing-y-1";
    const instant = ago(3 * 3600000);
    const head = document.createElement("tr");
    // O canto é uma célula comum (um <th> vazio é um cabeçalho sem nome) e cada idioma é o cabeçalho da sua linha.
    head.appendChild(document.createElement("td"));
    for (const label of ["relative", "date", "time", "datetime"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.className = "text-left font-medium";
      th.textContent = label;
      head.appendChild(th);
    }
    table.appendChild(head);
    for (const lang of ["en", "pt-BR", "es"]) {
      const row = document.createElement("tr");
      const label = document.createElement("th");
      label.scope = "row";
      label.className = "text-left font-normal";
      label.textContent = lang;
      row.appendChild(label);
      for (const format of ["relative", "date", "time", "datetime"]) {
        const cell = document.createElement("td");
        cell.appendChild(createTime(instant, { format, lang }));
        row.appendChild(cell);
      }
      table.appendChild(row);
    }
    return table;
  }
};

export const Rules = {
  // Um dos casos é uma tag de idioma inválida, de propósito.
  parameters: { a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-1 text-sm";
    wrap.append(
      createTime(ago(2 * 3600000), { lang: "en", "data-case": "past" }),
      createTime(new Date(Date.now() + 2 * 3600000 + 30000).toISOString(), { lang: "en", "data-case": "future" }),
      createTime(ago(2 * 3600000), { lang: "pt-BR", "data-case": "pt" }),
      createTime(localDate(-1), { lang: "en", "data-case": "yesterday" }),
      createTime(localDate(0), { lang: "pt-BR", "data-case": "today" }),
      createTime("2026-09-15T13:00:00Z", { lang: "en", format: "date", "data-case": "absolute" }),
      createTime("2026-09-15", { lang: "en", format: "datetime", "data-case": "date-only" }),
      createTime("ontem à tarde", { lang: "en", "data-case": "invalid" }),
      createTime("2026-02-31", { lang: "en", "data-case": "impossible-day" }),
      createTime("2026-02-28T25:61", { lang: "en", "data-case": "impossible-hour" }),
      createTime(ago(60000), { lang: "xx-invalid-tag-!", "data-case": "bad-lang" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const byCase = (name: string): ArkTime => canvasElement.querySelector(`[data-case="${name}"]`) as ArkTime;

    await expect(text(byCase("past"))).toBe("2 hours ago");
    await expect(text(byCase("future"))).toBe("in 2 hours");
    // A tag inteira vai para o Intl.
    await expect(text(byCase("pt"))).toBe("há 2 horas");
    // Só a data conta dias de calendário.
    await expect(text(byCase("yesterday"))).toBe("yesterday");
    await expect(text(byCase("today"))).toBe("hoje");
    await expect(text(byCase("absolute"))).toBe(
      new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date("2026-09-15T13:00:00Z"))
    );
    // Só a data mostra só a data, mesmo em `datetime`, e fica no fuso local.
    await expect(text(byCase("date-only"))).toBe("Sep 15, 2026");
    await expect(byCase("date-only").querySelector("time")).toHaveAttribute("datetime", "2026-09-15");
    await expect(text(byCase("invalid"))).toBe("");
    await expect(byCase("invalid").querySelector("time")).not.toHaveAttribute("datetime");
    // Um dia ou uma hora que não existem também: 31 de fevereiro aparecia como 3 de março.
    for (const name of ["impossible-day", "impossible-hour"]) {
      await expect(text(byCase(name)), name).toBe("");
      await expect(byCase(name).querySelector("time"), name).not.toHaveAttribute("datetime");
    }
    await expect(text(byCase("bad-lang"))).toBe("1 minute ago");

    // O <time> leva o instante em ISO e a data completa no title; um title do host vence.
    const past = byCase("past");
    const time = past.querySelector("time")!;
    await expect(time).toHaveAttribute("datetime", past.date!.toISOString());
    await expect(time.getAttribute("title")).toBe(
      new Intl.DateTimeFormat("en", { dateStyle: "full", timeStyle: "short" }).format(past.date!)
    );
    past.setAttribute("title", "Último acesso");
    past.setAttribute("format", "relative");
    past.format = "time";
    await expect(time).not.toHaveAttribute("title");
    await expect(text(past)).toBe(new Intl.DateTimeFormat("en", { timeStyle: "short" }).format(past.date!));

    // A propriedade aceita Date e ms e grava o ISO; um formato desconhecido volta ao relativo.
    const instant = new Date(Date.now() - 5 * 60000);
    past.datetime = instant;
    await expect(past).toHaveAttribute("datetime", instant.toISOString());
    past.setAttribute("format", "calendar");
    await expect(past.format).toBe("relative");
    await expect(text(past)).toBe("5 minutes ago");
    past.datetime = instant.getTime() - 60000;
    await expect(text(past)).toBe("6 minutes ago");
    past.datetime = null;
    await expect(past.hasAttribute("datetime")).toBe(false);
    await expect(past.date).toBeNull();
    await expect(text(past)).toBe("");
  }
};

export const RelativeUpdates = {
  render: () => createTime(ago(3600000), { lang: "en" }),
  // O relativo muda sozinho na fronteira seguinte (58 s -> 1 min); fora do documento e com a aba oculta não agenda,
  // e a volta atualiza na hora. O relógio é o do teste.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-time") as ArkTime;
    const clock = controlClock();
    // O que o elemento agenda e cancela durante `change`: dispensa esperar para ver que nada acontece.
    const timersOf = (change: () => void): { scheduled: unknown[]; cancelled: unknown[] } => {
      const real = { setTimeout: window.setTimeout, clearTimeout: window.clearTimeout };
      const scheduled: unknown[] = [];
      const cancelled: unknown[] = [];
      Object.assign(window, {
        setTimeout: (run: () => void, ms: number) => {
          const id = real.setTimeout.call(window, run, ms);
          scheduled.push(id);
          return id;
        },
        clearTimeout: (id: number) => {
          cancelled.push(id);
          real.clearTimeout.call(window, id);
        }
      });
      change();
      Object.assign(window, real);
      return { scheduled, cancelled };
    };
    const showSeconds = (): void => {
      el.datetime = ago(58000);
    };
    showSeconds();
    await expect(text(el)).toBe("58 seconds ago");
    clock.advance(2000);
    await waitFor(() => expect(text(el)).toBe("1 minute ago"));

    const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, "hidden")!;
    let hidden = false;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
    const switchTab = (next: boolean): void => {
      hidden = next;
      document.dispatchEvent(new Event("visibilitychange"));
    };
    try {
      // Aba oculta: o timer para, e a volta à aba atualiza.
      let { scheduled } = timersOf(showSeconds);
      expect(scheduled).toHaveLength(1);
      expect(timersOf(() => switchTab(true))).toEqual({ scheduled: [], cancelled: scheduled });
      expect(timersOf(showSeconds).scheduled).toEqual([]);
      clock.advance(3000);
      await expect(text(el)).toBe("58 seconds ago");
      switchTab(false);
      await expect(text(el)).toBe("1 minute ago");

      // Fora do documento não atualiza; ao voltar, atualiza na hora.
      const parent = el.parentElement!;
      scheduled = timersOf(showSeconds).scheduled;
      expect(timersOf(() => el.remove())).toEqual({ scheduled: [], cancelled: scheduled });
      clock.advance(3000);
      await expect(text(el)).toBe("58 seconds ago");
      parent.appendChild(el);
      await expect(text(el)).toBe("1 minute ago");
    } finally {
      clock.restore();
      delete (document as { hidden?: boolean }).hidden;
      expect(Object.getOwnPropertyDescriptor(Document.prototype, "hidden")).toEqual(descriptor);
    }
  }
};

// Uma lista com muitas datas divide os formatadores do `Intl`, o timer e o ouvinte da aba: um de cada, e não um por data.
export const ManyDatesShareTheWork = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const list = canvasElement.firstElementChild as HTMLElement;
    const clock = controlClock();
    const real = {
      DateTimeFormat: Intl.DateTimeFormat,
      RelativeTimeFormat: Intl.RelativeTimeFormat,
      setTimeout: window.setTimeout,
      getTimezoneOffset: Date.prototype.getTimezoneOffset
    };
    let calls: string[] = [];
    const counted = <T extends object>(name: string, target: T): T =>
      new Proxy(target, {
        construct: (Constructor, args, newTarget) => {
          calls.push(name);
          return Reflect.construct(Constructor as never, args, newTarget);
        }
      });
    const listen = spyOn(document, "addEventListener");
    const unlisten = spyOn(document, "removeEventListener");
    const tabListeners = (spy: typeof listen | typeof unlisten): number =>
      spy.mock.calls.filter(([type]) => type === "visibilitychange").length;
    // O que muda na página durante `change`: os formatadores montados e os timers.
    const during = (change: () => void): string[] => {
      calls = [];
      Object.assign(window, {
        setTimeout: (run: () => void, ms: number) => {
          calls.push("setTimeout");
          return real.setTimeout.call(window, run, ms);
        }
      });
      change();
      Object.assign(window, { setTimeout: real.setTimeout });
      return calls.sort();
    };
    const ages = Array.from({ length: 30 }, (_, index) => index + 1);
    const shown = (): string[] => Array.from(list.children, text);
    const secondsAgo = (extra: number): string[] =>
      ages.map((age) => (age + extra === 1 ? "1 second ago" : `${age + extra} seconds ago`));
    try {
      Object.assign(Intl, {
        DateTimeFormat: counted("DateTimeFormat", real.DateTimeFormat),
        RelativeTimeFormat: counted("RelativeTimeFormat", real.RelativeTimeFormat)
      });
      const mounted = during(() => list.append(...ages.map((age) => createTime(ago(age * 1000), { lang: "en" }))));
      await expect(shown()).toEqual(secondsAgo(0));
      await expect(mounted).toEqual(["DateTimeFormat", "RelativeTimeFormat", "setTimeout"]);
      await expect(tabListeners(listen)).toBe(1);

      // O mesmo timer atualiza todas.
      clock.advance(5000);
      await waitFor(() => expect(shown()).toEqual(secondsAgo(5)), { timeout: 3000 });

      // Uma troca de fuso com a página aberta pede formatadores novos: os guardados seguem o fuso antigo.
      Date.prototype.getTimezoneOffset = () => 754;
      const moved = during(() => list.firstElementChild?.setAttribute("format", "datetime"));
      Date.prototype.getTimezoneOffset = real.getTimezoneOffset;
      await expect(moved.filter((name) => name === "DateTimeFormat")).toHaveLength(2);

      list.replaceChildren();
      await expect(tabListeners(unlisten)).toBe(1);
    } finally {
      const { setTimeout, getTimezoneOffset, ...formats } = real;
      Object.assign(Intl, formats);
      Object.assign(window, { setTimeout });
      Date.prototype.getTimezoneOffset = getTimezoneOffset;
      listen.mockRestore();
      unlisten.mockRestore();
      clock.restore();
    }
  }
};

export const TestHooks = {
  render: () => createTime("2026-09-15T13:00:00Z", { testid: "updated-at", lang: "en" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-time")!;
    await expect(el).toHaveAttribute("data-ark", "time");
    await expect(el).toHaveAttribute("data-testid", "updated-at");
    const time = el.querySelector("time")!;
    await expect(time).toHaveAttribute("data-ark", "time-value");
    await expect(time).toHaveAttribute("data-testid", "updated-at-value");
  }
};
