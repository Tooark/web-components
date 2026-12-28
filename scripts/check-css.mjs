// Smoke test do CSS gerado: garante que o arquivo publicado foi de fato
// compilado pelo Tailwind (nada de @import/@source crus) e que contém o que
// os componentes precisam. Falha o build quando algo está errado.
//
// Uso: node scripts/check-css.mjs <arquivo.css> [--min-bytes N] [--layers "a, b"] [--expect texto ...]
//   [--expect-class classe ...] [--classes-from pasta ...] [--forbid texto ...]

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const file = args[0]?.startsWith("--") ? undefined : args[0];

// Verifica se o arquivo CSS existe e é válido antes de prosseguir.
if (!file) {
  console.error("check-css: informe o caminho do CSS");
  process.exit(2);
}

const errors = [];

// Flags que recebem valores. Só elas terminam uma lista: um valor também pode começar com "--" (uma variável CSS).
const FLAGS = ["--min-bytes", "--layers", "--expect", "--expect-class", "--classes-from", "--forbid"];

// Valores que seguem uma flag, até a próxima flag conhecida ou o fim dos argumentos.
function collect(flag) {
  const out = [];

  for (let i = 1; i < args.length; i++) {
    if (args[i] !== flag) {
      continue;
    }

    const start = out.length;

    for (let j = i + 1; j < args.length && !FLAGS.includes(args[j]); j++) {
      out.push(args[j]);
    }

    // Uma lista vazia é erro de escrita no script do pacote, e não uma conferência a menos.
    if (out.length === start) {
      errors.push(`${flag} sem nenhum valor`);
    }
  }

  return out;
}

const minBytes = Number(collect("--min-bytes")[0] ?? 1024);

// Função para escapar nomes de classe para uso em seletores CSS.
const escapeClass = (name) => `.${name.replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`)}`;

// Classes `ark:*` escritas nos fontes de uma pasta, fora dos comentários: cada uma precisa existir na folha.
function classesFrom(dir) {
  const found = new Set();

  for (const entry of fs.readdirSync(dir, { recursive: true })) {
    if (!String(entry).endsWith(".ts")) {
      continue;
    }

    const code = fs
      .readFileSync(path.join(dir, String(entry)), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/\s\/\/ .*$/gm, "");

    for (const [name] of code.matchAll(/(?<![\w-])ark:[^\s"'`\\]+/g)) {
      found.add(name);
    }
  }

  if (!found.size) {
    errors.push(`--classes-from ${dir}: nenhuma classe ark:* encontrada`);
  }

  return [...found];
}

// --expect: substrings literais;
// --expect-class e --classes-from: nomes de classe (escapados como o Tailwind escreve no seletor, ex.: "ark:inline-flex" → ".ark\:inline-flex").
const sourceClasses = collect("--classes-from").flatMap(classesFrom);
const expected = [...collect("--expect"), ...[...collect("--expect-class"), ...sourceClasses].map(escapeClass)];
const forbidden = collect("--forbid");
const [layers] = collect("--layers");

const css = fs.readFileSync(file, "utf8");

// Verifica se o CSS atende aos critérios mínimos de tamanho.
if (Buffer.byteLength(css) < minBytes) {
  errors.push(`tem só ${Buffer.byteLength(css)} bytes (mínimo ${minBytes})`);
}

// Verifica se o CSS ainda contém diretivas do Tailwind que não foram processadas.
if (/@import\s+["']tailwindcss/.test(css)) {
  errors.push('ainda contém @import "tailwindcss" — o Tailwind não processou o arquivo');
}

// Verifica se o CSS ainda contém diretivas @source do Tailwind que não foram processadas.
if (/@source\b/.test(css)) {
  errors.push("ainda contém @source — o Tailwind não processou o arquivo");
}

// Verifica se o CSS ainda contém diretivas @theme do Tailwind que não foram processadas.
if (/@theme\b/.test(css)) {
  errors.push("ainda contém @theme — o Tailwind não processou o arquivo");
}

// A ordem das camadas tem de ser a primeira regra (ver css-layers.mjs).
if (layers) {
  const first = css.replace(/^\s*(?:\/\*[\s\S]*?\*\/\s*)*/, "").match(/^@layer ([^;{]*);/)?.[1];
  const names = (list) => list?.split(",").map((name) => name.trim());

  if (names(first)?.join() !== names(layers).join()) {
    errors.push(`não começa pela ordem das camadas "@layer ${layers};"`);
  }
}

// Itera sobre as classes e substrings esperadas para verificar se estão presentes no CSS.
for (const text of expected) {
  // Verifica se o CSS contém a classe ou substring esperada.
  if (!css.includes(text)) {
    errors.push(`não contém "${text}"`);
  }
}

// E sobre as que não podem aparecer.
for (const text of forbidden) {
  if (css.includes(text)) {
    errors.push(`contém "${text}", que não pode ser publicado`);
  }
}

// Verifica se houve algum erro durante a verificação do CSS.
if (errors.length) {
  console.error(`check-css: ${file} inválido:`);

  // Imprime cada erro encontrado durante a verificação do CSS.
  for (const error of errors) {
    console.error(`  - ${error}`);
  }

  process.exit(1);
}

const counted = sourceClasses.length ? `, ${sourceClasses.length} classes dos fontes conferidas` : "";
console.log(`check-css: ${file} ok (${(Buffer.byteLength(css) / 1024).toFixed(1)} KB${counted})`);
