import { expect, userEvent, waitFor, within } from "storybook/test";
import { hearAnnouncements } from "./announcements";

// O que todo campo de formulário tem em comum: o nome e a descrição que o app aponta no host, a marca de obrigatório, o
// erro anunciado e o envio que para no controle desenhado. As stories percorrem todos os campos com os mesmos
// atributos.
const meta = {
  title: "Integration/Field State",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

type Field = {
  tag: string;
  /** Quem o leitor de tela lê; sem ele, o próprio host. */
  control?: string;
  /** O que o campo precisa além dos atributos da story. */
  attrs?: Record<string, string>;
  /** O que o controle soma ao nome: o texto do botão do campo de arquivo. */
  suffix?: string;
};

const OPTIONS = JSON.stringify([
  { value: "a", label: "Alfa" },
  { value: "b", label: "Beta" }
]);

const FIELDS: Field[] = [
  { tag: "ark-input", control: "input" },
  { tag: "ark-textarea", control: "textarea" },
  { tag: "ark-select", control: "select", attrs: { options: OPTIONS } },
  { tag: "ark-combobox", control: '[role="combobox"]', attrs: { options: OPTIONS } },
  { tag: "ark-datepicker", control: "ark-input input", attrs: { input: "", mode: "date", lang: "pt" } },
  { tag: "ark-file-input", control: "button", attrs: { lang: "pt" }, suffix: " Escolher arquivo" },
  { tag: "ark-otp-input", control: "input" },
  { tag: "ark-checkbox", control: '[role="checkbox"]' },
  { tag: "ark-switch", control: '[role="switch"]' },
  { tag: "ark-radio", control: '[role="radio"]' },
  { tag: "ark-radio-group" }
];

/** Os campos que mostram um erro: todos, menos o rádio, cujo erro é o do grupo. */
const WITH_ERROR = FIELDS.filter(({ tag }) => tag !== "ark-radio");

function el(tag: string, attrs: Record<string, string> = {}, ...children: Array<Node | string>): HTMLElement {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

function create({ tag, attrs }: Field, extra: Record<string, string>): HTMLElement {
  const radios = tag === "ark-radio-group" ? ["Alfa", "Beta"].map((label) => el("ark-radio", { label })) : [];
  return el(tag, { ...attrs, ...extra }, ...radios);
}

function grid(...children: HTMLElement[]): HTMLElement {
  return el("div", { class: "grid justify-items-start gap-4" }, ...children);
}

const controlOf = (host: HTMLElement, { control }: Field): HTMLElement =>
  control ? (host.querySelector(control) as HTMLElement) : host;

/** Roda a conferência em cada campo da página; a falha diz em qual. */
async function each(
  canvasElement: HTMLElement,
  fields: Field[],
  check: (host: HTMLElement, control: HTMLElement, field: Field) => Promise<void>
): Promise<void> {
  for (const field of fields) {
    const host = canvasElement.querySelector(field.tag) as HTMLElement;
    try {
      await check(host, controlOf(host, field), field);
    } catch (cause) {
      throw new Error(`${field.tag}: ${(cause as Error).message}`, { cause });
    }
  }
}

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

// --- Nome e descrição ---

// O `aria-labelledby` do host vale no lugar do `label`, e o `aria-describedby` se soma à dica: antes os dois ficavam no
// host, que o leitor de tela não lê. Quando saem, volta o do componente.
export const NameAndDescriptionFromTheHost = {
  render: () =>
    grid(
      el("h2", { id: "campo-titulo" }, "Título da página"),
      el("p", { id: "campo-nota" }, "Nota da página."),
      el("p", { id: "campo-balao" }, "Balão."),
      ...FIELDS.map((field) => create(field, { label: "Rótulo", helper: "Dica." }))
    ),
  play: async ({ canvasElement }: Ctx) => {
    await each(canvasElement, FIELDS, async (host, control, { suffix = "" }) => {
      await expect(control).toHaveAccessibleName(`Rótulo${suffix}`);
      await expect(control).toHaveAccessibleDescription("Dica.");

      host.setAttribute("aria-labelledby", "campo-titulo");
      host.setAttribute("aria-describedby", "campo-nota");
      await expect(control).toHaveAccessibleName(`Título da página${suffix}`);
      await expect(control).toHaveAccessibleDescription("Dica. Nota da página.");

      // Um id gravado direto no controle (o balão de uma dica em volta) fica depois de um redesenho.
      control.setAttribute("aria-describedby", `${control.getAttribute("aria-describedby")} campo-balao`);
      host.setAttribute("helper", "Outra dica.");
      await expect(control).toHaveAccessibleDescription("Outra dica. Nota da página. Balão.");

      host.removeAttribute("aria-labelledby");
      host.removeAttribute("aria-describedby");
      await expect(control).toHaveAccessibleName(`Rótulo${suffix}`);
      // No grupo de rádios o controle é o host: o balão era do app, e saiu com o atributo.
      await expect(control).toHaveAccessibleDescription(control === host ? "Outra dica." : "Outra dica. Balão.");
      host.removeAttribute("helper");
      await expect(control).toHaveAccessibleDescription(control === host ? "" : "Balão.");
    });
  }
};

// Uma dica em volta de um campo descreve o host, e daí chega ao controle: uma vez só, com ou sem o foco, e depois de um
// redesenho. Antes só o foco levava o id do balão ao controle, e uma mensagem que mudasse nessa hora o apagava.
export const TooltipAroundAField = {
  render: () =>
    grid(
      ...WITH_ERROR.filter(({ control }) => control).map((field) =>
        el("ark-tooltip", { content: "Texto do balão." }, create(field, { label: "Rótulo", helper: "Dica." }))
      )
    ),
  play: async ({ canvasElement }: Ctx) => {
    const fields = WITH_ERROR.filter(({ control }) => control);
    await each(canvasElement, fields, async (host, control) => {
      const tip = host.parentElement?.querySelector('[role="tooltip"]') as HTMLElement;
      await expect(control).toHaveAccessibleDescription("Dica. Texto do balão.");
      for (const size of ["lg", "sm"]) {
        control.focus();
        await waitFor(() => expect(tip.matches(":popover-open")).toBe(true));
        await expect(control).toHaveAccessibleDescription("Dica. Texto do balão.");
        host.setAttribute("size", size);
        host.setAttribute("error-message", "Veja o campo.");
        await expect(control).toHaveAccessibleDescription("Veja o campo. Texto do balão.");
        host.removeAttribute("error-message");
        control.blur();
        await waitFor(() => expect(tip.matches(":popover-open")).toBe(false));
        await expect(control).toHaveAccessibleDescription("Dica. Texto do balão.");
      }
    });
  }
};

// --- Marca de obrigatório ---

// O asterisco só existe com `required` e `required-mark`, e só para quem vê: não entra no nome do campo, que já é lido
// como obrigatório, nem no texto do rótulo, por onde um teste acha o campo.
export const RequiredMark = {
  render: () => {
    const marked = WITH_ERROR.filter(({ tag }) => tag !== "ark-switch");
    return grid(
      el("p", {}, "* Campo obrigatório"),
      ...marked.map((field) => create(field, { label: "Rótulo", required: "", testid: field.tag }))
    );
  },
  play: async ({ canvasElement }: Ctx) => {
    const marked = WITH_ERROR.filter(({ tag }) => tag !== "ark-switch");
    await each(canvasElement, marked, async (host, control, { tag, suffix = "" }) => {
      const mark = (): HTMLElement | null => host.querySelector('[data-ark$="-required-mark"]');
      await expect(mark()).toBeNull();

      host.setAttribute("required-mark", "");
      const label = mark()?.parentElement as HTMLElement;
      const part = tag === "ark-datepicker" ? "input" : tag.replace("ark-", "");
      await expect(mark()).toHaveAttribute("data-ark", `${part}-required-mark`);
      await expect(mark()?.dataset.testid).toBe(`${tag}-required-mark`);
      await expect(getComputedStyle(mark() as HTMLElement, "::after").content).toBe('"*"');
      await expect(label.textContent).toBe("Rótulo");
      await expect(control).toHaveAccessibleName(`Rótulo${suffix}`);

      // O texto do rótulo muda e a marca fica; sem `required` ela sai, e volta com ele.
      host.setAttribute("label", "Outro");
      await expect(label.textContent).toBe("Outro");
      await expect(mark()?.parentElement).toBe(label);
      host.removeAttribute("required");
      await expect(mark()).toBeNull();
      host.setAttribute("required", "");
      await expect(host.querySelectorAll('[data-ark$="-required-mark"]')).toHaveLength(1);

      // Sem rótulo não há onde pôr a marca.
      host.removeAttribute("label");
      await expect(mark()).toBeNull();
      host.setAttribute("label", "Rótulo");
      await expect(mark()).not.toBeNull();
    });
  }
};

// --- Erro anunciado ---

// Uma validação que falha em vários campos vira um texto só, na ordem da página, com o nome de cada campo: a região
// viva fica com a última mensagem, e os outros erros se perderiam.
export const ErrorsAreSaidTogether = {
  render: () => {
    const form = grid(
      ...WITH_ERROR.map((field) => create(field, { label: `Rótulo de ${field.tag}`, "announce-error": "" }))
    );
    const terms = el("ark-checkbox", { "announce-error": "", helper: "Leia antes." });
    terms.append("Aceito os ", el("a", { href: "#termos" }, "termos"));
    const pointed = el("ark-input", { "aria-labelledby": "falado-titulo", "announce-error": "" });
    const quiet = el("ark-input", { label: "Sem anúncio" });
    form.append(terms, el("p", { id: "falado-titulo" }, "Título da página"), pointed, quiet);
    return form;
  },
  play: async ({ canvasElement }: Ctx) => {
    const { said, stop } = hearAnnouncements();
    await pause(0);
    const form = canvasElement.firstElementChild as HTMLElement;
    const hosts = Array.from(form.children).filter((child) => child.localName !== "p") as HTMLElement[];
    for (const host of [...hosts].reverse()) host.setAttribute("error-message", `Veja o ${host.localName}`);
    const expected = [
      ...WITH_ERROR.map(({ tag }) => `Rótulo de ${tag}: Veja o ${tag}.`),
      "Aceito os termos: Veja o ark-checkbox.",
      "Título da página: Veja o ark-input."
    ];
    await waitFor(() => expect(said).toEqual([expected.join(" ")]));

    // Só o que mudou é dito de novo. Um redesenho com a mesma mensagem, e a mensagem que sai antes da pausa, não.
    const [input, textarea, select] = hosts;
    input.setAttribute("size", "lg");
    textarea.setAttribute("error-message", "Escreva mais!");
    select.setAttribute("error-message", "Escolha um.");
    select.removeAttribute("error-message");
    await waitFor(() => expect(said.slice(1)).toEqual(["Rótulo de ark-textarea: Escreva mais!"]));
    stop();
  }
};

// Quem leva o foco ao primeiro campo errado já tem o erro lido com ele: o anúncio por cima cortaria essa leitura. O
// erro que muda com a pessoa no campo é dito.
export const FocusOnTheFieldSpeaksForIt = {
  render: () =>
    grid(
      el("ark-input", { label: "Nome", "announce-error": "" }),
      el("ark-input", { label: "E-mail", "announce-error": "" })
    ),
  play: async ({ canvasElement }: Ctx) => {
    const { said, stop } = hearAnnouncements();
    await pause(0);
    const [name, email] = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-input"));
    name.setAttribute("error-message", "Informe o nome.");
    email.setAttribute("error-message", "Informe o e-mail.");
    name.focus();
    await expect(within(canvasElement).getByLabelText("Nome")).toHaveFocus();
    await pause(700);
    name.setAttribute("error-message", "Use duas letras ou mais.");
    await waitFor(() => expect(said).toEqual(["Nome: Use duas letras ou mais."]));

    // Sem o foco num dos campos, como no envio que falha sem mover nada, o erro é dito.
    (document.activeElement as HTMLElement).blur();
    email.setAttribute("error-message", "Falta o @.");
    await waitFor(() => expect(said.slice(1)).toEqual(["E-mail: Falta o @."]));
    stop();
  }
};

// O erro que já veio com o campo é da página, e não uma novidade; o que chega depois, sim.
export const ErrorBornWithTheField = {
  render: () => grid(),
  play: async ({ canvasElement }: Ctx) => {
    const { said, stop } = hearAnnouncements();
    const form = canvasElement.firstElementChild as HTMLElement;
    const born = el("ark-input", { label: "Nome", "announce-error": "", "error-message": "Informe o nome." });
    form.append(born);
    // Um framework que insere o elemento vazio e grava os atributos depois, na mesma tarefa.
    const late = el("ark-input");
    form.append(late);
    late.setAttribute("label", "E-mail");
    late.setAttribute("announce-error", "");
    late.setAttribute("error-message", "Informe o e-mail.");
    await pause(700);
    born.setAttribute("error-message", "Use duas letras ou mais.");
    // Um campo que sai da página antes da pausa não fala mais.
    late.setAttribute("error-message", "Falta o @.");
    late.remove();
    await waitFor(() => expect(said).toEqual(["Nome: Use duas letras ou mais."]));
    stop();
  }
};

// O campo de data já avisava do texto que não virou data. Com `announce-error` e `keep-invalid` a mesma mensagem também
// aparece no campo: sai uma vez só, e com o nome dele.
export const RefusedDateIsSaidOnce = {
  render: () => {
    const field = { input: "", mode: "date", lang: "pt" };
    return grid(
      el("ark-datepicker", { ...field, label: "Entrega", "keep-invalid": "", "announce-error": "" }),
      el("ark-datepicker", { ...field, label: "Retirada", "announce-error": "" }),
      el("ark-datepicker", { ...field, label: "Aviso" })
    );
  },
  play: async ({ canvasElement }: Ctx) => {
    const { said, stop } = hearAnnouncements();
    await pause(0);
    const canvas = within(canvasElement);
    const refusal = "Data inválida. Use dd/mm/yyyy";
    const heard: string[] = [];
    for (const [label, text] of [
      ["Entrega", `Entrega: ${refusal}.`],
      ["Retirada", `Retirada: ${refusal}.`],
      ["Aviso", refusal]
    ]) {
      await userEvent.type(canvas.getByLabelText(label), "31/02/2026{Enter}");
      heard.push(text);
      await waitFor(() => expect(said).toEqual(heard));
    }
    stop();
  }
};

// --- Envio que para no controle desenhado ---

// `required` na caixa e no interruptor: quem barra o envio é o input nativo, que ninguém vê. O foco vai ao controle
// desenhado e a mensagem do navegador fica na página, até o motivo passar.
export const RequiredChoicesStopTheSubmit = {
  render: () =>
    grid(
      ...[
        el("ark-checkbox", { label: "Aceito os termos", helper: "Leia antes.", name: "termos", required: "" }),
        el("ark-switch", { name: "aviso", required: "" }, "Receber o aviso")
      ].map((choice) =>
        el(
          "form",
          { class: "grid justify-items-start gap-4" },
          el("ark-input", { label: "Nome" }),
          choice,
          el("ark-button", { type: "submit" }, "Enviar")
        )
      )
    ),
  play: async ({ canvasElement }: Ctx) => {
    const choices = [
      { role: "checkbox", label: "Aceito os termos", helper: "Leia antes." },
      { role: "switch", label: "Receber o aviso", helper: "" }
    ];
    for (const [index, form] of Array.from(canvasElement.querySelectorAll("form")).entries()) {
      const { role, label, helper } = choices[index];
      const scope = within(form);
      const name = scope.getByLabelText("Nome");
      const send = scope.getByRole("button", { name: "Enviar" });
      const control = scope.getByRole(role, { name: label });
      const host = control.parentElement as HTMLElement & { checked: boolean };
      const input = host.querySelector('input[type="checkbox"]') as HTMLInputElement;
      const error = (): string | null | undefined => host.querySelector('[data-ark$="-error"]')?.textContent;
      let sent = 0;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        sent += 1;
      });
      await expect(control).toHaveAttribute("aria-required", "true");
      await expect(control).not.toHaveAttribute("aria-invalid");

      // O `checkValidity()`, que um app chama a cada tecla para ligar o botão de enviar, não mostra nada nem tira o
      // foco.
      name.focus();
      await expect(form.checkValidity()).toBe(false);
      await pause(20);
      await expect(name).toHaveFocus();
      await expect(error()).toBeUndefined();

      // O envio para no controle, também na segunda vez.
      for (let attempt = 0; attempt < 2; attempt++) {
        name.focus();
        await userEvent.click(send);
        await waitFor(() => expect(control).toHaveFocus());
        await expect(input.validationMessage).not.toBe("");
        await expect(error()).toBe(input.validationMessage);
        await expect(control).toHaveAttribute("aria-invalid", "true");
        await expect(control).toHaveAccessibleDescription(input.validationMessage);
        await expect(control).toHaveAccessibleName(label);
      }

      // Um `reset` tira a mensagem; o envio seguinte a traz de volta, e a do app vence a do navegador.
      form.reset();
      await waitFor(() => expect(error()).toBeUndefined());
      await expect(control).toHaveAccessibleDescription(helper);
      form.requestSubmit();
      await waitFor(() => expect(error()).toBe(input.validationMessage));
      host.setAttribute("error-message", "Falta este.");
      await expect(error()).toBe("Falta este.");
      host.removeAttribute("error-message");
      await expect(error()).toBe(input.validationMessage);

      // Marcado, a mensagem sai, a dica volta e o envio segue.
      await userEvent.click(control);
      await expect(host.checked).toBe(true);
      await expect(error()).toBeUndefined();
      await expect(control).not.toHaveAttribute("aria-invalid");
      await expect(control).toHaveAccessibleDescription(helper);
      await expect(sent).toBe(0);
      await userEvent.click(send);
      await waitFor(() => expect(sent).toBe(1));

      // Desmarcado de novo, só um envio traz a mensagem. Sem `required` o input volta a ficar oculto de todo.
      await userEvent.click(control);
      await expect(error()).toBeUndefined();
      await expect(input.hidden).toBe(false);
      host.removeAttribute("required");
      await expect(input.hidden).toBe(true);
      await expect(control).not.toHaveAttribute("aria-required");
    }
  }
};
