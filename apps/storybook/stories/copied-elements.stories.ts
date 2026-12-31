import { expect, waitFor } from "storybook/test";
import { openFreshPage } from "./fresh-page";
import type { ElementsPage } from "./fresh-page-elements";
import { casesPage, type HydrationNode, mountCase, WITH_CONTENT, WITHOUT_CONTENT } from "./hydration-cases";

// Copiar um elemento que já está na página: `cloneNode(true)`, `outerHTML`, a página que o Turbo ou o htmx guarda para
// o Voltar, o HTML salvo por um navegador. A cópia traz as peças que o original desenhou, e ao entrar na página o
// elemento novo as troca pelas dele. O que é do app fica.
const meta = {
  title: "Core/CopiedElements",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

const PLANS = [
  { value: "a", label: "Plano A" },
  { value: "b", label: "Plano B" }
];

/** Estados que criam peças de primeiro nível que os casos da hidratação não têm. */
const STATES: Record<string, HydrationNode> = {
  avatarImage: ["ArkAvatar", { name: "Ana Silva", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" }],
  buttonLink: ["ArkButton", { href: "#destino" }, ["Abrir"]],
  buttonStatus: ["ArkButton", { status: "success", statusLabel: "Feito" }, ["Salvar"]],
  cardLink: ["ArkCard", { heading: "Título", header: "Alto", href: "#destino" }, [["p", {}, ["corpo"]]]],
  dataViewCards: [
    "ArkDataView",
    { rows: [{ id: 1, nome: "Ana" }], columns: [{ key: "nome", label: "Nome" }], view: "cards", selectable: true }
  ],
  datepickerInline: ["ArkDatepicker", { label: "Data", value: "2026-12-25", inline: true }],
  inputPassword: ["ArkInput", { label: "Senha", type: "password", reveal: true, helper: "Ajuda" }],
  inputWithError: ["ArkInput", { label: "Nome", errorMessage: "Falta o nome" }],
  kvEditorEmpty: ["ArkKvEditor", { rows: [], emptyText: "Nada aqui" }],
  progressRing: ["ArkProgress", { value: 40, label: "Envio", variant: "ring", showValue: true }],
  selectWithError: ["ArkSelect", { label: "Plano", options: PLANS, errorMessage: "Escolha um" }],
  textareaWithError: ["ArkTextarea", { label: "Observação", errorMessage: "Falta o texto" }]
};

const CASES = Object.fromEntries(
  // O `ark-defer-hydration` só existe nos frameworks.
  Object.entries({ ...WITHOUT_CONTENT, ...WITH_CONTENT, ...STATES }).filter(([name]) => name !== "deferHydration")
);

const frames = async (count: number): Promise<void> => {
  for (let i = 0; i < count; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
};

/** A página com todos os casos, num `<form>`: os rádios de uma cópia formam um grupo à parte. */
async function draw(root: HTMLElement): Promise<{ page: HTMLElement; app: Set<Node> }> {
  const app = new Set<Node>();
  const page = document.createElement("form");
  page.append(mountCase(casesPage(CASES), app));
  root.append(page);
  await settle(page);
  return { page, app };
}

/** Espera a página parar de mudar: algumas peças só entram, ou saem, depois do layout. */
async function settle(page: Element): Promise<void> {
  let last = "";
  for (let still = 0, frame = 0; still < 6 && frame < 180; frame++) {
    await frames(1);
    const now = page.innerHTML;
    still = now === last ? still + 1 : 0;
    last = now;
  }
}

/** Os atributos de um nó, sem os que só contam como ele chegou ao estado em que está: a cópia já entra nele. */
function attributesOf({ localName, attributes }: Element): string[] {
  return Array.from(attributes, ({ name, value }) => {
    // Um botão recebe foco com ou sem o atributo.
    if (localName === "button" && name === "tabindex" && value === "0") return "";
    // O estado a que o `reset` do formulário volta, e não o de agora.
    if (localName === "input" && name === "checked") return "";
    if (name !== "class") return `${name}=${value}`;
    const classes = value.split(/\s+/).filter((token) => !token.startsWith("ark-animate-"));
    return `class=${classes.sort().join(" ")}`;
  })
    .filter(Boolean)
    .sort();
}

/**
 * Um caso por extenso, uma linha por nó: a tag, os atributos e os textos. Um id gerado vira a ordem em que aparece pela
 * primeira vez, então uma peça que aponta para fora da cópia fica diferente.
 */
function linesOf(section: Element): string[] {
  const lines: string[] = [];
  const write = (node: Node, depth: number): void => {
    const pad = "  ".repeat(depth);
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) lines.push(`${pad}"${node.textContent.trim()}"`);
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    lines.push(`${pad}${[(node as Element).localName, ...attributesOf(node as Element)].join(" ")}`);
    for (const child of Array.from(node.childNodes)) write(child, depth + 1);
  };
  write(section, 0);
  const ids: string[] = [];
  return lines.map((line) =>
    line.replace(/\b(ark-[a-z-]+|kv-[a-z0-9]+)-\d+/g, (id) => {
      if (!ids.includes(id)) ids.push(id);
      return `#${ids.indexOf(id)}`;
    })
  );
}

const sections = (page: ParentNode): Record<string, string[]> =>
  Object.fromEntries(
    Array.from(page.querySelectorAll("[data-case]"), (section) => [
      section.getAttribute("data-case") ?? "",
      linesOf(section)
    ])
  );

/** Os casos em que a cópia ficou diferente do original, com a primeira linha que mudou. */
function differences(original: Record<string, string[]>, copy: Record<string, string[]>): string[] {
  return Object.entries(original).flatMap(([name, lines]) => {
    const other = copy[name] ?? [];
    const at = lines.findIndex((line, index) => line !== other[index]);
    if (at < 0 && lines.length === other.length) return [];
    return [`${name}: ${lines[at]?.trim() ?? "(fim)"} -> ${other[at < 0 ? lines.length : at]?.trim() ?? "(fim)"}`];
  });
}

/** As peças de primeiro nível sem a marca, que uma cópia do elemento do app não teria como reconhecer. */
const unmarked = (page: ParentNode, app: Set<Node>): string[] =>
  Array.from(page.querySelectorAll("*"))
    .filter((el) => el.localName.startsWith("ark-") && app.has(el))
    .flatMap((host) =>
      Array.from(host.children)
        .filter((el) => !app.has(el) && !el.hasAttribute("data-ark-chrome"))
        .map((el) => `${host.localName} > ${el.localName}.${el.getAttribute("data-ark")}`)
    );

const duplicatedIds = (): string[] => {
  const ids = Array.from(document.querySelectorAll("[id^='ark-']"), (el) => el.id);
  return ids.filter((id, index) => ids.indexOf(id) !== index);
};

export const EveryPartIsMarked = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { page, app } = await draw(canvasElement);
    await expect(page.querySelectorAll("[data-ark-chrome]").length).toBeGreaterThan(100);
    await expect(unmarked(page, app)).toEqual([]);
  }
};

export const CopiesLookLikeTheOriginal = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { page } = await draw(canvasElement);
    const original = sections(page);

    // Duplicar, com o original ainda na página.
    const clone = page.cloneNode(true) as HTMLElement;
    canvasElement.append(clone);
    await settle(clone);
    await expect(differences(original, sections(clone))).toEqual([]);
    await expect(duplicatedIds()).toEqual([]);
    await expect(differences(original, sections(page))).toEqual([]);
    clone.remove();

    // Voltar a uma página guardada: o HTML dela, com o original já fora.
    const html = page.outerHTML;
    page.remove();
    const restored = document.createElement("div");
    canvasElement.append(restored);
    restored.innerHTML = html;
    await settle(restored);
    await expect(differences(original, sections(restored))).toEqual([]);

    // Uma cópia da cópia.
    const again = restored.cloneNode(true) as HTMLElement;
    restored.replaceWith(again);
    await settle(again);
    await expect(differences(original, sections(again))).toEqual([]);
  }
};

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const ELEMENTS_PAGE = "./fresh-page-elements.ts";

// O HTML de uma página já desenhada (um navegador sem tela o salvou para os buscadores) chega antes do registro. Ali as
// trocas de atributo do upgrade vêm antes do connectedCallback, e muitos elementos já se desenham nelas.
export const DrawnHtmlBeforeTheRegistration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { page } = await draw(canvasElement);
    const drawn = page.outerHTML;
    page.remove();
    const written = document.createElement("form");
    written.append(mountCase(casesPage(CASES)));

    const open = async (html: string, registered: boolean): Promise<Record<string, string[]>> => {
      const fresh = await openFreshPage<ElementsPage>(canvasElement, new URL(ELEMENTS_PAGE, import.meta.url));
      if (registered) fresh.registerTooarkComponents();
      fresh.document.body.innerHTML = html;
      if (!registered) fresh.registerTooarkComponents();
      await settle(fresh.document.body);
      return sections(fresh.document.body);
    };
    const reference = await open(written.outerHTML, true);
    await expect(differences(reference, await open(drawn, false))).toEqual([]);
  }
};

const FIELDS: HydrationNode[] = [
  ["ArkInput", { label: "Nome", name: "nome", value: "Ana" }],
  ["ArkTextarea", { label: "Observação", name: "obs", value: "Linha" }],
  ["ArkCheckbox", { name: "aceite", value: "sim", checked: true }, ["Aceito"]],
  ["ArkSwitch", { name: "avisos", value: "sim", checked: true }, ["Avisos"]],
  [
    "ArkRadioGroup",
    { label: "Plano", name: "plano", value: "b" },
    [
      ["ArkRadio", { value: "a" }, ["A"]],
      ["ArkRadio", { value: "b" }, ["B"]]
    ]
  ],
  ["ArkSelect", { label: "Plano", name: "select", options: PLANS, value: "b" }],
  ["ArkCombobox", { label: "Plano", name: "combobox", options: PLANS, value: "b" }],
  ["ArkDatepicker", { label: "Data", name: "data", value: "2026-12-25" }],
  ["ArkSlider", { label: "Volume", name: "volume", value: 30 }],
  ["ArkOtpInput", { label: "Código", name: "codigo", length: 4, value: "1234" }],
  [
    "ArkColorSwatches",
    { label: "Cor", name: "cor", colors: [{ name: "Vermelho", value: "#ff0000" }], value: "#ff0000" }
  ],
  ["ArkShapePicker", { label: "Forma", name: "forma", value: "star" }],
  [
    "ArkToggleGroup",
    { name: "modo", value: "b" },
    [
      ["ArkToggle", { value: "a" }, ["A"]],
      ["ArkToggle", { value: "b" }, ["B"]]
    ]
  ]
];

// O estrago maior de uma cópia com dois campos no lugar de um: o formulário mandava cada valor em dobro.
export const CopiedFormSendsEachFieldOnce = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = document.createElement("form");
    form.append(...FIELDS.map((field) => mountCase(field)));
    canvasElement.append(form);
    await settle(form);
    const sent = Array.from(new FormData(form));
    await expect(sent.map(([name]) => name)).toEqual(FIELDS.map(([, props]) => (props as { name: string }).name));

    const copy = form.cloneNode(true) as HTMLFormElement;
    canvasElement.append(copy);
    await settle(copy);
    await expect(Array.from(new FormData(copy))).toEqual(sent);
    await expect(Array.from(new FormData(form))).toEqual(sent);
  }
};

// Quem copia só para imprimir, gerar um PDF ou guardar o HTML precisa do desenho: a troca é na entrada na página.
export const CopyOutOfThePageKeepsTheDrawing = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { page } = await draw(canvasElement);
    const clone = page.cloneNode(true) as HTMLElement;
    await expect(clone.querySelectorAll("[data-ark-chrome]").length).toBeGreaterThan(100);
    await expect(differences(sections(page), sections(clone))).toEqual([]);
  }
};

// O outro lado da mesma regra: o elemento só se desenha na página. Uma peça criada antes seria tomada pela de um
// original. O navegador avisa um campo dentro de um <fieldset disabled> mesmo fora da página.
export const NothingIsDrawnOutOfThePage = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const fieldset = document.createElement("fieldset");
    fieldset.disabled = true;
    fieldset.append(mountCase(casesPage(CASES)));
    const holder = document.createElement("div");
    holder.append(fieldset);
    await frames(2);
    await expect(Array.from(holder.querySelectorAll("[data-ark], [data-ark-chrome]"), (el) => el.outerHTML)).toEqual(
      []
    );

    // E, na página, nada do que ele cria se perde.
    canvasElement.append(holder);
    await settle(holder);
    const entered = sections(holder);
    const placed = document.createElement("fieldset");
    placed.disabled = true;
    canvasElement.replaceChildren(placed);
    placed.append(mountCase(casesPage(CASES)));
    await settle(placed);
    await expect(differences(sections(placed), entered)).toEqual([]);
  }
};

/** Muda um atributo do elemento ou, com o seletor, de um que está dentro dele. */
const set =
  (name: string, value: string, selector?: string) =>
  (el: HTMLElement): void =>
    (selector ? el.querySelector(selector) : el)?.setAttribute(name, value);

const CHANGES: [node: HydrationNode, change: (el: HTMLElement) => void][] = [
  [["ArkBadge", { intent: "success" }, ["Novo"]], set("intent", "danger")],
  [["ArkButton", { href: "#a", variant: "solid" }, ["Abrir"]], set("variant", "outline")],
  [["ArkInput", { label: "Nome", size: "sm" }], set("size", "lg")],
  [["ArkNavItem", { label: "Pedidos", href: "#a" }], set("label", "Clientes")],
  [["ArkMark", { shape: "star", label: "Estrela" }], set("label", "Favorito")],
  [["ArkProgress", { value: 50, label: "Envio" }], set("label", "Cópia")],
  // Num slot, o gancho de teste do botão é o do cartão.
  [
    ["ArkCard", { heading: "Título" }, [["ArkButton", { slot: "actions", variant: "ghost" }, ["Editar"]]]],
    set("variant", "solid", "ark-button")
  ],
  // Ao mudar a seleção, a árvore põe na página o item de dentro antes do que está em volta dele.
  [
    [
      "ArkTree",
      { label: "Arquivos", selection: "single", value: "b" },
      [
        [
          "ArkTreeItem",
          { value: "a", label: "Pasta", expanded: true },
          [
            ["ArkTreeItem", { value: "b", label: "b.ts" }],
            ["ArkTreeItem", { value: "c", label: "c.ts" }]
          ]
        ]
      ]
    ],
    set("value", "c")
  ]
];

/** O que muda com a cópia já na página: o `aria-label` que veio do `label` não é do app, e segue com ele. */
const LATER_CHANGES: typeof CHANGES = [
  [["ArkButtonGroup", { label: "Ações" }, [["ArkButton", {}, ["Um"]]]], set("label", "Outras ações")],
  [["ArkTimer", { duration: 90, label: "Prazo" }], set("label", "Outro prazo")]
];

// Duplicar uma linha é copiar e mudar: o que se muda, antes ou depois de a cópia entrar na página, vale como num
// elemento novo, sem uma classe ou um nome do original junto.
export const ChangedCopyFollowsItsAttributes = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const look = async (el: HTMLElement): Promise<string[]> => {
      await settle(el);
      return linesOf(el);
    };
    for (const [changes, later] of [
      [CHANGES, false],
      [LATER_CHANGES, true]
    ] as const) {
      for (const [node, change] of changes) {
        const enter = async (el: HTMLElement): Promise<string[]> => {
          if (!later) change(el);
          canvasElement.append(el);
          const lines = await look(el);
          if (!later) return lines;
          change(el);
          return look(el);
        };
        const original = mountCase(node) as HTMLElement;
        canvasElement.append(original);
        await settle(original);
        const copy = original.cloneNode(true) as HTMLElement;
        await expect(await enter(copy), copy.localName).toEqual(await enter(mountCase(node) as HTMLElement));
        canvasElement.replaceChildren();
      }
    }
  }
};

const TEXT = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Olá" }] }] };

/** Os elementos dos outros pacotes, com o que o app dá a eles por propriedade: a uma cópia, ele dá de novo. */
const OTHER_PACKAGES: [html: string, props: Record<string, unknown>][] = [
  [
    '<ark-chart height="120px" aria-label="Vendas" table="visible"></ark-chart>',
    {
      option: {
        animation: false,
        xAxis: { type: "category", data: ["jan", "fev"] },
        yAxis: { type: "value" },
        series: [{ type: "bar", name: "Vendas", data: [3, 5] }]
      }
    }
  ],
  ['<ark-code-editor language="json" aria-label="Corpo" tab-hint></ark-code-editor>', { value: "[1]" }],
  [
    '<ark-diagram aria-label="Fluxo"></ark-diagram>',
    { spec: { width: 200, height: 100, nodes: [{ id: "a", label: "Origem", x: 20, y: 20 }], edges: [] } }
  ],
  ['<ark-wysiwyg-editor aria-label="Texto"></ark-wysiwyg-editor>', { content: TEXT }],
  ["<ark-wysiwyg-viewer></ark-wysiwyg-viewer>", { content: TEXT }]
];

export const TheOtherPackagesToo = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const parts = (host: Element): string[] =>
      Array.from(host.children, (el) => `${el.localName}.${el.getAttribute("data-ark")}`);
    for (const [html, props] of OTHER_PACKAGES) {
      canvasElement.innerHTML = html;
      const original = canvasElement.firstElementChild as HTMLElement;
      Object.assign(original, props);
      await waitFor(() => expect(parts(original)).not.toEqual([]));
      await frames(6);
      const drawn = parts(original);
      const loose = Array.from(original.children).filter((el) => !el.hasAttribute("data-ark-chrome"));
      await expect(loose.map((el) => el.outerHTML)).toEqual([]);

      const box = document.createElement("div");
      canvasElement.append(original.cloneNode(true), box);
      box.innerHTML = original.outerHTML;
      for (const copy of [original.nextElementSibling, box.firstElementChild] as HTMLElement[]) {
        Object.assign(copy, props);
        await waitFor(() => expect(parts(copy)).toEqual(drawn));
        await frames(6);
        await expect(parts(copy)).toEqual(drawn);
      }
    }
  }
};
