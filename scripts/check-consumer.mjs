// Constrói um app mínimo com o Vite, na configuração padrão, a partir do dist do @tooark/web-components, e abre o
// resultado no Chromium. A suíte da Storybook roda no código-fonte e com um cssTarget próprio, então não vê o que o
// build do app faz com a folha publicada: cor que some na troca do light-dark(), camadas fora de ordem no @import.
//
// A referência é o mesmo app sem minificar o CSS; cada variação precisa pintar os controles igual a ela.
// Uso: node scripts/check-consumer.mjs   (depois do pnpm -r build e do playwright install chromium)

import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// O Vite é o da Storybook, e o app fica dentro da pasta dela para resolver os @tooark/* pelo `exports` publicado.
const appDir = path.join(rootDir, "apps/storybook");
const vite = await import(pathToFileURL(path.join(appDir, "node_modules/vite/dist/node/index.js")).href);
const { version } = createRequire(import.meta.url)(path.join(appDir, "node_modules/vite/package.json"));

const CONTROLS = `
  <ark-button>Salvar</ark-button>
  <ark-button variant="outline">Cancelar</ark-button>
  <ark-input label="Nome" value="Ana"></ark-input>
  <ark-checkbox label="Aceito"></ark-checkbox>
  <ark-switch label="Avisos" checked></ark-switch>
  <ark-select label="Papel" options='[{"value":"a","label":"A"}]'></ark-select>
  <ark-badge>Novo</ark-badge>
  <ark-alert intent="warning">Aviso</ark-alert>
  <ark-card heading="Título">Conteúdo</ark-card>`;

const REGISTER = `import { registerTooarkComponents } from "@tooark/web-components";\nregisterTooarkComponents();\n`;
const JS_IMPORT = `import "@tooark/web-components/styles.css";\nimport "./app.css";\n${REGISTER}`;
const CSS_IMPORT = `import "./app.css";\n${REGISTER}`;

// O CSS do app não declara color-scheme: é o caso em que o build sem as variáveis iniciais saía sem cor nenhuma.
const VARIANTS = [
  { name: "referência (CSS sem minificar)", main: JS_IMPORT, css: "body { margin: 8px }", build: { cssMinify: false } },
  { name: "import no JavaScript", main: JS_IMPORT, css: "body { margin: 8px }" },
  {
    name: "@import no CSS do app",
    main: CSS_IMPORT,
    css: '@import "@tooark/web-components/styles.css";\nbody { margin: 8px }'
  }
];

const work = path.join(appDir, "node_modules/.cache");
mkdirSync(work, { recursive: true });
const dir = mkdtempSync(path.join(work, "check-consumer-"));

// Aparência de cada controle e das peças dele. Só o que some ou muda quando a cor ou a camada se perde.
const read = () => {
  const props = ["color", "background-color", "border-top-width", "border-top-color", "padding-left", "min-height"];
  const nodes = [
    ...document.querySelectorAll("body > *, body > * button, body > * input:not([hidden]), body > * select")
  ];

  return nodes.map((node) => {
    const style = getComputedStyle(node);
    return `${node.localName}${node.parentElement?.closest("[data-ark]") ? " (interno)" : ""}: ${props.map((prop) => `${prop} ${style.getPropertyValue(prop)}`).join("; ")}`;
  });
};

const TYPES = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript" };
let failed = false;
const browser = await chromium.launch();

try {
  let reference;

  for (const [index, variant] of VARIANTS.entries()) {
    const root = path.join(dir, String(index));
    const outDir = path.join(root, "dist");
    mkdirSync(root);
    writeFileSync(
      path.join(root, "index.html"),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>check-consumer</title><script type="module" src="./main.js"></script></head><body>${CONTROLS}</body></html>`
    );
    writeFileSync(path.join(root, "main.js"), variant.main);
    writeFileSync(path.join(root, "app.css"), variant.css);
    await vite.build({
      root,
      configFile: false,
      logLevel: "error",
      build: { outDir, emptyOutDir: true, ...variant.build }
    });

    const files = path.join(dir, `site-${index}`);
    cpSync(outDir, files, { recursive: true });
    const server = createServer(async (request, response) => {
      const name = new URL(request.url ?? "/", "http://localhost").pathname;
      const target = path.join(files, name === "/" ? "index.html" : name);

      try {
        const body = await readFile(target);
        response
          .writeHead(200, { "content-type": TYPES[path.extname(target)] ?? "application/octet-stream" })
          .end(body);
      } catch {
        response.writeHead(404).end();
      }
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

    const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(
      () => document.querySelector("ark-input input") && document.querySelector("ark-select select")
    );
    // As cores entram em transição quando o elemento é registrado: ler antes do fim dá uma cor do meio do caminho.
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
    const look = await page.evaluate(read);
    await page.close();
    await new Promise((resolve) => server.close(resolve));

    reference ??= look;
    const differences = look.filter((line, position) => line !== reference[position]);

    if (errors.length || differences.length || look.length !== reference.length) {
      failed = true;
      console.error(`FALHOU ${variant.name}: ${differences.length} de ${look.length} nós diferentes da referência`);

      for (const [position, line] of look.entries()) {
        if (line !== reference[position]) {
          console.error(`  saiu   ${line}\n  devia  ${reference[position]}`);
        }
      }

      for (const message of errors) {
        console.error(`  erro na página: ${message}`);
      }
    } else {
      console.log(`ok     ${variant.name} (${look.length} nós)`);
    }
  }
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}

if (failed) {
  console.error(
    `check-consumer: o app construído com o Vite ${version} não mostra os componentes como a folha publicada`
  );
  process.exit(1);
}

console.log(`check-consumer: ok com o Vite ${version}`);
