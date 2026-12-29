import { expect, waitFor } from "storybook/test";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/EventColors",
  // Só teste (a cor dos eventos está nos READMEs): roda na suíte, mas fica fora da barra lateral e das docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

const COLORS = ["#f59e0b", "#16a34a", "#0ea5e9", "#dc2626", "#1e3a8a", "#fde68a"];

// Eventos com `color` própria, na agenda e no calendário, e o dia escolhido com `accent-color`: o texto é preto ou
// branco, o que se lê sobre a cor. Era sempre branco, e num âmbar dava 2,1:1.
export const TextReadsOnEveryColor = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-start gap-4";
    wrap.style.width = "56rem";

    const scheduler = document.createElement("ark-scheduler");
    scheduler.setAttribute("view", "day");
    scheduler.setAttribute("date", "2026-12-07");
    const hours = COLORS.map((color, index) => ({
      id: String(index),
      title: `Consulta ${index + 1}`,
      start: `2026-12-07T${String(index + 8).padStart(2, "0")}:00`,
      end: `2026-12-07T${String(index + 9).padStart(2, "0")}:00`,
      color
    }));
    scheduler.setAttribute("events", JSON.stringify(hours));
    wrap.append(scheduler);

    const days = COLORS.map((color, index) => ({ date: `2026-12-0${index + 1}`, label: "Consulta", color }));
    for (const display of ["list", "count"]) {
      const calendar = document.createElement("ark-calendar");
      calendar.setAttribute("value", "2026-12-20");
      calendar.setAttribute("event-display", display);
      calendar.setAttribute("events", JSON.stringify(days));
      wrap.append(calendar);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const events = (tag: string) =>
      Array.from(canvasElement.querySelectorAll<HTMLElement>(`${tag} [data-ark$="-event"]`));
    await waitFor(() => expect(events("ark-scheduler")).toHaveLength(COLORS.length));
    await waitFor(() => expect(events("ark-calendar")).toHaveLength(2 * COLORS.length));
    for (const event of [...events("ark-scheduler"), ...events("ark-calendar")]) {
      await expect(textContrast(event), `${event.dataset.ark} ${event.style.backgroundColor}`).toBeGreaterThanOrEqual(
        4.5
      );
    }
    // O `accent-color` só entra para a medida: ele também é a cor do texto de "hoje", que o axe reprovaria neste âmbar.
    for (const calendar of Array.from(canvasElement.querySelectorAll("ark-calendar"))) {
      calendar.setAttribute("accent-color", "#f59e0b");
      const day = calendar.querySelector('[data-date="2026-12-20"]') as HTMLElement;
      await expect(getComputedStyle(day).backgroundColor).toBe("rgb(245, 158, 11)");
      await expect(textContrast(day), "accent-color").toBeGreaterThanOrEqual(4.5);
      calendar.removeAttribute("accent-color");
    }
  }
};
