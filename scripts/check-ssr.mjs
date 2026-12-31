// Smoke test de SSR: importa o dist de cada pacote num Node sem DOM (o que um servidor Next, Nuxt ou Angular SSR
// faz), chama os registerTooark*() e renderiza os wrappers React e Vue para string. Falha se um import lançar, se o
// registro não for no-op no servidor ou se o HTML não trouxer as tags ark-*.
// Uso: node scripts/check-ssr.mjs   (depois do pnpm -r build)

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packagesDir = path.join(rootDir, "packages");
let failed = false;

if (typeof HTMLElement !== "undefined" || typeof customElements !== "undefined") {
  console.error("check-ssr: rode num Node puro, sem DOM");
  process.exit(1);
}

async function check(label, run) {
  try {
    await run();
    console.log(`ok     ${label}`);
  } catch (error) {
    failed = true;
    const message = error instanceof Error ? error.message.split("\n")[0] : String(error);
    console.error(`FALHOU ${label}: ${message}`);
  }
}

const distUrl = (pkg, file = "index.js") => pathToFileURL(path.join(packagesDir, pkg, "dist", file)).href;
// Dependências de terceiros resolvidas a partir do pacote que as declara (o pnpm isola node_modules por pacote),
// para ser a mesma instância que o dist importa.
const requireFrom = (pkg) => createRequire(path.join(packagesDir, pkg, "package.json"));
const importFrom = (pkg, specifier) => import(pathToFileURL(requireFrom(pkg).resolve(specifier)).href);

// ESM e CJS dos pacotes Rollup: a lista sai da pasta, para um pacote novo entrar sozinho na conferência. Os wrappers, só
// ESM, têm as deles mais abaixo.
const WRAPPERS = ["react", "vue", "angular"];
const packages = readdirSync(packagesDir).filter((name) => existsSync(path.join(packagesDir, name, "package.json")));
for (const pkg of packages.filter((name) => !WRAPPERS.includes(name))) {
  await check(`${pkg} (ESM)`, () => import(distUrl(pkg)));
  await check(`${pkg} (CJS)`, () => requireFrom(pkg)(path.join(packagesDir, pkg, "dist", "index.cjs")));
}

// A entrada core do chart, nos dois formatos.
await check("chart/core (ESM)", () => import(distUrl("chart", "core.js")));
await check("chart/core (CJS)", () => requireFrom("chart")(path.join(packagesDir, "chart", "dist", "core.cjs")));
// A entrada de realce do code (sem o CodeMirror), nos dois formatos.
await check("code/highlight (ESM)", () => import(distUrl("code", "highlight/index.js")));
await check("code/highlight (CJS)", () =>
  requireFrom("code")(path.join(packagesDir, "code", "dist", "highlight", "index.cjs"))
);
// Montar as extensões do wysiwyg usa as classes do Tiptap: importar não basta para ver se o CommonJS as recebeu.
const editorExtensions = (wysiwyg) => wysiwyg.createWysiwygExtensions({ editable: true, placeholder: "Escreva" });
await check("wysiwyg, extensões do editor (ESM)", async () => editorExtensions(await import(distUrl("wysiwyg"))));
await check("wysiwyg, extensões do editor (CJS)", () => editorExtensions(requireFrom("wysiwyg")("./dist/index.cjs")));

// Duas cópias numa página (a ESM de um import e a CJS de um require) dividem o idioma, que fica em globalThis.
await check("tokens, um idioma só para a ESM e a CJS", async () => {
  const esm = await import(distUrl("tokens"));
  const cjs = requireFrom("tokens")("./dist/index.cjs");
  if (esm.setArkLocale === cjs.setArkLocale) throw new Error("as duas são a mesma cópia");
  esm.setArkLocale("pt");
  const { lang } = cjs.getArkLocale();
  esm.setArkLocale(null);
  if (lang !== "pt") throw new Error(`a ESM gravou "pt" e a CJS leu "${lang}"`);
});
// A versão que o build põe no código, que o aviso de duas versões na página cita.
await check("web-components, versão do pacote", async () => {
  const pkg = requireFrom("web-components");
  const { version } = pkg("./package.json");
  const found = [(await import(distUrl("web-components", "version.js"))).VERSION, pkg("./dist/version.cjs").VERSION];
  if (found.some((value) => value !== version)) throw new Error(`esperada ${version}, saiu ${found.join(" e ")}`);
});

// No servidor não há customElements: registrar é no-op, sem ReferenceError.
await check("registerTooark*() no servidor", async () => {
  (await import(distUrl("web-components"))).registerTooarkComponents();
  (await import(distUrl("chart"))).registerTooarkChart();
  (await import(distUrl("chart", "core.js"))).registerTooarkChart({ init: () => null });
  (await import(distUrl("wysiwyg"))).registerTooarkWysiwyg();
  (await import(distUrl("code"))).registerTooarkCode();
  (await import(distUrl("diagram"))).registerTooarkDiagram();
});

// React: o registro fica num useEffect, que não roda no servidor; o HTML sai com as tags e os atributos.
await check("react (renderToString)", async () => {
  const { createElement } = await importFrom("react", "react");
  const { renderToString } = await importFrom("react", "react-dom/server");
  const { ArkButton, ArkDialog } = await import(distUrl("react"));
  const html = renderToString(
    createElement(
      ArkDialog,
      { label: "Confirmar", open: true },
      createElement(ArkButton, { type: "submit", intent: "danger" }, "Excluir")
    )
  );
  if (!html.includes("<ark-dialog") || !html.includes('<ark-button type="submit"')) {
    throw new Error(`HTML inesperado: ${html.slice(0, 160)}`);
  }
  // O data-view desenha as células em JSX por portal, que só existe no navegador: no servidor sai só a tag.
  const { ArkDataView } = await import(distUrl("react"));
  const table = renderToString(
    createElement(ArkDataView, {
      rows: [{ id: 1, name: "Ana" }],
      columns: [{ key: "name", label: "Nome", render: ({ row }) => createElement("strong", null, row.name) }],
      pageSize: 10
    })
  );
  if (!table.includes('<ark-data-view page-size="10"')) throw new Error(`HTML inesperado: ${table.slice(0, 160)}`);
});

// Subpaths dos pacotes laterais (@tooark/react/chart...): importam o próprio pacote lateral e renderizam a tag com os
// atributos; a propriedade JS (option, value) só é atribuída no navegador.
await check("react (subpaths dos pacotes laterais)", async () => {
  const { createElement } = await importFrom("react", "react");
  const { renderToString } = await importFrom("react", "react-dom/server");
  const { ArkChart } = await import(distUrl("react", "chart.js"));
  const { ArkCodeEditor } = await import(distUrl("react", "code.js"));
  const { ArkWysiwygEditor } = await import(distUrl("react", "wysiwyg.js"));
  const { ArkDiagram } = await import(distUrl("react", "diagram.js"));
  const html = renderToString(
    createElement(
      "div",
      null,
      createElement(ArkDiagram, { spec: { width: 10, height: 10, nodes: [] }, interactive: true, selected: "a" }),
      createElement(ArkChart, { option: { series: [] }, height: "200px", palette: "tokens" }),
      createElement(ArkCodeEditor, { value: "{}", language: "json", lineNumbers: false }),
      createElement(ArkWysiwygEditor, { content: { type: "doc" }, toolbar: "marks", editable: false })
    )
  );
  for (const expected of [
    'height="200px"',
    '<ark-code-editor language="json"',
    'line-numbers="false"',
    'editable="false"',
    'selected="a"'
  ]) {
    if (!html.includes(expected)) throw new Error(`sem ${expected}: ${html.slice(0, 200)}`);
  }
  if (html.includes("option=") || html.includes("content=") || html.includes("spec="))
    throw new Error(`propriedade JS no HTML: ${html}`);
  const { ArkChart: ArkChartCore } = await import(distUrl("react", "chart-core.js"));
  const core = renderToString(
    createElement(ArkChartCore, { option: { series: [] }, table: "sr-only", localeJson: "{}" })
  );
  if (!core.includes('<ark-chart table="sr-only" locale-json="{}"')) throw new Error(`chart-core: ${core}`);
});

// React Server Components: um componente de servidor só importa o wrapper se o módulo dele começar por "use client" (é o
// postbuild do pacote que põe). As entradas que só reexportam ficam sem: o Next recusa `export *` num módulo de cliente.
await check("react (use client em cada componente)", () => {
  const dist = path.join(packagesDir, "react", "dist");
  const files = readdirSync(dist).filter((file) => file.endsWith(".js"));
  const isComponent = (file) => file.startsWith("ark-") || /^(chart|chart-core|code|diagram|wysiwyg)\.js$/.test(file);
  const isClient = (file) => readFileSync(path.join(dist, file), "utf8").startsWith('"use client";');
  const missing = files.filter((file) => isComponent(file) && !isClient(file));
  if (missing.length > 0) throw new Error(`sem a diretiva: ${missing.join(", ")}`);
  const extra = ["index.js", "elements.js"].filter(isClient);
  if (extra.length > 0) throw new Error(`com a diretiva numa entrada que só reexporta: ${extra.join(", ")}`);
});

// Vue: o setup roda no servidor e chama o registro, que precisa ser no-op.
await check("vue (renderToString)", async () => {
  const { createSSRApp, h } = await importFrom("vue", "vue");
  const { renderToString } = await importFrom("vue", "vue/server-renderer");
  const { ArkButton, ArkDataView } = await import(distUrl("vue"));
  const html = await renderToString(createSSRApp({ render: () => h(ArkButton, { type: "submit" }, () => "Salvar") }));
  if (!html.includes("<ark-button")) throw new Error(`HTML inesperado: ${html.slice(0, 160)}`);
  // O data-view teleporta os slots de célula, o que só acontece no navegador: no servidor sai só a tag.
  const table = await renderToString(
    createSSRApp({
      render: () =>
        h(
          ArkDataView,
          { rows: [{ id: 1, name: "Ana" }], columns: [{ key: "name", label: "Nome" }], pageSize: 10 },
          { "cell-name": ({ row }) => h("strong", row.name) }
        )
    })
  );
  if (!table.includes("<ark-data-view")) throw new Error(`HTML inesperado: ${table.slice(0, 160)}`);
});

// Subpaths do Vue: o setup chama o registerTooark*() do pacote lateral, no-op no servidor; a propriedade JS (option,
// value, content) só é atribuída no navegador.
await check("vue (subpaths dos pacotes laterais)", async () => {
  const { createSSRApp, h } = await importFrom("vue", "vue");
  const { renderToString } = await importFrom("vue", "vue/server-renderer");
  const { ArkChart } = await import(distUrl("vue", "chart.js"));
  const { ArkCodeEditor } = await import(distUrl("vue", "code.js"));
  const { ArkWysiwygEditor } = await import(distUrl("vue", "wysiwyg.js"));
  const { ArkDiagram } = await import(distUrl("vue", "diagram.js"));
  const html = await renderToString(
    createSSRApp({
      render: () => [
        h(ArkDiagram, { spec: { width: 10, height: 10, nodes: [] }, theme: "dark" }),
        h(ArkChart, { option: { series: [] }, height: "200px" }),
        h(ArkCodeEditor, { value: "{}", language: "json", maxHeight: "20rem" }),
        h(ArkWysiwygEditor, { content: { type: "doc" }, toolbar: "marks" })
      ]
    })
  );
  for (const expected of [
    '<ark-chart height="200px"',
    '<ark-code-editor language="json"',
    "<ark-wysiwyg-editor",
    '<ark-diagram theme="dark"'
  ]) {
    if (!html.includes(expected)) throw new Error(`sem ${expected}: ${html.slice(0, 200)}`);
  }
  const { ArkChart: ArkChartCore } = await import(distUrl("vue", "chart-core.js"));
  const core = await renderToString(createSSRApp({ render: () => h(ArkChartCore, { table: "visible" }) }));
  if (!core.includes('<ark-chart table="visible"')) throw new Error(`chart-core: ${core}`);
});

// Angular: o bundle parcial (FESM) avaliado com o compilador JIT, como num servidor sem o linker do CLI.
await check("angular (import + registro)", async () => {
  await importFrom("angular", "@angular/compiler");
  const { ElementRef, Injector, runInInjectionContext } = await importFrom("angular", "@angular/core");
  const angular = await import(distUrl("angular", "fesm2022/tooark-angular.mjs"));
  // O construtor de cada wrapper chama o registro, que no servidor precisa ser no-op. O wrapper nasce num contexto de
  // injeção, como o Angular o cria: o host dele (o `element`) vem de inject(ElementRef).
  const injector = Injector.create({ providers: [{ provide: ElementRef, useValue: new ElementRef(null) }] });
  const button = runInInjectionContext(injector, () => new angular.ArkButtonComponent());
  if (!("element" in button)) throw new Error("ArkButtonComponent sem o getter element");
});

// Todo wrapper Angular expõe o elemento que renderiza: o getter `element` procura, no host do wrapper, o filho direto
// com a tag do próprio seletor (`ark-x-wrapper` -> `ark-x`).
await check("angular (element de cada wrapper)", async () => {
  const { ElementRef, Injector, NgZone, runInInjectionContext, ViewContainerRef } = await importFrom(
    "angular",
    "@angular/core"
  );
  // A entrada principal e as secundárias dos pacotes laterais (@tooark/angular/chart...).
  const entries = ["", "-chart", "-chart-core", "-code", "-diagram", "-wysiwyg"];
  const modules = await Promise.all(
    entries.map((suffix) => import(distUrl("angular", `fesm2022/tooark-angular${suffix}.mjs`)))
  );
  const wrappers = modules.flatMap((module) => Object.entries(module).filter(([name]) => name.endsWith("Component")));
  if (wrappers.length === 0) throw new Error("nenhum wrapper exportado");
  for (const name of [
    "ArkChartComponent",
    "ArkCodeEditorComponent",
    "ArkDiagramComponent",
    "ArkWysiwygEditorComponent"
  ]) {
    if (!wrappers.some(([exported]) => exported === name)) throw new Error(`${name} fora das entradas secundárias`);
  }
  for (const [name, Wrapper] of wrappers) {
    const tag = Wrapper.ɵcmp.selectors[0][0].replace(/-wrapper$/, "");
    const queried = [];
    const host = { querySelector: (selector) => queried.push(selector) && null };
    // O ViewContainerRef é do wrapper do data-view, que instancia nele os templates de célula; o NgZone, do editor de
    // chave e valor, que chama nele a função do app.
    const injector = Injector.create({
      providers: [
        { provide: ElementRef, useValue: new ElementRef(host) },
        { provide: NgZone, useValue: {} },
        { provide: ViewContainerRef, useValue: {} }
      ]
    });
    const wrapper = runInInjectionContext(injector, () => new Wrapper());
    if (wrapper.element !== null || queried[0] !== `:scope > ${tag}`) {
      throw new Error(`${name}.element procurou ${JSON.stringify(queried[0])}, esperado ":scope > ${tag}"`);
    }
  }
});

// Entrada `elements` dos wrappers: o registro de cada wrapper (só o próprio elemento) também é no-op no servidor.
await check("entrada elements dos wrappers", async () => {
  const react = await importFrom("react", "react");
  const { renderToString: reactToString } = await importFrom("react", "react-dom/server");
  const { ArkButton: ReactButton } = await import(distUrl("react", "elements.js"));
  const reactHtml = reactToString(react.createElement(ReactButton, { type: "submit" }, "Salvar"));
  if (!reactHtml.includes('<ark-button type="submit"')) throw new Error(`React: ${reactHtml.slice(0, 160)}`);
  const { createSSRApp, h } = await importFrom("vue", "vue");
  const { renderToString: vueToString } = await importFrom("vue", "vue/server-renderer");
  const { ArkButton: VueButton } = await import(distUrl("vue", "elements.js"));
  const vueHtml = await vueToString(createSSRApp({ render: () => h(VueButton, { type: "submit" }, () => "Salvar") }));
  if (!vueHtml.includes("<ark-button")) throw new Error(`Vue: ${vueHtml.slice(0, 160)}`);
  const { ElementRef, Injector, runInInjectionContext } = await importFrom("angular", "@angular/core");
  const elements = await import(distUrl("angular", "fesm2022/tooark-angular-elements.mjs"));
  const injector = Injector.create({ providers: [{ provide: ElementRef, useValue: new ElementRef(null) }] });
  runInInjectionContext(injector, () => new elements.ArkButtonComponent());
});

// Isolamento: só os arquivos das entradas opcionais podem citar o pacote lateral ou os peers dele; a entrada principal
// dos wrappers continua sem ECharts, CodeMirror e Tiptap para quem não os usa. O nome do arquivo é exato: o
// `ark-code-block` também tem "code" no nome, e é da entrada principal.
const SIDE_PACKAGES = [
  { entries: ["chart", "chart-core", "chart-wrapper"], specifiers: ["@tooark/chart", "echarts"] },
  { entries: ["code"], specifiers: ["@tooark/code", "@codemirror/", "@lezer/"] },
  { entries: ["diagram"], specifiers: ["@tooark/diagram"] },
  { entries: ["wysiwyg"], specifiers: ["@tooark/wysiwyg", "@tiptap/"] }
];
await check("isolamento das subpaths dos wrappers", () => {
  const files = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)]
    );
  const leaks = [];
  for (const pkg of WRAPPERS) {
    const dist = path.join(packagesDir, pkg, "dist");
    for (const file of files(dist).filter((name) => /\.(c|m)?js$|\.d\.(c|m)?ts$/.test(name))) {
      const relative = path.relative(dist, file).replaceAll("\\", "/");
      const text = readFileSync(file, "utf8");
      // `code.d.ts` no React e no Vue, `tooark-angular-code.mjs` no Angular: a entrada `code`.
      const name = path.basename(file).replace(/^tooark-angular-|(\.d)?\.[cm]?[jt]s$/g, "");
      for (const { entries, specifiers } of SIDE_PACKAGES) {
        if (entries.includes(name)) continue;
        const found = specifiers.find((specifier) => text.includes(`"${specifier}`) || text.includes(`'${specifier}`));
        if (found) leaks.push(`${pkg}/dist/${relative} cita ${found}`);
      }
    }
  }
  if (leaks.length > 0) throw new Error(leaks.join("; "));
});

// As subpaths chart-core (e o núcleo que compartilham com a chart) não importam o @tooark/chart como valor: o app
// registra o elemento com o ECharts dele, e um import levaria o pacote `echarts` inteiro. Só os imports contam (os
// comentários citam @tooark/chart/core); os tipos não chegam ao JS.
await check("chart-core dos wrappers sem o @tooark/chart", () => {
  const files = [
    ["react", "chart-core.js"],
    ["react", "chart-wrapper.js"],
    ["vue", "chart-core.js"],
    ["vue", "chart-wrapper.js"],
    ["angular", "fesm2022/tooark-angular-chart-core.mjs"]
  ];
  const importOf = /(?:from\s*|import\s*\(?\s*|require\(\s*)["'](@tooark\/chart|echarts)(?:["'/])/;
  const leaks = files.filter(([pkg, name]) =>
    importOf.test(readFileSync(path.join(packagesDir, pkg, "dist", name), "utf8"))
  );
  if (leaks.length > 0) throw new Error(leaks.map(([pkg, name]) => `${pkg}/dist/${name}`).join("; "));
});

if (failed) process.exit(1);
console.log("check-ssr: ok");
