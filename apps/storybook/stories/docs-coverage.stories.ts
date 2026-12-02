import { ArkChart } from "@tooark/chart";
import { ArkCodeEditor } from "@tooark/code";
import { ArkDiagram } from "@tooark/diagram";
import * as components from "@tooark/web-components";
import { ArkWysiwygEditor, ArkWysiwygViewer } from "@tooark/wysiwyg";
import { expect } from "storybook/test";
import { ATTRS, EVENTS, PROPS, SHARED } from "./arg-docs-data";

// A tabela de parâmetros da Docs vem de `arg-docs-data.ts`, escrito à mão: um atributo novo sem entrada lá apareceria
// na tabela sem descrição. Esta story percorre todo elemento exportado e falha quando um atributo observado não tem
// descrição, ou quando o arquivo documenta uma tag que não existe mais.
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

export const EveryObservedAttributeIsDocumented = {
  render: () => document.createElement("div"),
  play: async () => {
    await expect(classes.length).toBeGreaterThan(65);
    const missing: string[] = [];
    for (const element of classes) {
      for (const attr of element.observedAttributes ?? []) {
        // Implementação, não parâmetro: a classe do host e os atributos que um pai grava nos filhos.
        if (attr === "class" || attr.startsWith("data-ark")) continue;
        const doc = ATTRS[element.tagName]?.[attr] ?? SHARED[attr];
        const text = typeof doc === "string" ? doc : doc?.description;
        if (!text) missing.push(`${element.tagName}: ${attr}`);
      }
    }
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
