import { type ArkDatepickerLang, type ArkDatepickerStyleOptions, announce } from "@tooark/core";
import { expect, userEvent, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkDatepicker",
  parameters: {
    docs: {
      description: {
        component:
          "Seletor de data/hora que compõe ark-input + ark-calendar + ark-clock. O `mode` define o formato do valor: `datetime` (padrão, YYYY-MM-DDTHH:mm:ss), `date` (YYYY-MM-DD) ou `time` (HH:mm:ss). Sem `input` os painéis são renderizados inline; com `input`, vira campo + popup com digitação validada (`format`), fechamento por Esc/clique fora e envio em formulário via input hidden (`name`). Emite `ark-change` com `detail: { value, date }`."
      }
    }
  },
  argTypes: withDocs("ark-datepicker", {
    mode: {
      control: "inline-radio",
      options: ["datetime", "date", "time"],
      description: "datetime = calendário + relógio, date = só calendário, time = só relógio"
    },
    input: {
      control: "boolean",
      description: "Renderiza campo de texto + popup no lugar dos painéis inline"
    },
    value: {
      control: "text",
      description: "Valor ISO conforme o mode: YYYY-MM-DDTHH:mm:ss, YYYY-MM-DD ou HH:mm:ss"
    },
    placeholder: {
      control: "text",
      description: "Só no modo input; vazio usa o próprio format em minúsculas"
    },
    name: {
      control: "text",
      description: "Só no modo input; nome do campo hidden enviado no formulário com o valor ISO"
    },
    format: {
      control: "text",
      description:
        "Máscara de exibição e digitação com tokens YYYY MM DD HH mm ss (sensível a maiúsculas). Vazio = MM/DD/YYYY HH:mm em en e DD/MM/YYYY HH:mm nos demais"
    },
    seconds: {
      control: "boolean",
      description: "Adiciona a coluna de segundos e o token ss ao format padrão"
    },
    stepMinutes: {
      control: { type: "number", min: 1, max: 30, step: 1 },
      description: "Intervalo da coluna de minutos do relógio (1 a 30)"
    },
    hoursFormat: {
      control: "inline-radio",
      options: ["24", "12"],
      description: "12 adiciona a coluna AM/PM; o valor emitido continua em 24h"
    },
    disabled: { control: "boolean", description: "Bloqueia o campo e a abertura do popup" },
    lang: {
      control: "select",
      options: ["en", "pt", "es", "custom"],
      description: "Built-in locale or 'custom' to use locale-json"
    },
    localeJson: {
      control: "text",
      description: "JSON string with partial locale overrides (used when lang='custom')"
    },
    theme: {
      control: "select",
      options: ["auto", "light", "dark"]
    },
    intent: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]
    },
    accentColor: {
      control: "color",
      description: "Custom accent color for selected/today states"
    },
    min: { control: "text", description: "Minimum selectable date (YYYY-MM-DD)" },
    max: { control: "text", description: "Maximum selectable date (YYYY-MM-DD)" },
    events: {
      control: "text",
      description: "JSON repassado ao calendário interno: [{ date, label?, color?, intent? }]"
    },
    eventDisplay: {
      control: "inline-radio",
      options: ["dots", "count", "list"],
      description: "Como os eventos aparecem no calendário interno"
    },
    testid: {
      control: "text",
      description: "Propaga data-testid: `<testid>` no campo, `<testid>`-calendar e `<testid>`-clock nos painéis"
    }
  }),
  args: {
    mode: "datetime",
    input: false,
    value: "",
    placeholder: "",
    name: "",
    format: "",
    seconds: false,
    stepMinutes: 1,
    hoursFormat: "24",
    disabled: false,
    lang: "en",
    localeJson: "",
    theme: "auto",
    intent: "primary",
    accentColor: "",
    min: "",
    max: "",
    events: "",
    eventDisplay: "dots",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  mode: "datetime" | "date" | "time";
  input: boolean;
  value: string;
  placeholder: string;
  name: string;
  format: string;
  seconds: boolean;
  stepMinutes: number;
  hoursFormat: "24" | "12";
  disabled: boolean;
  lang: ArkDatepickerLang;
  localeJson: string;
  theme: NonNullable<ArkDatepickerStyleOptions["theme"]>;
  intent: NonNullable<ArkDatepickerStyleOptions["intent"]>;
  accentColor: string;
  min: string;
  max: string;
  events: string;
  eventDisplay: "dots" | "count" | "list";
  testid: string;
};

function createDatepicker(args: Partial<StoryArgs>): HTMLElement {
  const el = document.createElement("ark-datepicker");
  el.setAttribute("mode", args.mode || "datetime");
  el.setAttribute("lang", args.lang || "en");
  el.setAttribute("theme", args.theme || "auto");
  el.setAttribute("intent", args.intent || "primary");
  el.setAttribute("hours-format", args.hoursFormat || "24");

  if (args.input) el.setAttribute("input", "");
  if (args.seconds) el.setAttribute("seconds", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.value) el.setAttribute("value", args.value);
  if (args.placeholder) el.setAttribute("placeholder", args.placeholder);
  if (args.name) el.setAttribute("name", args.name);
  if (args.format) el.setAttribute("format", args.format);
  if (args.stepMinutes && args.stepMinutes > 1) el.setAttribute("step-minutes", String(args.stepMinutes));
  if (args.min) el.setAttribute("min", args.min);
  if (args.max) el.setAttribute("max", args.max);
  if (args.accentColor) el.setAttribute("accent-color", args.accentColor);
  if (args.lang === "custom" && args.localeJson) el.setAttribute("locale-json", args.localeJson);
  if (args.events) el.setAttribute("events", args.events);
  if (args.events && args.eventDisplay) el.setAttribute("event-display", args.eventDisplay);
  if (args.testid) el.setAttribute("testid", args.testid);

  el.addEventListener("ark-change", (e) => {
    console.log("ark-change", (e as CustomEvent).detail);
  });

  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createDatepicker(args)
};

export const English = {
  args: { lang: "en", mode: "date" },
  render: Playground.render
};

export const Portuguese = {
  args: { lang: "pt", mode: "date" },
  render: Playground.render
};

export const Spanish = {
  args: { lang: "es", mode: "date" },
  render: Playground.render
};

export const CustomLocale = {
  // `lang="custom"` não é um idioma: só avisa ao componente que os textos vêm de `locale-json`.
  parameters: { a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } },
  args: {
    lang: "custom",
    mode: "date",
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

export const WithMinMax = {
  args: {
    lang: "pt",
    mode: "date",
    // "sv" escreve a data local como YYYY-MM-DD; o toISOString() a daria em UTC, que pode ser outro dia.
    min: new Date(new Date().getFullYear(), new Date().getMonth(), 5).toLocaleDateString("sv"),
    max: new Date(new Date().getFullYear(), new Date().getMonth(), 25).toLocaleDateString("sv")
  },
  render: Playground.render
};

export const PreselectedDate = {
  args: {
    lang: "en",
    mode: "date",
    value: new Date().toLocaleDateString("sv")
  },
  render: Playground.render
};

export const SemanticIntents = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "repeat(auto-fit, minmax(240px, 1fr))";
    wrap.style.gap = "12px";

    ["primary", "secondary", "success", "warning", "danger", "info", "neutral"].forEach((intent) => {
      const box = document.createElement("div");
      box.style.display = "flex";
      box.style.flexDirection = "column";
      box.style.gap = "8px";

      const label = document.createElement("strong");
      label.textContent = intent;

      const picker = createDatepicker({ lang: "en", mode: "date", intent: intent as StoryArgs["intent"] });

      box.appendChild(label);
      box.appendChild(picker);
      wrap.appendChild(box);
    });

    return wrap;
  }
};

export const InputMode = {
  args: { input: true, mode: "date", lang: "pt", name: "data" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker")!;
    const toggle = canvasElement.querySelector<HTMLButtonElement>('[data-ark="datepicker-toggle"]')!;
    const popup = canvasElement.querySelector<HTMLElement>('[data-ark="datepicker-popup"]')!;

    await userEvent.click(toggle);
    // O popup é um popover manual próprio: top layer, ancorado abaixo do campo por positionAnchored.
    await expect(popup).toHaveAttribute("popover", "manual");
    expect(popup.matches(":popover-open")).toBe(true);
    await expect(popup).toHaveAttribute("data-ark-side", "bottom");
    // Aberto ou fechado, quem diz é o botão: um campo de texto não aceita `aria-expanded`.
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveAttribute("aria-haspopup", "dialog");
    await expect(toggle).toHaveAttribute("aria-controls", popup.id);
    const field = canvasElement.querySelector<HTMLElement>("ark-input")!.getBoundingClientRect();
    expect(popup.getBoundingClientRect().top).toBeGreaterThanOrEqual(field.bottom);
    // Alinhado ao início do campo (positionAnchored ainda respeita a margem mínima da viewport).
    expect(popup.getBoundingClientRect().left).toBeGreaterThanOrEqual(field.left);

    const day = popup.querySelector<HTMLButtonElement>('[data-ark="calendar-day"][data-date$="-15"]')!;
    const iso = day.getAttribute("data-date")!;
    await userEvent.click(day);

    await expect(picker).toHaveAttribute("value", iso);

    // Campo exibe o formato localizado (pt → DD/MM/YYYY) e o popup fecha.
    const input = canvasElement.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const [y, m, d] = iso.split("-");
    await expect(input.value).toBe(`${d}/${m}/${y}`);
    // A saída anima antes de sair do top layer.
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
    expect(getComputedStyle(popup).display).toBe("none");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(input).not.toHaveAttribute("aria-expanded");
    await expect(input).toHaveAttribute("aria-haspopup", "dialog");
    // O foco volta ao campo. O calendário redesenha depois de emitir a escolha e devolve o foco ao dia escolhido:
    // com o campo focado antes disso, o foco ficava no popup que estava saindo e caía no body quando ele sumia.
    await expect(input).toHaveFocus();
  }
};

export const InsideOverflowHidden = {
  args: { input: true, mode: "date", lang: "pt" },
  parameters: {
    docs: {
      description: {
        story:
          "O popup vive no top layer (popover manual): um container com `overflow: hidden` e altura curta não o corta, e não há z-index para disputar. Sem espaço abaixo ele vira para cima (`data-ark-side`)."
      }
    }
  },
  render: (args: StoryArgs) => {
    const box = document.createElement("div");
    box.className = "h-16 w-80 overflow-hidden rounded-lg border border-dashed border-slate-300 p-3";
    box.appendChild(createDatepicker(args));
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = canvasElement.querySelector<HTMLElement>("div.overflow-hidden")!;
    const toggle = canvasElement.querySelector<HTMLButtonElement>('[data-ark="datepicker-toggle"]')!;
    const popup = canvasElement.querySelector<HTMLElement>('[data-ark="datepicker-popup"]')!;

    await userEvent.click(toggle);
    expect(popup.matches(":popover-open")).toBe(true);
    const rect = popup.getBoundingClientRect();
    expect(rect.bottom).toBeGreaterThan(box.getBoundingClientRect().bottom);
    // Visível de verdade: o ponto central do popup é dele mesmo, não do container que o cortaria.
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    expect(popup.contains(hit)).toBe(true);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
  }
};

export const InputModeTyping = {
  args: { input: true, mode: "date", lang: "pt", name: "data" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker")!;
    const input = canvasElement.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    await userEvent.type(input, "05/09/2026");
    await userEvent.keyboard("{Enter}");

    await expect(picker).toHaveAttribute("value", "2026-09-05");
  }
};

// Trocar um atributo do campo no meio da digitação (limpar a mensagem de erro na primeira tecla, eventos que chegam da
// API) não apaga o texto ainda não confirmado: a primeira tecla sumia, e 25/12/2026 virava 2026-12-05. O `change` que
// chega ao formulário já encontra a data nova.
export const TypingSurvivesAttributeChanges = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    form.className = "w-80";
    form.append(createDatepicker({ input: true, mode: "date", lang: "pt", value: "2026-09-15", name: "entrega" }));
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const picker = canvasElement.querySelector("ark-datepicker") as HTMLElement & { value: string };
    const input = picker.querySelector('[data-ark="input"]') as HTMLInputElement;
    const saved: string[] = [];
    const changes: Array<string | null> = [];
    form.addEventListener("change", () => {
      picker.removeAttribute("error-message");
      saved.push(new FormData(form).get("entrega") as string);
    });
    picker.addEventListener("ark-change", (event) =>
      changes.push((event as CustomEvent<{ value: string | null }>).detail.value)
    );
    const retype = async (text: string): Promise<void> => {
      input.focus();
      input.select();
      await userEvent.keyboard(text);
    };

    // Erro limpo na primeira tecla, eventos e limite novos no meio; Tab confirma.
    picker.setAttribute("error-message", "Data inválida");
    let keys = 0;
    const onInput = (): void => {
      keys += 1;
      if (keys === 1) picker.removeAttribute("error-message");
      if (keys === 4) picker.setAttribute("events", '[{"date":"2026-12-24","title":"Véspera"}]');
      if (keys === 6) picker.setAttribute("min", "2026-01-01");
    };
    input.addEventListener("input", onInput);
    await retype("25/12/2026");
    await expect(input.value).toBe("25/12/2026");
    await userEvent.tab();
    await expect(picker.value).toBe("2026-12-25");
    await expect(saved).toEqual(["2026-12-25"]);
    await expect(changes).toEqual(["2026-12-25"]);
    input.removeEventListener("input", onInput);

    // Erro limpo só no change do formulário.
    picker.setAttribute("error-message", "Fora do prazo");
    await retype("26/12/2026");
    await userEvent.tab();
    await expect(picker.value).toBe("2026-12-26");
    await expect(saved.at(-1)).toBe("2026-12-26");
    await expect(changes).toHaveLength(2);

    // Texto inválido volta ao último valor, e um valor novo do app no meio da digitação vale.
    await retype("99/99/9999");
    await userEvent.tab();
    await expect(input.value).toBe("26/12/2026");
    await retype("01/0");
    picker.value = "2027-02-10";
    await expect(input.value).toBe("10/02/2027");

    // Reset com o mesmo texto na tela: o campo nativo é limpo pelo formulário e volta ao valor do HTML.
    picker.value = "2026-09-15";
    await retype("3");
    form.reset();
    await waitFor(() => expect(input.value).toBe("15/09/2026"));
  }
};

// Com o popup fechado, uma data de outro mês não é anunciada: o leitor de tela lia um mês solto, e o anúncio tomava o
// lugar da mensagem do app. Com ele aberto, a troca de mês continua anunciada.
export const ClosedPopupAnnouncesNothing = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createDatepicker({ input: true, mode: "date", lang: "pt", value: "2026-09-15" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker") as HTMLElement & { value: string };
    const spoken = (): string =>
      Array.from(document.querySelectorAll('[data-ark="announcer"]'), (el) => el.textContent ?? "").join(" ");
    announce("Rascunho salvo");
    picker.value = "2026-02-10";
    await waitFor(() => expect(spoken()).toContain("Rascunho salvo"));
    await new Promise((resolve) => setTimeout(resolve, 120));
    await expect(spoken()).not.toContain("2026");

    await userEvent.click(picker.querySelector('[data-ark="datepicker-toggle"]') as HTMLElement);
    await userEvent.click(picker.querySelector('[data-ark="calendar-next"]') as HTMLElement);
    await waitFor(() => expect(spoken()).toContain("2026"));
    await userEvent.keyboard("{Escape}");
  }
};

export const EnterSubmitsForm = {
  parameters: {
    docs: {
      description: {
        story:
          'Num formulário, Enter no campo confirma o texto digitado e, com o popup fechado, envia o formulário pelo botão padrão (aqui um `ark-button type="submit"`), como um `<input type="date">`. Texto inválido volta ao último valor e não envia; com o popup aberto, o Enter só confirma.'
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "flex w-80 flex-col gap-3";
    form.appendChild(createDatepicker({ input: true, mode: "date", lang: "pt", value: "2026-09-15", name: "entrega" }));
    const submit = document.createElement("ark-button");
    submit.setAttribute("type", "submit");
    submit.textContent = "Filtrar";
    form.appendChild(submit);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form")!;
    const picker = canvasElement.querySelector("ark-datepicker")!;
    const input = canvasElement.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const popup = canvasElement.querySelector<HTMLElement>('[data-ark="datepicker-popup"]')!;
    const submits: string[] = [];
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits.push(new FormData(form).get("entrega") as string);
    });
    const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 30));

    // Foco sem clique: o clique no campo abriria o popup.
    input.focus();
    input.select();
    await userEvent.keyboard("20/09/2026{Enter}");
    await waitFor(() => expect(submits).toEqual(["2026-09-20"]));
    expect(popup.matches(":popover-open")).toBe(false);

    input.select();
    await userEvent.keyboard("99/99/9999{Enter}");
    await settle();
    await expect(input.value).toBe("20/09/2026");
    await expect(submits).toHaveLength(1);

    await userEvent.click(input);
    expect(popup.matches(":popover-open")).toBe(true);
    input.select();
    await userEvent.keyboard("21/09/2026{Enter}");
    await settle();
    await expect(picker).toHaveAttribute("value", "2026-09-21");
    await expect(submits).toHaveLength(1);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
  }
};

export const CustomFormat = {
  args: { input: true, mode: "date", lang: "pt", format: "DD.MM.YYYY", placeholder: "dd.mm.aaaa" },
  render: Playground.render
};

export const DateTimeInline = {
  args: { lang: "pt", mode: "datetime" },
  render: Playground.render
};

export const InputDateTime = {
  args: { input: true, lang: "pt", mode: "datetime", name: "agendamento" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker")!;
    const toggle = canvasElement.querySelector<HTMLButtonElement>('[data-ark="datepicker-toggle"]')!;

    await userEvent.click(toggle);
    const popup = canvasElement.querySelector<HTMLElement>('[data-ark="datepicker-popup"]')!;
    expect(popup.matches(":popover-open")).toBe(true);

    // Seleciona a data: no modo datetime o popup continua aberto para a hora.
    const day = popup.querySelector<HTMLButtonElement>('[data-ark="calendar-day"][data-date$="-15"]')!;
    const iso = day.getAttribute("data-date")!;
    await userEvent.click(day);
    await expect(picker).toHaveAttribute("value", `${iso}T00:00:00`);
    expect(popup.matches(":popover-open")).toBe(true);

    // Seleciona a hora.
    const hour = popup.querySelector<HTMLButtonElement>('[data-ark="clock-hours"] button[data-value="9"]')!;
    await userEvent.click(hour);
    await expect(picker).toHaveAttribute("value", `${iso}T09:00:00`);

    // Campo mostra data e hora formatadas (pt → DD/MM/YYYY HH:mm).
    const input = canvasElement.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const [y, m, d] = iso.split("-");
    await expect(input.value).toBe(`${d}/${m}/${y} 09:00`);
  }
};

export const TimeOnly = {
  args: { input: true, mode: "time", lang: "pt" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker")!;
    const toggle = canvasElement.querySelector<HTMLButtonElement>('[data-ark="datepicker-toggle"]')!;

    await userEvent.click(toggle);
    const popup = canvasElement.querySelector<HTMLElement>('[data-ark="datepicker-popup"]')!;
    const hour = popup.querySelector<HTMLButtonElement>('[data-ark="clock-hours"] button[data-value="14"]')!;
    const minute = popup.querySelector<HTMLButtonElement>('[data-ark="clock-minutes"] button[data-value="30"]')!;

    await userEvent.click(hour);
    await userEvent.click(minute);
    await expect(picker).toHaveAttribute("value", "14:30:00");

    const input = canvasElement.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    await expect(input.value).toBe("14:30");
  }
};

export const TimeWithSeconds = {
  args: { input: true, mode: "time", lang: "pt", seconds: true, stepMinutes: 5 },
  render: Playground.render
};

export const TwelveHours = {
  args: { input: true, mode: "datetime", lang: "en", hoursFormat: "12" },
  render: Playground.render
};

export const WithCalendarEvents = {
  args: {
    lang: "pt",
    mode: "date",
    eventDisplay: "dots",
    events: JSON.stringify([
      {
        date: new Date(new Date().getFullYear(), new Date().getMonth(), 5).toLocaleDateString("sv"),
        label: "Reunião",
        intent: "info"
      },
      {
        date: new Date(new Date().getFullYear(), new Date().getMonth(), 18).toLocaleDateString("sv"),
        label: "Entrega",
        intent: "danger"
      }
    ])
  },
  render: Playground.render
};

export const Disabled = {
  args: { input: true, mode: "date", lang: "pt", value: new Date().toLocaleDateString("sv"), disabled: true },
  render: Playground.render
};

export const InputModeDark = {
  args: { input: true, theme: "dark", lang: "pt", mode: "datetime" },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.style.minHeight = "420px";
    wrap.style.borderRadius = "12px";
    wrap.style.background = "#0f172a";
    wrap.appendChild(createDatepicker({ ...args, theme: "dark" }));
    return wrap;
  }
};

export const DarkTheme = {
  args: {
    mode: "date",
    theme: "dark",
    intent: "info"
  },
  render: Playground.render
};

export const CustomAccent = {
  args: {
    lang: "en",
    mode: "date",
    accentColor: "#7c3aed"
  },
  render: Playground.render
};

// Inline também participa do formulário (`name`) e `disabled` tira calendário e relógio de interação.
export const InlineFormAndDisabled = {
  render: () => {
    const form = document.createElement("form");
    form.appendChild(createDatepicker({ mode: "date", lang: "pt", value: "2026-09-15", name: "entrega" }));
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const picker = canvasElement.querySelector("ark-datepicker") as HTMLElement;
    await expect(new FormData(form).get("entrega")).toBe("2026-09-15");

    await userEvent.click(canvasElement.querySelector('[data-ark="calendar-day"][data-date="2026-09-20"]')!);
    await expect(new FormData(form).get("entrega")).toBe("2026-09-20");

    picker.setAttribute("disabled", "");
    const day = canvasElement.querySelector('[data-ark="calendar-day"][data-date="2026-09-22"]') as HTMLElement;
    // inert: fora do alcance do ponteiro e do foco (um click() sintético ainda dispararia, então testa o foco).
    await expect(day.closest("[inert]")).not.toBeNull();
    day.focus();
    await expect(document.activeElement).not.toBe(day);
    // Como qualquer controle desabilitado, o valor não vai no submit.
    await expect(new FormData(form).has("entrega")).toBe(false);

    picker.removeAttribute("disabled");
    await expect(day.closest("[inert]")).toBeNull();
  }
};

// Modo `input` com os atributos de campo: rótulo, dica, erro, obrigatório, só leitura, tamanho e arredondamento vão
// ao ark-input interno; o `name` fica no input oculto. Sem eles o campo é o de sempre, e `full-width` é opt-in.
export const InputFieldAttributes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";
    wrap.style.width = "300px";
    const make = (id: string, attrs: Record<string, string>): HTMLElement => {
      const el = document.createElement("ark-datepicker");
      el.dataset.case = id;
      el.setAttribute("input", "");
      el.setAttribute("mode", "date");
      el.setAttribute("lang", "en");
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      return el;
    };
    const form = document.createElement("form");
    form.append(
      make("field", {
        label: "Due date",
        helper: "Optional",
        required: "",
        size: "sm",
        rounded: "md",
        autocomplete: "off",
        name: "due"
      })
    );
    wrap.append(
      form,
      make("named", { "aria-label": "Start date" }),
      make("readonly", { label: "Created", readonly: "", value: "2026-11-20" }),
      make("plain", {}),
      make("full", { label: "Deadline", "full-width": "" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = (id: string) => canvasElement.querySelector(`ark-datepicker[data-case="${id}"]`) as HTMLElement;
    const inner = (id: string) => host(id).querySelector("ark-input") as HTMLElement;
    const input = (id: string) => host(id).querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const toggle = (id: string) => host(id).querySelector<HTMLButtonElement>('[data-ark="datepicker-toggle"]')!;
    const popup = (id: string) => host(id).querySelector<HTMLElement>('[data-ark="datepicker-popup"]')!;

    // Nome pelo rótulo, dica como descrição, obrigatório na validação nativa, tamanho do token sm.
    await expect(input("field")).toHaveAccessibleName("Due date");
    await expect(input("field")).toHaveAccessibleDescription("Optional");
    await expect(input("field").required).toBe(true);
    await expect((canvasElement.querySelector("form") as HTMLFormElement).checkValidity()).toBe(false);
    await expect(Math.round(input("field").getBoundingClientRect().height)).toBe(28);
    await expect(inner("field")).toHaveAttribute("rounded", "md");
    await expect(input("field")).toHaveAttribute("autocomplete", "off");
    // O nome do formulário continua no input oculto, não no campo visível.
    await expect(input("field").name).toBe("");
    await expect(host("field").querySelector<HTMLInputElement>('input[type="hidden"]')!.name).toBe("due");

    // Erro: aria-invalid e a mensagem no lugar da dica; tirar volta à dica.
    host("field").setAttribute("error-message", "Pick a date");
    await expect(input("field")).toHaveAttribute("aria-invalid", "true");
    await expect(input("field")).toHaveAccessibleDescription("Pick a date");
    host("field").removeAttribute("error-message");
    await expect(input("field")).toHaveAccessibleDescription("Optional");

    // Popup ancorado no <input>, não abaixo da dica.
    await userEvent.click(toggle("field"));
    await waitFor(() => expect(popup("field").matches(":popover-open")).toBe(true));
    const fieldBottom = input("field").getBoundingClientRect().bottom;
    const helper = host("field").querySelector('[data-ark="input-helper"]')!.getBoundingClientRect();
    await expect(popup("field").getBoundingClientRect().top).toBeGreaterThanOrEqual(fieldBottom);
    await expect(popup("field").getBoundingClientRect().top).toBeLessThan(helper.bottom);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup("field").matches(":popover-open")).toBe(false));

    // aria-label sem rótulo visível.
    await expect(input("named")).toHaveAccessibleName("Start date");

    // Só leitura: o texto não muda e o calendário não abre (botão desabilitado, clique e ArrowDown no campo).
    await expect(input("readonly").readOnly).toBe(true);
    await expect(toggle("readonly").disabled).toBe(true);
    await userEvent.click(input("readonly"));
    await userEvent.keyboard("{ArrowDown}");
    await expect(popup("readonly").matches(":popover-open")).toBe(false);
    host("readonly").removeAttribute("readonly");
    await expect(toggle("readonly").disabled).toBe(false);

    // Sem os atributos: nada repassado, a caixa de sempre.
    for (const name of ["label", "helper", "required", "readonly", "size", "rounded", "autocomplete", "aria-label"]) {
      await expect({ name, has: inner("plain").hasAttribute(name) }).toEqual({ name, has: false });
    }
    await expect(inner("plain").parentElement!.className).toBe("ark:relative ark:inline-block");
    // Sem rótulo e mensagem o <input> tem a caixa do ark-input: ancorar o popup nele não o move.
    const box = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return [rect.left, rect.top, rect.width, rect.height].map(Math.round);
    };
    await expect(box(input("plain"))).toEqual(box(inner("plain")));
    await expect(inner("plain").getBoundingClientRect().width).toBeLessThan(300);

    // full-width: o campo acompanha o contêiner.
    await expect(Math.round(input("full").getBoundingClientRect().width)).toBe(300);
    host("full").removeAttribute("full-width");
    await expect(input("full").getBoundingClientRect().width).toBeLessThan(300);
  }
};

// Um reset do formulário volta ao `value` do HTML, campo e painéis incluídos, sem `ark-change` (antes só o texto do
// campo sumia e o valor ficava).
export const FormReset = {
  render: () => {
    const form = document.createElement("form");
    const el = createDatepicker({ mode: "date", input: true, lang: "pt" });
    el.setAttribute("label", "Data");
    el.setAttribute("name", "data");
    el.setAttribute("value", "2026-01-15");
    form.append(el);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = canvasElement.querySelector("ark-datepicker") as HTMLElement & { value: string };
    const field = el.querySelector('input[type="text"]') as HTMLInputElement;
    let changes = 0;
    el.addEventListener("ark-change", () => changes++);
    await expect(field).toHaveValue("15/01/2026");

    el.value = "2026-02-20";
    await waitFor(() => expect(field).toHaveValue("20/02/2026"));
    await expect(new FormData(form).get("data")).toBe("2026-02-20");

    form.reset();
    await waitFor(() => expect(el.value).toBe("2026-01-15"));
    await expect(field).toHaveValue("15/01/2026");
    await expect(new FormData(form).get("data")).toBe("2026-01-15");
    await expect(changes).toBe(0);
  }
};

// Em `datetime` (o padrão), digitar só a data e Enter aceita a data e mantém a hora que havia, senão 00:00 (antes o
// texto sumia em silêncio, sem valor e sem erro).
export const DateOnlyEntryInDatetimeMode = {
  render: () => createDatepicker({ input: true, lang: "en" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-datepicker") as HTMLElement & { value: string };
    const field = el.querySelector('input[type="text"]') as HTMLInputElement;
    await userEvent.click(field);
    await userEvent.keyboard("{Escape}");
    await userEvent.type(field, "01/15/2026{Enter}");
    await waitFor(() => expect(el.value).toBe("2026-01-15T00:00:00"));
    await expect(field).toHaveValue("01/15/2026 00:00");

    el.value = "2026-01-15T10:30:00";
    await waitFor(() => expect(field).toHaveValue("01/15/2026 10:30"));
    await userEvent.clear(field);
    await userEvent.type(field, "02/20/2026{Enter}");
    await waitFor(() => expect(el.value).toBe("2026-02-20T10:30:00"));
    await expect(field).toHaveValue("02/20/2026 10:30");

    // Uma entrada inválida continua revertendo ao último valor.
    await userEvent.clear(field);
    await userEvent.type(field, "99/99/2026{Enter}");
    await waitFor(() => expect(field).toHaveValue("02/20/2026 10:30"));
    await expect(el.value).toBe("2026-02-20T10:30:00");
  }
};

// O host é `display: block`: um `width` nele vale (um custom element nasce inline, onde a largura é ignorada).
export const HostWidth = {
  render: () => {
    const box = document.createElement("div");
    box.style.width = "480px";
    const el = createDatepicker({ input: true, lang: "pt", mode: "date" });
    el.style.width = "200px";
    box.append(el);
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-datepicker") as HTMLElement;
    await expect(getComputedStyle(el).display).toBe("block");
    await expect(Math.round(el.getBoundingClientRect().width)).toBe(200);
  }
};

// Depois de trocar o mês pelo título, o foco continua no popup e o Esc fecha só ele, também dentro de um diálogo: o foco
// caía no `body`, o Esc não fechava o calendário e, no diálogo, fechava a janela inteira com o formulário. E a seta para
// baixo entra no popup mesmo num mês sem nenhum dia para escolher.
export const PopupKeepsTheKeyboard = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-3";
    const dialog = document.createElement("ark-dialog");
    dialog.setAttribute("label", "Agendar");
    dialog.append(createDatepicker({ input: true, lang: "pt", mode: "date", value: "2026-06-15" }));
    const closed = createDatepicker({ input: true, lang: "pt", mode: "date", value: "2020-03-10", min: "2020-06-16" });
    closed.dataset.role = "closed-month";
    const alone = createDatepicker({ input: true, lang: "pt", mode: "date", value: "2026-06-15" });
    alone.dataset.role = "alone";
    wrap.append(alone, closed, dialog);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = canvasElement.querySelector("ark-dialog") as HTMLElement & { open: boolean };
    const active = (): HTMLElement => document.activeElement as HTMLElement;
    const chooseMonthThenEscape = async (picker: HTMLElement): Promise<void> => {
      const field = picker.querySelector("input:not([type=hidden])") as HTMLInputElement;
      const popup = picker.querySelector('[data-ark="datepicker-popup"]') as HTMLElement;
      field.focus();
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(active()).toHaveAttribute("data-date", "2026-06-15"));
      (popup.querySelector('[data-ark="calendar-title"]') as HTMLElement).focus();
      await userEvent.keyboard("{Enter}");
      (popup.querySelector('[data-month="8"]') as HTMLElement).focus();
      await userEvent.keyboard("{Enter}");
      await expect(active()).toHaveTextContent("Setembro 2026");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
      await waitFor(() => expect(field).toHaveFocus());
      await expect(picker).toHaveAttribute("value", "2026-06-15");
    };

    await chooseMonthThenEscape(canvasElement.querySelector('[data-role="alone"]') as HTMLElement);

    const closed = canvasElement.querySelector('[data-role="closed-month"]') as HTMLElement;
    (closed.querySelector("input:not([type=hidden])") as HTMLElement).focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(active()).toHaveAttribute("data-ark", "calendar-prev"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(closed.querySelector('[data-ark="datepicker-popup"]:popover-open')).toBeNull());

    dialog.open = true;
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await chooseMonthThenEscape(dialog.querySelector("ark-datepicker") as HTMLElement);
    await expect(dialog.open).toBe(true);
    dialog.open = false;
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(false));
  }
};
