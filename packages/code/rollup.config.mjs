import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";

const input = "src/index.ts";
// A entrada do realce (`@tooark/code/highlight`) só importa `@lezer/highlight`: o build confere que nada do CodeMirror
// entra nela (check-treeshake no package.json).
const highlightInput = "src/highlight/index.ts";
// O CodeMirror fica de fora do bundle: peer dependency, uma única cópia de @codemirror/state por página.
const external = (id) => id === "@tooark/tokens" || id.startsWith("@codemirror/") || id.startsWith("@lezer/");

export default [
  {
    input: { index: input, "highlight/index": highlightInput },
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
      })
    ],
    external
  },
  {
    input,
    // O mesmo bundle de tipos em .d.ts (import) e .d.cts (require): o TypeScript escolhe pela extensão, e sem o
    // .d.cts um consumidor CommonJS com moduleResolution node16 leria os tipos como ESM.
    output: [
      { file: "dist/index.d.ts", format: "esm" },
      { file: "dist/index.d.cts", format: "esm" }
    ],
    plugins: [dts()],
    external
  },
  {
    input: highlightInput,
    output: [
      { file: "dist/highlight/index.d.ts", format: "esm" },
      { file: "dist/highlight/index.d.cts", format: "esm" }
    ],
    plugins: [dts()],
    external
  }
];
