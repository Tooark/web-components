import path from "node:path";
import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Motor dos testes: VITEST_BROWSER=firefox (ou webkit) roda a mesma suíte nele. A cobertura (v8) só existe no Chromium.
const browser = (process.env.VITEST_BROWSER || "chromium") as "chromium" | "firefox" | "webkit";

// No GitHub Actions, a story que falha deixa uma foto da tela, que o workflow guarda: o log não mostra o que apareceu.
// Fora dele a página não grava arquivo nenhum, que é o padrão do addon da Storybook.
const keepScreenshots = Boolean(process.env.GITHUB_ACTIONS);

// O Vitest compara o `include` da cobertura com o caminho absoluto do arquivo, com "/" também no Windows.
const packages = path.resolve(dirname, "../../packages").replaceAll("\\", "/");

// Transforma cada story em um teste Vitest (smoke test + play function),
// executado em browser real via Playwright.
export default defineConfig({
  plugins: [
    storybookTest({
      configDir: path.join(dirname, ".storybook")
    })
  ],
  test: {
    name: "storybook",
    // Máquina/CI lentos com browser mode + coverage: folga acima do padrão de 5s
    testTimeout: 30000,
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser }],
      screenshotFailures: keepScreenshots,
      screenshotDirectory: path.join(dirname, "__screenshots__"),
      // Porta da API do browser mode (padrão 63315). No Windows uma faixa dinâmica reservada pelo sistema
      // (netsh interface ipv4 show excludedportrange protocol=tcp) pode engolir a padrão com EACCES;
      // VITEST_BROWSER_PORT troca a porta sem editar este arquivo.
      api: {
        ...(process.env.VITEST_BROWSER_PORT ? { port: Number(process.env.VITEST_BROWSER_PORT) } : {}),
        allowWrite: keepScreenshots
      }
    },
    coverage: {
      provider: "v8",
      // O código coberto vive nos pacotes do monorepo (resolvidos por alias),
      // fora do root deste app — allowExternal permite medi-los.
      allowExternal: true,
      // Só o código dos pacotes, sem os arquivos que só têm tipos. Um arquivo com código que nenhuma story carrega sai da
      // conta com o aviso "Failed to parse" no log: o Vitest só transforma o que está dentro deste app.
      include: [`${packages}/*/src/**`, `${packages}/angular/*/src/**`],
      exclude: ["**/*.d.ts", "**/*.css", "**/types.ts", "**/types/*.ts", "**/tokens/src/syntax.ts"],
      reporter: ["text-summary", "json-summary", "html"],
      // Uns 3 pontos abaixo do medido na suíte inteira. A chave com caminho é relativa a este app.
      thresholds: {
        statements: 90,
        branches: 81,
        functions: 88,
        lines: 93,
        "../../packages/web-components/src/components/**": { statements: 92, branches: 85, functions: 95, lines: 95 }
      }
    }
  }
});
