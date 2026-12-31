import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/ArkCheckbox",
  parameters: {
    docs: {
      description: {
        component:
          'Caixa de seleção desenhada: um `<button role="checkbox">` e um `<input type="checkbox">` oculto que leva `name`/`value` ao formulário (um `<fieldset disabled>` desabilita os dois). `checked`, `indeterminate`, `label` (ou `aria-label`, ou os filhos como rótulo clicável), `helper`, `required`, `error`/`error-message`, `variant="card"`, `size`, `intent`. Emite `change` com `{ checked }`; com `name`, um `reset` do formulário volta ao `checked` do HTML.'
      }
    }
  },
  argTypes: withDocs("ark-checkbox", {
    label: { control: "text" },
    helper: { control: "text" },
    checked: { control: "boolean" },
    indeterminate: { control: "boolean" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    error: { control: "boolean" },
    errorMessage: { control: "text" },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    name: { control: "text" },
    value: { control: "text" },
    testid: { control: "text" }
  }),
  args: {
    label: "Aceito os termos",
    helper: "",
    checked: false,
    indeterminate: false,
    disabled: false,
    required: false,
    error: false,
    errorMessage: "",
    intent: "primary",
    theme: "auto",
    size: "md",
    name: "",
    value: "",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  label: string;
  helper: string;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  required: boolean;
  error: boolean;
  errorMessage: string;
  intent: ArkIntent;
  theme: ArkTheme;
  size: ArkSize;
  name: string;
  value: string;
  testid: string;
};

type CheckboxEl = HTMLElement & { checked: boolean; indeterminate: boolean; toggle: () => void };

function createCheckbox(args: Partial<StoryArgs> & { ariaLabel?: string; html?: string }): CheckboxEl {
  const el = document.createElement("ark-checkbox") as CheckboxEl;
  if (args.label) el.setAttribute("label", args.label);
  if (args.helper) el.setAttribute("helper", args.helper);
  if (args.ariaLabel) el.setAttribute("aria-label", args.ariaLabel);
  if (args.html) el.innerHTML = args.html;
  if (args.intent) el.setAttribute("intent", args.intent);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.size) el.setAttribute("size", args.size);
  if (args.name) el.setAttribute("name", args.name);
  if (args.value) el.setAttribute("value", args.value);
  if (args.testid) el.setAttribute("testid", args.testid);
  if (args.checked) el.setAttribute("checked", "");
  if (args.indeterminate) el.setAttribute("indeterminate", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.required) el.setAttribute("required", "");
  if (args.error) el.setAttribute("error", "");
  if (args.errorMessage) el.setAttribute("error-message", args.errorMessage);
  return el;
}

function column(...items: HTMLElement[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col items-start gap-3";
  for (const item of items) wrap.appendChild(item);
  return wrap;
}

export const Playground = {
  render: (args: StoryArgs) => createCheckbox(args)
};

export const States = {
  render: () =>
    column(
      createCheckbox({ label: "Desmarcado" }),
      createCheckbox({ label: "Marcado", checked: true }),
      createCheckbox({ label: "Indeterminado", indeterminate: true }),
      createCheckbox({ label: "Desabilitado", disabled: true }),
      createCheckbox({ label: "Desabilitado e marcado", disabled: true, checked: true })
    )
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-6";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      wrap.appendChild(createCheckbox({ size, checked: true, label: size }));
    }
    return wrap;
  }
};

export const Intents = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-6";
    for (const intent of ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as ArkIntent[]) {
      wrap.appendChild(createCheckbox({ intent, checked: true, label: intent }));
    }
    return wrap;
  }
};

export const WithoutVisibleLabel = {
  render: () => {
    const row = document.createElement("div");
    row.className = "flex items-center gap-3 text-sm";
    row.appendChild(createCheckbox({ ariaLabel: "Habilitado", checked: true }));
    const text = document.createElement("span");
    text.textContent = "Linha de tabela: a caixa sem rótulo visível leva aria-label no host.";
    text.style.color = "var(--ark-color-fg-muted)";
    row.appendChild(text);
    return row;
  }
};

export const RichLabel = {
  render: () =>
    createCheckbox({
      html: 'Aceito os <a href="#" class="underline" style="color: var(--ark-color-primary)">termos de uso</a> e a política de privacidade'
    })
};

export const InsideDisabledFieldset = {
  render: () => {
    const form = document.createElement("form");
    const fieldset = document.createElement("fieldset");
    fieldset.disabled = true;
    fieldset.className = "flex flex-col gap-3 rounded-lg border border-dashed p-4";
    fieldset.style.borderColor = "var(--ark-color-border)";
    const legend = document.createElement("legend");
    legend.className = "px-1 text-xs";
    legend.style.color = "var(--ark-color-fg-muted)";
    legend.textContent = "<fieldset disabled>";
    fieldset.appendChild(legend);
    fieldset.appendChild(createCheckbox({ label: "Herda o disabled do fieldset", checked: true }));
    fieldset.appendChild(createCheckbox({ label: "Sem atributo disabled próprio" }));
    form.appendChild(fieldset);
    return form;
  }
};

// Clique na caixa, no <label for> e Espaço alternam; Enter não. `change` traz { checked }.
export const TogglesOnClick = {
  render: () => createCheckbox({ label: "Notificações", name: "notify" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const host = canvasElement.querySelector("ark-checkbox") as CheckboxEl;
    const box = canvas.getByRole("checkbox", { name: "Notificações" });
    const changes: boolean[] = [];
    host.addEventListener("change", (event) =>
      changes.push((event as CustomEvent<{ checked: boolean }>).detail.checked)
    );

    await expect(box).toHaveAttribute("aria-checked", "false");
    await userEvent.click(box);
    await expect(box).toHaveAttribute("aria-checked", "true");
    await expect(host).toHaveAttribute("checked");
    await expect(host.checked).toBe(true);

    await userEvent.click(canvas.getByText("Notificações"));
    await expect(box).toHaveAttribute("aria-checked", "false");

    box.focus();
    await userEvent.keyboard(" ");
    await expect(box).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Enter}");
    await expect(box).toHaveAttribute("aria-checked", "true");

    await expect(changes).toEqual([true, false, true]);
  }
};

// O rótulo livre (filhos) nomeia a caixa por aria-labelledby e a alterna ao clique; o link dentro dele não.
export const ChildrenAsLabel = {
  render: () => createCheckbox({ html: 'Aceito os <a href="#" data-link>termos</a>' }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const host = canvasElement.querySelector("ark-checkbox") as CheckboxEl;
    const box = canvas.getByRole("checkbox", { name: "Aceito os termos" });

    await expect(box).toHaveAttribute("aria-labelledby", host.id);
    await userEvent.click(canvas.getByText("Aceito os", { exact: false }));
    await expect(box).toHaveAttribute("aria-checked", "true");
    await expect(box).toHaveFocus();

    const link = canvasElement.querySelector("[data-link]") as HTMLAnchorElement;
    link.addEventListener("click", (event) => event.preventDefault());
    await userEvent.click(link);
    await expect(box).toHaveAttribute("aria-checked", "true");

    // Rótulo que chega depois (frameworks) também nomeia.
    const late = createCheckbox({});
    canvasElement.appendChild(late);
    const lateBox = late.querySelector('[data-ark="checkbox"]') as HTMLElement;
    await expect(lateBox).not.toHaveAttribute("aria-labelledby");
    late.append("Tardio");
    await waitFor(() => expect(lateBox).toHaveAttribute("aria-labelledby", late.id));
  }
};

// Dentro de um <label> do app (a migração de um <input type="checkbox"> cru): o rótulo externo aponta para a caixa,
// o primeiro controle rotulável do host, e não para o input oculto; dá o nome e alterna uma vez só por clique.
export const InsideOuterLabel = {
  render: () => {
    const label = document.createElement("label");
    label.className = "flex cursor-pointer items-center gap-2 text-sm";
    label.appendChild(createCheckbox({}));
    label.append("Manter conectado");
    return label;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const label = canvasElement.querySelector("label:not([data-ark-chrome])") as HTMLLabelElement;
    const host = canvasElement.querySelector("ark-checkbox") as CheckboxEl;
    const box = canvas.getByRole("checkbox", { name: "Manter conectado" });
    const changes: boolean[] = [];
    host.addEventListener("change", (event) =>
      changes.push((event as CustomEvent<{ checked: boolean }>).detail.checked)
    );

    await expect(label.control === box).toBe(true);
    await expect(box).not.toHaveAttribute("aria-label");
    await expect(box).not.toHaveAttribute("aria-labelledby");

    await userEvent.click(canvas.getByText("Manter conectado"));
    await expect(changes).toEqual([true]);
    await userEvent.click(box);
    await expect(changes).toEqual([true, false]);
    // O respiro do host, fora da caixa: o clique fica com o <label> externo, sem alternar duas vezes.
    host.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(changes).toEqual([true, false, true]);
    await expect(box).toHaveAttribute("aria-checked", "true");
  }
};

// `helper` põe a dica abaixo do rótulo (host em grid) e descreve a caixa; com o rótulo nos filhos a dica sai do
// nome (aria-hidden) e segue como descrição. Sem helper o host fica em flex, como antes; o atributo liga e desliga.
export const WithHelper = {
  render: () =>
    column(
      createCheckbox({
        label: "Lembrar de mim",
        helper: "Mantém a sessão por 30 dias neste navegador.",
        testid: "lembrar"
      }),
      createCheckbox({
        html: "<span>Desvincular o SSO</span>",
        helper: "A conta volta a entrar só com senha.",
        testid: "sso"
      }),
      createCheckbox({ label: "Sem dica", size: "sm", testid: "sem-dica" })
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const part = (testid: string) => canvasElement.querySelector(`[data-testid="${testid}"]`) as HTMLElement;
    const host = (testid: string) => part(testid).closest("ark-checkbox") as CheckboxEl;

    const remember = canvas.getByRole("checkbox", { name: "Lembrar de mim" });
    const rememberHelper = part("lembrar-helper");
    await expect(rememberHelper).toHaveAttribute("data-ark", "checkbox-helper");
    await expect(remember).toHaveAttribute("aria-describedby", rememberHelper.id);
    await expect(remember).toHaveAccessibleDescription("Mantém a sessão por 30 dias neste navegador.");
    await expect(rememberHelper).not.toHaveAttribute("aria-hidden");
    // Dentro da coluna flex o host é blockificado: grid/flex em vez de inline-grid/inline-flex.
    await expect(getComputedStyle(host("lembrar")).display).toMatch(/grid$/);

    // Caixa na primeira coluna; rótulo e dica empilhados na segunda, alinhados à esquerda.
    const box = remember.getBoundingClientRect();
    const label = part("lembrar-label").getBoundingClientRect();
    const helper = rememberHelper.getBoundingClientRect();
    await expect(box.right).toBeLessThan(label.left);
    await expect(helper.top).toBeGreaterThanOrEqual(label.bottom - 1);
    await expect(Math.abs(helper.left - label.left)).toBeLessThanOrEqual(1);

    // A dica alterna como o resto do host.
    await userEvent.click(rememberHelper);
    await expect(remember).toHaveAttribute("aria-checked", "true");

    // Rótulo nos filhos: o nome não leva a dica, que continua como descrição.
    const sso = canvas.getByRole("checkbox", { name: "Desvincular o SSO" });
    await expect(sso).toHaveAccessibleDescription("A conta volta a entrar só com senha.");
    await expect(part("sso-helper")).toHaveAttribute("aria-hidden", "true");
    const ssoText = (
      canvasElement.querySelector("ark-checkbox span:not([data-ark-chrome])") as HTMLElement
    ).getBoundingClientRect();
    await expect(part("sso-helper").getBoundingClientRect().top).toBeGreaterThanOrEqual(ssoText.bottom - 1);

    // Sem helper nada muda; o atributo liga e desliga a dica em tempo de execução.
    const plain = host("sem-dica");
    const plainBox = canvas.getByRole("checkbox", { name: "Sem dica" });
    await expect(getComputedStyle(plain).display).toMatch(/flex$/);
    await expect(plainBox).not.toHaveAttribute("aria-describedby");
    await expect(plain.querySelector('[data-ark="checkbox-helper"]')).toBeNull();
    plain.setAttribute("helper", "Dica tardia");
    await expect(plainBox).toHaveAccessibleDescription("Dica tardia");
    await expect(getComputedStyle(plain).display).toMatch(/grid$/);
    plain.removeAttribute("helper");
    await expect(plain.querySelector('[data-ark="checkbox-helper"]')).toBeNull();
    await expect(plainBox).not.toHaveAttribute("aria-describedby");
    await expect(getComputedStyle(plain).display).toMatch(/flex$/);
  }
};

// `required` para o envio na caixa desmarcada, com a mensagem do navegador embaixo dela (as duas escolhas, a volta e o
// `reset` estão em field-state.stories.ts); `error-message` é a do app, no lugar da dica, também no cartão.
export const RequiredAndError = {
  parameters: {
    docs: {
      description: {
        story:
          "Com `required`, um envio com a caixa desmarcada para nela: ela recebe o foco e a mensagem do navegador aparece embaixo, até ser marcada. `error-message` é a mensagem do app, no lugar do `helper`; `error` sozinho marca o estado sem mensagem."
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "flex flex-col items-start gap-4";
    form.addEventListener("submit", (event) => event.preventDefault());
    const terms = createCheckbox({
      label: "Aceito os termos de uso",
      helper: "Valem para toda a equipe.",
      name: "termos",
      required: true
    });
    terms.setAttribute("required-mark", "");
    const send = document.createElement("ark-button");
    send.setAttribute("type", "submit");
    send.textContent = "Criar conta";
    const card = createCheckbox({ html: "Seguro da entrega", helper: "R$ 4,90", errorMessage: "Fora da sua região." });
    card.setAttribute("variant", "card");
    form.append(
      terms,
      send,
      createCheckbox({ label: "Li o aviso", helper: "Leva um minuto.", errorMessage: "Leia o aviso antes." }),
      card,
      createCheckbox({ label: "Em erro, sem mensagem", error: true })
    );
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const terms = canvas.getByRole("checkbox", { name: "Aceito os termos de uso" });
    await userEvent.click(canvas.getByRole("button", { name: "Criar conta" }));
    await waitFor(() => expect(terms).toHaveFocus());
    await expect(terms).toHaveAttribute("aria-invalid", "true");
    const message = canvasElement.querySelector('[data-ark="checkbox-error"]') as HTMLElement;
    await expect(message).toBeVisible();
    await expect(terms).toHaveAccessibleDescription(message.textContent as string);

    // A mensagem fica no lugar da dica, embaixo do rótulo; com o rótulo nos filhos, fora do nome.
    const read = canvas.getByRole("checkbox", { name: "Li o aviso" });
    await expect(read).toHaveAccessibleDescription("Leia o aviso antes.");
    const readHost = read.closest("ark-checkbox") as CheckboxEl;
    await expect(readHost.querySelector('[data-ark="checkbox-helper"]')).toBeNull();
    const card = canvas.getByRole("checkbox", { name: "Seguro da entrega" });
    await expect(card).toHaveAccessibleDescription("Fora da sua região.");

    // A caixa e o cartão têm a borda de erro; sem o erro voltam a dica, a cor e nenhum aria-invalid.
    const cardHost = card.closest("ark-checkbox") as CheckboxEl;
    const alone = canvas.getByRole("checkbox", { name: "Em erro, sem mensagem" });
    const danger = getComputedStyle(alone).borderTopColor;
    await expect(getComputedStyle(read).borderTopColor).toBe(danger);
    await expect(getComputedStyle(cardHost).borderTopColor).toBe(danger);
    for (const host of [readHost, cardHost]) host.removeAttribute("error-message");
    await expect(read).toHaveAccessibleDescription("Leva um minuto.");
    await expect(read).not.toHaveAttribute("aria-invalid");
    await waitFor(() => expect(getComputedStyle(read).borderTopColor).not.toBe(danger));
    await waitFor(() => expect(getComputedStyle(cardHost).borderTopColor).not.toBe(danger));
    readHost.setAttribute("error-message", "Leia o aviso antes.");
    cardHost.setAttribute("error-message", "Fora da sua região.");
  }
};

// Indeterminado: aria-checked="mixed" e o traço; o clique limpa e marca. Pelo JS, a propriedade espelha.
export const Indeterminate = {
  render: () => createCheckbox({ label: "Selecionar tudo", indeterminate: true }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const host = canvasElement.querySelector("ark-checkbox") as CheckboxEl;
    const box = canvas.getByRole("checkbox", { name: "Selecionar tudo" });
    const input = host.querySelector("input") as HTMLInputElement;

    await expect(box).toHaveAttribute("aria-checked", "mixed");
    await expect(input.indeterminate).toBe(true);
    await userEvent.click(box);
    await expect(box).toHaveAttribute("aria-checked", "true");
    await expect(host.indeterminate).toBe(false);
    await expect(input.indeterminate).toBe(false);

    host.indeterminate = true;
    await expect(box).toHaveAttribute("aria-checked", "mixed");
    // Frameworks passam "" como propriedade: continua presente; "false" desliga.
    host.indeterminate = "false" as unknown as boolean;
    await expect(box).toHaveAttribute("aria-checked", "true");
    host.checked = "" as unknown as boolean;
    await expect(host.checked).toBe(true);
  }
};

// O input oculto leva name/value ao formulário só quando marcado; <fieldset disabled> tira os dois do envio
// e bloqueia o clique sem atributo disabled no host.
export const FormParticipation = {
  render: () => {
    const form = document.createElement("form");
    form.className = "flex flex-col items-start gap-3";
    form.appendChild(createCheckbox({ label: "Newsletter", name: "newsletter", value: "yes" }));
    form.appendChild(createCheckbox({ label: "Termos", name: "terms", checked: true }));
    const fieldset = document.createElement("fieldset");
    fieldset.disabled = true;
    fieldset.appendChild(createCheckbox({ label: "Bloqueado", name: "locked", checked: true }));
    form.appendChild(fieldset);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const form = canvasElement.querySelector("form") as HTMLFormElement;

    let data = new FormData(form);
    await expect(data.get("newsletter")).toBeNull();
    await expect(data.get("terms")).toBe("on");
    await expect(data.get("locked")).toBeNull();

    await userEvent.click(canvas.getByRole("checkbox", { name: "Newsletter" }));
    data = new FormData(form);
    await expect(data.get("newsletter")).toBe("yes");

    const locked = canvas.getByRole("checkbox", { name: "Bloqueado" });
    const lockedHost = locked.closest("ark-checkbox") as CheckboxEl;
    await expect(locked).toBeDisabled();
    await expect(lockedHost).not.toHaveAttribute("disabled");
    await expect(getComputedStyle(lockedHost).opacity).toBe("0.5");
    lockedHost.toggle();
    await expect(locked).toHaveAttribute("aria-checked", "true");
  }
};

// O clique do mouse no meio da caixa cai no glifo (o svg dentro do botão), que o redesenho tira do DOM: a caixa
// alternava duas vezes e continuava marcada. `userEvent.click(botão)` nunca mira o glifo, por isso o alvo é o svg.
export const GlyphClickTogglesOnce = {
  render: () => createCheckbox({ label: "Aceito os termos", checked: true }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-checkbox") as CheckboxEl;
    const glyph = (): SVGElement => host.querySelector('[data-ark="checkbox"] svg') as SVGElement;
    const changes: boolean[] = [];
    host.addEventListener("change", (event) =>
      changes.push((event as CustomEvent<{ checked: boolean }>).detail.checked)
    );

    await userEvent.click(glyph());
    await expect(changes).toEqual([false]);
    await expect(host.checked).toBe(false);

    // Do estado misto, o clique no traço marca a caixa.
    host.indeterminate = true;
    changes.length = 0;
    await userEvent.click(glyph());
    await expect(changes).toEqual([true]);
    await expect(host.checked).toBe(true);
    await expect(host.indeterminate).toBe(false);
  }
};

export const TestHooks = {
  render: () => createCheckbox({ label: "Hooks", testid: "meu-checkbox" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = canvasElement.querySelector('[data-ark="checkbox"]');
    const label = canvasElement.querySelector('[data-ark="checkbox-label"]');
    const input = canvasElement.querySelector('[data-ark="checkbox-input"]');

    await expect(box).not.toBeNull();
    await expect(box).toHaveAttribute("data-testid", "meu-checkbox");
    await expect(label).toHaveAttribute("data-testid", "meu-checkbox-label");
    await expect(input).toHaveAttribute("data-testid", "meu-checkbox-input");
  }
};

// variant="card", opt-in: o checkbox vira um cartão com borda, o helper é a descrição e a área inteira marca.
export const Card = {
  render: () => {
    const box = document.createElement("ark-checkbox");
    box.setAttribute("variant", "card");
    box.setAttribute("helper", "Um resumo por e-mail toda segunda-feira.");
    box.textContent = "Resumo semanal";
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = canvasElement.querySelector<HTMLElement & { checked: boolean; variant: string }>("ark-checkbox")!;
    await waitFor(() => expect(getComputedStyle(box).borderTopWidth).toBe("1px"));
    await expect(box.variant).toBe("card");
    await expect(getComputedStyle(box).display).toBe("grid");
    const rect = box.getBoundingClientRect();
    box.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: rect.right - 4, clientY: rect.bottom - 4 }));
    await waitFor(() => expect(box.checked).toBe(true));
    await expect(within(box).getByRole("checkbox")).toHaveAccessibleName("Resumo semanal");
    await expect(within(box).getByRole("checkbox")).toHaveAccessibleDescription(
      "Um resumo por e-mail toda segunda-feira."
    );
  }
};

// No cartão marcado o fundo é o tom suave do intent, e a dica (o `helper`) é a descrição da opção escolhida: ela troca
// para uma cor de texto que se lê nos sete tons, aqui e no ark-radio. A mensagem de erro também se lê.
export const CardHelperContrast = {
  render: () => {
    const wrap = document.createElement("div");
    for (const theme of ["light", "dark"] as ArkTheme[]) {
      const box = document.createElement("div");
      box.className = "grid grid-cols-3 gap-2 p-2";
      box.style.colorScheme = theme;
      box.style.background = "var(--ark-color-surface)";
      box.style.color = "var(--ark-color-fg)";
      for (const intent of ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as ArkIntent[]) {
        for (const [tag, state] of [
          ["ark-checkbox", "checked"],
          ["ark-checkbox", "indeterminate"],
          ["ark-radio", "checked"]
        ]) {
          const card = document.createElement(tag);
          for (const [name, value] of Object.entries({
            variant: "card",
            helper: "Chega em dois dias úteis.",
            theme,
            intent
          }))
            card.setAttribute(name, value);
          card.setAttribute(state, "");
          // Cada rádio no próprio grupo, para todos ficarem marcados.
          card.setAttribute("name", `${tag}-${theme}-${intent}-${state}`);
          card.textContent = `${intent} ${state}`;
          box.append(card);
        }
      }
      // A mensagem de erro, no cartão marcado e no desmarcado.
      for (const checked of [true, false]) {
        const card = createCheckbox({ html: "em erro", errorMessage: "Chega depois da data.", checked, theme });
        card.setAttribute("variant", "card");
        box.append(card);
      }
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const helpers = Array.from(canvasElement.querySelectorAll('[data-ark-chrome="helper"]'));
    await expect(helpers.length).toBe(46);
    const low = helpers
      .map((helper) => [helper.parentElement!, textContrast(helper)] as const)
      .filter(([, ratio]) => ratio < 4.5)
      .map(
        ([card, ratio]) => `${card.localName} ${card.getAttribute("theme")} ${card.textContent}: ${ratio.toFixed(2)}`
      );
    await expect(low).toEqual([]);
  }
};

// Um reset do formulário devolve o `checked` do HTML, na caixa e no input oculto, sem `change` (antes a caixa ficava
// desenhada marcada enquanto o formulário não enviava nada). Só com `name`: sem ele a caixa não é do formulário.
// `defaultChecked`: o estado que o `reset` devolve, dado pelo app (um framework que grava `checked` depois de conectar
// não muda mais o padrão por acidente); `null` volta ao `checked` do primeiro connect.
export const DefaultChecked = {
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    const el = createCheckbox({ label: "Receber novidades" });
    el.setAttribute("name", "novidades");
    form.append(el);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const el = canvasElement.querySelector("ark-checkbox") as CheckboxEl & { defaultChecked: boolean | null };
    await expect(el.defaultChecked).toBe(false);
    el.defaultChecked = true;
    await expect(el.defaultChecked).toBe(true);
    await expect(el.checked).toBe(false);
    form.reset();
    await waitFor(() => expect(el.checked).toBe(true));
    // Sem o padrão do app, volta ao do primeiro connect.
    el.defaultChecked = null;
    await expect(el.defaultChecked).toBe(false);
    form.reset();
    await waitFor(() => expect(el.checked).toBe(false));
  }
};

export const FormReset = {
  render: () => {
    const form = document.createElement("form");
    const off = createCheckbox({ label: "Avisos por e-mail" });
    off.setAttribute("name", "avisos");
    const on = createCheckbox({ label: "Manter conectado", checked: true });
    on.setAttribute("name", "manter");
    const unnamed = createCheckbox({ label: "Sem name" });
    form.className = "grid gap-2";
    form.append(off, on, unnamed);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const [off, on, unnamed] = Array.from(canvasElement.querySelectorAll("ark-checkbox")) as CheckboxEl[];
    const box = (host: HTMLElement) => host.querySelector('[role="checkbox"]') as HTMLButtonElement;
    const changes: string[] = [];
    form.addEventListener("change", (event) => changes.push((event.target as HTMLElement).getAttribute("label") || ""));

    await userEvent.click(box(off));
    await userEvent.click(box(on));
    await userEvent.click(box(unnamed));
    await expect(new FormData(form).get("avisos")).toBe("on");
    await expect(new FormData(form).get("manter")).toBeNull();
    await expect(changes).toHaveLength(3);

    form.reset();
    // Cada caixa volta no seu próprio timeout: espera as duas, não só a primeira.
    await waitFor(() => {
      expect(off.checked).toBe(false);
      expect(on.checked).toBe(true);
    });
    await expect(box(off)).toHaveAttribute("aria-checked", "false");
    await expect(box(on)).toHaveAttribute("aria-checked", "true");
    await expect(new FormData(form).get("avisos")).toBeNull();
    await expect(new FormData(form).get("manter")).toBe("on");
    await expect(unnamed.checked).toBe(true);
    // A caixa sem name (como as de um componente composto) fica com o estado dela, e o input oculto, que o navegador
    // devolveu ao padrão, volta a acompanhá-la.
    await waitFor(() => expect((unnamed.querySelector("input") as HTMLInputElement).checked).toBe(true));
    await expect(changes).toHaveLength(3);

    await userEvent.click(box(off));
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 30));
    await expect(off.checked).toBe(true);
  }
};
