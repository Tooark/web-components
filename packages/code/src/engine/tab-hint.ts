import { EditorState, type Extension, Prec } from "@codemirror/state";
import { EditorView, ViewPlugin, type ViewUpdate } from "@codemirror/view";
import { tabHintText } from "../i18n";

// A frase fica fora da caixa do editor, sobre a página: a cor segue o tema dela, e não o do editor. O fallback é o valor
// do token.
const VISIBLE_STYLE =
  "margin: 0.25rem 0 0; font-size: 0.75rem; line-height: 1rem; " +
  "color: var(--ark-color-fg-muted, light-dark(#64748b, #94a3b8))";

let hintSeq = 0;

/**
 * Diz como sair do editor enquanto o Tab recua: um campo que prende o Tab tem de avisar (WCAG 2.1.2). O leitor de tela
 * lê a frase como descrição do campo; com `visible`, ela também aparece embaixo do editor. Segue o idioma do editor.
 */
export function tabHint(visible: boolean): Extension {
  const plugin = ViewPlugin.define((view) => {
    const dom = document.createElement("div");
    dom.id = `ark-code-tab-hint-${++hintSeq}`;
    dom.setAttribute("data-ark", "code-editor-tab-hint");
    // Pelo CSSOM, que uma política de segurança (CSP) sem estilo embutido aceita.
    dom.style.cssText = visible ? VISIBLE_STYLE : "display: none";
    const write = (): void => {
      dom.textContent = tabHintText((text) => view.state.phrase(text));
    };
    write();
    view.dom.after(dom);
    return {
      id: dom.id,
      update: ({ startState, state }: ViewUpdate) => {
        if (startState.facet(EditorState.phrases) !== state.facet(EditorState.phrases)) write();
      },
      destroy: () => dom.remove()
    };
  });
  return [
    plugin,
    // Com a menor precedência: um `aria-describedby` que o app põe por `extensions` continua valendo.
    Prec.lowest(
      EditorView.contentAttributes.of((view) => {
        const id = view.plugin(plugin)?.id;
        return id ? { "aria-describedby": id } : null;
      })
    )
  ];
}
