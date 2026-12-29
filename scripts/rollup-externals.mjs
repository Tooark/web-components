// O que entra no dist de um pacote Rollup: só o código do `src` dele. Tudo o que o package.json declara fica de fora, com
// os subcaminhos (`echarts/core`), e um import que ele não declara derruba o build. Com a lista escrita à mão em cada
// config, um import esquecido era copiado para o dist com build, lint e suíte verdes, e quem instala levava uma segunda
// cópia do código. O Rollup roda na pasta do pacote, e é de lá que o manifesto é lido.

import { readFileSync } from "node:fs";
import path from "node:path";

const { dependencies, peerDependencies } = JSON.parse(readFileSync("package.json", "utf8"));
const declared = Object.keys({ ...dependencies, ...peerDependencies });

/** O `external` do Rollup: um pacote de `dependencies` ou de `peerDependencies`, ou um subcaminho dele. */
export const external = (id) => declared.some((name) => id === name || id.startsWith(`${name}/`));

/** Plugin que derruba o build quando um módulo de fora do `src` entra no bundle, de código ou de tipos. */
export function ownCodeOnly() {
  const isOwn = (id) => {
    const relative = path.relative("src", id);
    return !relative.startsWith("..") && !path.isAbsolute(relative);
  };

  return {
    name: "own-code-only",
    generateBundle(_options, bundle) {
      const foreign = Object.values(bundle)
        .flatMap((file) => (file.type === "chunk" ? file.moduleIds : []))
        .filter((id) => !isOwn(id));

      // O caminho, e não o nome do pacote: um pacote do workspace entra pela pasta dele, sem `node_modules`.
      if (foreign.length > 0) {
        this.error(
          `código de fora do src entrou no dist: ${[...new Set(foreign)].slice(0, 5).join(", ")}. ` +
            "Declare o pacote em dependencies ou peerDependencies."
        );
      }
    }
  };
}
