import { readFileSync } from "node:fs";
import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";
import { external, ownCodeOnly } from "../../scripts/rollup-externals.mjs";

// Só JavaScript/tipos passam por aqui. O CSS (dist/styles.css) é gerado pelo
// Tailwind CLI a partir de src/styles/index.css — ver o script "build".
const input = "src/index.ts";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));

// A versão do package.json no lugar da do código-fonte, que não tem número (src/version.ts).
const ownVersion = {
  name: "own-version",
  transform(code, id) {
    if (!/[\\/]src[\\/]version\.ts$/.test(id)) return null;
    const next = code.replace('"0.0.0-dev"', JSON.stringify(version));
    if (next === code) this.error("a versão do código-fonte não foi encontrada");
    return { code: next, map: null };
  }
};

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
      ownVersion,
      ownCodeOnly()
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
    plugins: [dts(), ownCodeOnly()],
    external
  }
];
