// Acerta o CSS publicado, depois do --minify do Tailwind: as camadas (@layer) e a lista de hosts do reset. São três
// ajustes, e nenhum muda a cascata: os dois primeiros protegem a folha das ferramentas do app, e o terceiro a deixa mais
// leve para o navegador.
//
// 1. A ordem das camadas vira a primeira regra. O index.css já a declara, mas o --minify a desfaz: junta cada `@layer`
//    ao primeiro bloco dela e deixa solta, no meio do arquivo, só a parte que sobrou (`@layer components,utilities;`).
//    Quando um app importa a folha por `@import` num CSS dele, com o Vite, o postcss-import sobe toda `@layer` sem bloco
//    para o começo, `components` passa a vir antes de `base`, e o reset escopado vence as classes dos componentes.
// 2. O bloco `@layer base` sai com o nome escapado, `b\61se`, que para o navegador é o mesmo nome. O Tailwind v3, como
//    plugin do PostCSS, toma para si todo bloco chamado exatamente `base`, `components` ou `utilities`: sem um
//    `@tailwind base` no mesmo arquivo o build do app falha, e com ele o reset sai fora de camada.
// 3. A lista de hosts do reset vira um seletor por host quando o alvo é o próprio host ou qualquer elemento dentro dele:
//    `:where(a,b) *` sai como `:where(a) *,:where(b) *`, com o mesmo efeito e o mesmo peso. O navegador testa uma regra
//    dessas em todo elemento da página, com componente ou sem. Com a lista junta, ele sobe a árvore comparando cada
//    ancestral com todas as tags, e isso era a maior parte do recálculo de estilo de uma página (ao trocar o tema, por
//    exemplo). Com uma tag só, ele descarta o seletor pelo nome, sem subir. No base.css a lista continua uma só.
//
// Uso: node scripts/css-layers.mjs <arquivo.css> "properties, theme, base, components, utilities"

import fs from "node:fs";

const [file, order] = process.argv.slice(2);

if (!file || !order) {
  console.error('css-layers: uso: css-layers.mjs <arquivo.css> "camada, camada, ..."');
  process.exit(2);
}

const css = fs.readFileSync(file, "utf8");
const statement = `@layer ${order
  .split(",")
  .map((name) => name.trim())
  .join(",")};`;
// O comentário de licença do Tailwind continua na primeira linha.
const banner = css.match(/^\s*(?:\/\*![\s\S]*?\*\/\s*)?/)[0];
let split = 0;
const rules = css
  .slice(banner.length)
  .replace(/@layer base\s*\{/g, "@layer b\\61se{")
  .replace(
    /(?<=[{},]):where\((ark-[\w-]+(?:,ark-[\w-]+)+)\)( \*| ::?(?:before|after)|)(?=[,{])/g,
    (_, hosts, target) => {
      split++;

      return hosts
        .split(",")
        .map((host) => `:where(${host})${target}`)
        .join(",");
    }
  );

// Sem nenhuma troca, o reset mudou de forma no base.css ou o Tailwind passou a escrevê-lo de outro jeito.
if (!split) {
  console.error(`css-layers: ${file} não tem o reset com a lista de hosts (":where(ark-…,ark-…) *")`);
  process.exit(1);
}

fs.writeFileSync(file, `${banner}${rules.startsWith(statement) ? "" : statement}${rules}`);
console.log(`css-layers: ${file} começa por ${statement} e tem o reset com um seletor por host (${split} listas)`);
