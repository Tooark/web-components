import {
  ArkCheckbox as ReactArkCheckbox,
  ArkCombobox as ReactArkCombobox,
  ArkSlider as ReactArkSlider
} from "@tooark/react";
import { ArkCheckbox as VueArkCheckbox, ArkCombobox as VueArkCombobox, ArkSlider as VueArkSlider } from "@tooark/vue";
import type { ArkButton, ArkCheckbox, ArkCombobox, ArkRadio } from "@tooark/web-components";
import { createElement, useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, waitFor } from "storybook/test";
import { createApp, h, ref } from "vue";

const meta = {
  title: "Core/FormReset",
  // Só testes: rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "O `reset` do formulário nos controles que guardam o próprio estado, ao lado de campos nativos, que dizem o que se espera: o valor inicial volta, e o que o app grava depois do `reset` fica."
      }
    }
  }
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

/** `null` é o campo que não vai no envio (uma caixa desmarcada, um seletor sem escolha). */
type Sent = string | null;

type Field = {
  /** `name` do campo no formulário. */
  name: string;
  html: string;
  /** O que ele envia ao abrir, com o registro seguinte e sem valor nenhum. */
  initial: Sent;
  next: Sent;
  empty: Sent;
  /** Grava pela propriedade, como o app; `null` esvazia. */
  write: (form: HTMLFormElement, value: Sent) => void;
  /** O valor que se vê na tela. */
  seen: (form: HTMLFormElement) => Sent;
};

const find = <T extends HTMLElement>(form: HTMLElement, selector: string): T => form.querySelector<T>(selector) as T;

/** Campo com `value`: o texto dele diz o que se vê. */
const valueField = (tag: string, seen: Field["seen"]): Pick<Field, "write" | "seen"> => ({
  write: (form, value) => {
    find<HTMLInputElement>(form, tag).value = value ?? "";
  },
  seen
});

/** Caixa com `checked`, que envia "sim". */
const checkField = (name: string, box: string): Pick<Field, "write" | "seen"> => ({
  write: (form, value) => {
    find<HTMLInputElement>(form, `[name="${name}"]`).checked = value !== null;
  },
  seen: (form) => {
    const host = find<HTMLInputElement>(form, `[name="${name}"]`);
    const on = host.localName === "input" ? host.checked : find(host, box).getAttribute("aria-checked") === "true";
    return on ? "sim" : null;
  }
});

/** O `value` do rádio desenhado como marcado dentro de `scope`. */
const markedRadio =
  (scope: string): Field["seen"] =>
  (form) => {
    const mark = form.querySelector<HTMLElement>(`${scope} [role="radio"][aria-checked="true"]`);
    return mark ? (mark.dataset.value ?? mark.closest("ark-radio")?.getAttribute("value") ?? null) : null;
  };

const PEOPLE = [
  { value: "a", label: "Ana" },
  { value: "b", label: "Bia" }
];

const FIELDS: Field[] = [
  {
    name: "texto",
    html: `<input name="texto" value="a" aria-label="Texto">`,
    initial: "a",
    next: "b",
    empty: "",
    ...valueField('input[name="texto"]', (form) => find<HTMLInputElement>(form, 'input[name="texto"]').value)
  },
  {
    name: "vazia",
    html: `<input type="checkbox" value="sim" name="vazia" aria-label="Vazia">`,
    initial: null,
    next: "sim",
    empty: null,
    ...checkField("vazia", "input")
  },
  {
    name: "marcada",
    html: `<input type="checkbox" value="sim" checked name="marcada" aria-label="Marcada">`,
    initial: "sim",
    next: null,
    empty: null,
    ...checkField("marcada", "input")
  },
  {
    name: "ark-vazia",
    html: `<ark-checkbox value="sim" label="Vazia" name="ark-vazia"></ark-checkbox>`,
    initial: null,
    next: "sim",
    empty: null,
    ...checkField("ark-vazia", '[role="checkbox"]')
  },
  {
    name: "ark-marcada",
    html: `<ark-checkbox value="sim" checked label="Marcada" name="ark-marcada"></ark-checkbox>`,
    initial: "sim",
    next: null,
    empty: null,
    ...checkField("ark-marcada", '[role="checkbox"]')
  },
  {
    name: "ark-desligada",
    html: `<ark-switch value="sim" label="Desligada" name="ark-desligada"></ark-switch>`,
    initial: null,
    next: "sim",
    empty: null,
    ...checkField("ark-desligada", '[role="switch"]')
  },
  {
    name: "ark-ligada",
    html: `<ark-switch value="sim" checked label="Ligada" name="ark-ligada"></ark-switch>`,
    initial: "sim",
    next: null,
    empty: null,
    ...checkField("ark-ligada", '[role="switch"]')
  },
  {
    name: "ark-plano",
    html: `
      <div data-case="plano">
        <ark-radio value="a" checked label="Plano A" name="ark-plano"></ark-radio>
        <ark-radio value="b" label="Plano B" name="ark-plano"></ark-radio>
        <ark-radio value="c" label="Plano C" name="ark-plano"></ark-radio>
      </div>`,
    initial: "a",
    next: "c",
    empty: null,
    write: (form, value) => {
      for (const radio of form.querySelectorAll<ArkRadio>('[data-case="plano"] ark-radio')) {
        if (value === null) radio.checked = false;
        else if (radio.value === value) radio.checked = true;
      }
    },
    seen: markedRadio('[data-case="plano"]')
  },
  {
    name: "ark-envio",
    html: `
      <ark-radio-group label="Envio" value="a" name="ark-envio">
        <ark-radio value="a" label="Retirar"></ark-radio>
        <ark-radio value="b" label="Entregar"></ark-radio>
        <ark-radio value="c" label="Correio"></ark-radio>
      </ark-radio-group>`,
    initial: "a",
    next: "c",
    empty: null,
    ...valueField("ark-radio-group", markedRadio("ark-radio-group"))
  },
  {
    name: "ark-volume",
    html: `<ark-slider label="Volume" value="10" name="ark-volume"></ark-slider>`,
    initial: "10",
    next: "70",
    empty: "0",
    ...valueField("ark-slider", (form) => find(form, '[role="slider"]').getAttribute("aria-valuenow"))
  },
  {
    name: "ark-pessoa",
    html: `<ark-combobox label="Pessoa" options='${JSON.stringify(PEOPLE)}' value="a" name="ark-pessoa"></ark-combobox>`,
    initial: "a",
    next: "b",
    empty: "",
    ...valueField("ark-combobox", (form) => {
      const text = find<HTMLInputElement>(form, 'ark-combobox [role="combobox"]').value;
      return PEOPLE.find((person) => person.label === text)?.value ?? text;
    })
  },
  {
    name: "ark-dia",
    html: `<ark-datepicker label="Dia" mode="date" input format="YYYY-MM-DD" value="2026-01-01" name="ark-dia"></ark-datepicker>`,
    initial: "2026-01-01",
    next: "2026-03-15",
    empty: "",
    ...valueField("ark-datepicker", (form) => find<HTMLInputElement>(form, "ark-datepicker ark-input input").value)
  },
  {
    name: "ark-cor",
    html: `<ark-color-swatches label="Cor" colors='[{"name":"Vermelho","value":"#ff0000"},{"name":"Verde","value":"#00ff00"}]' value="#ff0000" name="ark-cor"></ark-color-swatches>`,
    initial: "#ff0000",
    next: "#00ff00",
    empty: null,
    ...valueField("ark-color-swatches", markedRadio("ark-color-swatches"))
  },
  {
    name: "ark-forma",
    html: `<ark-shape-picker label="Forma" value="circle" name="ark-forma"></ark-shape-picker>`,
    initial: "circle",
    next: "square",
    empty: null,
    ...valueField("ark-shape-picker", markedRadio("ark-shape-picker"))
  },
  {
    name: "ark-vista",
    html: `
      <ark-toggle-group aria-label="Vista" value="lista" name="ark-vista">
        <ark-toggle value="lista">Lista</ark-toggle>
        <ark-toggle value="grade">Grade</ark-toggle>
      </ark-toggle-group>`,
    initial: "lista",
    next: "grade",
    empty: null,
    ...valueField(
      "ark-toggle-group",
      (form) => form.querySelector("ark-toggle[pressed]")?.getAttribute("value") ?? null
    )
  }
];

/** Só os controles da biblioteca. */
const ARK_FIELDS = FIELDS.filter((field) => field.name.startsWith("ark-"));

const HTML = FIELDS.map((field) => field.html).join("");

/** Espera as respostas ao `reset`, que são adiadas com `setTimeout`. */
const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 30));

const writeAll = (form: HTMLFormElement, state: "initial" | "next" | "empty"): void => {
  for (const field of FIELDS) field.write(form, state === "empty" ? null : field[state]);
};

/** Confere, campo a campo, o que o formulário envia e o que se vê. */
async function expectState(
  form: HTMLFormElement,
  state: "initial" | "next" | "empty",
  step: string,
  fields = FIELDS
): Promise<void> {
  const data = new FormData(form);
  const wanted = Object.fromEntries(fields.map((field) => [field.name, field[state]]));
  await expect(Object.fromEntries(fields.map((field) => [field.name, data.get(field.name)])), `${step}: envio`).toEqual(
    wanted
  );
  // O slider vazio mostra o mínimo, que é o que ele envia; nos outros, sem valor nada fica marcado nem escrito.
  await expect(Object.fromEntries(fields.map((field) => [field.name, field.seen(form)])), `${step}: tela`).toEqual(
    wanted
  );
}

/** Um formulário novo com todos os campos, já no valor inicial, no lugar do anterior. */
async function openForm(parent: HTMLElement | ShadowRoot): Promise<HTMLFormElement> {
  parent.querySelector("form")?.remove();
  const form = document.createElement("form");
  form.className = "grid gap-3 p-4";
  form.innerHTML = HTML;
  parent.append(form);
  await settle();
  await expectState(form, "initial", "ao abrir");
  return form;
}

// O app que reaproveita o formulário: `form.reset()` e, na mesma função, os valores do próximo registro. A resposta ao
// `reset` roda depois e devolvia o valor inicial por cima deles.
export const NewValuesAfterReset = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    let form = await openForm(canvasElement);
    form.reset();
    writeAll(form, "next");
    await settle();
    await expectState(form, "next", "reset e valores novos");

    // Os mesmos valores que os campos já tinham: o navegador limpou os campos de dentro, e eles precisam voltar.
    form.reset();
    writeAll(form, "next");
    await settle();
    await expectState(form, "next", "reset e os mesmos valores");

    // Um rádio marcado direto, sem passar pelo `value` do grupo, e uma caixa parcial.
    form.reset();
    find<ArkRadio>(form, 'ark-radio-group ark-radio[value="b"]').checked = true;
    find<ArkCheckbox>(form, 'ark-checkbox[name="ark-vazia"]').indeterminate = true;
    await settle();
    await expect(new FormData(form).get("ark-envio")).toBe("b");
    await expect(find(form, 'ark-checkbox[name="ark-vazia"] [role="checkbox"]')).toHaveAttribute(
      "aria-checked",
      "mixed"
    );

    // Um valor vazio também é um valor gravado.
    form = await openForm(canvasElement);
    form.reset();
    writeAll(form, "empty");
    await settle();
    await expectState(form, "empty", "reset e valores vazios");

    // Dois `reset` seguidos: o que foi gravado entre eles é anterior ao segundo.
    form = await openForm(canvasElement);
    form.reset();
    writeAll(form, "next");
    form.reset();
    await settle();
    await expectState(form, "initial", "reset, valores novos e reset");

    // Num shadow root o evento não chega ao documento: o controle ouve a raiz em que está.
    const host = document.createElement("div");
    canvasElement.append(host);
    form = await openForm(host.attachShadow({ mode: "open" }));
    form.reset();
    writeAll(form, "next");
    await settle();
    await expectState(form, "next", "dentro de um shadow root");
    host.remove();
  }
};

// Sem gravação do app, o `reset` volta ao inicial, e cancelado não muda nada. Com o grupo de rádios já no inicial, o rádio
// aparecia marcado e não ia no envio.
export const ResetAlone = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const form = await openForm(canvasElement);
    let changes = 0;
    form.addEventListener("change", () => changes++);
    form.reset();
    await settle();
    await expectState(form, "initial", "reset sem mudança");

    writeAll(form, "next");
    await settle();
    await expectState(form, "next", "valores novos sem reset");
    form.reset();
    await settle();
    await expectState(form, "initial", "reset depois dos valores");

    writeAll(form, "next");
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await settle();
    await expectState(form, "next", "reset cancelado");

    // Rádios recriados por um framework antes da resposta: a marca que o grupo põe neles não é uma escolha do app.
    form.reset();
    for (const radio of form.querySelectorAll<ArkRadio>("ark-radio-group ark-radio")) {
      const fresh = document.createElement("ark-radio");
      fresh.setAttribute("value", radio.value);
      fresh.setAttribute("label", radio.value);
      radio.replaceWith(fresh);
    }
    await settle();
    await expectState(form, "initial", "reset com os rádios recriados");
    await expect(changes).toBe(0);

    // Sem `name`, o campo também volta ao valor do HTML, e não ao que tinha antes de um reset anterior.
    const unnamed = document.createElement("ark-combobox") as ArkCombobox;
    unnamed.setAttribute("aria-label", "Sem nome");
    unnamed.setAttribute("options", JSON.stringify(PEOPLE));
    unnamed.setAttribute("value", "a");
    form.append(unnamed);
    await settle();
    for (const step of ["primeiro", "segundo"]) {
      unnamed.setAttribute("value", "b");
      form.reset();
      await settle();
      await expect(unnamed.value, `${step} reset sem name`).toBe("a");
    }

    // Dois rádios marcados no HTML: vale o último, ao abrir e depois do reset, como nos nativos.
    const pairs = document.createElement("form");
    pairs.innerHTML = `
      <input type="radio" name="nativo" value="a" checked aria-label="Nativo A">
      <input type="radio" name="nativo" value="b" checked aria-label="Nativo B">
      <ark-radio name="ark" value="a" checked label="Ark A"></ark-radio>
      <ark-radio name="ark" value="b" checked label="Ark B"></ark-radio>`;
    canvasElement.append(pairs);
    await settle();
    const chosen = (): Sent[] => ["nativo", "ark"].map((name) => new FormData(pairs).get(name) as Sent);
    await expect(chosen()).toEqual(["b", "b"]);
    find<HTMLInputElement>(pairs, 'input[value="a"]').checked = true;
    find<ArkRadio>(pairs, 'ark-radio[value="a"]').checked = true;
    await expect(chosen()).toEqual(["a", "a"]);
    pairs.reset();
    await settle();
    await expect(chosen()).toEqual(["b", "b"]);
  }
};

// Um app que limpa ou troca o próprio estado no evento `reset`: o listener dele pode vir antes do dos controles (Vue e
// Angular o registram na criação), e o que ele grava ali também fica.
export const ValuesWrittenInTheResetEvent = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    for (const state of ["next", "empty"] as const) {
      const form = document.createElement("form");
      form.addEventListener("reset", () => writeAll(form, state));
      canvasElement.append(form);
      form.innerHTML = HTML;
      await settle();
      await expectState(form, "initial", "ao abrir");
      form.reset();
      await settle();
      await expectState(form, state, `gravado no evento (${state})`, ARK_FIELDS);
      form.remove();
    }
  }
};

/** O registro aberto e o seguinte, que o app grava no `onReset`. */
const FIRST = { checked: true, volume: 30, person: "a" };
const NEXT = { checked: false, volume: 70, person: "b" };
const BOX_PROPS = { name: "aceite", value: "sim", label: "Aceito" };
const VOLUME_PROPS = { name: "volume", label: "Volume" };
const PERSON_PROPS = { name: "pessoa", label: "Pessoa", options: PEOPLE };

function ReactForm() {
  const [record, setRecord] = useState(FIRST);
  return createElement(
    "form",
    { onReset: () => setRecord(NEXT) },
    createElement(ReactArkCheckbox, { ...BOX_PROPS, checked: record.checked }),
    createElement(ReactArkSlider, { ...VOLUME_PROPS, value: record.volume }),
    createElement(ReactArkCombobox, { ...PERSON_PROPS, value: record.person })
  );
}

const VueForm = {
  setup() {
    const record = ref(FIRST);
    const onReset = (): void => {
      record.value = NEXT;
    };
    return () =>
      h("form", { onReset }, [
        h(VueArkCheckbox, { ...BOX_PROPS, checked: record.value.checked }),
        h(VueArkSlider, { ...VOLUME_PROPS, value: record.value.volume }),
        h(VueArkCombobox, { ...PERSON_PROPS, value: record.value.person })
      ]);
  }
};

// O mesmo com o `onReset` do React e do Vue: o estado novo do app chega ao controle antes da resposta ao `reset`.
export const StateChangedInTheResetHandler = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const reactHost = document.createElement("div");
    const vueHost = document.createElement("div");
    canvasElement.append(reactHost, vueHost);
    const root = createRoot(reactHost);
    root.render(createElement(ReactForm));
    const app = createApp(VueForm);
    app.mount(vueHost);

    for (const host of [reactHost, vueHost]) {
      const sent = (): Record<string, FormDataEntryValue> => {
        const form = host.querySelector("form");
        return form ? Object.fromEntries(new FormData(form)) : {};
      };
      await waitFor(() => expect(sent()).toEqual({ aceite: "sim", volume: "30", pessoa: "a" }));
      host.querySelector("form")?.reset();
      await settle();
      await expect(sent()).toEqual({ volume: "70", pessoa: "b" });
    }
    root.unmount();
    app.unmount();
  }
};

// O inicial é o que está nos atributos ao fim do código que pôs o controle na página, ou quando o `name` chega: o Angular
// insere o elemento vazio e grava os atributos depois, na mesma tarefa ou, numa rota, na seguinte.
export const InitialValueWrittenAfterInsertion = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    for (const late of [false, true]) {
      const template = document.createElement("template");
      template.innerHTML = HTML;
      const writes = Array.from(template.content.querySelectorAll("*")).map((element) => {
        const attributes = Array.from(element.attributes);
        for (const { name } of attributes) element.removeAttribute(name);
        return () => {
          for (const { name, value } of attributes) element.setAttribute(name, value);
        };
      });
      const form = document.createElement("form");
      canvasElement.append(form);
      form.append(template.content);
      if (late) await settle();
      for (const write of writes) write();
      await settle();
      const step = late ? "atributos em outra tarefa" : "atributos na mesma tarefa";
      await expectState(form, "initial", step);
      writeAll(form, "next");
      form.reset();
      await settle();
      await expectState(form, "initial", `${step}, depois do reset`);
      form.remove();
    }
  }
};

// Uma propriedade gravada ou um clique logo depois da inserção já é o estado atual: o inicial continua sendo o do HTML.
export const StateChangedRightAfterInsertion = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const written = document.createElement("form");
    written.innerHTML = HTML;
    canvasElement.append(written);
    writeAll(written, "next");
    await settle();
    await expectState(written, "next", "gravado ao inserir");
    written.reset();
    await settle();
    await expectState(written, "initial", "gravado ao inserir, depois do reset");
    written.remove();

    const clicked = document.createElement("form");
    clicked.innerHTML = `
      <ark-checkbox name="caixa" value="sim" checked label="Caixa"></ark-checkbox>
      <ark-radio-group name="envio" value="a" label="Envio">
        <ark-radio value="a" label="Retirar"></ark-radio>
        <ark-radio value="b" label="Entregar"></ark-radio>
      </ark-radio-group>`;
    canvasElement.append(clicked);
    find(clicked, '[role="checkbox"]').click();
    find(clicked, 'ark-radio[value="b"] [role="radio"]').click();
    const sent = (): Sent[] => ["caixa", "envio"].map((name) => new FormData(clicked).get(name) as Sent);
    await settle();
    await expect(sent()).toEqual([null, "b"]);
    clicked.reset();
    await settle();
    await expect(sent()).toEqual(["sim", "a"]);
    await expect(find<ArkCheckbox>(clicked, "ark-checkbox").defaultChecked).toBe(true);
  }
};

// Um controle com `name` ou `id` vira propriedade do <form> e esconde o membro nativo de mesmo nome. O `ark-button` limpa e
// envia assim mesmo, como o botão nativo; com `elements`, o Enter não enviava e nada avisava.
export const ControlsNamedLikeFormMembers = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const build = (html: string): { form: HTMLFormElement; submits: () => number } => {
      const form = document.createElement("form");
      form.innerHTML = html;
      let submits = 0;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        submits++;
      });
      canvasElement.append(form);
      return { form, submits: () => submits };
    };

    const enter = build(`
      <input name="q" value="a" aria-label="Busca">
      <input name="elements" value="b" aria-label="Elementos">
      <ark-button type="submit">Enviar</ark-button>`);
    find(enter.form, '[name="q"]').dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, composed: true })
    );
    await waitFor(() => expect(enter.submits()).toBe(1));

    for (const name of [`id="reset"`, `name="reset"`]) {
      const { form } = build(`
        <input name="q" value="a" aria-label="Busca">
        <ark-button type="reset" ${name}>Limpar</ark-button>`);
      const query = find<HTMLInputElement>(form, '[name="q"]');
      query.value = "mudado";
      find<ArkButton>(form, "ark-button").click();
      await waitFor(() => expect(query.value).toBe("a"));
      form.remove();
    }

    const submit = build(`
      <input name="requestSubmit" value="a" aria-label="Busca">
      <ark-button type="submit">Enviar</ark-button>`);
    find<ArkButton>(submit.form, "ark-button").click();
    await waitFor(() => expect(submit.submits()).toBe(1));
  }
};
