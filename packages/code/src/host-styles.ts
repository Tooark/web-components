// O tema do CodeMirror só vale do `.cm-editor` para dentro: o que é do host fica aqui. O `min-width` vai numa camada e
// num seletor sem peso, para valer a classe do app que tem o seu. O `hidden` pede `!important` porque o elemento grava
// `display: block` no próprio `style`, e numa página sem reset ele continuaria na tela.
const HOST_CSS = `
@layer base { :where(ark-code-editor) { min-width: 0; } }
ark-code-editor[hidden]:not([hidden="until-found"]) { display: none !important; }
`;

let applied = false;

/**
 * Deixa o editor encolher como item de flex ou de grade, onde uma linha comprida faria a página rolar de lado, e sumir
 * com `hidden`. A folha não passa por um `<style>`, que uma política de segurança (CSP) recusaria ao app que só dá o
 * nonce ao CodeMirror.
 */
export function ensureHostStyles(): void {
  if (applied || !document.adoptedStyleSheets) return;
  applied = true;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(HOST_CSS);
  document.adoptedStyleSheets.push(sheet);
}
