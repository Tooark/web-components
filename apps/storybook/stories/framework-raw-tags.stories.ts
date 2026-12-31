// O compilador JIT precisa estar carregado antes de qualquer classe decorada do Angular.
import "@angular/compiler";
import { Component, CUSTOM_ELEMENTS_SCHEMA, createComponent, provideZonelessChangeDetection } from "@angular/core";
import { createApplication } from "@angular/platform-browser";
import { ArkChart } from "@tooark/chart";
import { ArkCodeEditor } from "@tooark/code";
import { ArkDiagram } from "@tooark/diagram";
import * as components from "@tooark/web-components";
import { ArkWysiwygEditor, ArkWysiwygViewer } from "@tooark/wysiwyg";
import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect } from "storybook/test";
import { createApp, h, nextTick, shallowRef } from "vue";
import { argKey, withDocs } from "./arg-docs";

// A tag crua num template, sem o wrapper: o framework grava a propriedade quando a acha no elemento. Sem ela, o Vue
// escreve `false` como o texto "false", que liga o atributo, e o Angular cria uma propriedade solta, que ninguém lê: o
// campo trava com `:disabled="false"` e continua livre com `[disabled]="true"`.
const meta = {
  title: "Integration/Framework Raw Tags",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

type Ctx = { canvasElement: HTMLElement };
type AnyElement = HTMLElement & Record<string, unknown>;

const TAGS = [
  ...(Object.values(components) as unknown[]),
  ArkChart,
  ArkCodeEditor,
  ArkDiagram,
  ArkWysiwygEditor,
  ArkWysiwygViewer
].flatMap((value) => (typeof value === "function" && "tagName" in value ? [String(value.tagName)] : []));

// Lidos da tabela da Docs, que diz o tipo e o padrão de cada atributo: um booleano novo entra aqui sozinho, e falha se
// ficar sem a propriedade.
function booleans(tag: string, byDefault: "off" | "on" = "off"): string[] {
  return Object.entries(withDocs(tag))
    .filter(([, { table }]) => table?.type?.summary === "boolean")
    .filter(([, { table }]) => (table?.defaultValue?.summary === "true" ? "on" : "off") === byDefault)
    .map(([name]) => name)
    .filter((name) => !name.includes(":"));
}

/** Os nomes por que um template procura a propriedade: camelCase, o do atributo (Vue) e `readOnly` (Angular). */
function namesOf(attr: string): string[] {
  return [...new Set([argKey(attr), attr, attr === "readonly" ? "readOnly" : attr])];
}

export const EveryBooleanIsAProperty = {
  render: () => document.createElement("div"),
  play: async () => {
    const problems: string[] = [];
    let total = 0;
    for (const tag of TAGS) {
      const { booleanProps } = customElements.get(tag) as unknown as { booleanProps?: readonly string[] };
      for (const attr of booleans(tag)) {
        total += 1;
        const byTheRegistry = booleanProps?.includes(argKey(attr));
        // `hidden` e `autofocus` são do navegador, que já faz o par com o atributo.
        if (attr in HTMLElement.prototype) continue;
        for (const name of namesOf(attr)) {
          const el = document.createElement(tag) as AnyElement;
          const observer = new MutationObserver(() => {});
          observer.observe(el, { attributeFilter: [attr] });
          // O Vue olha o tipo da propriedade para saber o que fazer com "" e com a prop ausente.
          if (typeof el[name] !== "boolean") problems.push(`${tag}.${name} é ${typeof el[name]}`);
          for (const [on, values] of [
            [true, [true, "", "true"]],
            [false, [false, "false", null, undefined]]
          ] as const) {
            for (const value of values) {
              el[name] = value;
              // O getter de um painel diz se ele está aberto, e o da aba, se ela tem o "x": lá quem responde é o atributo.
              const reads = byTheRegistry ? el[name] === on : true;
              if (!reads || el.hasAttribute(attr) !== on) problems.push(`${tag}.${name} = ${String(value)}`);
            }
            // Só o primeiro valor muda o atributo: os outros não o escrevem de novo.
            const writes = observer.takeRecords().length;
            if (byTheRegistry && writes !== 1) problems.push(`${tag}.${name}: ${writes} escritas para ${on}`);
          }
        }
      }
      // O que nasce ligado fica sem o nome do atributo: os wrappers do Vue passam por ele `undefined` (não diz nada) ou
      // o texto "false", e numa propriedade booleana os dois dariam no mesmo.
      for (const attr of booleans(tag, "on")) {
        if (attr.includes("-") && attr in document.createElement(tag))
          problems.push(`${tag}.${attr} não devia existir`);
      }
    }
    await expect(problems).toEqual([]);
    await expect(total).toBeGreaterThan(140);
  }
};

// A propriedade gravada antes do registro (o Angular grava, o Vue escreve o atributo) espera no nó, e o upgrade a entrega
// ao setter. Um documento sem janela não faz upgrade: o nó criado nele é uma tag ainda sem registro.
export const SetBeforeTheRegistration = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const detached = document.implementation.createHTMLDocument("");
    const problems: string[] = [];
    for (const tag of TAGS) {
      for (const attr of booleans(tag).filter((name) => !(name in HTMLElement.prototype))) {
        for (const name of namesOf(attr)) {
          const el = detached.createElement(tag) as AnyElement;
          el[name] = true;
          canvasElement.append(document.adoptNode(el));
          if (!el.hasAttribute(attr)) problems.push(`${tag}.${name} não chegou ao atributo`);
          if (Object.getOwnPropertyDescriptor(el, name)) problems.push(`${tag}.${name} ficou no nó`);
          el.remove();
        }
      }
    }
    await expect(problems).toEqual([]);
  }
};

/** A tag na tela, com todos os booleanos dela ligados à mesma variável, que `set` troca. */
type Mounted = { set: (value: unknown) => void | Promise<void>; destroy: () => void };
type Mount = (host: HTMLElement, tag: string, names: string[]) => Mounted;

async function expectToFollow(canvasElement: HTMLElement, mount: Mount): Promise<void> {
  const problems: string[] = [];
  for (const tag of TAGS) {
    // O balão só abre com um gatilho dentro.
    const attrs = booleans(tag).filter((attr) => tag !== "ark-tooltip" || attr !== "open");
    // Pelo nome do atributo, como no HTML, e pelo camelCase das propriedades.
    for (const names of [attrs, attrs.map(argKey)]) {
      const host = document.createElement("div");
      canvasElement.append(host);
      const { set, destroy } = mount(host, tag, names);
      for (const value of [false, true, false, true, undefined, true, null]) {
        await set(value);
        const el = host.querySelector(tag);
        attrs.forEach((attr, index) => {
          if (el?.hasAttribute(attr) !== Boolean(value)) problems.push(`${tag} ${names[index]} = ${value}`);
        });
      }
      destroy();
      host.remove();
    }
  }
  await expect([...new Set(problems)]).toEqual([]);
}

export const VueTemplate = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    await expectToFollow(canvasElement, (host, tag, names) => {
      const value = shallowRef<unknown>(false);
      const app = createApp({ render: () => h(tag, Object.fromEntries(names.map((name) => [name, value.value]))) });
      app.mount(host);
      return {
        set: (next) => {
          value.value = next;
          return nextTick();
        },
        destroy: () => app.unmount()
      };
    });
  }
};

export const AngularTemplate = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
    await expectToFollow(canvasElement, (hostElement, tag, names) => {
      const bindings = names.map((name) => `[${name}]="value"`).join(" ");
      const Host = Component({ schemas: [CUSTOM_ELEMENTS_SCHEMA], template: `<${tag} ${bindings}></${tag}>` })(
        class {
          value: unknown = false;
        }
      );
      const view = createComponent(Host, { environmentInjector: app.injector, hostElement });
      return {
        set: (next) => {
          view.instance.value = next;
          view.changeDetectorRef.detectChanges();
        },
        destroy: () => view.destroy()
      };
    });
    app.destroy();
  }
};

// O React tira o atributo com `false`, e por isso não dependia da propriedade. Agora passa por ela, e tem de dar no mesmo.
export const ReactTemplate = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    await expectToFollow(canvasElement, (host, tag, names) => {
      const root = createRoot(host);
      return {
        set: (value) => {
          const props = Object.fromEntries(names.map((name) => [name, value]));
          flushSync(() => root.render(createElement(tag, props)));
        },
        destroy: () => root.unmount()
      };
    });
  }
};
