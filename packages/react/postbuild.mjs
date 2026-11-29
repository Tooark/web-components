// As tipagens JSX dos ark-* (jsx-intrinsics.d.ts) são um .d.ts de augmentação global que o tsc não copia nem
// referência: entram no dist e os .d.ts das duas entradas (a principal e `elements`) passam a apontar para elas, então
// quem importa @tooark/react ganha <ark-chart> e companhia tipados no JSX.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";

copyFileSync("src/jsx-intrinsics.d.ts", "dist/jsx-intrinsics.d.ts");
const reference = '/// <reference path="./jsx-intrinsics.d.ts" />\n';
for (const file of ["dist/index.d.ts", "dist/elements.d.ts"]) {
  const types = readFileSync(file, "utf8");
  if (!types.startsWith(reference)) writeFileSync(file, reference + types);
}
