import type { ArkSize } from "@tooark/core";
import { expect, userEvent } from "storybook/test";
import { caseOf, controlOf, flowProblems, helperOf, runsOf } from "./label-flow";

// O rótulo em filhos do ark-checkbox, do ark-radio e do ark-switch: uma frase com link corre como texto ao lado do
// controle, uma palavra mais larga que a tela quebra, e um controle posto no rótulo fica com o próprio clique.
const meta = {
  title: "Core/ChoiceLabels",
  // Só teste, dos três componentes juntos: roda na suíte, mas fica fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" }
};

export default meta;

type Attrs = Record<string, string>;

const HELPER = "Vale para este pedido e para os próximos.";
const CHOICES: Attrs[] = [{}, { helper: HELPER }, { variant: "card" }, { variant: "card", helper: HELPER }];
const KINDS: [string, Attrs][] = [
  ...CHOICES.map((attrs): [string, Attrs] => ["ark-checkbox", attrs]),
  ...CHOICES.map((attrs): [string, Attrs] => ["ark-radio", attrs]),
  ["ark-switch", {}],
  ["ark-switch", { helper: HELPER }],
  ["ark-switch", { "label-position": "start" }],
  ["ark-switch", { "label-position": "start", helper: HELPER }]
];

function create(tag: string, attrs: Attrs, html = ""): HTMLElement {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.innerHTML = html;
  return el;
}

const PHRASE =
  'Li e concordo com os <a href="#termos" class="underline">Termos de Uso</a> e a <a href="#privacidade" class="underline">Política de Privacidade</a>, inclusive para entregas agendadas.';

// Numa linha flex cada trecho e cada link vira uma coluna: num celular a frase se lia em cinco colunas estreitas, e com
// a letra grande a página rolava de lado.
export const PhraseRunsAsText = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col items-start gap-4";
    // Um celular de 360 px com 16 px de respiro de cada lado.
    wrap.style.width = "328px";
    for (const [tag, attrs] of KINDS) wrap.append(create(tag, attrs, PHRASE));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const hosts = Array.from(wrap.children) as HTMLElement[];
    const root = document.documentElement;
    try {
      for (const letter of ["100%", "200%"]) {
        root.style.fontSize = letter;
        await expect([letter, hosts.flatMap(flowProblems)]).toEqual([letter, []]);
        await expect([letter, wrap.scrollWidth]).toEqual([letter, 328]);
      }
    } finally {
      root.style.fontSize = "";
    }

    // O ícone dentro do link fica na linha dele.
    const host = create(
      "ark-checkbox",
      {},
      'Leia os <a href="#termos">termos <svg width="12" height="12"></svg></a> antes.'
    );
    wrap.append(host);
    const tops = runsOf(host).map(([line]) => line.top);
    await expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(2);
    host.remove();

    // Um campo no meio do texto continua como item da linha: num texto corrido ele iria para uma linha própria.
    const field = create("ark-radio", {}, 'Depois de <ark-input aria-label="Vezes" value="10"></ark-input> vezes');
    wrap.append(field);
    await expect(getComputedStyle(field).display).toBe("flex");
    field.remove();
  }
};

const SIZES: ArkSize[] = ["xs", "sm", "md", "lg", "xl"];

/**
 * Tamanho do host e lugar do controle, do texto e da dica dentro dele. A altura com a dica fica de fora: nos tamanhos
 * grandes a frase a deixa até 4 px mais perto do texto.
 */
function geometryOf(host: HTMLElement): Record<string, number[]> {
  const origin = host.getBoundingClientRect();
  const from = (rect: DOMRect): number[] => [rect.left - origin.left, rect.top - origin.top];
  const helper = helperOf(host)?.getBoundingClientRect();
  return {
    host: helper ? [origin.width] : [origin.width, origin.height],
    control: from(controlOf(host).getBoundingClientRect()),
    text: from(runsOf(host)[0][0]),
    helper: helper ? from(helper).slice(0, 1) : []
  };
}

// Numa linha só, a frase com link ocupa o mesmo lugar que um texto sem link: o controle, a altura e a largura são os
// mesmos, também num host esticado por uma linha mais alta ou com o trilho na ponta.
export const ShortPhraseMatchesPlainText = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-2";
    for (const [tag, attrs] of KINDS) {
      for (const size of SIZES) {
        for (const css of ["", "height: 7rem", "width: 24rem"]) {
          const row = document.createElement("div");
          row.className = "flex items-start gap-4";
          for (const html of ["Aceito os termos", 'Aceito os <a href="#termos" class="underline">termos</a>']) {
            const host = create(tag, { ...attrs, size }, html);
            host.style.cssText = css;
            row.append(host);
          }
          wrap.append(row);
        }
      }
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrong: string[] = [];
    for (const row of Array.from(canvasElement.firstElementChild!.children)) {
      const [plain, phrase] = Array.from(row.children) as HTMLElement[];
      const wanted = geometryOf(plain);
      const got = geometryOf(phrase);
      for (const [part, values] of Object.entries(wanted)) {
        const off = values.map((value, i) => got[part][i] - value);
        if (off.some((px) => Math.abs(px) > 1)) {
          wrong.push(`${caseOf(phrase)} ${phrase.style.cssText} ${part}: ${off.map((px) => px.toFixed(1)).join(", ")}`);
        }
      }
    }
    await expect(wrong).toEqual([]);
  }
};

// Um e-mail ou um nome de arquivo é uma palavra só, e com a letra grande não cabe num celular: ela quebra no rótulo
// próprio, na dica, na frase e num elemento só do app, em vez de a página rolar de lado.
export const LongWordBreaks = {
  render: () => {
    const email = "maria.fernanda.souza@exemplo.com.br";
    const wrap = document.createElement("div");
    wrap.className = "grid gap-3";
    const cases: [string, Attrs, string?][] = [];
    for (const tag of ["ark-checkbox", "ark-radio"]) {
      for (const card of [{}, { variant: "card" }] as Attrs[]) {
        cases.push([tag, { ...card, label: email }], [tag, { ...card, label: "Avisar", helper: email }]);
        cases.push([tag, card, `<span>${email}</span>`], [tag, card, `Avisar ${email} <a href="#trocar">Trocar</a>`]);
      }
    }
    for (const position of [{}, { "label-position": "start" }] as Attrs[]) {
      cases.push(["ark-switch", position, `<span>${email}</span>`]);
      cases.push(["ark-switch", position, `Avisar ${email} <a href="#trocar">Trocar</a>`]);
      cases.push(["ark-switch", { ...position, helper: email }, "<span>Avisar</span>"]);
    }
    for (const [tag, attrs, html] of cases) {
      const screen = document.createElement("div");
      screen.style.width = "328px";
      screen.append(create(tag, attrs, html));
      wrap.append(screen);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root = document.documentElement;
    root.style.fontSize = "200%";
    try {
      const wrong = Array.from(canvasElement.firstElementChild!.children)
        .filter((screen) => screen.scrollWidth > screen.clientWidth)
        .map((screen) => `${caseOf(screen.firstElementChild!)}: ${screen.firstElementChild!.textContent}`);
      await expect(wrong).toEqual([]);
    } finally {
      root.style.fontSize = "";
    }
  }
};

// Um botão da biblioteca dentro do rótulo só faz o que é dele. Ele não tem um <button> por dentro (o papel está no
// próprio host), e o clique também marcava a caixa: abrir os termos aceitava os termos.
export const ControlsInsideTheLabel = {
  render: () => {
    const inner = [
      '<ark-button size="xs">Ver</ark-button>',
      '<ark-button size="xs" icon-only aria-label="Ajuda">?</ark-button>',
      '<ark-toggle size="xs">Fixar</ark-toggle>',
      '<ark-copy-button size="xs" value="1234"></ark-copy-button>',
      "<ark-switch>Avisar</ark-switch>",
      "<ark-checkbox>Lembrar</ark-checkbox>"
    ];
    const wrap = document.createElement("div");
    wrap.className = "grid grid-cols-2 gap-3";
    for (const [tag, attrs] of [
      ["ark-checkbox", {}],
      ["ark-radio", {}],
      ["ark-switch", {}],
      ["ark-checkbox", { variant: "card" }],
      ["ark-radio", { variant: "card" }]
    ] as [string, Attrs][]) {
      // Com `name` próprio, um rádio não desmarca o outro.
      for (const html of inner) {
        wrap.append(create(tag, { ...attrs, name: `opcao-${wrap.children.length}` }, `<span>Opção</span> ${html}`));
      }
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const hosts = Array.from(wrap.children) as (HTMLElement & { checked: boolean })[];
    const changed: string[] = [];
    // Só o evento do controle de fora: o de dentro também emite o dele, que passa por aqui.
    wrap.addEventListener("change", (event) => {
      const host = event.target as HTMLElement;
      if (host.parentElement === wrap) changed.push(`${caseOf(host)} com ${host.lastElementChild?.localName}`);
    });

    const browserClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.resolve() }
    });
    try {
      for (const host of hosts) {
        const control = Array.from(host.children).find((el) => el.localName !== "span" && el.localName.includes("-"))!;
        // No switch e no checkbox de dentro, o clique é no texto deles, que não é um botão.
        await userEvent.click(control);
        if (control.matches("ark-switch, ark-checkbox")) await expect((control as typeof host).checked).toBe(true);
        const button = control.matches("[role]") ? control : controlOf(control);
        (button as HTMLElement).focus();
        await userEvent.keyboard("{Enter}");
      }
    } finally {
      if (browserClipboard) Object.defineProperty(navigator, "clipboard", browserClipboard);
      else delete (navigator as { clipboard?: unknown }).clipboard;
    }
    await expect(changed).toEqual([]);

    // O texto do rótulo continua valendo, também dentro de uma área clicável do app.
    wrap.setAttribute("role", "button");
    for (const host of hosts) await userEvent.click(host.querySelector("span:not([data-ark-chrome])")!);
    wrap.removeAttribute("role");
    await expect(changed.length).toBe(hosts.length);
    await expect(hosts.every((host) => host.checked)).toBe(true);
  }
};
