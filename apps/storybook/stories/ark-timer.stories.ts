import type { ArkTimer } from "@tooark/web-components";
import { expect, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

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
    timer.start();
    await waitFor(() => expect(timer).toHaveAttribute("data-ark-warning"), { timeout: 3000 });
    const region = document.querySelector('[data-ark="announcer"]');
    await waitFor(() => expect(region?.textContent).toContain("Faltam 2 segundos"));
    await waitFor(() => expect(events).toContain("expire"), { timeout: 4000 });
    await expect(text(timer)).toBe("00:00");
    await expect(timer.running).toBe(false);
    await expect(timer).toHaveAttribute("data-ark-expired");
    await expect(events).toEqual(["tick:2", "tick:1", "tick:0", "expire"]);
    await waitFor(() => expect(region?.textContent).toContain("O tempo acabou"));
  }
};

// Cronômetro (sem duration): conta para cima; pausar guarda o tempo e reset volta a zero.
export const StopwatchPauseReset = {
  render: () => createTimer({ running: "" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timer = canvasElement.querySelector<ArkTimer>("ark-timer")!;
    await expect(timer).toHaveAccessibleName("Cronômetro");
    await waitFor(() => expect(text(timer)).toBe("00:01"), { timeout: 3000 });
    timer.pause();
    const paused = text(timer);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await expect(text(timer)).toBe(paused);
    timer.reset();
    await expect(text(timer)).toBe("00:00");
    await expect(timer.seconds).toBe(0);
  }
};

// deadline: a hora absoluta decide o que falta (o app a sincroniza com o servidor); passa de uma hora em h:mm:ss.
export const Deadline = {
  render: () => createTimer({ deadline: new Date(Date.now() + 2 * 3600 * 1000 + 5000).toISOString() }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const timer = canvasElement.querySelector<ArkTimer>("ark-timer")!;
    await waitFor(() => expect(text(timer)).toMatch(/^2:00:0\d$/));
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
