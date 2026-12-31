import { EditorView } from "@codemirror/view";
import { registerTooarkChart } from "@tooark/chart";
import { registerTooarkCode } from "@tooark/code";
import { DIAGRAM_STYLE_ID, diagramCss, registerTooarkDiagram } from "@tooark/diagram";
import { createWysiwygEditor, registerTooarkWysiwyg, WYSIWYG_STYLE_ID, wysiwygCss } from "@tooark/wysiwyg";

// Executado dentro da página nova (fresh-page.ts): os pacotes laterais, com os elementos deles registrados nela. O CSS
// de cada um só entra na página com o primeiro elemento.
registerTooarkChart();
registerTooarkCode();
registerTooarkDiagram();
registerTooarkWysiwyg();

const page = {
  EditorView,
  createWysiwygEditor,
  /** O CSS dos pacotes que o app pode servir, pelo id que eles procuram. */
  packageCss: { [DIAGRAM_STYLE_ID]: diagramCss, [WYSIWYG_STYLE_ID]: wysiwygCss }
};

/** O que a página nova dos pacotes laterais deixa no `window`. */
export type SidePackagesPage = typeof page;

Object.assign(globalThis, page);
