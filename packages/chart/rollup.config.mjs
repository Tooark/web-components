import path from "node:path";
import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";
import { external, ownCodeOnly } from "../../scripts/rollup-externals.mjs";

const input = { index: "src/index.ts", core: "src/core.ts" };

// Módulos que as duas entradas compartilham: os tipos deles saem uma vez só, no `core.d.ts`, e o `index.d.ts` os
// importa de lá. Dois bundles de tipos independentes teriam duas classes `ArkChartElement` (com campos privados, logo
// incompatíveis entre si) e duas declarações de `HTMLElementTagNameMap["ark-chart"]` num app que carrega as duas.
const shared = new Set(
  [
    "src/components/ark-chart-element.ts",
    "src/engine/create.ts",
    "src/i18n.ts",
    "src/tag-map.ts",
    "src/types/index.ts"
  ].map((file) => path.resolve(file))
);
const isShared = (id) => shared.has(path.resolve(id));

// Os tipos da entrada principal, com os compartilhados vindos de `coreSpecifier` (o par ESM ou o CommonJS).
const indexTypes = (file, coreSpecifier) => ({
  input: "src/index.ts",
  output: { file, format: "esm", paths: (id) => (isShared(id) ? coreSpecifier : id) },
  plugins: [dts(), ownCodeOnly()],
  external: (id, _importer, isResolved) => external(id) || (isResolved && isShared(id))
});

export default [
  {
    input,
    output: [
      // Um arquivo por módulo do src, para o bundler do app descartar os módulos que ele não importa (o package.json
      // declara o JS sem efeito colateral). Num arquivo só, cada `static readonly tagName = ...`, que o alvo ES2020
      // escreve como atribuição depois da classe, prendia todas as classes (scripts/check-treeshake.mjs).
      {
        dir: "dist",
        format: "esm",
        sourcemap: true,
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js"
      },
      {
        dir: "dist",
        format: "cjs",
        sourcemap: true,
        exports: "named",
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].cjs"
      }
    ],
    plugins: [
      resolve({ extensions: [".js", ".ts"] }),
      commonjs(),
      typescript({
        tsconfig: "./tsconfig.json",
        outDir: "dist",
        declaration: false,
        declarationMap: false,
        declarationDir: undefined,
        // Erro de tipo derruba o build: por padrão o plugin só avisa e o rollup segue.
        noEmitOnError: true
      }),
      ownCodeOnly()
    ],
    external
  },
  {
    input: "src/core.ts",
    // O mesmo bundle de tipos em .d.ts (import) e .d.cts (require): o TypeScript escolhe pela extensão, e sem o
    // .d.cts um consumidor CommonJS com moduleResolution node16 leria os tipos como ESM.
    output: [
      { file: "dist/core.d.ts", format: "esm" },
      { file: "dist/core.d.cts", format: "esm" }
    ],
    plugins: [dts(), ownCodeOnly()],
    external
  },
  // A entrada principal importa os tipos compartilhados do `core.d.ts` (ou do `core.d.cts`, no par CommonJS).
  indexTypes("dist/index.d.ts", "./core.js"),
  indexTypes("dist/index.d.cts", "./core.cjs")
];
