import type { ApplicationRef, Type, WritableSignal } from "@angular/core";
import { expect, waitFor } from "storybook/test";
import { openFreshPage } from "./fresh-page";
import type { AngularPage } from "./fresh-page-angular";
import {
  casesPage,
  type HydrationNode,
  structures,
  WITH_CONTENT,
  WITHOUT_CONTENT,
  wrappersIn
} from "./hydration-cases";

// Hidratação dos wrappers Angular: o HTML do servidor já está na tela quando o Angular assume a página, e ele procura
// cada nó no lugar em que o servidor o deixou. Um nó que o elemento criou no meio do caminho o faz parar com o NG0500.
const meta = {
  title: "Integration/Hydration Angular",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

/** Os casos com conteúdo do app, menos o `ArkDeferHydration`, que só existe em React e Vue. */
const { deferHydration: _, ...CONTENT } = WITH_CONTENT;

type Page = Window & typeof globalThis & AngularPage;
type ServerPage = { html: string; state: string };
/** Os membros do componente raiz, criados no contexto de injeção dele. */
type Setup = (core: AngularPage["core"]) => Record<string, unknown>;

// Pela variável, e não direto no `new URL`: escrito ali, o build do Storybook publicaria o .ts como um arquivo solto.
const ANGULAR_PAGE = "./fresh-page-angular.ts";

const openPage = (parent: HTMLElement): Promise<Page> =>
  openFreshPage<AngularPage>(parent, new URL(ANGULAR_PAGE, import.meta.url));

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).slice(1);
const camel = (name: string): string => name.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());

/** O caso como template: `["ArkInput", { label: "Nome" }]` vira `<ark-input-wrapper [label]='"Nome"'>`. */
function templateOf(node: HydrationNode): string {
  if (typeof node === "string") return node.replace("@", "&#64;");
  const [name, props = {}, children = []] = node;
  const isWrapper = name.startsWith("Ark");
  const tag = isWrapper ? `${kebab(name)}-wrapper` : name;
  const attrs = Object.entries(props).map(([key, value]) =>
    isWrapper ? ` [${camel(key)}]='${JSON.stringify(value)}'` : ` ${key}="${value}"`
  );
  return `<${tag}${attrs.join("")}>${children.map(templateOf).join("")}</${tag}>`;
}

/** O componente raiz do app, com todos os wrappers da entrada à disposição do template. */
function createRoot({ core, wrappers }: Page, template: string, setup?: Setup): Type<unknown> {
  class Root {
    constructor() {
      Object.assign(this, setup?.(core));
    }
  }
  const imports = Object.values(wrappers).filter((value) => typeof value === "function" && "ɵcmp" in value);
  return core.Component({ selector: "app-root", imports: imports as Type<unknown>[], template })(Root);
}

/** O que o servidor mandaria: o app renderizado sem `customElements`, com a anotação que o `renderApplication` faz. */
async function renderOnServer(parent: HTMLElement, template: string, setup?: Setup): Promise<ServerPage> {
  const page = await openPage(parent);
  Object.defineProperty(page, "customElements", { value: undefined, configurable: true });
  const { app } = await openApp(page, template, null, setup);
  await app.whenStable();
  page.core.ɵannotateForHydration(app, page.document);
  return { html: page.document.body.innerHTML, state: app.injector.get(page.core.TransferState).toJson() };
}

/** Sobe o app na página, assumindo o HTML do servidor quando ele vem; devolve também o que o console recebeu. */
async function openApp(page: Page, template: string, server: ServerPage | null, setup?: Setup) {
  const { browser, core, document } = page;
  document.body.innerHTML = server ? `<!--nghm-->${server.html}` : "<app-root></app-root>";
  if (server) {
    const script = document.createElement("script");
    script.id = "ng-state";
    script.type = "application/json";
    script.textContent = server.state;
    document.body.append(script);
  }
  const problems: string[] = [];
  const { console } = page as unknown as { console: Console };
  for (const level of ["warn", "error"] as const) {
    console[level] = (...args: unknown[]) => problems.push(args.join(" "));
  }
  const fromServer = [...document.querySelectorAll("app-root *")];
  const app: ApplicationRef = await browser.bootstrapApplication(createRoot(page, template, setup), {
    providers: [core.provideZonelessChangeDetection(), ...(server ? [browser.provideClientHydration()] : [])]
  });
  return { app, problems, fromServer };
}

// No cliente o Angular põe o conteúdo do app depois dos nós do elemento, e na página hidratada ele já estava lá. A posição
// na tela vem do `order` do CSS, então aqui contam os nós de cada caso, e não a ordem entre irmãos.
const nodesOf = (cases: Record<string, string>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(cases).map(([name, structure]) => [
      name,
      structure
        .split(/[ ()]+/)
        .sort()
        .join(" ")
    ])
  );

export const KeepsTheServerHtml = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const node = casesPage({ ...WITHOUT_CONTENT, ...CONTENT });
    const template = templateOf(node);
    const server = await renderOnServer(canvasElement, template);
    const page = await openPage(canvasElement);
    // Nenhum wrapper da entrada fica sem caso.
    const exported = Object.keys(page.wrappers).filter((name) => /^Ark.+Component$/.test(name));
    const used = new Set(wrappersIn(node).map((name) => `${name}Component`));
    await expect(exported.filter((name) => !used.has(name))).toEqual([]);
    await expect(page.customElements.get("ark-input")).toBeUndefined();

    const { app, problems, fromServer } = await openApp(page, template, server);
    await app.whenStable();
    await expect(page.customElements.get("ark-tree")).toBeDefined();
    const hydrated = await structures(page.document);
    await expect(problems).toEqual([]);
    await expect(fromServer.filter((element) => !element.isConnected).map((element) => element.outerHTML)).toEqual([]);

    // A mesma página montada só no cliente, que é o que quem chega por navegação vê.
    app.destroy();
    const client = await openApp(page, template, null);
    await client.app.whenStable();
    await expect(nodesOf(hydrated)).toEqual(nodesOf(await structures(page.document)));
  }
};

// O corpo de um app com rotas: a casca hidrata no primeiro render, e a rota (carregada à parte) depois dele.
const ROUTED_APP = `
  <ark-card-wrapper heading="Resumo"><p>texto</p></ark-card-wrapper>
  <ark-input-wrapper label="Busca" name="busca"></ark-input-wrapper>
  @if (arrived()) {
    <ark-card-wrapper heading="Depois">
      <button type="button" id="count" (click)="count()">cliques: {{ clicks() }}</button>
    </ark-card-wrapper>
    <ark-input-wrapper label="Nome" name="nome"></ark-input-wrapper>
  }`;

const routedApp =
  (arrived: boolean): Setup =>
  (core) => {
    const clicks = core.signal(0);
    // A navegação em andamento mantém o app instável, e o Angular guarda o HTML do trecho que falta.
    const done = arrived ? () => {} : core.inject(core.PendingTasks).add();
    return { arrived: core.signal(arrived), clicks, count: () => clicks.update((total) => total + 1), done };
  };

function arrive(app: ApplicationRef): Promise<void> {
  const root = app.components[0].instance as { arrived: WritableSignal<boolean>; done: () => void };
  root.arrived.set(true);
  root.done();
  return app.whenStable();
}

/** O clique no conteúdo do cartão da rota chega ao app, e o cartão tem o que o elemento monta. */
async function expectLiveCard({ document }: Page, app: ApplicationRef): Promise<void> {
  const count = document.querySelectorAll<HTMLElement>("#count");
  await expect(count.length).toBe(1);
  count[0].click();
  await app.whenStable();
  await expect(count[0].textContent).toBe("cliques: 1");
  const card = count[0].closest("ark-card") as HTMLElement;
  await expect(card.querySelector('[data-ark="card-heading"]')).toHaveTextContent("Depois");
}

// Os elementos esperam a rota: registrados logo depois do primeiro render, ela seria refeita inteira no cliente.
export const WaitsForTheRoute = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const server = await renderOnServer(canvasElement, ROUTED_APP, routedApp(true));
    const page = await openPage(canvasElement);
    const { app, problems, fromServer } = await openApp(page, ROUTED_APP, server, routedApp(false));
    await new Promise((resolve) => page.requestAnimationFrame(resolve));
    await expect(page.customElements.get("ark-card")).toBeUndefined();

    await arrive(app);
    await waitFor(() => expect(page.document.querySelector('ark-input[name="nome"] input')).not.toBeNull());
    await expect(problems).toEqual([]);
    await expect(fromServer.filter((element) => !element.isConnected).map((element) => element.outerHTML)).toEqual([]);
    await expectLiveCard(page, app);
  }
};

// Uma rota que passa do teto da espera, ou um `@defer` que hidrata mais tarde, encontra os elementos registrados. O
// wrapper com conteúdo é refeito no cliente; o campo vazio continua o mesmo, com o que a pessoa digitou.
export const LatePartKeepsWorking = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const server = await renderOnServer(canvasElement, ROUTED_APP, routedApp(true));
    const page = await openPage(canvasElement);
    const { app, problems } = await openApp(page, ROUTED_APP, server, routedApp(false));
    const field = () => page.document.querySelector('ark-input[name="nome"] input') as HTMLInputElement;
    await waitFor(() => expect(field()).not.toBeNull(), { timeout: 5000 });
    const input = field();
    input.value = "Bia";
    input.dispatchEvent(new page.Event("input", { bubbles: true }));

    await arrive(app);
    await expect(problems).toEqual([]);
    await expect(field()).toBe(input);
    await expect(input.value).toBe("Bia");
    await expectLiveCard(page, app);
  }
};

const FIELDS_APP = `
  <ark-input-wrapper label="Nome" name="nome" [value]="'Ana'"></ark-input-wrapper>
  <ark-input-wrapper label="Senha" name="senha" type="password" [value]="'S3nha'"></ark-input-wrapper>
  @if (arrived()) {
    <ark-input-wrapper label="Cidade" name="cidade" [value]="'Recife'"></ark-input-wrapper>
    <ark-input-wrapper label="Chave" name="chave" type="password" [value]="'Ch4ve'"></ark-input-wrapper>
  }`;

// O valor com que o campo abre vem no HTML do servidor, e o que a pessoa digitou antes de o Angular assumir aquela parte
// da página fica. Uma senha que já está no estado não aparece no HTML, nem no do servidor: ela chega ao campo no
// navegador.
export const FieldValues = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const server = await renderOnServer(canvasElement, FIELDS_APP, routedApp(true));
    await expect(server.html).toContain('value="Ana"');
    await expect(server.html).toContain('value="Recife"');
    await expect(server.html).not.toMatch(/S3nha|Ch4ve/);

    const page = await openPage(canvasElement);
    const { app, problems } = await openApp(page, FIELDS_APP, server, routedApp(false));
    const field = (name: string) =>
      page.document.querySelector(`ark-input[name="${name}"] input`) as HTMLInputElement | null;
    await waitFor(() => expect(field("cidade")?.value).toBe("Recife"), { timeout: 5000 });
    await expect(field("nome")?.value).toBe("Ana");
    await expect(field("senha")?.value).toBe("S3nha");
    const city = field("cidade") as HTMLInputElement;
    city.value = "Olinda";
    city.dispatchEvent(new page.Event("input", { bubbles: true }));

    await arrive(app);
    await expect(field("cidade")).toBe(city);
    await expect(city.value).toBe("Olinda");
    await expect(field("chave")?.value).toBe("Ch4ve");
    await expect(page.document.body.innerHTML).not.toMatch(/S3nha|Ch4ve/);
    await expect(problems).toEqual([]);
  }
};

// Na página hidratada o Angular já escuta o elemento quando ele é registrado, então quem para um evento no host chega
// depois dele. Cada ação continua valendo um evento.
export const EachActionOnce = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const template = `
      <ark-tabs-wrapper value="a" label="Abas" (changed)="heard('tabs')">
        <ark-tab-wrapper value="a">A</ark-tab-wrapper><ark-tab-wrapper value="b">B</ark-tab-wrapper>
      </ark-tabs-wrapper>
      <ark-toggle-group-wrapper value="a" (changed)="heard('toggle-group')">
        <ark-toggle-wrapper value="a">A</ark-toggle-wrapper><ark-toggle-wrapper value="b">B</ark-toggle-wrapper>
      </ark-toggle-group-wrapper>
      <ark-radio-group-wrapper value="a" label="Plano" (changed)="heard('radio-group')">
        <ark-radio-wrapper value="a">A</ark-radio-wrapper><ark-radio-wrapper value="b">B</ark-radio-wrapper>
      </ark-radio-group-wrapper>
      <ark-checkbox-wrapper (changed)="heard('checkbox')">Aceito</ark-checkbox-wrapper>
      <ark-menu-wrapper (arkSelect)="heard('menu')">
        <ark-menu-item-wrapper value="a">Item</ark-menu-item-wrapper>
      </ark-menu-wrapper>
      <ark-kv-editor-wrapper [rows]="rows" (changed)="heard('kv-editor')"></ark-kv-editor-wrapper>`;
    const seen: string[] = [];
    const setup: Setup = () => ({ rows: [{ key: "a", value: "1" }], heard: (name: string) => seen.push(name) });
    const server = await renderOnServer(canvasElement, template, setup);
    const page = await openPage(canvasElement);
    const { app, problems } = await openApp(page, template, server, setup);
    await app.whenStable();
    const find = (selector: string) => page.document.querySelector(selector) as HTMLElement;
    await waitFor(() => expect(find("ark-kv-editor input")).not.toBeNull());

    find('ark-tab[value="b"]').click();
    find('ark-toggle[value="b"]').click();
    find('ark-radio[value="b"] [role="radio"], ark-radio[value="b"] input').click();
    find('ark-checkbox [role="checkbox"], ark-checkbox input').click();
    find("ark-menu-item").click();
    const field = find("ark-kv-editor input") as HTMLInputElement;
    field.value = "chave";
    field.dispatchEvent(new page.Event("input", { bubbles: true }));
    field.dispatchEvent(new page.Event("change", { bubbles: true }));
    await expect(seen).toEqual(["tabs", "toggle-group", "radio-group", "checkbox", "menu", "kv-editor"]);
    await expect(problems).toEqual([]);
  }
};
