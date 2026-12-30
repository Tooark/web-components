import * as components from "@tooark/web-components";
import { type ArkElementClass, registerTooarkElements } from "@tooark/web-components";
import { expect, waitFor } from "storybook/test";

// registerTooarkElements define as classes passadas e, antes, as que cada uma cria ou coordena (`dependencies`). A
// primeira story confere a ordem num registro falso; a segunda monta cada composto e confere que todo ark-* que ele
// cria por dentro está nas dependências dele (um elemento novo criado por um composto sem entrar na lista falharia
// numa página que define as classes à mão).
const meta = {
  title: "Core/RegisterElements",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

const classes = (Object.values(components) as unknown[]).filter(
  (value): value is ArkElementClass =>
    typeof value === "function" && typeof (value as { tagName?: unknown }).tagName === "string"
);
const byTag = new Map(classes.map((element) => [element.tagName, element]));

const closure = (element: ArkElementClass, seen = new Set<string>()): Set<string> => {
  for (const dependency of element.dependencies ?? []) {
    if (seen.has(dependency.tagName)) continue;
    seen.add(dependency.tagName);
    closure(dependency, seen);
  }
  return seen;
};

export const DependenciesFirst = {
  render: () => document.createElement("div"),
  play: async () => {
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
      const { ArkDatepicker, ArkTabs, ArkInput } = components;
      registerTooarkElements(ArkDatepicker, ArkTabs, ArkInput);
    } finally {
      if (original) Object.defineProperty(window, "customElements", original);
      else delete (window as unknown as { customElements?: unknown }).customElements;
    }
    await expect(defined).toEqual([
      "ark-input",
      "ark-calendar",
      "ark-clock",
      "ark-button",
      "ark-datepicker",
      "ark-tab",
      "ark-tabs"
    ]);
    await expect(window.customElements.get("ark-button")).toBeDefined();
  }
};

// Compostos montados com o que os faz criar outros elementos.
const SETUP: Record<string, (el: HTMLElement) => void> = {
  "ark-code-block": (el) => el.setAttribute("copy", ""),
  "ark-datepicker": (el) => {
    el.setAttribute("input", "");
    el.setAttribute("mode", "datetime");
  },
  "ark-data-view": (el) => {
    for (const [name, value] of Object.entries({
      searchable: "",
      selectable: "",
      reorderable: "",
      "page-size": "1",
      "page-sizes": "[1,2]",
      view: "table"
    })) {
      el.setAttribute(name, value);
    }
    Object.assign(el, { columns: [{ key: "name", label: "Nome", sortable: true }], rows: [{ id: 1, name: "A" }] });
  },
  "ark-kv-editor": (el) => Object.assign(el, { rows: [{ id: "1", key: "a", value: "b" }] }),
  "ark-pagination": (el) => {
    el.setAttribute("total", "50");
    el.setAttribute("page-sizes", "[10,20]");
  },
  "ark-scheduler": (el) => el.setAttribute("views", "day,week,month"),
  "ark-timeline-item": (el) => el.setAttribute("datetime", "2026-11-20")
};

export const DependenciesCoverWhatTheyCreate = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(classes.length).toBeGreaterThan(60);
    const missing: string[] = [];
    for (const element of classes) {
      const host = document.createElement(element.tagName);
      SETUP[element.tagName]?.(host);
      canvasElement.appendChild(host);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const created = new Set(
        Array.from(host.querySelectorAll("*"))
          .map((node) => node.localName)
          .filter((tag) => tag.startsWith("ark-") && byTag.has(tag))
      );
      const declared = closure(element);
      for (const tag of created) if (!declared.has(tag)) missing.push(`${element.tagName} cria ${tag}`);
      host.remove();
    }
    await waitFor(() => expect(missing).toEqual([]));
  }
};

/** O elemento e tudo o que ele criou, com os atributos em ordem e sem os números dos ids. */
const snapshot = (host: Element): string =>
  [host, ...host.querySelectorAll("*")]
    .map((el) => [el.localName, ...[...el.attributes].map(({ name, value }) => `${name}=${value}`).sort()].join(" "))
    .join("\n")
    .replace(/\d+/g, "0");

// `defer-hydration` no host: o elemento espera, mesmo já registrado, e se monta quando o atributo sai. Vale para todos, e
// também para o que o navegador avisa nesse meio-tempo: uma classe do app, o <fieldset disabled> em volta.
export const DeferHydrationWaits = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = document.createElement("fieldset");
    form.disabled = true;
    const wrong: string[] = [];
    const draw = async (tag: string, wait: boolean) => {
      const host = document.createElement(tag);
      SETUP[tag]?.(host);
      host.className = "do-app";
      if (wait) {
        host.setAttribute("defer-hydration", "");
        const before = host.outerHTML;
        canvasElement.append(form);
        form.append(host);
        // Sair e voltar à página não é o sinal, nem gravar um atributo.
        form.append(host);
        host.className = "do-app";
        if (host.outerHTML !== before) wrong.push(`${tag} não esperou`);
        host.removeAttribute("defer-hydration");
      } else {
        // Como um framework monta no cliente: a árvore entra pronta na página.
        form.append(host);
        canvasElement.append(form);
      }
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const drawn = snapshot(host);
      form.replaceChildren();
      form.remove();
      return drawn;
    };
    for (const { tagName } of classes) {
      if ((await draw(tagName, true)) !== (await draw(tagName, false))) wrong.push(`${tagName} ficou diferente`);
    }
    await expect(wrong).toEqual([]);
  }
};
