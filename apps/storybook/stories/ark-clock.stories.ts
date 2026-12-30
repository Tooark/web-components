import { type ArkIntent, type ArkTheme, setArkLocale } from "@tooark/core";
import { expect, userEvent, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";
import { expectTabPath } from "./tab-path";

const meta = {
  title: "Core/ArkClock",
  parameters: {
    docs: {
      description: {
        component:
          'Superfície de seleção de hora com colunas digitais roláveis (estilo DigitalClock do MUI). O valor é sempre 24h no formato HH:mm:ss; `hours-format="12"` muda apenas a exibição, adicionando a coluna AM/PM. Na coluna em foco, as setas, Page Up e Page Down (de cinco em cinco), Home, End e o número digitado levam à opção, e Enter ou Espaço a escolhe. Emite `ark-change` com `detail: { value }`.'
      }
    }
  },
  argTypes: withDocs("ark-clock", {
    value: { control: "text", description: "Hora em HH:mm ou HH:mm:ss (24h). Valor inválido é ignorado" },
    seconds: { control: "boolean", description: "Exibe a coluna de segundos" },
    stepMinutes: {
      control: { type: "number", min: 1, max: 30, step: 1 },
      description: "Intervalo da coluna de minutos (1 a 30; valores fora da faixa são ajustados)"
    },
    hoursFormat: { control: "inline-radio", options: ["24", "12"], description: "12 adiciona a coluna AM/PM" },
    lang: {
      control: "select",
      options: ["en", "pt", "es"],
      description: "Rótulos das colunas (Horas/Minutos/Segundos)"
    },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    testid: { control: "text", description: "Propaga data-testid para o relógio e cada coluna (`<testid>`-hours etc.)" }
  }),
  args: {
    value: "09:30",
    seconds: false,
    stepMinutes: 1,
    hoursFormat: "24",
    lang: "pt",
    intent: "primary",
    theme: "auto",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  value: string;
  seconds: boolean;
  stepMinutes: number;
  hoursFormat: "24" | "12";
  lang: string;
  intent: ArkIntent;
  theme: ArkTheme;
  testid: string;
};

export const Playground = {
  render: (args: StoryArgs) => {
    const el = document.createElement("ark-clock");
    if (args.value) el.setAttribute("value", args.value);
    if (args.seconds) el.setAttribute("seconds", "");
    if (args.stepMinutes && args.stepMinutes > 1) el.setAttribute("step-minutes", String(args.stepMinutes));
    if (args.testid) el.setAttribute("testid", args.testid);
    el.setAttribute("hours-format", args.hoursFormat);
    el.setAttribute("lang", args.lang);
    el.setAttribute("intent", args.intent);
    el.setAttribute("theme", args.theme);

    el.addEventListener("ark-change", (e) => {
      console.log("ark-change", (e as CustomEvent).detail);
    });

    return el;
  }
};

export const WithSeconds = {
  args: { seconds: true, value: "14:05:30" },
  render: Playground.render
};

export const TwelveHours = {
  args: { hoursFormat: "12", value: "15:45" },
  render: Playground.render
};

export const DarkTheme = {
  args: { theme: "dark", intent: "info" },
  render: Playground.render
};

export const SelectsTime = {
  args: { lang: "pt", value: "" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const clock = canvasElement.querySelector("ark-clock")!;
    const hour = canvasElement.querySelector<HTMLButtonElement>('[data-ark="clock-hours"] button[data-value="9"]')!;
    const minute = canvasElement.querySelector<HTMLButtonElement>(
      '[data-ark="clock-minutes"] button[data-value="30"]'
    )!;

    await userEvent.click(hour);
    await expect(clock).toHaveAttribute("value", "09:00:00");

    await userEvent.click(minute);
    await expect(clock).toHaveAttribute("value", "09:30:00");
    await expect(hour).toHaveAttribute("aria-selected", "true");
    await expect(minute).toHaveAttribute("aria-selected", "true");
  }
};

// O Tab para numa opção de cada coluna, a escolhida, e não na coluna, que o Firefox poria no caminho por ela rolar.
export const TabGoesFromChoiceToChoice = {
  render: () => {
    const wrap = document.createElement("div");
    const after = document.createElement("button");
    after.textContent = "Depois";
    wrap.append(make("ark-clock", { value: "09:30", lang: "pt" }), after);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const clock = canvasElement.querySelector<HTMLElement>("ark-clock")!;
    option(clock, "hours", 9).focus();
    await expectTabPath(["30", "Depois"]);
    await expectTabPath(["30", "09"], true);
  }
};

// lang="custom" com locale-json troca os rótulos das colunas, direto e através do ark-datepicker.
export const CustomLocale = {
  // `lang="custom"` não é um idioma: só avisa ao componente que os textos vêm de `locale-json`.
  parameters: { a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } },
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.gap = "24px";
    const clock = document.createElement("ark-clock");
    clock.setAttribute("lang", "custom");
    clock.setAttribute("locale-json", JSON.stringify({ hours: "Hrs", minutes: "Mins" }));
    const picker = document.createElement("ark-datepicker");
    picker.setAttribute("mode", "time");
    picker.setAttribute("lang", "custom");
    picker.setAttribute("locale-json", JSON.stringify({ hours: "Horas*" }));
    wrap.append(clock, picker);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [own, inner] = Array.from(canvasElement.querySelectorAll("ark-clock"));
    await expect(own.querySelector('[data-ark="clock-hours"]')).toHaveAttribute("aria-label", "Hrs");
    await expect(own.querySelector('[data-ark="clock-minutes"]')).toHaveAttribute("aria-label", "Mins");
    await expect(inner.querySelector('[data-ark="clock-hours"]')).toHaveAttribute("aria-label", "Horas*");
  }
};

// O host é `display: inline-block`: um `width` nele vale (um custom element nasce inline, onde a largura é ignorada).
export const HostWidth = {
  render: () => {
    const box = document.createElement("div");
    box.style.width = "480px";
    const el = document.createElement("ark-clock");
    el.style.width = "200px";
    box.append(el);
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-clock") as HTMLElement;
    await expect(getComputedStyle(el).display).toBe("inline-block");
    await expect(Math.round(el.getBoundingClientRect().width)).toBe(200);
  }
};

/** Um elemento com os atributos dados. */
function make(tag: string, attrs: Record<string, string>): HTMLElement {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
}

const column = (root: HTMLElement, name: string) => root.querySelector<HTMLElement>(`[data-ark="clock-${name}"]`)!;
const option = (root: HTMLElement, name: string, value: number) =>
  column(root, name).querySelector<HTMLButtonElement>(`button[data-value="${value}"]`)!;

/** A opção escolhida de cada coluna aparece inteira na parte visível dela. */
function chosenInView(root: HTMLElement): boolean[] {
  return ["hours", "minutes"].map((name) => {
    const box = column(root, name).getBoundingClientRect();
    const chosen = column(root, name).querySelector('[aria-selected="true"]')!.getBoundingClientRect();
    return box.height > 0 && chosen.top >= box.top && chosen.bottom <= box.bottom;
  });
}

// Numa coluna de 60 opções as setas levam dezenas de toques: Page Up e Page Down saltam cinco, e o número digitado leva
// à opção dele. Só o foco anda; quem escolhe a hora é o Enter, o Espaço ou o clique.
export const KeyboardShortcuts = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-start gap-4";
    wrap.append(
      make("ark-clock", { value: "09:30", lang: "pt", seconds: "" }),
      make("ark-clock", { value: "09:30", lang: "pt", "hours-format": "12", "step-minutes": "15" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [clock, half] = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-clock"));
    const focused = (): string => document.activeElement?.textContent?.trim() ?? "";
    const pause = (): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, 1100));
    const changes: string[] = [];
    clock.addEventListener("ark-change", (event) => changes.push((event as CustomEvent).detail.value));

    option(clock, "hours", 9).focus();
    for (const [keys, hour] of [
      ["{PageDown}", "14"],
      ["{PageDown}{PageDown}", "23"],
      ["{PageUp}", "18"],
      ["{Home}{PageUp}", "00"],
      // Um dígito, e o segundo que o completa.
      ["1", "01"],
      ["4", "14"]
    ]) {
      await userEvent.keyboard(keys);
      await expect(focused(), keys).toBe(hour);
    }
    // Depois da pausa começa outro número; dois dígitos que não são uma hora valem pelo segundo.
    await pause();
    await userEvent.keyboard("2");
    await expect(focused()).toBe("02");
    await userEvent.keyboard("7");
    await expect(focused()).toBe("07");
    // Uma tecla que não acha opção não mexe no foco.
    await userEvent.keyboard("x");
    await expect(focused()).toBe("07");

    // Cada coluna começa do zero.
    option(clock, "minutes", 30).focus();
    await userEvent.keyboard("45");
    await expect(focused()).toBe("45");
    option(clock, "seconds", 0).focus();
    await userEvent.keyboard("9");
    await expect(focused()).toBe("09");
    await expect(changes).toEqual([]);
    await expect(clock).toHaveAttribute("value", "09:30");

    // Com Ctrl, Alt ou Meta a tecla é do navegador (Ctrl+Page Down troca de aba).
    for (const key of ["PageDown", "PageUp", "4"]) {
      const press = new KeyboardEvent("keydown", { key, ctrlKey: true, bubbles: true, cancelable: true });
      document.activeElement?.dispatchEvent(press);
      await expect(press.defaultPrevented, key).toBe(false);
      await expect(focused()).toBe("09");
    }
    await userEvent.keyboard("{Enter}");
    await expect(changes).toEqual(["09:30:09"]);

    // Em 12 horas: 12 e 1; os minutos do passo (3 leva ao 30, 4 e 5 ao 45); A e P no período.
    column(half, "hours").querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    await userEvent.keyboard("12");
    await expect(focused()).toBe("12");
    column(half, "minutes").querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    await userEvent.keyboard("3");
    await expect(focused()).toBe("30");
    await pause();
    await userEvent.keyboard("45");
    await expect(focused()).toBe("45");
    column(half, "meridiem").querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    await userEvent.keyboard("p");
    await expect(focused()).toBe("PM");
    await userEvent.keyboard("a");
    await expect(focused()).toBe("AM");
  }
};

// Um minuto fora do passo não marca opção nenhuma, e a coluna ficava fora do Tab: sem ponteiro, não havia como escolher.
export const MinuteOffTheStep = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-start gap-4";
    wrap.append(
      make("ark-clock", { value: "10:07", "step-minutes": "15", lang: "pt" }),
      make("ark-datepicker", { value: "2026-12-28T10:07:00", "step-minutes": "15", lang: "pt" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const host of canvasElement.querySelectorAll<HTMLElement>("ark-datepicker, ark-clock:not(ark-datepicker *)")) {
      const changes: string[] = [];
      host.addEventListener("ark-change", (event) => {
        if (event.target === host) changes.push((event as CustomEvent<{ value: string }>).detail.value);
      });
      await expect(column(host, "minutes").querySelector('[aria-selected="true"]')).toBeNull();

      option(host, "hours", 10).focus();
      await userEvent.tab();
      await expect(option(host, "minutes", 0)).toHaveFocus();
      await userEvent.keyboard("{ArrowDown}{Enter}");
      await expect(option(host, "minutes", 15)).toHaveAttribute("aria-selected", "true");
      await expect(changes.map((value) => value.slice(-8))).toEqual(["10:15:00"]);
    }
  }
};

// A coluna só se centraliza com altura: a do popup nasce escondida, e a do relógio partia do topo da página na conta.
export const ChosenTimeInView = {
  render: () => {
    const wrap = document.createElement("div");
    const above = document.createElement("div");
    above.style.height = "600px";
    const dialog = make("ark-dialog", { label: "Horário", lang: "pt" });
    dialog.append(make("ark-clock", { value: "18:45", lang: "pt", "data-case": "dialog" }));
    wrap.append(
      above,
      make("ark-clock", { value: "09:30", lang: "pt", "data-case": "page" }),
      make("ark-datepicker", { input: "", label: "Início", value: "2026-12-28T18:45:00", lang: "pt" }),
      dialog
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = canvasElement.querySelector<HTMLElement>('[data-case="page"]')!;
    await waitFor(() => expect(chosenInView(page)).toEqual([true, true]));
    page.setAttribute("value", "15:05");
    await expect(chosenInView(page)).toEqual([true, true]);

    const picker = canvasElement.querySelector<HTMLElement>("ark-datepicker")!;
    const field = picker.querySelector("input")!;
    await userEvent.click(field);
    await waitFor(() => expect(chosenInView(picker)).toEqual([true, true]));
    // Fechado, o valor muda por fora; a nova abertura mostra o horário novo.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(column(picker, "hours").clientHeight).toBe(0));
    picker.setAttribute("value", "2026-12-28T05:10:00");
    await userEvent.click(field);
    await waitFor(() => expect(chosenInView(picker)).toEqual([true, true]));
    await userEvent.keyboard("{Escape}");

    const dialog = canvasElement.querySelector<HTMLElement>("ark-dialog")!;
    dialog.setAttribute("open", "");
    await waitFor(() => expect(chosenInView(dialog)).toEqual([true, true]));
  }
};

// Mudar cor, idioma ou passo refaz as colunas; quem anda pelas horas com o teclado continua onde estava.
export const RebuildKeepsTheFocus = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-start gap-4";
    const dialog = make("ark-dialog", { label: "Agendar", lang: "pt" });
    dialog.append(make("ark-datepicker", { input: "", label: "Início", value: "2026-12-28T09:30:00" }));
    wrap.append(make("ark-clock", { value: "09:30:00", seconds: "" }), dialog);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const clock = canvasElement.querySelector<HTMLElement>("ark-clock")!;
    const focused = () => (document.activeElement as HTMLElement).dataset.value;
    await waitFor(() => expect(chosenInView(clock)).toEqual([true, true]));

    option(clock, "hours", 9).focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
    await expect(focused()).toBe("15");
    const top = column(clock, "hours").scrollTop;
    for (const [name, value] of [
      ["intent", "danger"],
      ["theme", "dark"],
      ["testid", "hora"],
      ["lang", "es"],
      ["locale-json", '{"hours":"H"}']
    ]) {
      clock.setAttribute(name, value);
      await expect(column(clock, "hours")).toContainElement(document.activeElement as HTMLElement);
      await expect(focused()).toBe("15");
    }
    clock.removeAttribute("lang");
    clock.removeAttribute("locale-json");
    setArkLocale("es");
    await expect(focused()).toBe("15");
    setArkLocale(null);
    await expect(focused()).toBe("15");
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await expect(column(clock, "hours").scrollTop).toBe(top);

    // A opção saiu da lista: a parada do Tab da coluna. A coluna saiu: a das horas.
    option(clock, "minutes", 37).focus();
    clock.setAttribute("step-minutes", "15");
    await expect(option(clock, "minutes", 30)).toHaveFocus();
    option(clock, "seconds", 9).focus();
    clock.removeAttribute("seconds");
    await expect(option(clock, "hours", 9)).toHaveFocus();

    // Dentro de um diálogo, o Esc depois da troca fecha só o painel do campo.
    const dialog = canvasElement.querySelector<HTMLElement>("ark-dialog")!;
    dialog.setAttribute("open", "");
    const picker = dialog.querySelector<HTMLElement>("ark-datepicker")!;
    await waitFor(() => expect(picker.querySelector("input")).toHaveFocus());
    await userEvent.click(picker.querySelector("input")!);
    option(picker, "hours", 9).focus();
    picker.setAttribute("intent", "success");
    await expect(option(picker, "hours", 9)).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(column(picker, "hours").clientHeight).toBe(0));
    await expect(dialog).toHaveAttribute("open");
  }
};

// A rolagem da coluna recorta o que passa da borda: sem folga, o anel de foco perdia o lado esquerdo e as pontas da lista.
export const FocusRingFits = {
  render: () => make("ark-clock", { value: "00:59", lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const clock = canvasElement.querySelector<HTMLElement>("ark-clock")!;
    // As colunas acabam de se centralizar logo depois do primeiro desenho.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    for (const [name, value] of [
      ["hours", 0],
      ["hours", 23],
      ["minutes", 59]
    ] as const) {
      const chosen = option(clock, name, value);
      chosen.focus();
      // No WebKit a coluna só rola até a opção no quadro seguinte ao foco, e o anel pode chegar antes dela.
      await waitFor(() => {
        expect(getComputedStyle(chosen).boxShadow).toContain("0px 0px 0px 2px");
        const box = column(clock, name).getBoundingClientRect();
        const inner = chosen.getBoundingClientRect();
        const room = [inner.left - box.left, box.left + column(clock, name).clientWidth - inner.right];
        room.push(value === 0 ? inner.top - box.top : box.bottom - inner.bottom);
        expect(Math.min(...room)).toBeGreaterThanOrEqual(2);
      });
    }
  }
};

// AM e PM vêm do dicionário do idioma, no relógio e na agenda, e o `locale-json` os troca.
export const DayPeriodWords = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col items-start gap-4";
    const words = JSON.stringify({ dayPeriod: "Turno", am: "manhã", pm: "tarde" });
    wrap.append(
      make("ark-clock", { value: "15:45", "hours-format": "12", lang: "en" }),
      make("ark-clock", { value: "15:45", "hours-format": "12", lang: "es" }),
      make("ark-clock", { value: "15:45", "hours-format": "12", lang: "pt", "locale-json": words }),
      make("ark-scheduler", {
        "hours-format": "12",
        lang: "es",
        date: "2026-12-28",
        view: "day",
        "hour-start": "11",
        "hour-end": "13"
      })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const clocks = [...canvasElement.querySelectorAll<HTMLElement>("ark-clock")].map((clock) => {
      const list = column(clock, "meridiem");
      return [list.getAttribute("aria-label"), ...[...list.children].map((item) => item.textContent)];
    });
    await expect(clocks).toEqual([
      ["AM/PM", "AM", "PM"],
      ["Período", "a. m.", "p. m."],
      ["Turno", "manhã", "tarde"]
    ]);
    const scheduler = canvasElement.querySelector("ark-scheduler") as HTMLElement;
    await waitFor(() => expect(scheduler.textContent).toContain("11 a. m."));
    await expect(scheduler.textContent).toContain("12 p. m.");
    await expect(scheduler.textContent).not.toMatch(/\d (AM|PM)/);
  }
};
