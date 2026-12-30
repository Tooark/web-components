import {
  type ArkDatepickerInvalidDetail,
  type ArkDatepickerLang,
  type ArkDatepickerStyleOptions,
  announce
} from "@tooark/core";
import { expect, fireEvent, spyOn, userEvent, waitFor } from "storybook/test";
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

type Picker = HTMLElement & { value: string };

const fieldOf = (picker: HTMLElement): HTMLInputElement =>
  picker.querySelector('[data-ark="input"]') as HTMLInputElement;
const toggleOf = (picker: HTMLElement): HTMLButtonElement =>
  picker.querySelector('[data-ark="datepicker-toggle"]') as HTMLButtonElement;
const popupOf = (picker: HTMLElement): HTMLElement =>
  picker.querySelector('[data-ark="datepicker-popup"]') as HTMLElement;

/** Digita por cima do que o campo tem, sem o clique, que abriria o popup. */
async function typeOver(picker: HTMLElement, text: string): Promise<void> {
  fieldOf(picker).focus();
  fieldOf(picker).select();
  await userEvent.keyboard(text);
}

/** O que o leitor de tela ouviu por último pela região viva da biblioteca. */
const spoken = (): string => document.querySelector('[data-ark="announcer-polite"]')?.textContent ?? "";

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
    // Pelo cartão do calendário: em volta dele o popup tem 4 px de folga, que não se veem.
    const field = canvasElement.querySelector<HTMLElement>("ark-input")!.getBoundingClientRect();
    const card = popup.querySelector("ark-calendar")!.getBoundingClientRect();
    expect(card.top).toBeGreaterThanOrEqual(field.bottom);
    // Alinhado ao início do campo (positionAnchored ainda respeita a margem mínima da viewport).
    expect(card.left).toBeGreaterThanOrEqual(field.left);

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

/** A story numa janela deste tamanho, no Storybook e na suíte. */
const inWindow = (width: number, height: number) => ({
  globals: { viewport: { value: "story" } },
  parameters: {
    viewport: {
      options: { story: { name: `${width} × ${height}`, styles: { width: `${width}px`, height: `${height}px` } } }
    }
  }
});

/** O popup aberto e parado: a entrada muda a escala dele, e as medidas junto. */
async function openAndStill(popup: HTMLElement): Promise<DOMRect> {
  await waitFor(() => expect(popup.matches(":popover-open")).toBe(true));
  await waitFor(() => expect(popup.getAnimations()).toHaveLength(0));
  return popup.getBoundingClientRect();
}

// Numa tela baixa ou com o zoom em 400% o popup cabe nela e rola por dentro, e a seta leva a rolagem até o dia: a última
// semana, Hoje, Limpar e o relógio ficavam fora da tela, sem nenhum gesto que chegasse a eles. Um clique ao lado dos
// cartões o fecha.
export const SmallScreen = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  ...inWindow(320, 256),
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4 p-4";
    for (const mode of ["date", "datetime"] as const) {
      const picker = createDatepicker({ input: true, mode, lang: "pt", value: "2026-08-15T10:30:00" });
      picker.setAttribute("label", mode);
      wrap.append(picker);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const picker of canvasElement.querySelectorAll<Picker>("ark-datepicker")) {
      const popup = popupOf(picker);
      fieldOf(picker).focus();
      await userEvent.keyboard("{ArrowDown}");
      const box = await openAndStill(popup);
      await expect(box.top).toBeGreaterThanOrEqual(0);
      await expect(box.left).toBeGreaterThanOrEqual(0);
      await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth);

      await userEvent.keyboard("{ArrowDown}{ArrowDown}");
      await expect(document.activeElement).toHaveAttribute("data-date", "2026-08-29");
      const day = (document.activeElement as HTMLElement).getBoundingClientRect();
      await expect(day.top).toBeGreaterThanOrEqual(box.top);
      await expect(day.bottom).toBeLessThanOrEqual(box.bottom);

      // O WebKit não rola, com a roda ou o dedo, um elemento com `pointer-events: none`.
      await expect(popup.scrollHeight).toBeGreaterThan(popup.clientHeight);
      await expect(getComputedStyle(popup).pointerEvents).toBe("auto");
      await expect(getComputedStyle(popup).overscrollBehaviorY).toBe("contain");
      const beside = document.elementFromPoint(box.right - 2, box.top + box.height / 2) as HTMLElement;
      await expect(beside).toBe(popup);
      await userEvent.click(beside);
      await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
    }
  }
};

// Com o campo encostado na direita, o calendário tem a mesma largura que na esquerda e não cola na borda da janela, também
// ao reabrir. No Firefox e no WebKit ele saía espremido, com outra largura a cada vez.
export const RightEdge = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex justify-between";
    for (const label of ["Início", "Fim"]) {
      const picker = createDatepicker({ input: true, mode: "date", lang: "pt", value: "2026-08-15" });
      picker.setAttribute("label", label);
      wrap.append(picker);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [start, end] = Array.from(canvasElement.querySelectorAll<Picker>("ark-datepicker"));
    const widths: number[] = [];
    for (const picker of [start, end, end]) {
      const popup = popupOf(picker);
      await userEvent.click(fieldOf(picker));
      await openAndStill(popup);
      const { width, right } = popup.querySelector("ark-calendar")!.getBoundingClientRect();
      widths.push(Math.round(width));
      await expect(right).toBeLessThanOrEqual(document.documentElement.clientWidth - 8);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
    }
    await expect(widths).toEqual(Array(3).fill(widths[0]));
  }
};

// No celular o relógio desce para baixo do calendário, e a caixa do popup sobra em volta dos dois, transparente. O toque
// ali é da página, fecha o popup e chega ao que está à vista: ele não fazia nada, nem no botão de enviar.
export const TouchBesideThePanels = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  ...inWindow(390, 664),
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "p-4";
    wrap.style.height = "640px";
    const picker = createDatepicker({ input: true, lang: "pt", value: "2026-08-15T10:30:00" });
    picker.setAttribute("label", "Data e hora");
    picker.setAttribute("full-width", "");
    wrap.append(picker);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    const popup = popupOf(picker);
    const at = (x: number, y: number): HTMLElement => document.elementFromPoint(x, y) as HTMLElement;
    await userEvent.click(fieldOf(picker));
    const box = await openAndStill(popup);
    // Inteiro à vista, o popup deixa a roda sobre o calendário rolar a página, como sempre.
    await expect(getComputedStyle(popup).overscrollBehaviorY).toBe("auto");

    // Os cartões continuam respondendo: cada dia, e a hora e o minuto à vista.
    const [calendar, clock] = Array.from(popup.querySelectorAll<HTMLElement>("ark-calendar, ark-clock"));
    const buttons = [
      ...calendar.querySelectorAll<HTMLElement>("button"),
      ...clock.querySelectorAll<HTMLElement>('[tabindex="0"]')
    ];
    await expect(buttons.length).toBeGreaterThan(33);
    for (const button of buttons) {
      const { left, top, width, height } = button.getBoundingClientRect();
      const hit = at(left + width / 2, top + height / 2);
      await expect(button.contains(hit), button.textContent ?? "").toBe(true);
    }

    // Ao lado do relógio, ainda dentro da caixa do popup.
    const card = clock.getBoundingClientRect();
    const x = box.right - 16;
    await expect(x).toBeGreaterThan(card.right + 16);
    const beside = at(x, card.top + card.height / 2);
    await expect(popup.contains(beside)).toBe(false);
    fireEvent.pointerDown(beside);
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

// Um texto que não é uma data no formato do campo volta ao último valor e diz por quê: ao leitor de tela, com o formato
// esperado, e ao app, pelo `ark-invalid`. A data antiga voltava calada, e o formulário a enviava.
export const RefusedTextIsReported = {
  parameters: {
    docs: {
      description: {
        story:
          "Um texto digitado que não é uma data no formato do campo volta ao último valor. O motivo, com o formato esperado, vai ao leitor de tela e ao app, pelo evento `ark-invalid` (`detail: { text, reason, message }`). O formato também fica na descrição do campo, enquanto ele não tiver `helper` nem mensagem de erro."
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "flex w-80 flex-col gap-3";
    const date = createDatepicker({ input: true, mode: "date", lang: "pt", value: "2026-06-10", name: "entrega" });
    date.setAttribute("label", "Entrega");
    const time = createDatepicker({ input: true, mode: "time", lang: "pt" });
    time.setAttribute("label", "Horário");
    form.append(date, time);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const [date, time] = Array.from(canvasElement.querySelectorAll<Picker>("ark-datepicker"));
    const refused: ArkDatepickerInvalidDetail[] = [];
    let changes = 0;
    form.addEventListener("ark-invalid", (event) =>
      refused.push((event as CustomEvent<ArkDatepickerInvalidDetail>).detail)
    );
    form.addEventListener("ark-change", () => changes++);

    // Um aviso só ao sair do campo, embora o texto seja lido no `change` e no `focusout`; e um no Enter.
    await typeOver(date, "25-12-2026");
    await userEvent.tab();
    const message = "Data inválida. Use dd/mm/yyyy";
    await expect(refused).toEqual([{ text: "25-12-2026", reason: "format", message }]);
    await waitFor(() => expect(spoken()).toBe(message));
    await expect(fieldOf(date).value).toBe("10/06/2026");
    await typeOver(date, "31/02/2026{Enter}");
    await expect(refused).toHaveLength(2);
    await expect(refused[1]).toEqual({ text: "31/02/2026", reason: "format", message });

    await typeOver(time, "25:61");
    await userEvent.tab();
    await expect(refused[2]).toEqual({ text: "25:61", reason: "format", message: "Hora inválida. Use hh:mm" });
    await expect(refused).toHaveLength(3);
    await expect(changes).toBe(0);
    await expect(new FormData(form).get("entrega")).toBe("2026-06-10");

    // O placeholder some na primeira tecla: o formato fica na descrição, que cede à dica e à mensagem do app.
    await expect(fieldOf(date)).toHaveAttribute("aria-description", "Formato: dd/mm/yyyy");
    date.setAttribute("format", "YYYY.MM.DD");
    await expect(fieldOf(date)).toHaveAttribute("aria-description", "Formato: yyyy.mm.dd");
    date.setAttribute("helper", "Dia útil");
    await expect(fieldOf(date)).toHaveAccessibleDescription("Dia útil");
  }
};

// `min` e `max` valem para a data digitada como para os dias do calendário: fora deles o texto volta ao último valor, e
// o aviso traz o intervalo. A data que o app pôs no `value` continua livre, como num <input type="date">.
export const TypedDateRespectsMinMax = {
  parameters: {
    docs: {
      description: {
        story:
          "Uma data digitada fora de `min` e `max` é recusada como um texto que não é data: o campo volta ao último valor, e o `ark-invalid` sai com `reason` `min` ou `max`. Um `value` que o app escreve fora do intervalo continua valendo."
      }
    }
  },
  render: () => {
    const picker = createDatepicker({ input: true, lang: "pt", min: "2026-06-10", max: "2026-06-20" });
    picker.setAttribute("label", "Retirada");
    return picker;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    const refused: ArkDatepickerInvalidDetail[] = [];
    picker.addEventListener("ark-invalid", (event) =>
      refused.push((event as CustomEvent<ArkDatepickerInvalidDetail>).detail)
    );

    // As duas pontas valem, a última com a hora.
    await typeOver(picker, "20/06/2026 23:59{Enter}");
    await expect(picker.value).toBe("2026-06-20T23:59:00");
    await typeOver(picker, "10/06/2026 00:00{Enter}");
    await expect(picker.value).toBe("2026-06-10T00:00:00");
    await expect(refused).toEqual([]);

    const message = "Use uma data de 10/06/2026 a 20/06/2026";
    await typeOver(picker, "21/06/2026 00:00");
    await userEvent.tab();
    await expect(picker.value).toBe("2026-06-10T00:00:00");
    await expect(fieldOf(picker).value).toBe("10/06/2026 00:00");
    await expect(refused).toEqual([{ text: "21/06/2026 00:00", reason: "max", message }]);
    await waitFor(() => expect(spoken()).toBe(message));
    // Um ano digitado pela metade, com zero à esquerda, também vem antes do `min`.
    await typeOver(picker, "15/06/0226{Enter}");
    await expect(refused[1]).toEqual({ text: "15/06/0226", reason: "min", message });
    await expect(picker.value).toBe("2026-06-10T00:00:00");

    // Com um limite só, a mensagem fala só dele.
    picker.removeAttribute("max");
    await typeOver(picker, "09/06/2026{Enter}");
    await expect(refused[2].message).toBe("Use uma data a partir de 10/06/2026");
    picker.removeAttribute("min");
    picker.setAttribute("max", "2026-06-20");
    await typeOver(picker, "01/01/2027{Enter}");
    await expect(refused[3].message).toBe("Use uma data até 20/06/2026");

    // Fora do intervalo por conta do app: passar pelo campo ou trocar só a hora não a recusa.
    picker.value = "2027-01-05T08:00:00";
    await typeOver(picker, "05/01/2027 09:30{Enter}");
    await expect(picker.value).toBe("2027-01-05T09:30:00");
    await expect(refused).toHaveLength(4);
  }
};

// Com `keep-invalid` o texto recusado fica no campo, em erro e com a mensagem à vista, até ser corrigido, apagado ou
// trocado por uma escolha no calendário. O envio nativo para nele: sem isso o formulário mandaria a data antiga com
// outra na tela, e um campo `required` vazio passaria.
export const KeepInvalid = {
  parameters: {
    docs: {
      description: {
        story:
          "Com `keep-invalid`, um texto recusado fica no campo, em erro e com a mensagem à vista, até a pessoa corrigir. O `value` continua o último válido, e a validação nativa segura o envio do formulário. Uma `error-message` do app vence a mensagem do componente."
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "flex w-80 flex-col gap-3";
    form.addEventListener("submit", (event) => event.preventDefault());
    const date = createDatepicker({ input: true, mode: "date", lang: "pt", name: "entrega", max: "2026-12-20" });
    date.setAttribute("label", "Entrega");
    date.setAttribute("helper", "Dia útil");
    date.setAttribute("required", "");
    date.setAttribute("keep-invalid", "");
    const submit = document.createElement("ark-button");
    submit.setAttribute("type", "submit");
    submit.textContent = "Salvar";
    form.append(date, submit);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const picker = canvasElement.querySelector("ark-datepicker") as Picker & { keepInvalid: boolean };
    const field = fieldOf(picker);
    const refused: ArkDatepickerInvalidDetail[] = [];
    const sent: FormDataEntryValue[] = [];
    picker.addEventListener("ark-invalid", (event) =>
      refused.push((event as CustomEvent<ArkDatepickerInvalidDetail>).detail)
    );
    form.addEventListener("submit", () => sent.push(new FormData(form).get("entrega") as string));
    /** O texto à vista, a mensagem embaixo dele e se o formulário pode sair. */
    const state = () => ({
      text: field.value,
      message: picker.querySelector('[data-ark="input-error"]')?.textContent ?? "",
      valid: form.checkValidity()
    });
    const format = "Data inválida. Use dd/mm/yyyy";

    // Num campo obrigatório ainda vazio o texto recusado não passa por preenchido; e o aviso sai uma vez só.
    await typeOver(picker, "25-12-2026");
    await userEvent.tab();
    await expect(state()).toEqual({ text: "25-12-2026", message: format, valid: false });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(format);
    await waitFor(() => expect(spoken()).toBe(format));
    await typeOver(picker, "25/12/2026{Enter}");
    await expect(state()).toEqual({ text: "25/12/2026", message: "Use uma data até 20/12/2026", valid: false });
    await expect(refused.map(({ reason }) => reason)).toEqual(["format", "max"]);
    await expect(sent).toEqual([]);

    // Corrigido, o erro sai, a dica volta e o Enter envia.
    await typeOver(picker, "18/12/2026{Enter}");
    await expect(state()).toEqual({ text: "18/12/2026", message: "", valid: true });
    await expect(field).toHaveAccessibleDescription("Dia útil");
    await expect(sent).toEqual(["2026-12-18"]);

    // Com um valor antigo guardado, a data errada à vista também segura o envio. A mensagem do app vence, e um atributo
    // trocado no caminho não apaga o texto.
    await typeOver(picker, "31/02/2026{Enter}");
    await expect(picker.value).toBe("2026-12-18");
    await expect(state()).toEqual({ text: "31/02/2026", message: format, valid: false });
    picker.setAttribute("error-message", "Confira a data");
    await expect(state()).toEqual({ text: "31/02/2026", message: "Confira a data", valid: false });
    picker.removeAttribute("error-message");
    await expect(state()).toEqual({ text: "31/02/2026", message: format, valid: false });

    // Uma escolha no calendário, o texto apagado, um valor do app e o reset tiram o erro.
    await userEvent.click(toggleOf(picker));
    await userEvent.click(picker.querySelector('[data-date="2026-12-10"]') as HTMLElement);
    await expect(state()).toEqual({ text: "10/12/2026", message: "", valid: true });
    await waitFor(() => expect(popupOf(picker).matches(":popover-open")).toBe(false));
    await typeOver(picker, "x{Enter}");
    await expect(state()).toEqual({ text: "x", message: format, valid: false });
    picker.value = "2026-12-11";
    await expect(state()).toEqual({ text: "11/12/2026", message: "", valid: true });
    await typeOver(picker, "x{Enter}");
    form.reset();
    await waitFor(() => expect(state()).toEqual({ text: "", message: "", valid: false }));
    picker.removeAttribute("required");
    await typeOver(picker, "x{Enter}");
    await typeOver(picker, "{Backspace}");
    await userEvent.tab();
    await expect(state()).toEqual({ text: "", message: "", valid: true });

    // Desligado, volta o de sempre.
    await typeOver(picker, "x{Enter}");
    picker.keepInvalid = false;
    await expect(state()).toEqual({ text: "", message: "", valid: true });
  }
};

// `en-US` é mês/dia, como `en`: 03/04/2026 é 4 de março, e era lido e enviado como 3 de abril. As outras tags do inglês
// seguem em dia/mês. O formulário recebe a data ISO em qualquer ordem.
export const RegionalDateOrder = {
  render: () => {
    const form = document.createElement("form");
    const picker = createDatepicker({ input: true, mode: "date", name: "data" });
    picker.setAttribute("lang", "en-US");
    picker.setAttribute("label", "Due date");
    form.append(picker);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    for (const [lang, order, sent] of [
      ["pt-BR", "dd/mm/yyyy", "2026-04-03"],
      ["en-GB", "dd/mm/yyyy", "2026-04-03"],
      ["en_US", "mm/dd/yyyy", "2026-03-04"],
      ["en-US", "mm/dd/yyyy", "2026-03-04"]
    ]) {
      picker.setAttribute("lang", lang);
      picker.value = "";
      const { placeholder } = fieldOf(picker);
      await typeOver(picker, "03/04/2026");
      await userEvent.tab();
      await expect({ lang, order: placeholder, sent: new FormData(form).get("data") }).toEqual({ lang, order, sent });
    }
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

// `Limpar` esvazia a hora junto com a data, como apagar o texto do campo: ela continuava marcada no relógio, e a data
// escolhida depois saía com a hora do registro anterior.
export const ClearEmptiesTheTime = {
  render: () => createDatepicker({ lang: "pt", mode: "datetime", value: "2026-12-10T10:30:00" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    const changes: Array<string | null> = [];
    picker.addEventListener("ark-change", (event) =>
      changes.push((event as CustomEvent<{ value: string | null }>).detail.value)
    );
    const marked = (): Element[] => Array.from(picker.querySelectorAll('ark-clock [aria-selected="true"]'));
    await expect(marked()).toHaveLength(2);

    await userEvent.click(picker.querySelector('[data-ark="calendar-clear"]') as HTMLElement);
    await expect(changes).toEqual([null]);
    await userEvent.click(picker.querySelector('[data-date="2026-12-15"]') as HTMLElement);
    await expect(picker.value).toBe("2026-12-15T00:00:00");

    picker.value = "2026-12-10T10:30:00";
    await userEvent.click(picker.querySelector('[data-ark="calendar-clear"]') as HTMLElement);
    await expect(picker.value).toBe("");
    await expect(marked()).toEqual([]);
    await expect(changes).toEqual([null, "2026-12-15T00:00:00", null]);
  }
};

// O botão diz o que abre, e o popup diz o que se faz nele: os dois se chamavam "Abrir calendário" também num campo só de
// hora, que abre um relógio.
export const ButtonAndPopupNames = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-3";
    for (const mode of ["date", "time", "datetime"] as const) {
      const picker = createDatepicker({ input: true, mode, lang: "pt" });
      picker.setAttribute("label", { date: "Data", time: "Hora", datetime: "Data e hora" }[mode]);
      wrap.append(picker);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const names = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-datepicker"), (picker) => [
      toggleOf(picker).getAttribute("aria-label"),
      popupOf(picker).getAttribute("aria-label")
    ]);
    await expect(names).toEqual([
      ["Abrir calendário", "Escolher data"],
      ["Abrir seletor de hora", "Escolher hora"],
      ["Abrir calendário", "Escolher data e hora"]
    ]);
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

/** O botão que fecha o popup com hora; sem `done-button`, ou só com a data, não existe. */
const doneOf = (picker: HTMLElement): HTMLElement | null => picker.querySelector('[data-ark="datepicker-done"]');

// Com hora o popup não fecha ao escolher, e o jeito de sair era tocar fora dele ou no campo. O botão fecha e devolve o
// foco ao campo, com o que foi escolhido.
export const DoneButton = {
  parameters: {
    docs: {
      description: {
        story:
          '`done-button` põe no fim do popup com hora um botão que o fecha. Escolher a data e a hora não fecha o popup, e num celular os painéis tomam quase a tela toda, sem sobrar onde tocar fora. Com `mode="date"` não há botão: escolher o dia já fecha.'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-4";
    for (const [mode, label, value] of [
      ["datetime", "Entrega", "2026-08-15T10:30:00"],
      ["time", "Horário", "10:30:00"],
      ["date", "Data", "2026-08-15"]
    ] as const) {
      const picker = createDatepicker({ input: true, mode, lang: "pt", value });
      picker.setAttribute("label", label);
      picker.setAttribute("done-button", "");
      wrap.append(picker);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [entrega, horario, data] = Array.from(canvasElement.querySelectorAll<Picker>("ark-datepicker"));
    await expect(doneOf(data)).toBeNull();

    // Escolher o dia e a hora deixa o popup aberto; o botão fecha e devolve o foco, com o valor escolhido.
    let popup = popupOf(entrega);
    await userEvent.click(toggleOf(entrega));
    await userEvent.click(popup.querySelector('[data-date="2026-08-20"]') as HTMLElement);
    await userEvent.click(popup.querySelector('[data-ark="clock-hours"] button[data-value="9"]') as HTMLElement);
    await expect(popup.matches(":popover-open")).toBe(true);
    const done = doneOf(entrega) as HTMLElement;
    await expect(done).toHaveAccessibleName("Concluir");
    await userEvent.click(done);
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
    await expect(fieldOf(entrega)).toHaveFocus();
    await expect(entrega.value).toBe("2026-08-20T09:30:00");
    await expect(fieldOf(entrega)).toHaveValue("20/08/2026 09:30");

    // Pelo teclado ele é a última parada do popup.
    popup = popupOf(horario);
    fieldOf(horario).focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(popup.contains(document.activeElement)).toBe(true));
    await userEvent.tab();
    await userEvent.tab();
    await expect(doneOf(horario)).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
    await expect(fieldOf(horario)).toHaveFocus();
    await expect(horario.value).toBe("10:30:00");

    // O texto segue o idioma, e a cor e a altura, o campo. O modo e o atributo põem e tiram o botão.
    horario.setAttribute("lang", "en");
    horario.setAttribute("intent", "success");
    horario.setAttribute("size", "lg");
    await expect(doneOf(horario)).toHaveAccessibleName("Done");
    await expect(doneOf(horario)).toHaveAttribute("intent", "success");
    await expect(doneOf(horario)).toHaveAttribute("size", "lg");
    data.setAttribute("mode", "datetime");
    await expect(doneOf(data)).not.toBeNull();
    data.setAttribute("mode", "date");
    await expect(doneOf(data)).toBeNull();
    entrega.removeAttribute("done-button");
    await expect(doneOf(entrega)).toBeNull();
    await expect(popupOf(entrega).children).toHaveLength(1);
  }
};

// Numa tela baixa os cartões rolam e o botão fica preso embaixo, à vista do começo ao fim, sem nada aparecendo abaixo
// dele; o dia e a hora que recebem o foco pelo teclado param acima dele.
export const DoneButtonStaysInSight = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  ...inWindow(320, 300),
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "p-4";
    const picker = createDatepicker({ input: true, lang: "pt", value: "2026-08-01T10:30:00", testid: "entrega" });
    picker.setAttribute("label", "Entrega");
    picker.setAttribute("done-button", "");
    wrap.append(picker);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    const popup = popupOf(picker);
    const done = doneOf(picker) as HTMLElement;
    fieldOf(picker).focus();
    await userEvent.keyboard("{ArrowDown}");
    const box = await openAndStill(popup);
    await expect(popup.scrollHeight).toBeGreaterThan(popup.clientHeight);
    await expect(done).toHaveAttribute("data-testid", "entrega-done");

    const inSight = async (): Promise<void> => {
      const { top, bottom, left, width, height } = done.getBoundingClientRect();
      await expect(document.elementFromPoint(left + width / 2, top + height / 2)).toBe(done);
      // Até 4 px, a folga que o popup deixa para a sombra dos cartões; o que passa disso é o arredondamento da rolagem.
      await expect(box.bottom - bottom).toBeGreaterThanOrEqual(-0.5);
      await expect(box.bottom - bottom).toBeLessThan(5);
    };
    await inSight();
    await expect(Math.round(done.getBoundingClientRect().bottom)).toBe(Math.round(box.bottom));

    // O dia 29 e a hora escolhida ficariam atrás do botão. O WebKit rola até o foco um instante depois.
    const above = (): Promise<void> =>
      waitFor(() => {
        const focused = (document.activeElement as HTMLElement).getBoundingClientRect();
        expect(focused.bottom).toBeLessThanOrEqual(done.getBoundingClientRect().top);
        expect(focused.top).toBeGreaterThanOrEqual(box.top);
      });
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
    await expect(document.activeElement).toHaveAttribute("data-date", "2026-08-29");
    await above();
    popup.scrollTop = 0;
    popup.querySelector<HTMLElement>('ark-clock [tabindex="0"]')?.focus();
    await above();
    await inSight();

    popup.scrollTop = popup.scrollHeight;
    await inSight();
    await userEvent.click(done);
    await waitFor(() => expect(popup.matches(":popover-open")).toBe(false));
    await expect(fieldOf(picker)).toHaveFocus();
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
    await expect(inner("plain").parentElement!.className).toBe(
      "ark:relative ark:inline-grid ark:h-full ark:max-w-full ark:grid-cols-1"
    );
    // Sem rótulo e mensagem o <input> ocupa o ark-input de ponta a ponta: ancorar o popup nele não o move. Só na
    // horizontal: no WebKit a linha de texto do host é mais alta que o campo, e o ark-input a preenche.
    const box = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return [rect.left, rect.width].map(Math.round);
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

// Um dia ou uma hora que não existem (31 de fevereiro, a data zero do MySQL) e um texto sem data valem como campo vazio, no
// texto, no calendário e no formulário. O campo mostrava 31/02/2026, o calendário marcava 3 de março, e o formulário
// enviava o texto como veio.
export const ImpossibleDateIsEmpty = {
  render: () => {
    const form = document.createElement("form");
    form.addEventListener("submit", (event) => event.preventDefault());
    const picker = createDatepicker({ input: true, mode: "date", lang: "pt", name: "data", value: "2026-02-31" });
    picker.setAttribute("label", "Data");
    const submit = document.createElement("button");
    submit.textContent = "Enviar";
    form.append(picker, submit);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    const seen = (value: string) => ({
      value,
      text: fieldOf(picker).value,
      day: picker.querySelector<HTMLElement>('[data-ark="calendar-day"][aria-pressed="true"]')?.dataset.date ?? "",
      sent: new FormData(form).get("data")
    });

    await expect(seen("2026-02-31")).toEqual({ value: "2026-02-31", text: "", day: "", sent: "" });
    for (const value of ["2028-02-29", "2026-13-45", "2026-06-15", "0000-00-00", "abc"]) {
      picker.value = value;
      const valid = value === "2028-02-29" || value === "2026-06-15";
      const text = value.split("-").reverse().join("/");
      await expect(seen(value)).toEqual({
        value,
        text: valid ? text : "",
        day: valid ? value : "",
        sent: valid ? value : ""
      });
    }

    // O Enter no campo volta a enviar o formulário, e passar por ele não mexe no valor do app.
    let submits = 0;
    let changes = 0;
    form.addEventListener("submit", () => submits++);
    picker.addEventListener("ark-change", () => changes++);
    fieldOf(picker).focus();
    await userEvent.keyboard("{Enter}");
    await expect([submits, changes, picker.value]).toEqual([1, 0, "abc"]);

    picker.setAttribute("mode", "datetime");
    picker.value = "2026-12-25T25:61";
    await expect(seen("2026-12-25T25:61")).toEqual({ value: "2026-12-25T25:61", text: "", day: "", sent: "" });
    picker.value = "2026-12-25T10:30";
    await expect(fieldOf(picker).value).toBe("25/12/2026 10:30");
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

// Uma palavra longa (um e-mail) no rótulo ou na mensagem quebra dentro do campo: com a letra a 200% ela passava da tela, e
// a página rolava de lado.
export const LongWords = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    for (const fullWidth of [false, true]) {
      const picker = createDatepicker({ input: true, mode: "date", lang: "pt" });
      picker.style.width = "12rem";
      picker.toggleAttribute("full-width", fullWidth);
      picker.setAttribute("label", "maria.fernanda.albuquerque@secretaria.exemplo.gov.br");
      picker.setAttribute("error-message", "Avise maria.fernanda.albuquerque@secretaria.exemplo.gov.br");
      wrap.append(picker);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const picker of canvasElement.querySelectorAll<HTMLElement>("ark-datepicker")) {
      const { right } = picker.getBoundingClientRect();
      for (const name of ["input-label", "input-error"]) {
        const part = picker.querySelector(`[data-ark="${name}"]`) as HTMLElement;
        await expect(part.scrollWidth, name).toBeLessThanOrEqual(part.clientWidth);
        await expect(part.getBoundingClientRect().right, name).toBeLessThanOrEqual(right + 0.5);
      }
    }
  }
};

// Sair do campo com Tab fecha o popup e segue para o próximo controle. Aberto, ele cobria esse controle, e o Esc dado
// dali não o fechava: num diálogo, fechava a janela inteira. O foco que sai de dentro do calendário também o fecha.
export const LeavingClosesThePopup = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid w-80 gap-4";
    const picker = createDatepicker({ input: true, mode: "date", lang: "pt" });
    picker.setAttribute("label", "Data");
    picker.setAttribute("full-width", "");
    const next = document.createElement("ark-input");
    next.setAttribute("label", "Motivo");
    wrap.append(picker, next);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    const popup = popupOf(picker);
    const next = canvasElement.querySelector(".grid > ark-input input") as HTMLInputElement;
    const closed = (): Promise<void> => waitFor(() => expect(popup.matches(":popover-open")).toBe(false));

    // A tecla vai à mão: o Tab simulado não sabe que o popup, de saída, já não recebe foco (o do navegador sabe).
    await userEvent.click(fieldOf(picker));
    await openAndStill(popup);
    await userEvent.keyboard("15/09/2026");
    fireEvent.keyDown(fieldOf(picker), { key: "Tab" });
    next.focus();
    await closed();
    await expect(popup.inert).toBe(true);
    await expect(next).toHaveFocus();
    await expect(picker.value).toBe("2026-09-15");

    // De dentro do calendário, sem trazer o foco de volta; e, aberto de novo, ele volta a receber o foco.
    fieldOf(picker).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toHaveAttribute("data-date", "2026-09-15");
    next.focus();
    await closed();
    await expect(next).toHaveFocus();
  }
};

// Fora da página o popup fecha de verdade: o elemento deixava os ouvintes de rolagem e de tamanho no `window`, que o
// prendiam na memória, e de volta à página o primeiro clique no campo não abria nada.
export const ReopensAfterLeavingThePage = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createDatepicker({ input: true, mode: "date", lang: "pt", value: "2026-06-15" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const picker = canvasElement.querySelector("ark-datepicker") as Picker;
    const parent = picker.parentElement as HTMLElement;
    const added = spyOn(window, "addEventListener");
    const removed = spyOn(window, "removeEventListener");
    const listening = (type: string): number =>
      added.mock.calls.filter(([name]) => name === type).length -
      removed.mock.calls.filter(([name]) => name === type).length;

    await userEvent.click(fieldOf(picker));
    await expect([listening("scroll"), listening("resize")]).toEqual([1, 1]);
    picker.remove();
    await expect([listening("scroll"), listening("resize")]).toEqual([0, 0]);

    parent.append(picker);
    await expect(toggleOf(picker)).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(fieldOf(picker));
    await waitFor(() => expect(popupOf(picker).matches(":popover-open")).toBe(true));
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
