import type { ArkCodeEditor } from "@tooark/code";
import { ArkCodeEditor as ReactArkCodeEditor } from "@tooark/react/code";
import { ArkCodeEditor as VueArkCodeEditor } from "@tooark/vue/code";
import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, userEvent, waitFor } from "storybook/test";
import { createApp, h, nextTick, shallowRef } from "vue";

const meta = {
  title: "Integration/Framework Code Editor",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

/** Os quatro recursos que nascem ligados e o app desliga com `false`. */
type Features = { lineNumbers?: boolean; fold?: boolean; tabIndent?: boolean; autocomplete?: boolean };

const COMPLETIONS = [{ label: "apiVersion" }, { label: "apiGroup" }];

function every(on: boolean | undefined): Features {
  return { lineNumbers: on, fold: on, tabIndent: on, autocomplete: on };
}

/** O que o editor faz de fato, e não só os atributos: calhas, Tab e a lista de sugestões. */
async function featuresOf(editor: ArkCodeEditor): Promise<Features> {
  const content = editor.querySelector<HTMLElement>(".cm-content")!;
  editor.value = "";
  await userEvent.click(content);
  const tab = new KeyboardEvent("keydown", { key: "Tab", keyCode: 9, bubbles: true, cancelable: true });
  const tabIndent = !content.dispatchEvent(tab);
  editor.value = "";
  await userEvent.keyboard("{Control>} {/Control}");
  // A lista abre depois de consultar as fontes: espera um pouco antes de dar por ausente.
  const autocomplete = await waitFor(
    () => expect(editor.ownerDocument.querySelector(".cm-tooltip-autocomplete")).not.toBeNull(),
    { timeout: 400 }
  ).then(
    () => true,
    () => false
  );
  await userEvent.keyboard("{Escape}");
  return {
    lineNumbers: editor.querySelector(".cm-lineNumbers") !== null,
    fold: editor.querySelector(".cm-foldGutter") !== null,
    tabIndent,
    autocomplete
  };
}

// Prop ausente, desligada, ausente de novo, ligada: o recurso só fica desligado enquanto a prop é `false`.
const SEQUENCE = [undefined, false, undefined, true, false, true];

export const VueFeaturesOnByDefault = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const features = shallowRef<Features>({});
    const app = createApp({
      setup: () => () => h(VueArkCodeEditor, { ...features.value, completions: COMPLETIONS, "aria-label": "Corpo" })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = document.createElement("div");
    canvasElement.append(host);
    app.mount(host);
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    // Sem as props, nada é gravado no elemento.
    await expect(editor.getAttributeNames().filter((name) => /^(fold|autocomplete|line-|tab-)/.test(name))).toEqual([]);
    for (const on of SEQUENCE) {
      features.value = every(on);
      await nextTick();
      await expect([on, await featuresOf(editor)]).toEqual([on, every(on !== false)]);
    }
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

export const ReactFeaturesBackOn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const host = document.createElement("div");
    canvasElement.append(host);
    const root = createRoot(host, { onUncaughtError: (error) => errors.push(error) });
    const render = (features: Features): void =>
      flushSync(() =>
        root.render(createElement(ReactArkCodeEditor, { ...features, completions: COMPLETIONS, "aria-label": "Corpo" }))
      );
    render({});
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    for (const on of SEQUENCE) {
      render(every(on));
      await expect([on, await featuresOf(editor)]).toEqual([on, every(on !== false)]);
    }
    await expect(errors).toEqual([]);
    root.unmount();
  }
};
