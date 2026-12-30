/// <reference types="vite/client" />
import { ArkChart } from "@tooark/chart";
import { ArkCodeEditor } from "@tooark/code";
import { ArkDiagram } from "@tooark/diagram";
import * as components from "@tooark/web-components";
import { ArkWysiwygEditor, ArkWysiwygViewer } from "@tooark/wysiwyg";
import { expect } from "storybook/test";
import { argKey, withDocs } from "./arg-docs";
import { ATTRS, EVENTS, PROPS, SHARED } from "./arg-docs-data";

// A tabela de parâmetros da Docs vem de `arg-docs-data.ts`, escrito à mão: um atributo novo sem entrada lá apareceria
// na tabela sem descrição. Esta story percorre todo elemento exportado e falha quando um atributo observado não tem
// descrição, ou quando o arquivo documenta uma tag que não existe mais. A última cuida da barra lateral.
const meta = {
  title: "Core/Docs",
  // Só teste (não há o que ver): roda na suíte, mas fica fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

type ElementClass = { tagName: string; observedAttributes?: string[] };

const classes = [
  ...(Object.values(components) as unknown[]),
  ArkChart,
  ArkCodeEditor,
  ArkDiagram,
  ArkWysiwygEditor,
  ArkWysiwygViewer
].filter(
  (value): value is ElementClass =>
    typeof value === "function" && typeof (value as { tagName?: unknown }).tagName === "string"
);

/** Membros públicos que só o componente pai chama: não são API do app, e ficam fora da tabela. */
const INTERNAL: Record<string, string[]> = { "ark-tree-item": ["toggleElement", "checkElement", "syncStructure"] };

// Só o texto do fonte separa o público do privado: em execução o `private` do TypeScript não existe.
const sources = import.meta.glob<string>(
  "../../../packages/{web-components,chart,code,diagram,wysiwyg}/src/components/ark-*.ts",
  { query: "?raw", import: "default" }
);
/** Cada classe exportada com o corpo dela, que termina na chave da primeira coluna. */
const CLASS = /^export class \w+ extends \w+ \{\n(.*?)^\}/gms;
/** O nome de cada membro público: no recuo de um membro de classe, sem `private`, `protected` nem `static` antes. */
const MEMBER = /^ {2}(?:(?:declare|override|readonly|async|get|set) )*([a-z]\w*)[?!]?(?:[(<:;]| =)/gm;

// Um método ou uma propriedade JS que não está em `PROPS` nem aparece na página do componente: quem lê a Docs não sabe que
// ele existe. Esta story lê os membros públicos de cada classe e falha com os que faltam ali.
export const EveryPublicMemberIsDocumented = {
  render: () => document.createElement("div"),
  play: async () => {
    const members = new Map<string, Set<string>>();
    for (const source of await Promise.all(Object.values(sources).map((load) => load()))) {
      for (const [, body] of source.matchAll(CLASS)) {
        const tag = body.match(/^ {2}static readonly tagName.* = "(.+)";$/m)?.[1];
        if (tag) members.set(tag, new Set(Array.from(body.matchAll(MEMBER), ([, name]) => name)));
      }
    }
    // Nenhuma classe escapa da leitura, e ela acha os membros: sem isto, um fonte escrito de outro jeito passaria calado.
    await expect([...members.keys()].sort()).toEqual(classes.map((element) => element.tagName).sort());
    await expect([...members.values()].reduce((total, names) => total + names.size, 0)).toBeGreaterThan(600);

    const missing: string[] = [];
    for (const { tagName, observedAttributes = [] } of classes) {
      const known = new Set([
        ...[...observedAttributes, ...Object.keys(ATTRS[tagName] ?? {})].map(argKey),
        ...Object.keys(PROPS[tagName] ?? {}).map((name) => name.replace(/\(.*/, "")),
        ...(INTERNAL[tagName] ?? [])
      ]);
      for (const name of members.get(tagName) ?? []) {
        // Os que o navegador chama (connectedCallback, formResetCallback...) não são de ninguém mais.
        if (name !== "constructor" && !name.endsWith("Callback") && !known.has(name))
          missing.push(`${tagName}: ${name}`);
      }
    }
    await expect(missing).toEqual([]);
  }
};

export const EveryObservedAttributeIsDocumented = {
  render: () => document.createElement("div"),
  play: async () => {
    await expect(classes.length).toBeGreaterThan(65);
    const missing: string[] = [];
    for (const element of classes) {
      for (const attr of element.observedAttributes ?? []) {
        // Implementação, não parâmetro: a classe e o `tabindex` do host, e os atributos que um pai grava nos filhos.
        if (attr === "class" || attr === "tabindex" || attr.startsWith("data-ark")) continue;
        const doc = ATTRS[element.tagName]?.[attr] ?? SHARED[attr];
        const text = typeof doc === "string" ? doc : doc?.description;
        if (!text) missing.push(`${element.tagName}: ${attr}`);
      }
    }
    await expect(missing).toEqual([]);
  }
};

// Sem o tipo, a linha da tabela não diz se o atributo é de presença ou se leva um valor.
export const EveryRowIsTypedOnce = {
  render: () => document.createElement("div"),
  play: async () => {
    const untyped = classes.flatMap(({ tagName }) =>
      Object.entries(withDocs(tagName))
        .filter(([key, row]) => !/^(evento|js):/.test(key) && !row.table?.type)
        .map(([key]) => `${tagName}: ${key}`)
    );
    await expect(untyped).toEqual([]);

    // O tipo do elemento vale sobre o comum: `description` é um texto no ark-empty, e `wrap`, no ark-textarea, não
    // recebe o padrão de um booleano.
    await expect(withDocs("ark-empty").description.table?.type).toEqual({ summary: "string" });
    await expect(withDocs("ark-textarea").wrap.table).toEqual({ type: { summary: "string" } });

    // O que a página já descreve não sai de novo. O controle de um atributo não conta: a propriedade tem o texto dela.
    const names = (rows: ReturnType<typeof withDocs>) => Object.entries(rows).map(([key, row]) => row.name ?? key);
    const described = names(withDocs("ark-data-view", { rows: { control: false }, "ark-reorder": { control: false } }));
    await expect(described.filter((name) => name === "rows" || name === "ark-reorder")).toHaveLength(2);
    const controlled = names(withDocs("ark-kv-editor", { rows: { control: "object" } }));
    await expect(controlled.filter((name) => name === "rows")).toHaveLength(2);
  }
};

// Um atributo que só o CSS lê (`ark-card[wrap-actions]`) não está em observedAttributes, e a primeira story não o vê.
// Os atributos saem dos seletores do CSS carregado na página.
export const EveryAttributeOfTheCssIsDocumented = {
  render: () => document.createElement("div"),
  play: async () => {
    const found = new Set<string>();
    const visit = (rules: CSSRuleList): void => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSStyleRule) {
          for (const [, tag, attrs] of rule.selectorText.matchAll(
            /(ark-[\w-]+)((?:\[[^\]]*\]|:not\(\[[^\]]*\]\))+)/g
          )) {
            for (const [, attr] of attrs.matchAll(/\[([\w-]+)/g)) {
              if (!/^(data-|aria-|slot$|hidden$|role$)/.test(attr)) found.add(`${tag}: ${attr}`);
            }
          }
        }
        if ("cssRules" in rule) visit(rule.cssRules as CSSRuleList);
      }
    };
    for (const sheet of Array.from(document.styleSheets)) visit(sheet.cssRules);
    await expect(Array.from(found)).toContain("ark-card: wrap-actions");
    const missing = Array.from(found).filter((pair) => {
      const [tag, attr] = pair.split(": ");
      return !ATTRS[tag]?.[attr] && !SHARED[attr];
    });
    await expect(missing).toEqual([]);
  }
};

export const NoEntryForAMissingTag = {
  render: () => document.createElement("div"),
  play: async () => {
    const tags = new Set(classes.map((element) => element.tagName));
    const unknown: string[] = [];
    for (const [name, table] of Object.entries({ ATTRS, EVENTS, PROPS })) {
      for (const tag of Object.keys(table)) if (!tags.has(tag)) unknown.push(`${name}: ${tag}`);
    }
    await expect(unknown).toEqual([]);
  }
};

const pages = import.meta.glob<string>("./*.stories.ts", { query: "?raw", import: "default", eager: true });

// A barra lateral é a lista dos componentes, cada um numa página `Pacote/ArkNome`. Uma página só de teste leva as duas
// marcas que a tiram dali e da Docs.
export const SidebarListsOnlyComponents = {
  render: () => document.createElement("div"),
  play: async () => {
    await expect(Object.keys(pages).length).toBeGreaterThan(80);
    const wrong = Object.entries(pages).filter(([, source]) => {
      const meta = source.slice(0, source.indexOf("\nexport default"));
      const component = /^ {2}title: "\w+\/Ark\w+",$/m.test(meta);
      return component === meta.includes('\n  tags: ["!dev", "!autodocs"]');
    });
    await expect(wrong.map(([file]) => file)).toEqual([]);
  }
};
