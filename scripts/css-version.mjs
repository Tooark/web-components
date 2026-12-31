// Põe a versão do pacote na folha publicada, no lugar da do código-fonte, que não tem número. É o que diz qual folha
// uma página carregou: `getComputedStyle(document.documentElement).getPropertyValue("--ark-version")`.
//
// Uso, na pasta do pacote: node ../../scripts/css-version.mjs <arquivo.css>

import fs from "node:fs";

const [file] = process.argv.slice(2);

if (!file) {
  console.error("css-version: informe o caminho do CSS");
  process.exit(2);
}

const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const css = fs.readFileSync(file, "utf8");
const next = css.replace(/(--ark-version:\s*)"0\.0\.0-dev"/, (_, name) => `${name}"${version}"`);

if (next === css) {
  console.error(`css-version: ${file} não declara --ark-version`);
  process.exit(1);
}

fs.writeFileSync(file, next);
console.log(`css-version: ${file} é da versão ${version}`);
