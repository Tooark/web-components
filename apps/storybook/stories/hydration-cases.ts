// Casos dos testes de hidratação: os wrappers da entrada `elements`, com props e conteúdo de uso comum, escritos uma vez
// para os frameworks que montam por função (Vue e React). Um componente novo entra aqui: o teste confere que nenhum
// wrapper ficou de fora.

/** Nó de um caso: um texto, ou [wrapper ou tag, props, filhos]. */
export type HydrationNode = string | [name: string, props?: Record<string, unknown>, children?: HydrationNode[]];

const PLANS = [
  { value: "a", label: "Plano A" },
  { value: "b", label: "Plano B" }
];

/** Usos sem conteúdo do app: o elemento desenha tudo o que aparece dentro dele. */
export const WITHOUT_CONTENT: Record<string, HydrationNode> = {
  alertHeading: ["ArkAlert", { heading: "Aviso" }],
  avatar: ["ArkAvatar", { name: "Ana Silva" }],
  calendar: ["ArkCalendar", { value: "2026-12-25" }],
  clock: ["ArkClock", { value: "10:30" }],
  checkboxOfARow: ["ArkCheckbox", { "aria-label": "Selecionar" }],
  codeBlock: ["ArkCodeBlock", { code: "const a = 1;", language: "js", filename: "a.js", copy: true }],
  colorSwatches: ["ArkColorSwatches", { label: "Cor", colors: [{ name: "Vermelho", value: "#ff0000" }] }],
  combobox: ["ArkCombobox", { label: "Cidade", options: PLANS, value: "b" }],
  commandPalette: ["ArkCommandPalette", { label: "Comandos", placeholder: "Buscar" }],
  copyIcon: ["ArkCopyButton", { value: "abc", "aria-label": "Copiar" }],
  dataView: [
    "ArkDataView",
    { rows: [{ id: 1, nome: "Ana" }], columns: [{ key: "nome", label: "Nome" }], pageSize: 10, searchable: true }
  ],
  datepicker: ["ArkDatepicker", { label: "Data", value: "2026-12-25" }],
  empty: ["ArkEmpty", { heading: "Nada aqui", description: "Crie um item" }],
  fileInput: ["ArkFileInput", { label: "Arquivo", name: "arquivo" }],
  input: ["ArkInput", { label: "Nome", name: "nome" }],
  kvEditor: ["ArkKvEditor", { rows: [{ key: "a", value: "1" }] }],
  mark: ["ArkMark", { shape: "star", label: "Estrela" }],
  navWithLabels: [
    "ArkNav",
    { label: "Principal" },
    [
      ["ArkNavItem", { href: "#a", label: "Pedidos" }],
      ["ArkNavItem", { href: "#b", label: "Clientes" }]
    ]
  ],
  otpInput: ["ArkOtpInput", { label: "Código", length: 4 }],
  pagination: ["ArkPagination", { page: 1, pageSize: 10, total: 45 }],
  progress: ["ArkProgress", { value: 50, label: "Envio", showValue: true }],
  scheduler: ["ArkScheduler", { date: "2026-12-25", view: "month" }],
  select: ["ArkSelect", { label: "Plano", options: PLANS, value: "b" }],
  shapePicker: ["ArkShapePicker", { label: "Forma" }],
  skeleton: ["ArkSkeleton", { rows: 3 }],
  slider: ["ArkSlider", { label: "Volume", value: 30 }],
  spinner: ["ArkSpinner", { label: "Carregando" }],
  statusDot: ["ArkStatusDot", { label: "Online", intent: "success" }],
  stepsWithLabels: [
    "ArkStepper",
    { value: 0, label: "Passos" },
    [
      ["ArkStep", { label: "Um" }],
      ["ArkStep", { label: "Dois" }]
    ]
  ],
  textarea: ["ArkTextarea", { label: "Observação", name: "obs" }],
  time: ["ArkTime", { datetime: "2026-12-25T10:00:00Z", format: "date" }],
  timelineWithHeadings: [
    "ArkTimeline",
    {},
    [
      ["ArkTimelineItem", { heading: "Criado" }],
      ["ArkTimelineItem", { heading: "Enviado" }]
    ]
  ],
  timer: ["ArkTimer", { duration: 90, label: "Prazo" }],
  toaster: ["ArkToaster"],
  treeWithLabels: [
    "ArkTree",
    { label: "Arquivos" },
    [
      ["ArkTreeItem", { value: "a", label: "a.ts" }],
      ["ArkTreeItem", { value: "b", label: "b.ts" }]
    ]
  ]
};

/** Elementos com conteúdo do app, que convive no host com os nós que o elemento cria. */
export const WITH_CONTENT: Record<string, HydrationNode> = {
  accordion: [
    "ArkAccordion",
    {},
    [
      ["ArkAccordionItem", { heading: "Seção A", open: true }, [["p", {}, ["corpo a"]]]],
      ["ArkAccordionItem", { heading: "Seção B" }, [["p", {}, ["corpo b"]]]]
    ]
  ],
  alert: ["ArkAlert", { heading: "Aviso", dismissible: true }, [["p", {}, ["Texto do aviso"]]]],
  badge: ["ArkBadge", { removable: true }, ["Novo"]],
  breadcrumb: [
    "ArkBreadcrumb",
    { label: "Trilha" },
    [
      ["ArkBreadcrumbItem", { href: "#a" }, ["Início"]],
      ["ArkBreadcrumbItem", { current: true }, ["Aqui"]]
    ]
  ],
  button: ["ArkButton", {}, ["Salvar"]],
  buttonGroup: [
    "ArkButtonGroup",
    { label: "Ações" },
    [
      ["ArkButton", {}, ["Um"]],
      ["ArkButton", { loading: true }, ["Dois"]]
    ]
  ],
  card: ["ArkCard", { heading: "Título" }, [["p", {}, ["corpo"]]]],
  carousel: [
    "ArkCarousel",
    {},
    [
      ["div", {}, ["slide 1"]],
      ["div", {}, ["slide 2"]],
      ["div", {}, ["slide 3"]]
    ]
  ],
  checkbox: ["ArkCheckbox", { name: "aceite", helper: "Leia antes" }, ["Aceito"]],
  commandItems: [
    "ArkCommandPalette",
    { label: "Comandos" },
    [
      ["ArkCommandItem", { value: "a", group: "Arquivo" }, ["Abrir"]],
      ["ArkCommandItem", { value: "b" }, ["Salvar"]]
    ]
  ],
  copyButton: ["ArkCopyButton", { value: "abc" }, ["Copiar"]],
  deferHydration: ["ArkDeferHydration", {}, [["ArkCard", { heading: "Título" }, [["p", {}, ["corpo"]]]]]],
  dialog: ["ArkDialog", { label: "Editar" }, [["div", {}, ["corpo"]]]],
  drawer: ["ArkDrawer", { label: "Filtros" }, [["div", {}, ["corpo"]]]],
  inputWithPrefix: ["ArkInput", { label: "Usuário", name: "usuario" }, [["span", { slot: "prefix" }, ["@"]]]],
  kbd: ["ArkKbd", {}, ["Ctrl"]],
  menu: [
    "ArkMenu",
    {},
    [
      [
        "ArkMenuGroup",
        { label: "Grupo" },
        [
          ["ArkMenuItem", { value: "a", checked: true }, ["Item A"]],
          ["ArkMenuItem", { value: "b" }, ["Item B"]]
        ]
      ]
    ]
  ],
  nav: [
    "ArkNav",
    { label: "Principal", collapsible: true },
    [
      [
        "ArkNavGroup",
        { label: "Projetos", expandable: true, open: true },
        [
          ["ArkNavItem", { href: "#a", label: "Pedidos" }, [["span", { slot: "trailing" }, ["3 itens com erro"]]]],
          ["ArkNavItem", { href: "#b", label: "Clientes" }]
        ]
      ]
    ]
  ],
  popover: ["ArkPopover", { label: "Detalhes" }, [["p", {}, ["corpo"]]]],
  radioGroup: [
    "ArkRadioGroup",
    { label: "Plano", helper: "Escolha um", name: "plano", value: "a" },
    [
      ["ArkRadio", { value: "a" }, ["Plano A"]],
      ["ArkRadio", { value: "b", label: "Plano B" }]
    ]
  ],
  splitPane: [
    "ArkSplitPane",
    {},
    [
      ["div", {}, ["painel 1"]],
      ["div", {}, ["painel 2"]]
    ]
  ],
  stepper: [
    "ArkStepper",
    { value: 0, controls: true, label: "Passos" },
    [
      ["ArkStep", { label: "Um" }, [["p", {}, ["conteúdo 1"]]]],
      ["ArkStep", { label: "Dois" }, [["p", {}, ["conteúdo 2"]]]]
    ]
  ],
  switch: ["ArkSwitch", { helper: "Por e-mail" }, ["Notificar"]],
  tabs: [
    "div",
    {},
    [
      [
        "ArkTabs",
        { value: "a", variant: "editor", label: "Arquivos" },
        [
          ["ArkTab", { value: "a", closable: true, dirty: true }, ["a.ts"]],
          ["ArkTab", { value: "b", closable: true }, ["b.ts"]]
        ]
      ],
      ["ArkTabPanel", { value: "a" }, ["painel a"]],
      ["ArkTabPanel", { value: "b" }, ["painel b"]]
    ]
  ],
  timeline: [
    "ArkTimeline",
    {},
    [
      ["ArkTimelineItem", { heading: "Criado", datetime: "2026-12-25" }, ["texto"]],
      ["ArkTimelineItem", { heading: "Enviado" }]
    ]
  ],
  toggleGroup: [
    "ArkToggleGroup",
    { value: "b" },
    [
      ["ArkToggle", { value: "a" }, ["A"]],
      ["ArkToggle", { value: "b" }, ["B"]]
    ]
  ],
  tooltip: ["ArkTooltip", { content: "Dica" }, [["button", { type: "button" }, ["Alvo"]]]],
  tree: [
    "ArkTree",
    { label: "Arquivos", selection: "single", value: "b" },
    [
      [
        "ArkTreeItem",
        { value: "a", label: "Pasta", expanded: true },
        [["ArkTreeItem", { value: "b", label: "arquivo.ts" }]]
      ]
    ]
  ]
};

/** Um card com um campo do pacote e um nativo, para o teste do que a pessoa digita antes da hidratação. */
export const FORM_CARD: HydrationNode = [
  "ArkCard",
  { heading: "Dados" },
  [
    ["ArkInput", { label: "Nome", name: "nome" }],
    ["input", { name: "apelido", "aria-label": "Apelido" }]
  ]
];

/** Uma página com todos os casos, cada um num `<section data-case>`. */
export function casesPage(cases: Record<string, HydrationNode>): HydrationNode {
  return ["main", {}, Object.entries(cases).map(([name, node]) => ["section", { "data-case": name }, [node]])];
}

/** Os wrappers citados num nó e nos filhos dele. */
export function wrappersIn(node: HydrationNode): string[] {
  if (typeof node === "string") return [];
  const [name, , children = []] = node;
  return [...(name.startsWith("Ark") ? [name] : []), ...children.flatMap(wrappersIn)];
}

/**
 * Monta um caso sem framework: cada wrapper vira a tag dele, e cada prop, um atributo (uma lista vai em JSON). Os nós
 * criados aqui, que num app seriam dele, entram em `app`; o resto quem cria é a biblioteca.
 */
export function mountCase(node: HydrationNode, app = new Set<Node>()): Node {
  if (typeof node === "string") return document.createTextNode(node);
  const [name, props = {}, children = []] = node;
  const kebab = (text: string): string => text.replace(/(?!^)[A-Z]/g, "-$&").toLowerCase();
  const el = document.createElement(kebab(name));
  app.add(el);
  for (const [prop, value] of Object.entries(props)) {
    if (value === false) continue;
    const text = typeof value === "object" ? JSON.stringify(value) : String(value);
    el.setAttribute(kebab(prop), value === true ? "" : text);
  }
  el.append(...children.map((child) => mountCase(child, app)));
  return el;
}

// Tags, papéis e textos, na ordem: o que se compara entre a página hidratada e a montada só no cliente. Atributos ficam
// de fora (ids gerados mudam a cada montagem) e um <svg> conta como uma coisa só.
function structureOf(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? "").trim();
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const element = node as Element;
  const role = element.getAttribute("role");
  const name = role ? `${element.localName}[${role}]` : element.localName;
  if (name === "svg") return name;
  const children = [...element.childNodes].map(structureOf).filter(Boolean);
  return children.length > 0 ? `${name}(${children.join(" ")})` : name;
}

/** A estrutura de cada caso da página, depois que ela para de mudar (alguns nós só saem após o layout). */
export async function structures(container: ParentNode): Promise<Record<string, string>> {
  const read = () =>
    Object.fromEntries(
      [...container.querySelectorAll<HTMLElement>("[data-case]")].map((section) => [
        section.dataset.case ?? "",
        structureOf(section)
      ])
    );
  let last = "";
  for (let still = 0, frame = 0; still < 6 && frame < 180; frame++) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const now = JSON.stringify(read());
    still = now === last ? still + 1 : 0;
    last = now;
  }
  return read();
}
