# @tooark/wysiwyg

[![npm](https://img.shields.io/npm/v/@tooark/wysiwyg?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/wysiwyg)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

`<ark-wysiwyg-editor>` e `<ark-wysiwyg-viewer>`: um editor de texto rico Tiptap e o viewer somente leitura como Custom Elements, com conteúdo JSON sanitizado, grupos de toolbar opt-in e mídia externa por um gancho de upload.

🌍 **Idiomas:** [![USA Flag](https://flagcdn.com/w20/us.png) English](./README.md) · ![Brazil Flag](https://flagcdn.com/w20/br.png) **Português (este arquivo)**

---

## 📑 Conteúdo

- [Visão Geral](#-visão-geral)
- [Instalação](#-instalação)
- [Configuração](#️-configuração)
- [Componentes](#-componentes)
- [Exemplos de Uso](#-exemplos-de-uso)
- [Dependências](#-dependências)
- [Contribuição](#-contribuição)
- [Ajuda & Segurança](#-ajuda--segurança)
- [Apoie](#-apoie)
- [Licença](#-licença)

---

## 📖 Visão Geral

O pacote `@tooark/wysiwyg` fornece:

- conteúdo como JSON do Tiptap (nunca HTML cru), sanitizado ao entrar por `sanitizeWysiwygContent`: nós e marcas desconhecidos caem, `href`/`src`/`poster` restritos a http(s), mailto, tel ou caminho relativo iniciado por `/`, `#`, `?`, `./` ou `../` (`uploads/x.png` é recusado), cores validadas (hex, nome de cor CSS ou `rgb()`/`hsl()`), um link reduzido ao endereço e ao título, blocos com mais de 50 níveis de aninhamento descartados; o que é colado segue as mesmas regras;
- toolbar montada por grupos opt-in (`style`, `marks`, `color`, `align`, `lists`, `link`, `media`, `blocks`, `clear`, `history`; `all`, `none`), `role="toolbar"` com um tab stop, rótulos em `en`/`pt`/`es`;
- links com popover de URL (esquemas inseguros recusados), paletas de cor do texto e marca-texto, alinhamento, recuo de listas, limpar formatação;
- imagens e vídeos só pelo gancho `uploadFile(file, kind)` — seu storage, o JSON guarda a URL, nunca base64; sem o gancho o grupo `media` não é renderizado e nenhuma imagem ou vídeo entra por colagem, arraste ou digitando `![alt](url)`; com ele, só entram com `src` permitido; o JSON de `content` é seu, e os nós `image` e `video` que ele traz aparecem de qualquer site, com ou sem o gancho; arquivos colados/arrastados que não são imagem nem vídeo são recusados com `unsupported-type`;
- o mesmo schema no viewer; os links sempre saem com `target="_blank"` e `rel="noopener noreferrer nofollow"`, diga o documento o que disser;
- engine `createWysiwygEditor`/`createWysiwygViewer` para uso sem os elementos; tema segue a página (`theme="auto"`).

---

## 🔧 Instalação

```bash
pnpm add @tooark/wysiwyg   # o Tiptap é instalado como dependência
```

---

## ⚙️ Configuração

Registre os elementos uma vez; o pacote injeta o próprio CSS (sem Tailwind) e segue o `color-scheme` da página:

```ts
import { registerTooarkWysiwyg } from "@tooark/wysiwyg";

registerTooarkWysiwyg();
```

Em React, Vue ou Angular use os wrappers da subpath de cada pacote (`@tooark/react/wysiwyg`, `@tooark/vue/wysiwyg`, `@tooark/angular/wysiwyg`), que registram os elementos por você. A tag também funciona diretamente (os READMEs dos wrappers mostram como). Em JavaScript direto e no Angular a ordem não importa: um `content` ou `uploadFile` atribuído antes desta chamada é aplicado quando o elemento faz o upgrade. No React e no Vue, chame antes de montar o app: numa tag que ainda não foi registrada eles gravam o `content` como texto, e o editor e o viewer ficam vazios. Numa página renderizada no servidor, onde o registro espera a hidratação, use o wrapper (ou, no Vue, `:content.prop`, que vale em qualquer ordem).

Escolha os grupos da toolbar por instância com `toolbar` e, para ligar imagens e vídeos, atribua a propriedade `uploadFile` (uma função que guarda o arquivo e resolve `{ src, alt?, title?, poster? }`; pode ser uma nova a cada render).

---

## 📦 Componentes

### `ark-wysiwyg-editor`

- Atributos: `toolbar` (grupos e/ou itens separados por vírgula; `all`; `none`; padrão `style,marks,lists,link,blocks,clear,history`), `theme` (`auto` | `light` | `dark`), `placeholder`, `editable="false"` (um campo só de leitura: o Tab chega ao texto, o leitor de tela diz que ele não pode ser mudado, e Ctrl/Cmd+A seleciona só o documento), `lang` (`en` | `pt` | `es`, também com região como `pt-BR`, ou `custom`, que parte do inglês; sem ele, o padrão de `setArkLocale()` do `@tooark/core` ou do `@tooark/tokens`, acompanhado em tempo de execução), `locale-json` (um JSON de rótulos, trocados chave a chave por cima de qualquer um desses idiomas), `colors`/`highlights` (arrays JSON de cores CSS: hex, nome de cor ou `rgb()`/`hsl()`; as demais, como `oklch()` ou `var()`, são descartadas; a cor do texto vai para o documento como está e não acompanha o tema de quem o lê, e nenhuma cor sozinha mantém 4,5:1 contra o fundo claro e o escuro: num app com os dois temas, prefira só o item `highlight`, cujo texto continua escuro em ambos), `max-file-size` (bytes, padrão 10 MiB), `aria-label` (nomeia o conteúdo editável, o `role="textbox"` do Tiptap), `testid`.
- Itens da toolbar, para combinar com os grupos em `toolbar` (nomes desconhecidos são ignorados; `image`/`video` só com `uploadFile`): `heading` (seletor de estilo do bloco), `heading-1` a `heading-4`, `bold`, `italic`, `underline`, `strike`, `code`, `text-color`, `highlight`, `align-left`, `align-center`, `align-right`, `align-justify`, `bullet-list`, `ordered-list`, `outdent`, `indent`, `link`, `image`, `video`, `blockquote`, `horizontal-rule`, `clear-format`, `undo`, `redo`.
- Propriedades: `content` (JSON do Tiptap, sanitizado; atribuir não emite `ark-wysiwyg-change` e fica fora do histórico), `uploadFile`, `colors`, `highlights` (um array, ou a string JSON do atributo, que é o que um framework atribui), `resolvedTheme`, `editor` (a instância do Tiptap); métodos `insertFile(file)` e `focus()` (vai ao texto, com o cursor onde estava; o `autofocus` num `ark-dialog` ou `ark-drawer` também chega lá).
- Eventos: `ark-wysiwyg-change` (`detail` = JSON), `ark-wysiwyg-upload-error` (`detail: { reason, file, error? }`, motivos `no-uploader`, `unsupported-type`, `too-large`, `invalid-src`, `failed`, que também vale para o editor retirado da página durante o envio).
- Hooks: a raiz leva `data-ark="wysiwyg-editor"`, a toolbar `wysiwyg-editor-toolbar` e o conteúdo editável `wysiwyg-editor-content`; com `testid`, o `data-testid` é o testid e `<testid>-toolbar`/`<testid>-content`.
- Layout: o host é `display: block` (a folha de estilo do próprio pacote define, também para o viewer), então um `width` nele dimensiona o editor. Os dois hosts encolhem como item de flex ou de grade. Um elemento seu em volta deles precisa de `min-width: 0` numa linha flex, ou de uma coluna `minmax(0, 1fr)` numa grade; sem isso, uma URL comprida no texto faz a página rolar de lado no celular:

  ```css
  .comment {
    display: flex;
    gap: 12px;
  }
  .comment > .body {
    flex: 1;
    min-width: 0;
  }
  ```

- Teclado: numa lista, o Tab recua o item e o Shift+Tab o tira dela, e o Tab no começo do parágrafo logo depois de uma lista o puxa para dentro. Sem mais o que mudar, os dois levam o foco adiante, como no resto do texto. A WCAG 2.1.2 pede que a pessoa seja avisada de como sair de um campo que fica com o Tab: se o seu texto tem listas, diga isso perto do editor.

### `ark-wysiwyg-viewer`

- Atributos: `theme`, `testid`. Propriedades: `content`, `resolvedTheme`.
- Hooks: a raiz leva `data-ark="wysiwyg-viewer"` e o conteúdo `wysiwyg-viewer-content`, com o `testid` como no editor.
- Acessibilidade: o leitor de tela recebe os títulos, as listas e os links de uma página, e não um campo de edição, e a tradução do navegador alcança o texto.
- Para que serve: texto corrido escrito no `ark-wysiwyg-editor`. Markdown convertido em HTML e depois no JSON do Tiptap perde conteúdo aqui, sem aviso: uma tabela vira um parágrafo com as células coladas, uma lista de tarefas perde as caixas, os títulos 5 e 6 viram parágrafo, um bloco de código fica sem cor, um link como `licao-3.md` (sem `./`) fica só com o texto, e uma imagem com esse tipo de caminho some. Tabelas e tarefas no JSON de outro editor somem inteiras. Todo link abre em aba nova, e o `generateJSON` do Tiptap pede um DOM em Node. Para mostrar Markdown, use o parser que o seu app já tem.

### Engine e helpers

- `createWysiwygEditor(element, options)`, `createWysiwygViewer(element, options)` → `{ editor, getJSON, setContent, isActive, setEditable, setOptions, setTheme, resolvedTheme, insertFile, uploading, setLink, unsetLink, destroy }`; `setOptions` troca `label`, `placeholder`, `uploadFile` e `maxFileSize` com o editor no lugar.
- `createWysiwygExtensions({ editable, placeholder?, media? })` (`media: false`, ou uma função que o devolve, deixa de fora imagens e vídeos digitados e colados), `Video` (o nó de vídeo), `sanitizeWysiwygContent(json, schema)`, `isSafeUrl`, `isSafeColor`, `resolveWysiwygLabels`, `resolveWysiwygTheme(theme, element)`, `ARK_WYSIWYG_TOOLBAR_GROUPS`, `ARK_WYSIWYG_DEFAULT_TOOLBAR`, `EMPTY_DOC`, `DEFAULT_MAX_FILE_SIZE`, `HEADING_LEVELS`.
- Estilos: `ensureWysiwygStyles()` injeta o `wysiwygCss` no `<head>` uma única vez (um `<style>` cujo id é `WYSIWYG_STYLE_ID`); os elementos a chamam ao conectar, o engine não. Ele traz as regras de base do ProseMirror; sem ele na página, um editor do engine as recebe do `<style>` do Tiptap.
- Content-Security-Policy: onde a política recusa o `<style>`, o pacote aplica o mesmo CSS como folha adotada, e o navegador ainda avisa a recusa. Para não ter o aviso, ponha o `wysiwygCss` na página você mesmo, num arquivo seu ou num `<style nonce="…">`, com `id="ark-wysiwyg-styles"`, antes do primeiro editor.
- Tipos: `ArkWysiwygInstance`, `ArkWysiwygContent`, `ArkWysiwygEditorOptions`, `ArkWysiwygViewerOptions`, `ArkWysiwygTheme`, `ArkWysiwygLang`, `ArkWysiwygLabels`, `ArkWysiwygToolbarGroup`, `ArkWysiwygToolbarItem`, `ArkWysiwygUploader`, `ArkWysiwygUploadKind`, `ArkWysiwygUploadResult`, `ArkWysiwygUploadError`, `ArkWysiwygUploadErrorReason`, `JSONContent` (reexportado).

---

## 📝 Exemplos de Uso

### Editor com upload de mídia e um viewer

```ts
const editor = document.querySelector("ark-wysiwyg-editor")!;
editor.setAttribute("toolbar", "style,marks,color,lists,link,media,history");
editor.uploadFile = async (file, kind) => {
  const url = await api.enviar(file); // seu storage; kind é "image" | "video"
  return { src: url, alt: file.name };
};
editor.content = jsonSalvo; // sanitizado ao entrar
editor.addEventListener("ark-wysiwyg-change", (event) => salvar((event as CustomEvent).detail));
editor.addEventListener("ark-wysiwyg-upload-error", (event) => {
  toast.error(`Upload recusado: ${(event as CustomEvent).detail.reason}`);
});

document.querySelector("ark-wysiwyg-viewer")!.content = jsonSalvo;
```

Todo arquivo `image/*` chega ao `uploadFile`, SVG incluído, e um SVG aberto direto roda os scripts dele no domínio que o serve. No servidor, aceite só uma lista de formatos, conferidos pelo conteúdo do arquivo, ou sirva os envios de outro domínio.

### Sanitizando conteúdo também fora do editor

```ts
import { createWysiwygViewer, sanitizeWysiwygContent } from "@tooark/wysiwyg";

// O viewer já sanitiza no setContent; o helper é exportado para a sua própria camada de validação.
const viewer = createWysiwygViewer(document.createElement("div"));
const seguro = sanitizeWysiwygContent(jsonNaoConfiavel, viewer.editor.schema); // javascript:, data:, nós desconhecidos caem
viewer.destroy();
```

Um nó ou uma marca de uma extensão sua, que o schema passado declara, mantém os atributos como vieram: confira-os você.

---

## 📋 Dependências

Instaladas automaticamente, salvo as marcadas como peer, que ficam por sua conta (os ranges são os que o pacote declara).

| Pacote                                                                                         | Versão  | Descrição                                                                 |
| ---------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------- |
| [`@tiptap/core`](https://www.npmjs.com/package/@tiptap/core)                                   | ^3.35.3 | Núcleo do editor Tiptap (ProseMirror)                                     |
| [`@tiptap/extension-highlight`](https://www.npmjs.com/package/@tiptap/extension-highlight)     | ^3.35.3 | Marca-texto multicolor (`<mark>`)                                         |
| [`@tiptap/extension-image`](https://www.npmjs.com/package/@tiptap/extension-image)             | ^3.35.3 | Nó de imagem (base64 desligado)                                           |
| [`@tiptap/extension-placeholder`](https://www.npmjs.com/package/@tiptap/extension-placeholder) | ^3.35.3 | Placeholder do documento vazio                                            |
| [`@tiptap/extension-text-align`](https://www.npmjs.com/package/@tiptap/extension-text-align)   | ^3.35.3 | Alinhamento de parágrafos e títulos                                       |
| [`@tiptap/extension-text-style`](https://www.npmjs.com/package/@tiptap/extension-text-style)   | ^3.35.3 | Marca de estilo de texto com cor                                          |
| [`@tiptap/pm`](https://www.npmjs.com/package/@tiptap/pm)                                       | ^3.35.3 | Pacotes ProseMirror usados pelo Tiptap                                    |
| [`@tiptap/starter-kit`](https://www.npmjs.com/package/@tiptap/starter-kit)                     | ^3.35.3 | Nós e marcas base (parágrafo, título, listas, negrito, link, sublinhado…) |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens)                               | ^1.14.1 | Design tokens (cores, tamanhos, motion) e tipos primitivos                |
| [`tslib`](https://www.npmjs.com/package/tslib)                                                 | ^2.9.1  | Helpers de runtime do TypeScript                                          |

---

## 🪪 Contribuição

Contribuições são bem-vindas! Abra issues e pull requests no repositório [Tooark/web-components](https://github.com/Tooark/web-components/issues); o [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) cobre o fluxo, a convenção de commits e o checklist. O `@tooark/wysiwyg` é publicado em conjunto com todos os outros pacotes `@tooark/*`, numa única versão.

---

## 🆘 Ajuda & Segurança

- ❓ **Dúvidas, bugs e ideias** — veja o [SUPPORT.md](https://github.com/Tooark/web-components/blob/main/SUPPORT.md) para escolher o canal certo
- 🔒 **Vulnerabilidades de segurança** — **não** abra issue pública; siga o [SECURITY.md](https://github.com/Tooark/web-components/blob/main/SECURITY.md)

---

## 💖 Apoie

Se este projeto ajuda no seu dia a dia, considere apoiar o desenvolvimento:

- 💙 [GitHub Sponsors](https://github.com/sponsors/paulosfjunior)
- ☕ [Ko-fi](https://ko-fi.com/paulosfjunior)

Cada contribuição ajuda a manter o projeto ativo e em evolução. Obrigado! 🙏

---

## 📄 Licença

Este projeto está licenciado sob a licença Apache 2.0. Veja o arquivo [LICENSE](https://github.com/Tooark/web-components/blob/main/LICENSE) para mais detalhes.
