// Empacota cada pacote publicável (como o `pnpm publish` faria: workspace: resolvido, publishConfig.directory
// respeitado) e confere o tarball com o publint (campos, exports, files) e o attw (tipos por condição, ESM/CJS).
// Uso: node scripts/check-publish.mjs [--out <pasta>] [nome-do-pacote ...]   (sem nomes: todos)
// Com `--out`, os tarballs conferidos ficam na pasta: são eles que o release envia ao npm (publish-tarballs.mjs).

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gunzipSync } from "node:zlib";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packagesDir = path.join(rootDir, "packages");
const { values, positionals: filter } = parseArgs({ allowPositionals: true, options: { out: { type: "string" } } });
const { version } = JSON.parse(readFileSync(path.join(rootDir, "package.json"), "utf8"));
const isWindows = process.platform === "win32";

const publishable = readdirSync(packagesDir).flatMap((name) => {
  const manifest = path.join(packagesDir, name, "package.json");
  if (!existsSync(manifest)) return [];
  const pkg = JSON.parse(readFileSync(manifest, "utf8"));
  return pkg.private ? [] : [{ name, aliases: [name, pkg.name] }];
});

// Um nome errado não pode terminar em "ok" sem ter conferido nada.
const unknown = filter.filter((wanted) => !publishable.some(({ aliases }) => aliases.includes(wanted)));
if (unknown.length > 0) {
  console.error(`check-publish: nenhum pacote publicável com o nome ${unknown.join(", ")}`);
  process.exit(2);
}

const packages = publishable
  .filter(({ aliases }) => filter.length === 0 || aliases.some((alias) => filter.includes(alias)))
  .map(({ name }) => name);

const out = values.out ? path.resolve(values.out) : mkdtempSync(path.join(tmpdir(), "tooark-pack-"));
mkdirSync(out, { recursive: true });
let failed = false;

// Lê um arquivo de dentro do .tgz sem depender do tar do sistema (o bsdtar do Windows lê "C:" como host remoto).
function readFromTarball(tarball, wanted) {
  const data = gunzipSync(readFileSync(tarball));
  let offset = 0;
  while (offset + 512 <= data.length) {
    const raw = data.subarray(offset, offset + 100).toString("utf8");
    const name = raw.includes("\0") ? raw.slice(0, raw.indexOf("\0")) : raw;
    if (!name) break;
    const size =
      Number.parseInt(
        data
          .subarray(offset + 124, offset + 136)
          .toString("utf8")
          .trim(),
        8
      ) || 0;
    if (name === wanted) return data.subarray(offset + 512, offset + 512 + size).toString("utf8");
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  throw new Error(`${wanted} não está em ${tarball}`);
}

function run(command, args, options = {}) {
  const result = spawnSync(isWindows ? `${command}.cmd` : command, args, {
    cwd: rootDir,
    encoding: "utf8",
    shell: isWindows,
    ...options
  });
  return { code: result.status ?? 1, output: `${result.stdout ?? ""}${result.stderr ?? ""}`.trim() };
}

for (const name of packages) {
  const pkg = JSON.parse(readFileSync(path.join(packagesDir, name, "package.json"), "utf8"));
  console.log(`\n== ${pkg.name}`);
  // O release publica a versão da raiz: um pacote fora dela seria pulado, e a tag sairia sem ele no npm.
  if (pkg.version !== version) {
    failed = true;
    console.log(`está na ${pkg.version}, e a raiz na ${version}: rode pnpm version:sync`);
    continue;
  }
  const packed = run("pnpm", ["--filter", pkg.name, "pack", "--pack-destination", out]);
  if (packed.code !== 0) {
    failed = true;
    console.log(`pack FALHOU\n${packed.output}`);
    continue;
  }
  const tarball = readdirSync(out)
    .filter((file) => file.startsWith(`${pkg.name.replace("@", "").replace("/", "-")}-`) && file.endsWith(".tgz"))
    .map((file) => path.join(out, file))
    .sort()
    .at(-1);
  if (!tarball) {
    failed = true;
    console.log("tarball não encontrado");
    continue;
  }

  // O manifesto dentro do tarball é o que vai para o npm: nenhum workspace: pode sobrar.
  const manifest = readFromTarball(tarball, "package/package.json");
  const leaked = Object.entries({ ...JSON.parse(manifest).dependencies, ...JSON.parse(manifest).peerDependencies })
    .filter(([, range]) => String(range).startsWith("workspace:"))
    .map(([dep]) => dep);
  if (leaked.length > 0) {
    failed = true;
    console.log(`workspace: sobrou em ${leaked.join(", ")}`);
  }

  // Cada pacote tem a sua cópia do NOTICE, feita à mão: a que vai para o npm tem de ser igual à da raiz.
  if (readFromTarball(tarball, "package/NOTICE") !== readFileSync(path.join(rootDir, "NOTICE"), "utf8")) {
    failed = true;
    console.log("NOTICE diferente do NOTICE da raiz");
  }

  const publint = run("pnpm", ["exec", "publint", tarball, "--strict"]);
  console.log(publint.output || "publint ok");
  if (publint.code !== 0) failed = true;

  const attw = run("pnpm", [
    "exec",
    "attw",
    tarball,
    "--format",
    "table-flipped",
    "--ignore-rules",
    "cjs-resolves-to-esm",
    "--exclude-entrypoints",
    "styles.css",
    "tokens.css"
  ]);
  console.log(attw.output);
  if (attw.code !== 0) failed = true;
}

if (!values.out) rmSync(out, { recursive: true, force: true });
if (failed) {
  console.error("\ncheck-publish: falhou");
  process.exit(1);
}
console.log("\ncheck-publish: ok");
