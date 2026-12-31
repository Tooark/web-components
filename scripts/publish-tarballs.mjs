// Envia ao npm os tarballs que o check-publish guardou (`--out`), cada pacote depois dos que ele usa, e pula as versões
// que o npm já tem. Antes do primeiro envio, pergunta ao npm se ele aceita esta execução em todos: descobrir no meio que
// falta o cadastro de um deles deixaria a versão pela metade. Serve só ao release.yml, que tem a identidade
// (`id-token: write`) e nenhum token guardado.
// Uso: node scripts/publish-tarballs.mjs <pasta> <dist-tag> [--rehearsal]   (--rehearsal: confere tudo e não envia)

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = process.env.NPM_CONFIG_REGISTRY ?? "https://registry.npmjs.org/";
const { values, positionals } = parseArgs({ allowPositionals: true, options: { rehearsal: { type: "boolean" } } });
const [folder, distTag] = positionals;
if (!folder || !distTag) {
  console.error("uso: publish-tarballs.mjs <pasta> <dist-tag> [--rehearsal]");
  process.exit(2);
}

const readJson = (...parts) => JSON.parse(readFileSync(path.join(rootDir, ...parts), "utf8"));
const { version } = readJson("package.json");
const escapeName = (name) => name.replaceAll("/", "%2f");
const tarballOf = (name) => path.resolve(folder, `${name.replace("@", "").replaceAll("/", "-")}-${version}.tgz`);

/** Os pacotes públicos, cada um depois dos que ele usa: quem instala no meio do envio não acha dependência faltando. */
function publishOrder() {
  const pending = new Map();
  for (const dir of readdirSync(path.join(rootDir, "packages"))) {
    if (!existsSync(path.join(rootDir, "packages", dir, "package.json"))) continue;
    const pkg = readJson("packages", dir, "package.json");
    if (!pkg.private) pending.set(pkg.name, Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies }));
  }
  const order = [];
  const visit = (name) => {
    const dependencies = pending.get(name);
    if (!dependencies) return;
    pending.delete(name);
    dependencies.forEach(visit);
    order.push(name);
  };
  [...pending.keys()].forEach(visit);
  return order;
}

async function isOnNpm(name) {
  const response = await fetch(new URL(`${escapeName(name)}/${version}`, registry));
  if (response.ok) return true;
  if (response.status === 404) return false;
  throw new Error(`o npm respondeu ${response.status} sobre ${name}@${version}`);
}

/** O documento assinado em que o GitHub diz qual workflow, de qual repositório e branch, está rodando. */
async function requestIdentity() {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: url, ACTIONS_ID_TOKEN_REQUEST_TOKEN: token } = process.env;
  if (!url || !token) throw new Error("sem a identidade da execução: o job precisa de `id-token: write`");
  const request = new URL(url);
  request.searchParams.append("audience", `npm:${new URL(registry).hostname}`);
  const response = await fetch(request, { headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`o GitHub respondeu ${response.status} ao pedido da identidade`);
  return (await response.json()).value;
}

/** A mesma troca que o `npm publish` faz. Só o código da resposta interessa: a credencial que vem nela não é lida. */
async function askNpm(name, identity) {
  const url = new URL(`/-/npm/v1/oidc/token/exchange/package/${escapeName(name)}`, registry);
  const response = await fetch(url, { method: "POST", headers: { authorization: `Bearer ${identity}` } });
  return response.status;
}

const names = publishOrder();
const absent = names.filter((name) => !existsSync(tarballOf(name)));
if (absent.length > 0) {
  console.error(`publish-tarballs: falta em ${folder} o tarball ${version} de ${absent.join(", ")}`);
  process.exit(1);
}

const missing = [];
for (const name of names) {
  if (values.rehearsal || !(await isOnNpm(name))) missing.push(name);
  else console.log(`${name}@${version} já está no npm`);
}

const identity = missing.length > 0 ? await requestIdentity() : "";
const refused = [];
for (const name of missing) {
  const status = await askNpm(name, identity);
  const accepted = status >= 200 && status < 300;
  console.log(`${name}: o npm ${accepted ? "aceita" : "recusa"} esta execução (${status})`);
  if (!accepted) refused.push(name);
}
if (refused.length > 0) {
  console.error(
    `\npublish-tarballs: nada foi enviado. Falta no npm o cadastro deste workflow em ${refused.join(", ")}:` +
      " veja docs/claude/publishing.md"
  );
  process.exit(1);
}

if (values.rehearsal) {
  console.log(`\npublish-tarballs: ensaio completo, ${names.length} pacotes prontos na ordem acima, nada enviado`);
  process.exit(0);
}

for (const name of missing) {
  console.log(`::group::${name}@${version}`);
  // Os manifestos trazem `publishConfig.registry`, que só um argumento vence: assim a pergunta e o envio vão ao mesmo.
  const options = ["--access", "public", "--tag", distTag, "--registry", registry];
  const { status } = spawnSync("npm", ["publish", tarballOf(name), ...options], { stdio: "inherit" });
  console.log("::endgroup::");
  if (status !== 0) {
    console.error(
      `\npublish-tarballs: parou em ${name}. Rode de novo só os jobs que falharam: os arquivos são os mesmos`
    );
    process.exit(1);
  }
}
console.log(`\npublish-tarballs: ${names.length} pacotes na ${version}, ${missing.length} enviados agora`);
