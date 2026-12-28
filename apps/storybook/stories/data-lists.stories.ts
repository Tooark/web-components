import { expect, fn, userEvent, waitFor } from "storybook/test";

const meta = {
  title: "Core/DataLists",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Listas que o app recebe de uma API (`events`, `options`, `rows`, `colors`): um item de tipo errado não derruba os outros."
      }
    }
  }
};

export default meta;

type WithList = HTMLElement & Record<"events" | "options" | "rows" | "colors", unknown>;

function mount(html: string): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "grid justify-items-start gap-3";
  wrap.innerHTML = html;
  return wrap;
}

const GOOD = { id: "ok", title: "Reunião", label: "Reunião", start: "2026-06-10T09:00", date: "2026-06-10" };

// Um campo de tipo errado deixava a agenda e o calendário vazios, e o que nascia assim não voltava com a lista corrigida.
// O campo que não é texto vale como ausente: o evento aparece com a duração e a cor padrão, e os outros não mudam.
export const EventsWithWrongFields = {
  render: () =>
    mount(
      '<ark-scheduler lang="pt" date="2026-06-10"></ark-scheduler><ark-calendar lang="pt" value="2026-06-10" event-display="list"></ark-calendar>'
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scheduler = canvasElement.querySelector<HTMLElement>("ark-scheduler") as WithList;
    const calendar = canvasElement.querySelector<HTMLElement>("ark-calendar") as WithList;
    const bad = [
      { ...GOOD, id: "end", end: 20260610 },
      { ...GOOD, id: "intent", intent: 5 },
      { ...GOOD, id: "color", color: { hex: "#f00" } },
      { ...GOOD, id: "all-day", allDay: true, end: 5 },
      null,
      5,
      "x",
      { id: "no-start" }
    ];
    const shown = (): string[] =>
      Array.from(scheduler.querySelectorAll<HTMLElement>("[data-event-id]"), (el) => el.dataset.eventId ?? "").sort();

    for (const view of ["week", "day", "month", "agenda"]) {
      scheduler.setAttribute("view", view);
      scheduler.setAttribute("events", JSON.stringify([GOOD, ...bad]));
      // No mês cabem três por dia; o resto fica no "+N".
      const expected = view === "month" ? 3 : 5;
      await expect(shown(), view).toHaveLength(expected);
      scheduler.setAttribute("events", JSON.stringify([GOOD]));
      await expect(shown(), view).toEqual(["ok"]);
      scheduler.events = [GOOD, ...bad];
      await expect(shown(), view).toHaveLength(expected);
      scheduler.events = null;
    }

    calendar.setAttribute("events", JSON.stringify([GOOD, ...bad]));
    const day = (): string | null =>
      calendar.querySelector('[data-date="2026-06-10"]')?.getAttribute("aria-label") ?? null;
    await expect(day()).toBe("Quarta, 10 Junho 2026, eventos: 5 (Reunião, Reunião, Reunião, +2)");
    calendar.events = [{ ...GOOD, intent: 5 }];
    await expect(day()).toBe("Quarta, 10 Junho 2026, eventos: 1 (Reunião)");
  }
};

// `null`, um número ou um texto no meio da lista saem dela, pelo atributo e pela propriedade; um rótulo numérico (um ano)
// vale como texto na busca do combobox.
export const ItemsThatAreNotObjects = {
  render: () =>
    mount(
      '<ark-select label="Cidade"></ark-select><ark-combobox label="Ano"></ark-combobox><ark-kv-editor label="Variáveis"></ark-kv-editor><ark-color-swatches label="Cor"></ark-color-swatches>'
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [select, combobox, editor, swatches] = Array.from(canvasElement.children[0].children) as WithList[];
    const items = [null, { value: "a", label: "Alfa" }, 5, "x", { value: "b", label: 2027 }];
    const labels = (): string[] => Array.from(select.querySelectorAll("option"), (option) => option.text);

    select.setAttribute("options", JSON.stringify(items));
    await expect(labels()).toEqual(["Alfa", "2027"]);
    select.options = [{ value: "z", label: "Zeta" }];
    select.options = items;
    await expect(labels()).toEqual(["Alfa", "2027"]);
    // Uma lista sem itens ruins continua a mesma, para o app comparar por identidade.
    const clean = [{ value: "a" }];
    select.options = clean;
    await expect(select.options).toBe(clean);

    const change = fn();
    combobox.addEventListener("change", (event) => change((event as CustomEvent).detail?.value));
    combobox.options = items;
    const field = combobox.querySelector("input:not([type=hidden])") as HTMLInputElement;
    await userEvent.click(field);
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(combobox.querySelectorAll('[role="option"]')).toHaveLength(2));
    await userEvent.type(field, "2027");
    await userEvent.tab();
    await waitFor(() => expect(change).toHaveBeenLastCalledWith("b"));
    await expect(field).toHaveValue("2027");

    const rows = [{ id: "1", key: "HOST", value: "localhost" }, null, { id: "2", key: "PORT", value: "80" }];
    const keys = (): string[] => (editor.rows as { key: string }[]).map((row) => row.key).filter((key) => key !== "");
    editor.setAttribute("rows", JSON.stringify(rows));
    await expect(keys()).toEqual(["HOST", "PORT"]);
    editor.rows = [];
    editor.rows = rows;
    await expect(keys()).toEqual(["HOST", "PORT"]);

    swatches.colors = [null, { name: "Azul", value: "#00f" }, 5];
    const names = (): (string | null)[] =>
      Array.from(swatches.querySelectorAll('[role="radio"]'), (el) => el.getAttribute("aria-label"));
    await expect(names()).toEqual(["Azul"]);
    swatches.colors = [{ name: "Verde", value: "#0a0" }];
    await expect(names()).toEqual(["Verde"]);
  }
};
