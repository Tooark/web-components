import { expect, userEvent } from "storybook/test";

// React 19 e Vue gravam uma prop como propriedade quando o elemento já registrado a expõe (`key in el`) e só caem no
// atributo quando ela não existe. Os wrappers passam a string que iriam pôr no atributo (JSON para listas, "" para
// booleanos), então toda propriedade com o nome de um atributo observado precisa aceitar essa string como o
// setAttribute aceitaria: sem setter a atribuição lança TypeError (React, módulo strict) ou é descartada (Vue).
const meta = {
  title: "Integration/Framework Props",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

const TAGS = [
  "ark-accordion",
  "ark-accordion-item",
  "ark-alert",
  "ark-avatar",
  "ark-badge",
  "ark-breadcrumb",
  "ark-breadcrumb-item",
  "ark-button",
  "ark-button-group",
  "ark-calendar",
  "ark-card",
  "ark-carousel",
  "ark-checkbox",
  "ark-clock",
  "ark-color-swatches",
  "ark-combobox",
  "ark-command-item",
  "ark-command-palette",
  "ark-copy-button",
  "ark-data-view",
  "ark-datepicker",
  "ark-dialog",
  "ark-drawer",
  "ark-empty",
  "ark-file-input",
  "ark-input",
  "ark-kbd",
  "ark-kv-editor",
  "ark-mark",
  "ark-menu",
  "ark-menu-group",
  "ark-menu-item",
  "ark-nav",
  "ark-nav-group",
  "ark-nav-item",
  "ark-otp-input",
  "ark-pagination",
  "ark-popover",
  "ark-progress",
  "ark-radio",
  "ark-radio-group",
  "ark-scheduler",
  "ark-select",
  "ark-shape-picker",
  "ark-skeleton",
  "ark-slider",
  "ark-spinner",
  "ark-split-pane",
  "ark-status-dot",
  "ark-step",
  "ark-stepper",
  "ark-switch",
  "ark-tab",
  "ark-tab-panel",
  "ark-tabs",
  "ark-textarea",
  "ark-time",
  "ark-timeline",
  "ark-timeline-item",
  "ark-timer",
  "ark-toaster",
  "ark-toggle",
  "ark-toggle-group",
  "ark-tooltip",
  "ark-tree",
  "ark-tree-item",
  // Pacotes laterais: os wrappers ficam nas subpaths (@tooark/react/chart...) e a tag crua continua valendo, então a
  // regra vale igual.
  "ark-chart",
  "ark-code-editor",
  "ark-diagram",
  "ark-wysiwyg-editor",
  "ark-wysiwyg-viewer"
];

// Um valor válido por atributo, no formato em que o wrapper o entrega; o resto usa FALLBACK.
const SAMPLES: Record<string, string> = {
  type: "submit",
  status: "success",
  rows: "3",
  side: "left",
  mode: "date",
  date: "2026-09-15",
  events: '[{"id":"e1","title":"Reunião","start":"2026-09-15T10:00","end":"2026-09-15T11:00"}]',
  colors: '[{"name":"Azul","value":"#2563eb"}]',
  sizes: "30,70",
  options: '[{"value":"a","label":"A"}]',
  value: "10:30",
  group: "Arquivo",
  label: "Rótulo"
};
const FALLBACK = "1";

type Mismatch = { tag: string; attr: string; problem: string };

function probe(tag: string): Mismatch[] {
  const ctor = customElements.get(tag) as (CustomElementConstructor & { observedAttributes?: string[] }) | undefined;
  if (!ctor) return [{ tag, attr: "-", problem: "não registrado" }];
  const mismatches: Mismatch[] = [];

  for (const attr of ctor.observedAttributes ?? []) {
    // Um atributo com hífen tem a propriedade em camelCase (`query-delay`, `queryDelay`): os wrappers gravam o atributo,
    // mas a tag crua do React e do Vue grava a propriedade. Os nativos (lang, title, hidden...) refletem sozinhos.
    const prop = attr.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
    if (prop in HTMLElement.prototype) continue;
    const el = document.createElement(tag) as HTMLElement & Record<string, unknown>;
    // Um método interno de mesmo nome (o `maxSize()` do ark-file-input) não é propriedade do elemento.
    if (!(prop in el) || typeof el[prop] === "function") continue;

    // Booleanos: o wrapper entrega "" para presente, e o setter (coerceBooleanAttr) precisa ligar o atributo.
    const sample = typeof el[prop] === "boolean" ? "" : (SAMPLES[attr] ?? FALLBACK);
    try {
      el[prop] = sample;
    } catch (error) {
      mismatches.push({ tag, attr, problem: `lança ${(error as Error).name}` });
      continue;
    }
    if (el.getAttribute(attr) === sample) continue;
    // Um setter pode normalizar a string (o `fold="true"` do ark-code-editor para o "" recebido): vale se o getter
    // lê o mesmo que leria do atributo gravado direto.
    const viaAttribute = document.createElement(tag) as HTMLElement & Record<string, unknown>;
    viaAttribute.setAttribute(attr, sample);
    if (JSON.stringify(el[prop]) !== JSON.stringify(viaAttribute[prop])) {
      mismatches.push({ tag, attr, problem: `atributo ficou ${JSON.stringify(el.getAttribute(attr))}` });
    }
  }
  return mismatches;
}

export const PropertyAssignmentMatchesAttribute = {
  render: () => {
    const note = document.createElement("p");
    note.textContent = "Grava cada atributo observado pela propriedade homônima, como React 19 e Vue fazem.";
    return note;
  },
  play: async () => {
    const mismatches = TAGS.flatMap(probe);
    await expect(mismatches.map((m) => `${m.tag}.${m.attr}: ${m.problem}`)).toEqual([]);
  }
};

const INLINE_STYLE: Record<string, string> = {
  color: "rgb(1, 2, 3)",
  "background-color": "rgb(250, 251, 252)",
  "border-color": "rgb(4, 5, 6)",
  "border-radius": "3px",
  "aspect-ratio": "4 / 3",
  "animation-delay": "10ms"
};

// O `style` do host é do app, e o React e o Vue só o escrevem de novo quando ele muda: o que um componente apaga ali, ao
// se montar ou ao se desenhar outra vez, não volta. Quem precisa gravar uma dessas propriedades usa o own-style.ts.
export const InlineStyleStays = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const lost: string[] = [];
    for (const tag of TAGS) {
      const el = document.createElement(tag);
      const read = (): string[] =>
        Object.keys(INLINE_STYLE).map((name) => `${name}: ${el.style.getPropertyValue(name)}`);
      for (const [name, value] of Object.entries(INLINE_STYLE)) el.style.setProperty(name, value);
      const before = read();
      const check = (when: string): void => {
        read().forEach((now, index) => {
          if (now !== before[index]) lost.push(`${tag}, ${when}: "${before[index]}" virou "${now}"`);
        });
      };
      host.append(el);
      check("ao montar");
      for (const [name, value] of [
        ["size", "lg"],
        ["disabled", ""],
        ["testid", "alvo"]
      ]) {
        el.setAttribute(name, value);
      }
      check("ao trocar um atributo");
      el.remove();
    }
    await expect(lost).toEqual([]);
  }
};

// Overlay que já nasce aberto: o ark-open precisa chegar a quem se inscreve logo depois de inserir o nó (o
// layout effect dos wrappers React, a view dos wrappers Angular, inclusive na hidratação de SSR), e não sair antes
// de alguém escutar.
export const OpenOnConnectReachesLateListeners = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const tag of ["ark-dialog", "ark-drawer", "ark-command-palette"]) {
      const el = document.createElement(tag) as HTMLElement & { close: () => void };
      el.setAttribute("label", "Painel");
      el.setAttribute("open", "");
      let opened = 0;
      canvasElement.appendChild(el);
      el.addEventListener("ark-open", () => opened++);
      await Promise.resolve();
      await expect({ tag, opened }).toEqual({ tag, opened: 1 });
      el.remove();
    }
  }
};

// Propriedade gravada antes de registerTooark*(): vira propriedade própria do nó e, sem tratamento, esconderia o
// setter da classe depois do upgrade. Um documento sem janela não faz upgrade, então o nó criado nele se comporta
// como uma tag ainda não registrada até ser adotado pela página.
export const PropertiesSetBeforeRegistration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const detached = document.implementation.createHTMLDocument("");
    const cases: Array<{ tag: string; prop: string; value: unknown; read: (el: HTMLElement) => unknown }> = [
      {
        tag: "ark-chart",
        prop: "option",
        value: { xAxis: { type: "category", data: ["a"] }, yAxis: {}, series: [{ type: "bar", data: [1] }] },
        read: (el) => el.querySelector('[part="canvas"]') !== null
      },
      {
        tag: "ark-code-editor",
        prop: "value",
        value: '{"a":1}',
        read: (el) => (el as HTMLElement & { value: string }).value
      },
      {
        tag: "ark-diagram",
        prop: "spec",
        value: { width: 200, height: 100, nodes: [{ id: "a", label: "A", x: 10, y: 10 }] },
        read: (el) => el.querySelector('[data-ark="diagram-node"][data-id="a"]') !== null
      },
      {
        tag: "ark-wysiwyg-editor",
        prop: "colors",
        value: ["#ff0000"],
        read: (el) => el.getAttribute("colors")
      },
      {
        tag: "ark-wysiwyg-viewer",
        prop: "content",
        value: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Olá" }] }] },
        read: (el) => el.textContent?.includes("Olá")
      }
    ];
    const expected: Record<string, unknown> = {
      "ark-chart": true,
      "ark-code-editor": '{"a":1}',
      "ark-diagram": true,
      "ark-wysiwyg-editor": '["#ff0000"]',
      "ark-wysiwyg-viewer": true
    };

    for (const { tag, prop, value, read } of cases) {
      const el = detached.createElement(tag) as HTMLElement & Record<string, unknown>;
      await expect(el instanceof (customElements.get(tag) as CustomElementConstructor)).toBe(false);
      el[prop] = value;
      canvasElement.appendChild(document.adoptNode(el));
      await expect({ tag, value: read(el) }).toEqual({ tag, value: expected[tag] });
      // Depois do upgrade o setter é o da classe, não uma propriedade própria do nó.
      await expect({ tag, own: Object.getOwnPropertyDescriptor(el, prop) !== undefined }).toEqual({ tag, own: false });
      el.remove();
    }
  }
};

// Valor distinto do padrão para as propriedades de dados que um framework liga na tag crua; as demais recebem o próprio
// padrão, o que já basta para provar que passaram pelo setter (a propriedade própria some).
const PRE_REGISTRATION_SAMPLES: Record<string, unknown> = {
  "ark-kv-editor.rows": [{ id: "r1", key: "host", value: "{{baseUrl}}", enabled: true }],
  "ark-data-view.rows": [
    { id: 1, name: "Ana" },
    { id: 2, name: "Bruno" }
  ],
  "ark-data-view.columns": [{ key: "name", label: "Nome", sortable: true }],
  "ark-data-view.selected": [2],
  "ark-data-view.sort": { key: "name", direction: "desc" },
  "ark-data-view.pageSizes": [10, 25],
  "ark-pagination.pageSizes": [10, 25],
  "ark-diagram.spec": { width: 200, height: 100, nodes: [{ id: "a", label: "A", x: 10, y: 10 }] },
  "ark-diagram.highlight": { nodes: ["a"] },
  "ark-pagination.total": 80,
  "ark-pagination.page": 3,
  "ark-select.options": [
    { value: "a", label: "A" },
    { value: "b", label: "B" }
  ],
  "ark-select.value": "b",
  "ark-calendar.events": [{ id: "e1", title: "Reunião", start: "2026-09-15" }],
  "ark-scheduler.events": [{ id: "e1", title: "Reunião", start: "2026-09-15T10:00", end: "2026-09-15T11:00" }],
  "ark-color-swatches.colors": [{ name: "Azul", value: "#2563eb" }],
  "ark-color-swatches.value": "#2563eb",
  "ark-input.value": "abc",
  "ark-textarea.value": "abc",
  "ark-checkbox.checked": true,
  "ark-switch.checked": true,
  "ark-toggle.pressed": true,
  "ark-progress.value": 40,
  "ark-split-pane.sizes": [30, 70],
  "ark-shape-picker.shapes": ["moon", "cross"],
  "ark-shape-picker.value": "moon"
};

// Os setters da classe (e das que ela estende), até o HTMLElement. As propriedades globais do HTML que a classe base
// refaz (`title`, `lang`, `id`...) são do navegador: a story GlobalPropsTakeAnAbsentValue as confere.
function setterNames(ctor: CustomElementConstructor): string[] {
  const names: string[] = [];
  for (let proto = ctor.prototype; proto && proto !== HTMLElement.prototype; proto = Object.getPrototypeOf(proto)) {
    for (const [name, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(proto))) {
      if (descriptor.set && !(name in HTMLElement.prototype) && !names.includes(name)) names.push(name);
    }
  }
  return names;
}

// Uma prop ausente chega ao setter: o Vue grava `undefined` a cada render quando a prop do wrapper não foi passada, e
// o React 19 grava `null` quando ela deixa de existir. Nenhum setter pode lançar com esses dois valores (o `sizes` do
// ark-split-pane fazia `value.map` e deixava um aviso do Vue a cada montagem, e um erro no React ao tirar a prop), nem
// gravar a palavra: "undefined" num campo aparecia na tela e seguia no envio do formulário.
export const EverySetterTakesAnAbsentProp = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const thrown: string[] = [];
    const written: string[] = [];
    const isWord = (text: unknown): boolean => text === "undefined" || text === "null";
    for (const tag of TAGS) {
      const ctor = customElements.get(tag) as CustomElementConstructor;
      for (const name of setterNames(ctor)) {
        for (const value of [undefined, null]) {
          for (const connected of [true, false]) {
            const el = document.createElement(tag);
            if (connected) host.append(el);
            try {
              (el as unknown as Record<string, unknown>)[name] = value;
            } catch (error) {
              thrown.push(`${tag}.${name} = ${value}: ${String(error)}`);
            }
            host.append(el);
            const attrs = Array.from(el.attributes).filter((attr) => isWord(attr.value));
            const controls = Array.from(el.querySelectorAll("input, textarea, select")).filter((control) =>
              isWord((control as HTMLInputElement).value)
            );
            if (attrs.length || controls.length || isWord((el as unknown as Record<string, unknown>)[name])) {
              written.push(`${tag}.${name} = ${value}`);
            }
            el.remove();
          }
        }
      }
    }
    await expect(thrown).toEqual([]);
    await expect([...new Set(written)]).toEqual([]);

    // Sem valor, o select volta ao placeholder ou, sem ele, à primeira opção habilitada, também depois de uma escolha.
    const options = [
      { value: "a", label: "A", disabled: true },
      { value: "b", label: "B" },
      { value: "c", label: "C" }
    ];
    for (const [placeholder, expected] of [
      ["Escolha", ""],
      ["", "b"]
    ]) {
      const select = document.createElement("ark-select") as HTMLElement & {
        value: string | undefined;
        options: unknown;
      };
      if (placeholder) select.setAttribute("placeholder", placeholder);
      select.setAttribute("value", "c");
      host.append(select);
      select.options = options;
      const native = select.querySelector("select") as HTMLSelectElement;
      await userEvent.selectOptions(native, "b");
      await userEvent.selectOptions(native, "c");
      select.value = undefined;
      await expect(native.value).toBe(expected);
      await userEvent.selectOptions(native, "c");
      select.removeAttribute("value");
      await expect(native.value).toBe(expected);
      select.remove();
    }

    const pane = document.createElement("ark-split-pane") as HTMLElement & { sizes: number[] | null | undefined };
    pane.append(document.createElement("div"), document.createElement("div"));
    host.append(pane);
    pane.sizes = [30, 70];
    await expect(pane).toHaveAttribute("sizes", "30,70");
    pane.sizes = undefined;
    await expect(pane).not.toHaveAttribute("sizes");
    pane.sizes = [30, 70];
    pane.sizes = null;
    await expect(pane).not.toHaveAttribute("sizes");
    pane.remove();
  }
};

// Toda propriedade com setter, gravada na tag ainda sem registro, tem de chegar ao elemento como chegaria gravada num
// elemento já registrado (o caminho do React 19 e do Vue): o upgrade tira a propriedade própria e passa pelo setter.
export const EveryPropertySetBeforeRegistration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const detached = document.implementation.createHTMLDocument("");
    const problems: string[] = [];

    for (const tag of TAGS) {
      const ctor = customElements.get(tag) as CustomElementConstructor;
      const fresh = document.createElement(tag) as HTMLElement & Record<string, unknown>;
      const values = setterNames(ctor).map((prop) => [prop, PRE_REGISTRATION_SAMPLES[`${tag}.${prop}`] ?? fresh[prop]]);

      const early = detached.createElement(tag) as HTMLElement & Record<string, unknown>;
      const registered = document.createElement(tag) as HTMLElement & Record<string, unknown>;
      for (const [prop, value] of values) {
        early[prop as string] = value;
        registered[prop as string] = value;
      }
      canvasElement.append(document.adoptNode(early), registered);

      for (const [prop] of values) {
        const name = prop as string;
        if (Object.getOwnPropertyDescriptor(early, name)) problems.push(`${tag}.${name}: ficou propriedade própria`);
        else if (JSON.stringify(early[name]) !== JSON.stringify(registered[name])) {
          problems.push(`${tag}.${name}: ${JSON.stringify(early[name])} != ${JSON.stringify(registered[name])}`);
        }
      }
      early.remove();
      registered.remove();
    }
    await expect(problems).toEqual([]);
  }
};

// Overlay aberto antes do registro, por propriedade ou pelo atributo do HTML (hidratação de SSR): quem abre é o
// connectedCallback, com o ark-open num microtask, que chega a quem se inscreve logo depois de inserir o nó.
export const OverlayOpenBeforeRegistration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const detached = document.implementation.createHTMLDocument("");
    for (const tag of ["ark-dialog", "ark-drawer", "ark-command-palette"]) {
      for (const via of ["property", "attribute"]) {
        const el = detached.createElement(tag) as HTMLElement & { open: boolean; close: () => void };
        el.setAttribute("label", "Painel");
        if (via === "property") el.open = true;
        else el.setAttribute("open", "");
        let opened = 0;
        canvasElement.appendChild(document.adoptNode(el));
        el.addEventListener("ark-open", () => opened++);
        await Promise.resolve();
        await expect({ tag, via, opened, state: el.getAttribute("data-ark-state") }).toEqual({
          tag,
          via,
          opened: 1,
          state: "open"
        });
        el.remove();
      }
    }
  }
};

// O valor de cada propriedade global do HTML que a classe base refaz, com o texto que ele deixa no atributo.
const GLOBAL_PROPS: Array<[prop: string, value: unknown, text: string]> = [
  ["accessKey", "k", "k"],
  ["dir", "rtl", "rtl"],
  ["draggable", true, "true"],
  ["draggable", "false", "false"],
  ["enterKeyHint", "send", "send"],
  ["id", "alvo", "alvo"],
  ["inputMode", "numeric", "numeric"],
  ["lang", "pt-BR", "pt-BR"],
  ["slot", "footer", "footer"],
  ["title", "Preencha o nome", "Preencha o nome"],
  ["title", "", ""],
  ["title", 3, "3"],
  ["translate", "no", "no"],
  ["translate", false, "no"]
];

// `title`, `lang` e as outras propriedades globais são do navegador, que transforma em texto o que recebe: o React 19
// grava `undefined` quando a prop deixa de valer, e a dica do botão virava "undefined", em todo ark-*, dos cinco
// pacotes. A ausência remove o atributo, como numa tag nativa.
export const GlobalPropsTakeAnAbsentValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const problems: string[] = [];
    for (const tag of TAGS) {
      const el = document.createElement(tag) as HTMLElement & Record<string, unknown>;
      host.append(el);
      for (const [prop, value, text] of GLOBAL_PROPS) {
        // O WebKit de mesa não tem `enterKeyHint`: sem a propriedade, o React usa o atributo.
        if (!(prop in HTMLElement.prototype)) continue;
        const read = () => el.getAttribute(prop.toLowerCase());
        for (const absent of [undefined, null]) {
          el[prop] = value;
          if (read() !== text) problems.push(`${tag}.${prop} = ${String(value)}: ${read()}`);
          el[prop] = absent;
          if (read() !== null) problems.push(`${tag}.${prop} = ${absent}: ${read()}`);
        }
      }
      el.remove();
    }
    await expect(problems).toEqual([]);
  }
};
