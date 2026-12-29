import { setArkLocale } from "@tooark/core";
import type { ArkTimer } from "@tooark/web-components";
import { expect, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { controlClock } from "./clock";

const meta = {
  title: "Core/ArkTimer",
  argTypes: withDocs("ark-timer", {
    duration: { control: "text" },
    running: { control: "boolean" },
    warnAt: { control: "number" },
    label: { control: "text" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] }
  }),
  args: { duration: "5:00", running: true, warnAt: 60, label: "Simulado", size: "md", lang: "pt" },
  parameters: {
    docs: {
      description: {
        component:
          'Temporizador: o host é um `role="timer"` com o tempo em `mm:ss`. Com `duration` (segundos, `mm:ss` ou `hh:mm:ss`) ou `deadline` (hora absoluta, para sincronizar com o servidor) conta para trás e para em zero com `ark-expire`; sem os dois, conta para cima. `running` liga e desliga; `warn-at` muda a cor perto do fim e `announce-at` anuncia o que falta nesses marcos, nunca a cada segundo. Emite `ark-tick` a cada segundo.'
      }
    }
  }
};

export default meta;

const createTimer = (attrs: Record<string, string>): ArkTimer => {
  const timer = document.createElement("ark-timer") as ArkTimer;
  timer.setAttribute("lang", "pt");
  for (const [name, value] of Object.entries(attrs)) timer.setAttribute(name, value);
  return timer;
};

const text = (timer: HTMLElement): string => timer.querySelector('[data-ark="timer-time"]')?.textContent ?? "";

const region = (kind: "polite" | "assertive"): Element | null =>
  document.querySelector(`[data-ark="announcer-${kind}"]`);

/** Texto que está na região lida pelo leitor de tela. */
const announced = (kind: "polite" | "assertive"): string => region(kind)?.textContent ?? "";

type StoryArgs = { duration: string; running: boolean; warnAt: number; label: string; size: string; lang: string };

export const Playground = {
  render: (args: StoryArgs) => {
    const attrs: Record<string, string> = { label: args.label, size: args.size, lang: args.lang };
    if (args.duration) attrs.duration = args.duration;
    if (args.running) attrs.running = "";
    if (args.warnAt) attrs["warn-at"] = String(args.warnAt);
    return createTimer(attrs);
  }
};

// Regressiva curta: mostra a duração, entra no aviso em warn-at, anuncia o marco, para em zero com ark-expire.
export const CountdownExpires = {
  render: () => createTimer({ duration: "3", "warn-at": "2", label: "Desafio" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timer = canvasElement.querySelector<ArkTimer>("ark-timer")!;
    await expect(within(canvasElement).getByRole("timer", { name: "Desafio" })).toBe(timer);
    await waitFor(() => expect(text(timer)).toBe("00:03"));
    const events: string[] = [];
    timer.addEventListener("ark-tick", (event) => events.push(`tick:${(event as CustomEvent).detail.seconds}`));
    timer.addEventListener("ark-expire", () => events.push("expire"));
    const clock = controlClock();
    try {
      timer.start();
      clock.advance(1000);
      await waitFor(() => expect(timer).toHaveAttribute("data-ark-warning"));
      const region = document.querySelector('[data-ark="announcer"]');
      await waitFor(() => expect(region?.textContent).toContain("Faltam 2 segundos"));
      clock.advance(1000);
      await waitFor(() => expect(text(timer)).toBe("00:01"));
      clock.advance(1000);
      await waitFor(() => expect(events).toContain("expire"));
      await expect(text(timer)).toBe("00:00");
      await expect(timer.running).toBe(false);
      await expect(timer).toHaveAttribute("data-ark-expired");
      await expect(events).toEqual(["tick:2", "tick:1", "tick:0", "expire"]);
      await waitFor(() => expect(region?.textContent).toContain("O tempo acabou"));
    } finally {
      clock.restore();
    }
  }
};

// Cronômetro (sem duration): conta para cima; pausar guarda o tempo e reset volta a zero.
export const StopwatchPauseReset = {
  render: () => createTimer({ running: "" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timer = canvasElement.querySelector<ArkTimer>("ark-timer")!;
    await expect(timer).toHaveAccessibleName("Cronômetro");
    const clock = controlClock();
    try {
      // Ele já conta desde o render: volta a zero no relógio do teste.
      timer.reset();
      clock.advance(1000);
      await waitFor(() => expect(text(timer)).toBe("00:01"));
      timer.pause();
      clock.advance(5000);
      // Mais que o intervalo em que ele se redesenha.
      await new Promise((resolve) => setTimeout(resolve, 400));
      await expect(text(timer)).toBe("00:01");
      timer.start();
      clock.advance(1000);
      await waitFor(() => expect(text(timer)).toBe("00:02"));
      timer.reset();
      await expect(text(timer)).toBe("00:00");
      await expect(timer.seconds).toBe(0);
    } finally {
      clock.restore();
    }
  }
};

// deadline: a hora absoluta decide o que falta (o app a sincroniza com o servidor); passa de uma hora em h:mm:ss.
export const Deadline = {
  render: () => createTimer({ deadline: new Date(Date.now() + 2 * 3600 * 1000 + 5000).toISOString() }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timer = canvasElement.querySelector<ArkTimer>("ark-timer")!;
    const clock = controlClock();
    try {
      timer.setAttribute("deadline", new Date(Date.now() + 2 * 3600 * 1000 + 5000).toISOString());
      await expect(text(timer)).toBe("2:00:05");
    } finally {
      clock.restore();
    }
  }
};

// Uma contagem que já começa em zero (a prova recarregada depois do prazo) termina como as outras, uma vez só. O fim sai
// num tique, e não na montagem: os ouvintes entram aqui depois do elemento na página, como nos wrappers.
export const AlreadyOver = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const clock = controlClock();
    const at = (offset: number): string => new Date(Date.now() + offset).toISOString();
    const cases: Array<[name: string, attrs: Record<string, string>, act?: (timer: ArkTimer) => void]> = [
      ["contagem comum", { duration: "1", running: "" }, () => clock.advance(1000)],
      ["prazo vencido", { deadline: at(-60000), running: "" }],
      [
        "prazo regravado para o passado",
        { deadline: at(3600000), running: "" },
        (timer) => timer.setAttribute("deadline", at(-60000))
      ],
      ["start() depois do prazo", { deadline: at(-60000) }, (timer) => timer.start()],
      ["duration 0", { duration: "0", running: "" }]
    ];
    region("assertive")?.replaceChildren();
    try {
      const ends: string[] = [];
      const timers = cases.map(([name, attrs, act]) => {
        const timer = createTimer({ ...attrs, label: name });
        canvasElement.firstElementChild?.append(timer);
        timer.addEventListener("ark-expire", () => ends.push(name));
        act?.(timer);
        return timer;
      });
      const once = cases.map(([name]) => name).sort();
      await waitFor(() => expect([...ends].sort()).toEqual(once));
      await waitFor(() => expect(announced("assertive")).toBe("O tempo acabou"));
      // Mais que o intervalo em que ele se redesenha: nenhum termina de novo.
      await new Promise((resolve) => setTimeout(resolve, 600));
      await expect([...ends].sort()).toEqual(once);
      for (const timer of timers) {
        await expect(timer.running, timer.getAttribute("label") ?? "").toBe(false);
        await expect(text(timer)).toBe("00:00");
        await expect(timer).toHaveAttribute("data-ark-expired");
      }
    } finally {
      clock.restore();
    }
  }
};

// Um `deadline` vazio ou inválido, o que um formulário ou um servidor manda quando não há prazo, vale como ausente: conta a
// `duration`, ou para cima sem ela. Valia como prazo vencido.
export const MissingDeadline = {
  render: () => {
    const wrap = document.createElement("div");
    for (const deadline of ["", "amanhã"]) {
      wrap.append(
        createTimer({ deadline, duration: "90", "data-case": "01:28" }),
        createTimer({ deadline, "data-case": "00:02" })
      );
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timers = Array.from(canvasElement.querySelectorAll<ArkTimer>("ark-timer"));
    const clock = controlClock();
    try {
      for (const timer of timers) timer.start();
      clock.advance(2000);
      await waitFor(() => expect(timers.map(text)).toEqual(timers.map((timer) => timer.dataset.case)));
      await expect(timers.every((timer) => timer.running)).toBe(true);
    } finally {
      clock.restore();
    }
  }
};

// O relógio salta quando o computador volta da suspensão, a página trava ou a aba fica escondida. O marco pulado é avisado
// assim mesmo, com o tempo que falta de verdade; um salto que passa também do zero dá só o aviso do fim.
export const AnnouncesSkippedMark = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const clock = controlClock();
    // Doze segundos à frente, com o relógio levado de uma vez `ms` adiante. Devolve os segundos de cada `ark-tick`.
    const jump = async (attrs: Record<string, string>, ms: number): Promise<number[]> => {
      for (const kind of ["polite", "assertive"] as const) region(kind)?.replaceChildren();
      const ticks: number[] = [];
      const timer = createTimer({ ...attrs, running: "" });
      timer.addEventListener("ark-tick", (event) => ticks.push((event as CustomEvent).detail.seconds));
      canvasElement.firstElementChild?.replaceChildren(timer);
      clock.advance(ms);
      await waitFor(() => expect(ticks).toHaveLength(2));
      return ticks;
    };
    const deadline = (): string => new Date(Date.now() + 12000).toISOString();
    try {
      for (const attrs of [
        () => ({ duration: "12", "warn-at": "10" }),
        () => ({ duration: "12", "announce-at": "10,9" }),
        () => ({ deadline: deadline(), "announce-at": "10" })
      ]) {
        await expect(await jump(attrs(), 4000)).toEqual([12, 8]);
        await waitFor(() => expect(announced("polite")).toBe("Faltam 8 segundos"));
      }
      await expect(await jump({ duration: "12", "warn-at": "10" }, 20000)).toEqual([12, 0]);
      await waitFor(() => expect(announced("assertive")).toBe("O tempo acabou"));
      await expect(announced("polite")).toBe("");
    } finally {
      clock.restore();
    }
  }
};

// A frase do aviso só existe em inglês, português e espanhol, e a duração dentro dela vem do `Intl`: as duas saem no mesmo
// idioma. Com a frase do app, a duração segue o `lang`.
export const AnnouncementInOneLanguage = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const english = "1 minute and 30 seconds left";
    const phrase = JSON.stringify({ timeRemaining: "Il reste {time}" });
    const cases: Array<[attrs: Record<string, string>, said: string]> = [
      [{ lang: "fr" }, english],
      [{ lang: "de" }, english],
      [{ lang: "en-GB" }, english],
      // Sem `lang`: vale o francês do `setArkLocale()`.
      [{ lang: "" }, english],
      [{ lang: "fr", "locale-json": phrase }, "Il reste 1 minute et 30 secondes"],
      [{ lang: "es" }, "Quedan 1 minuto y 30 segundos"]
    ];
    const clock = controlClock();
    setArkLocale("fr");
    try {
      for (const [attrs, said] of cases) {
        region("polite")?.replaceChildren();
        const timer = createTimer({ ...attrs, duration: "91", "announce-at": "90", running: "" });
        canvasElement.firstElementChild?.replaceChildren(timer);
        clock.advance(1000);
        // Em francês o `Intl` separa o número da unidade com um espaço que não quebra.
        await waitFor(() => expect(announced("polite").replace(/\s/g, " "), JSON.stringify(attrs)).toBe(said));
      }
    } finally {
      clock.restore();
      setArkLocale(null);
    }
  }
};

// Com um `Intl` que não conhece as unidades (um polyfill), o aviso sai com o tempo do relógio, em vez de se perder num erro.
export const AnnouncementWithoutUnits = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { NumberFormat } = Intl;
    const withoutUnits = new Proxy(NumberFormat, {
      construct: (target, args, newTarget) => {
        if (args[1]?.style === "unit") throw new RangeError("Value unit out of range for Intl.NumberFormat options");
        return Reflect.construct(target, args, newTarget);
      }
    });
    const clock = controlClock();
    region("polite")?.replaceChildren();
    try {
      Object.assign(Intl, { NumberFormat: withoutUnits });
      canvasElement.firstElementChild?.append(createTimer({ duration: "91", "announce-at": "90", running: "" }));
      clock.advance(1000);
      await waitFor(() => expect(announced("polite")).toBe("Faltam 01:30"));
    } finally {
      Object.assign(Intl, { NumberFormat });
      clock.restore();
    }
  }
};

export const TestHooks = {
  render: () => createTimer({ duration: "90", testid: "prova" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timer = canvasElement.querySelector("ark-timer")!;
    await expect(timer).toHaveAttribute("data-ark", "timer");
    await expect(timer).toHaveAttribute("data-testid", "prova");
    await expect(timer.querySelector('[data-ark="timer-time"]')).toHaveTextContent("01:30");
  }
};
