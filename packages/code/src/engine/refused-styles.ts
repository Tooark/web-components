import type { EditorView } from "@codemirror/view";

/** A folha que vale no lugar do `<style>` recusado: uma por página, como ele. */
let sheet: CSSStyleSheet | undefined;

/**
 * O CodeMirror põe o CSS de todos os editores num `<style>` da página, que uma política de segurança (CSP) sem estilo
 * embutido recusa a quem não deu o nonce (`EditorView.cspNonce`). Só nesse caso o mesmo texto entra como folha adotada,
 * antes das outras, como o CodeMirror faz num shadow root. Chamada de novo a cada tema que ele acrescenta: um
 * `MutationObserver` não serve, porque o Firefox não o avisa quando um `<style>` muda pelo `textContent`.
 */
export function adoptRefusedStyles(view: EditorView): void {
  // Com o espaço: `.ͼ1` também é o começo da classe de outro tema.
  const base = `.${view.themeClasses.split(" ")[0]} `;
  const refused = [...document.head.querySelectorAll("style")].find(
    (style) => !style.sheet && style.textContent.includes(base)
  );
  if (!refused || !document.adoptedStyleSheets) return;
  if (!sheet) {
    sheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [sheet, ...document.adoptedStyleSheets];
  }
  sheet.replaceSync(refused.textContent);
}
