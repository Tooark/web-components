import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkToggle",
  parameters: {
    docs: {
      description: {
        component:
          'Botão de estado (`aria-pressed`): o PRÓPRIO host é o controle e os filhos ficam onde estão. `pressed`, `value`, `disabled` (também dentro de um `<fieldset disabled>`), `size`, `intent`, `theme`. Emite `change` com `{ pressed, value }`. Dentro de um `ark-toggle-group` vira item de um controle segmentado, exclusivo ou `multiple`, em linha ou `orientation="vertical"`.'
      }
    }
  },
  argTypes: withDocs(
    "ark-toggle",
    {
      pressed: { control: "boolean" },
      disabled: { control: "boolean" },
      intent: {
        control: "select",
        options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]
      },
      theme: { control: "select", options: ["auto", "light", "dark"] },
      size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
      label: { control: "text" }
    },
    { children: ["ark-toggle-group"] }
  ),
  args: {
    pressed: false,
    disabled: false,
    intent: "primary",
    theme: "auto",
    size: "md",
    label: "Action"
  }
};

export default meta;

type StoryArgs = {
  pressed: boolean;
  disabled: boolean;
  intent: ArkIntent;
  theme: ArkTheme;
  size: ArkSize;
  label: string;
};

function createToggle(
  label: string,
  options: {
    pressed?: boolean;
    disabled?: boolean;
    value?: string;
    intent?: string;
    theme?: string;
    size?: string;
  } = {}
): HTMLElement {
  const el = document.createElement("ark-toggle");
  if (options.intent) el.setAttribute("intent", options.intent);
  if (options.theme) el.setAttribute("theme", options.theme);
  if (options.size) el.setAttribute("size", options.size);
  if (options.value) el.setAttribute("value", options.value);
  if (options.pressed) el.setAttribute("pressed", "");
  if (options.disabled) el.setAttribute("disabled", "");
  el.textContent = label;
  return el;
}

export const Playground = {
  render: ({ pressed, disabled, intent, theme, size, label }: StoryArgs) =>
    createToggle(label, { pressed, disabled, intent, theme, size })
};

export const Group = {
  render: () => {
    const group = document.createElement("ark-toggle-group");
    group.setAttribute("value", "left");
    group.appendChild(createToggle("Left", { value: "left" }));
    group.appendChild(createToggle("Center", { value: "center" }));
    group.appendChild(createToggle("Right", { value: "right" }));
    return group;
  }
};

export const GroupMultiple = {
  render: () => {
    const group = document.createElement("ark-toggle-group");
    group.setAttribute("multiple", "");
    group.setAttribute("value", "bold,italic");
    group.appendChild(createToggle("Bold", { value: "bold" }));
    group.appendChild(createToggle("Italic", { value: "italic" }));
    group.appendChild(createToggle("Underline", { value: "underline" }));
    return group;
  }
};

export const GroupDark = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.style.borderRadius = "12px";
    wrap.style.background = "#0f172a";

    const group = document.createElement("ark-toggle-group");
    group.setAttribute("theme", "dark");
    group.setAttribute("value", "day");
    group.appendChild(createToggle("Day", { value: "day" }));
    group.appendChild(createToggle("Week", { value: "week" }));
    group.appendChild(createToggle("Month", { value: "month" }));
    wrap.appendChild(group);

    return wrap;
  }
};

export const StandaloneIntents = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexWrap = "wrap";
    wrap.style.gap = "12px";

    ["primary", "success", "warning", "danger", "info"].forEach((intent) => {
      wrap.appendChild(createToggle(intent, { intent, pressed: true }));
    });

    return wrap;
  }
};

export const TogglesOnClick = {
  render: () => createToggle("Favorito"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("button", { name: "Favorito" });

    await expect(control).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(control);
    await expect(control).toHaveAttribute("aria-pressed", "true");
  }
};

export const GroupDynamicItems = {
  render: Group.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const group = canvasElement.querySelector("ark-toggle-group")!;

    // O host é o próprio grupo: role e itens como filhos diretos.
    await expect(group).toHaveAttribute("role", "group");
    await expect(canvas.getByRole("button", { name: "Left" }).parentElement).toBe(group);

    // Item adicionado depois da montagem herda o size do grupo e entra na seleção.
    group.setAttribute("size", "sm");
    const extra = createToggle("Extra", { value: "extra" });
    group.appendChild(extra);
    await waitFor(() => expect(extra).toHaveAttribute("size", "sm"));

    await userEvent.click(extra);
    await expect(group).toHaveAttribute("value", "extra");
    await expect(canvas.getByRole("button", { name: "Left" })).toHaveAttribute("aria-pressed", "false");
  }
};

export const GroupFromHtml = {
  render: () => document.createElement("div"),
  // Inserido como texto, o grupo vira componente antes dos itens: o `value` do HTML vale do mesmo jeito.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = canvasElement.firstElementChild as HTMLElement;
    const pressed = () =>
      Array.from(box.querySelectorAll('ark-toggle[aria-pressed="true"]')).map((toggle) => toggle.getAttribute("value"));
    const items = `<ark-toggle value="a">A</ark-toggle><ark-toggle value="b">B</ark-toggle><ark-toggle value="c">C</ark-toggle>`;
    box.innerHTML = `<ark-toggle-group aria-label="Vista" value="b">${items}</ark-toggle-group>`;
    await expect(pressed()).toEqual(["b"]);
    box.innerHTML = `<ark-toggle-group aria-label="Filtros" multiple value="a,c">${items}</ark-toggle-group>`;
    await expect(pressed()).toEqual(["a", "c"]);
    await userEvent.click(within(box).getByRole("button", { name: "A" }));
    await expect(box.firstElementChild).toHaveAttribute("value", "c");
  }
};

export const GroupExclusiveSelection = {
  render: Group.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const left = canvas.getByRole("button", { name: "Left" });
    const center = canvas.getByRole("button", { name: "Center" });

    await expect(left).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(center);
    await expect(center).toHaveAttribute("aria-pressed", "true");
    await expect(left).toHaveAttribute("aria-pressed", "false");

    const group = canvasElement.querySelector("ark-toggle-group");
    await expect(group).toHaveAttribute("value", "center");
  }
};

export const GroupEmitsOnce = {
  render: Group.render,
  // Quem escuta `change` no próprio grupo recebe só o consolidado, nunca o do item.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group = canvasElement.querySelector("ark-toggle-group")!;
    const received: string[] = [];
    group.addEventListener("change", (event) => received.push((event.target as HTMLElement).tagName.toLowerCase()));

    const toggles = Array.from(group.querySelectorAll("ark-toggle"));
    const next = toggles.find((toggle) => toggle.getAttribute("aria-pressed") !== "true") ?? toggles[0];
    await userEvent.click(next);
    await expect(received).toEqual(["ark-toggle-group"]);
  }
};

// `mandatory`: o clique não solta a última opção pressionada, e para o app nada mudou.
export const GroupMandatory = {
  parameters: {
    docs: {
      description: {
        story:
          "Com `mandatory`, clicar na opção ativa não a solta: a escolha nunca fica vazia, e nenhum `change` sai. Com `multiple`, vale para a última que sobrou. A primeira escolha vem do `value`."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-4";
    const group = (attrs: Record<string, string>, labels: string[]): HTMLElement => {
      const el = document.createElement("ark-toggle-group");
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      el.setAttribute("mandatory", "");
      el.append(...labels.map((label) => createToggle(label, { value: label.toLowerCase() })));
      return el;
    };
    wrap.append(
      group({ value: "lista", "aria-label": "Vista" }, ["Lista", "Grade"]),
      group({ multiple: "", value: "seg,qua", "aria-label": "Dias" }, ["Seg", "Ter", "Qua"]),
      group({ "aria-label": "Sem valor" }, ["Sim", "Não"])
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [view, days, empty] = Array.from(
      canvasElement.querySelectorAll<HTMLElement & { mandatory: unknown; value: string }>("ark-toggle-group")
    );
    const button = (name: string): HTMLElement => canvas.getByRole("button", { name });
    const changes: string[] = [];
    canvasElement.addEventListener("change", (event) =>
      changes.push((event.target as HTMLElement).getAttribute("value") ?? "")
    );

    // Exclusivo: o clique e o teclado na opção ativa não a soltam; outra opção troca a escolha.
    await userEvent.click(button("Lista"));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(button("Lista")).toHaveAttribute("aria-pressed", "true");
    await expect(view).toHaveAttribute("value", "lista");
    await expect(changes).toEqual([]);
    await userEvent.click(button("Grade"));
    await expect(button("Lista")).toHaveAttribute("aria-pressed", "false");
    await expect(changes).toEqual(["grade"]);

    // Vários: solta até sobrar uma.
    await userEvent.click(button("Seg"));
    await expect(button("Seg")).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(button("Qua"));
    await expect(button("Qua")).toHaveAttribute("aria-pressed", "true");
    await expect(days).toHaveAttribute("value", "qua");
    await expect(changes).toEqual(["grade", "qua"]);

    // Sem `value` nasce vazio, e a primeira escolha já não se solta.
    await expect(empty.querySelector('[aria-pressed="true"]')).toBeNull();
    await userEvent.click(button("Sim"));
    await userEvent.click(button("Sim"));
    await expect(button("Sim")).toHaveAttribute("aria-pressed", "true");
    await expect(changes).toEqual(["grade", "qua", "sim"]);

    // O app continua podendo esvaziar; sem o atributo, o clique solta, como antes.
    empty.value = "";
    await expect(button("Sim")).toHaveAttribute("aria-pressed", "false");
    view.mandatory = "false";
    await expect(view).not.toHaveAttribute("mandatory");
    await userEvent.click(button("Grade"));
    await expect(button("Grade")).toHaveAttribute("aria-pressed", "false");
    await expect(changes).toEqual(["grade", "qua", "sim", ""]);
    view.mandatory = "";
    await expect(view).toHaveAttribute("mandatory");
  }
};

type ToggleElement = HTMLElement & {
  pressed: boolean | string | null | undefined;
  disabled: boolean | string | null | undefined;
  value: string;
  toggle(): void;
};

export const KeyboardAndDisabled = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex gap-2";
    const toggle = createToggle("Favorito", { value: "fav" });
    const inner = document.createElement("span");
    inner.textContent = " (com filho)";
    toggle.appendChild(inner);
    wrap.append(toggle, createToggle("Bloqueado", { disabled: true, value: "locked" }));
    return wrap;
  },
  // Enter e Espaço alternam (Espaço no keyup, como um botão nativo); teclas vindas de um filho são ignoradas;
  // desabilitado não reage a clique nem teclado e sai do tabindex; os setters aceitam a regra dos wrappers.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: /Favorito/ }) as ToggleElement;
    const locked = canvas.getByRole("button", { name: "Bloqueado" }) as ToggleElement;
    const changes: Array<{ pressed: boolean; value: string }> = [];
    canvasElement.addEventListener("change", (event) => {
      changes.push((event as CustomEvent<{ pressed: boolean; value: string }>).detail);
    });

    toggle.focus();
    await userEvent.keyboard("{Enter}");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard(" ");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(changes).toEqual([
      { pressed: true, value: "fav" },
      { pressed: false, value: "fav" }
    ]);

    // Tecla disparada por um filho não alterna.
    const inner = toggle.querySelector("span")!;
    inner.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    inner.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    // Desabilitado: tabindex -1, aria-disabled, clique cancelado (o CSS já corta pointer-events; o evento vai
    // direto) e teclado ignorado.
    await expect(locked).toHaveAttribute("tabindex", "-1");
    await expect(locked).toHaveAttribute("aria-disabled", "true");
    expect(locked.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))).toBe(false);
    locked.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    locked.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    locked.toggle();
    await expect(locked).toHaveAttribute("aria-pressed", "false");
    expect(changes).toHaveLength(2);

    // Setters com a regra dos wrappers: "" liga, "false" desliga.
    locked.disabled = "false";
    expect(locked.hasAttribute("disabled")).toBe(false);
    await expect(locked).toHaveAttribute("tabindex", "0");
    expect(locked.hasAttribute("aria-disabled")).toBe(false);
    locked.toggle();
    await expect(locked).toHaveAttribute("aria-pressed", "true");
    expect(changes.at(-1)).toEqual({ pressed: true, value: "locked" });
    locked.disabled = "";
    await expect(locked).toHaveAttribute("aria-disabled", "true");
    toggle.pressed = "";
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    toggle.pressed = "false";
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(changes).toHaveLength(3);
  }
};

export const ClassAndTestHooks = {
  render: () => {
    const toggle = createToggle("Hooks", { value: "hooks" });
    toggle.setAttribute("testid", "meu-toggle");
    toggle.className = "extra";
    return toggle;
  },
  // O host carrega as classes: um framework que reescreve `class` não as apaga; os hooks ficam no próprio host.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const toggle = canvasElement.querySelector<HTMLElement>("ark-toggle")!;
    await expect(toggle).toHaveAttribute("data-ark", "toggle");
    await expect(toggle).toHaveAttribute("data-testid", "meu-toggle");
    expect(toggle.classList.contains("extra")).toBe(true);
    expect(toggle.classList.contains("ark:inline-flex")).toBe(true);

    toggle.className = "outra";
    expect(toggle.classList.contains("outra")).toBe(true);
    expect(toggle.classList.contains("extra")).toBe(false);
    expect(toggle.classList.contains("ark:inline-flex")).toBe(true);

    toggle.setAttribute("class", "");
    expect(toggle.classList.contains("ark:inline-flex")).toBe(true);
  }
};

export const GroupPropagation = {
  render: () => {
    const group = document.createElement("ark-toggle-group");
    group.setAttribute("value", "left");
    group.setAttribute("testid", "alinhamento");
    group.className = "extra";
    group.appendChild(createToggle("Left", { value: "left" }));
    group.appendChild(createToggle("Center", { value: "center" }));
    group.appendChild(createToggle("Right", { value: "right", disabled: true }));
    return group;
  },
  // `value` por propriedade seleciona o item (vazio limpa); size/intent/theme/disabled do grupo descem para os itens
  // e o disabled do grupo é retirado sem apagar o individual; `class` reescrita mantém as classes do host.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const group = canvasElement.querySelector<HTMLElement & { value: string }>("ark-toggle-group")!;
    const left = canvas.getByRole("button", { name: "Left" });
    const center = canvas.getByRole("button", { name: "Center" });
    const right = canvas.getByRole("button", { name: "Right" });

    await expect(group).toHaveAttribute("data-ark", "toggle-group");
    await expect(group).toHaveAttribute("data-testid", "alinhamento");

    group.value = "center";
    await expect(group).toHaveAttribute("value", "center");
    await expect(center).toHaveAttribute("aria-pressed", "true");
    await expect(left).toHaveAttribute("aria-pressed", "false");
    group.value = "";
    expect(group.hasAttribute("value")).toBe(false);
    await expect(center).toHaveAttribute("aria-pressed", "false");

    group.setAttribute("size", "lg");
    group.setAttribute("intent", "danger");
    group.setAttribute("theme", "dark");
    await expect(left).toHaveAttribute("size", "lg");
    await expect(left).toHaveAttribute("intent", "danger");
    await expect(left).toHaveAttribute("theme", "dark");

    group.setAttribute("disabled", "");
    await expect(left).toHaveAttribute("aria-disabled", "true");
    group.removeAttribute("disabled");
    expect(left.hasAttribute("disabled")).toBe(false);
    // O "Right" já era desabilitado por conta própria e continua assim.
    await expect(right).toHaveAttribute("aria-disabled", "true");

    group.className = "outra";
    expect(group.classList.contains("outra")).toBe(true);
    expect(group.classList.contains("ark:inline-flex")).toBe(true);
  }
};

// orientation="vertical", opt-in: uma coluna de opções com a largura da maior; sem o atributo, a faixa de sempre.
export const GroupVertical = {
  render: () => {
    const group = document.createElement("ark-toggle-group");
    group.setAttribute("orientation", "vertical");
    group.setAttribute("value", "medio");
    for (const [value, label] of [
      ["baixo", "Risco baixo"],
      ["medio", "Risco médio, revisar"],
      ["alto", "Alto"]
    ]) {
      group.appendChild(createToggle(label, { value }));
    }
    return group;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group = canvasElement.querySelector<HTMLElement & { orientation: string }>("ark-toggle-group")!;
    const items = Array.from(group.querySelectorAll<HTMLElement>("ark-toggle"));
    await waitFor(() => expect(getComputedStyle(group).flexDirection).toBe("column"));
    await expect(group.orientation).toBe("vertical");
    const widths = items.map((item) => Math.round(item.getBoundingClientRect().width));
    await expect(new Set(widths).size).toBe(1);
    const tops = items.map((item) => item.getBoundingClientRect().top);
    await expect(tops[0] < tops[1] && tops[1] < tops[2]).toBe(true);

    group.removeAttribute("orientation");
    await waitFor(() => expect(getComputedStyle(group).flexDirection).toBe("row"));
    await expect(group.orientation).toBe("horizontal");
  }
};

// O item é o próprio botão, então a descrição vai nele: uma segunda linha ligada por `aria-labelledby` e
// `aria-describedby`, ou um `ark-tooltip` em volta. Na coluna, o item com o tooltip no meio tem a largura dos outros.
export const GroupWithDescriptions = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col items-start gap-4";
    const rich = document.createElement("ark-toggle-group");
    rich.setAttribute("aria-label", "Revisão");
    rich.innerHTML = `
      <ark-toggle value="um" aria-labelledby="revisao-um" aria-describedby="revisao-um-nota">
        <span><span id="revisao-um">Uma pessoa</span><br><small id="revisao-um-nota">Mais rápido</small></span>
      </ark-toggle>
      <ark-toggle value="duas" aria-labelledby="revisao-duas" aria-describedby="revisao-duas-nota">
        <span><span id="revisao-duas">Duas pessoas</span><br><small id="revisao-duas-nota">Para produção</small></span>
      </ark-toggle>`;
    const tips = document.createElement("ark-toggle-group");
    tips.setAttribute("aria-label", "Período");
    tips.setAttribute("orientation", "vertical");
    for (const [value, label, note] of [
      ["dia", "Dia", "Um dia por vez"],
      ["semana", "Semana inteira", "De segunda a domingo"],
      ["mes", "Mês", "O mês em grade"]
    ]) {
      const tooltip = document.createElement("ark-tooltip");
      tooltip.setAttribute("content", note);
      tooltip.setAttribute("side", "right");
      tooltip.appendChild(createToggle(label, { value }));
      tips.appendChild(tooltip);
    }
    wrap.append(rich, tips);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const two = canvas.getByRole("button", { name: "Duas pessoas" });
    await expect(two).toHaveAccessibleDescription("Para produção");

    const day = canvas.getByRole("button", { name: "Dia" });
    await waitFor(() => expect(day).toHaveAccessibleDescription("Um dia por vez"));
    const group = day.closest("ark-toggle-group")!;
    const widths = (): number[] =>
      Array.from(group.querySelectorAll("ark-toggle"), (item) => Math.round(item.getBoundingClientRect().width));
    await expect(new Set(widths()).size).toBe(1);

    // O tooltip no meio não tira o item do grupo, e na faixa cada um volta à largura do próprio texto.
    await userEvent.click(day);
    await expect(group).toHaveAttribute("value", "dia");
    group.removeAttribute("orientation");
    await waitFor(() => expect(widths()[0]).toBeLessThan(widths()[1]));
  }
};

// Dentro de um <fieldset disabled> o clique e as teclas não alternam e o host esmaece, sozinho ou num grupo; ligado de
// novo, volta a responder (antes o toggle só olhava o próprio atributo `disabled`).
export const FieldsetDisabled = {
  render: () => {
    const form = document.createElement("form");
    const fieldset = document.createElement("fieldset");
    fieldset.disabled = true;
    const group = document.createElement("ark-toggle-group");
    group.setAttribute("value", "lista");
    const lista = document.createElement("ark-toggle");
    lista.setAttribute("value", "lista");
    lista.textContent = "Lista";
    const grade = document.createElement("ark-toggle");
    grade.setAttribute("value", "grade");
    grade.textContent = "Grade";
    group.append(lista, grade);
    const alone = document.createElement("ark-toggle");
    alone.textContent = "Negrito";
    fieldset.append(group, alone);
    form.append(fieldset);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const fieldset = canvasElement.querySelector("fieldset") as HTMLFieldSetElement;
    const group = canvasElement.querySelector("ark-toggle-group") as HTMLElement & { value: string };
    const grade = group.querySelector('ark-toggle[value="grade"]') as HTMLElement & { pressed: boolean };
    const alone = canvasElement.querySelectorAll("ark-toggle")[2] as HTMLElement & { pressed: boolean };
    let changes = 0;
    fieldset.addEventListener("change", () => changes++);
    await expect(alone).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(alone).opacity).toBe("0.5");

    grade.click();
    alone.click();
    alone.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    await expect(group.value).toBe("lista");
    await expect(alone.pressed).toBe(false);
    await expect(changes).toBe(0);

    fieldset.disabled = false;
    await waitFor(() => expect(getComputedStyle(alone).opacity).toBe("1"));
    grade.click();
    alone.click();
    await expect(group.value).toBe("grade");
    await expect(alone.pressed).toBe(true);
    await expect(changes).toBe(2);
    await expect(alone).toHaveAttribute("tabindex", "0");
  }
};

// `defaultValue` num grupo com `name`: o valor que o reset devolve, dado pelo app; `null` volta ao do primeiro connect.
export const GroupDefaultValue = {
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    const group = document.createElement("ark-toggle-group");
    group.setAttribute("name", "vista");
    group.setAttribute("value", "lista");
    group.setAttribute("aria-label", "Vista");
    for (const [value, label] of [
      ["lista", "Lista"],
      ["grade", "Grade"]
    ]) {
      const toggle = document.createElement("ark-toggle");
      toggle.setAttribute("value", value);
      toggle.textContent = label;
      group.append(toggle);
    }
    form.append(group);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const group = canvasElement.querySelector("ark-toggle-group") as HTMLElement & {
      value: string;
      defaultValue: string | null;
    };
    await expect(group.defaultValue).toBe("lista");
    group.defaultValue = "grade";
    form.reset();
    await waitFor(() => expect(group.value).toBe("grade"));
    group.defaultValue = null;
    form.reset();
    await waitFor(() => expect(group.value).toBe("lista"));
  }
};

// O toggle é form-associated: um `<fieldset disabled>` de fora (aninhado) também o desliga e o tira do Tab, e o primeiro
// `<legend>` fica ativo, como num botão nativo. Um `<label>` em volta (ou com `for`) aciona o toggle, também como num
// botão nativo.
export const NestedFieldsetLegendAndLabel = {
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    const outer = document.createElement("fieldset");
    outer.disabled = true;
    const legend = document.createElement("legend");
    const inLegend = document.createElement("ark-toggle");
    inLegend.textContent = "No legend";
    legend.append(inLegend);
    const inner = document.createElement("fieldset");
    const nested = document.createElement("ark-toggle");
    nested.textContent = "Aninhado";
    inner.append(nested);
    outer.append(legend, inner);
    const label = document.createElement("label");
    label.append("Negrito ");
    const labelled = document.createElement("ark-toggle");
    labelled.setAttribute("aria-label", "Negrito");
    labelled.textContent = "B";
    label.append(labelled);
    form.append(outer, label);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const outer = canvasElement.querySelector("fieldset") as HTMLFieldSetElement;
    const [inLegend, nested, labelled] = Array.from(canvasElement.querySelectorAll("ark-toggle")) as Array<
      HTMLElement & { pressed: boolean }
    >;
    await expect(nested).toHaveAttribute("aria-disabled", "true");
    await expect(nested).toHaveAttribute("tabindex", "-1");
    nested.click();
    await expect(nested.pressed).toBe(false);
    await expect(inLegend).not.toHaveAttribute("aria-disabled", "true");
    await expect(inLegend).toHaveAttribute("tabindex", "0");
    inLegend.click();
    await expect(inLegend.pressed).toBe(true);

    outer.disabled = false;
    await waitFor(() => expect(nested).toHaveAttribute("tabindex", "0"));
    nested.click();
    await expect(nested.pressed).toBe(true);

    // O clique do rótulo (não o do próprio toggle): a ativação do <label> dispara o clique no controle.
    (canvasElement.querySelector("label") as HTMLLabelElement).click();
    await expect(labelled.pressed).toBe(true);
    // O clique no próprio toggle dentro do <label> alterna uma vez só: o rótulo não repete o clique no controle.
    labelled.click();
    await expect(labelled.pressed).toBe(false);
    await expect(Array.from((canvasElement.querySelector("form") as HTMLFormElement).elements)).toContain(labelled);
    // O clique dentro do toggle sai cancelado: o Firefox não o repete pelo rótulo (só ele repete, e alternaria duas
    // vezes; o CI roda no Chromium, então a story confere o cancelamento).
    await expect(labelled.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))).toBe(false);
    await expect(labelled.pressed).toBe(true);
  }
};

// variant="chip": pílulas que ganham a cor do intent quando pressionadas. No grupo, a variante vai gravada nos itens,
// a faixa de fundo do segmented control some e os chips quebram de linha; tirando a variante do grupo, voltam a ser
// segmentos. O papel e o estado (botão com aria-pressed) são os mesmos.
export const Chips = {
  parameters: {
    docs: {
      description: {
        story:
          '`variant="chip"` num `ark-toggle` desenha um chip de filtro: uma pílula neutra que ganha a cor do `intent` quando pressionada. Num `ark-toggle-group`, a variante vale para todos os itens, que ficam soltos e quebram de linha (com `multiple`, um conjunto de filtros).'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    wrap.style.maxWidth = "28rem";
    const group = document.createElement("ark-toggle-group");
    group.setAttribute("variant", "chip");
    group.setAttribute("multiple", "");
    group.setAttribute("value", "aberto,urgente");
    group.setAttribute("aria-label", "Filtros");
    for (const [value, label] of [
      ["aberto", "Aberto"],
      ["fechado", "Fechado"],
      ["urgente", "Urgente"],
      ["meus", "Atribuídos a mim"],
      ["sem-dono", "Sem responsável"]
    ]) {
      const chip = document.createElement("ark-toggle");
      chip.setAttribute("value", value);
      chip.textContent = label;
      group.appendChild(chip);
    }
    const row = document.createElement("div");
    row.className = "flex flex-wrap gap-2";
    for (const intent of ["primary", "success", "warning", "danger", "info"]) {
      const chip = document.createElement("ark-toggle");
      chip.setAttribute("variant", "chip");
      chip.setAttribute("intent", intent);
      chip.setAttribute("pressed", "");
      chip.setAttribute("size", "sm");
      chip.dataset.intent = intent;
      chip.textContent = intent;
      row.appendChild(chip);
    }
    wrap.append(group, row);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group = canvasElement.querySelector("ark-toggle-group") as HTMLElement & {
      variant: string;
      values: string[];
    };
    const chips = Array.from(group.querySelectorAll<HTMLElement & { variant: string }>("ark-toggle"));
    await waitFor(() => expect(chips.every((chip) => chip.getAttribute("variant") === "chip")).toBe(true));
    await expect(group.variant).toBe("chip");

    // Pílula: cantos totalmente redondos; o pressionado na cor suave do intent, o solto na superfície.
    await expect(chips[0]).toHaveClass("ark:rounded-full");
    await expect(chips[0]).toHaveAttribute("aria-pressed", "true");
    await expect(chips[0]).toHaveClass("ark:bg-primary-soft");
    await expect(chips[1]).toHaveAttribute("aria-pressed", "false");
    await expect(chips[1]).toHaveClass("ark:bg-surface");
    // Sem a faixa de fundo do segmented control, e quebrando de linha na largura estreita.
    await expect(group).not.toHaveClass("ark:bg-surface-muted");
    await expect(group).toHaveClass("ark:flex-wrap");
    const tops = new Set(chips.map((chip) => Math.round(chip.getBoundingClientRect().top)));
    await expect(tops.size).toBeGreaterThan(1);

    // Continua um grupo de toggles: clique alterna e o grupo publica os valores.
    await userEvent.click(chips[1]);
    await expect(chips[1]).toHaveAttribute("aria-pressed", "true");
    await expect(group.values).toEqual(["aberto", "fechado", "urgente"]);

    // Chip avulso, por intent.
    const danger = canvasElement.querySelector('ark-toggle[data-intent="danger"]') as HTMLElement;
    await expect(danger).toHaveClass("ark:bg-danger-soft");
    await expect(danger).toHaveClass("ark:rounded-full");

    // Tirando a variante do grupo, os itens voltam a ser segmentos; um chip posto pelo app no item ficaria.
    group.removeAttribute("variant");
    await waitFor(() => expect(chips[0]).not.toHaveAttribute("variant"));
    await expect(chips[0]).toHaveClass("ark:rounded-md");
    await expect(group).toHaveClass("ark:bg-surface-muted");
    group.setAttribute("variant", "chip");
    await waitFor(() => expect(chips[0]).toHaveAttribute("variant", "chip"));
  }
};

// name no grupo: os itens pressionados entram no FormData do formulário (uma entrada por valor), lidos na hora, e um
// reset devolve o value inicial sem change. Sem name o grupo fica fora do formulário, como sempre foi.
export const GroupInForm = {
  parameters: {
    docs: {
      description: {
        story:
          "`name` num `ark-toggle-group` põe os valores pressionados no `FormData` do formulário, uma entrada por valor (`formData.getAll(name)`), e um `reset` devolve o `value` inicial. Sem `name` o grupo não participa."
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "grid gap-4";
    const group = (attrs: Record<string, string>, items: [string, string][]): HTMLElement => {
      const el = document.createElement("ark-toggle-group");
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      for (const [value, label] of items) {
        const toggle = document.createElement("ark-toggle");
        toggle.setAttribute("value", value);
        toggle.textContent = label;
        el.append(toggle);
      }
      return el;
    };
    const fieldset = document.createElement("fieldset");
    fieldset.append(
      group({ name: "densidade", value: "normal", "aria-label": "Densidade" }, [
        ["compacta", "Compacta"],
        ["normal", "Normal"]
      ])
    );
    const reset = document.createElement("button");
    reset.type = "reset";
    reset.className = "justify-self-start rounded border px-3 py-1 text-sm";
    reset.textContent = "Restaurar";
    form.append(
      group({ name: "filtros", multiple: "", variant: "chip", value: "aberto,urgente", "aria-label": "Filtros" }, [
        ["aberto", "Aberto"],
        ["fechado", "Fechado"],
        ["urgente", "Urgente"]
      ]),
      group({ name: "vista", value: "lista", "aria-label": "Vista" }, [
        ["lista", "Lista"],
        ["grade", "Grade"]
      ]),
      group({ value: "a", "aria-label": "Sem nome" }, [
        ["a", "A"],
        ["b", "B"]
      ]),
      fieldset,
      reset
    );
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const [filtros, vista] = Array.from(form.querySelectorAll<HTMLElement>("ark-toggle-group"));
    const fieldset = form.querySelector("fieldset") as HTMLFieldSetElement;
    const data = () => new FormData(form);
    const changes: string[] = [];
    form.addEventListener("change", (event) => changes.push((event.target as HTMLElement).getAttribute("name") || ""));

    // O que está pressionado, na ordem dos itens; o grupo sem name não aparece e nenhum nó entra no host.
    await waitFor(() => expect(data().getAll("filtros")).toEqual(["aberto", "urgente"]));
    await expect(data().get("vista")).toBe("lista");
    await expect(data().get("densidade")).toBe("normal");
    await expect(Array.from(data().keys()).sort()).toEqual(["densidade", "filtros", "filtros", "vista"]);
    await expect(filtros.querySelector("input")).toBeNull();

    // Lido na hora: um clique muda o que vai.
    await userEvent.click(canvas.getByRole("button", { name: "Fechado" }));
    await userEvent.click(canvas.getByRole("button", { name: "Grade" }));
    await expect(data().getAll("filtros")).toEqual(["aberto", "fechado", "urgente"]);
    await expect(data().get("vista")).toBe("grade");
    await expect(changes).toEqual(["filtros", "vista"]);

    // Soltar tudo: nenhuma entrada, como caixas desmarcadas.
    await userEvent.click(canvas.getByRole("button", { name: "Grade" }));
    await expect(data().has("vista")).toBe(false);

    // reset: volta o value inicial, sem change.
    await userEvent.click(canvas.getByRole("button", { name: "Restaurar" }));
    await waitFor(() => expect(data().getAll("filtros")).toEqual(["aberto", "urgente"]));
    await expect(data().get("vista")).toBe("lista");
    await expect(filtros).toHaveAttribute("value", "aberto,urgente");
    await expect(canvas.getByRole("button", { name: "Fechado" })).toHaveAttribute("aria-pressed", "false");
    await expect(changes).toEqual(["filtros", "vista", "vista"]);

    // Um reset cancelado não mexe no grupo.
    await userEvent.click(canvas.getByRole("button", { name: "Fechado" }));
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await expect(data().getAll("filtros")).toEqual(["aberto", "fechado", "urgente"]);

    // disabled e fieldset disabled não enviam; sem name, sai do formulário.
    vista.setAttribute("disabled", "");
    fieldset.disabled = true;
    await expect(data().has("vista")).toBe(false);
    await expect(data().has("densidade")).toBe(false);
    vista.removeAttribute("disabled");
    fieldset.disabled = false;
    await expect(data().get("vista")).toBe("lista");
    filtros.removeAttribute("name");
    await expect(data().has("filtros")).toBe(false);
    (filtros as HTMLElement & { name: string }).name = "marcadores";
    await expect(data().getAll("marcadores")).toEqual(["aberto", "fechado", "urgente"]);
  }
};
