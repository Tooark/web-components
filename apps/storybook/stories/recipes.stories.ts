/// <reference types="vite/client" />
import * as core from "@tooark/core";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import readmeEn from "../../../README.md?raw";
import readmePt from "../../../README.pt-BR.md?raw";
import { colorContrast, textContrast } from "./contrast";

// As receitas do README rodam aqui como estão na página: cada story lê o HTML, o CSS e o JS da sua nos dois READMEs,
// monta e confere o que o texto promete. De fora só vêm as reticências, as imagens e os nomes que a receita deixa com o
// app. Receita nova: escreva nos dois READMEs, na mesma posição, e acrescente a story dela aqui.
const meta = {
  title: "Core/Recipes",
  // Só testes: rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "fullscreen" }
};

export default meta;

type Block = { language: string; code: string };
type Recipe = { title: string; blocks: Block[] };
type Language = "en" | "pt";

/** As receitas de um README, na ordem da página: o título em negrito e os blocos de código de cada uma. */
function recipesOf(readme: string, heading: string): Recipe[] {
  const section = readme.replaceAll("\r\n", "\n").split(`\n### ${heading}\n`)[1]?.split("\n### ")[0] ?? "";
  const texts = section.split(/\n(?=\*\*)/).slice(1);
  return texts.map((text) => ({
    title: text.slice(2, text.indexOf("**", 2)),
    blocks: [...text.matchAll(/```(\w+)\n([\s\S]*?)```/g)].map(([, language, code]) => ({ language, code }))
  }));
}

const RECIPES: Record<Language, Recipe[]> = {
  en: recipesOf(readmeEn, "Recipes"),
  pt: recipesOf(readmePt, "Receitas")
};

type Page = {
  /** O texto da língua montada. */
  t: (en: string, pt: string) => string;
  /** Monta o CSS e o HTML da receita e devolve a raiz; `edit` preenche o que ela deixa com o app. */
  mount: (edit?: (html: string) => string) => HTMLElement;
  /** Roda o JS da receita com os nomes que ela deixa com o app; devolve os dela citados em `returned`. */
  run: (names?: Record<string, unknown>, returned?: string[]) => Record<string, unknown>;
};

/** Títulos das receitas com story, na ordem deste arquivo. */
const covered: string[] = [];

// Uma story por receita, a mesma conferência nas duas línguas. A última fica montada para o axe. `uses` é a receita de
// que esta aproveita o CSS.
function recipe(title: string, check: (page: Page) => Promise<void>, uses?: string) {
  covered.push(title);
  return {
    render: () => document.createElement("div"),
    play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
      const indexOf = (wanted: string) => RECIPES.en.findIndex((item) => item.title === wanted);
      for (const language of ["en", "pt"] as const) {
        const { blocks } = RECIPES[language][indexOf(title)];
        const css = uses ? RECIPES[language][indexOf(uses)].blocks.filter((block) => block.language === "css") : [];
        try {
          await check(pageOf(canvasElement, [...css, ...blocks], language));
        } catch (error) {
          (error as Error).message = `[${language}] ${(error as Error).message}`;
          throw error;
        }
      }
    }
  };
}

function pageOf(canvas: HTMLElement, blocks: Block[], language: Language): Page {
  const code = (wanted: string) => blocks.flatMap((block) => (block.language === wanted ? block.code : [])).join("\n");
  return {
    t: (en, pt) => (language === "en" ? en : pt),
    mount: (edit = (html) => html) => {
      for (const region of document.querySelectorAll('[data-ark^="announcer-"]')) region.textContent = "";
      const style = document.createElement("style");
      style.textContent = code("css");
      const root = document.createElement("div");
      canvas.replaceChildren(style, root);
      root.innerHTML = edit(code("html"));
      return root;
    },
    run: (names = {}, returned = []) => {
      // O import vira parâmetro: um nome que o core não exporta, ou que a receita usa sem importar, falha aqui.
      const imported: Record<string, unknown> = {};
      const js = code("js").replace(/^import \{ (.+) \} from "@tooark\/core";$/gm, (_, list: string) => {
        for (const name of list.split(", ")) imported[name] = (core as Record<string, unknown>)[name];
        return "";
      });
      const scope = { ...imported, ...names };
      const body = `"use strict";\n${js}\nreturn { ${returned.join(", ")} };`;
      return new Function(...Object.keys(scope), body)(...Object.values(scope));
    }
  };
}

/** O que o `announce()` disse por último nessa urgência. */
const spoken = (politeness = "polite"): string =>
  document.querySelector(`[data-ark="announcer-${politeness}"]`)?.textContent ?? "";

const width = (el: Element): number => el.getBoundingClientRect().width;

/** O retângulo do texto de um elemento, sem o espaçamento dele. */
function textBox(el: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
}

// --- Conteúdo ---

export const WasThisHelpful = recipe('"Was this helpful?"', async ({ mount, run, t }) => {
  const root = mount();
  const [yes, no] = within(root).getAllByRole("button");
  const group = within(root).getByRole("group", { name: t("Was this page helpful?", "Esta página ajudou?") });
  await expect(group).toContainElement(yes);
  await expect(yes).toHaveAccessibleName(t("Yes, it helped", "Sim, ajudou"));
  await expect(no).toHaveAccessibleName(t("No, it did not help", "Não ajudou"));

  await userEvent.tab();
  await expect(yes).toHaveFocus();
  await userEvent.keyboard(" ");
  const { outlineStyle, outlineColor } = getComputedStyle(yes);
  await expect(outlineStyle).toBe("solid");
  await expect(colorContrast(outlineColor, yes)).toBeGreaterThanOrEqual(3);
  await expect(getComputedStyle(no).outlineStyle).toBe("none");
  await userEvent.keyboard(" ");
  await expect(getComputedStyle(yes).outlineStyle).toBe("none");

  const sendFeedback = fn();
  run({ sendFeedback });
  await userEvent.click(yes);
  await userEvent.click(no);
  await userEvent.click(no);
  await expect(sendFeedback.mock.calls).toEqual([[t("yes", "sim")], [t("no", "nao")], [""]]);
});

export const StatTile = recipe("A stat tile", async ({ mount, t }) => {
  const root = mount();
  const cards = [...root.querySelectorAll("ark-card")];
  await expect(cards.length).toBe(2);
  within(cards[0]).getByRole("heading", { level: 3, name: t("Requests", "Requisições") });
  within(cards[1]).getByRole("heading", { level: 3, name: t("Failures", "Falhas") });

  // Cartões largos: o selo tem a largura do texto, e não vira uma barra na do cartão.
  root.style.width = "60rem";
  for (const card of cards) await expect(width(card.querySelector("ark-badge")!)).toBeLessThan(width(card) / 1.5);
  // Nos de 12rem, a largura mínima, o texto quebra dentro do selo; numa coluna menor ainda, o cartão encolhe com ela.
  for (const column of ["25rem", "10rem"]) {
    root.style.width = column;
    for (const card of cards) {
      const text = textBox(card.querySelector("ark-badge")!);
      const box = card.getBoundingClientRect();
      await expect(text.left).toBeGreaterThan(box.left);
      await expect(text.right).toBeLessThan(box.right);
      await expect(box.right).toBeLessThanOrEqual(root.getBoundingClientRect().right + 0.5);
    }
  }
});

export const QueryStates = recipe("Loading, empty, no access and error", async ({ mount, run, t }) => {
  const root = mount();
  let answer: (response: Response | Error) => void = () => {};
  const fetch = fn(
    () =>
      new Promise((resolve, reject) => {
        answer = (response) => (response instanceof Response ? resolve(response) : reject(response));
      })
  );
  const drawOrders = (list: string[]) => document.createTextNode(list.join(", "));
  const { load } = run({ fetch, drawOrders }, ["load"]) as { load: () => void };
  const region = within(root).getByRole("region", { name: t("Orders", "Pedidos") });
  const loading = t("Loading the orders", "Carregando os pedidos");
  await expect(within(region).getByRole("status", { name: loading })).toBeVisible();

  // O erro já é um aviso, e o botão dele sai da página sem o foco cair no body.
  for (const failure of [new TypeError("offline"), new Response("", { status: 500 })]) {
    answer(failure);
    const alert = await within(region).findByRole("alert");
    await expect(alert).toHaveTextContent(t("The orders did not load", "Os pedidos não carregaram"));
    within(alert)
      .getByRole("button", { name: t("Try again", "Tentar de novo") })
      .focus();
    await userEvent.keyboard("{Enter}");
    await expect(region).toHaveFocus();
    await expect(within(region).getByRole("status", { name: loading })).toBeVisible();
  }
  answer(new Response('["A1","A2"]'));
  await waitFor(() => expect(region).toHaveTextContent("A1, A2"));
  await expect(fetch).toHaveBeenCalledTimes(3);

  // O ark-empty não tem papel nem região viva: quem fala é o anúncio do título.
  const silent: Array<[Response, string]> = [
    [new Response("[]"), t("No orders yet", "Nenhum pedido ainda")],
    [new Response("", { status: 403 }), t("You cannot see the orders", "Você não pode ver os pedidos")]
  ];
  for (const [response, heading] of silent) {
    load();
    answer(response);
    await waitFor(() => expect(within(region).getByRole("heading", { name: heading })).toBeVisible());
    await waitFor(() => expect(spoken()).toBe(heading));
  }
});

export const ReorderFields = recipe("Reorder a list of fields", async ({ mount, run, t }) => {
  const root = mount();
  const save = fn();
  run({ save });
  const texts = () => new FormData(root.querySelector("form")!).getAll("step");
  const [first, second] = texts();
  // Procurada a cada vez: uma mudança de ordem desenha outra lista.
  const list = () => within(within(root).getByRole("list", { name: t("Steps", "Passos") }));
  const field = (number: number) => list().getByRole("textbox", { name: `${t("Step", "Passo")} ${number}` });
  const [top, bottom] = list()
    .getAllByRole("listitem")
    .map((card) => card.getBoundingClientRect());
  await expect(bottom.top).toBeGreaterThanOrEqual(top.bottom);

  // Digitar não redesenha os cards: o foco fica no campo até a última letra.
  const moved = field(2);
  await userEvent.type(moved, " now");
  await expect(moved).toHaveFocus();
  await expect(moved).toHaveValue(`${second} now`);

  // Movido, o campo é o mesmo, com o número do lugar novo, e o foco está na alça dele, que diz o texto digitado.
  list().getAllByRole("button")[1].focus();
  await userEvent.keyboard("{ArrowUp}");
  await expect(texts()).toEqual([`${second} now`, first]);
  await expect(field(1)).toBe(moved);
  await expect(moved.closest("li")).toContainElement(document.activeElement as HTMLElement);
  await expect(document.activeElement).toHaveAccessibleName(`${t("Reorder", "Reordenar")} ${second} now`);
  await waitFor(() => expect(spoken()).toBe(t("Moved to position 1 of 2", "Movido para a posição 1 de 2")));
  const saved = save.mock.calls.map(([rows]) => rows.map((row: { text: string }) => row.text));
  await expect(saved).toEqual([texts()]);
});

// --- Página e navegação ---

// O elemento de cima em cada ponto dele: a navegação ocupa o mesmo canto, e o axe não acusa um link coberto.
async function isUncovered(el: Element): Promise<void> {
  const { left, top, right, bottom } = el.getBoundingClientRect();
  for (const x of [left + 2, (left + right) / 2, right - 2]) {
    for (const y of [top + 2, (top + bottom) / 2, bottom - 2]) await expect(document.elementFromPoint(x, y)).toBe(el);
  }
}

export const SkipToContent = recipe('"Skip to content"', async ({ mount, t }) => {
  const root = mount((html) =>
    html
      .replace("…", '<b slot="header">Logo</b><ark-nav-item href="#a" label="A"></ark-nav-item>')
      .replace("…", '<h1>B</h1><a id="first" href="#b">C</a>')
  );
  const link = within(root).getByRole("link", { name: t("Skip to content", "Pular para o conteúdo") });
  await expect(link.getBoundingClientRect().bottom).toBeLessThanOrEqual(0);

  await userEvent.tab();
  await expect(link).toHaveFocus();
  await isUncovered(link);

  // A página de teste tem um `<base target="_parent">`, que levaria o link para fora dela.
  link.setAttribute("target", "_self");
  const { href } = location;
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(within(root).getByRole("main")).toHaveFocus());
  await userEvent.tab();
  await expect(root.querySelector("#first")).toHaveFocus();
  history.replaceState(history.state, "", href);
});

const ICON = '<svg slot="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4h12v12H4z"></path></svg>';
const LONG_NAME = "Maria Aparecida dos Santos de Albuquerque";

type Nav = HTMLElement & { collapsed: boolean };

export const ShellOfAnApp = recipe(
  "The shell of an app",
  async ({ mount, run, t }) => {
    const open = (saved: string): HTMLElement => {
      localStorage.setItem("nav", saved);
      const wide = '<div style="height: 200vh; overflow-x: auto"><div style="width: 200vw">B</div></div>';
      const item = `<ark-nav-item href="#a" label="A">${ICON}</ark-nav-item>`;
      const root = mount((html) => html.replace("…", `<b slot="header">Logo</b>${item}`).replace("…", wide));
      run();
      return root;
    };
    const page = document.documentElement;
    try {
      const root = open("");
      const nav = root.querySelector("ark-nav") as Nav;
      await expect(nav.collapsed).toBe(false);
      await userEvent.tab();
      const link = within(root).getByRole("link", { name: t("Skip to content", "Pular para o conteúdo") });
      await expect(link).toHaveFocus();
      await isUncovered(link);

      // O que é mais largo que o conteúdo rola por dentro, e a navegação fica na tela com a página rolada.
      const main = within(root).getByRole("main").getBoundingClientRect();
      await expect(main.left).toBe(nav.getBoundingClientRect().right);
      await expect(main.right).toBe(page.clientWidth);
      await expect(page.scrollWidth).toBe(page.clientWidth);
      window.scrollTo(0, 400);
      await expect(window.scrollY).toBe(400);
      await expect(nav.getBoundingClientRect().top).toBe(0);
      await expect(nav.getBoundingClientRect().height).toBe(window.innerHeight);

      await userEvent.click(within(nav).getByRole("button", { name: t("Collapse", "Recolher") }));
      await expect(localStorage.getItem("nav")).toBe("collapsed");
      await expect((open("collapsed").querySelector("ark-nav") as Nav).collapsed).toBe(true);
    } finally {
      window.scrollTo(0, 0);
      localStorage.removeItem("nav");
    }
  },
  '"Skip to content"'
);

export const AccountMenu = recipe("An account menu in the navigation", async ({ mount, t }) => {
  const fill = (html: string) => html.replace("…", `<ark-nav-item href="#a" label="A">${ICON}</ark-nav-item>`);
  const account = t("Account of Ana Silva", "Conta de Ana Silva");
  const nav = mount(fill).querySelector("ark-nav") as Nav;
  nav.style.height = "100vh";
  const chosen = fn();
  nav.addEventListener("ark-select", (event) => chosen((event as CustomEvent<{ value: string }>).detail.value));
  const button = within(nav).getByRole("button", { name: account });
  const avatar = button.querySelector("ark-avatar")!;
  const name = button.querySelector<HTMLElement>(".account-name")!;
  const center = (el: Element) => (el.getBoundingClientRect().left + el.getBoundingClientRect().right) / 2;
  const item = (en: string, pt: string) => within(nav).getByRole("menuitem", { name: t(en, pt) });

  // Aberta, o avatar fica na coluna dos ícones, e um nome longo termina em reticências sem mudar a altura.
  await expect(Math.abs(center(avatar) - center(nav.querySelector("svg")!))).toBeLessThanOrEqual(2);
  const { offsetHeight } = button;
  name.textContent = LONG_NAME;
  await expect(button.offsetHeight).toBe(offsetHeight);
  await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
  await expect(name.getBoundingClientRect().right).toBeLessThanOrEqual(button.getBoundingClientRect().right);

  for (const collapsed of [false, true]) {
    nav.collapsed = collapsed;
    // Recolhida, sobra o avatar inteiro no meio do botão, que mantém o nome dele.
    if (collapsed) {
      await waitFor(() => expect(Math.abs(center(avatar) - center(button))).toBeLessThanOrEqual(1));
      await expect(name).not.toBeVisible();
      await expect(width(avatar)).toBeLessThanOrEqual(width(button));
    }
    await expect(button).toHaveAccessibleName(account);
    await expect(button).not.toHaveAccessibleDescription();

    button.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(item("Profile", "Perfil")).toHaveFocus());
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const menu = within(nav).getByRole("menu");
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(button.getBoundingClientRect().top);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(button).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(item("Profile", "Perfil")).toHaveFocus());
    await userEvent.keyboard("{End}{Enter}");
    await waitFor(() => expect(button).toHaveFocus());
  }
  await expect(chosen.mock.calls).toEqual([["sign-out"], ["sign-out"]]);

  // Numa navbar, sem o `direction` e com `align="end"`, como o texto diz, o menu abre para baixo e cabe na tela.
  const bar = mount((html) =>
    fill(html).replace("<ark-nav", '$& variant="navbar"').replace('direction="up"', 'align="end"')
  );
  const trigger = within(bar).getByRole("button", { name: account });
  await userEvent.click(trigger);
  const menu = (await within(bar).findByRole("menu")).getBoundingClientRect();
  await expect(menu.top).toBeGreaterThanOrEqual(trigger.getBoundingClientRect().bottom);
  await expect(menu.left).toBeGreaterThanOrEqual(0);
  await expect(menu.right).toBeLessThanOrEqual(window.innerWidth);
});

export const PageHeader = recipe("A page header", async ({ mount, t }) => {
  const root = mount((html) => `<main>${html}</main>`);
  const header = root.querySelector("header")!;
  const title = within(header).getByRole("heading", { level: 1 });
  const text = header.querySelector("p")!;
  const actions = within(header).getAllByRole("button");
  await userEvent.tab();
  await expect(within(header).getByRole("link", { name: t("Projects", "Projetos") })).toHaveFocus();
  for (const action of actions) {
    await userEvent.tab();
    await expect(action).toHaveFocus();
  }

  // Ao lado do título, com o topo alinhado, por mais longo que seja o texto; abaixo dele numa tela estreita.
  text.textContent = "Lorem ipsum dolor sit amet ".repeat(12);
  for (const [size, beside] of [["1200px", true] as const, ["620px", true] as const, ["320px", false] as const]) {
    root.style.width = size;
    const [head, action] = [title, actions[0]].map((el) => el.getBoundingClientRect());
    if (beside) {
      await expect(Math.abs(action.top - head.top)).toBeLessThanOrEqual(1);
      await expect(action.left).toBeGreaterThan(text.getBoundingClientRect().right);
    } else await expect(action.top).toBeGreaterThan(text.getBoundingClientRect().bottom);
    await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
  }

  // Com o link de voltar do texto no lugar da trilha, ele tem a largura do que diz.
  const back = t("Back to Projects", "Voltar para Projetos");
  header.querySelector("ark-breadcrumb")!.outerHTML =
    `<ark-button variant="ghost" href="/projects">${back}</ark-button>`;
  root.style.width = "1200px";
  await expect(width(within(header).getByRole("link", { name: back }))).toBeLessThan(300);
});

export const RouteChange = recipe("When the route changes", async ({ mount, run, t }) => {
  const dialog = '<ark-dialog label="A"><ark-button>B</ark-button></ark-dialog>';
  const root = mount((html) => `<a href="#a">C</a>${html.replace("…", dialog)}`);
  const location = { pathname: "/orders" };
  const { routeChanged } = run({ location }, ["routeChanged"]) as { routeChanged: () => void };
  const link = within(root).getByRole("link");
  const title = within(root).getByRole("heading", { level: 1 });
  // Tempo para o foco sair do lugar, se alguém o levasse.
  const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

  link.focus();
  routeChanged();
  await settle();
  await expect(link).toHaveFocus();

  location.pathname = "/clients";
  title.textContent = t("Clients", "Clientes");
  routeChanged();
  await settle();
  await expect(title).toHaveFocus();

  // Um diálogo que fecha no mesmo passo, antes ou depois da rota, devolve o foco a quem o abriu, e o título fica com ele.
  const overlay = root.querySelector("ark-dialog") as HTMLElement & { show(): void; close(): void };
  for (const closesFirst of [true, false]) {
    link.focus();
    overlay.show();
    await waitFor(() => expect(overlay.contains(document.activeElement)).toBe(true));
    location.pathname += "/1";
    if (closesFirst) overlay.close();
    routeChanged();
    if (!closesFirst) overlay.close();
    await settle();
    await expect(title).toHaveFocus();
  }
});

type Panel = HTMLElement & { value: string };

/** Um roteador mínimo, com uma rota que demora (`slow`) e uma navegação recusada (`refused`). */
function fakeRouter(pathname: string) {
  const listeners: Array<() => void> = [];
  const router = {
    pathname,
    mode: "now" as "now" | "slow" | "refused",
    arrive: () => {},
    subscribe: (listener: () => void) => listeners.push(listener),
    navigate: (path: string) => {
      if (router.mode === "refused") return;
      router.arrive = () => {
        router.pathname = path;
        for (const listener of listeners) listener();
      };
      if (router.mode === "now") router.arrive();
    }
  };
  return router;
}

export const TabsThatAreRoutes = recipe("Tabs that are routes", async ({ mount, run, t }) => {
  const root = mount();
  const router = fakeRouter("/users");
  const view = (path: string) => document.createTextNode(`Rota ${path}`);
  run({ router, view });
  const [users, groups] = within(root).getAllByRole("tab");
  // A aba marcada, e o painel à vista com o nome dela e o conteúdo da rota.
  const shows = async (tab: HTMLElement, path: string) => {
    await expect(within(root).getByRole("tab", { selected: true })).toBe(tab);
    const name = tab === users ? t("Users", "Usuários") : t("Groups", "Grupos");
    await expect(within(root).getByRole("tabpanel", { name })).toHaveTextContent(`Rota ${path}`);
  };
  await shows(users, "/users");
  await userEvent.click(groups);
  await shows(groups, "/groups");

  router.mode = "slow";
  await userEvent.click(users);
  await shows(groups, "/groups");
  router.arrive();
  await shows(users, "/users");

  router.mode = "refused";
  await userEvent.click(groups);
  await shows(users, "/users");

  router.mode = "now";
  router.navigate("/groups/42");
  await shows(groups, "/groups/42");
  groups.focus();
  await userEvent.keyboard("{ArrowLeft}");
  await expect(users).toHaveFocus();
  await shows(users, "/users");
});

export const RememberTheChosenTab = recipe("Remember the chosen tab", async ({ mount, run }) => {
  const open = async (saved: string | null) => {
    if (saved === null) localStorage.removeItem("lesson-tab");
    else localStorage.setItem("lesson-tab", saved);
    const root = mount();
    run();
    const panels = [...root.querySelectorAll<Panel>("ark-tab-panel")].filter((panel) => !panel.hidden);
    await expect(panels).toHaveLength(1);
    await expect(within(root).getByRole("tab", { selected: true })).toHaveAttribute("value", panels[0].value);
    return { root, value: panels[0].value };
  };
  try {
    await expect((await open(null)).value).toBe("summary");
    // Uma aba que não existe mais, com e sem aspas no valor, não deixa a página sem painel.
    await expect((await open("notes")).value).toBe("summary");
    await expect((await open('a"b')).value).toBe("summary");
    const { root, value } = await open("video");
    await expect(value).toBe("video");
    within(root).getByRole("tab", { selected: true }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(localStorage.getItem("lesson-tab")).toBe("summary");
  } finally {
    localStorage.removeItem("lesson-tab");
  }
});

// --- No celular ---

/** A tela em que a receita vale: um celular em pé, com as barras do navegador. */
const phone = {
  globals: { viewport: { value: "story" } },
  parameters: {
    viewport: { options: { story: { name: "390 × 664", styles: { width: "390px", height: "664px" } } } }
  }
};

/** Faz a consulta de mídia da receita valer, ou não, seja qual for a tela do teste. */
function forceMedia(root: HTMLElement, applies: boolean): void {
  for (const rule of (root.previousElementSibling as HTMLStyleElement).sheet!.cssRules) {
    if (rule instanceof CSSMediaRule) rule.media.mediaText = applies ? "all" : "not all";
  }
}

export const EdgesOfTheScreen = {
  ...recipe("The page and the edges of the screen", async ({ mount }) => {
    const email = "nome.completo.da.pessoa@departamento.empresa.exemplo.com.br";
    const root = mount((html) => `${html}<p>${email}</p>`);
    await expect(root.querySelector("meta")!.content).not.toMatch(/scalable|maximum/);

    // O navegador do teste não tem recorte nem barra de início: as quatro valem 0, com o nome certo do `env()` de cada
    // uma.
    const page = document.documentElement;
    const rule = (root.previousElementSibling as HTMLStyleElement).sheet!.cssRules[0] as CSSStyleRule;
    for (const side of ["top", "right", "bottom", "left"]) {
      await expect(rule.style.getPropertyValue(`--ark-safe-area-${side}`)).toBe(`env(safe-area-inset-${side})`);
      await expect(getComputedStyle(page).getPropertyValue(`--ark-safe-area-${side}`)).toBe("0px");
    }

    root.style.width = "12rem";
    await expect(textBox(root.querySelector("p")!).right).toBeLessThanOrEqual(root.getBoundingClientRect().right);
    await expect(page.scrollWidth).toBe(page.clientWidth);
  }),
  ...phone
};

export const TabBarAtTheBottom = {
  ...recipe(
    "A tab bar at the bottom",
    async ({ mount }) => {
      const items = ["A", "B", "C"]
        .map((name) => `<ark-nav-item href="#${name}">${ICON}${name}</ark-nav-item>`)
        .join("");
      const content = '<div style="height: 200vh">D</div><a id="last" href="#e">E</a>';
      const root = mount((html) => html.replace("…", items).replace("…", content).replace("…", items));
      const [column, bar] = root.querySelectorAll("ark-nav");
      const page = document.documentElement;
      const last = root.querySelector("#last")!;
      const shown = () => within(root).getAllByRole("navigation");

      try {
        await expect(shown()).toEqual([bar]);
        // Na largura toda, no pé da tela, com o fim da página acima dela. A área segura do app soma nos dois.
        for (const area of ["0px", "34px"]) {
          page.style.setProperty("--ark-safe-area-bottom", area);
          window.scrollTo(0, page.scrollHeight);
          await waitFor(() => {
            const { left, right, top, bottom } = bar.getBoundingClientRect();
            expect([left, right, bottom].map(Math.round)).toEqual([0, page.clientWidth, window.innerHeight]);
            expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(top);
          });
          const gap = window.innerHeight - bar.querySelector("ark-nav-item")!.getBoundingClientRect().bottom;
          await expect(gap).toBeGreaterThanOrEqual(Number.parseFloat(area));
        }
        await expect(page.scrollWidth).toBe(page.clientWidth);

        // Na tela larga volta a coluna, fora do recorte e da barra de início também com a página rolada.
        forceMedia(root, false);
        await expect(shown()).toEqual([column]);
        page.style.setProperty("--ark-safe-area-top", "24px");
        page.style.setProperty("--ark-safe-area-left", "47px");
        for (const top of [0, 300]) {
          window.scrollTo(0, top);
          const box = column.getBoundingClientRect();
          await expect([box.left, box.top, box.bottom].map(Math.round)).toEqual([47, 24, window.innerHeight - 34]);
        }
      } finally {
        for (const side of ["top", "bottom", "left"]) page.style.removeProperty(`--ark-safe-area-${side}`);
        window.scrollTo(0, 0);
      }
    },
    "The shell of an app"
  ),
  ...phone
};

export const FiltersInABottomDrawer = {
  ...recipe("Filters in a bottom drawer", async ({ mount, run, t }) => {
    const root = mount();
    run();
    const opener = within(root).getByRole("button", { name: t("Filters", "Filtros") });
    await userEvent.click(opener);
    const drawer = (await within(root).findByRole("dialog", { name: t("Filters", "Filtros") })) as HTMLElement & {
      close(): void;
    };
    const box = (el: Element) => el.getBoundingClientRect();
    // A entrada tem de acabar: antes do primeiro quadro dela, a gaveta já responde com o lugar em que vai parar.
    await waitFor(() => expect(drawer.getAnimations({ subtree: true }).length).toBe(0));
    await expect(box(drawer).bottom).toBeCloseTo(window.innerHeight, 0);

    // Com três opções, a altura delas, sem nada a rolar; com quarenta, 85% da tela, com o título e o botão à vista.
    await expect(box(drawer).height).toBeLessThan(window.innerHeight / 2);
    await expect(drawer.scrollHeight).toBe(drawer.clientHeight);
    const group = drawer.querySelector("ark-radio-group")!;
    for (let index = 0; index < 37; index++) {
      const radio = document.createElement("ark-radio");
      radio.setAttribute("value", `${index}`);
      radio.textContent = `${index}`;
      group.append(radio);
    }
    await waitFor(() => expect(box(drawer).height).toBeCloseTo(window.innerHeight * 0.85, 0));
    await expect(drawer.scrollHeight).toBeGreaterThan(drawer.clientHeight);
    const title = within(drawer).getByRole("heading");
    const submit = within(drawer).getByRole("button", { name: t("Show the orders", "Ver os pedidos") });
    for (const top of [0, drawer.scrollHeight]) {
      drawer.scrollTop = top;
      await expect(box(title).top).toBeGreaterThanOrEqual(box(drawer).top);
      await expect(box(submit).bottom).toBeLessThanOrEqual(window.innerHeight);
    }
    drawer.close();
    await waitFor(() => expect(opener).toHaveFocus());
  }),
  ...phone
};

export const OneMenuForEveryRow = {
  ...recipe("One menu for every row", async ({ mount, run, t }) => {
    const root = mount();
    const runAction = fn();
    run({ runAction });
    const list = root.querySelector("ark-data-view") as HTMLElement & { rows: unknown[]; resolvedView: string };
    await expect(list.resolvedView).toBe("cards");
    const button = (id: number) =>
      within(root).getByRole("button", { name: t(`Actions of Order ${id}`, `Ações do Pedido ${id}`) });
    const choose = async (id: number, action: string) => {
      await userEvent.click(button(id));
      await userEvent.click(await within(root).findByRole("menuitem", { name: action }));
      await waitFor(() => expect(button(id)).toHaveFocus());
    };
    await choose(1042, t("Edit", "Editar"));
    await choose(1043, t("Delete", "Excluir"));
    // A lista refaz os botões, e o menu continua com o da mesma linha; o segundo toque nele fecha.
    const before = button(1043);
    list.rows = [...list.rows];
    await waitFor(() => expect(button(1043)).not.toBe(before));
    await choose(1043, t("Edit", "Editar"));
    await userEvent.click(button(1043));
    await within(root).findByRole("menuitem", { name: t("Edit", "Editar") });
    await userEvent.click(button(1043));
    await waitFor(() => expect(within(root).queryByRole("menu")).toBeNull());
    await expect(runAction.mock.calls).toEqual([
      ["edit", 1042],
      ["delete", 1043],
      ["edit", 1043]
    ]);
  }),
  ...phone
};

export const TargetsForAFinger = {
  ...recipe("Targets for a finger", async ({ mount }) => {
    const root = mount(
      () => `<ark-button>A</ark-button>
        <ark-input label="B"></ark-input>
        <ark-checkbox label="C"></ark-checkbox>
        <ark-radio-group label="D"><ark-radio value="a" label="E"></ark-radio></ark-radio-group>
        <ark-switch>F</ark-switch>
        <ark-checkbox class="bare" aria-label="G"></ark-checkbox>`
    );
    const height = (selector: string) => Math.round(root.querySelector(selector)!.getBoundingClientRect().height);
    const boxes = ["ark-checkbox:not(.bare)", "ark-radio", "ark-switch"];
    const controls = ["ark-button", "input"];
    forceMedia(root, false);
    await expect(controls.map(height)).toEqual([36, 36]);
    const bare = height(".bare");
    for (const selector of boxes) await expect(height(selector), selector).toBeLessThan(30);

    forceMedia(root, true);
    await waitFor(() => expect(controls.map(height)).toEqual([44, 44]));
    await expect(height(".bare")).toBe(bare);
    for (const selector of boxes) {
      await expect(height(selector), selector).toBeGreaterThanOrEqual(44);
      // O espaço novo, em cima e embaixo do texto, também recebe o toque.
      const { left, top } = root.querySelector(selector)!.getBoundingClientRect();
      const target = document.elementFromPoint(left + 8, top + 4)!;
      await expect(target.closest(selector), selector).not.toBeNull();
      await userEvent.click(target);
      await expect(root.querySelector(selector), selector).toHaveAttribute("checked");
    }
  }),
  ...phone
};

// --- Formulários e exercícios ---

/** O pedido de rede que a receita de envio faz, conduzido pela story. */
class FakeRequest extends EventTarget {
  static sent: FakeRequest[] = [];
  readonly upload = new EventTarget();
  status = 0;
  responseText = "";
  file: File | null = null;

  open(): void {}

  send(body: FormData): void {
    this.file = body.get("file") as File;
    FakeRequest.sent.push(this);
  }

  progress(loaded: number): void {
    this.upload.dispatchEvent(new ProgressEvent("progress", { loaded, total: 200 }));
  }

  answer(status: number, responseText = ""): void {
    Object.assign(this, { status, responseText });
    this.dispatchEvent(new Event("load"));
  }
}

export const UploadOnChoose = recipe("Upload as soon as a file is chosen", async ({ mount, run, t }) => {
  FakeRequest.sent = [];
  // Num formulário, como o texto descreve: o que ele envia são os ids.
  const root = mount((html) => `<form>${html}</form>`);
  const form = root.querySelector("form")!;
  run({ XMLHttpRequest: FakeRequest });
  const picker = root.querySelector("ark-file-input") as HTMLElement & { inputElement: HTMLInputElement };
  const choose = (...names: string[]) => {
    const transfer = new DataTransfer();
    for (const name of names) transfer.items.add(new File(["x"], name));
    picker.inputElement.files = transfer.files;
    picker.inputElement.dispatchEvent(new Event("change", { bubbles: true }));
  };

  choose("a b.png", "c.png", "d.pdf");
  const refused = t("a b.png: the name cannot have spaces.", "a b.png: o nome não pode ter espaços.");
  await expect(within(picker).getByText(refused)).toBeVisible();
  await waitFor(() => expect(spoken("assertive")).toBe(refused));
  await expect(picker.inputElement.files).toHaveLength(0);
  await expect(FakeRequest.sent.map((request) => request.file?.name)).toEqual(["c.png", "d.pdf"]);

  const list = within(root).getByRole("list", { name: t("Uploads", "Envios") });
  const bar = within(list).getByRole("progressbar", { name: t("Upload of c.png", "Envio de c.png") });
  FakeRequest.sent[0].progress(50);
  await waitFor(() => expect(bar).toHaveAttribute("aria-valuenow", "25"));
  FakeRequest.sent[0].answer(201, '{"id":"id-c"}');
  FakeRequest.sent[1].answer(500);
  await waitFor(() => expect(spoken()).toBe(t("1 of 2 files sent", "1 de 2 arquivos enviados")));
  await expect(list).toHaveTextContent(t("d.pdf was not sent", "d.pdf não foi enviado"));
  await expect([...new FormData(form).entries()]).toEqual([["evidence", "id-c"]]);

  // Um arquivo que o próprio campo recusa tira a mensagem da escolha anterior.
  choose("e.txt");
  await expect(picker).not.toHaveAttribute("error-message");
  await expect(FakeRequest.sent).toHaveLength(2);
});

type Choice = HTMLElement & { value: string; checked: boolean };

const IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'/%3E";

export const PicturesToChooseFrom = recipe("Pictures to choose from", async ({ mount, t }) => {
  const root = mount((html) => `<form>${html.replace(/\/avatars\/\w+\.svg/g, IMAGE)}</form>`);
  const entries = () => [...new FormData(root.querySelector("form")!).entries()].map((entry) => entry.join("="));
  const one = within(root).getByRole("radiogroup", { name: "Avatar" });
  const several = within(root).getByRole("group", { name: t("Avatars", "Avatares") });
  for (const [grid, role] of [[one, "radio"] as const, [several, "checkbox"] as const]) {
    const [fox, owl] = within(grid)
      .getAllByRole(role)
      .map((control) => control.closest("ark-radio, ark-checkbox") as Choice);
    // Lado a lado, com a mesma altura e a imagem no tamanho dela.
    await expect(owl.offsetTop).toBe(fox.offsetTop);
    await expect(owl.offsetHeight).toBe(fox.offsetHeight);
    await expect(width(fox.querySelector("img")!)).toBe(64);
    // Sem a caixa, a borda mais grossa mostra a escolha.
    await expect(getComputedStyle(fox).borderTopWidth).toBe("3px");
    await expect(getComputedStyle(owl).borderTopWidth).toBe("1px");
  }

  await userEvent.click(within(several).getByRole("checkbox", { name: t("Owl", "Coruja") }));
  await userEvent.click(one.querySelectorAll("img")[1]);
  await expect(entries()).toEqual(["avatar=owl", "avatars=fox", "avatars=owl"]);

  // As setas andam uma a uma, e o cartão mostra o foco no lugar da caixa escondida.
  const fox = within(one).getByRole("radio", { name: t("Fox", "Raposa") });
  await userEvent.keyboard("{ArrowRight}");
  await expect(fox).toHaveFocus();
  await expect(entries()[0]).toBe("avatar=fox");
  await expect(getComputedStyle(fox.closest("ark-radio")!).outlineStyle).toBe("solid");
});

export const CorrectAndLock = recipe("Correct an answer and lock it", async ({ mount, run, t }) => {
  const root = mount();
  const form = root.querySelector("form")!;
  const group = within(root).getByRole("radiogroup", {
    name: t("What makes a subnet public?", "O que torna uma subnet pública?")
  });
  const options = [...group.querySelectorAll<Choice>("ark-radio")];
  await userEvent.click(options[0]);
  const { correct, lock } = run({}, ["correct", "lock"]) as Record<string, (...args: unknown[]) => void>;

  // A marcada errada e a certa dizem o que são em texto, na descrição do rádio; a que ninguém marcou fica como estava.
  const radios = within(group).getAllByRole("radio");
  await expect(radios[0]).toHaveAccessibleDescription(t("Wrong", "Incorreta"));
  await expect(radios[1]).toHaveAccessibleDescription(t("Right", "Correta"));
  await expect(radios[2]).not.toHaveAccessibleDescription();
  await waitFor(() => {
    // Cada uma com um fundo; a cor chega por uma transição.
    expect(new Set(options.map((option) => getComputedStyle(option).backgroundColor)).size).toBe(3);
    for (const [index, text] of [t("Wrong", "Incorreta"), t("Right", "Correta")].entries()) {
      expect(textContrast(within(options[index]).getByText(text))).toBeGreaterThanOrEqual(4.5);
    }
  });
  await waitFor(() =>
    expect(spoken()).toBe(t("Wrong. The route table decides.", "Incorreta. É a route table que decide."))
  );

  // Travado: o clique e as setas não mudam a resposta, e as opções seguem ao alcance do foco.
  await expect(group).toHaveAttribute("aria-readonly", "true");
  await userEvent.click(options[2]);
  radios[0].focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect(radios[1]).toHaveFocus();
  await userEvent.keyboard("{ArrowUp}{ArrowUp}");
  await expect(radios[2]).toHaveFocus();
  await expect(new FormData(form).get("answer")).toBe("a");

  // Várias respostas: as mesmas funções num fieldset de caixas, dentro do mesmo formulário.
  form.innerHTML = `<fieldset><legend>${t("Right answers", "Respostas certas")}</legend>${["a", "b", "c"]
    .map((value) => `<ark-checkbox variant="card" name="several" value="${value}" label="${value}"></ark-checkbox>`)
    .join("")}</fieldset>`;
  const fieldset = form.querySelector("fieldset")!;
  const boxes = within(fieldset).getAllByRole("checkbox");
  await userEvent.click(boxes[0]);
  await userEvent.click(boxes[2]);
  correct(fieldset, ["a", "b"]);
  lock(fieldset);
  const results = [...fieldset.querySelectorAll<HTMLElement>("ark-checkbox")].map((box) => box.dataset.result);
  await expect(results).toEqual(["right", "right", "wrong"]);
  await userEvent.click(boxes[1]);
  boxes[2].focus();
  await userEvent.keyboard(" ");
  await expect(new FormData(form).getAll("several")).toEqual(["a", "c"]);
  for (const box of boxes) await expect(box).toHaveAttribute("aria-readonly", "true");
});

export const GroupOfCheckboxes = recipe("A group of checkboxes", async ({ mount, run, t }) => {
  const root = mount((html) => `<form>${html}</form>`);
  run();
  const group = within(root).getByRole("group", { name: t("Right answers", "Respostas certas") });
  const hint = t("Pick two at most.", "Marque até duas.");
  const error = t("Two answers at most.", "No máximo duas respostas.");
  const right = () => new FormData(root.querySelector("form")!).getAll("right");
  // O parágrafo do erro, vazio, não soma nada à descrição (só um espaço, na conta desta biblioteca).
  const onlyHint = new RegExp(`^${hint}\\s*$`);
  await expect(group).toHaveAccessibleDescription(onlyHint);

  const boxes = within(group).getAllByRole("checkbox");
  for (const box of boxes) await userEvent.click(box);
  await expect(right()).toEqual(["a", "b"]);
  await expect(group).toHaveAccessibleDescription(`${hint} ${error}`);
  await waitFor(() => expect(spoken("assertive")).toBe(error));

  // Trocar uma pela outra volta a caber, e o erro sai.
  await userEvent.click(boxes[0]);
  await userEvent.click(boxes[2]);
  await expect(right()).toEqual(["b", "c"]);
  await expect(group).toHaveAccessibleDescription(onlyHint);
});

export const FillInTheCode = recipe("Fill in the code", async ({ mount, run, t }) => {
  const root = mount();
  run();
  const block = root.querySelector("ark-code-block")!;
  const [first, second] = within(root).getAllByRole("textbox");
  await expect(first).toHaveAccessibleName(t("Blank 1 (line 2)", "Lacuna 1 (linha 2)"));
  // A marca se distingue do código em volta, e não só pela cor.
  const mark = getComputedStyle(within(block as HTMLElement).getByText("___1"));
  await expect(mark.textDecorationLine).toBe("underline");
  await expect(textContrast(within(block as HTMLElement).getByText("___2"))).toBeGreaterThanOrEqual(4.5);

  // A resposta entra no lugar da marca como foi digitada, também com o que o replace() leria como comando.
  await userEvent.type(first, "a $& $$ b");
  await expect(first).toHaveFocus();
  await expect(block).toHaveTextContent("vpc_id = a $& $$ b");
  await expect(block).toHaveTextContent("map_public_ip_on_launch = ___2");

  await userEvent.type(second, "true{Enter}");
  await expect(first).toHaveFocus();
  await expect(first).toBeInvalid();
  await expect(first).toHaveAccessibleDescription(t("This is not the value.", "Não é esse o valor."));
  await expect(second).toBeValid();
  await waitFor(() => expect(spoken()).toBe(t("1 of 2 blanks right.", "1 de 2 lacunas certas.")));

  await userEvent.clear(first);
  await expect(block).toHaveTextContent("vpc_id = ___1");
  await userEvent.type(first, "aws_vpc.main.id{Enter}");
  await expect(first).toBeValid();
  await waitFor(() => expect(spoken()).toBe(t("2 of 2 blanks right.", "2 de 2 lacunas certas.")));
});

// --- A seção inteira ---

export const EveryRecipeHasAStory = {
  render: () => document.createElement("div"),
  play: async () => {
    await expect(RECIPES.en.map((item) => item.title)).toEqual(covered);
    const languages = (list: Recipe[]) => list.map((item) => item.blocks.map((block) => block.language).join(" "));
    await expect(languages(RECIPES.pt)).toEqual(languages(RECIPES.en));
    // Um bloco de outra linguagem ficaria no README sem rodar aqui.
    const others = languages(RECIPES.en).filter((list) => !/^(html( css)?( js)?|css)$/.test(list));
    await expect(others).toEqual([]);
  }
};
