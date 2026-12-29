import type { ArkDialog, ArkDrawer } from "@tooark/web-components";
import { expect, waitFor } from "storybook/test";

// Nos componentes em que o foco mora num controle de dentro, `focus()` no elemento vai ao ponto em que o Tab pararia. É
// por ele que passam o `autofocus` de um ark-dialog ou ark-drawer e o `ref.current.focus()` do React: sem o repasse a
// chamada não fazia nada, e o painel punha o foco no botão de fechar.
const meta = {
  title: "Core/FocusMethod",
  // Só teste, de vários componentes: roda na suíte, mas fica fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" }
};

export default meta;

const radio = (value: string, attrs = ""): string => `<ark-radio value="${value}" ${attrs}>${value}</ark-radio>`;
const toggle = (value: string, attrs = ""): string => `<ark-toggle value="${value}" ${attrs}>${value}</ark-toggle>`;
const COLORS = `[{"value":"#dc2626","name":"Vermelho"},{"value":"#2563eb","name":"Azul"}]`;

/** O elemento em HTML e o seletor, dentro dele, do controle que recebe o foco. */
const CASES: [html: string, target: string][] = [
  ['<ark-switch label="Avisos"></ark-switch>', '[role="switch"]'],
  [
    `<ark-radio-group label="Entrega" value="B">${radio("A")}${radio("B")}</ark-radio-group>`,
    'ark-radio[value="B"] [role="radio"]'
  ],
  [
    `<ark-radio-group label="Sem escolha">${radio("A", "disabled")}${radio("B")}</ark-radio-group>`,
    'ark-radio[value="B"] [role="radio"]'
  ],
  [
    `<ark-toggle-group aria-label="Vista" value="B">${toggle("A")}${toggle("B")}</ark-toggle-group>`,
    'ark-toggle[value="B"]'
  ],
  [
    `<ark-toggle-group aria-label="Sem escolha">${toggle("A", "disabled")}${toggle("B")}</ark-toggle-group>`,
    'ark-toggle[value="B"]'
  ],
  [
    `<ark-color-swatches label="Cor" value="#2563eb" colors='${COLORS}'></ark-color-swatches>`,
    '[data-value="#2563eb"]'
  ],
  ['<ark-shape-picker label="Forma" value="square"></ark-shape-picker>', '[aria-checked="true"]'],
  ['<ark-datepicker input mode="date" label="Data" lang="pt"></ark-datepicker>', "input"],
  ['<ark-datepicker mode="date" value="2026-05-20" lang="pt"></ark-datepicker>', '[data-date="2026-05-20"]'],
  [
    '<ark-datepicker mode="time" value="10:30" lang="pt"></ark-datepicker>',
    '[data-ark="clock-hours"] [data-value="10"]'
  ],
  ['<ark-calendar value="2026-05-20" lang="pt"></ark-calendar>', '[data-date="2026-05-20"]'],
  ['<ark-clock value="10:30" lang="pt"></ark-clock>', '[data-ark="clock-hours"] [data-value="10"]'],
  [
    `<ark-kv-editor aria-label="Cabeçalhos" lang="pt" rows='[{"key":"Accept","value":"text/html"}]'></ark-kv-editor>`,
    '[data-ark="kv-editor-key"] input, input[data-ark="kv-editor-key"]'
  ],
  ['<ark-kv-editor aria-label="Sem linhas" lang="pt"></ark-kv-editor>', '[data-ark="kv-editor-add"]'],
  ['<ark-kv-editor aria-label="Em massa" lang="pt" bulk></ark-kv-editor>', "textarea"]
];

/** Um painel com um botão antes de todos os casos, que é quem recebe o foco quando nada está marcado. */
function createPanel(tag: "ark-dialog" | "ark-drawer", cases: typeof CASES): HTMLElement {
  const panel = document.createElement(tag);
  panel.setAttribute("label", "Pedido");
  panel.setAttribute("lang", "pt");
  panel.innerHTML = `<div data-body class="grid gap-3"><button type="button">Antes</button>${cases.map(([html]) => html).join("")}</div>`;
  return panel;
}

/** O que ficou com o foco, quando não é o esperado. */
function describe(el: Element | null): string {
  return el ? `${el.localName} "${el.getAttribute("aria-label") ?? el.textContent?.trim()}"` : "nada";
}

export const GoesToTheInnerControl = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-4";
    wrap.innerHTML = CASES.map(([html]) => html).join("");
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrong: string[] = [];
    Array.from(canvasElement.firstElementChild!.children).forEach((host, i) => {
      (document.activeElement as HTMLElement | null)?.blur();
      (host as HTMLElement).focus();
      if (document.activeElement !== host.querySelector(CASES[i][1])) {
        wrong.push(`${CASES[i][0].slice(0, 60)}: ${describe(document.activeElement)}`);
      }
    });
    await expect(wrong).toEqual([]);
  }
};

export const AutofocusInPanels = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = '<button type="button">Abrir</button>';
    // Na gaveta o caminho é o mesmo: bastam dois casos.
    wrap.append(createPanel("ark-dialog", CASES), createPanel("ark-drawer", CASES.slice(0, 2)));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrong: string[] = [];
    const opener = canvasElement.querySelector("button")!;
    for (const panel of canvasElement.querySelectorAll<ArkDialog | ArkDrawer>("ark-dialog, ark-drawer")) {
      const hosts = Array.from(panel.querySelector("[data-body]")!.children).slice(1) as HTMLElement[];
      for (const [i, host] of hosts.entries()) {
        host.setAttribute("autofocus", "");
        opener.focus();
        panel.show();
        await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
        if (document.activeElement !== host.querySelector(CASES[i][1])) {
          wrong.push(`${panel.localName}, ${CASES[i][0].slice(0, 60)}: ${describe(document.activeElement)}`);
        }
        panel.close();
        await waitFor(() => expect(panel).not.toHaveAttribute("data-ark-state"));
        host.removeAttribute("autofocus");
      }
    }
    await expect(wrong).toEqual([]);
  }
};

/** Um componente de outra biblioteca: o controle fica num shadow root, e só o `focus()` do elemento chega a ele. */
class OtherLibraryField extends HTMLElement {
  connectedCallback(): void {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" }).innerHTML = '<input aria-label="Nome">';
  }

  focus(): void {
    this.shadowRoot?.querySelector("input")?.focus();
  }
}

// Um `autofocus` que não aceita o foco (um campo desabilitado, um bloco do app, o botão de um diálogo fechado que está
// dentro deste) levava ao botão de fechar, onde o Enter seguinte fecha o painel. Quem o aceita continua com ele, também
// fora da ordem do Tab (um título) e num shadow root.
export const AutofocusThatTakesNoFocus = {
  render: () => {
    if (!customElements.get("other-library-field")) customElements.define("other-library-field", OtherLibraryField);
    const wrap = document.createElement("div");
    wrap.innerHTML = '<button type="button">Abrir</button>';
    for (const tag of ["ark-dialog", "ark-drawer"]) {
      for (const body of [
        '<input aria-label="Nome" disabled autofocus><button type="button">Certo</button>',
        '<button type="button">Antes</button><div autofocus><button type="button">Certo</button></div>',
        '<button type="button">Certo</button><ark-dialog label="Sair"><ark-button autofocus>Sim</ark-button></ark-dialog>',
        '<button type="button">Antes</button><h3 tabindex="-1" autofocus>Certo</h3>',
        '<button type="button">Antes</button><other-library-field autofocus>Certo</other-library-field>'
      ]) {
        wrap.insertAdjacentHTML("beforeend", `<${tag} label="Pedido" lang="pt">${body}</${tag}>`);
      }
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrong: string[] = [];
    const wrap = canvasElement.firstElementChild!;
    const opener = wrap.querySelector("button")!;
    for (const panel of wrap.querySelectorAll<ArkDialog | ArkDrawer>(":scope > :not(button)")) {
      // Reaberto no meio da saída, o navegador não aplica o `autofocus` de novo: quem escolhe é só o painel.
      for (const time of ["aberto", "reaberto"]) {
        opener.focus();
        panel.show();
        await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
        if (document.activeElement?.textContent !== "Certo") {
          const auto = panel.querySelector("[autofocus]")!.localName;
          wrong.push(`${panel.localName} ${time}, ${auto}: ${describe(document.activeElement)}`);
        }
        panel.close();
      }
      await waitFor(() => expect(panel).not.toHaveAttribute("data-ark-state"));
    }
    await expect(wrong).toEqual([]);
  }
};
