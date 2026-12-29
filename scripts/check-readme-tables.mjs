// Confere as tabelas dos READMEs, nas duas línguas: a de dependências de cada pacote com o package.json dele (nomes e
// intervalos), e em todas elas o número de células do cabeçalho e nenhuma célula só de hifens. No Markdown só a linha
// abaixo do cabeçalho separa a tabela: outra igual no meio aparece como uma linha de hifens na página do npm, e o Biome
// aceita. Sem dependências: roda antes do build.
// Uso: node scripts/check-readme-tables.mjs

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packagesDir = path.join(rootDir, "packages");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const { version } = readJson(path.join(rootDir, "package.json"));

// Como cada língua escreve uma peer dependency opcional; a obrigatória é "(peer)" nas duas.
const OPTIONAL_PEER = { "README.md": "(optional peer)", "README.pt-BR.md": "(peer opcional)" };
const problems = [];

// Tabelas de um README, com o título `##` da seção e cada linha dividida em células (um `\|` não divide).
function readTables(file) {
  const tables = [];
  let heading = "";
  let inCode = false;
  let rows = null;
  for (const [index, line] of readFileSync(file, "utf8").split(/\r?\n/).entries()) {
    if (/^\s*```/.test(line)) inCode = !inCode;
    if (!inCode && line.startsWith("## ")) heading = line;
    if (inCode || !line.startsWith("|")) {
      rows = null;
      continue;
    }
    if (!rows) {
      rows = [];
      tables.push({ heading, rows });
    }
    const cells = line.split(/(?<!\\)\|/).slice(1, -1);
    rows.push({ line: index + 1, cells: cells.map((cell) => cell.trim()) });
  }
  return tables;
}

// A coluna da versão que o package.json pede para cada dependência.
function expectedVersions(pkg, optionalPeer) {
  const versions = new Map();
  for (const [name, range] of Object.entries(pkg.dependencies ?? {})) {
    versions.set(name, range === "workspace:^" ? `^${version}` : range);
  }
  for (const [name, range] of Object.entries(pkg.peerDependencies ?? {})) {
    versions.set(name, `${range} ${pkg.peerDependenciesMeta?.[name]?.optional ? optionalPeer : "(peer)"}`);
  }
  return versions;
}

function checkDependencies(where, table, expected) {
  for (const { line, cells } of table?.rows.slice(2) ?? []) {
    const name = /^\[`([^`]+)`\]/.exec(cells[0])?.[1];
    if (!name) continue;
    if (!expected.has(name)) problems.push(`${where}:${line}: ${name} não está no package.json`);
    else if (cells[1] !== expected.get(name)) {
      problems.push(`${where}:${line}: ${name} está como "${cells[1]}", e o package.json pede "${expected.get(name)}"`);
    }
    expected.delete(name);
  }
  for (const [name, range] of expected) problems.push(`${where}: falta ${name} (${range}) na tabela de dependências`);
}

const packages = readdirSync(packagesDir).filter((name) => existsSync(path.join(packagesDir, name, "package.json")));
for (const folder of ["", ...packages.map((name) => `packages/${name}/`)]) {
  for (const [readme, optionalPeer] of Object.entries(OPTIONAL_PEER)) {
    const where = `${folder}${readme}`;
    const tables = readTables(path.join(rootDir, where));
    for (const { rows } of tables) {
      for (const { line, cells } of rows.slice(2)) {
        if (cells.length !== rows[0].cells.length) {
          problems.push(`${where}:${line}: ${cells.length} células, e o cabeçalho tem ${rows[0].cells.length}`);
        }
        if (cells.some((cell) => /^:?-{3,}:?$/.test(cell))) problems.push(`${where}:${line}: célula só de hifens`);
      }
    }
    if (!folder) continue;
    const table = tables.find(({ heading }) => heading.startsWith("## 📋"));
    checkDependencies(
      where,
      table,
      expectedVersions(readJson(path.join(rootDir, folder, "package.json")), optionalPeer)
    );
  }
}

for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
else console.log(`Tabelas dos READMEs conferidas (raiz e ${packages.length} pacotes).`);
