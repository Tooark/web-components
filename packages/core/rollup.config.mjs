import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";
import { external, ownCodeOnly } from "../../scripts/rollup-externals.mjs";

// Só JavaScript/tipos passam por aqui. O CSS (dist/styles.css) é gerado pelo
// Tailwind CLI a partir de src/styles/index.css — ver o script "build".
const input = "src/index.ts";

export default [
  {
    input,
    output: [
      { file: "dist/index.js", format: "esm", sourcemap: true },
      { file: "dist/index.cjs", format: "cjs", sourcemap: true, exports: "named" }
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
