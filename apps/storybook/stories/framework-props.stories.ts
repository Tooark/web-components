import { ArkChart } from "@tooark/chart";
import { ArkCodeEditor } from "@tooark/code";
import { ArkDiagram } from "@tooark/diagram";
import * as components from "@tooark/web-components";
import { ArkWysiwygEditor, ArkWysiwygViewer } from "@tooark/wysiwyg";
import { expect, userEvent } from "storybook/test";
import { openFreshPage } from "./fresh-page";
import type { ElementsPage } from "./fresh-page-elements";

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

// Toda tag dos pacotes, lida das classes que eles exportam: um componente novo entra nestes testes sozinho. Os wrappers
// dos pacotes laterais ficam nas subpaths (@tooark/react/chart...) e a tag crua continua valendo, então a regra vale
// igual.
const TAGS = [
  ...(Object.values(components) as unknown[]),
  ArkChart,
  ArkCodeEditor,
  ArkDiagram,
  ArkWysiwygEditor,
  ArkWysiwygViewer
]
  .map((value) => (typeof value === "function" ? (value as { tagName?: unknown }).tagName : undefined))
  .filter((tag): tag is string => typeof tag === "string");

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
    await expect(TAGS.length).toBeGreaterThan(70);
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

// Um visual que nenhum componente tem por padrão.
const LOOK = { size: "lg", variant: "outline", intent: "danger", orientation: "vertical", loading: "" };

// O `class` do host é dividido com o app, e cada gravação avisa o próprio elemento e quem observa a página: ao se
// desenhar, um componente tira numa gravação as classes que sobram e põe noutra as que faltam (token-list.ts). Do
// visual anterior não fica nenhuma, e as do app não saem, nem quando ele reescreve o `class` inteiro.
export const HostClassesChangeAtOnce = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const problems: string[] = [];
    const classes = (el: Element): string => [...el.classList].sort().join(" ");
    const wear = (el: Element): void => {
      for (const [name, value] of Object.entries(LOOK)) el.setAttribute(name, value);
    };
    for (const tag of TAGS) {
      const el = document.createElement(tag);
      el.className = "do-app";
      const observer = new MutationObserver(() => {});
      observer.observe(el, { attributeFilter: ["class"] });
      host.append(el);
      const mounting = observer.takeRecords().length;
      if (mounting > 2) problems.push(`${tag}: ${mounting} gravações ao montar`);
      wear(el);
      const changing = observer.takeRecords().length;
      const limit = 2 * Object.keys(LOOK).length;
      if (changing > limit) problems.push(`${tag}: ${changing} gravações em ${limit / 2} trocas`);

      const fresh = document.createElement(tag);
      fresh.className = "do-app";
      wear(fresh);
      host.append(fresh);
      if (classes(el) !== classes(fresh)) problems.push(`${tag}: ${classes(el)} em vez de ${classes(fresh)}`);
      el.className = fresh.className = "outra";
      if (classes(el) !== classes(fresh) || !el.classList.contains("outra") || el.classList.contains("do-app")) {
        problems.push(`${tag}: ${classes(el)} depois de o app reescrever o class`);
      }
      el.remove();
      fresh.remove();
    }
    await expect(problems).toEqual([]);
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

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const ELEMENTS_PAGE = "./fresh-page-elements.ts";

// Numa tag que já estava na página, o navegador entrega os atributos um a um antes do connectedCallback. Quem se
// desenha a cada um deles gasta à toa (um botão com quatro atributos se desenhava cinco vezes) e pode emitir um evento
// que o mesmo elemento criado por script não emite, como o carrossel com `start-index`.
export const UpgradeDrawsAsOftenAsCreation = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = await openFreshPage<ElementsPage>(canvasElement, new URL(ELEMENTS_PAGE, import.meta.url));
    const { body } = page.document;
    const draws = new Map<HTMLElement, number>();
    const events: string[] = [];
    for (const type of ["change", "ark-change", "ark-slide-change"]) {
      body.addEventListener(type, ({ target }) => events.push(`${(target as Element).localName} ${type}`));
    }
    // Aberto, um painel cobriria os outros. O `disabled` de um controle de formulário o navegador avisa outra vez, à
    // parte (`formDisabledCallback`), num momento que muda de um caso para o outro.
    const skipped = ["class", "open", "disabled"];
    const mount = (): HTMLElement[] =>
      TAGS.map((tag) => {
        const { observedAttributes = [] } = customElements.get(tag) as { observedAttributes?: string[] };
        const el = page.document.createElement(tag);
        for (const attr of observedAttributes)
          if (!skipped.includes(attr)) el.setAttribute(attr, SAMPLES[attr] ?? FALLBACK);
        body.append(el);
        return el;
      });
    /** Quantas vezes cada um se desenhou até aqui, e os eventos que saíram. */
    const collect = (elements: HTMLElement[]): string[] => {
      const seen = [...elements.map((el) => `${el.localName}: ${draws.get(el) ?? 0}`), ...events.splice(0)];
      for (const el of elements) el.remove();
      return seen;
    };

    const inPage = mount();
    const { customElements: registry } = page;
    const define = registry.define.bind(registry);
    registry.define = (name, ctor, options) => {
      for (const method of ["updateAppearance", "build"]) {
        const draw = ctor.prototype[method];
        if (!draw) continue;
        ctor.prototype[method] = function (this: HTMLElement, ...args: unknown[]) {
          draws.set(this, (draws.get(this) ?? 0) + 1);
          return draw.apply(this, args);
        };
      }
      define(name, ctor, options);
    };
    page.registerTooarkComponents();
    const upgraded = collect(inPage);
    await expect(upgraded).toContain("ark-badge: 1");
    await expect(upgraded).toEqual(collect(mount()));
  }
};

// O que o atributo precisa para ter efeito em quem não o usa vazio.
const CONTENT: Record<string, { attrs?: Record<string, string>; html?: string }> = {
  "ark-avatar": { attrs: { name: "Ana Silva" } },
  "ark-button-group": { attrs: { spaced: "" }, html: "<ark-button>A</ark-button><ark-button>B</ark-button>" },
  "ark-card": { attrs: { href: "#" }, html: "<p>Texto</p>" },
  "ark-color-swatches": { attrs: { colors: SAMPLES.colors } },
  "ark-menu-group": { attrs: { label: "Arquivo" } },
  "ark-nav": { attrs: { collapsible: "" }, html: '<ark-nav-item label="Início"></ark-nav-item>' },
  "ark-nav-group": { attrs: { label: "Conta" } },
  "ark-radio-group": {
    attrs: { label: "Plano", "error-message": "Escolha um" },
    html: '<ark-radio value="a" label="A"></ark-radio>'
  }
};

// Um valor fora da lista vale o mesmo que nenhum. `constructor` e `__proto__` existem em todo objeto do JavaScript:
// lidos direto numa tabela de classes, achavam algo que não é classe, e o componente ficava sem estilo ou parava no
// meio da montagem (o cartão sem link, o timer sem contar). Chegam aqui quando o app repassa um texto que veio de fora.
export const UnknownValuesFallBack = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const problems: string[] = [];
    let mounting = "";
    const onError = (event: ErrorEvent): void => {
      problems.push(`${mounting}: lança ${event.message}`);
    };
    window.addEventListener("error", onError);
    const classes = (tag: string, attr: string, value: string): string => {
      mounting = `${tag} ${attr}="${value}"`;
      const el = document.createElement(tag);
      const { attrs = {}, html = "" } = CONTENT[tag] ?? {};
      for (const [name, text] of Object.entries(attrs)) el.setAttribute(name, text);
      el.innerHTML = html;
      el.setAttribute(attr, value);
      host.append(el);
      const nodes = [el, ...Array.from(el.querySelectorAll("*"))];
      // Sem os nomes que o CodeMirror gera (`ͼ1a`), que são outros a cada editor.
      const own = (node: Element): string => (node.getAttribute("class") ?? "").replace(/ͼ\w+/g, "");
      const seen = nodes.map((node) => `${node.localName}: ${own(node)}`).join("\n");
      el.remove();
      return seen;
    };
    try {
      for (const tag of TAGS) {
        const ctor = customElements.get(tag) as CustomElementConstructor & { observedAttributes?: string[] };
        for (const attr of ["size", "rounded", "intent", "variant"]) {
          // O `size` da gaveta e o do ark-mark são medidas do CSS, não uma lista.
          const isLength = attr === "size" && (tag === "ark-drawer" || tag === "ark-mark");
          if (isLength || !ctor.observedAttributes?.includes(attr)) continue;
          const unknown = classes(tag, attr, "zzz");
          for (const value of ["constructor", "__proto__"]) {
            if (classes(tag, attr, value) !== unknown) problems.push(`${mounting}: classes diferentes de "zzz"`);
          }
        }
      }
    } finally {
      window.removeEventListener("error", onError);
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
  ["tabIndex", 0, "0"],
  ["tabIndex", -1, "-1"],
  ["title", "Preencha o nome", "Preencha o nome"],
  ["title", "", ""],
  ["title", 3, "3"],
  ["translate", "no", "no"],
  ["translate", false, "no"]
];

// Os controles que gravam o próprio `tabindex` no host: sem o do app, volta o deles.
const OWN_TABINDEX = [
  "ark-button",
  "ark-copy-button",
  "ark-menu-item",
  "ark-nav-item",
  "ark-tab",
  "ark-toggle"
] as const;

// `title`, `lang` e as outras propriedades globais são do navegador, que converte o que recebe: o React 19 grava
// `undefined` quando a prop deixa de valer, e a dica do botão virava "undefined" e o `tabIndex` virava 0, em todo
// ark-*, dos cinco pacotes. A ausência remove o atributo, como numa tag nativa, ou devolve o `tabindex` do controle.
export const GlobalPropsTakeAnAbsentValue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const problems: string[] = [];
    for (const tag of TAGS) {
      const el = document.createElement(tag) as HTMLElement & Record<string, unknown>;
      host.append(el);
      const ownTabindex = OWN_TABINDEX.some((name) => name === tag) ? el.getAttribute("tabindex") : null;
      for (const [prop, value, text] of GLOBAL_PROPS) {
        // O WebKit de mesa não tem `enterKeyHint`: sem a propriedade, o React usa o atributo.
        if (!(prop in HTMLElement.prototype)) continue;
        const read = () => el.getAttribute(prop.toLowerCase());
        const rest = prop === "tabIndex" ? ownTabindex : null;
        for (const absent of [undefined, null]) {
          el[prop] = value;
          if (read() !== text) problems.push(`${tag}.${prop} = ${String(value)}: ${read()}`);
          el[prop] = absent;
          if (read() !== rest) problems.push(`${tag}.${prop} = ${absent}: ${read()}`);
        }
      }
      el.remove();
    }
    await expect(problems).toEqual([]);
  }
};
