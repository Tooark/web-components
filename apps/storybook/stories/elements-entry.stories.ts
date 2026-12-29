import "@angular/compiler";
import { createComponent, provideZonelessChangeDetection } from "@angular/core";
import { createApplication } from "@angular/platform-browser";
import { ArkMenuComponent } from "@tooark/angular/elements";
import { announce, setArkLocale, toast } from "@tooark/core";
import { ArkMenu as ReactMenu } from "@tooark/react/elements";
import { ArkMenu as VueMenu } from "@tooark/vue/elements";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, waitFor } from "storybook/test";
import { createApp, h } from "vue";

// Entrada `elements` dos wrappers: cada wrapper registra só o próprio elemento e o que ele coordena (`dependencies`),
// e a entrada principal troca isso pelo registro de todos. O Storybook já registrou tudo no preview, então o registro
// de cada wrapper é observado num `customElements` falso, trocado só durante a montagem.
const meta = {
  title: "Integration/ElementsEntry",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

const MENU = ["ark-menu", "ark-menu-group", "ark-menu-item"];

// Monta com um registro falso e devolve as tags que os wrappers definiram nele, na ordem.
async function definedWhile(mount: (defined: string[]) => Promise<void>): Promise<string[]> {
  const defined: string[] = [];
  const fake = {
    get: (tag: string) => (defined.includes(tag) ? class {} : undefined),
    define: (tag: string) => {
      defined.push(tag);
    }
  };
  // customElements é propriedade própria do window no Chromium: o descritor original volta no fim.
  const original = Object.getOwnPropertyDescriptor(window, "customElements");
  Object.defineProperty(window, "customElements", { value: fake, configurable: true });
  try {
    await mount(defined);
  } finally {
    if (original) Object.defineProperty(window, "customElements", original);
  }
  return defined;
}

const mountPoint = (canvasElement: HTMLElement): HTMLElement =>
  canvasElement.appendChild(document.createElement("div"));

// O mesmo wrapper de menu nos três frameworks, montado a partir da entrada `elements`.
async function mountMenus(
  canvasElement: HTMLElement,
  wrappers: { react: typeof ReactMenu; vue: typeof VueMenu; angular: typeof ArkMenuComponent }
): Promise<Record<"react" | "vue" | "angular", string[]>> {
  const react = await definedWhile(async (defined) => {
    const root = createRoot(mountPoint(canvasElement));
    root.render(createElement(wrappers.react, { "aria-label": "Ações" }));
    // O registro do wrapper React fica num efeito, que roda depois do commit: o registro falso fica até ele chegar.
    await waitFor(() => expect(defined).toContain("ark-menu"));
  });
  const vue = await definedWhile(async () => {
    createApp({ render: () => h(wrappers.vue) }).mount(mountPoint(canvasElement));
  });
  const angular = await definedWhile(async () => {
    const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
    const ref = createComponent(wrappers.angular, {
      environmentInjector: app.injector,
      hostElement: mountPoint(canvasElement)
    });
    app.attachView(ref.hostView);
    ref.changeDetectorRef.detectChanges();
  });
  return { react, vue, angular };
}

export const OnlyItsElements = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const defined = await mountMenus(canvasElement, { react: ReactMenu, vue: VueMenu, angular: ArkMenuComponent });
    for (const tags of Object.values(defined)) {
      // As dependências antes do menu, e nada além delas.
      await expect([...tags].sort()).toEqual(MENU);
      await expect(tags.at(-1)).toBe("ark-menu");
    }
  }
};

// O que o app chama sem instalar o core: são as funções dele, e não cópias, para o toast, o anúncio e o idioma valerem
// na página toda.
export const ServicesOfTheCore = {
  render: () => document.createElement("div"),
  play: async () => {
    const entries = {
      react: await import("@tooark/react/elements"),
      vue: await import("@tooark/vue/elements"),
      angular: await import("@tooark/angular/elements")
    };
    for (const [framework, entry] of Object.entries(entries)) {
      await expect(entry.announce === announce, `${framework}: announce`).toBe(true);
      await expect(entry.setArkLocale === setArkLocale, `${framework}: setArkLocale`).toBe(true);
      await expect(entry.toast === toast, `${framework}: toast`).toBe(true);
    }
  }
};

// Importada a entrada principal, o mesmo wrapper registra todos os elementos, como sempre. Fica por último no arquivo:
// a injeção vale dali em diante para os wrappers da entrada `elements` também.
export const MainEntryRegistersAll = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [react, vue, angular, components] = await Promise.all([
      import("@tooark/react"),
      import("@tooark/vue"),
      import("@tooark/angular"),
      import("@tooark/web-components")
    ]);
    const all = Object.values(components).filter(
      (value) => typeof value === "function" && typeof (value as { tagName?: unknown }).tagName === "string"
    ).length;
    const defined = await mountMenus(canvasElement, {
      react: react.ArkMenu,
      vue: vue.ArkMenu,
      angular: angular.ArkMenuComponent
    });
    for (const tags of Object.values(defined)) await expect(tags.length).toBe(all);
  }
};
