import path, { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/web-components-vite";
import tailwindcss from "@tailwindcss/vite";

const config: StorybookConfig = {
  framework: getAbsolutePath("@storybook/web-components-vite"),
  core: {
    // Evita escrita concorrente no cache de sessão (dev server + vitest)
    disableTelemetry: true
  },
  stories: ["../stories/**/*.stories.@(ts|mdx)"],
  // Arquivos estáticos: a imagem que o uploader de exemplo do wysiwyg devolve, o logo da sidebar (manager.ts) e o
  // favicon.svg, que o Storybook usa no lugar do próprio por estar na raiz do diretório.
  staticDirs: ["../public"],
  addons: [
    getAbsolutePath("@storybook/addon-docs"),
    getAbsolutePath("@storybook/addon-vitest"),
    getAbsolutePath("@storybook/addon-a11y")
  ],
  async viteFinal(viteConfig) {
    const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

    // Tailwind v4 via plugin Vite (sem PostCSS): processa o preview.css das
    // stories e o CSS da lib importado em preview.ts. Os pacotes publicados
    // compilam o próprio CSS com o Tailwind CLI, sem depender daqui.
    viteConfig.plugins = [...(viteConfig.plugins || []), tailwindcss()];

    // Os tokens de cor são light-dark(). No `storybook build` o Vite 8 minifica o CSS com o Lightning CSS mirando
    // "baseline-widely-available" (Chrome 107, Safari 16...), que não conhece light-dark() e a troca pelo polyfill
    // `var(--lightningcss-light, a) var(--lightningcss-dark, b)`. As cores são variáveis do :root, resolvidas ali: com
    // o polyfill elas saem todas do lado claro (o valor inicial do tokens.css) e o `theme` de um host não muda nada.
    // Declarar os navegadores que já suportam light-dark() mantém a função nativa, como no dist/styles.css.
    viteConfig.build = {
      ...viteConfig.build,
      cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"]
    };

    // Os wrappers Angular usam decorators do TypeScript (legados), que o JIT do Angular espera; sem a opção o Oxc
    // os deixa como estão e o navegador não os entende. Só os arquivos de packages/angular têm decorators.
    viteConfig.oxc = {
      ...(viteConfig.oxc || {}),
      decorator: { legacy: true }
    };

    viteConfig.resolve = viteConfig.resolve || {};
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias || {}),
      // Subpath CSS deve vir antes do alias geral de tokens (Vite casa na ordem).
      "@tooark/tokens/tokens.css": path.resolve(rootDir, "packages/tokens/tokens.css"),
      "@tooark/tokens": path.resolve(rootDir, "packages/tokens/src/index.ts"),
      "@tooark/core": path.resolve(rootDir, "packages/core/src/index.ts"),
      "@tooark/motion": path.resolve(rootDir, "packages/motion/src/index.ts"),
      "@tooark/web-components": path.resolve(rootDir, "packages/web-components/src/index.ts"),
      // A entrada core do chart antes da principal, que casaria com ela como prefixo.
      "@tooark/chart/core": path.resolve(rootDir, "packages/chart/src/core.ts"),
      "@tooark/chart": path.resolve(rootDir, "packages/chart/src/index.ts"),
      // A entrada de realce do code antes da principal, que casaria com ela como prefixo.
      "@tooark/code/highlight": path.resolve(rootDir, "packages/code/src/highlight/index.ts"),
      "@tooark/code": path.resolve(rootDir, "packages/code/src/index.ts"),
      "@tooark/diagram": path.resolve(rootDir, "packages/diagram/src/index.ts"),
      "@tooark/wysiwyg": path.resolve(rootDir, "packages/wysiwyg/src/index.ts"),
      // Wrappers exercitados com react-dom e vue reais (framework-wrappers.stories.ts). As subpaths dos pacotes
      // laterais e a entrada `elements` vêm antes do alias da entrada principal, que casaria com elas como prefixo.
      "@tooark/react/chart-core": path.resolve(rootDir, "packages/react/src/chart-core.tsx"),
      "@tooark/react/chart": path.resolve(rootDir, "packages/react/src/chart.tsx"),
      "@tooark/react/code": path.resolve(rootDir, "packages/react/src/code.tsx"),
      "@tooark/react/diagram": path.resolve(rootDir, "packages/react/src/diagram.tsx"),
      "@tooark/react/elements": path.resolve(rootDir, "packages/react/src/elements.ts"),
      "@tooark/react/wysiwyg": path.resolve(rootDir, "packages/react/src/wysiwyg.tsx"),
      "@tooark/react": path.resolve(rootDir, "packages/react/src/index.tsx"),
      "@tooark/vue/chart-core": path.resolve(rootDir, "packages/vue/src/chart-core.ts"),
      "@tooark/vue/chart": path.resolve(rootDir, "packages/vue/src/chart.ts"),
      "@tooark/vue/code": path.resolve(rootDir, "packages/vue/src/code.ts"),
      "@tooark/vue/diagram": path.resolve(rootDir, "packages/vue/src/diagram.ts"),
      "@tooark/vue/elements": path.resolve(rootDir, "packages/vue/src/elements.ts"),
      "@tooark/vue/wysiwyg": path.resolve(rootDir, "packages/vue/src/wysiwyg.ts"),
      "@tooark/vue": path.resolve(rootDir, "packages/vue/src/index.ts"),
      // Wrappers Angular compilados em JIT a partir do src (framework-angular.stories.ts).
      "@tooark/angular/chart-core": path.resolve(rootDir, "packages/angular/chart-core/src/index.ts"),
      "@tooark/angular/chart": path.resolve(rootDir, "packages/angular/chart/src/index.ts"),
      "@tooark/angular/code": path.resolve(rootDir, "packages/angular/code/src/index.ts"),
      "@tooark/angular/diagram": path.resolve(rootDir, "packages/angular/diagram/src/index.ts"),
      "@tooark/angular/elements": path.resolve(rootDir, "packages/angular/elements/src/index.ts"),
      "@tooark/angular/wysiwyg": path.resolve(rootDir, "packages/angular/wysiwyg/src/index.ts"),
      "@tooark/angular": path.resolve(rootDir, "packages/angular/src/index.ts")
    };

    return viteConfig;
  }
};

export default config;

// biome-ignore lint/suspicious/noExplicitAny: o campo framework exige o literal do nome, como no template do Storybook
function getAbsolutePath(value: string): any {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
