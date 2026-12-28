// As tipagens JSX dos ark-* (jsx-intrinsics.d.ts) são um .d.ts de augmentação global que o tsc não copia nem
// referência: entram no dist e os .d.ts das duas entradas (a principal e `elements`) passam a apontar para elas, então
// quem importa @tooark/react ganha <ark-chart> e companhia tipados no JSX.
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

copyFileSync("src/jsx-intrinsics.d.ts", "dist/jsx-intrinsics.d.ts");
const reference = '/// <reference path="./jsx-intrinsics.d.ts" />\n';
for (const file of ["dist/index.d.ts", "dist/elements.d.ts"]) {
  const types = readFileSync(file, "utf8");
  if (!types.startsWith(reference)) writeFileSync(file, reference + types);
}

// Com React Server Components (Next), um módulo que usa hooks só entra na página se começar por "use client". A
// diretiva é posta aqui, em cada componente e em cada subpath, para um wrapper novo não depender de alguém lembrar. As
// duas entradas que só reexportam ficam sem ela: o Next recusa `export *` num módulo de cliente, e assim um componente
// de servidor importa das duas.
const directive = '"use client";\n';
const { exports: entries } = JSON.parse(readFileSync("package.json", "utf8"));
const subpaths = Object.keys(entries)
  .filter((entry) => ![".", "./elements", "./package.json"].includes(entry))
  .map((entry) => `${entry.slice(2)}.js`);
const components = readdirSync("dist").filter((file) => file.startsWith("ark-") && file.endsWith(".js"));
for (const file of [...components, ...subpaths]) {
  const code = readFileSync(`dist/${file}`, "utf8");
  if (!code.startsWith(directive)) writeFileSync(`dist/${file}`, directive + code);
}
