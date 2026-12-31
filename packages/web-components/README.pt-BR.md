# @tooark/web-components

[![npm](https://img.shields.io/npm/v/@tooark/web-components?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/web-components)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

Os Custom Elements nativos (`ark-*`) do design system Tooark, estilizados com Tailwind v4 sobre design tokens — acessibilidade, teclado e motion embutidos, uma única folha de estilo, nenhum framework necessário.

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

O pacote `@tooark/web-components` fornece:

- 67 elementos: botões e toggles, campos de formulário (input, textarea, select, combobox, checkbox, radio, switch, file input, datepicker, editor chave/valor), overlays sobre a Popover API (dialog, drawer, menu, popover, tooltip, paleta de comandos, toaster), layout (card, tabs, accordion, split pane, carousel), dados (data view em tabela ou cards, paginação, árvore), feedback (alert, badge, progress, spinner, skeleton, empty, status dot) a família calendário/relógio/agenda, o tempo relativo (`ark-time`) e um bloco de código só de leitura (`ark-code-block`);
- light DOM: os componentes nunca movem nem envolvem os seus filhos; o host é o controle ou o container;
- `styles.css` é a única folha de estilo necessária: tokens, presets de motion e estilos dos componentes, tudo com prefixo (`ark:*`, `--ark-*`), sem reset global;
- temas por `color-scheme` (`theme="light|dark"` por elemento), tamanhos `xs…xl`, intents `primary…neutral`, `rounded`;
- eventos como `CustomEvent` (`change`, `ark-change`, `ark-select`, …), `testid` repassado como `data-testid` a cada parte interna para E2E.

---

## 🔧 Instalação

```bash
pnpm add @tooark/web-components   # traz @tooark/core e @tooark/tokens como dependências dele
```

Essas dependências são transitivas: com pnpm (`node_modules` isolado) o seu código não consegue importá-las. Quando ele importar `toast` ou `announce` do `@tooark/core` (como nos exemplos abaixo), instale o core também:

```bash
pnpm add @tooark/web-components @tooark/core
```

Usa React, Vue ou Angular? Instale `@tooark/react`, `@tooark/vue` ou `@tooark/angular`: eles dependem deste pacote, acrescentam wrappers tipados e reexportam o `toast`.

**Navegadores:** Chrome e Edge 123, Firefox 128 e Safari 17.5 (macOS e iOS), ou mais novos. [O que falta abaixo disso](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#navegadores-suportados).

---

## ⚙️ Configuração

Importe a folha de estilo uma vez e registre os elementos antes de usá-los:

```ts
import { registerTooarkComponents } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

registerTooarkComponents(); // idempotente
```

Uma propriedade JS atribuída a uma tag crua antes desta chamada é aplicada quando o elemento faz o upgrade, então em JavaScript direto e no Angular (`[options]`) a ordem não importa. O React e o Vue gravam texto numa tag que ainda não foi registrada, e uma lista, um objeto ou uma função se perde: neles, chame antes de montar o app. Os READMEs do [`@tooark/react`](https://www.npmjs.com/package/@tooark/react) e do [`@tooark/vue`](https://www.npmjs.com/package/@tooark/vue) trazem a saída para uma página renderizada no servidor, onde o registro espera a hidratação.

**Bundles menores: `registerTooarkElements`.** O `registerTooarkComponents()` registra todos os elementos, então o bundle leva todos, usados ou não: cerca de 565 kB minificado e antes da compressão (133 kB em gzip), sem contar o `@tooark/core`. O `registerTooarkElements` registra só as classes que você passa, e o que cada uma cria por dentro ou coordena (os itens de um menu, o input e o calendário de um datepicker): cerca de 20 kB para o `ArkButton`, 31 kB para `ArkButton` e `ArkDialog`.

```ts
import { ArkButton, ArkDialog, registerTooarkElements } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

registerTooarkElements(ArkButton, ArkDialog); // os que a sua página escreve
```

A folha de estilo não diminui com isso: é um arquivo só para todos os componentes, cerca de 128 kB minificada (19 kB em gzip).

Declare o `color-scheme` da página para escolher o tema (`light`, `dark` ou `light dark` para seguir o sistema); `theme="light|dark"` num elemento força um lado, e `lang="en|pt|es"` nos elementos que mostram texto; uma tag com região (`pt-BR`, `es-419`) usa o idioma base. O `locale-json` troca os textos chave a chave por cima do idioma do `lang` (`lang="pt" locale-json='{"close":"Sair"}'`), e `lang="custom"` parte do inglês. Para definir o idioma uma vez para o app, chame `setArkLocale("pt-BR")` do `@tooark/core`: todo elemento sem `lang` próprio segue, inclusive os já montados.

No iPhone, o Safari amplia a página quando um campo com letra menor que 16 px recebe o foco. Uma linha do seu CSS evita isso, `--ark-field-font-min: 16px` em `:root` dentro de `@media (pointer: coarse)`; ela está no README da raiz, com as outras opções para [campos no celular](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#campos-no-celular).

Dois casos pedem uma linha no seu app, os dois no [README da raiz](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#tema-e-design-tokens): um reset global, ou a base do Tailwind v3, vai em `@layer base.app`, porque CSS fora de qualquer layer vence os componentes; e um build de produção com o Vite 8 só respeita o `theme` de um elemento com `css: { lightningcss: { exclude: Features.LightDark } }`.

---

## 📦 Componentes

- `ark-accordion` / `ark-accordion-item` — Seções que abrem e fecham: cada item monta o próprio título com um `<button aria-expanded>`, `slot="actions"` fora do botão, os outros filhos são o painel; uma aberta por vez ou `multiple`, setas/Home/End entre os cabeçalhos, `ark-toggle` com `{ open, value }`.
- `ark-alert` — Alerta/banner: o host é a caixa na cor suave do intent, os filhos são a mensagem (texto livre ou elementos), `slot="icon"` à esquerda, `slot="action"` à direita, `heading`, `dismissible` com saída animada, `live` region (`status`/`alert`).
- `ark-avatar` — Avatar (`role="img"` nomeado por `name`): iniciais de `name`, imagem `src` que cai para as iniciais em erro de carga, `size`, `shape` circle/square, `color` própria, `variant` soft/solid.
- `ark-badge` — Rótulo curto de status/categoria: intents, `soft`/`solid`/`outline`, `xs`–`md`, `rounded`, `color` própria via `color-mix`. O host é o badge; ícone e texto ficam como filhos.
- `ark-breadcrumb` / `ark-breadcrumb-item` — Trilha de navegação: o landmark `navigation`, itens com link esticado e `ark-navigate` cancelável, a página atual com `aria-current="page"` (por padrão o último item), separadores fora da ordem de leitura.
- `ark-button` — Intents, tamanhos, variantes (solid/outline/ghost/soft), `rounded` (até `full`), estados `loading`/`icon-only`/`full-width`, feedback `status` (glifo de sucesso/erro + anúncio), modo link (`href`) e formulário (`type="submit"` é o botão padrão do formulário, então Enter nos campos de texto envia).
- `ark-button-group` — Grupo de `ark-button` (`role="group"`): colados por padrão (um contorno só, com divisa entre os botões) ou `spaced`; `orientation`, `full-width`; `variant`/`intent`/`size`/`rounded`/`theme`/`disabled` valem para todos os botões. O botão dividido é este grupo mais um `ark-menu`.
- `ark-calendar` — Grid de mês inline (no estilo do DateCalendar do MUI): localizado, teclado WAI-ARIA, motion, views de mês/ano no título e eventos com cor (`dots`/`count`/`list`).
- `ark-card` — Cartão: o host é a caixa (`surface`, `border`, `rounded`) e uma grid: `heading` (h2) ou `slot="header"` com `slot="actions"` na linha de cima, filhos sem slot como corpo, `slot="footer"` por último com divisor; `padding` none–lg.
- `ark-carousel` — CSS scroll snap nativo (touch/trackpad rolam nativamente, arrasto com mouse emulado), autoplay, loop, dots e setas. Os slides continuam sendo seus filhos diretos.
- `ark-checkbox` — Checkbox desenhado pelo componente (botão `role="checkbox"` + input nativo oculto para formulário e `<fieldset disabled>`): `checked`, `indeterminate`, `label`/`aria-label`/filhos livres como rótulo, dica `helper` abaixo dele, tamanhos, intents. Emite `change`.
- `ark-clock` — Seleção de hora em colunas digitais (hora/minuto/segundo), 24h/12h, step de minutos, localizado.
- `ark-code-block` — Bloco de código só de leitura a partir de `code` (texto, nunca HTML), com números de linha, linhas destacadas, quebra, altura máxima, nome do arquivo e cópia opcionais; o realce vem de uma função `highlight` (`@tooark/code/highlight` monta uma com parsers do lezer, sem levar o CodeMirror para o bundle). Dentro de um item de flex ou de grade seu, esse item precisa de `min-width: 0` (uma coluna de grade, `minmax(0, 1fr)`), senão uma linha comprida faz a página rolar de lado no celular.
- `ark-color-swatches` — Paleta de cores como `radiogroup`: amostras de `colors` (`{ name, value }[]`, atributo JSON ou propriedade JS), `value`, setas navegam, `disabled`, `size`. Emite `change` com o valor.
- `ark-command-item` — Item da paleta de comandos (o host é o `role="option"`): filhos livres, `slot="trailing"` para o atalho, `value`, `group`, `label` (texto do filtro), `disabled`. Emite `ark-select`.
- `ark-combobox` — Campo com busca e lista (combobox da WAI-ARIA): digitar filtra as opções (sem caixa e sem acento) e o valor só pode ser uma delas; setas, Enter, Esc, `clearable`, `mode="server"` com `ark-query`, um input oculto para o formulário, `change` com `{ value, option }`.
- `ark-command-palette` — Paleta de comandos sobre a Popover API: campo de busca (um `ark-input` próprio), filhos `ark-command-item` agrupados e filtrados (`filter`) ou buscados pelo app (`ark-query`), setas + Enter, `hotkey` (`/`, `mod+k`), `hint` e `busy` para a mensagem de vazio. Emite `ark-select`, `ark-query`, `ark-open`, `ark-close`.
- `ark-copy-button` — Botão de copiar: estende o `ark-button` (mesmas variantes, tamanhos, `icon-only`, formulário, hooks); copia `value` ou o elemento de `for`, troca o ícone por um check e o texto/`title` por "copiado" durante `feedback-ms`, anuncia. Emite `ark-copy`.
- `ark-data-view` — Registros em tabela ou cards a partir de `rows` + `columns` (propriedades JS): `view` auto pela largura do próprio componente, busca, cabeçalhos ordenáveis, paginação, modo `client`/`server`, `render` próprio por célula, `selectable`/`reorderable`/`clickable` opcionais. Emite `ark-query-change`, `ark-row-click`, `ark-selection-change`, `ark-reorder`.
- `ark-datepicker` — Seletor de data/hora que compõe `ark-input` + `ark-calendar` + `ark-clock`: `mode` datetime (padrão)/date/time, inline ou modo `input` com campo + popup, formatação localizada, parse da digitação, formulário (Enter no campo envia com o popup fechado).
- `ark-dialog` — Diálogo modal sobre a Popover API (top layer, scrim por `::backdrop`, sem portal): o host é o painel, seus filhos são o corpo, `slot="footer"` é o rodapé; cabeçalho de `label`, focus trap, Esc/scrim, `sm`–`xl` ou `full`.
- `ark-drawer` — Gaveta ancorada numa borda: `overlay` (Popover API, scrim, focus trap, Esc) ou `inline` (no fluxo da página, ex.: console inferior); `side`, `size` preset ou comprimento CSS, cabeçalho de `label` com a linha `slot="actions"`, `slot="footer"`, slide com o easing `sheet`. Emite `ark-open`/`ark-close`.
- `ark-empty` — Estado vazio: caixa tracejada com `slot="icon"` apagado, `heading` (h3), `description` e um botão opcional em `slot="action"`; os filhos ficam no lugar, ordenados por CSS.
- `ark-file-input` — Campo de arquivo com a grid do `ark-input` (label, helper/erro): `<input type="file">` nativo oculto para o formulário, zona de soltar com realce em `dragover`, botão de escolher acessível por teclado, lista dos nomes escolhidos, `accept`/`multiple`, `directory` para uma pasta inteira. Emite `change` com os arquivos e os anuncia.
- `ark-input` — Campo de texto padronizado: label, helper/erro com aria, prefixo/sufixo via `slot`, `reveal` de senha, atributos nativos repassados, tamanhos, intents, `rounded`.
- `ark-kbd` — Tecla de atalho: o host é a tecla (mono, borda, `surface-muted`, aresta inferior) em volta do seu texto; `size`.
- `ark-kv-editor` — Editor chave/valor: linhas `{ id, key, value, enabled }` (propriedade JS) com ativar, editar, remover, adicionar, colunas opcionais `types`/`secret`/`description`, modo em massa em linhas `chave:valor` ou JSON, `valueField` opcional para uma célula de valor sua. Compõe outros controles ark-\*. Emite `change`, `ark-add`, `ark-delete`.
- `ark-mark` — Marca de escopo: uma de dez formas (`circle`, `square`, `triangle`, `diamond`, `star`, `hexagon`, `cross`, `pentagon`, `moon`, `asterisk`) numa `color`, cor e forma juntas para a identidade nunca depender só da cor; `size`, `label`.
- `ark-menu` — Menu suspenso/de contexto sobre a Popover API (`role="menu"`, `popover="auto"`): ancorado ao gatilho por `for`, `align`/`direction` com flip, teclado, `openAt(x, y)`; itens ficam como filhos. Emite `ark-select`.
- `ark-menu-item` — Item de menu (o host é o item): filhos livres, `slot="trailing"`, `disabled`, `intent`, `checked` (item checkbox), `divider`, `static` (conteúdo não interativo).
- `ark-menu-group` — Grupo rotulado de itens de menu (`role="group"`, nomeado pelo próprio rótulo); as setas do menu atravessam os grupos.
- `ark-nav` — Navegação do app (`role="navigation"`): `sidebar` (recolhe para um trilho de ícones ou, com `collapsible="hidden"`, para só o logo), `navbar` ou `tabbar` (abas de rodapé do celular); `slot="header"`/`slot="footer"` ordenados por CSS, `value` marca o item atual, `size`/`intent` propagados. Emite `ark-collapse`.
- `ark-nav-group` — Seção da navegação (`role="group"` nomeado por `label`): título simples ou botão `expandable` (`open`, `aria-expanded`) que mostra e esconde os itens; faixa separada no trilho, itens soltos nas barras. Emite `ark-toggle`.
- `ark-nav-item` — Item de navegação (o host é a linha): `href` → um `<a>` real esticado (Ctrl+clique, nova aba), `label`, `slot="icon"`, `slot="trailing"`, `current` (`aria-current`), `disabled`, `divider`; sem `href` um `role="button"`. Emite `ark-navigate` cancelável.
- `ark-otp-input` — Código de uso único (confirmação de e-mail, 2FA): um só `<input autocomplete="one-time-code">` sobre `length` caixas, então colar e a sugestão de SMS do celular o preenchem e o leitor de tela lê um campo só; `type` (`numeric`/`alphanumeric`), `name`. Emite `ark-complete`.
- `ark-pagination` — Paginação (`role="navigation"`): resumo do intervalo, seletor opcional de itens por página (`page-sizes`), faixa de páginas com reticências, anterior/próxima; `page`/`page-size`/`total` reescritos no clique, localizada, anunciada. Emite `ark-page-change`.
- `ark-popover` — Painel ancorado de conteúdo livre (um verbete de glossário com link) na Popover API (`popover="auto"`): o gatilho de id `for` ganha `aria-expanded`/`aria-controls`, um `role="dialog"` não modal que recebe o foco e o devolve; `side`, `trigger="hover"`. Emite `ark-open`/`ark-close`.
- `ark-progress` — Barra de progresso (`role="progressbar"` no host): `value`/`max` com transição de largura pelos tokens, `show-value`, `indeterminate` em loop isento de movimento reduzido, `label`, tamanhos, intents.
- `ark-radio` — Radio desenhado pelo componente (botão `role="radio"` + input nativo oculto): agrupa por `name` no mesmo form, um tab stop por grupo, setas movem e marcam, `label`/filhos como rótulo, dica `helper`. Emite `change` na que marcou.
- `ark-radio-group` — Grupo de `ark-radio` (`role="radiogroup"`): `value` sincronizado com o rádio marcado, legenda própria (`label`), `helper`/`error-message`, `orientation`, `required`; `name`/`size`/`intent`/`theme`/`disabled` valem para todos os rádios. Emite um `change` só.
- `ark-scheduler` — Agenda com views `week`/`day` (timeline por horário e sobreposição em colunas), `month` e `agenda`; eventos coloridos e clicáveis.
- `ark-select` — `<select>` nativo estilizado como o `ark-input`: label, helper/erro com aria, `placeholder`, opções por dados (atributo `options` em JSON ou propriedade JS, `group` → `<optgroup>`), tamanhos, intents, `rounded`.
- `ark-shape-picker` — Seletor de forma como `radiogroup`: as dez formas do `ark-mark` (ou as que `shapes` listar) desenhadas em `color`, `value`, setas navegam, nomes das formas localizados, `disabled`, `size`. Emite `change` com a forma.
- `ark-skeleton` — Placeholder de carregamento: o host é o bloco (`.ark-skeleton`, `aria-hidden`), dimensionado pela sua class/style; `rows` renderiza barras, `animated` liga o shimmer (um brilho que varre), `rounded`.
- `ark-slider` — Controle deslizante (slider da WAI-ARIA): uma alça `role="slider"`, ou duas com `range`, com setas, PageUp/PageDown, Home/End e arraste; `min`/`max`/`step`, `label`, `show-value`, `marks`, `format`, inputs ocultos com `name`. Emite `input` e `change`.
- `ark-spinner` — Indicador de carregamento solto (`role="status"`): o SVG do spinner do botão em `.ark-animate-spin` (continua girando sob movimento reduzido), rótulo para leitor de tela por `lang` ou `label`, `size`, `intent` opcional (senão herda a cor do texto).
- `ark-split-pane` — Painéis redimensionáveis: os seus filhos são os painéis, as alças são nós próprios do componente ao fim do host; `direction`, `sizes` (percentuais, reescritos a cada mudança), `data-min`/`data-max` por painel, teclado e arrasto com pointer capture. Emite `ark-resize`.
- `ark-status-dot` — Ponto de status: o host é o círculo na cor do intent (padrão `neutral`); `label` o torna um `role="img"` nomeado, sem ele é decorativo; `size`. Estático, nunca pulsa.
- `ark-step` — Passo de um `ark-stepper`: um botão com o indicador (número, check em `status="complete"`, "!" em `error`, um ponto em `variant="dots"`) e o `label`; os seus filhos são uma descrição.
- `ark-stepper` — Indicador de passos com navegação (`role="group"`): `value` é o índice atual, clique/setas/Home/End selecionam com uma parada de Tab, cada passo nomeado "Passo 3 de 7: VPC"; opt-in `linear`, `controls`, `autoplay-ms`. Emite `change` com `{ value, previous }` e anuncia.
- `ark-switch` — Switch on/off acessível (`role="switch"`): texto ON/OFF e ícones ✓/✕ opcionais, intents, filhos como rótulo clicável antes ou depois do trilho (`label-position`), dica `helper`, participação em formulário via checkbox oculto.
- `ark-tab` — Aba (`role="tab"`, o host é o controle): filhos livres, `disabled`, `controls`, `closable` e `dirty` na variante editor. Emite `ark-close`.
- `ark-tab-panel` — Painel opt-in de uma faixa de abas, depois do `ark-tabs` (ou ligado pelo `for`): aparece para a aba ativa, `role="tabpanel"` nomeado pela aba.
- `ark-tabs` — Faixa de abas (`role="tablist"`): `underline`/`chips`/`editor`, roving tabindex com setas/Home/End, `slot="actions"` no fim, `change` com o value ativo. Painéis ficam com o app, ou vão no `ark-tab-panel`.
- `ark-textarea` — Campo multilinha com a grid do `ark-input`: `rows`, `autosize` (`field-sizing` nativo, fallback JS) até `max-rows`, `monospace`, `resize`, helper/erro com aria, tamanhos, intents, `rounded`.
- `ark-time` — Data e hora pelo `Intl`: relativa a agora ("há 3 minutos", "ontem") e atualizando sozinha, ou absoluta (`date`, `time`, `datetime`); um `<time datetime>` com a data completa no `title`.
- `ark-timeline` — Linha do tempo: o host é a lista (`role="list"`) dos seus filhos `ark-timeline-item`; a linha entre os marcadores para no último.
- `ark-timeline-item` — Evento de uma linha do tempo (`role="listitem"`): um marcador na cor do `intent` (ou o seu `slot="icon"`), `heading`, `datetime` mostrado por um `ark-time` (`time-format`), os seus filhos como descrição.
- `ark-timer` — Temporizador (`role="timer"`): conta para trás a partir de `duration` ou até um `deadline` e para em zero com `ark-expire`, ou conta para cima; `running`, `warn-at` (cor), `announce-at` (marcos anunciados). Emite `ark-tick`.
- `ark-toaster` — Toasts no estilo Sonner: API programática, posições, rich colors, ações, entrada/saída animadas, botão de fechar localizado.
- `ark-toggle` — Botão de estado pressionado (`aria-pressed`), standalone (outline/tinted por intent) ou como item de grupo.
- `ark-toggle-group` — Segmented control: seleção exclusiva (padrão) ou múltipla, `value` sincronizado, propaga `size`/`intent`/`theme`/`disabled` aos itens (o `intent` só dá cor a eles com `variant="chip"`).
- `ark-tooltip` — Tooltip sobre a Popover API: envolve o gatilho sem movê-lo, texto por `content` ou `slot="content"` rico, `side` com flip, `delay`, hover/foco/Esc, `aria-describedby` no gatilho.
- `ark-tree` / `ark-tree-item` — Árvore declarativa: os itens aninhados ficam onde estão; seleção none / single / multiple, caixas com propagate, carga lazy, ícones próprios de pasta e arquivo (`icons`, `icon-color`), teclado WAI-ARIA e busca por digitação.

Referência completa de atributos, guia de tema e hooks de E2E: [https://github.com/Tooark/web-components/blob/main/README.pt-BR.md](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md) · exemplos vivos com testes de interação: [Storybook](https://tooark.com/web-components/).

Receitas: composições destes componentes, com o HTML, o CSS e o JavaScript para copiar, estão no [README da raiz](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#receitas): "Isto ajudou?", um indicador, as telas de uma consulta, uma lista de campos que se reordena, "Pular para o conteúdo", a casca de um app, um menu de conta, um cabeçalho de página, o foco quando a rota muda, abas que são rotas, a aba lembrada, envio de arquivos, imagens para escolher, a resposta de um quiz corrigida e travada, um grupo de caixas e código para completar.

---

## 📝 Exemplos de Uso

### Um formulário com diálogo de confirmação e toast

```html
<form id="perfil">
  <ark-input name="nome" label="Nome" placeholder="Seu nome completo" required></ark-input>
  <ark-select
    name="papel"
    label="Papel"
    options='[{"value":"dev","label":"Desenvolvimento"},{"value":"ops","label":"Operações"}]'
  ></ark-select>
  <ark-datepicker input mode="date" lang="pt" name="desde" label="Membro desde"></ark-datepicker>
  <ark-button type="submit" intent="primary">Salvar</ark-button>
</form>

<ark-dialog id="confirmar" label="Publicar alterações?" lang="pt">
  <p>Seu perfil ficará visível para todo o time.</p>
  <div slot="footer">
    <ark-button variant="ghost" data-action="cancel">Cancelar</ark-button>
    <ark-button intent="primary" data-action="publish">Publicar</ark-button>
  </div>
</ark-dialog>

<ark-toaster position="bottom-right" lang="pt"></ark-toaster>
```

### Ligando tudo

```ts
import { toast } from "@tooark/core";

const form = document.querySelector<HTMLFormElement>("#perfil")!;
const dialog = document.querySelector("ark-dialog")!;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  dialog.show(); // top layer, foco preso, Esc e o scrim fecham
});

dialog.addEventListener("click", (event) => {
  const action = (event.target as HTMLElement).closest("[data-action]")?.getAttribute("data-action");
  if (action === "publish") {
    const data = Object.fromEntries(new FormData(form)); // { nome, papel, desde }
    toast.success("Perfil publicado", { description: `Bem-vindo, ${data.nome}.` });
  }
  if (action) dialog.close();
});
```

### Dados por propriedade JS e eventos consolidados

```ts
const editor = document.querySelector("ark-kv-editor")!;
editor.rows = [{ id: "1", key: "Accept", value: "application/json", enabled: true }];
editor.addEventListener("change", (event) => salvar((event as CustomEvent<{ rows: unknown[] }>).detail.rows));

const menu = document.querySelector("ark-menu")!; // for="id-do-gatilho"
menu.addEventListener("ark-select", (event) => executar((event as CustomEvent<{ value: string }>).detail.value));
```

---

## 📋 Dependências

Instaladas automaticamente, salvo as marcadas como peer, que ficam por sua conta (os ranges são os que o pacote declara).

| Pacote                                                           | Versão  | Descrição                                                            |
| ---------------------------------------------------------------- | ------- | -------------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)     | ^1.14.1 | Tipos, i18n, serviços de toast/announce, motion e helpers de overlay |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.14.1 | Design tokens (cores, tamanhos, motion) e tipos primitivos           |
| [`tslib`](https://www.npmjs.com/package/tslib)                   | ^2.9.1  | Helpers de runtime do TypeScript                                     |

---

## 🪪 Contribuição

Contribuições são bem-vindas! Abra issues e pull requests no repositório [Tooark/web-components](https://github.com/Tooark/web-components/issues); o [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) cobre o fluxo, a convenção de commits e o checklist. O `@tooark/web-components` é publicado em conjunto com todos os outros pacotes `@tooark/*`, numa única versão.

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
