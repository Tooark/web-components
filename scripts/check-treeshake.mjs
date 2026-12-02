#!/usr/bin/env node
// Confere que o dist de um pacote continua tree-shakeable: o bundle de um app que importa um só export precisa sair
// bem menor que o que importa tudo. Uma instrução com efeito colateral no topo do módulo prende cada classe que ela
// cita, e o app que importa um elemento leva a biblioteca inteira. O caso real: `static readonly tagName = "ark-x"`,
// que o alvo ES2020 escreve como `ArkX.tagName = "ark-x";` depois da classe (atribuição, que nenhum bundler descarta).
// Por isso o dist sai com um arquivo por módulo (`preserveModules`): o bundler descarta inteiro o módulo de um
// elemento não importado, porque o package.json declara o JS sem efeito colateral, e este script lê o mesmo campo.
//
//   node ../../scripts/check-treeshake.mjs dist/index.js --export ArkBadge --max-ratio 0.1
//   node ../../scripts/check-treeshake.mjs dist/index.js --export createChart --without ark-chart
//   node ../../scripts/check-treeshake.mjs dist/index.js --export ArkButton --with registerTooarkComponents
//
// Mede com o Rollup (dependência do workspace), sem minificar, com toda importação de pacote externa. Falha quando
// o bundle de um `--export` passa de `--max-ratio` do bundle com todos os exports (pacote de muitos elementos), ou
// quando contém um texto de `--without` (o tag do elemento, num pacote em que o engine é quase todo o código), ou
// quando falta um texto de `--with` (a entrada principal dos wrappers, que tem de continuar registrando todos). O FESM
// do Angular é um módulo só, com blocos estáticos que o Rollup não descarta: lá vale só o `--without` (a entrada
// `elements` não cita o registro de todos), e o descarte dos wrappers não usados fica com o otimizador do Angular CLI.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { rollup } from "rollup";

const args = process.argv.slice(2);
const file = args[0];
const names = [];
const without = [];
const withText = [];
let maxRatio = 0;
for (let i = 1; i < args.length; i += 1) {
  if (args[i] === "--export") names.push(args[++i]);
  else if (args[i] === "--without") without.push(args[++i]);
  else if (args[i] === "--with") withText.push(args[++i]);
  else if (args[i] === "--max-ratio") maxRatio = Number(args[++i]);
}
if (
  !file ||
  names.length === 0 ||
  !(maxRatio >= 0 && maxRatio < 1) ||
  (maxRatio === 0 && without.length === 0 && withText.length === 0)
) {
  console.error(
    "uso: check-treeshake.mjs <dist/index.js> --export <nome>... (--max-ratio <0..1> | --without <texto>... | --with <texto>...)"
  );
  process.exit(2);
}

const ENTRY = "\0check-treeshake-entry";
const target = JSON.stringify(path.resolve(file));
// O `sideEffects` do package.json do pacote (o diretório acima do dist), lido como o bundler do app o lê: `false`, ou
// uma lista só de CSS, deixa descartar inteiro um módulo JS de que nada foi importado; uma lista com arquivos JS (a
// entrada principal dos wrappers, que injeta o registro de todos) marca só esses como tendo efeito colateral.
// Numa subpath em subpasta do dist (`dist/highlight/index.js`) o package.json fica mais acima: sobe até ele.
let manifestDir = path.resolve(path.dirname(file), "..");
while (!existsSync(path.join(manifestDir, "package.json")) && path.dirname(manifestDir) !== manifestDir) {
  manifestDir = path.dirname(manifestDir);
}
const manifest = JSON.parse(readFileSync(path.join(manifestDir, "package.json"), "utf8"));
const declared = manifest.sideEffects;
const listed = Array.isArray(declared) ? declared.filter((glob) => !glob.endsWith(".css")) : [];
const withEffects = new Set(listed.map((glob) => path.resolve(manifestDir, glob)));
const jsPure = declared === false || Array.isArray(declared);

async function bundledCode(code) {
  const bundle = await rollup({
    input: ENTRY,
    // Só o arquivo medido entra; dependências de pacote (`@tooark/core`, `echarts`...) ficam de fora, como no app.
    external: (id) => id !== ENTRY && !id.startsWith(".") && !path.isAbsolute(id),
    plugins: [
      {
        name: "check-treeshake-entry",
        resolveId: (id) => (id === ENTRY ? id : null),
        load: (id) => (id === ENTRY ? code : null)
      }
    ],
    treeshake: { moduleSideEffects: (id) => id === ENTRY || !jsPure || withEffects.has(path.resolve(id)) },
    onwarn: () => {}
  });
  const { output } = await bundle.generate({ format: "es" });
  await bundle.close();
  return output[0].code;
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;
const all = (await bundledCode(`export * from ${target};`)).length;
let failed = false;
for (const name of names) {
  const code = await bundledCode(`export { ${name} } from ${target};`);
  const ratio = code.length / all;
  const line = `${name}: ${kb(code.length)} de ${kb(all)} (${(ratio * 100).toFixed(1)}%)`;
  const found = without.filter((text) => code.includes(text));
  const absent = withText.filter((text) => !code.includes(text));
  if (maxRatio > 0 && ratio > maxRatio) {
    failed = true;
    console.error(`check-treeshake: ${file}: ${line}, acima de ${(maxRatio * 100).toFixed(0)}%.`);
  } else if (found.length > 0) {
    failed = true;
    console.error(`check-treeshake: ${file}: ${line}, e traz ${found.join(", ")}.`);
  } else if (absent.length > 0) {
    failed = true;
    console.error(`check-treeshake: ${file}: ${line}, e perdeu ${absent.join(", ")}.`);
  } else {
    console.log(`check-treeshake: ${file}: ${line}`);
  }
}
if (failed) {
  console.error(
    "O export levou módulos que não usa (ou perdeu o que tinha de levar). Confira se o rollup.config.mjs ainda tem `preserveModules` (num arquivo só," +
      " cada `ArkX.algo = ...` no topo prende a classe), se o package.json ainda declara o JS sem efeito colateral e se" +
      " um módulo passou a importar como valor o que antes era `import type`."
  );
  process.exit(1);
}
