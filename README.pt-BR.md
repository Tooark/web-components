# Tooark Web Components

[![Tests](https://github.com/Tooark/web-components/actions/workflows/tests.yml/badge.svg)](https://github.com/Tooark/web-components/actions/workflows/tests.yml)
[![Licença](https://img.shields.io/github/license/Tooark/web-components?color=blue&label=licen%C3%A7a)](LICENSE)
[![Versão](https://img.shields.io/github/package-json/v/Tooark/web-components?label=vers%C3%A3o&color=informational)](package.json)
[![Node](https://img.shields.io/badge/node-%E2%89%A522-339933?logo=node.js&logoColor=white)](package.json)
[![pnpm](https://img.shields.io/github/package-json/packageManager/Tooark/web-components?label=&logo=pnpm&logoColor=white&color=F69220)](package.json)
[![TypeScript](https://img.shields.io/github/package-json/dependency-version/Tooark/web-components/dev/typescript?label=TypeScript&logo=typescript&logoColor=white&color=3178C6)](tsconfig.base.json)
[![Tailwind CSS](https://img.shields.io/github/package-json/dependency-version/Tooark/web-components/dev/@tailwindcss/cli?label=Tailwind%20CSS&logo=tailwindcss&logoColor=white&color=06B6D4)](packages/tokens/tokens.css)
[![Storybook](https://img.shields.io/github/package-json/dependency-version/Tooark/web-components/dev/storybook?label=Storybook&logo=storybook&logoColor=white&color=FF4785)](https://tooark.com/web-components/)
[![npm](https://img.shields.io/npm/v/@tooark/web-components?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/web-components)

Biblioteca de componentes agnóstica de framework construída sobre **Web Components** nativos (Custom Elements), com wrappers dedicados para **React**, **Vue** e **Angular**. Os componentes seguem a convenção da família **Ark** (elementos `ark-*`, tipos `Ark*`, tokens CSS `--ark-*`) e são estilizados com **Tailwind CSS v4** sobre uma camada compartilhada de design tokens.

📖 **Docs:** [Storybook (exemplos vivos)](https://tooark.com/web-components/) · [pacotes no npm](https://www.npmjs.com/search?q=%40tooark) · [Changelog](CHANGELOG.md)

🌍 **Idiomas:** [![USA Flag](https://flagcdn.com/w20/us.png) English](https://github.com/Tooark/web-components/blob/main/README.md) · ![Brazil Flag](https://flagcdn.com/w20/br.png) **Português (este arquivo)**

---

## 🧱 Arquitetura

O monorepo é organizado em camadas — cada pacote depende apenas das camadas abaixo dele:

```text
┌─────────────────────────────────────────────────────────┐
│                  Wrappers de framework                  │
│   @tooark/react   ·   @tooark/vue   ·   @tooark/angular │
├─────────────────────────────────────────┬───────────────┤
│         @tooark/web-components          │@tooark/motion │
│         Custom Elements nativos         │    opt-in     │
│           (componentes ark-*)           │ (lib Motion)  │
├──────────────┬──────────────────────────┼───────────────┤
│ @tooark/chart│      @tooark/core        │@tooark/wysiwyg│
│  (ECharts)   │ tipos · i18n · serviços  │   (Tiptap)    │
│ @tooark/code │  presets de motion/WAAPI │@tooark/diagram│
│ (CodeMirror) │                          │     (SVG)     │
├──────────────┴──────────────────────────┴───────────────┤
│                     @tooark/tokens                      │
│  tokens @theme (--color-*, --size-*) · motion --ark-*   │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Pacotes

Todos os pacotes compartilham uma versão e são publicados juntos no npm, no [escopo `@tooark`](https://www.npmjs.com/search?q=%40tooark).

| Pacote                   | Versão                                                                                                                  | Downloads                                                                                                                  | Instalação individual             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `@tooark/tokens`         | [![npm](https://img.shields.io/npm/v/@tooark/tokens.svg)](https://www.npmjs.com/package/@tooark/tokens)                 | [![npm](https://img.shields.io/npm/d18m/@tooark/tokens.svg)](https://www.npmjs.com/package/@tooark/tokens)                 | `pnpm add @tooark/tokens`         |
| `@tooark/core`           | [![npm](https://img.shields.io/npm/v/@tooark/core.svg)](https://www.npmjs.com/package/@tooark/core)                     | [![npm](https://img.shields.io/npm/d18m/@tooark/core.svg)](https://www.npmjs.com/package/@tooark/core)                     | `pnpm add @tooark/core`           |
| `@tooark/web-components` | [![npm](https://img.shields.io/npm/v/@tooark/web-components.svg)](https://www.npmjs.com/package/@tooark/web-components) | [![npm](https://img.shields.io/npm/d18m/@tooark/web-components.svg)](https://www.npmjs.com/package/@tooark/web-components) | `pnpm add @tooark/web-components` |
| `@tooark/react`          | [![npm](https://img.shields.io/npm/v/@tooark/react.svg)](https://www.npmjs.com/package/@tooark/react)                   | [![npm](https://img.shields.io/npm/d18m/@tooark/react.svg)](https://www.npmjs.com/package/@tooark/react)                   | `pnpm add @tooark/react`          |
| `@tooark/vue`            | [![npm](https://img.shields.io/npm/v/@tooark/vue.svg)](https://www.npmjs.com/package/@tooark/vue)                       | [![npm](https://img.shields.io/npm/d18m/@tooark/vue.svg)](https://www.npmjs.com/package/@tooark/vue)                       | `pnpm add @tooark/vue`            |
| `@tooark/angular`        | [![npm](https://img.shields.io/npm/v/@tooark/angular.svg)](https://www.npmjs.com/package/@tooark/angular)               | [![npm](https://img.shields.io/npm/d18m/@tooark/angular.svg)](https://www.npmjs.com/package/@tooark/angular)               | `pnpm add @tooark/angular`        |
| `@tooark/chart`          | [![npm](https://img.shields.io/npm/v/@tooark/chart.svg)](https://www.npmjs.com/package/@tooark/chart)                   | [![npm](https://img.shields.io/npm/d18m/@tooark/chart.svg)](https://www.npmjs.com/package/@tooark/chart)                   | `pnpm add @tooark/chart`          |
| `@tooark/wysiwyg`        | [![npm](https://img.shields.io/npm/v/@tooark/wysiwyg.svg)](https://www.npmjs.com/package/@tooark/wysiwyg)               | [![npm](https://img.shields.io/npm/d18m/@tooark/wysiwyg.svg)](https://www.npmjs.com/package/@tooark/wysiwyg)               | `pnpm add @tooark/wysiwyg`        |
| `@tooark/code`           | [![npm](https://img.shields.io/npm/v/@tooark/code.svg)](https://www.npmjs.com/package/@tooark/code)                     | [![npm](https://img.shields.io/npm/d18m/@tooark/code.svg)](https://www.npmjs.com/package/@tooark/code)                     | `pnpm add @tooark/code`           |
| `@tooark/diagram`        | [![npm](https://img.shields.io/npm/v/@tooark/diagram.svg)](https://www.npmjs.com/package/@tooark/diagram)               | [![npm](https://img.shields.io/npm/d18m/@tooark/diagram.svg)](https://www.npmjs.com/package/@tooark/diagram)               | `pnpm add @tooark/diagram`        |
| `@tooark/motion`         | [![npm](https://img.shields.io/npm/v/@tooark/motion.svg)](https://www.npmjs.com/package/@tooark/motion)                 | [![npm](https://img.shields.io/npm/d18m/@tooark/motion.svg)](https://www.npmjs.com/package/@tooark/motion)                 | `pnpm add @tooark/motion`         |

Os wrappers pedem o `@tooark/web-components` junto, e chart e code pedem as peer dependencies: veja [Instalação](#instalação). O que cada pacote oferece:

| Pacote                   | Descrição                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tooark/tokens`         | Primitivas de design: `tokens.css`, um bloco `@theme` do Tailwind v4 com as cores semânticas (intents) e a escala de tamanhos (`--color-*`, `--size-*`, compiladas como `--ark-color-*`/`--ark-size-*` na folha de estilo dos componentes), mais os motion tokens como custom properties puras (`--ark-duration-*`, `--ark-ease-*`); os tipos primitivos `Ark*` (`ArkRounded` tipa a própria escala de raios do Tailwind) e os helpers de color-scheme. |
| `@tooark/core`           | Fundação compartilhada: tipos TypeScript (`ArkIntent`, `ArkSize`, …), locales de i18n (`en`, `pt`, `es`), os serviços de toast e announce, a camada de motion sem dependências (presets CSS + helpers WAAPI `arkEnter`/`arkExit`) e os helpers de overlay (`trapFocus`, `openPopover`/`closePopover`).                                                                                                                                                  |
| `@tooark/web-components` | Os 67 Custom Elements nativos (`ark-accordion` … `ark-tree-item`, listados em [Componentes](#-componentes)).                                                                                                                                                                                                                                                                                                                                            |
| `@tooark/react`          | Wrappers React com props tipadas.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `@tooark/vue`            | Wrappers Vue 3.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `@tooark/angular`        | Componentes wrapper para Angular.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `@tooark/chart`          | `ark-chart` — gráficos baseados em [ECharts](https://echarts.apache.org/) (peer dependency).                                                                                                                                                                                                                                                                                                                                                            |
| `@tooark/wysiwyg`        | `ark-wysiwyg-editor` / `ark-wysiwyg-viewer` — editor de texto rico e viewer baseados em [Tiptap](https://tiptap.dev/).                                                                                                                                                                                                                                                                                                                                  |
| `@tooark/code`           | `ark-code-editor` — editor de código baseado em [CodeMirror 6](https://codemirror.net/) (peer dependencies): JSON, JavaScript e YAML, completions de variáveis.                                                                                                                                                                                                                                                                                         |
| `@tooark/diagram`        | `ark-diagram` — zonas aninhadas, nós e arestas desenhados em SVG, com destaque por passo e seleção pelo teclado; sem dependência de terceiros.                                                                                                                                                                                                                                                                                                          |
| `@tooark/motion`         | Helpers avançados de animação, **opt-in**, sobre a lib [Motion](https://motion.dev/): entrada escalonada de listas, scroll reveal, reordenação FLIP e gestos de swipe com física de spring.                                                                                                                                                                                                                                                             |

---

## 🧩 Componentes

| Elemento              | Pacote         | Destaques                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ark-accordion`       | web-components | Seções que abrem e fecham: as suas `ark-accordion-item` ficam onde estão; uma aberta por vez (padrão) ou `multiple`, setas/Home/End entre os cabeçalhos, `variant` `outline`/`ghost`; `size`, `intent` e `heading-level` para todas as seções.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-accordion-item`  | web-components | Seção: `heading` vira um `<h3>` (ou `heading-level`) com um `<button aria-expanded>`, `slot="actions"` na linha do cabeçalho fora do botão, os outros filhos são o painel; `open`, `disabled`, `value`, `ark-toggle` com `{ open, value }`.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-alert`           | web-components | Alerta/banner: o host é a caixa na cor suave do intent, os filhos são a mensagem (texto livre ou elementos), `slot="icon"` à esquerda, `slot="action"` à direita, `heading`, `dismissible` com saída animada, live region por `live` (`status`/`alert`).                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-avatar`          | web-components | Avatar (`role="img"` nomeado por `name`): iniciais de `name`, imagem `src` que cai para as iniciais em erro de carga, `size`, `shape` circle/square, `color` própria, `variant` soft/solid.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-badge`           | web-components | Rótulo curto de status/categoria: intents, `soft`/`solid`/`outline`, `xs`–`md`, `rounded`, `color` própria via `color-mix`. O host é o badge; ícone e texto ficam como filhos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-breadcrumb`      | web-components | Trilha de navegação: o host é o landmark `navigation` (nomeado por `label` ou pelo idioma), os seus `ark-breadcrumb-item` ficam onde estão; o último é a página atual, a menos que um tenha `current`; `size`, `intent`.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-breadcrumb-item` | web-components | Passo: os seus filhos são o rótulo; com `href`, um link esticado nomeado por eles, e um clique simples emite `ark-navigate` cancelável com `{ href, value }`; a página atual não tem link e leva `aria-current="page"`.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-button`          | web-components | Intents, tamanhos, variantes (solid/outline/ghost/soft), `rounded` (até `full`), estados `loading`/`icon-only`/`full-width`, feedback `status` (glifo de sucesso/erro + anúncio) e modo link (`href`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ark-button-group`    | web-components | Grupo de `ark-button` (`role="group"`): colados por padrão (um contorno só, com divisa entre os botões) ou `spaced`; `orientation`, `full-width`; `variant`/`intent`/`size`/`rounded`/`theme`/`disabled` valem para todos os botões. O botão dividido é este grupo mais um `ark-menu`.                                                                                                                                                                                                                                                                                                                                                                                     |
| `ark-calendar`        | web-components | Grid de mês inline (no estilo do DateCalendar do MUI): localizado, teclado WAI-ARIA, motion, views de mês/ano no título e eventos com cor (`dots`/`count`/`list`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-card`            | web-components | Cartão: o host é a caixa (`surface`, `border`, `rounded`) e uma grid: `heading` (h2) ou `slot="header"` com `slot="actions"` na linha de cima, filhos sem slot como corpo, `slot="footer"` por último com divisor; `padding` none–lg.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-carousel`        | web-components | CSS scroll snap nativo (touch/trackpad rolam nativamente, arrasto com mouse emulado), autoplay, loop, dots e setas. Os slides continuam sendo seus filhos diretos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-checkbox`        | web-components | Checkbox desenhado pelo componente (botão `role="checkbox"` + input nativo oculto para formulário e `<fieldset disabled>`): `checked`, `indeterminate`, `label`/`aria-label`/filhos livres como rótulo, dica `helper` abaixo dele, tamanhos, intents. Emite `change`.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-clock`           | web-components | Seleção de hora em colunas digitais (hora/minuto/segundo), 24h/12h, step de minutos, localizado.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ark-code-block`      | web-components | Bloco de código só de leitura a partir de `code` (texto, nunca HTML): números de linha, linhas destacadas, quebra, altura máxima, nome do arquivo e cópia; realce por uma função `highlight` (`@tooark/code/highlight` monta uma com parsers do lezer).                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-color-swatches`  | web-components | Paleta de cores como `radiogroup`: amostras de `colors` (`{ name, value }[]`, atributo JSON ou propriedade JS), `value`, setas navegam, `disabled`, `size`. Emite `change` com o valor.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-combobox`        | web-components | Campo com busca e lista (combobox da WAI-ARIA): digitar filtra as opções (sem caixa e sem acento, rótulo e descrição) e o valor só pode ser uma delas; setas, Enter, Esc, `clearable`, `mode="server"` com `ark-query`, `change` com `{ value, option }`.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `ark-command-item`    | web-components | Item da paleta de comandos (o host é o `role="option"`): filhos livres, `slot="trailing"` para o atalho, `value`, `group`, `label` (texto do filtro), `disabled`. Emite `ark-select`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-command-palette` | web-components | Paleta de comandos sobre a Popover API: campo de busca (um `ark-input` próprio), filhos `ark-command-item` agrupados e filtrados (`filter`) ou buscados pelo app (`ark-query`), setas + Enter, `hotkey` (`mod+k`, `/`), `hint` e `busy` para a mensagem de vazio. Emite `ark-select`, `ark-query`, `ark-open`, `ark-close`.                                                                                                                                                                                                                                                                                                                                                |
| `ark-copy-button`     | web-components | Botão de copiar: estende o `ark-button` (mesmas variantes, tamanhos, `icon-only`, formulário, hooks); copia `value` ou o elemento de `for`, troca o ícone por um check e o texto/`title` por "copiado" durante `feedback-ms`, anuncia. Emite `ark-copy`.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-data-view`       | web-components | Registros em tabela ou cards a partir de `rows` + `columns` (propriedades JS): `view` auto pela largura do próprio componente, busca, cabeçalhos ordenáveis, paginação, modo `client`/`server`, `render` próprio por célula, `selectable`/`reorderable`/`clickable` opcionais. Emite `ark-query-change`, `ark-row-click`, `ark-selection-change`, `ark-reorder`.                                                                                                                                                                                                                                                                                                           |
| `ark-datepicker`      | web-components | Seletor de data/hora que compõe `ark-input` + `ark-calendar` + `ark-clock`: `mode` datetime (padrão)/date/time, inline ou modo `input` com campo + popup, formatação localizada, parse do que se digita, formulário.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-dialog`          | web-components | Diálogo modal sobre a Popover API (top layer, scrim por `::backdrop`, sem portal): o host é o painel, seus filhos são o corpo, `slot="footer"` é o rodapé; cabeçalho de `label`, focus trap, Esc/scrim, `sm`–`xl` ou `full`.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-drawer`          | web-components | Gaveta ancorada numa borda: `overlay` (Popover API, scrim, focus trap, Esc) ou `inline` (no fluxo da página, ex.: console inferior); `side`, `size` preset ou comprimento CSS, cabeçalho de `label` com a linha `slot="actions"`, `slot="footer"`, slide com o easing `sheet`. Emite `ark-open`/`ark-close`.                                                                                                                                                                                                                                                                                                                                                               |
| `ark-empty`           | web-components | Estado vazio: caixa tracejada com `slot="icon"` apagado, `heading` (h3), `description` e um botão opcional em `slot="action"`; os filhos ficam no lugar, ordenados por CSS.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-file-input`      | web-components | Campo de arquivo com a grid do `ark-input` (label, helper/erro): `<input type="file">` nativo oculto para o formulário, zona de soltar com realce em `dragover`, botão de escolher acessível por teclado, lista dos nomes escolhidos, `accept`/`multiple`, `directory` para uma pasta inteira. Emite `change` com os arquivos e os anuncia.                                                                                                                                                                                                                                                                                                                                |
| `ark-input`           | web-components | Campo de texto padronizado: label, helper/erro com aria, prefixo/sufixo via `slot`, `reveal` de senha, atributos nativos repassados, tamanhos, intents, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-kbd`             | web-components | Tecla de atalho: o host é a tecla (mono, borda, `surface-muted`, aresta inferior) em volta do seu texto; `size`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ark-kv-editor`       | web-components | Editor chave/valor: linhas `{ id, key, value, enabled }` (propriedade JS) com ativar, editar, remover, adicionar, colunas opcionais `types`/`secret`/`description`, modo em massa em linhas `chave:valor` ou JSON, `valueField` opcional para uma célula de valor sua (autocomplete de variáveis, por exemplo). Compõe outros controles ark-\*. Emite `change`, `ark-add`, `ark-delete`.                                                                                                                                                                                                                                                                                   |
| `ark-mark`            | web-components | Marca de escopo: uma de dez formas (`circle`, `square`, `triangle`, `diamond`, `star`, `hexagon`, `cross`, `pentagon`, `moon`, `asterisk`) numa `color`, cor e forma juntas para a identidade nunca depender só da cor; `size`, `label`.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-menu`            | web-components | Menu suspenso/de contexto sobre a Popover API (`role="menu"`, `popover="auto"`): ancorado ao gatilho por `for`, `align`/`direction` com flip, teclado, `openAt(x, y)`; itens ficam como filhos. Emite `ark-select`.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-menu-group`      | web-components | Grupo rotulado de itens de menu (`role="group"`, nomeado pelo próprio rótulo); as setas do menu atravessam os grupos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ark-menu-item`       | web-components | Item de menu (o host é o item): filhos livres, `slot="trailing"`, `disabled`, `intent`, `checked` (item checkbox), `divider`, `static` (conteúdo não interativo).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-nav`             | web-components | Navegação do app (`role="navigation"`): `sidebar` (recolhe para um trilho de ícones ou, com `collapsible="hidden"`, para só o logo), `navbar` ou `tabbar` (abas de rodapé do celular); `slot="header"`/`slot="footer"` ordenados por CSS, `value` marca o item atual, `size`/`intent` propagados. Emite `ark-collapse`.                                                                                                                                                                                                                                                                                                                                                    |
| `ark-nav-group`       | web-components | Seção da navegação (`role="group"` nomeado por `label`): título simples ou botão `expandable` (`open`, `aria-expanded`) que mostra e esconde os itens; faixa separada no trilho, itens soltos nas barras. Emite `ark-toggle`.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `ark-nav-item`        | web-components | Item de navegação (o host é a linha): `href` → um `<a>` real esticado (Ctrl+clique, nova aba), `label`, `slot="icon"`, `slot="trailing"`, `current` (`aria-current`), `disabled`, `divider`; sem `href` um `role="button"`. Emite `ark-navigate` cancelável.                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-otp-input`       | web-components | Código de uso único (confirmação de e-mail, 2FA): um só `<input autocomplete="one-time-code">` sobre `length` caixas, então colar e a sugestão de SMS do celular o preenchem e o leitor de tela lê um campo só; `type` (`numeric`/`alphanumeric`), `name`. Emite `ark-complete`.                                                                                                                                                                                                                                                                                                                                                                                           |
| `ark-pagination`      | web-components | Paginação (`role="navigation"`): resumo do intervalo, seletor opcional de itens por página (`page-sizes`), faixa de páginas com reticências, anterior/próxima; `page`/`page-size`/`total` reescritos no clique, localizada, anunciada. Emite `ark-page-change`.                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ark-popover`         | web-components | Painel ancorado de conteúdo livre (um verbete de glossário com link) na Popover API (`popover="auto"`): o gatilho de id `for` ganha `aria-expanded`/`aria-controls`, um `role="dialog"` não modal que recebe o foco e o devolve; `side`, `trigger="hover"`. Emite `ark-open`/`ark-close`.                                                                                                                                                                                                                                                                                                                                                                                  |
| `ark-progress`        | web-components | Barra de progresso (`role="progressbar"` no host): `value`/`max` com transição de largura pelos tokens, `show-value`, `indeterminate` em loop isento de movimento reduzido, `label`, tamanhos, intents.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-radio`           | web-components | Radio desenhado pelo componente (botão `role="radio"` + input nativo oculto): agrupa por `name` no mesmo form, um tab stop por grupo, setas movem e marcam, `label`/filhos como rótulo, dica `helper`. Emite `change` na que marcou.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-radio-group`     | web-components | Grupo de `ark-radio` (`role="radiogroup"`): `value` sincronizado com o rádio marcado, legenda própria (`label`), `helper`/`error-message`, `orientation`, `required`; `name`/`size`/`intent`/`theme`/`disabled` valem para todos os rádios. Emite um `change` só.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-scheduler`       | web-components | Agenda com views `week`/`day` (timeline por horário e sobreposição em colunas), `month` e `agenda`; eventos coloridos e clicáveis.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-select`          | web-components | `<select>` nativo estilizado como o `ark-input`: label, helper/erro com aria, `placeholder`, opções por dados (atributo `options` em JSON ou propriedade JS, `group` → `<optgroup>`), tamanhos, intents, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-shape-picker`    | web-components | Seletor de forma como `radiogroup`: as dez formas do `ark-mark`, ou as que `shapes` listar, desenhadas em `color`, `value`, setas navegam, nomes das formas localizados, `disabled`, `size`. Emite `change` com a forma.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-skeleton`        | web-components | Placeholder de carregamento: o host é o bloco (`.ark-skeleton`, `aria-hidden`), dimensionado pela sua class/style; `rows` renderiza barras, `animated` liga o brilho que varre, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `ark-slider`          | web-components | Controle deslizante (slider da WAI-ARIA): uma alça `role="slider"`, ou duas com `range`, com setas, PageUp/PageDown, Home/End e arraste; `min`/`max`/`step`, `label`, `show-value`, `marks`, `format`, inputs ocultos com `name`. Emite `input` e `change`.                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-spinner`         | web-components | Indicador de carregamento solto (`role="status"`): o SVG do spinner do botão em `.ark-animate-spin` (continua girando sob movimento reduzido), rótulo para leitor de tela por `lang` ou `label`, `size`, `intent` opcional (senão herda a cor do texto).                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-split-pane`      | web-components | Painéis redimensionáveis: os seus filhos são os painéis, as alças são nós próprios do componente ao fim do host; `direction`, `sizes` (percentuais, reescritos a cada mudança), `data-min`/`data-max` por painel, teclado e arrasto com pointer capture. Emite `ark-resize`.                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-status-dot`      | web-components | Ponto de status: o host é o círculo na cor do intent (padrão `neutral`); `label` o torna um `role="img"` nomeado, sem ele é decorativo; `size`. Estático, nunca pulsa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ark-step`            | web-components | Passo de um `ark-stepper`: um botão com o indicador (número, check em `status="complete"`, "!" em `error`, um ponto em `variant="dots"`) e o `label`; os seus filhos são uma descrição.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-stepper`         | web-components | Indicador de passos com navegação (`role="group"`): `value` é o índice atual, clique/setas/Home/End selecionam com uma parada de Tab, cada passo nomeado "Passo 3 de 7: VPC"; opt-in `linear`, `controls`, `autoplay-ms`. Emite `change` com `{ value, previous }` e anuncia.                                                                                                                                                                                                                                                                                                                                                                                              |
| `ark-switch`          | web-components | Switch on/off acessível (`role="switch"`): texto ON/OFF e ícones ✓/✕ opcionais, intents, filhos como rótulo clicável antes ou depois do trilho (`label-position`), dica `helper`, participação em formulário via checkbox oculto.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-tab`             | web-components | Aba (`role="tab"`, o host é o controle): filhos livres, `disabled`, `controls`, `closable` e `dirty` na variante editor. Emite `ark-close`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-tab-panel`       | web-components | Painel opt-in de uma faixa de abas, depois do `ark-tabs` (ou ligado pelo `for`): a faixa mostra o painel da aba ativa, esconde os outros e liga `role="tabpanel"`, `aria-labelledby` e `aria-controls`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-tabs`            | web-components | Faixa de abas (`role="tablist"`): `underline`/`chips`/`editor`, roving tabindex com setas/Home/End, `slot="actions"` no fim, `change` com o value ativo. Painéis ficam com o app, ou vão no `ark-tab-panel`.                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-textarea`        | web-components | Campo multilinha com a grid do `ark-input`: `rows`, `autosize` (`field-sizing` nativo, fallback JS) até `max-rows`, `monospace`, `resize`, helper/erro com aria, tamanhos, intents, `rounded`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-time`            | web-components | Data e hora pelo `Intl`: relativa a agora ("há 3 minutos", "ontem") e atualizando sozinha, ou absoluta (`date`, `time`, `datetime`); um `<time datetime>` com a data completa no `title`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `ark-timeline`        | web-components | Linha do tempo: o host é a lista (`role="list"`) dos seus filhos `ark-timeline-item`; a linha entre os marcadores para no último.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ark-timeline-item`   | web-components | Evento de uma linha do tempo (`role="listitem"`): um marcador na cor do `intent` (ou o seu `slot="icon"`), `heading`, `datetime` mostrado por um `ark-time` (`time-format`), os seus filhos como descrição.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-timer`           | web-components | Temporizador (`role="timer"`): conta para trás a partir de `duration` ou até um `deadline` e para em zero com `ark-expire`, ou conta para cima; `running`, `warn-at` (cor), `announce-at` (marcos anunciados). Emite `ark-tick`.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ark-toaster`         | web-components | Toasts no estilo Sonner: API programática, posições, rich colors, ações, entrada/saída animadas, botão de fechar localizado.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-toggle`          | web-components | Botão de estado pressionado (`aria-pressed`), standalone (outline/tinted por intent) ou como item de grupo.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ark-toggle-group`    | web-components | Segmented control: seleção exclusiva (padrão) ou múltipla, `value` sincronizado, `orientation="vertical"`, propaga `size`/`intent`/`theme`/`disabled` aos itens (o `intent` só dá cor a eles com `variant="chip"`).                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-tooltip`         | web-components | Tooltip sobre a Popover API: envolve o gatilho sem movê-lo, texto por `content` ou `slot="content"` rico, `side` com flip, `delay`, hover/foco/Esc, `aria-describedby` no gatilho.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-tree`            | web-components | Árvore declarativa (`role="tree"`): os seus `ark-tree-item` aninhados ficam onde estão; `selection` none (padrão) / single / multiple, `checkboxes` com `propagate`, carga `lazy`, ícones próprios de pasta e arquivo (`icons`, `icon-color`), teclado WAI-ARIA e busca por digitação. Emite `ark-toggle`, `ark-selection-change`, `ark-activate`.                                                                                                                                                                                                                                                                                                                         |
| `ark-tree-item`       | web-components | Nó da árvore: `label`, `slot="icon"` ou o `icon` próprio, `slot="trailing"`, subitens como filhos; `expanded`, `lazy`, `loading`, `selected`, `checked` (`mixed`), `disabled`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-chart`           | chart          | Tipos de gráfico do ECharts com suporte a temas, `palette="tokens"` para as cores `--ark-color-*`; `aria-label` nomeia o gráfico como uma imagem, descrita pelo texto que o ECharts gera com `option.aria`; `table` acrescenta uma tabela de dados lida da `option`; `@tooark/chart/core` recebe um ECharts montado com `echarts/core`.                                                                                                                                                                                                                                                                                                                                    |
| `ark-wysiwyg-editor`  | wysiwyg        | Editor de texto rico baseado em Tiptap: JSON sanitizado ao entrar, grupos de toolbar opt-in (estilo, marcas, cor, alinhamento, listas, link, mídia, blocos, limpar, histórico), imagens/vídeos externos por um gancho `uploadFile` (nunca base64).                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-wysiwyg-viewer`  | wysiwyg        | Viewer somente leitura com o mesmo schema do editor: o mesmo JSON sanitizado, links abertos em nova aba.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-code-editor`     | code           | Editor CodeMirror 6: `language` json/javascript/yaml/text, numeração, dobra, busca, recuo por Tab, LF/CRLF, `readonly`, `wrap`, `placeholder`, completions (`variableKeys` depois de `{{`, `completions`, `completionSource`), `format()`, tema pelos tokens (`auto` segue a página), `variables`, `single-line` e `extensions` opcionais. Emite `change`, `ark-submit`, `ark-format-error`.                                                                                                                                                                                                                                                                               |
| `ark-diagram`         | diagram        | Diagrama SVG a partir da propriedade JS `spec` (zonas que se aninham, nós, arestas com rótulo e rota): `highlight` acende ids ou os marca como falha (um ponto animado nas arestas acesas, desligado com movimento reduzido) e o resto esmaece, `interactive` transforma os nós em botões (uma parada de Tab, setas para o nó mais próximo, Esc limpa), e as conexões também com `selectable-edges`, `edge-routing="orthogonal"` desenha linhas em ângulo reto (cada aresta pode dizer o próprio `routing` e o próprio `selectable`), senão `role="img"` com uma descrição gerada, cores das variáveis `--ark-diagram-*` sobre os tokens. Emite `ark-select`, `ark-hover`. |

### Atributos principais

**`ark-accordion`** — o host é a moldura (`variant="outline"`, o padrão: borda, cantos `rounded`, padrão `lg`, e o fundo de superfície; `ghost`: só as divisórias) e as suas `ark-accordion-item` ficam onde estão, achadas por descendência (também atrás de um wrapper de framework; as seções de um accordion aninhado são dele). Fica uma seção aberta por vez: quando a pessoa abre uma, a que estava aberta fecha e emite o próprio `ark-toggle`, então um app que controla cada `open` vê as duas mudanças; um `open` gravado pelo app fecha as outras em silêncio, e com vários `open` no HTML fica o primeiro. `multiple` deixa várias abertas. Seta para baixo e para cima movem o foco entre os cabeçalhos das seções habilitadas (dando a volta), Home/End vão ao primeiro/último. `size` (altura do cabeçalho pelo token `--ark-size-*` e o recuo do painel), `intent` (anel de foco), `theme` e `heading-level` (1–6, padrão 3) são gravados em todas as seções enquanto o accordion os tem. `animated` (opt-in) anima a altura das seções ao abrir e fechar, na duração de `--ark-duration-default` (sem animação com movimento reduzido): `open`, `aria-expanded` e `ark-toggle` mudam na hora, o painel que fecha continua visível, sem eventos de ponteiro, até a altura chegar ao cabeçalho, e uma seção desenhada já aberta não anima. JS: `multiple`, `animated`, `variant`, `items` (as seções dele, em ordem de documento). `testid`.

**`ark-accordion-item`** — a seção: o cabeçalho próprio vem primeiro (um `<h3>`, ou o nível de `heading-level`, com um `<button aria-expanded>` que tem `heading` como texto e um chevron), um filho com `slot="actions"` fica na linha do cabeçalho fora do botão (um controle não pode ficar dentro de outro), e os outros filhos são o painel, onde estão: fechado, eles saem do layout, da ordem de leitura e do Tab (ponha o conteúdo do painel em elementos; texto solto direto no host não some). O `aria-controls` do botão lista os filhos do painel (um `id` é dado a quem não tem e retirado quando o filho sai do painel). Clique, Enter ou Espaço alternam `open` e emitem `ark-toggle` (borbulha) com `detail: { open, value }`; `disabled` desabilita o botão. Fora de um accordion funciona sozinha, como um disclosure sem divisória. `animated` anima a altura de uma seção solta (dentro de um accordion vem do `animated` dele). `size`, `intent`, `theme`, `heading-level`, `testid`. JS: `heading`, `open`, `animated`, `disabled`, `value`, `toggle()`, `focus()` (o botão do cabeçalho).

**`ark-alert`** — o host é a caixa (fundo e borda suaves do `intent`, padrão `info`; `variant` `box`, padrão, arredondada, ou `banner`, largura toda só com borda inferior) e os seus filhos são a mensagem: texto livre ou elementos, em fluxo normal. `slot="icon"` fica à esquerda e `slot="action"` (os seus botões) à direita da primeira linha, posicionados pelo `components.css` sem sair do lugar (ícone e botão de dispensar na área reservada pelo padding; a ação flutua, então um texto longo a contorna: ponha-a antes do texto para ela ficar na primeira linha, porque depois de um parágrafo, ou de um texto que quebrou, ela desce para a última linha, sem cobrir a de cima; mais de um botão vai num contêiner, e eles se empilham quando não cabem lado a lado). `heading` renderiza um título próprio no início do host. `dismissible` põe um botão de dispensar no fim (rotulado por `lang`/`locale-json`, chave `dismiss`); dispensar roda a saída (`slide-down`, `quick`), emite `ark-dismiss` e põe `hidden` no host: remover é do app, e tirar o `hidden` reexibe. O foco que estava no alerta volta para onde estava antes de entrar nele; para levá-lo a um lugar melhor, foque esse elemento no `ark-dismiss`. `live` escolhe a live region: `polite` (`role="status"`), `assertive` (`role="alert"`) ou `off` (sem role); por padrão `warning` e `danger` são assertive e o resto polite. `theme`, `testid`. JS: `dismiss()`, `dismissible`.

**`ark-avatar`** — o host é o avatar (`role="img"` com `aria-label` de `name`; sem `name`, e sem um `aria-label` ou `aria-labelledby` seu, fica `aria-hidden` e mostra um glifo de pessoa). Um `aria-hidden` seu fica, com ou sem `name` (um avatar ao lado do nome escrito, que não deve ser lido duas vezes): o componente só tira o que ele mesmo gravou. `name` gera as iniciais: a primeira letra, ou primeira mais última quando há sobrenome (`"Ana Lima"` → `AL`, `"Ana"` → `A`). `src` renderiza um `<img>` (`alt` igual a `name`, `object-cover`) e cai para as iniciais quando a imagem falha ao carregar. `size` (`xs`–`xl`: 1.5 a 4 rem), `shape` (`circle`, padrão / `square`, cantos arredondados), `color` (qualquer cor CSS: iniciais na cor sobre um fundo suave por `color-mix` no lugar do tint `primary`), `variant` (`soft`, padrão, como acima / `solid`: o fundo preenchido com `primary` e as iniciais em `primary-fg`, ou com `color` e as iniciais em preto ou branco, o que se lê sobre ela), `theme`, `testid`. JS: `initials` (somente leitura). Com uma `color` própria, as iniciais do `soft` escurecem no lado claro (e clareiam no escuro) para manter 4,5:1 sobre o fundo suave.

**`ark-badge`** — o próprio host é o badge (`inline-flex`); ícone e texto entram como filhos. `intent` (padrão `neutral`), `variant` (`soft`, padrão / `solid` / `outline`), `size` (`xs`/`sm`/`md`; a altura vem da fonte e do padding, não do token de tamanho dos controles), `rounded` (padrão `full`), `color` (qualquer cor CSS no lugar do intent: texto na cor, escurecida no lado claro e clareada no escuro para se ler, sobre um fundo suave ou com contorno via `color-mix`; em `solid`, texto preto ou branco, o que se lê sobre a cor), `theme`. Não é interativo: um badge clicável é um `ark-button` pequeno. Um texto mais largo que o lugar quebra a linha, só entre palavras (um contador sobre um ícone fica inteiro), e ao lado de um título quem cede é o título; numa `<table>`, ou num pai com `white-space: nowrap`, ele segue numa linha só. Nos cards de um `ark-data-view`, `cardSpan: 2` dá a linha inteira a uma coluna de situações longas. Opt-in: `removable` acrescenta um botão de remover do componente no fim, nomeado com o texto do badge ("Remover TypeScript", a string `removeItem` por `lang`/`locale-json`), que emite `ark-remove` (borbulha); tirar o badge da tela é do app, porque o badge pertence à lista dele. JS: `removable`.

**`ark-breadcrumb`** — o host é o landmark (`role="navigation"`, nomeado por `label`, ou pela string `breadcrumb` do idioma: "Breadcrumb", "Trilha de navegação", "Ruta de navegación"; um `aria-label` que você mesmo pôs vence, e um tirado por um framework recebe o nome de volta) e uma linha que quebra; os seus `ark-breadcrumb-item` ficam onde estão, achados por descendência (também atrás de um wrapper de framework). O primeiro item fica sem separador e, quando nenhum tem `current`, o último é a página atual. `size` (texto), `intent` (anel de foco) e `separator` (o glifo entre os itens: `chevron`, o padrão, `slash` ou `dot`, opt-in) são gravados em todos os itens enquanto o breadcrumb os tem. O `ark-navigate` dos links borbulha dos itens até aqui. `theme`, `lang`/`locale-json`, `testid`. JS: `label`, `items`.

**`ark-breadcrumb-item`** — um passo: os seus filhos são o rótulo (texto, um ícone) e ficam onde estão. Com `href` (e `target`), o `<a>` do próprio componente é esticado sobre o host, recebe o foco e é nomeado pelo conteúdo do host (`aria-labelledby`), como no `ark-nav-item`: Ctrl/Cmd+clique e "abrir em nova aba" funcionam como em qualquer link, e um clique simples emite `ark-navigate` (borbulha, cancelável) com `detail: { href }` antes de o navegador segui-lo, então um SPA chama `preventDefault()` e roteia (modificadores, outro botão, `target="_blank"` e um clique que o seu app já cancelou não emitem nada). Em todo link `ark-*`, o `rel="noopener noreferrer"` só entra com `target="_blank"`: com o nome de uma janela (`target="relatorio"`) o link se comporta como um `<a>` nativo, e a página aberta ali alcança a sua por `window.opener`, então deixe o nome de janela para páginas em que você confia. A página atual (`current`, ou o último item do breadcrumb quando nenhum tem) não tem link e leva `aria-current="page"`; um passo sem `href` é só texto. O separador antes de cada item, menos o primeiro, é o chevron do próprio componente, fora da ordem de leitura e por cima do link, então um clique nele não navega. `size`, `intent`, `testid`. JS: `href`, `current`.

**`ark-button`** — o próprio host é o controle (`role="button"`, foco, teclado, participação em formulário via ElementInternals), então `aria-label`, `class` e `id` em `<ark-button>` valem diretamente e os filhos nunca são movidos. `variant` (`solid`/`outline`/`ghost`/`soft` ou qualquer intent, inclusive `neutral`; `soft` é o fundo suave do intent com a cor de texto dele, e a borda só aparece no hover, então a caixa mantém o tamanho), `intent`, `size` (`xs`–`xl`), `rounded` (`none`/`xs`/`sm`/`md`/`lg`/`xl`/`full` — com `icon-only`, `full` gera um botão circular), `loading` (spinner + `aria-busy` + clique bloqueado), `icon-only` (quadrado: `min-width` igual ao token de tamanho), `full-width`, `href`/`target` (um `<a>` "esticado" cobre o host, recebe o foco, é nomeado pelo conteúdo do host e descrito pelo `aria-describedby` dele; `_blank` ganha `rel="noopener noreferrer"`; um clique simples emite `ark-navigate` cancelável com `detail: { href, value }` (os dois com o `href`) antes de o navegador seguir o link, para um app SPA chamar `preventDefault()` e rotear, e teclas modificadoras, o botão do meio, um `target` diferente de `_self`, `download` e um clique que o seu código já cancelou ficam com o navegador), `download` (vai para o `<a>`: vazio mantém o nome do arquivo da URL, com valor define o nome; com uma URL `blob:` salva conteúdo gerado), `disabled`, `soft-disabled` (desabilitado só para a ação: o botão continua na ordem do Tab e sob o ponteiro, com `aria-disabled="true"`, para um `ark-tooltip` em volta dizer o motivo, enquanto clique, Enter, Espaço e o envio do formulário seguem bloqueados; num link o `<a>` fica com `tabindex="0"`; `disabled`, `loading` e um `<fieldset disabled>` vencem; também o JS `softDisabled`; em todos eles o link perde o `href` e ganha `role="link"`, e o leitor de tela anuncia um link indisponível), `type` (`button`, padrão / `submit` / `reset`), `form` (o id de um formulário de que o botão fica fora, como no `<button form>` nativo; também propriedade JS), `theme`, `color`/`text-color` (qualquer cor CSS; enquanto existem, vencem as mesmas cores no seu `style`). O primeiro botão `type="submit"` de um formulário é o botão padrão dele, como seria um `<button type="submit">` nativo (o navegador nunca dá esse papel a um custom element, então um login com dois campos não enviava no Enter): Enter num campo de texto do formulário (um `<input>` nativo do tipo text, search, email, url, tel, password, number ou de data/hora, ou o de dentro do `ark-input` ou do `ark-datepicker`) o clica, pelo mesmo caminho de um clique (seus listeners de `click`, `preventDefault()` cancela, depois `requestSubmit()` com validação e o evento `submit`). Um botão de submit nativo no formulário mantém esse papel, um `ark-button` padrão `disabled`, `soft-disabled` ou em `loading` bloqueia o envio, um Enter que seu código ou um componente já cancelou fica com eles, `textarea` mantém a quebra de linha, e composição de IME e Ctrl/Alt/Meta+Enter não fazem nada; um campo fora do `<form>` ligado por `form="id"` vale. `SubmitEvent.submitter` é `null`, porque `requestSubmit()` não aceita um custom element. O botão só dispara o envio ou o reset: `formaction`, `formmethod`, `formtarget`, `formenctype` e `formnovalidate` não têm efeito nele, e o `name` e o `value` dele não são enviados. Para saber qual botão enviou, grave num campo oculto no `click` daquele botão (o envio espera todos os listeners do clique) ou use um `<button type="submit" name="…" value="…">` nativo; para pular a validação, ponha `novalidate` no `<form>`, ou chame `form.submit()`, que não dispara o evento `submit`, no clique de um `type="button"`. `status` (`idle`, padrão / `success` / `error`) troca o glifo da frente por um check ou um círculo de alerta com `.ark-animate-fade-in`; `loading` vence; o app limpa, o botão só mostra (num teste, leia o `status` do host ou procure `[data-ark="button-status-icon"]`; `data-ark-status` é interno). Quando `status` vira `success` ou `error`, o botão anuncia `status-label` aos leitores de tela pelo serviço `announce()` do core (`polite` no sucesso, `assertive` no erro), então nenhuma live region entra no nome acessível do botão; sem `status-label` nada é anunciado, nem um `status` com que o botão já é montado, que não é um resultado. Um rótulo que quebra fica com cada linha no centro, como num botão nativo (`text-align: start` no host o devolve à esquerda). Não há atributo `tooltip`; envolva o botão: `<ark-tooltip content="Sem permissão"><ark-button soft-disabled>Excluir</ark-button></ark-tooltip>`. Ele pede `soft-disabled`, porque `disabled` sai da ordem do Tab e o teclado nunca chegaria à dica, e no toque nenhuma dica vem antes do toque, então não deixe só nela o que a pessoa precisa saber antes. JS: `status`, `statusLabel`, `disabled`, `loading`, `type`, `form`.

**`ark-button-group`** — o host é o grupo (`role="group"`, nomeado por `label` → `aria-label`, ou pelo seu próprio `aria-label`) e os seus `ark-button` ficam onde você os pôs (o `ark-copy-button` também conta, mesmo atrás de um wrapper de framework). Colados por padrão: os botões dividem um contorno só, os cantos de fora seguem o `rounded` e os de dentro ficam retos, e cada botão depois do primeiro sobrepõe 1 px o anterior, então duas bordas viram uma linha (as variantes sem borda, `solid`, `soft` e `ghost`, ganham uma divisa na cor do texto a 25%); o botão sob o ponteiro ou com o foco do teclado sobe acima dos vizinhos, então a borda e o anel de foco dele nunca ficam cobertos. `spaced` mantém os botões inteiros, separados pelo gap do `size` (4 / 6 / 8 / 10 / 12 px). `orientation` (`horizontal`, padrão / `vertical`: os botões esticam na largura do maior), `full-width` (o grupo ocupa o contêiner e reparte a largura por igual; num grupo vertical cada botão fica com essa largura e com a altura do próprio rótulo). Numa tela estreita a fileira de botões não quebra sozinha, e o `full-width` não tem sobra para repartir: use `spaced` com `flex-wrap: wrap` no host (na sua `class` ou no `style`; botões colados não foram feitos para quebrar, porque só o primeiro e o último têm cantos redondos) ou `orientation="vertical"`, e com mais de três ações pense num `ark-menu` para as menos usadas. `variant`, `intent`, `size`, `rounded`, `theme` e `disabled` no grupo valem para todos os botões e, enquanto o grupo os tem, vencem o atributo do próprio botão (os wrappers Vue e Angular sempre gravam um padrão no botão, então a regra contrária nunca propagaria por eles); sem o atributo no grupo cada botão fica com o seu, e o que o botão tinha volta quando o grupo perde o atributo ou o botão sai do grupo. Sem evento próprio: cada botão continua emitindo o clique dele. Cada botão continua sendo um tab stop (é um grupo, não uma toolbar com foco itinerante). JS: `orientation`, `spaced`, `disabled`, `label`, `buttons`. O botão dividido não precisa de elemento próprio: cole a ação principal a um botão só de ícone que abre um `ark-menu`:

```html
<ark-button-group label="Salvar">
  <ark-button>Salvar</ark-button>
  <ark-button icon-only aria-label="Mais opções de salvar" id="save-more">▾</ark-button>
</ark-button-group>
<ark-menu for="save-more" align="end">
  <ark-menu-item value="draft">Salvar rascunho</ark-menu-item>
  <ark-menu-item value="copy">Salvar uma cópia</ark-menu-item>
</ark-menu>
```

**`ark-calendar`** — `value` (`YYYY-MM-DD`, interpretado no fuso local), `min`/`max`, `lang` (`en`/`pt`/`es`/`custom` + `locale-json`), `theme`, `intent`, `accent-color`. Título clicável alterna dias → meses → anos. Eventos: atributo `events` (JSON) ou propriedade JS `events` com `{ date, label?, color?, intent? }`, exibidos conforme `event-display` (`dots` padrão, `count`, `list`). Emite `ark-change` com `detail: { value, date, events }`. O rodapé tem os botões Hoje e Limpar (rotulados por `lang`): Hoje seleciona o dia atual, Limpar esvazia o valor e emite `ark-change` com `value` e `date` `null` e `events` `[]`. Navegação por teclado: setas movem entre dias (cruzando meses), `Home`/`End` início/fim do mês, `PageUp`/`PageDown` trocam de mês, e toda tecla para no dia mais próximo que `min` e `max` permitem. Sem `value`, o calendário abre no mês mais próximo de hoje com algum dia para escolher. Um `value` que não é uma data de verdade (`2026-02-31`, `0000-00-00`) não marca dia nenhum, e um `min` ou `max` assim não limita. O nome acessível de um dia é o dia da semana e a data, mais quantos eventos ele tem (`Sexta, 12 Junho 2026, eventos: 5`); com `event-display="list"` leva também os três primeiros rótulos. Com `dots` e `count`, os rótulos só chegam ao app pelo `ark-change`: mostre-os em algum lugar. Num teste, ache o dia por `data-date`, e não por esse nome. O Safari do iPhone pode ler toques rápidos no mesmo lugar como um toque duplo e aproximar a página: as setas do mês, como os outros botões do `@tooark/web-components`, desligam isso, e `html { touch-action: manipulation; }` no seu CSS desliga na página toda, sem tirar a rolagem nem o zoom com dois dedos. O host é `display: block`, então um `width` nele dimensiona o calendário. JS: `focus()` vai ao dia em que o Tab para.

**`ark-checkbox`** — a caixa visual é um `<button role="checkbox">` desenhado pelo componente e um `<input type="checkbox">` nativo oculto leva `name`/`value` ao formulário (enviado só quando marcado; `value` padrão `on`); os dois são controles nativos, então `<fieldset disabled>` os desabilita sem atributo no host, e o host apaga caixa e rótulo juntos. `checked`, `indeterminate` (`aria-checked="mixed"` com um traço; o próximo clique o limpa e alterna `checked`), `disabled`, `name`, `value`, `size` (`xs`–`xl`, caixa na escala de espaçamento), `intent`, `theme`, `testid`. Nome acessível: `label` renderiza um `<label for>` próprio (clicar nele alterna); sem ele use `aria-label` no host (uma caixa sozinha na linha de uma tabela), ou filhos livres como rótulo (texto, links): eles nomeiam a caixa por `aria-labelledby` e clicar neles alterna, enquanto um link ou controle dentro deles mantém o próprio comportamento. Uma frase (texto com um link no meio) corre como texto ao lado da caixa, que fica na primeira linha; o lugar da caixa é o `padding` inicial do host, então ponha um `padding` seu num elemento em volta. Um ícone ou um campo ao lado de um texto é um item de uma linha, então uma frase que também tem um deles vai num elemento só (um `<span>`). Uma palavra mais larga que a tela (um e-mail com a letra grande) quebra em `label`, em `helper`, numa frase e num elemento só; para isso, ponha um texto sozinho num `<span>`. Um `<label>` seu em volta do elemento também funciona (o botão desenhado é o primeiro controle rotulável dentro dele, então o rótulo nomeia a caixa e um clique no texto alterna uma vez só), o que deixa trocar um `<input type="checkbox">` cru dentro de um `<label>` pelo elemento sem mexer no resto; um `<label for>` apontando para o host não, porque o host não é um controle de formulário. `helper` acrescenta uma dica abaixo do rótulo (o host vira grid: a caixa, e depois rótulo e dica empilhados) que descreve a caixa por `aria-describedby`; quando filhos livres nomeiam a caixa, a dica fica `aria-hidden` para ficar fora do nome e continua lida como descrição, e um rótulo livre que não é uma frase deve então ser um elemento ou um texto. `variant="card"` (opt-in) faz do host um cartão com borda e espaçamento, pintado com a borda e o fundo suave do intent enquanto marcado, em que o `helper` é lido como a descrição abaixo do rótulo e um clique em qualquer ponto do cartão alterna; sem ele, a caixa e o rótulo ficam como antes. Checkbox, radio, switch e amostras de cor pequenos têm menos de 24 px: deixe ao menos 24 px entre os centros deles (WCAG 2.5.8). Espaço alterna, Enter não. Emite `change` com `detail: { checked }`. JS: `checked`, `indeterminate`, `disabled`, `name`, `value`, `variant`, `toggle()`, `focus()`. Com `name`, um `reset` do formulário devolve o `checked` do HTML, na caixa e no input oculto, sem `change`; sem `name` a caixa não faz parte do formulário e fica como está (as caixas dentro do `ark-data-view` e do `ark-kv-editor` espelham a seleção e as linhas, que são dados do app e não voltam no reset), com o input oculto acompanhando. A propriedade JS `defaultChecked` (também nos wrappers) define o estado que o reset devolve no lugar desse; `null` volta ao do HTML.

**`ark-clock`** — `value` (lê `HH:mm[:ss]`, sempre 24h; uma escolha o regrava como `HH:mm:ss`, com `:00` quando não há coluna de segundos), `seconds` (coluna de segundos), `step-minutes` (um valor fora do passo, como `10:07` de 15 em 15 minutos, fica como está: nenhum minuto é marcado, e a coluna para na opção mais próxima abaixo), `hours-format` (`24` padrão ou `12` com coluna AM/PM, cujo título e opções vêm do idioma: `dayPeriod`, `am`, `pm`), `lang` (`en`/`pt`/`es`/`custom` + `locale-json`), `theme`, `intent`. Emite `ark-change` com `detail: { value }`, sempre `HH:mm:ss`. Cada coluna abre com a opção escolhida no meio, também dentro de um popup, diálogo ou aba que começa fechado. O host é `display: inline-block`, então um `width` nele dimensiona o relógio. JS: `focus()` vai à hora escolhida, senão à primeira.

**`ark-file-input`** — a grid do `ark-input` (`label`, `helper`, `error` (booleano, o estado de erro sem mensagem) / `error-message` com `aria-invalid`/`aria-describedby`) em volta de uma zona de soltar: uma caixa tracejada com o botão de escolher do próprio componente (`chooseFile`), a dica de arrastar (`dropHint`) e a lista dos nomes escolhidos (ou `noFile`). Um `<input type="file">` nativo oculto (`hidden`, `tabindex="-1"`) leva `name`, `accept`, `multiple`, `required` e `disabled` ao formulário, então `<fieldset disabled>` e `FormData` funcionam como sempre. Com `required` ele sai do `hidden` e fica no layout, fora da vista, para um envio (ou um `reportValidity()`) sem arquivo parar neste campo: a mensagem do próprio navegador aparece embaixo da zona, e o botão recebe `aria-invalid` e o foco, até um arquivo ser escolhido; o `checkValidity()` sozinho não mostra nada. A descrição do botão diz que o campo é obrigatório e quais arquivos estão nele. O botão abre o seletor nativo e arrastar e soltar na zona (realçada com `data-ark-dragover`) alimenta o mesmo input (só o primeiro arquivo sem `multiple`; `accept` é aplicado pelo seletor, não pelo drop, a menos que `strict-accept` esteja presente). Uma pasta solta não é um arquivo (o navegador a entrega como um `File` vazio que não dá para ler), então fica de fora: os arquivos soltos junto seguem, a lista mostra `foldersNotAccepted` e o anúncio o leva, e um drop só de pastas não muda nada nem emite `change`. A cada mudança emite `change` com `detail: { files }` (um array de `File`) e anuncia os nomes escolhidos, ou `noFile`, pelo `announce()` do core. `directory` (opt-in) faz do campo um seletor de pasta: o input oculto ganha `webkitdirectory` (e `multiple`, para o navegador sem seleção de pasta, como os mobile mais antigos, cair na escolha dos arquivos da pasta), o botão e a dica passam a `chooseFolder`/`dropFolderHint`, e uma pasta solta na zona é lida até o fim, com as subpastas (arquivos soltos junto seguem com o próprio nome). Durante a leitura a zona fica `aria-busy`, a lista diz `readingFolder` e a seleção anterior continua valendo; outra seleção, o `clear()` ou tirar o campo da página encerra a leitura, sem `change`. O campo foi pensado para pastas de até alguns milhares de arquivos: 5.000 levam segundos, e um projeto solto com o `node_modules` pode levar minutos. A lista vira uma linha de resumo (o nome da pasta quando é uma só, `fileCount` e o tamanho total; `noFolder` quando vazia), o anúncio também, e `change` leva `detail: { files, paths }`, em que `paths[i]` é o caminho de `files[i]` a partir do nome da pasta (`colecao/auth/login.bru`); `accept` não filtra o conteúdo de uma pasta, e um formulário envia os arquivos de uma pasta solta só com o nome, então leia `paths` quando a estrutura importar. Recusas (opt-in, fora de `directory`): `strict-accept` aplica o `accept` também aos arquivos soltos, e a um arquivo escolhido pela opção "Todos os arquivos" do seletor (uma extensão como `.png`, um tipo MIME como `image/jpeg` ou `image/*`; alguns sistemas entregam o arquivo com tipo vazio, então liste as extensões também), e `max-size` (bytes) recusa arquivos maiores nos dois caminhos. Cada motivo emite um `ark-reject` com `detail: { files, reason }` (`"accept"` ou `"size"`), a lista mostra `typeNotAccepted`/`sizeExceeded` com os nomes até a próxima seleção e o anúncio os leva; quando nada sobra, a seleção fica como estava e não há `change`. Com muitos arquivos os nomes aparecem na hora e o `change` não espera pelos tamanhos, que o navegador busca no disco um por um: eles chegam depois à lista (o `max-size` precisa lê-los antes). `transient` entrega os arquivos e se esvazia (envio ao escolher): o `change` leva os arquivos, depois o campo volta vazio, sem lista própria (só os avisos de recusa aparecem), então a lista dos enviados é sua (veja [Receitas](#receitas)); com ele o formulário não envia os arquivos. Um `reset` do formulário esvazia a lista junto com o input oculto, sem `change`, como o `clear()`. `size` (altura do botão pelo token `--ark-size-*` e tamanho dos textos), `intent` (foco, botão e realce ao arrastar), `rounded` (cantos da zona, padrão `lg`), `theme`, `lang`/`locale-json`, `testid`. JS: `files` (array), `paths` (array, o caminho de cada arquivo), `multiple`, `directory`, `disabled`, `clear()`, `focus()`, `inputElement`.

**`ark-input`** — `type` (`text`, `password`, `email`, `number`, `tel`, `url`, `search`, `date`, `time`, `datetime-local`), `label` (vira `<label for>` real), `placeholder`, `value`, `name`, `size`, `intent`, `theme`, `rounded`, `helper`, `error`/`error-message` (com `aria-invalid`/`aria-describedby`; um `error-message` vazio não é erro), `disabled`, `required`, `readonly`. Qualquer outro `type` vira `text`: use `ark-slider` para uma faixa, `ark-file-input` para arquivos, `ark-color-swatches` para uma cor de uma paleta e `ark-datepicker` para data ou hora com calendário (`month` e `week` não têm equivalente). Sem `label` nem `aria-label` quem dá nome ao campo é o `placeholder`, que some quando a pessoa digita: prefira um dos dois. Prefixo e sufixo via filhos com `slot="prefix"`/`slot="suffix"`, posicionados sobre as pontas do campo sem serem movidos; o texto começa depois do prefixo e termina antes do sufixo, qualquer que seja a largura deles. Um controle seu num deles (um `<select>` de unidade, um `ark-select`) manda o `input`/`change` dele pelo `ark-input` como os do próprio campo, como qualquer filho: um listener no host confere `event.target`. `reveal` num campo `type="password"` adiciona um botão de mostrar/ocultar que alterna o tipo e tem o nome do que ele faz a seguir ("Mostrar senha", "Ocultar senha", em `lang`/`locale-json`); convive com um sufixo do usuário. O envio ou um `reset` do formulário esconde a senha de novo, e com ela à mostra a correção automática e o corretor ortográfico do navegador ficam desligados. Atributos nativos são espelhados no `<input>` interno sem interpretação: `autocomplete`, `autofocus`, `inputmode`, `maxlength`, `minlength`, `pattern`, `min`, `max`, `step`, `spellcheck`, `list` (o id de um `<datalist>` da página com as sugestões), `aria-label`. Para composição: `focus()` e o getter `inputElement`. Esticado numa linha mais alta (um flex com o `align-items: stretch` padrão, ou uma linha de grid), rótulo, campo e mensagem ficam onde ficariam sozinhos e a sobra vai para baixo; um campo sem rótulo nem mensagem segue centrado na linha. Vale também para `ark-select`, `ark-file-input` e `ark-checkbox`/`ark-radio` com `helper`. Um `reset` do formulário devolve o `value` do HTML: o atributo é o padrão do campo, como no `<input>` nativo.

**`ark-code-block`** — bloco de código só de leitura, sem editor: o texto vem de `code` (atributo ou propriedade, sempre texto, nunca HTML) e é desenhado em um nó por linha dentro de um `<pre>`. O realce é opcional e vem de fora: a propriedade JS `highlight` recebe `(code, language) => [{ from, to, type }]`, com os papéis dos tokens `--ark-syntax-*` (`keyword`, `string`, `number`, `property`, `comment`, `atom`, `punctuation`, `invalid`), e o bloco só desenha esses trechos por `textContent` (trechos fora do texto, invertidos ou sobrepostos são descartados, e um papel desconhecido fica sem cor). `createCodeHighlighter` de `@tooark/code/highlight` monta um com os parsers do lezer que você instala (`@lezer/json`, `@lezer/javascript`…), com as mesmas cores que o `ark-code-editor` pinta, sem levar o CodeMirror para o bundle (instalar o `@tooark/code` ainda instala as peers do CodeMirror dele). `language` vai para o realçador. Se a função lança, o texto sai sem cor, o erro vai para o console e o próximo desenho tenta de novo; gravar o mesmo `code` não redesenha, então atribua uma função nova a `highlight` quando uma gramática terminar de carregar. Um tab vale 4 colunas, com ou sem números de linha. Opt-in: `line-numbers` (fora da seleção e da árvore de acessibilidade), `highlight-lines` (`"1,3-5"`, cada linha dessas um `<mark>`), `wrap` (linhas longas quebram em vez de rolar), `max-height` (comprimento CSS), `filename` (uma linha, com o fim cortado quando não cabe: para caminhos longos, `ark-code-block [data-ark="code-block-filename"] { white-space: normal; overflow-wrap: anywhere; }` no seu CSS o quebra) e `copy` (um `ark-copy-button` no cabeçalho que copia o código inteiro). Quando o bloco rola, o `<pre>` entra na ordem de Tab para o teclado rolar, como um `group` que o leitor de tela anuncia pelo `aria-label` que você der ao bloco, pelo `filename` ou pela string `codeBlock` ("Código"). `lang`/`locale-json` (esse nome e o botão de copiar), `theme`, `testid`. JS: `code`, `language`, `filename`, `lineNumbers`, `highlightLines`, `wrap`, `maxHeight`, `copy`, `highlight`.

**`ark-color-swatches`** — o host é o `role="radiogroup"` (nomeado por `label`, que vira o `aria-label` dele e vence o que você puser; para usar o seu `aria-label`, deixe o `label` de fora) e cada amostra é um botão `role="radio"` do próprio componente preenchido com a cor, nomeado pelo `name` da amostra (`aria-label`) e `aria-checked` quando é o `value`. `colors` é `{ name, value }[]` como atributo JSON ou como propriedade JS; `value` é a cor selecionada (a string `value` da amostra). O teclado segue o radio nativo: um tab stop (a amostra selecionada, senão a primeira), as setas movem e selecionam dando a volta, Home/End vão à primeira e à última, Espaço ou Enter seleciona. `disabled`, `size` (`xs`–`xl`: amostras de 1 a 2.5 rem), `theme`, `testid`. Emite `change` com `detail: { value }` só quando a seleção muda. `name` (opt-in) põe a cor selecionada no `FormData` do `<form>` que o contém (lido quando o formulário é enviado ou num `new FormData(form)`; nada enquanto `disabled` ou dentro de um `<fieldset disabled>`), e um `reset` do formulário devolve o `value` com que ele se conectou, sem `change`; sem `name` ele fica fora do formulário. A propriedade JS `defaultValue` (também nos wrappers) define o valor que o reset devolve no lugar desse; `null` volta ao primeiro. As entradas vêm depois dos campos nativos do formulário, o elemento não aparece em `form.elements`, e só um `<form>` ancestral conta (sem `form="id"`). JS: `value`, `name`, `colors`, `disabled`, `select(value)` (seleciona como o usuário faria, emitindo `change`), `focus()` (a amostra escolhida, senão a primeira).

**`ark-command-item`** — o host é a opção (`role="option"`, nunca focada: o campo de busca mantém o foco e aponta para ela por `aria-activedescendant`); ícone e texto são filhos livres e um filho `slot="trailing"` (um atalho em `ark-kbd`, um badge) vai para a direita por CSS. `value` é o que `ark-select` carrega, `group` nomeia a seção em que ele é listado, `label` é o texto usado no filtro e no nome da opção (padrão: o texto; sem `label`, um `aria-label` seu fica como nome), `disabled` o mantém visível mas não selecionável. A paleta escreve `id`, `hidden`, `aria-selected` e a ordem visual; o resto é seu. `testid`.

**`ark-combobox`** — um campo com busca e lista, para um valor que precisa ser uma das opções (o `list` do `ark-input` só sugere): a grid do `ark-select` (`label`, `helper`, `error` / `error-message` com `aria-invalid`/`aria-describedby`, `placeholder`, `required`, `disabled`, `size`, `intent`, `rounded`) em volta de um `<input role="combobox">` que fica com o foco e aponta a opção ativa por `aria-activedescendant`; a lista é um `role="listbox"` num `popover="manual"` próprio, ancorado abaixo do campo, com pelo menos a largura dele e sem passar da janela (um rótulo longo quebra a linha, uma lista longa rola por dentro). `options` (atributo JSON ou propriedade JS, que vence): `{ value, label, description?, disabled?, lang? }`, a descrição sendo uma segunda linha (um e-mail, um código). Digitar filtra pelo rótulo e pela descrição, sem caixa e sem acento (`joao` acha `João`), deixa ativa a primeira opção habilitada, emite `ark-query` com `detail: { query }` a cada tecla (o evento do `ark-command-palette`, sem o debounce do `query-delay`) e anuncia a contagem depois de uma pausa (`resultCount`, ou `noResults`); `mode` é `client` (padrão, o filtro acima) ou `server`, que mostra as opções como vêm, então o app as busca a partir do `ark-query` (com `loading`, a lista mostra `searching`, e é isso que é anunciado). A opção escolhida mantém o rótulo depois de uma busca que não a traz, então a lista de resultados nunca precisa dela de volta; só um `value` cuja opção nunca esteve em `options` deixa o campo vazio até ela chegar. Seta para baixo e para cima abrem a lista e andam pelas opções habilitadas (Alt+seta só abre), Enter escolhe a ativa (e não envia o formulário com a lista aberta), Esc fecha e devolve o rótulo da escolhida (consumido ali, então não fecha um diálogo em volta; com a lista fechada e nada digitado ele segue), um clique escolhe e o chevron abre e fecha: um botão com o nome `showOptions` e `aria-expanded`, que o leitor de tela alcança no celular e o Tab pula. Quando o foco sai, um texto que é o rótulo de uma opção habilitada (sem caixa e sem acento) a escolhe, o campo vazio limpa a escolha e qualquer outro volta ao rótulo da escolhida. O preenchimento automático do navegador também escolhe, pelo rótulo ou pelo `value` da opção (`SP`). `change` (borbulha) leva `detail: { value, option }` sempre que a escolha muda, nunca por um `value` que o app grava. `clearable` acrescenta um botão que limpa a escolha (só ponteiro; o teclado limpa esvaziando o campo). Um `<input type="hidden">` leva `name` e o valor ao formulário, `required` valida pelo campo visível, e um `reset` do formulário volta ao `value` do HTML (o rótulo acompanha), sem `change`, como nos outros campos. `theme`, `lang`/`locale-json`, `aria-label` (espelhado no campo e na lista quando não há `label`), `testid`. JS: `value`, `options`, `selectedOption`, `clearable`, `loading`, `disabled`, `required`, `inputElement`, `focus()`.

**`ark-command-palette`** — o host é o painel (`popover="manual"`, `role="dialog"` nomeado por `label`, que vira o `aria-label` e vence o que você puser; scrim, focus trap, Esc, centrado no topo como um Spotlight), os seus filhos `ark-command-item` ficam onde estão, e o componente põe o próprio chrome nas pontas: o campo de busca (um `ark-input` criado pelo componente, `role="combobox"`, sticky no topo) e, ao fim, um cabeçalho por `group` mais a mensagem `noResults`, todos posicionados por `order` no CSS para nada ser inserido entre os seus itens; um `role="listbox"` oculto é dono das opções visíveis por `aria-owns`, e o campo aponta para a ativa com `aria-activedescendant`. Os itens sem grupo vêm primeiro e depois cada grupo, qualquer que seja a ordem dos seus filhos, e as setas e o leitor de tela seguem a ordem da tela. Digitar filtra localmente pelo `label` de cada item quando `filter` está presente (sem distinguir caixa nem acentos) e sempre emite `ark-query` com `detail: { query }` com debounce de `query-delay` (padrão 150 ms), para o app trocar os filhos por resultados assíncronos (todos de uma vez, com `replaceChildren()`, ou um a um: o campo de busca fica, com o texto e o foco). Sem opção visível a paleta mostra a string `noResults`; `hint` a troca enquanto o campo está vazio ("Digite para buscar…" numa paleta que começa vazia), e `busy` (JS `busy`) marca uma busca em andamento: a mensagem vira a string `searching` e o listbox oculto ganha `aria-busy`. Ligue `busy` no `input` ou no `ark-query` e desligue quando os resultados chegarem. Depois de uma pausa na digitação o leitor de tela ouve quantas opções sobraram, ou a mensagem que está na tela; durante o `busy`, só `searching`. Teclado: com o foco no campo de busca, setas movem a opção ativa (dando a volta, pulando desabilitadas), Home/End, Enter seleciona; um botão ou campo seu dentro da paleta fica com as próprias teclas, e um Esc que ele não usa fecha a paleta de qualquer ponto dela; passar o mouse também ativa. Um botão "Fechar", fora da tela e da ordem do Tab, existe para o leitor de tela do celular, que não tem o Esc. `hotkey` a alterna de qualquer lugar da página (`mod+k`, `ctrl+shift+p`, `/`...; `mod` é Ctrl ou Cmd): abre a paleta e, pressionado com ela aberta, a fecha; fechada, é ignorado com o foco num `input`, `textarea`, `select` ou `contenteditable`. Prefira `mod+k`. Um atalho sem Ctrl, Cmd nem Alt é um caractere: num campo de texto, inclusive na busca da própria paleta, ele é digitado, e quem fecha a paleta é o Esc; num sinal o Shift não é comparado, porque o `?` e, em muitos teclados, o `/` precisam dele; e o app tem de deixar a pessoa desligá-lo ou trocá-lo (WCAG 2.1.4), removendo ou regravando `hotkey`. `open` é a fonte da verdade (`show()`, `close()`); `placeholder` (padrão a string `search`), `no-scroll-lock` (sem ele a página para de rolar enquanto aberta), `theme`, `lang`/`locale-json`, `testid`; troque a cor do scrim com `--ark-command-palette-scrim` (cai para `--ark-dialog-scrim`). JS: `query` (o texto da busca), `queryDelay`, `noScrollLock`. Emite `ark-select` com `detail: { value }` (e fecha), `ark-query`, `ark-open`, `ark-close`.

**`ark-copy-button`** — `ArkCopyButton extends ArkButton`: o host é o próprio botão, com todo atributo do `ark-button` que faz sentido aqui (`variant`, `intent`, `size`, `rounded`, `icon-only`, `full-width`, `loading`, `disabled`, `soft-disabled`, `color`/`text-color`, `theme`, `testid`, participação em formulário, teclado), então os seus filhos (rótulo, ícone) ficam onde estão e nada é aninhado. O que copiar: `value` (o texto) ou `for` (o id de um elemento: o `value` quando ele tem um `value` string — inputs, textareas, selects, campos `ark-*` —, o `textContent` nos demais). O componente põe o próprio ícone de copiar no início e, quando você não dá filhos, o próprio rótulo com a string `copy`; ao clicar escreve na área de transferência (`navigator.clipboard.writeText`, com fallback por `execCommand("copy")` em contextos inseguros), troca o ícone por um check, o rótulo e o `title` por `copied` (e o `aria-label` também com `icon-only`), anuncia `copied` pelo `announce()` do core, põe `data-ark-copied` no host e volta depois de `feedback-ms` (padrão 1500). Com filhos seus, só o ícone, o `title` e o anúncio mudam. `lang`/`locale-json` (chaves `copy`, `copied`). Emite `ark-copy` com `detail: { value }`. Com `href` (e `target`/`download`) ele também é um link, como um `ark-button`: um clique copia e segue o link, emitindo antes o `ark-navigate` cancelável (`detail: { href }`). JS: `copy()` (assíncrono, resolve `true` quando copiou), `value`, `feedbackMs`.

**`ark-data-view`** — uma coleção de registros em duas apresentações, uma `<table>` de verdade e uma lista de cards, desenhada a partir de dados: `rows` (os seus objetos, guardados por referência; depois de alterar um no lugar, grave `rows` de novo) e `columns` (`{ key, label, sortable?, searchable?, align?, width?, rowHeader?, show?, cardSpan?, cardRole?, cardLabel?, render?, compare? }`), as duas propriedades JS (os atributos `columns`/`rows` aceitam o JSON sem funções). Sem mais nada ele é uma tabela simples com o seletor de visualização no canto, que vira cards quando fica estreita; todo outro recurso abaixo fica desligado até o atributo dele ligar. `key` lê um campo ou um caminho com ponto (`address.city`) e `row-key` (padrão `id`) diz qual campo identifica o registro, que precisa ser único. Uma célula mostra o campo como texto, ou o que o `render({ row, column, value, index, view })` da coluna devolver: um nó DOM (um `ark-avatar`, duas linhas de texto em tamanhos diferentes) ou um texto/número, inserido como texto e nunca como HTML. Um redesenho mantém o foco no mesmo controle do mesmo registro, com o cursor do texto onde estava; devolva o mesmo nó para o mesmo registro para manter também o que o componente não enxerga, como o texto digitado num campo que `rows` ainda não tem. Os wrappers desenham esse conteúdo nos termos de cada framework, com o mesmo resultado: JSX no React, um slot `cell-<key>` no Vue, um `ng-template` no Angular (veja as seções abaixo). `view` escolhe a apresentação: `table`, `cards` ou `auto` (padrão), que mostra cards enquanto o próprio componente está mais estreito que `breakpoint` (px, padrão 640; um `ResizeObserver` no host, então uma tabela num painel estreito no desktop também vira cards); o seletor no canto reescreve `view` e emite `ark-view-change`, `no-view-selector` o esconde enquanto `view` continua decidindo (`auto` segue a largura, `table` ou `cards` fixam uma) e `resolvedView` lê a que está em uso. `show` (`both`/`table`/`cards`) põe um campo numa apresentação só. `rowHeader: true` faz da célula dessa coluna na tabela o cabeçalho da linha (`<th scope="row">`, com a aparência de uma célula comum), para o leitor de tela anunciar de qual registro é a célula ao andar pelas outras colunas: use na coluna que identifica o registro, como o nome. No card, `cardRole: "title"` leva o campo ao cabeçalho do card sem rótulo e o resto preenche uma grade de `card-columns` (1–4, padrão 2), em que `cardSpan` é quantas colunas o campo ocupa e `cardLabel: false` deixa o rótulo só para o leitor de tela; `cardRender({ row, index })` (propriedade JS) desenha o corpo inteiro do card no lugar dela, e os cards têm no mínimo `--ark-data-view-card-min` (16rem) de largura. Recursos opcionais: `searchable` (um campo de busca com atraso `search-debounce`, padrão 300 ms, e `search-placeholder`; o leitor de tela ouve quantos registros ela achou), `page-size` (paginação por um `ark-pagination`, mais `page-sizes` para o seletor de itens por página), `selectable` (uma caixa por registro e a de selecionar tudo, com estado misto; `selected` é a propriedade JS com as chaves, e o seu filho `slot="selection"`, os botões de ação em massa, só aparece enquanto há seleção), `reorderable` (uma alça por registro: arrasto com a marca de onde o registro vai entrar e rolagem automática junto às bordas da área de rolagem, setas na alça, e um clique ou Enter nela abre o menu de mover para cima, para baixo, para o início e para o fim, que é a alternativa ao arrasto e o caminho para levar um registro além da página à vista; Esc cancela um arrasto; desligada enquanto há ordenação ou busca) `clickable` (linhas e cards ficam focáveis e emitem `ark-row-click` no clique, Enter ou Espaço, menos a partir de um controle dentro deles) e `rowIntent` (propriedade JS, `(row) => intent | null`: a linha ou o card do registro ganha o fundo `-soft` do intent e uma faixa de 3 px no início lógico, no `-soft-fg` do intent, que mantém 3:1 sobre o fundo em todo intent e tema, à direita com `dir="rtl"`; a seleção pinta por cima do fundo e a faixa continua; a linha ou o card leva `data-ark-intent`, um nome desconhecido ou `null` não destaca nada, e sobre esse fundo os rótulos dos campos do card passam de `fg-muted` a `fg-soft`, e o texto secundário que você desenha numa célula deve fazer o mesmo: `fg-muted` cai para 4,35:1 sobre `danger` no tema claro). A cor sozinha não diz nada a quem não a vê: mantenha o estado visível na linha como texto (um badge numa coluna) e dê `rowIntentLabel` (`(row) => string`), que o leitor de tela ouve antes do cabeçalho da linha (a coluna `rowHeader`, senão a primeira coluna de dados) ou no começo do card, seguido de uma vírgula, só nos registros destacados. Uma função nova redesenha o conteúdo; no React mantenha as duas estáveis com `useCallback`. `mode` diz quem executa a consulta: `client` (padrão) busca sem depender de caixa nem de acento, ordena (números, datas e booleanos pelo valor, `compare` para uma ordem sua, vazios ao fim) e pagina `rows`; `server` só publica a consulta e mostra `rows` como chegou, contando as páginas por `total`, com `loading` no intervalo (placeholders quando não há registros, registros esmaecidos caso contrário, `aria-busy`). A consulta vive em atributos que você pode gravar e ler: `page` (a partir de 1), `page-size`, `sort`, `search` (o texto buscado, que fica então no HTML da página: mascare o elemento numa ferramenta que grava a sessão) e `view`. Cada mudança do usuário emite um `ark-query-change` com `detail: { page, pageSize, sort, search, reason }`, e uma busca, ordenação ou itens por página novos voltam para a página 1; `sort` é `chave:asc`/`chave:desc` (o cabeçalho alterna crescente, decrescente, nenhuma, com `aria-sort`; nos cards um seletor lista as colunas ordenáveis). `ark-selection-change` leva `{ selected, rows }` e `ark-reorder` leva `{ key, from, to, rows }` (posições em `rows`; o componente reordena a própria lista, persistir é seu); gravar `rows`, `selected` ou qualquer atributo por fora não emite nada, e `ark-render` (que não sobe) sai depois de cada redesenho do conteúdo, para integrações que preenchem as células em seguida. Slots, filhos que ficam onde estão e são posicionados pela grid do host: `slot="toolbar"` ao lado da busca, `slot="selection"` e `slot="empty"` no lugar do estado vazio próprio quando não há registros (uma busca sem resultado fica com a mensagem própria `noResults`); os nós do componente se encaixam em volta deles, inclusive quando um framework acrescenta um depois, para a ordem de tabulação seguir a visual. `label` nomeia a tabela/lista, `size` (`xs`–`xl`) define a densidade, `lang`/`locale-json`, `theme`, `testid`. JS: `rows`, `columns`, `selected`, `cardRender`, `query`, `resolvedView`, `clearSelection()` e um setter para os atributos acima. Não há virtualização: pagine listas longas. Hooks de E2E além dos que estão na tabela abaixo: `data-view-selection-count`, `data-view-clear-selection`, `data-view-content`, `data-view-header`, `data-view-sort-button`, `data-view-card-body`, `data-view-footer`, `data-view-menu`, `data-view-move-{up,down,start,end}`, mais `data-view-toolbar`, `data-view-actions` e `data-view-empty` nos seus filhos de slot `toolbar`, `selection` e `empty`.

**`ark-datepicker`** — compõe `ark-input` + `ark-calendar` + `ark-clock`. `mode`: `datetime` (padrão, valor `YYYY-MM-DDTHH:mm:ss`), `date` (`YYYY-MM-DD`) ou `time` (`HH:mm:ss`). Sem `input`, renderiza os painéis inline; com `input`, campo + popup: o popup é um `popover="manual"` do próprio componente (top layer, então nenhum `overflow` do seu layout o corta e não há `z-index`), ancorado ao campo por `positionAnchored` (abre abaixo, vira para cima sem espaço, acompanha scroll e resize) e animado com `scale` a partir dessa origem. Ele nunca passa da janela: sem espaço para tudo, rola por dentro. Um toque ao lado dos painéis o fecha e chega ao que está ali; quando ele rola por dentro, o toque só o fecha. `format` com tokens `YYYY`/`MM`/`DD`/`HH`/`mm`/`ss` (sensível a maiúsculas; o padrão segue `mode` e `seconds`: a parte de data é `MM/DD/YYYY` em `en` e `en-US` e `DD/MM/YYYY` em qualquer outra tag, a de hora `HH:mm`, ou `HH:mm:ss` com `seconds`, e `datetime` junta as duas), `placeholder`, `seconds`, `name` (formulário com valor ISO via input hidden, inline ou com `input`), `disabled` (bloqueia o campo e os painéis nos dois modos). Com `input`, os atributos de campo vão ao `ark-input` interno: `label` (um `<label for>` de verdade, o nome acessível do campo), `helper`, `error`/`error-message` (com `aria-invalid`/`aria-describedby`), `required` (validação nativa do formulário no campo visível), `readonly` (o texto não muda e o popup não abre: o botão fica desabilitado e clique e ArrowDown no campo não fazem nada), `size`, `rounded`, `autocomplete` e `aria-label` (para um campo sem rótulo visível); o `name` fica no input oculto e o `intent` vai só aos painéis, como antes. O popup é ancorado no próprio `<input>`, então abre logo abaixo do campo, e não abaixo da dica. `full-width` faz do host um bloco e o campo preencher a largura do contêiner; sem ele o campo mantém a própria largura, como antes. Enquanto o campo não tem `helper` nem mensagem de erro, a descrição acessível dele é o formato esperado. Repassa `lang`, `locale-json`, `theme`, `intent`, `accent-color`, `min`, `max`, `events` e `event-display` ao calendário e `lang`, `locale-json`, `theme`, `intent`, `seconds`, `step-minutes` e `hours-format` ao relógio. Emite `ark-change` com `detail: { value, date }` (`value` é `null` ao limpar; o `ark-change` dos próprios painéis é consumido). Digitação com validação: um texto que não é uma data no `format` do campo, ou uma data fora de `min` e `max`, volta ao último valor, o motivo é anunciado ao leitor de tela e sai um `ark-invalid` com `detail: { text, reason, message }` (`reason` é `format`, `min` ou `max`; `message` é a frase anunciada). Com `keep-invalid`, o texto recusado fica no campo, em erro e com essa mensagem embaixo (a sua `error-message` vence), até alguém corrigir: o `value` continua a última data válida, e a validação de formulário do navegador segura o envio. Um `value` que o app põe fora de `min` e `max` é mantido, e um que não é uma data ou hora de verdade (`2026-02-31`) vale como vazio no campo, nos painéis e no formulário. O texto aceito já vale quando o `change` nativo do campo chega ao formulário; escolher no calendário ou no relógio só emite `ark-change`, então um formulário que salva sozinho escuta os dois. Trocar outro atributo durante a digitação (limpar o `error-message`, um `min` novo) não mexe no texto. Enter no campo aplica o texto digitado e, com o popup fechado e o texto válido, segue para o formulário (submissão implícita pelo botão padrão dele, como num `<input type="date">`), enquanto uma entrada inválida ou o popup aberto ficam com o Enter; no modo `date` selecionar fecha o popup, no `datetime` ele permanece aberto para escolher a hora; `Esc`, um clique fora, o Tab no campo e o foco que vai a outro controle o fecham. Um `reset` do formulário volta ao `value` do HTML, campo e painéis incluídos, sem `ark-change`. O host é `display: block`, então um `width` nele dimensiona o campo ou os painéis inline. Em `datetime`, digitar só a data mantém a hora que o valor tinha (ou `00:00`). JS: `focus()` vai ao campo, com `input`; sem ele, ao dia (ou à hora, em `time`) em que o Tab para.

**`ark-dialog`** — o host é o painel, aberto como `popover="manual"` (top layer, `::backdrop` como scrim, sem portal nem `z-index`); seus filhos são o corpo e ficam onde estão, e um filho com `slot="footer"` vira o rodapé (ações alinhadas ao fim, sticky no fundo do painel rolável, ou no fundo do painel quando ele é mais alto que o conteúdo) só por CSS. Numa janela baixa para o tamanho da letra (menos de 16rem de altura, e mais quando ela tem menos de 26rem de largura: um celular com a letra a 200%), o cabeçalho e o rodapé do `ark-dialog` e do `ark-drawer` rolam com o corpo, em vez de cobri-lo. O componente adiciona o cabeçalho (um `h2` a partir de `label`, ou o nível de `heading-level`, mais o botão de fechar) como primeiro filho, para a leitura começar pelo título. `open` (refletido, a fonte da verdade: `show()`, `close(reason)` e a propriedade `open` só o alternam, então um framework que remove o atributo ainda recebe a animação de saída), `size` (`sm` / `md`, padrão / `lg` / `xl` / `full`, que ocupa a viewport sem cantos), `width`/`height` (um comprimento CSS, número puro em px; cada um sobrescreve o preset no seu eixo e continua limitado à margem da viewport; sem `height` o painel tem a altura do conteúdo), `label` (título e nome acessível via `aria-labelledby`; sem ele dê um `aria-label` ao host, senão o componente avisa uma vez), `no-close-button`, `persistent` (Esc e scrim não fecham), `no-scroll-lock` (por padrão a página para de rolar com o diálogo aberto, ver `lockScroll` nos helpers de overlay), `theme`, `lang`/`locale-json` (rótulo de fechar), `testid`; JS: `persistent`, `noScrollLock`. O foco vai ao primeiro filho com `autofocus`, senão ao primeiro focável do corpo, senão ao botão de fechar, senão ao painel, e volta ao opener ao fechar. Só o cabeçalho do próprio diálogo fica fora dessa escolha, então um `ark-checkbox`, `ark-radio` ou `ark-file-input` no começo do corpo recebe o foco; quando o primeiro focável não é o que você quer (um `ark-alert` dispensável acima de um formulário), ponha `autofocus` no campo. O trap, o foco inicial e o `ark-open` vêm um microtask depois de `open` mudar (no `ark-drawer` e no `ark-command-palette` também): um framework que grava `open` dentro da própria atualização já terminou de mexer no foco (o React refoca, ao fim do commit, o elemento focado antes dele), o foco que você põe num campo seu logo depois de abrir é mantido, e ao fechar o foco volta ao elemento que o tinha quando `open` mudou. Quando esse elemento saiu da página junto com o fechamento (a linha cujo botão abriu uma confirmação), o foco vai para o overlay de baixo quando há um, e senão termina no `<body>`, como no `<dialog>` nativo: escolha o destino depois do fechamento, logo depois de `close()` ou no listener de `ark-close` na tag crua, e no React num efeito que roda quando `open` vira `false` (um `focus()` dentro do handler do clique ou do `onClose` é desfeito, o React devolve o foco ao botão ao fim do commit). Um controle focado que fica `disabled` ou sai da página com o diálogo aberto (um campo durante o envio) passa o foco ao painel e não o recebe de volta ao ser reabilitado (foque-o você, ou bloqueie o formulário com `readonly` no campo e `loading` no botão, que mantêm o foco), então o Esc continua fechando e um Enter repetido não aciona nada; com o foco no `<body>` (um `blur()` seu, um clique no texto de um toast) o Esc ainda chega ao diálogo. Fechar no mesmo passo ainda emite `ark-open` antes de `ark-close`. O `ark-drawer` escolhe do mesmo jeito. Emite `ark-open` e `ark-close` com `detail: { reason: "escape" | "backdrop" | "close-button" | "api" }` quando o fechamento começa. Os dois borbulham, como todo evento `ark-*`: um listener no diálogo também recebe o `ark-open`/`ark-close` de um `ark-menu`, de uma `ark-tab` fechável ou de outro overlay de dentro dele, então confira `event.target` na tag crua (os wrappers React, Vue e Angular entregam só os do próprio elemento). Para limpar o conteúdo só quando a animação de saída termina, com o painel já fora da tela, ouça o `toggle` nativo do próprio elemento e confira `event.newState === "closed"`: por um `ref` no React, onde o `onToggle` não dispara, no `element` do wrapper no Angular, e com `@toggle` no Vue. O `ark-drawer` e o `ark-command-palette` fazem o mesmo, menos a gaveta com `mode="inline"`, que não é um popover: nela, observe com um `MutationObserver` o `data-ark-state` sair do elemento. Motion: entra com `scale`, sai com `fade` (antes de sair do top layer), scrim só por opacidade; troque a cor do scrim com `--ark-dialog-scrim`. **Limite:** a Popover API não torna o resto da página `inert`. O trap mantém o foco do teclado dentro (foco levado para fora volta ao elemento que o tinha) e cancela os cliques, os toques e os arquivos soltos fora do painel, inclusive no diálogo de baixo quando um diálogo abre outro (popovers abertos por cima, como um menu ou o toaster, continuam usáveis). Ainda chegam à página de trás o hover, a roda do mouse sobre uma área com rolagem própria e o segundo clique de um duplo clique que fechou o painel, e também um leitor de tela que não respeita o `aria-modal`. Quando o app esconde a parte da página em que o painel está (uma aba que só esconde o conteúdo, um `<Suspense>` do React de volta ao fallback), o painel continua `open`, não emite nada e solta a página, que rola e recebe o foco e os cliques como sem nada aberto; quando essa parte reaparece, o painel recebe o foco e prende a página como antes (o `ark-drawer` e o `ark-command-palette` também). Um `iframe` da página não recebe o ponteiro nem o foco com o diálogo aberto. Dentro de um `iframe` do diálogo as teclas são do documento dele: o Tab volta ao diálogo quando sai do iframe, mas um Esc dado ali não fecha nada, então mantenha um botão de fechar na tela. Uma área sua com rolagem própria pede `tabindex="0"`, `role="region"` e um nome: sem eles o WebKit não para o Tab nela, e o teclado não consegue rolá-la.

**`ark-drawer`** — o host é o painel e os seus filhos são o corpo; um filho `slot="footer"` vira o rodapé sticky e `label` renderiza o cabeçalho (h2, ou o `heading-level` que você definir, + botão de fechar, primeiro filho) exatamente como no `ark-dialog`. Um container `slot="actions"` (um `<div>` com os filtros e botões de um console, ou um botão de editar) entra na linha do cabeçalho entre o título e o botão de fechar, centrado na linha do título e sticky com o cabeçalho; o título reserva a largura das ações, medida com um `ResizeObserver`, e quando a palavra mais comprida dele não cabe ao lado delas ele desce para a linha de baixo (em tela estreita, prefira uma ação só, ou um menu); o cabeçalho existe mesmo sem `label`. `mode="overlay"` (padrão) abre como `popover="manual"`: top layer, scrim por `::backdrop` (`--ark-drawer-scrim`), `role="dialog"` com `aria-modal`, o focus trap do core, Esc e clique no scrim fecham (salvo `persistent`), a página para de rolar (salvo `no-scroll-lock`), e o painel desliza da própria borda pela largura ou altura inteira. `mode="inline"` mantém o host no fluxo da página como `role="region"` (o console inferior, um painel lateral): sem popover, sem scrim, sem trap, Esc não faz nada; `open` o alterna com um slide curto. Quando o texto rola e nada dentro recebe o foco, a própria gaveta inline vira parada do Tab, com contorno de foco, para o teclado poder rolá-la; um `tabindex` seu é mantido, nos dois modos. `side` (`left`/`right`/`top`, padrão `right`, `bottom`) escolhe a borda, a direção do slide e a borda desenhada; `size` é `sm`/`md`/`lg` (18/24/32 rem de largura, 16/20/28 rem de altura) ou qualquer comprimento CSS no eixo da gaveta (número vira px; `100%` é a sidebar de celular na largura toda; outro texto vale o padrão). A entrada usa o easing `sheet` (`cubic-bezier(0.32, 0.72, 0, 1)`, token de motion novo) na duração `default`, a saída `in` na `quick`. `open` é a fonte da verdade (`show()`, `close(reason)`, setter `open` tolerante); `no-close-button`, `theme`, `lang`/`locale-json`, `testid`; JS: `side`, `mode`, `persistent`, `noScrollLock`. Emite `ark-open` e `ark-close` com `detail: { reason }` (`escape`, `backdrop`, `close-button`, `api`).

**O Voltar do Android no `ark-dialog`, no `ark-drawer` e no `ark-command-palette`** — com `close-on-back`, o Voltar do aparelho (o gesto ou o botão) fecha o painel em vez de sair da página, como já faz com um `ark-menu`, um `ark-popover` ou um `<dialog>`. Fecha uma camada por vez: o que estiver aberto dentro do painel (o calendário de um `ark-datepicker`, a lista de um `ark-combobox`, um menu), depois o painel de cima, depois o de baixo. No `ark-dialog` e no `ark-drawer`, o `ark-close` sai com `reason: "escape"`. Um painel `persistent`, uma gaveta com `mode="inline"` e um painel sem o atributo deixam o Voltar com a página, também quando há outro painel embaixo deles: ponha o atributo em todo painel que abre por cima de outro. O Esc funciona igual com ou sem ele. Precisa do `CloseWatcher` no navegador, e não faz nada num que não o tenha. JS: `closeOnBack`.

**Esc, foco e nome no `ark-dialog`, no `ark-drawer` e no `ark-command-palette`** — o Esc fecha uma camada por vez. Um popover aberto por cima (um `ark-popover`, um `ark-menu`, um seu com `popover="auto"`) fecha primeiro e o painel fica, também o `persistent`; um popover que já estava aberto quando o painel abriu está embaixo dele e fecha por último. Um Esc usado dentro do painel não o fecha: o que fecha a lista de sugestões ou a busca de um `ark-code-editor` ou desfaz a seleção dele, ou um que um listener seu cancela com `preventDefault()`. Ao fechar, o foco volta a quem abriu o painel, também quando um campo tem `autofocus`; se foi um item de menu ou um botão de um popover, que a essa altura já sumiu, vai para o gatilho desse menu ou popover. A gaveta inline que fecha com o foco dentro também o devolve. O campo ou a opção que recebe o foco rola até ficar livre do cabeçalho, do rodapé e do campo de busca, que ficam presos. Um painel que abre sem texto no `label`, no `aria-label` ou no elemento que o `aria-labelledby` aponta avisa uma vez no console.

**`ark-empty`** — o host é a caixa tracejada; seus filhos ficam onde estão: um filho com `slot="icon"` (apagado; um `svg` dentro ganha 2.5rem) e um com `slot="action"` (um `ark-button`, ou vários). `heading` (um `h3`; `heading-level` de 1 a 6 escolhe outro nível) e `description` (um `p`) são criados pelo componente no início do host, então a ordem de leitura (a do DOM) começa por eles, antes do seu ícone, conteúdo e ação. A ordem visual é ícone, título, descrição, qualquer outro filho, ação, seja qual for a ordem do DOM. `theme`, `testid`. Não é interativo e não tem role próprio.

**`ark-kbd`** — o host é a tecla (monoespaçada, borda, fundo `surface-muted` e aresta inferior) e os seus filhos são o texto da tecla (`Ctrl`, `K`, `⌘`); componha atalhos com várias. `size` (`xs`–`xl`: altura mínima de 1 a 2 rem na escala de espaçamento), `theme`, `testid`. Não é interativo e não tem role: leitores de tela leem como texto comum, como um `<kbd>`.

**`ark-kv-editor`** — o único componente que compõe outros (`ark-checkbox`, `ark-input`, `ark-select`, `ark-textarea`, `ark-button`), porque renderiza tudo a partir de dados: atribua a propriedade JS `rows` (`{ id, key, value, enabled, type?, secret?, description? }[]`; um atributo `rows` em JSON dá o valor inicial) e o componente desenha uma barra (contagem, alternador de modo), uma linha por entrada (checkbox de ativo, campos de chave e valor, botão de remover) e um botão de adicionar; linhas desativadas ficam na lista, apagadas. Cada linha é um grupo com o nome da chave (ou da posição, enquanto a chave está vazia), para o leitor de tela dizer a que linha pertence um botão que se repete. Três colunas opcionais: `types="string,number,date"` acrescenta um select com o tipo do valor por linha (o `type` da linha, com o primeiro tipo como padrão) e o campo de valor o segue (`number`, `date`, `time`, `datetime`, `email`, `url` e `tel` viram esse tipo de input, o resto é texto); `secret` acrescenta um cadeado por linha (`aria-pressed`, a string `secret`): fechado, o valor vira um campo de senha com o olho de revelar do `ark-input`, aberto, volta ao tipo da linha; `description` acrescenta um campo de descrição (`description-placeholder`). Cada edição emite `change` com `detail: { rows }` (uma cópia), que você pode devolver por `rows` a cada tecla (campo controlado): linhas iguais não mudam nada e as que mudaram são atualizadas no lugar, pelo `id`, sem perder o foco; adicionar emite `ark-add` com `detail: { id }`, foca a chave nova e anuncia a contagem pelo `announce()` do core; remover emite `ark-delete` com `detail: { id }`, move o foco para a linha seguinte e também anuncia. Enter no valor da última linha adiciona uma linha. `bulk` (atributo/propriedade, também o alternador da barra) troca a tabela por uma textarea monoespaçada em `bulk-format`: `lines` (padrão) é `chave:valor` por linha com `#` na frente das desativadas, rápido para cabeçalhos, e preserva tipo, segredo e descrição de cada linha por posição; `json` é um array com todos os campos menos `id`, para as colunas mais ricas. O texto é interpretado enquanto você digita (JSON inválido marca o campo e não mexe nas linhas) e `change` sai de novo ao deixar o modo, reaproveitando os ids de quando ele abriu, por posição. Esse texto, que o `bulkText` também devolve, traz em claro os valores das linhas secretas, todos de uma vez, e sai do campo junto com o modo: onde uma tela compartilhada ou uma gravação da sessão não deve mostrá-los, esconda o botão do modo (`hidden = true` na parte marcada `data-ark="kv-editor-bulk-toggle"`). `key-placeholder`/`value-placeholder` (também os nomes acessíveis dos campos, que sem eles vêm do locale), `readonly`, `size` (dos controles compostos), `theme`, `lang`/`locale-json` (`add`, `bulkEdit`, `tableEdit`, `entries`, `noEntries`, `deleteRow`, `rowNumber` com `{row}`, `entryKey`, `entryValue`, `entryDescription`, `type`, `secret`), `testid`. JS: `rows`, `bulk`, `bulkFormat`, `bulkText`, `types`, `secret`, `description`, `readonly`, `valueField`, `add(row?)`, `delete(id)`, `focus()` (a chave da primeira linha; sem linhas, o botão de adicionar; no modo em massa, o texto). **Célula de valor sua** (opcional): atribua à propriedade JS `valueField` uma função `({ row, type, size }) => HTMLElement | null` e o elemento que ela devolve substitui o `ark-input` do valor da linha (um `ark-code-editor` de uma linha com `variables` dá autocomplete de `{{variável}}`, por exemplo). O elemento expõe `value` (texto) e emite `input` ou `change` a cada edição; o editor grava nele `value`, `placeholder`, `aria-label`, `size` e `readonly`, marca `data-ark="kv-editor-value"` e acrescenta uma linha com um Enter que o campo não cancelou, ou com um `ark-submit`, vindo da última linha. Linhas secretas mantêm o campo de senha (a função não é chamada para elas), devolver `null` mantém o `ark-input` naquela linha (uma linha `number`, por exemplo), e uma linha que troca de tipo ou de cadeado ganha uma célula nova. Mantenha a função estável (uma função nova recria todas as células); sem `valueField` nada muda.

**`ark-mark`** — o host é a marca: um SVG inline (`viewBox` 0 0 24 24, um path por forma) desenhado em `color` (qualquer cor CSS; padrão a cor do texto ao redor) com `shape` `circle` (padrão), `square`, `triangle`, `diamond`, `star`, `hexagon`, `cross`, `pentagon`, `moon` ou `asterisk`, para um workspace ou ambiente ser distinguido por cor e forma ao mesmo tempo. `size` é o lado do SVG em px (número) ou qualquer comprimento CSS (padrão 16). `label` o torna um `role="img"` com esse nome: ele vira o `aria-label` e vence o que você puser. Sem `label`, um `aria-label` ou `aria-labelledby` seu dá o nome do mesmo jeito; sem nome nenhum a marca é `aria-hidden`, para o caso comum em que o texto ao lado nomeia a coisa. Um `aria-hidden` seu fica sempre. `theme`, `testid`. JS: `shape`. `ark-color-swatches` e `ark-shape-picker` são os seletores correspondentes.

**`ark-menu`** — o host é o painel (`role="menu"`), aberto como `popover="auto"` (top layer, light dismiss e Esc nativos, sem portal nem `z-index`); as `ark-menu-item` filhas ficam onde estão. Ligue um gatilho com `for="<id>"`: o componente só escreve `aria-haspopup`, `aria-expanded` e `aria-controls` nele (e um `id` quando falta), nomeia o menu por ele com `aria-labelledby`, alterna no clique e abre com ArrowDown/ArrowUp; o gatilho pode montar depois do menu e, quando o app o redesenha como outro elemento com o mesmo `id`, o menu segue o novo. `align` (`start`, padrão / `end`), `direction` (`down`, padrão / `up`; vira quando não cabe), `open` (refletido do estado do popover), `size` e `theme` (cada um vai para os itens enquanto o menu o tem; sem ele o item mantém o próprio, e o recupera ao sair do menu), `testid`. JS: `show()`, `hide()`, `openAt(x, y)` para um menu de contexto num ponto (enquanto aberto num ponto o menu passa a `popover="manual"` e fecha ele mesmo no pointerdown fora; sem gatilho, o foco volta ao elemento que o tinha na chamada do `openAt`). Dentro: setas com ciclo pulando itens desabilitados, divisores e estáticos, Home/End, Enter/Espaço selecionam, Esc fecha e devolve o foco ao gatilho, Tab fecha. Emite `ark-select` com `detail: { value }` (o evento do próprio item é consumido; o menu fecha em seguida), `ark-open` e `ark-close` (também quando um menu aberto sai da página: ele volta fechado). Um menu só serve a vários botões, como está descrito no `ark-popover`. Posicionado por JS a partir de `getBoundingClientRect()` (`positionAnchored`, ver os helpers de overlay); entrada e saída são transições CSS (`scale` mais fade a partir do canto de origem, na entrada e na saída), então o light dismiss também anima.

**`ark-menu-item`** — o host é o item (`role="menuitem"`, foco, teclado: Enter e Espaço o clicam, como num botão nativo, então o seu `onClick` vale também pelo teclado); ícone e texto entram como filhos e um atalho ou badge num filho com `slot="trailing"`. `value`, `disabled`, `intent` (`danger` para ações destrutivas; qualquer intent colore o texto, o hover e o contorno do item em foco), `checked` (vira um `menuitemcheckbox` com `aria-checked` e um check ao fim; `checked="false"` é um desmarcado), `divider` (`role="separator"`), `static` (conteúdo não interativo como nome e e-mail do usuário; `role="presentation"`, fora do ciclo das setas; herda a cor de texto esmaecida, então pinte seus filhos com os tokens, ex.: `var(--ark-color-fg)` no nome). JS: `value`, `disabled`, `checked` (três estados: `true`/`false` fazem um item checkbox marcado/desmarcado, `null`/`undefined` um item comum), `select()`.

**`ark-menu-group`** — o host é o grupo (`role="group"`) em volta das suas `ark-menu-item`, que ficam onde estão: `label` cria o título próprio no início do host e dá nome ao grupo por `aria-labelledby` (sem `label`, um `aria-label` no host nomeia). As setas, Home e End do menu atravessam os grupos como se os itens estivessem soltos, uma escolha dentro de um grupo sai uma vez só, como o `ark-select` do menu, e `size`/`theme` chegam propagados do menu (também a um grupo inserido depois). Separe grupos com um `ark-menu-item divider` se quiser uma linha entre eles. `testid`. JS: `label`.

**`ark-nav`** — o host é o `role="navigation"` (nomeie-o com `label`, que vira o `aria-label` e vence o que você puser); os filhos `ark-nav-item`/`ark-nav-group` ficam onde estão, um filho com `slot="header"` (logo) vai ao início e um com `slot="footer"` (avatar, seletor) ao fim, só por CSS. `variant` (`sidebar`, padrão: uma coluna em que o cabeçalho, o rodapé e o botão de recolher ficam presos nas pontas e só os itens rolam entre eles, sem nenhum se esconder atrás delas ao receber o foco; `navbar`: barra horizontal, cabeçalho no início e rodapé no fim, sem barra de rolagem visível quando os itens não cabem (ainda rola por trackpad, toque e foco); `tabbar`: abas de rodapé do celular, o ícone sobre o rótulo e mais nada (`slot="trailing"` fica oculto), itens de largura igual que cortam com reticências o nome que não cabe, então use até uns cinco nomes curtos), `side` (`left`, padrão / `right`: a borda desenhada e o chevron de recolher, só na sidebar), `collapsed` (refletido; a sidebar vai de `--ark-nav-width`, 16rem, a `--ark-nav-rail-width`, 3.5rem, com transição de largura pelos tokens, e o cabeçalho e o rodapé centram na coluna estreita; redefina as custom properties no host ou em `:root`; na navbar deixa os itens só com ícones, sem botão), `collapsible` (`rail`, ou o atributo vazio: acrescenta o botão de recolher do componente e deixa um trilho de ícones, com os rótulos ocultos visualmente mas ainda nomeando os links, e um `title` em cada item; `hidden`: só o cabeçalho e o botão de expandir ficam, o resto sai do layout e da ordem de Tab; `false` escrito no atributo vale como ausente), `value` (o `value`, ou `href`, do item atual: o componente escreve `current` no item que coincide e limpa os demais; sem ele cada item mantém o próprio; quando o item atual muda, o nav rola até ele, e a página não), `size`, `intent` (item atual e anel de foco), `theme`, `lang`/`locale-json` (rótulos de recolher/expandir); `variant`, `size`, `intent` e `theme` são propagados a itens e grupos enquanto o nav os tem; sem um deles no nav, o item mantém o próprio (`intent="danger"` num "Sair"), e o recupera quando o nav o perde ou o item sai do nav. O componente nunca se posiciona: o app o coloca (uma coluna de grid, `position: fixed` no tabbar) e esconde o que não deve aparecer no trilho (`ark-nav[collapsed] .wordmark { display: none }`). Também não muda com a largura da tela: abaixo do seu ponto de corte, mostre-o como `tabbar`, ponha-o dentro de um `ark-drawer` (`ark-drawer ark-nav { --ark-nav-width: 100%; border: 0; padding-inline: 0 }`, fechando a gaveta no `ark-navigate`: o foco volta ao botão que a abriu, a não ser que o app o leve à página nova depois de fechar) ou, num tablet, use `collapsible="hidden"` com o `collapsed` gravado por um `matchMedia`. Emite `ark-collapse` com `detail: { collapsed }` quando o botão é usado (não quando o app grava o atributo); o `ark-navigate` dos itens sobe pelo host sem ser consolidado, então um listener no nav roteia todos os itens, e também um `ark-button` ou `ark-card` com `href` posto entre eles, cujo `value` no `detail` é o `href`. JS: `variant`, `side`, `value`, `collapsed`, `collapsible`, `label`, `toggle()`. Na navbar, um item que fica além da borda da faixa é rolado para a vista quando recebe o foco; o tabbar faz o mesmo quando o seu CSS o faz rolar (`ark-nav[variant="tabbar"] { overflow-x: auto }` e `ark-nav[variant="tabbar"] ark-nav-item { min-width: max-content }`). Numa tela estreita a faixa mostra poucos itens, e nada avisa que há mais. Há três saídas: `flex-wrap: wrap` no host, por uma classe sua, mostra todos em quantas linhas precisar; `collapsed` deixa os ícones, e uns sete cabem em 360 px; o `tabbar` comporta uns cinco nomes curtos.

**`ark-nav-item`** — o host é a linha (hover, cores do atual, anel de foco); `label` é desenhado pelo componente, o seu ícone vai em `slot="icon"` (dimensionado pelo `size`) e um badge ou atalho em `slot="trailing"` (oculto no `tabbar`, onde o contador vai dentro do ícone, como abaixo). Com `href` um `<a>` real esticado sobre o host é o controle (nomeado pelo conteúdo do host via `aria-labelledby`, `aria-current="page"` quando `current`, `target` com `rel="noopener noreferrer"` em `_blank`), então Ctrl/Cmd+clique, clique do meio e "abrir em nova aba" funcionam como em qualquer link; sem `href` o host é um `role="button"` que Enter e Espaço clicam, então um menu ou popover com `for` também abre pelo teclado. O clique emite `ark-navigate` com `detail: { href, value }`, cancelável: chame `preventDefault()` e roteie com o seu router (cliques com modificador e `target="_blank"` pulam o evento e ficam com o navegador, e um clique que o seu app já cancelou também o pula). Os READMEs dos wrappers têm receitas de um listener só para React Router e TanStack Router ([React](packages/react/README.pt-BR.md#rotear-o-ark-navigate-pelo-seu-router)), Vue Router e Nuxt ([Vue](packages/vue/README.pt-BR.md#rotear-o-ark-navigate-pelo-seu-router)) e o Router do Angular ([Angular](packages/angular/README.pt-BR.md#rotear-o-ark-navigate-pelo-seu-router)), que cobrem também os links de `ark-button`, `ark-card` e `ark-breadcrumb-item`. `value` (identificador no evento e para o `value` do nav; padrão: o `href`), `current`, `disabled` (a âncora perde o `href` e continua sendo um link para o leitor de tela), `divider` (`role="separator"`). O conteúdo trailing fica sob o link esticado, então mantenha-o não interativo (badge, kbd). JS: `href`, `target`, `label`, `value`, `current`, `disabled`, `divider`.

```html
<!-- No tabbar: o contador sobre o ícone, que também entra no nome do link ("Pedidos 12") -->
<ark-nav-item href="/pedidos" label="Pedidos">
  <span slot="icon" style="position: relative">
    <svg viewBox="0 0 24 24" aria-hidden="true"><!-- o seu ícone --></svg>
    <ark-badge intent="danger" size="xs" style="position: absolute; inset-block-start: -6px; inset-inline-start: 14px">12</ark-badge>
  </span>
</ark-nav-item>
```

**`ark-otp-input`** — um só `<input>` do componente (`autocomplete="one-time-code"`, `inputmode` numérico ou de texto) invisível sobre `length` caixas (padrão 6, até 24) que mostram os caracteres, com a próxima a preencher marcada enquanto o campo tem o foco. As caixas mantêm o tamanho do token de `size` e ficam numa linha só; `rows` (padrão 1) as distribui em até esse número de linhas da mesma largura, a última mais curta quando a conta não fecha, para um código longo caber numa tela estreita (`length="8" rows="2"` são duas linhas de quatro), ainda sob o mesmo campo. Colar o código inteiro preenche todas as caixas (o que está fora do `type` sai antes, então "123-456" vira "123456"), o teclado do celular oferece o código de um SMS, e o leitor de tela lê um campo só, nomeado por `label` (ou pelo `aria-label` do host). Um clique em qualquer ponto põe o cursor no fim. `type` (`numeric`, padrão, só dígitos; `alphanumeric`, letras e dígitos) filtra o que é digitado; `name` envia o código com o formulário por esse campo, e um `reset` do formulário esvazia as caixas. O código vai para o atributo `value` enquanto é digitado, e portanto para o HTML da página: numa ferramenta que grava a sessão, mascare o elemento. `value`, `disabled`, `size` (tamanho da caixa pelo token `--ark-size-*`), `intent` (a caixa ativa), `theme`, `testid`. JS: `value`, `length`, `rows`, `type`, `disabled`, `focus()`. Emite `ark-complete` com `detail: { value }` quando o código chega a `length`; `input` e `change` são os nativos do campo.

**`ark-nav-group`** — o host é o `role="group"`, nomeado pelo cabeçalho; os seus itens ficam como filhos. `label` desenha o cabeçalho: um título ou, com `expandable`, um `<button aria-expanded>` que mostra e esconde os itens (`open`, refletido; emite `ark-toggle` com `detail: { open }`). No trilho o cabeçalho some e o grupo vira uma faixa separada por uma linha com todos os itens à mostra; em `navbar`/`tabbar` o grupo não tem caixa própria (`display: contents`) e os itens entram na barra. JS: `label`, `expandable`, `open`, `toggle()`.

**`ark-pagination`** — o host é a `role="navigation"` (nomeada por `lang`, ou pelo seu `aria-label`; com duas paginações na mesma página, em cima e embaixo de uma lista, dê a cada uma o próprio `aria-label`, porque dois landmarks com o mesmo nome não se distinguem). `page` (a partir de 1), `page-size` (padrão 10) e `total` são a fonte da verdade: o componente só conta páginas, cortar os dados é do app. Ele desenha o resumo do intervalo (`31–40 de 134`, oculto sem itens), um seletor opcional de itens por página (`page-sizes="10,25,50"`, um `ark-select`; trocá-lo mantém à vista o primeiro item que estava na tela) e a faixa de páginas: anterior, números com `aria-current="page"`, reticências e próxima, com `siblings` (padrão 1, até 5) páginas em volta da atual e um número constante de itens, para os botões não mudarem de lugar ao navegar. Um clique reescreve `page` (e `page-size`), emite `ark-page-change` com `detail: { page, pageSize, pageCount }` e anuncia a página; gravar os atributos por fora não emite nada, e um `page` além da última é limitado na leitura. Quando `disabled` liga com o foco dentro dela (uma lista que carrega a página pedida), o foco volta assim que ele desliga. `disabled`, `size` (`xs`–`xl`), `intent` (a página atual), `lang`/`locale-json`, `theme`, `testid`. JS: `page`, `pageSize`, `total`, `pageSizes`, `siblings`, `disabled`, `pageCount` (somente leitura).

**`ark-popover`** — o host é o painel, aberto como `popover="auto"` (top layer, fecha com Esc e com um clique fora, sem portal), e os seus filhos são o conteúdo livre dele. `for` aponta o gatilho pelo id, que ganha `aria-haspopup="dialog"`, `aria-expanded` e `aria-controls` (e um id quando não tem); um clique nele abre e fecha o painel. O painel é um `role="dialog"` não modal nomeado por `label`, que vira o `aria-label` e vence o que você puser, senão pelo seu `aria-label` ou `aria-labelledby`, senão pelo gatilho. Aberto por um clique (ou `show()`), o foco vai para a primeira parada de Tab do conteúdo (um link, um botão, o rádio marcado), senão para o painel; se o app já o pôs em algo de dentro (`autofocus`, `focus()` depois do `show()` ou no `ark-open`), ele fica ali. Ao fechar (Esc, clique fora, o gatilho, `hide()`) volta ao gatilho quando estava dentro. O Esc é consumido, então um dialog em volta continua aberto. `side` (`bottom`, padrão, `top`, `left`, `right`; vira quando não cabe) o posiciona a partir do gatilho por JS; `trigger="hover"` também o abre depois de uma pausa curta com o ponteiro no gatilho, sem mover o foco (um clique no gatilho então o leva para dentro; não o combine com `autofocus`, que o navegador atende assim que o painel aparece), e o fecha quando o ponteiro sai dos dois, a menos que o foco tenha entrado; no toque fica o clique. `open` (refletido, a fonte da verdade), `theme`, `testid`. JS: `open`, `side`, `trigger`, `show()`, `hide()`, `toggle()`. Emite `ark-open` e `ark-close` (borbulham, como nos outros overlays; o `ark-close` também quando um painel aberto sai da página, e ele volta fechado). Um painel só serve a vários botões (os detalhes de cada linha): no clique, troque o que ele mostra e chame `show()`. Esse clique é fora do painel, então o navegador acabou de fechá-lo, e o `show()` o traz de volta sem um `ark-close` para o app. Num framework, trocar só o estado que diz a linha não basta, porque `open` não mudou: chame `show()` no mesmo handler, ou dê ao painel uma `key` por linha. Diferente do `ark-tooltip`, o conteúdo recebe o foco; diferente do `ark-menu`, não é uma lista de itens.

**`ark-progress`** — o host é o `role="progressbar"` (`aria-valuenow`/`aria-valuemin`/`aria-valuemax`): uma linha com o trilho (`bg-muted`, altura por `size` `xs`–`xl`: 0.25 a 1 rem) e, com `show-value`, a porcentagem arredondada ao lado. `value` (0 a `max`, com clamp; `max` padrão 100) define a largura da barra com transição nos tokens de duração `default` e easing `out` (instantânea sob movimento reduzido). `indeterminate` tira o `aria-valuenow`, esconde o valor e troca a barra por um segmento de 40% que percorre o trilho em loop; como o spinner é um loader contínuo, então roda com duração fixa e continua se movendo sob `prefers-reduced-motion` (é o único sinal de progresso). Toda barra precisa de um nome que diga o que está em andamento: o `label`, que não aparece na tela, vira o `aria-label` e vence o que você puser, ou o seu `aria-label`, `aria-labelledby` ou `title`. Sem nenhum deles o nome é a string `progress` de `lang`/`locale-json` ("Progresso"), que não diz nada sobre a sua tarefa. Para N de M etapas, escreva você o texto do valor, `aria-valuetext="3 de 7 etapas"`: sem ele o leitor de tela costuma dizer um percentual, e ele não lê um `slot="center"`. O atributo fica no elemento, também pelos wrappers do React e do Vue; no Angular, grave-o no `element` do wrapper, porque um atributo escrito na tag do wrapper não chega a ele. `intent` colore a barra. Opt-in: `segments` (2 ou mais) divide o trilho em blocos com um vão pequeno, para N de M etapas (a barra continua uma só, vista pelos vãos); `variant="ring"` desenha um anel no lugar, com o tamanho de `size` (2 a 6 rem), o arco na cor do intent a partir do topo e o valor de `show-value` no centro, ou um filho seu com `slot="center"` (um "3/8"); `indeterminate` gira um quarto do anel, como o spinner. Mesmo role e ARIA nos dois. `theme`, `testid`. JS: `value`, `max`, `indeterminate`, `showValue`, `variant`, `segments`.

**`ark-radio`** — mesma construção do `ark-checkbox` (um `<button role="radio">` e um `<input type="radio">` nativo oculto que agrupa por `name` no formulário; `<fieldset disabled>` funciona). O grupo são todos os `ark-radio` de mesmo `name` dentro do mesmo `<form>`, ou na mesma raiz quando não há form: marcar um desmarca os outros em silêncio (também quando você põe `checked` pelo JS ou pelo atributo), e `change` dispara só no que ganhou a marca, com `detail: { value }`; clicar no marcado não emite nada. O teclado segue o radio nativo: um único tab stop por grupo (a opção marcada, senão a primeira habilitada), as setas (as quatro) movem o foco e marcam, dando a volta e pulando as desabilitadas, Espaço marca a focada, Enter não faz nada. Ponha as opções num container com `role="radiogroup"` e um rótulo. `checked`, `disabled`, `name`, `value` (padrão `on`), `label`/`aria-label`/filhos livres/um `<label>` em volta e `helper` e `variant="card"` como no `ark-checkbox`, `size`, `intent`, `theme`, `testid`. JS: `checked`, `disabled`, `name`, `value`, `variant`, `select()`, `focus()`. Dentro de um `ark-radio-group` o grupo é esse host, no lugar do `name`. Com `name`, um `reset` do formulário devolve o `checked` do HTML em cada rádio do grupo, sem `change` (dentro de um `ark-radio-group` é o grupo que faz isso). A propriedade JS `defaultChecked` (também nos wrappers) define o estado que o reset devolve no lugar desse; `null` volta ao do HTML.

**`ark-radio-group`** — o host é o `role="radiogroup"` e os seus `ark-radio` ficam onde você os pôs. Dentro dele os rádios são um grupo por estarem nesse host, com ou sem `name` (dois grupos sem `name` numa página nunca desmarcam os rádios um do outro); fora de um grupo os rádios continuam agrupando por `name`, como antes. `value` guarda o `value` do rádio marcado: o componente o reescreve a cada mudança, atribuir marca o rádio desse valor sem emitir `change` (um valor sem rádio correspondente fica à espera de um que chegue depois), tirar (ou atribuir `""`) desmarca todos os rádios, também sem `change`, e um `checked` gravado direto num rádio o atualiza. Um grupo sem `value` desde o início adota o rádio que você marcou com `checked`. Num template Vue, só ligue `value` na tag crua quando houver um (`v-bind="plano ? { value: plano } : {}"`): o Vue grava um `value` ligado a cada render e transforma `undefined` em remoção, o que desmarca o grupo; o wrapper `ArkRadioGroup` já faz isso. O grupo emite um `change` só, com `detail: { value }`; o `change` do rádio para no grupo (um listener no próprio rádio ainda o recebe, antes do grupo). `label` desenha a legenda própria e nomeia o grupo por `aria-labelledby` (o seu `aria-label` ou `aria-labelledby` no host vencem); `helper` e `error-message` desenham a mensagem abaixo, como nos campos (o erro vence, marca `aria-invalid` e é o `aria-describedby` do grupo; `error` sozinho o marca inválido). `orientation` (`vertical`, padrão / `horizontal`: uma fila que quebra, legenda acima e mensagem abaixo), `required` (`aria-required`; o componente não valida, a lógica do seu formulário grava o `error-message`), e `name` (para o formulário: o input oculto de cada rádio o envia), `size`, `intent`, `theme`, `variant` (`card` faz de cada opção um cartão) e `disabled` valem para todos os rádios, pela mesma regra do `ark-button-group`. A legenda e a mensagem são nós próprios no início do host, posicionados por `order` no CSS, então um rádio que um framework inserir depois ainda fica acima da mensagem. O teclado e a participação em formulário são os do rádio: um tab stop, setas movem e marcam. JS: `value`, `name`, `label`, `helper`, `error`, `orientation`, `required`, `disabled`, `radios`, `focus()` (o rádio marcado, senão o primeiro habilitado). Com `name`, um `reset` do formulário volta ao `value` do HTML (ou, sem um, ao `checked` que os rádios tinham), sem `change`. A propriedade JS `defaultValue` (também nos wrappers) define o valor que o reset devolve no lugar desse; `null` volta ao primeiro.

**`ark-scheduler`** — `view` (`week` padrão, `day`, `month`, `agenda`), `date` (data de referência, sincronizada ao navegar), `events` (atributo JSON ou propriedade JS) com `{ id?, title, start, end?, allDay?, location?, color?, intent? }`, `views` (limita o seletor, ex.: `"day,week"`), `hour-start`/`hour-end`, `slot-minutes` (15–60), `hours-format`, `lang`/`locale-json`, `theme`, `intent`. JS: `events`, `view`, `date`. Um evento sem `start` em texto é pulado, e um campo de tipo errado vale como ausente, aqui e no `ark-calendar`: um registro ruim vindo de uma API não esvazia o componente. Emite `ark-event-click` (`{ event, id }`), `ark-slot-click` (`{ start, end, allDay }` — clique num espaço livre ou num dia; na semana e no dia só o ponteiro chega aos horários, então dê também à página um botão de criar evento), `ark-view-change` (`{ view }`) e `ark-range-change` (`{ start, end, view }`). As views de horário posicionam os eventos por horário, resolvem sobreposições em colunas e marcam a hora atual. Quando o período, a view ou os `events` mudam, o foco do teclado fica no mesmo botão, evento ou dia; um evento que saiu o dá ao que ficou no lugar dele, e um controle que a view nova não tem, ao botão dela. O host é `display: block`, então um `width` nele dimensiona a agenda.

O bloco de um evento muitas vezes não tem lugar para o título inteiro, o horário e o local. Com o mouse eles aparecem ao passar por cima (o `title` do bloco), mas uma tela de toque não mostra o `title`: abra-os no `ark-event-click`. Na view `agenda` o título quebra a linha, então só o local fica para o clique.

```js
const details = document.querySelector("#event-details");
// <ark-dialog id="event-details"><ark-time format="datetime"></ark-time><p></p></ark-dialog>
document.querySelector("ark-scheduler").addEventListener("ark-event-click", ({ detail: { event } }) => {
  details.setAttribute("label", event.title);
  details.querySelector("ark-time").datetime = event.start;
  details.querySelector("p").textContent = event.location ?? "";
  details.show();
});
```

**`ark-select`** — um `<select>` nativo com a grid do `ark-input` (label, campo, mensagem) e um chevron desenhado pelo componente, então teclado, leitor de tela e seletor mobile vêm de graça. As opções vêm de dados, nunca de filhos: atributo `options` (JSON) ou propriedade JS (`{ value, label, disabled?, group?, lang? }[]`; `group` gera um `<optgroup>`, e `lang` vai ao `<option>` quando o rótulo está em outro idioma que o da página, como num seletor de idioma, para o leitor de tela ler com a pronúncia certa). `label`, `placeholder` (opção vazia desabilitada e oculta, mostrada até algo ser escolhido), `value`, `name`, `size` (`xs`–`xl`), `intent`, `rounded`, `helper`, `error`/`error-message`, `disabled`, `required`, `theme`; um `aria-label` no host é espelhado no `<select>` para um campo sem rótulo visível. JS: `selectElement`, `value`, `options`, `focus()`. Emite `change` com `detail: { value }` (o change nativo não sobe uma segunda vez) e `input`. Um `reset` do formulário volta à opção do `value` do HTML (ou ao placeholder), não à primeira opção. Quando a lista ou o placeholder muda, o campo mantém o que está escolhido. Um `value` do app sem opção na lista espera por ela: até a opção chegar, o campo mostra o placeholder (em branco, sem ele) e não envia nada.

**`ark-shape-picker`** — o host é o `role="radiogroup"` (nomeado por `label`, que vira o `aria-label` dele e vence o que você puser; para usar o seu `aria-label`, deixe o `label` de fora) com uma opção `role="radio"` por forma, renderizadas pelo componente (por padrão as dez formas do `ark-mark`; `shapes` escolhe quais e em que ordem, separadas por vírgula como em `shapes="circle,moon,cross"`, com nomes desconhecidos e repetidos descartados), cada uma um `ark-mark` desenhado em `color` (a cor atual do escopo, para o usuário ver o par real) e nomeada pelo nome localizado da forma (`lang`/`locale-json`, chaves `shapeCircle`…`shapeHexagon`, `shapeCross`, `shapePentagon`, `shapeMoon`, `shapeAsterisk`). `value` é a forma selecionada (qualquer uma das dez; uma que não é oferecida deixa nenhuma opção marcada). Mesmo teclado do `ark-color-swatches` (um tab stop, setas movem e selecionam, Home/End, Espaço ou Enter). `disabled`, `size` (`xs`–`xl`), `theme`, `testid`. Emite `change` com `detail: { value }`. `name` (opt-in) põe a forma selecionada no `FormData` do `<form>` que o contém (lido quando o formulário é enviado ou num `new FormData(form)`; nada enquanto `disabled` ou dentro de um `<fieldset disabled>`), e um `reset` do formulário devolve o `value` com que ele se conectou, sem `change`; sem `name` ele fica fora do formulário. A propriedade JS `defaultValue` (também nos wrappers) define o valor que o reset devolve no lugar desse; `null` volta ao primeiro. As entradas vêm depois dos campos nativos do formulário, o elemento não aparece em `form.elements`, e só um `<form>` ancestral conta (sem `form="id"`). JS: `value`, `name`, `shapes`, `disabled`, `select(value)` (só uma forma oferecida), `focus()` (a forma escolhida, senão a primeira).

**`ark-skeleton`** — o host é o bloco (o `.ark-skeleton` do core: fundo muted suave e raio; `aria-hidden` porque não há nada para ler). Largura e altura vêm da sua `class` ou `style` (altura padrão 1rem). `rows` acima de 1 troca o bloco por essa quantidade de barras em coluna (até 50), a última mais curta; `animated` liga o brilho que varre (`.ark-skeleton-animated`: uma faixa clara percorre o bloco, com fase deslocada por bloco e por barra para nada piscar em sincronia; estático por padrão e parado sob `prefers-reduced-motion`); `rounded` (`none`–`full`, padrão o `lg` do preset), `color` (qualquer cor CSS como tint base no lugar de `muted`, para skeletons sobre superfícies coloridas), `ratio` (`16/9`, `9/16`, `1/1`, `16:9` ou um número: placeholder de imagem cuja altura segue a largura; `ratio="1/1" rounded="full"` é um avatar; ignorado com `rows`), `theme`, `testid`. Não há elemento de reveal: dê `.ark-animate-fade-in` ao conteúdo que substitui o skeleton. JS: `rows`, `animated`.

**`ark-slider`** — o componente desenha a linha do rótulo (`label`, que nomeia a alça, e o valor de `show-value`; sem rótulo visível, o `aria-label` do host nomeia a alça), uma faixa com uma alça `role="slider"` (duas com `range`, nomeadas "Preço, mínimo" e "Preço, máximo" por `rangeMinimum`/`rangeMaximum`) e, com `marks` (uma lista JSON de números ou `{ value, label }`), as marcas embaixo: uma sem `label` é escrita como o valor, e o texto das que ficam nas pontas passa no máximo 0.5rem da faixa. `min`, `max` e `step` (padrão 0, 100, 1); `value` é o número, ou "baixo,alto" com `range` (as alças nunca se cruzam); sem ele a alça começa no `min` (com `range`, no intervalo inteiro), e um atributo vazio vale como ausente. Teclado numa alça: as setas andam um passo, PageUp/PageDown dez, Home/End vão às pontas (ou até a outra alça); um clique na faixa, ou logo acima ou abaixo dela (até 12px do centro), leva para lá a alça mais perto e a arrasta com captura do ponteiro, e um clique numa alça só dá o foco a ela. Com o dedo o valor espera o gesto: muda depois de um movimento para o lado, ou ao soltar, e assim o dedo que sobe ou desce a partir do slider rola a página. Cada alça tem `aria-valuemin`/`max`/`now` e `aria-valuetext`, escrito pela propriedade JS `format` (`(value) => string`) ou como número no idioma. Inputs ocultos levam `name` ao formulário (dois valores com `range`), e um `reset` do formulário volta ao `value` do HTML. A propriedade JS `defaultValue` (também nos wrappers) define o valor que o reset devolve no lugar desse; `null` volta ao primeiro. `disabled`, `size`, `intent` (preenchimento e borda da alça), `theme`, `lang`/`locale-json`, `testid`. JS: `value`, `values`, `min`, `max`, `step`, `range`, `marks`, `format`, `disabled`, `showValue`, `focus()`. Emite `input` durante o movimento e `change` quando ele termina (ao soltar, ou a cada tecla), com `detail: { value }` ou `detail: { values }`; no Vue e no Angular, `@input`/`@change` e `(input)`/`(change)` no wrapper recebem o evento do elemento enquanto ele borbulha. Dentro de um `<fieldset disabled>` o slider também fica desabilitado (teclas e ponteiro não fazem nada, o host esmaece, as alças saem da ordem de Tab e voltam junto com o fieldset): o host é form-associated, então o primeiro `<legend>` e um fieldset de fora seguem a regra nativa, um `<label>` do slider (em volta ou com `for`) foca a primeira alça, e o host aparece em `form.elements` (não põe nada no `FormData`; os inputs ocultos levam os valores).

**`ark-spinner`** — o host é o `role="status"`, com o mesmo SVG do spinner do `ark-button` (o único spinner da lib) girando pelo `.ark-animate-spin` do core, que continua rodando sob `prefers-reduced-motion` porque é o único sinal de progresso. `size` (`xs`–`xl`: 0.75 a 2 rem), `intent` (token de cor; sem ele o spinner herda a cor do texto ao redor, então cabe num texto inline ou num botão colorido), `label` (texto só para leitores de tela, também o `aria-label`, onde vence o que você puser; sem `label` vale o seu `aria-label`, senão a string `loading` de `lang`/`locale-json`), `theme`, `testid`.

**`ark-split-pane`** — o host é uma grid CSS cujas faixas vêm de `sizes` (painel, alça, painel…); os seus filhos são os painéis e ficam onde estão, auto-posicionados nas faixas de painel na ordem do DOM (o componente nunca os toca; dê a cada um o próprio `overflow`), enquanto as alças são nós próprios do componente acrescentados ao fim do host e posicionados por `grid-column`/`grid-row` explícitos. `direction` (`horizontal`, padrão, lado a lado / `vertical`, empilhados); `sizes` é uma lista de percentuais separados por vírgula na ordem dos filhos (faltantes dividem o que sobra, a lista é normalizada para 100) e é a fonte da verdade: cada arrasto ou tecla a reescreve. `data-min`/`data-max` num filho o limitam, em percentual (`20`, `20%`) ou em pixels (`200px`). Os limites valem para o que está na tela, e não só enquanto a alça se move: uma barra lateral com `data-min="200px"` abre e fica em 200 px numa janela estreita, e volta ao percentual dela quando há espaço, sem mexer em `sizes`. Um painel pedido em `0` fica recolhido, seja qual for o mínimo. Um filho escondido (`hidden`, `v-show`, uma classe ou uma media query) não ocupa faixa nem tem alça: os outros dividem o espaço dele, e ele volta do tamanho que tinha. Cada alça é um `role="separator"` focável (nomeado pela string `resize` de `lang`/`locale-json`, `aria-orientation`, `aria-valuenow/min/max` do painel anterior): as setas no eixo movem 2 pontos (10 com Shift), Home/End vão aos limites, o arrasto usa pointer capture (`data-ark-dragging` no host desliga os eventos de ponteiro dentro dos painéis enquanto dura); em telas de toque a alça responde até 12px do centro dela e, com os painéis lado a lado, o dedo que sobe ou desce a partir dela rola a página; a faixa da alça mostra um divisor de 1px com um pegador no meio, que fica `primary` em hover, foco e arrasto. Um split pane divide num eixo só: para uma árvore ao lado de um editor empilhado sobre a resposta, ponha um `ark-split-pane` vertical como segundo painel de um horizontal (o interno não precisa de tamanho próprio). Nada anima: redimensionar é interação de alta frequência. Emite `ark-resize` com `detail: { sizes }` a cada mudança; persistir é do app. `theme`, `testid`. JS: `sizes` (number[]), `direction`. A faixa da alça é `--ark-split-pane-handle` (0.375 rem).

**`ark-status-dot`** — o host é o ponto (fundo do `intent`, padrão `neutral`, que os apps usam para "verificando"; `success`, `warning`, `danger`, `info`...). `label` o transforma num `role="img"` com esse nome acessível: ele vira o `aria-label` e vence o que você puser. Sem `label`, um `aria-label` ou `aria-labelledby` seu dá o nome do mesmo jeito; sem nome nenhum ele fica `aria-hidden`, para o caso comum em que o texto ao lado já diz o estado. Um `aria-hidden` seu fica sempre. O nome só chega ao leitor de tela, e para as outras pessoas o ponto é só uma cor: não faça dele o único sinal de um estado. Ponha um texto ao lado, ou use o `ark-mark`, que também tem forma. `size` (`xs`–`xl`: 0.375 a 1 rem), `theme`, `testid`. Estático por design: nunca pulsa (um loop de atenção num indicador de status cai na WCAG 2.2.2).

**`ark-stepper`** — o host é um `role="group"` nomeado por `label` (padrão a string `steps`) e os seus `ark-step` ficam onde você os pôs, achados por descendência (atrás de um wrapper de framework também). `value` é o índice do passo atual, a partir de 0; um clique num passo, as setas do eixo, Home e End movem e selecionam com uma parada de Tab só, como numa faixa de abas, e cada passo é nomeado "Passo 3 de 7: VPC" (`stepOf`), mais ", concluído" ou ", com erro". `variant` (`numbers`, padrão, o número e o rótulo; `dots`, só um ponto, com o rótulo mantido para o leitor de tela e mostrado como a dica do navegador quando o ponteiro para sobre o passo, por um `title` no host do `ark-step`; o toque e o teclado não o mostram, então escreva o rótulo do passo atual ao lado dos pontos, a partir do `change`, e marque como `complete` só os passos antes do atual, porque os dois pontos têm a mesma cor), `orientation` (`horizontal`, padrão, os passos dividem a largura com uma linha entre eles; `vertical`, uma coluna com a linha descendo e os filhos de cada passo como descrição embaixo do rótulo), `size` e `intent` (gravados em cada passo). Na horizontal, os rótulos inteiros pedem de 120 a 140 px por passo: com menos, a palavra que não cabe termina em reticências, o rótulo que ficou sem lugar não aparece (o nome acessível continua inteiro), e quando nem o indicador e `1rem` de linha cabem, os últimos passos descem para outra fileira, então num celular prefira `orientation="vertical"`, `variant="dots"` ou um `size` menor. Opt-in: `linear` (só os passos concluídos e o seguinte ao atual respondem), `controls` (botões de anterior e próximo no fim; o que não tem para onde ir fica `aria-disabled`, e não `disabled`, e por isso continua com o foco do teclado) e `autoplay-ms` (avança sozinho com um botão de reproduzir/pausar, pula os passos `disabled` e para no último; montado ali, fica ali, e só o botão de reproduzir recomeça do primeiro; segura quando o foco ou o ponteiro entram, WCAG 2.2.2, o botão de reproduzir o retoma na hora, não começa sozinho sob `prefers-reduced-motion` e para quando ele é ligado com a página aberta). `theme`, `lang`/`locale-json` (`steps`, `stepOf`, `stepCompleted`, `stepError`, `previousStep`, `nextStep`, `play`, `pause`), `testid`. JS: `value` (atribuir não emite nada), `variant`, `orientation`, `linear`, `controls`, `autoplayMs`, `steps`, `isPlaying`, `previous()`, `next()`, `play()`, `pause()`. Emite `change` com `detail: { value, previous }` numa troca pela pessoa ou pelo avanço automático (borbulha: um campo dentro da descrição de um passo também emite `change`, então confira `event.target` na tag crua; os wrappers entregam só o do elemento), `ark-play` e `ark-pause`, e anuncia o passo novo pelo `announce`.

**`ark-step`** — o componente desenha, no início do host, um botão com o indicador e o `label`; posição, estado atual, navegação e o nome acessível vêm do `ark-stepper`. `status` (`incomplete`, padrão, `complete`, `error`), `disabled` (fora da navegação), `testid`. Os seus filhos são uma descrição embaixo do rótulo na orientação vertical (e embaixo do passo na horizontal). Para um indicador só de leitura, ponha `disabled` em todos os passos e mova a marca você mesmo, pelo `value` do `ark-stepper` e pelo `status` de cada passo: a aparência é a mesma, sem clique, sem parada de Tab e sem `change`. Os limites: o leitor de tela diz que cada passo é um botão indisponível, em cores forçadas o indicador inteiro fica na cor de desabilitado, um link ou botão seu dentro de um passo continua na ordem do Tab, e ele não combina com `autoplay-ms`, que não acha passo para onde ir. Quando precisar ser uma lista, use um `ark-timeline` e escreva o estado no texto de cada item. JS: `label`, `status`, `disabled`, `focus()`.

**`ark-switch`** — `checked`, `disabled`, `size`, `intent`, `theme`, `color`, `labels` (mostra ON/OFF no trilho; textos customizáveis via `label-on`/`label-off`), `icons` (✓/✕ no polegar), `label` (rótulo acessível), `name`/`value` (submissão em formulário quando marcado). Filhos viram um rótulo visível (`<ark-switch>Avisos por e-mail</ark-switch>`): o host vira uma linha com o trilho primeiro, o texto dá o nome ao switch por `aria-labelledby` e um clique nele alterna, como num `<label>` (um link ou controle dentro fica com o próprio comportamento; `aria-label` e `label` continuam valendo para o nome). Uma frase com um link corre como texto ao lado do trilho, como no `ark-checkbox`; ponha qualquer outro texto que possa ter uma palavra mais larga que a tela (um e-mail) num `<span>`, para a palavra quebrar em vez de alargar a página. `label-position="start"` põe o texto antes do trilho (a linha de uma tela de configurações: num host esticado, `class="w-full"`, o trilho vai para a ponta). `helper` acrescenta uma dica abaixo do rótulo, que descreve o trilho por `aria-describedby` e alterna como o resto do host, como no `ark-checkbox`; com ela o host vira uma grid de duas colunas (trilho numa, rótulo e dica empilhados na outra), também sem filhos, quando a dica fica ao lado do trilho. Sem filhos, `helper` ou `label-position` nada muda. Emite `change` com `detail: { checked }`. JS: `checked`, `toggle()`, `focus()`. Dentro de um `<fieldset disabled>` o switch também fica desabilitado: o clique no trilho ou no texto e o `toggle()` não fazem nada. Com `name`, um `reset` do formulário devolve o `checked` do HTML, no trilho e no input oculto, sem `change`. A propriedade JS `defaultChecked` (também nos wrappers) define o estado que o reset devolve no lugar desse; `null` volta ao do HTML.

**`ark-toggle`** — `pressed`, `value`, `disabled`, `variant` (`default`; `chip` desenha uma pílula que ganha a cor suave do `intent` quando pressionada, um chip de filtro), `size`, `intent`, `theme`. Emite `change` com `detail: { pressed, value }`. JS: `pressed`, `disabled`, `value`, `toggle()`. O host é o próprio botão, então `aria-labelledby` e `aria-describedby` vão nele. Para descrever uma opção, dê a ela uma segunda linha e aponte cada atributo para a sua parte, ou o texto todo vira o nome: `<ark-toggle value="dia" aria-labelledby="dia-nome" aria-describedby="dia-nota"><span><span id="dia-nome">Dia</span><br><small id="dia-nota">Um dia por vez</small></span></ark-toggle>`. Um `ark-tooltip` em volta do item também o descreve, inclusive dentro de um `ark-toggle-group`, mas só enquanto o item está habilitado: com `disabled` ele sai da ordem do Tab. O wrapper Angular não repassa esses dois atributos; ali, use o próprio elemento `ark-toggle` no template. Dentro de um `<fieldset disabled>` o toggle também fica desabilitado (clique e teclas não fazem nada, o host esmaece, ele sai da ordem de Tab): o host é form-associated, então o primeiro `<legend>` e um fieldset de fora seguem a regra nativa, um `<label>` em volta (ou com `for`) o aciona como acionaria um botão nativo, e ele aparece em `form.elements` (não põe nada no `FormData`; o `name` de um grupo põe).

**`ark-toggle-group`** — `value` (valor(es) selecionado(s), sincronizado com os itens), `multiple`, `disabled`, `orientation` (`horizontal`, padrão, uma faixa; `vertical` empilha os itens numa coluna da largura do maior, uma lista de opções; continua um `role="group"`), `variant` (`chip` vai gravado em todos os itens: pílulas soltas que quebram de linha em vez da faixa de segmentos; com `multiple`, um conjunto de filtros), `size`, `intent` (só dá cor aos itens com `variant="chip"`), `theme` (cada um vai para os itens enquanto o grupo o tem; sem ele o item mantém o próprio, e o recupera ao sair do grupo). Emite `change` com `detail: { value }` (exclusivo) ou `detail: { values }` (múltiplo). JS: `value` (separado por vírgula com `multiple`), `values` (array, somente leitura), `focus()` (o item pressionado, senão o primeiro habilitado). No grupo exclusivo, um clique no item pressionado o solta, e o `change` traz um `value` vazio: para uma escolha que nunca fica vazia (mensal ou anual), use o `ark-radio-group`, ou grave o último valor de volta no handler do `change` (`if (!event.detail.value) event.target.value = plano`). O host é uma linha `inline-flex`; `flex-wrap: wrap` nele (na sua `class` ou no `style`) quebra as opções em mais linhas num contêiner estreito. `name` (opt-in) põe os valores pressionados, uma entrada cada (`formData.getAll(name)`), no `FormData` do `<form>` que o contém (lido quando o formulário é enviado ou num `new FormData(form)`; nada enquanto `disabled` ou dentro de um `<fieldset disabled>`), e um `reset` do formulário devolve o `value` com que ele se conectou, sem `change`; sem `name` ele fica fora do formulário. A propriedade JS `defaultValue` (também nos wrappers) define o valor que o reset devolve no lugar desse; `null` volta ao primeiro. As entradas vêm depois dos campos nativos do formulário, o grupo não aparece em `form.elements` (os itens `ark-toggle` aparecem, sem pôr nada no `FormData`), e só um `<form>` ancestral conta (sem `form="id"`).

**`ark-card`** — o host é o container (fundo `surface`, `border`, cantos por `rounded`, padrão `lg`) disposto como grid pelo `components.css`, então os seus filhos ficam onde estão: `slot="header"` e `slot="actions"` dividem a linha de cima (título à esquerda, ações à direita, centrados na vertical; o `slot="actions"` é um contêiner só, um `<div>` com os seus botões, porque dois filhos com esse slot caem na mesma célula e se sobrepõem), todo filho sem slot é o corpo, na largura toda e na ordem do DOM (um texto escrito direto no card também, abaixo do título; ponha-o num `<p>` quando ele tiver um trecho formatado no meio, porque cada pedaço solto ocupa uma linha própria, ou quando o card tiver `slot="actions"`, em que o texto solto só fica com a coluna do título), e `slot="footer"` é sempre a última linha, com um divisor acima. `heading` renderiza um `h2` próprio no início do host (`heading-level` de 1 a 6 escolhe outro nível); com ele, o seu filho `slot="header"` vira a linha seguinte do cabeçalho, na largura toda (descrição, filtros, abas). `padding` (`none`/`sm`/`md`, padrão/`lg` = 0 / 0.75 / 1 / 1.5 rem) define juntos o padding do host e o gap entre as linhas; com `none` o conteúdo encosta nas bordas (ponha `overflow-hidden` na `class` do host para recortar uma imagem nos cantos e dê padding ao texto você mesmo). `wrap-actions` (opt-in, só CSS): ações que não cabem ao lado do título quebram em mais linhas, encostadas à direita, e o `h2` próprio nunca fica mais estreito que a sua maior palavra (também numa página com `overflow-wrap: anywhere`, que o `h2` troca por `break-word`), em vez de o título ser esmagado até sumir; um `slot="header"` continua encolhendo como antes (um título truncado segue truncando), a menos que você dê a ele `min-width: auto`, e uma palavra mais larga que o card (uma URL, um nome de arquivo) alarga a coluna do título, então quebre-a no seu conteúdo. Esticado numa linha mais alta (uma grade de cards, altura no host), um card com `heading`, cabeçalho, ações ou rodapé mantém o título no topo: um corpo de um filho só fica com a sobra (um gráfico ou uma lista preenche o card) e o rodapé encosta no fundo, enquanto um corpo de vários filhos fica junto no topo com a sobra embaixo, então embrulhe-os num elemento para prender o rodapé. Um card só de corpo continua repartindo a altura entre os filhos, como antes. Opt-in: `slot="media"` põe uma imagem ou um vídeo no topo, de borda a borda (sem o espaçamento, com os cantos de cima do card; um `<img>`, um `<video>` ou um `<iframe>` direto no slot também estica, e a imagem mantém a proporção), com o título, o cabeçalho e as ações uma linha abaixo; `href` (com `target`) acrescenta um link do componente esticado sobre o card inteiro, nomeado pelo título (senão pelo `slot="header"`, senão pelo conteúdo todo: dê um título ao card), que emite `ark-navigate` com `detail: { href, value }` pelas mesmas regras do `ark-button` (cancelável num clique simples; teclas modificadoras, outro botão e `target` de outra janela ficam com o navegador) e dá ao card um estado de hover. Os slots de cabeçalho, ações e rodapé ficam acima desse link, então um botão neles continua funcionando; um controle no corpo precisa de um `position: relative` próprio para ficar acima dele. `theme`, `testid`. Sem `href` não é interativo e não tem role próprio; adicione `role="region"` e um rótulo quando o cartão for um landmark.

Por que só um corpo de um filho estica: as linhas de corpo da grid do card são os seus próprios filhos, quantos você declarar, e o CSS só dimensiona uma linha pela posição, nunca "a última antes do rodapé" de uma contagem que ele não conhece. Com um filho só o host sabe qual linha é e dá a ela a sobra; com vários teria de adivinhar qual deve crescer, então os mantém juntos no topo. Para prender o rodapé de um card esticado seja qual for o conteúdo, faça do corpo um elemento só e disponha o conteúdo dentro dele:

```html
<ark-card heading="Uso" style="height: 100%">
  <!-- o único filho de corpo: fica com a sobra, então o rodapé encosta no fundo -->
  <div style="display: grid; align-content: start; gap: 0.75rem">
    <p>Resumo</p>
    <ul>
      <li>…</li>
    </ul>
  </div>
  <span slot="footer">Atualizado há 5 min</span>
</ark-card>
```

Um sobretítulo acima do título e uma faixa de cor na lateral não têm atributo: são marcação e CSS seus. As duas linhas vão no `slot="header"`, no lugar do `heading`:

```html
<ark-card class="lesson-card" href="/aulas/12">
  <div slot="header">
    <p class="eyebrow">Módulo 3</p>
    <h3>Redes privadas</h3>
  </div>
  <p>Sub-redes, rotas e gateways.</p>
</ark-card>
```

```css
.lesson-card {
  border-inline-start: 4px solid var(--ark-color-primary);
}

/* Com href: um clique no título chega ao link do card. */
.lesson-card > [slot="header"] {
  pointer-events: none;
}

.lesson-card .eyebrow {
  color: var(--ark-color-fg-muted);
  font-size: 0.75rem;
}

.lesson-card h3 {
  font-weight: 600;
}
```

Com essa regra o cabeçalho não responde ao mouse: o texto dele não pode ser selecionado, e um botão seu vai no `slot="actions"`. Em React a marcação é a mesma, com `ArkCard` e `className`.

**`ark-carousel`** — o host é o container rolável e seus slides são filhos diretos dele. `slides-per-view`, `gap` (px), `start-index`, `loop`, `autoplay`/`autoplay-delay` (pausa em hover/foco e desliga com `prefers-reduced-motion`; não há botão de pausa, então dê à página um que tire o atributo `autoplay` e o devolva), `show-dots`/`show-arrows` (`"false"` esconde), `drag-free` (a faixa fica onde parou), `snap` (`mandatory`/`proximity`), `intent`, `accent-color`, `theme`. API JS: `index`, `slides`, `next()`, `prev()`. Emite `ark-slide-change` com `detail: { index }`. Com o mouse, o aperto só vira arrasto depois de 4 px: botões, links e campos do slide funcionam como sempre, um filho que captura o ponteiro (um `ark-slider`) fica com o gesto, e um com `draggable="true"` fica com o arrastar e soltar do navegador. Sem `loop`, a seta da ponta fica `aria-disabled`, e não `disabled`, para não perder o foco do teclado. As setas ficam sobre os primeiros 44 px de cada lado do slide: onde há texto, deixe esse lugar livre (`ark-carousel > * { padding-inline: 3.25rem }`) ou esconda-as com `show-arrows="false"`, já que o deslize e os pontos também trocam o slide. Os nomes das setas e dos pontos saem em inglês com qualquer `lang`: numa página em outro idioma, esconda os dois e chame `next()` e `prev()` em botões seus.

**`ark-tabs`** — o host é o `role="tablist"`; as `ark-tab` filhas ficam onde estão e um filho com `slot="actions"` (ex.: um `ark-button` "+") vai para o fim da faixa só por CSS. Esse botão fica dentro do `tablist`, que só pode ter abas, e o axe acusa (`aria-required-children`); para não ter isso, ponha o botão ao lado da faixa, num contêiner flex seu: `<div class="flex items-center"><ark-tabs class="min-w-0 flex-1">…</ark-tabs><ark-button>+</ark-button></div>`, em que o `flex-1` leva o fundo e a linha de base da faixa até o botão. `value` (aba ativa; sem ele, ou quando ele é tirado, a primeira habilitada é selecionada em silêncio; um `value` gravado depois da montagem que não é de nenhuma aba deixa a faixa sem aba ativa até a dele chegar), `variant` (`underline`, padrão / `chips` / `editor`), `size`, `intent`, `rounded` (cantos das abas: chips com padrão `full`, `editor` arredonda só o topo, as demais padrão `none`), `fill` (pintura da aba ativa: `none`, `soft` ou `solid` com a cor do intent e texto de contraste; chips com padrão `soft`, as demais `none`), `theme`, `label` (vira o `aria-label` e vence o que você puser), `lang`/`locale-json` (rótulos de fechar e não salvo); `variant`, `size`, `intent`, `rounded`, `fill`, `theme` e idioma são propagados às abas enquanto a faixa os tem; sem um deles a aba mantém o próprio, e o recupera ao sair da faixa. Teclado: setas, Home e End movem o foco e selecionam (ativação automática), pulando abas desabilitadas; com a aba ativa desabilitada, o Tab chega à primeira habilitada. Emite `change` com `detail: { value }` (o evento da própria aba é consumido). Quando a aba ativa é removida do DOM, a vizinha assume e `change` dispara; se a aba removida tinha o foco, ele vai para a ativa. Uma faixa que não cabe rola para o lado, e traz a aba ativa para a vista quando ela muda, sem rolar a página. Sem motion na troca. Os painéis são do app (aponte cada aba ao seu painel com `controls`), ou elementos `ark-tab-panel`, opt-in, abaixo. JS: `value`.

**`ark-tab`** — o host é o `role="tab"` (`aria-selected`, `tabindex` roving); ícone, texto ou badge entram como filhos. `value`, `disabled`, `controls` (→ `aria-controls`) e, na variante `editor`, `closable` (um "x" para o ponteiro, com área de clique de 24 px, fora da ordem de Tab e da árvore de acessibilidade, porque um controle dentro da aba seria um controle aninhado; a tecla Delete também fecha, e a aba diz isso ao leitor de tela por `aria-keyshortcuts` e `aria-description`, a menos que o app tenha dado os seus; o clique do meio fecha também; quem usa leitor de tela no celular não tem a tecla Delete, então ofereça a ação fora da faixa, por exemplo num menu do painel; emite `ark-close` com `detail: { value }` — remover a aba é do app) e `dirty` (ponto estático de não salvo, nomeado para leitores de tela). Um clique (ou o `select()`) emite `change` com `detail: { value }`, que o `ark-tabs` consome antes de emitir o próprio. JS: `value`, `selected`, `disabled`, `closable`, `dirty`, `select()`, `close()`.

**`ark-tab-panel`** — painel opt-in de uma faixa: ponha um depois do `ark-tabs`, no mesmo contêiner, com o `value` da sua aba (`for` com o id da faixa liga um que fica em outro lugar; os painéis de dentro de outro painel são da faixa do próprio nível). A faixa mostra o painel da aba ativa e dá `hidden` aos outros (um `display` seu no painel não o mostra), faz de cada um um `role="tabpanel"` nomeado pela aba (`aria-labelledby`, com ids gerados quando faltam), aponta a aba para ele pelo `controls` (um `controls` que a aba tinha volta quando o painel sai) e dá `tabindex="0"` ao painel ativo quando nada dentro dele recebe o foco, como pede o padrão de abas da WAI-ARIA. Sem painéis, a faixa se comporta como antes. `value`, `for`, `testid`. JS: `value`.

**`ark-textarea`** — a grid e os atributos do `ark-input` (`label`, `placeholder`, `value`, `name`, `size`, `intent`, `theme`, `rounded`, `helper`, `error`/`error-message`, `disabled`, `required`, `readonly`) num `<textarea>` nativo, mais `rows` (padrão 3), `autosize` (cresce com o conteúdo, a partir de uma linha ou, com um `rows` explícito, dessas linhas como altura mínima: `field-sizing: content` onde existe, medição por JS no resto), `max-rows` (com `autosize`, até quantas linhas cresce antes de rolar; sem ele não há teto), `monospace` e `resize` (`vertical`, padrão, ou `none`). Uma linha alinha com um `ark-input` do mesmo tamanho. Quando o host é mais alto que o conteúdo (linha esticada, altura no host) e tem rótulo ou mensagem visível, a caixa cresce entre os dois; com `autosize` ela fica na altura do conteúdo e a sobra vai para baixo. Atributos nativos espelhados: `autocomplete`, `autofocus`, `maxlength`, `minlength`, `spellcheck`, `wrap`, `aria-label`. Emite `input`/`change` nativos; JS: `value`, `textareaElement`, `focus()`. Um `reset` do formulário devolve o `value` do HTML (o atributo é o padrão, como no `<textarea>` nativo), e o `autosize` se reajusta. Aqui e no `ark-input`, o que a pessoa digita fica na propriedade `value`, fora do HTML da página, e uma senha gravada pela propriedade também.

**`ark-time`** — renderiza o próprio `<time datetime>` (não ponha filhos nele) com o texto do `Intl`, sem dependência. `datetime` aceita ISO com fuso (`2026-09-15T13:00:00Z`), hora local sem fuso (`2026-09-15T10:00`, lida no fuso local como toda data da biblioteca) ou só a data (`2026-09-15`, contada em dias de calendário: "ontem", "em 3 dias"); a propriedade `datetime` também aceita um `Date` ou milissegundos e grava o ISO. `format`: `relative` (padrão: "há 3 minutos", "em 2 horas", "agora"), `date` (`dateStyle: "medium"`), `time` (`timeStyle: "short"`) ou `datetime` (os dois; só a data mostra só a data). O texto relativo se atualiza sozinho no próximo ponto em que muda (a cada segundo no primeiro minuto, a cada minuto na primeira hora, e assim por diante, conferido pelo menos de hora em hora) e para enquanto o elemento está fora do documento ou a aba está oculta, alcançando ao voltar. O `<time>` leva a data completa no `title`, a menos que o host tenha um `title` próprio. Uma tela de toque não o mostra: onde a data exata importa, ponha um segundo `ark-time` com `format="datetime"` ao lado do relativo. O idioma é o `lang` (qualquer tag que o `Intl` conheça, como `pt-BR` ou `ja`; uma desconhecida cai no inglês), senão o de `setArkLocale()`, senão `en`. `testid`. JS: `datetime`, `format`, `date` (um `Date`, ou `null` sem um `datetime` válido).

**`ark-timeline`** — o host é a lista (`role="list"`) e os seus `ark-timeline-item` ficam onde você os pôs, achados por descendência (atrás de um wrapper de framework também; os itens de uma linha do tempo aninhada são dela). Ele marca o último item (`data-ark-last`), onde para a linha que liga os marcadores. `orientation` (`vertical`, padrão; `horizontal` põe os itens lado a lado, cada marcador em cima do conteúdo e a linha indo de um marcador ao seguinte, e o host rola para os lados quando eles não cabem: só então entra na ordem de Tab (`tabindex="0"`, a menos que você ponha o seu), para as setas rolarem, e o seu `aria-label` dá nome a ele; os papéis de lista e item são os mesmos), `theme`, `testid`. JS: `items`, `orientation`.

**`ark-timeline-item`** — o host é um `role="listitem"` em grid: o componente acrescenta, no início do host, o marcador (um ponto na cor do `intent`, padrão `neutral`; um filho seu com `slot="icon"` de até 1.25rem fica no lugar dele), o título (`heading`) e a data (`datetime`, `YYYY-MM-DD[THH:mm]` na hora local ou ISO com fuso, mostrada por um `ark-time` próprio no formato de `time-format`, padrão `date`, e no `lang`), e os seus filhos são a descrição, na segunda coluna. O `intent` é só uma cor, e a tecnologia assistiva pula o ponto: diga o estado também no texto ("O deploy falhou"), ou num ícone com nome, como `<ark-mark slot="icon" size="14" shape="cross" color="var(--ark-color-danger)" label="Falhou"></ark-mark>`. `testid`. JS: `heading`, `datetime`.

**`ark-timer`** — o host é um `role="timer"` nomeado por `label` (padrão a string `timer`) que mostra o tempo em `mm:ss` (`h:mm:ss` a partir de uma hora). Com `duration` (segundos, `mm:ss` ou `hh:mm:ss`) ou `deadline` (uma hora absoluta, ISO, para o app mantê-la em dia com o servidor; vence `duration`, e vazia ou inválida vale como ausente) ele conta para trás e para em zero, tira `running` e emite `ark-expire`, anunciando `timeUp`; uma contagem que já está em zero quando começa (um `deadline` no passado, `duration="0"`) termina do mesmo jeito, um instante depois de montar. Sem os dois, conta para cima, como cronômetro. `running` liga e desliga (refletido; `start()`, `pause()`), e `reset()` volta à `duration` inteira ou a zero. `warn-at` (segundos que faltam) passa o tempo para a cor de aviso e marca o host com `data-ark-warning`, e `announce-at` (segundos que faltam, separados por vírgula; padrão o `warn-at`) anuncia o que falta ao passar por esses marcos (`timeRemaining`, com o tempo por extenso no idioma da frase: num idioma sem textos próprios, como `fr`, os dois saem em inglês até o app dar o seu `timeRemaining` em `locale-json`), nunca a cada segundo. Quando o relógio pula um marco (o computador dormiu, a página travou), o anúncio sai assim mesmo, com o tempo que falta de verdade. Esgotado, o tempo fica na cor de perigo com `data-ark-expired`. `size` (texto), `theme`, `lang`/`locale-json`, `testid`. JS: `running`, `duration`, `seconds`, `start()`, `pause()`, `reset()`. Emite `ark-tick` com `detail: { seconds }` a cada segundo que mostra enquanto roda (um salto do relógio pula alguns, então compare com `<=`, e não com `===`), e `ark-expire`.

**`ark-tooltip`** — o host envolve o gatilho (seu primeiro filho sem `slot`; ele precisa ser focável por conta própria, ex.: um botão) sem movê-lo e cria o balão (`role="tooltip"`, `popover="manual"`, então escapa de `overflow` e fica no top layer). Texto por `content`, ou conteúdo rico num filho com `slot="content"`, que passa a ser o próprio balão (o componente só acrescenta `popover`, `role`, um `id` e o hook nele; o visual vem do CSS). `side` (`top`, padrão / `bottom` / `left` / `right`; vira quando não cabe), `delay` (ms antes de abrir no hover, padrão 200; o foco abre na hora), `open` (refletido), `theme`, `testid`. Abre em hover e foco; fecha ao perder o foco, com Esc, no pointerdown no gatilho, quando a rolagem tira o gatilho da vista (não reabre sozinha quando ele volta) e, quando foi o ponteiro que a abriu, 100 ms depois que ele sai do gatilho e do balão (tempo para atravessar o espaço entre eles: parar sobre o balão o mantém aberto). O gatilho recebe `aria-describedby` apontando para o balão, e também o elemento de dentro dele que está com o foco (o link de um `ark-button` com `href`, um `ark-switch`, um `ark-slider`); os campos gravam esse atributo eles mesmos, então dê a eles um `helper`. Um gatilho sem nada que receba foco avisa uma vez no console. A dica é do ponteiro e do teclado: um toque a abre junto com a ação do gatilho, tarde demais para ser lida antes. O que a pessoa precisa saber vai na página, num `helper` ou num `ark-popover`, que abre com um clique. Motion: entra com `fade` em `quick`, sem animação de saída. JS: `show()`, `hide()`.

**`ark-tree`** — uma árvore declarativa: aninhe `ark-tree-item`s como itens de lista, e eles ficam onde você os pôs. A linha própria de cada item é o `treeitem` (uma árvore plana para a tecnologia assistiva, com `aria-level`, `aria-setsize` e `aria-posinset` explícitos, e o host em `role="none"`), nomeado pelo `label`; o `label` da árvore dá o nome dela: vira o `aria-label` e vence o que você puser (um `aria-labelledby` vence os dois). `selection`: `none` (padrão: só navega, expande e ativa), `single` (o clique na linha seleciona e ativa, como abrir um arquivo num explorador; `aria-selected`) ou `multiple` (clique ou Espaço alternam a linha; `aria-multiselectable`); `checkboxes` (com `multiple`) põe uma caixa em cada nó, que marca em vez de selecionar (`aria-checked`; o clique no rótulo continua ativando), e `propagate` faz o pai marcar os descendentes habilitados e ficar `mixed` quando só parte está marcada (um descendente desabilitado mantém o estado e conta para o `mixed`; filhos carregados depois sob um pai todo marcado chegam marcados). `value` guarda os valores selecionados ou marcados (um valor em `single`, uma lista JSON em `multiple`), reescrito pelo componente e aplicado quando você o define, também quando os itens chegam depois dele (HTML inserido como texto, um framework, dados carregados numa árvore vazia); um valor que não é de nenhum item sai. O `values` em JS recebe e devolve a lista. Teclado (padrão WAI-ARIA de tree): um tab stop só (o Tab entra no item selecionado, também quando quem o selecionou foi o seu código), ↑/↓ pelos itens visíveis, → expande ou entra no primeiro filho, ← recolhe ou volta ao pai, Home/End, digitar leva ao próximo item cujo rótulo começa com as letras, `*` expande os irmãos, Enter ativa, Espaço seleciona ou marca; recolher um ramo com o foco dentro leva foco e tab stop ao item recolhido, também quando o seu código tira o `expanded`. Em telas de toque, a área de clique do chevron e da caixa tem pelo menos 24 px de largura e a altura da linha. Eventos (na árvore): `ark-toggle` com `detail: { value, expanded, item }` (no `lazy`, acrescente os filhos quando `expanded` for `true`), `ark-selection-change` com `detail: { values, value }` (`value` em `single`) e `ark-activate` com `detail: { value, item }`. `size` e `theme` são propagados aos itens enquanto a árvore os tem; sem um deles o item mantém o próprio, e o recupera ao sair da árvore. `icons` (opt-in) escolhe os ícones dos nós: sem ele cada nó mostra só o `slot="icon"` que você puser; `files` desenha os ícones próprios do componente, em contorno, nos nós sem `slot="icon"` (pasta nos ramos, aberta enquanto expandido, e arquivo nas folhas); `none` esconde todos os ícones, os seus inclusive, e deixa só os nomes (o chevron fica: é ele que expande). `icon-color` pinta os ícones: um intent (`primary` … `neutral`, o token, então segue a sua marca e o tema), `current` (a cor do texto da árvore) ou qualquer cor CSS; o componente a grava em `--ark-tree-icon-color` no host, que o seu CSS também pode definir. Os ícones próprios usam o token `fg-muted` por padrão; o seu `slot="icon"` só recebe a cor enquanto o atributo existe, e um que você mesmo pinta fica com a cor dele. O lado do ícone acompanha o `size` (14 / 14 / 16 / 18 / 20 px) por `--ark-tree-icon-size`, que cada item define: os ícones próprios a usam, e o seu ícone a lê (`width: var(--ark-tree-icon-size)`), porque o componente não dimensiona nó que não é dele. JS: `toggleItem(item, expanded?)`, `focusItem(item)`, `items`, `visibleItems`, `icons`, `iconColor`. Setas com Alt, Ctrl ou Meta ficam com o navegador (Alt+← volta a página). Não há `lang`: a árvore não tem strings próprias. Tamanho: cerca de 2.000 nós abertos montam em menos de um segundo, e em cerca de 3,5 s com a árvore de acessibilidade do Chromium ativa (um leitor de tela rodando); com milhares de nós, renderize só os ramos abertos (`lazy`). Os ícones próprios são um nó a mais por item: medido sem a árvore de acessibilidade, cerca de 2.200 nós abertos montam em 147 ms com ou sem os atributos novos e em 231 ms com `icons="files"`.

**`ark-tree-item`** — o nó: `value` (a identidade nos eventos e no `value` da árvore), `label` (o texto, também usado na busca por digitação), `slot="icon"` antes do rótulo e `slot="trailing"` para badges no fim da linha, e os `ark-tree-item` filhos como subitens (também através de wrappers de framework). `icon` (`folder`, `file` ou `none`) nomeia o ícone próprio deste nó no lugar da escolha automática de `icons="files"` (uma pasta vazia é uma folha, então dê a ela `icon="folder"`), e vale sem `icons` na árvore; um filho `slot="icon"` continua vindo primeiro, e o `icons="none"` da árvore esconde todos. `expanded` (refletido quando o usuário alterna), `lazy` (mostra o chevron ainda sem filhos), `loading` (spinner no lugar do chevron e `aria-busy` na linha), `selected` e `checked` (`true`, `false` ou `mixed`; reescritos pela árvore), `disabled` (fora da seleção e da ativação; o foco ainda passa por ele, como pede o padrão ARIA). A linha, o chevron, a caixa, o rótulo e o ícone próprio (criado só quando pedido) são nós do componente; o seu ícone e o trailing ficam onde você os pôs e a grid do CSS os posiciona. O conteúdo do trailing vira a descrição da linha (`aria-describedby`; o componente dá a ele um `id` quando não tem), então um badge como `M` é lido quando as setas chegam à linha. Um controle no `slot="trailing"` (um botão) é um controle à parte, ao lado do treeitem: o axe acusa (`aria-required-children` na árvore), então deixe o trailing para badges e texto e ofereça ações por menu ou teclado. JS: `value`, `label`, `icon`, `expanded`, `lazy`, `loading`, `selected`, `checked`, `disabled`, `parentItem`, `childItems`, `isBranch`, `rowElement`, `iconElement`.

**`ark-toaster`** — `position` (`top-left` … `bottom-right`), `rich-colors` (o cartão inteiro na cor do tipo; sem ele, só o ícone tem a cor), `close-button` (`"false"` esconde), `max-visible` (padrão 4; o resto espera numa fila com o relógio parado e aparece conforme os outros saem), `duration` (ms, padrão 4000; `0` e `Infinity` mantêm o toast até ser fechado; um toast `loading` nunca se dispensa sozinho), `lang`, `theme`. Enquanto o ponteiro ou o foco está num toast, e enquanto a aba está oculta, o relógio de todos os toasts à vista para, e depois segue de onde estava. Alimentado pelo serviço `toast` do `@tooark/core` (`toast(title, options)`, `toast.success(title, options)`, …) ou pelos métodos do próprio elemento, `toast({ title, ... })` (um único objeto de opções) e `dismiss(id?)`; emite `ark-toast-action` com `detail: { id, actionId }` ao clicar num botão de ação. Cada cartão leva o tipo em `data-toast-type`. A pilha é um `popover="manual"` do próprio componente: entra no top layer com o primeiro toast e sai quando esvazia, sem `z-index` para disputar, e reentra a cada toast novo, então um toast disparado com um diálogo, gaveta ou menu aberto aparece por cima do scrim deles (salvo com o foco do teclado dentro de um toast, que fica onde está). Quando os toasts não cabem na tela a pilha rola, com o mais novo à vista. Todo toast é anunciado ao leitor de tela, com título e descrição: `error` e `warning` interrompem a fala atual e começam pelo tipo em palavras, toasts disparados juntos são lidos numa mensagem só, e um `id` repetido só fala de novo quando o texto mudou. Não chame `announce()` para a mesma mensagem. O clique num botão do toast deixa o foco onde estava; fechado pelo teclado, o foco vai ao próximo toast ou, depois do último, volta para onde estava antes.

**`ark-chart`** (`@tooark/chart`) — um gráfico ECharts como Custom Element, com o `echarts` como peer dependency. A `option` do ECharts entra como propriedade JS, e o `aria-label` dá nome ao gráfico. `theme` (`auto`, padrão / `light` / `dark`), `palette` (`default` / `tokens`, as séries nas cores `--ark-color-*`), `renderer` (`canvas`, padrão / `svg`), `height` (padrão `320px`), `auto-resize` (`"false"` desliga), `table` (`sr-only` / `visible`, os números da `option` numa tabela de dados), `lang`/`locale-json`, `testid`. JS: `option`, `chart` (a instância do ECharts), `resolvedTheme`, `resolvedPalette`. Emite `ark-chart-click` com os params do ECharts, só para o ponteiro. Referência e exemplos: [`@tooark/chart`](packages/chart/README.pt-BR.md).

**`ark-diagram`** (`@tooark/diagram`) — um diagrama em SVG desenhado a partir da propriedade JS `spec`: zonas que se aninham, nós e arestas. `highlight` (propriedade JS, os ids que acendem ou que falharam), `interactive` (o clique ou o teclado seleciona um nó, em `selected`), `selectable-edges` (as arestas também, em `selected-edge`), `edge-routing` (`straight`, padrão / `orthogonal`), `no-flow` (sem o ponto animado nas arestas acesas), `theme`, `lang`/`locale-json`, `aria-label`, `testid`. JS: uma propriedade para cada atributo, `resolvedTheme`, `focusNode(id)`, `focusEdge(id)`. Emite `ark-select` e `ark-hover` com `detail: { id, kind }`. Referência e exemplos: [`@tooark/diagram`](packages/diagram/README.pt-BR.md).

**`announce()`** (serviço, `@tooark/core`, reexportado pelos wrappers React, Vue e Angular) — `announce(text, politeness = "polite")` fala uma mensagem para leitores de tela por uma única live region oculta anexada ao `document.body` (`data-ark="announcer"`, com um filho `role="status"` para `polite` e um `role="alert"` para `assertive`). Os componentes o usam para anunciar um resultado no lugar (o `status` de um botão, "copiado", arquivos escolhidos) sem criar live regions dentro do host, onde o texto entraria no nome acessível do controle. Chamar de novo com o mesmo texto anuncia de novo; sem DOM é no-op. A última mensagem vale: o texto é escrito 50 ms depois da chamada, e outra chamada com a mesma urgência antes disso toma o lugar dele (`polite` e `assertive` são independentes), então junte várias mensagens num texto só. Um componente que anuncia por conta própria faz isso no mesmo passo do evento dele (`ark-page-change`, a ordenação no `ark-query-change`), e só uma das duas mensagens é falada quando o seu handler também chama `announce()`: espere mais de 50 ms para sair as duas, ou chame de um `setTimeout` de 0 para falar só a sua.

**`ark-code-editor`** (`@tooark/code`) — um editor CodeMirror 6 como Custom Element; os pacotes do CodeMirror são peer dependencies (`@codemirror/state`, `view`, `language`, `commands`, `search`, `autocomplete`, `lang-json`, `lang-javascript`, `lang-yaml`, `@lezer/highlight`), para a página ter uma única cópia de cada. O texto vai pela propriedade `value` (um atributo `value` dá o valor inicial) e volta em `change` com `detail: { value }` a cada edição do usuário (não em `value` programático). `language` (`json` / `javascript` / `yaml` / `text`, padrão), `readonly` (sem edição nem realce da linha ativa; o texto recebe o foco, então o teclado rola, seleciona, copia, busca e dobra), `placeholder`, `min-height` (comprimento CSS, padrão `8rem`; o editor cresce com o conteúdo), `max-height` (comprimento CSS, desligado por padrão, de preferência em `rem`, para crescer com a letra de quem lê; acima dele o conteúdo rola dentro do editor, com as calhas, como numa visão de arquivo; o `min-height` vence quando maior, como no CSS, e `single-line` o ignora), `line-numbers` e `fold` (ligados por padrão, `"false"` desliga), `wrap` (quebra de linha visual em vez de rolagem horizontal), `theme` (`auto`, padrão, segue o `color-scheme` da página e a troca em tempo de execução via `observeColorScheme`; `light`/`dark` forçam um lado), `testid`. **Recuo:** `indent-style` (`space`, padrão / `tab`) e `indent-size` (1 a 16: espaços por nível ou largura visual da tabulação, padrão 2) valem para Tab, Enter e o formatador de JSON; `tab-indent` vem ligado (Tab recua, Shift+Tab desfaz o recuo) e quem navega por teclado sai do editor com Esc e depois Tab (tab-focus mode do CodeMirror, também alternado por Ctrl+M, Shift+Alt+M no macOS; dentro de um painel que o Esc fecha, como o `ark-dialog`, o primeiro Esc só solta o Tab e o segundo fecha o painel), ou use `tab-indent="false"` para o Tab ser só navegação. Um campo que prende o Tab tem de dizer como se sai dele (WCAG 2.1.2): o leitor de tela lê a frase como descrição do campo, e `tab-hint`, desligado por padrão, a mostra também embaixo do editor (`data-ark="code-editor-tab-hint"`); ela segue o `setArkLocale()`, cujo JSON pode trocá-la (chave `tabHint`, em que `{key}` é o atalho). **Fim de linha:** `line-ending` (`auto`, padrão / `lf` / `crlf`) vale só na fronteira — por dentro o documento é LF, `value` (também antes de o editor entrar na página) e `change` saem com o fim de linha configurado, e `auto` mantém o do último valor atribuído (`resolvedLineEnding` diz qual). **Completions:** as da própria linguagem (palavras-chave, snippets e variáveis locais em JavaScript), `variableKeys` (oferecidas depois de `{{`, inserindo `{{chave}}` ou só a chave quando o `}}` já está lá), `completions` (palavras oferecidas em qualquer linguagem, no formato do CodeMirror `{ label, type?, detail?, info?, apply? }`), `completionSource` (uma fonte do CodeMirror com contexto); Ctrl+Espaço abre a lista a qualquer momento e `autocomplete="false"` desliga tudo. **Formatação:** `format()` (também Shift+Alt+F) reformata o documento — JSON funciona de fábrica com o recuo configurado e só os espaços mudam (números longos, `10.50`, chaves repetidas e escapes ficam como foram escritos), outras linguagens precisam da propriedade JS `formatter(value, language)` (Prettier, js-yaml… fica no app); JSON inválido ou formatador que lança emite `ark-format-error` com `detail: { error }` e resolve `false`; uma formatação bem-sucedida é uma edição de verdade (histórico, `change`), e `canFormat` diz se a linguagem atual tem como ser formatada. **Extras opcionais**, desligados até você usar: `variables` (`{ key, scope?, intent?, value? }[]`) pinta cada `{{chave}}` com as cores suaves do intent (também dentro de strings JSON), com um tooltip do escopo e do valor que depende do mouse (numa tela de toque o valor aparece na lista de completions), `mark-unknown-variables` marca em `danger` um `{{chave}}` fora de `variables`/`variableKeys`, e `single-line` vira um campo de uma linha na altura de controle de `size` (`xs`–`xl`, que também escala a fonte), em que Enter emite `ark-submit` com `detail: { value }`. A propriedade JS `extensions`, também desligada por padrão, soma extensões do CodeMirror suas depois das da biblioteca sem recriar o editor: uma gramática que ela não traz, como uma que o `@codemirror/language-data` carrega pelo nome do arquivo (deixe `language` em `text`; as cores de sintaxe continuam as da biblioteca), uma calha como a de blame (`Prec.high` a põe antes da numeração), decorações; mantenha a referência estável, porque uma nova reconfigura. As palavras do próprio CodeMirror (o painel de busca, as setas que recolhem linhas, a lista de sugestões e o que ele conta ao leitor de tela) saem em inglês seja qual for o idioma da página: traduza-as ali com `EditorState.phrases` (a lista está no [README do pacote](packages/code/README.pt-BR.md#extensões-do-app)). `aria-label` nomeia o conteúdo editável (o `role="textbox"` do CodeMirror). JS: `value`, `variableKeys`, `variables`, `markUnknownVariables`, `singleLine`, `size`, `completions`, `completionSource`, `formatter`, `extensions`, `format()`, `canFormat`, `language`, `readonly`, `wrap`, `lineNumbers`, `fold`, `placeholder`, `minHeight`, `maxHeight`, `indentStyle`, `indentSize`, `lineEnding`, `resolvedLineEnding`, `tabIndent`, `tabHint`, `autocomplete`, `theme`, `resolvedTheme`, `view` (o `EditorView`), `focus()`. Teclas: Ctrl/Cmd+F busca, Ctrl/Cmd+Z desfaz, Ctrl+Y refaz (Cmd+Shift+Z no macOS), Ctrl+Espaço completions, Shift+Alt+F formatar. O celular não tem Ctrl nem Tab: para buscar, desfazer e recuar nele, ponha na página botões que chamam os comandos do CodeMirror (`openSearchPanel`, `undo`, `indentMore`…) com `editor.view`. O chrome (superfície, texto, bordas, seleção, calhas, tooltips) lê os tokens `--ark-color-*` com fallback, então acompanha o tema do app mesmo sem o CSS do `@tooark/web-components`; as cores de sintaxe são os tokens `--ark-syntax-*` (`keyword`, `string`, `number`, `property`, `comment`, `atom`, `punctuation`, `invalid`, cada um um par `light-dark()` resolvido pelo tema do próprio editor) com os mesmos valores embutidos como fallback, então sobrescrever um num ancestral tematiza o editor, e o seu próprio `<pre>` pode usá-los também. `createCodeEditor(parent, options)` do mesmo pacote dá o engine imperativo (`getValue`/`setValue`, todo `set*`, `format`, `resolvedTheme`, `focus`, `destroy`, `view`) sem o elemento, e `registerTooarkCode()` o define.

**`ark-wysiwyg-editor`** / **`ark-wysiwyg-viewer`** (`@tooark/wysiwyg`) — editor Tiptap e viewer somente leitura com o mesmo schema. O conteúdo trafega como JSON do Tiptap pela propriedade `content` (nunca HTML cru) e é sanitizado ao entrar por `sanitizeWysiwygContent`: nós e marcas fora do schema caem, `href`/`src`/`poster` precisam ser http(s), mailto, tel ou caminho relativo começando por `/`, `#`, `?`, `./` ou `../` (`javascript:`, `data:`, `blob:` e qualquer outro esquema são removidos), cores precisam ser hex, nome CSS ou `rgb()`/`hsl()` e `textAlign`/`level` de título ficam nos valores previstos, um link guarda só o endereço e o título, e blocos com mais de 50 níveis de aninhamento caem; o que é colado segue as mesmas regras. Os links sempre saem com `target="_blank"` e `rel="noopener noreferrer nofollow"`. Atribuir `content` não emite `ark-wysiwyg-change` e fica fora do histórico de desfazer. `toolbar` lista grupos e/ou itens separados por vírgula: `style` (um select nativo com Normal e Título 1–4), `marks` (negrito, itálico, sublinhado, tachado, código), `color` (cor do texto e marca-texto, cada um uma paleta em popover alimentada por `colors`/`highlights`, arrays JSON de cores nessas mesmas formas (hex, nome CSS, `rgb()`/`hsl()`; o resto é descartado), padrão nove tons médios e seis pastéis; a cor do texto vai para o documento como está e não acompanha o tema de quem o lê, e nenhuma cor sozinha mantém 4,5:1 contra o fundo claro e o escuro: num app com os dois temas, prefira só o item `highlight`, cujo texto continua escuro em ambos), `align` (esquerda, centro, direita, justificado), `lists` (marcadores, numerada, aumentar/diminuir recuo — só em itens de lista), `link` (popover com a URL, aplica à seleção ou insere a URL como texto linkado, acrescenta `https://` a um host sem esquema, recusa esquemas inseguros na hora), `media` (imagem, vídeo), `blocks` (citação, linha), `clear` (limpar formatação) e `history`; `all` liga tudo, `none` esconde a barra, e o padrão é `style,marks,lists,link,blocks,clear,history`. A toolbar é um `role="toolbar"` com um único tab stop (setas, Home/End) e os rótulos seguem `lang` (`en`, padrão / `pt` / `es`) com override por `locale-json`. Numa lista, o Tab recua o item e o Shift+Tab o tira dela, e o Tab no começo do parágrafo logo depois de uma lista o puxa para dentro; sem mais o que mudar, os dois levam o foco adiante, como no resto do texto. **Mídia nunca vira base64:** atribua à propriedade JS `uploadFile(file, kind)` uma função que guarda o arquivo onde o app quiser e resolve `{ src, alt?, title?, poster? }`; o editor insere só essa URL (validada pela mesma lista de permissão). Ela pode ser uma função nova a cada render, arquivos colados ou soltos juntos entram em ordem, e um envio que termina enquanto a pessoa escreve em outro ponto não leva o cursor nem o foco. Todo arquivo `image/*` chega a ela, SVG incluído, e um SVG aberto direto roda os scripts dele no domínio que o serve: aceite uma lista de formatos conferidos pelo conteúdo, ou sirva os envios de outro domínio. Sem o gancho o grupo `media` não é renderizado nem com `all`, e nenhuma imagem ou vídeo entra por colagem, arraste ou digitando `![alt](url)` (a mídia do JSON de `content` sempre aparece); `max-file-size` (bytes, padrão 10 MiB) e tipos não suportados também são recusados, sempre com `ark-wysiwyg-upload-error` (`detail: { reason, file, error? }`, motivos `no-uploader`, `unsupported-type`, `too-large`, `invalid-src`, `failed`). `theme` (`auto`, padrão, segue a página em tempo de execução / `light` / `dark`), `placeholder`, `editable="false"` (um campo só de leitura: o Tab chega ao texto, o leitor de tela diz que ele não pode ser mudado, e Ctrl/Cmd+A seleciona o documento e nada mais da página), `aria-label` (nomeia o conteúdo editável, o `role="textbox"` do Tiptap), `testid` (`data-ark="wysiwyg-editor"` na raiz, com as partes `-toolbar` e `-content`; o viewer `wysiwyg-viewer` e `-content`); trocar qualquer um deles mantém o cursor, o histórico de desfazer e os envios em andamento, e `editable` não emite `ark-wysiwyg-change`. Os dois hosts são `display: block` e encolhem como item de flex ou de grade; um item seu em volta deles precisa de `min-width: 0` (uma coluna de grade, `minmax(0, 1fr)`), senão uma URL comprida faz a página rolar de lado no celular. JS: `content`, `uploadFile`, `colors`, `highlights`, `insertFile(file)`, `focus()` (vai ao texto, com o cursor onde estava; o `autofocus` de um `ark-dialog` ou `ark-drawer` também chega lá), `resolvedTheme`, `editor` (a instância do Tiptap); o mesmo engine existe sem os elementos em `createWysiwygEditor`/`createWysiwygViewer`.

**Helpers de overlay** (`@tooark/core`) — as peças de que o `ark-dialog` é feito, para overlays seus sobre a Popover API. `trapFocus(container, { initial, returnTo, onOutsidePointer, onActiveChange })` devolve a função que libera: Tab e Shift+Tab ciclam pelo container (entre as pontas quem leva o foco é o navegador, então os campos de um shadow root e um `iframe` também são paradas, e um componente que cancela a tecla fica com ela), foco que escapa volta para onde estava (o último elemento focado dentro do container, `initial` quando ele saiu, e o próprio container quando ele não aceita o foco agora ou não há nenhum dos dois), eventos de ponteiro iniciados fora são cancelados na captura pelo gesto inteiro, então um clique no scrim que fecha o overlay nunca ativa o que está atrás (o `pointerdown` é reportado em `onOutsidePointer`, por exemplo para fechar no scrim), e assim também um arquivo solto fora, popovers abertos por cima ficam de fora (um que está na saída do `closePopover` ainda recebe o ponteiro, mas já não segura o foco), traps aninhados empilham, o container de um trap de baixo não é um popover por cima (o diálogo que abriu outro não recebe nem o foco nem os cliques enquanto o outro está aberto), e liberar devolve o foco a `returnTo` (padrão: o elemento focado na ativação) um microtask depois, e só enquanto o foco ainda está dentro do container ou no `<body>`: um framework que refoca ao fim da própria atualização o elemento focado antes dela (o React, a cada commit) desfaria uma devolução síncrona, e o app que levou o foco a outro lugar de propósito fica com a escolha dele. Quando `returnTo` já não aceita o foco (está num overlay que fechou, é o painel de um, ou saiu da página), vale o `returnTo` do trap desse overlay; um `returnTo` no `<body>` conta como nenhum, e vale o elemento focado na ativação quando está fora do container. Enquanto está ativo, o trap também leva o foco ao container quando o elemento focado deixa de aceitá-lo: saiu da página ou deixou de ser desenhado (uma linha removida junto com o botão dela), ficou `disabled` (um campo durante o envio, um `<fieldset disabled>`), entrou em `inert`, ou perdeu o que o tornava focável; o navegador larga o foco no `<body>`, onde o Esc já não chega ao overlay. O container, nunca outro controle, então um Enter repetido durante o envio não aciona nada; quando o elemento estava num popover por cima (o botão de um toast), o foco volta para onde estava. Um `blur()` seu, com o elemento ainda focável, fica como está. Um Esc com o foco no `<body>` (depois desse `blur()`, ou de um clique no texto de um toast) é entregue ao container como um `keydown`, salvo se você já o cancelou ou com um popover de light dismiss aberto, que o navegador fecha com ele. `onActiveChange(active)` é chamado com `true` quando o container passa a ser o painel de cima, e com `false` quando deixa de ser: outro abriu por cima, o seu app escondeu a parte da página em que ele está, ou o trap foi liberado. `openPopover(host, preset, options)` chama `showPopover()` e depois `arkEnter`; `closePopover(host, preset, options)` roda `arkExit` primeiro e só então `hidePopover()`, e reabrir durante a saída a abandona. `openPopover` também aceita `lockScroll: true` (o que `ark-dialog`, `ark-drawer` e `ark-command-palette` passam): `lockScroll(owner)` põe `overflow: hidden` no elemento raiz mais um `padding-right` do tamanho da barra de rolagem que sumiu (também exposto em `--ark-scroll-lock-gap` enquanto há uma, para elementos fixos seus compensarem com `var(--ark-scroll-lock-gap, 0px)`), contado por dono para overlays empilhados só liberarem quando o último fecha; `closePopover` chama `unlockScroll(owner)` depois da saída, e `isScrollLocked()` diz se alguma trava está ativa. Enquanto o app esconde a parte da página em que o container está, o `trapFocus` espera e a trava do `openPopover` deixa a página rolar; os dois voltam a prendê-la quando essa parte reaparece (um `lockScroll(owner)` seu não observa nada). `positionAnchored(panel, anchor, { side, align, offset, padding, onPlace, onAnchorHidden })` posiciona um painel `position: fixed`, já aberto, junto de um elemento ou de um retângulo `{ x, y, width, height }` a partir de `getBoundingClientRect()`: lado preferido com flip para o oposto quando não cabe, alinhamento ao longo do lado, deslizamento para caber na viewport e ficar fora da área segura (`--ark-safe-area-*`); escreve `left`/`top`/`transform-origin` inline mais `data-ark-side`/`data-ark-align` no painel, põe `right` e `bottom` em `auto` quando você não os escreveu no elemento, e reposiciona em scroll, em resize, quando o tamanho do painel muda e enquanto uma animação move a âncora, até o dispose devolvido rodar. `onAnchorHidden` é chamado quando o elemento âncora sai da janela ou da área com rolagem em que está. `focusableElements(root)` lista os elementos tabuláveis na ordem do DOM (áreas editáveis incluídas; de um grupo de rádios nativos com um marcado, só ele); `isPopoverOpen(host)` verifica `:popover-open`.

Mais quatro mantêm os overlays que você constrói no passo dos da biblioteca. Chame `markPopoversBelow(panel)` logo antes de mostrar um painel, e `hasPopoverAbove(panel)` no `keydown` dele: `true` quer dizer que o Esc é de um popover de light dismiss aberto por cima, que o navegador fecha se você não mexer no evento. Chame `setFocusReturn(panel, returnTo)` a cada vez que um menu ou popover seu abre: um diálogo aberto de dentro dele devolve o foco a `returnTo` quando o botão que o abriu já sumiu. Num painel sem trap, `returnFocus(target)` faz o mesmo caminho ao fechar: foca `target` ou, se ele sumiu com o overlay em que estava, quem abriu esse overlay, e devolve `false` quando ninguém aceitou o foco.

---

## 🎬 Sistema de motion

O motion é desenhado em três camadas para que os componentes permaneçam livres de dependências:

1. **Tokens** (`@tooark/tokens`) — durações (`--ark-duration-none/instant/quick/default/moderate/gentle/slow/long`, 0–1000 ms), curvas de easing (`--ark-ease-linear/standard/in/out/in-out/overshoot/sheet`) e a distância de slide. `prefers-reduced-motion` zera todas as durações na camada de tokens, cobrindo o sistema inteiro de uma vez.
2. **Presets** (`@tooark/core`) — keyframes/classes CSS sem dependência (`.ark-animate-*`, `.ark-skeleton`, `.ark-skeleton-animated`) e helpers WAAPI (`arkEnter`, `arkExit`) usados pelos próprios componentes (ex.: entrada/saída dos toasts).
3. **`@tooark/motion`** (opt-in) — `arkStaggerEnter`, `arkReveal`, `arkFlip` e `arkSwipe` sobre a lib Motion, para física de spring e efeitos dirigidos por scroll. Só os projetos que instalam este pacote pagam pela lib.

Escala de duração (`ArkDuration` no TypeScript, `--ark-duration-*` no CSS, `ARK_DURATION_MS` como espelho em JS). `arkEnter`, `arkExit`, `arkStaggerEnter` e `arkReveal` aceitam tanto o nome do token quanto um número em milissegundos (`arkFlip` e `arkSwipe` rodam sobre springs e não recebem duração):

| Token      | Valor   | Uso previsto                                                                                     |
| ---------- | ------- | ------------------------------------------------------------------------------------------------ |
| `none`     | 0 ms    | Desliga a transição (o valor de todos os tokens sob `prefers-reduced-motion`).                   |
| `instant`  | 75 ms   | Microfeedback: hover, anel de foco, estado pressionado.                                          |
| `quick`    | 150 ms  | Elementos pequenos entrando/saindo (popups, tooltips, grade do calendário); padrão do `arkExit`. |
| `default`  | 250 ms  | Padrão do `arkEnter`, do `arkStaggerEnter` e dos presets `.ark-animate-*`.                       |
| `moderate` | 350 ms  | Feedback enfático (`.ark-animate-shake`) e superfícies médias.                                   |
| `gentle`   | 500 ms  | Superfícies grandes: painéis, drawers, transições de página.                                     |
| `slow`     | 700 ms  | Sequências orquestradas e listas escalonadas.                                                    |
| `long`     | 1000 ms | Movimento ambiente: loaders, progresso, loops de atenção.                                        |

Curvas de easing (`ArkEasing` no TypeScript, `--ark-ease-*` no CSS, `ARK_EASING_CSS` como espelho em JS). Os helpers também aceitam qualquer timing function CSS em string, e o `@tooark/motion` aceita um array cubic-bezier ou um nome de easing da lib Motion:

| Token       | Curva                               | Uso previsto                                                                                                            |
| ----------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `linear`    | `linear`                            | Movimento contínuo: spinners, progresso, marquee (`.ark-animate-spin`).                                                 |
| `standard`  | `cubic-bezier(0.2, 0, 0, 1)`        | Transições gerais entre estados na tela.                                                                                |
| `in`        | `cubic-bezier(0.4, 0, 1, 1)`        | Saídas acelerando; padrão do `arkExit`.                                                                                 |
| `out`       | `cubic-bezier(0, 0, 0.2, 1)`        | Entradas desacelerando; padrão do `arkEnter`, do `arkStaggerEnter` e dos presets `.ark-animate-*`.                      |
| `in-out`    | `cubic-bezier(0.4, 0, 0.2, 1)`      | Mudanças de estado simétricas: shake, pulse.                                                                            |
| `overshoot` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Entradas lúdicas que passam do ponto e acomodam (`backOut` do Motion). Para física de mola real use o `@tooark/motion`. |
| `sheet`     | `cubic-bezier(0.32, 0.72, 0, 1)`    | Sheets e gavetas deslizando de uma borda: começo rápido, acomodação longa (entrada do `ark-drawer`).                    |

Os motion tokens são sobrescritos como os tokens de cor, com uma regra: mantenha overrides de duração dentro de `@media (prefers-reduced-motion: no-preference)`. Sob `reduce` tudo o que os componentes do `@tooark/web-components` animam para: as transições dos controles (cor, anel, a alça do `ark-switch`) duram `--ark-duration-quick`, que vira 0, os presets `.ark-animate-*` e os helpers JS rodam a 0 ms independentemente de `--ark-animate-duration` ou de um token redefinido em uma subárvore, e os tokens da raiz são zerados com `!important`, então um override em `:root` escrito fora dessa media query não reativa o seu próprio CSS baseado em tokens por acidente. Para manter movimento de propósito sob movimento reduzido, declare o token com `!important` (ou sobrescreva o `animation-duration` do preset) dentro do seu próprio bloco `@media (prefers-reduced-motion: reduce)`, numa folha de estilo que carregue depois da da biblioteca.

```css
@media (prefers-reduced-motion: no-preference) {
  :root {
    --ark-duration-default: 180ms;
    --ark-duration-gentle: 400ms;
  }
}
```

**Loaders contínuos são isentos de movimento reduzido por design.** `.ark-animate-spin` (o spinner dentro do `ark-button`) continua girando sob `prefers-reduced-motion: reduce`: movimento reduzido existe para evitar desconforto vestibular, que uma rotação de 1 em não causa, enquanto um spinner congelado tira o único sinal de que algo está em andamento. Por isso ele também roda com `1s` fixo em vez de um token de duração, que o zeramento congelaria. Os loops de atenção param: `.ark-animate-shake`, `.ark-animate-pulse` e `.ark-skeleton-animated`. O `.ark-skeleton` em si é estático por padrão (um pulso infinito na única região sem nada para ler chama o olho e cai na WCAG 2.2.2); adicione `.ark-skeleton-animated` para optar pelo brilho que varre (uma faixa clara da esquerda para a direita; desloque a fase com um `animation-delay` negativo para vizinhos não varrerem juntos, como o `ark-skeleton` faz), e dê `.ark-animate-fade-in` ao conteúdo que substitui um skeleton se quiser que ele entre suavemente. Se o seu app tem uma regra que zera toda animação sob movimento reduzido, deixe os carregadores fora dela. Os dois seletores são públicos; o segundo é a barra de um `ark-progress` indeterminado:

```css
@media (prefers-reduced-motion: reduce) {
  :not(.ark-animate-spin, ark-progress[data-ark-indeterminate] [data-ark="progress-bar"]),
  ::before,
  ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 🚀 Começando

Exemplos vivos de todos os componentes, com os testes de interação, estão no **[Storybook](https://tooark.com/web-components/)**. As seções abaixo vão da instalação a um formulário funcionando em cada ambiente.

### Instalação

Todos os pacotes `@tooark/*` são publicados juntos, numa única versão e com tipos TypeScript, em ESM + CJS (os wrappers de React, Vue e Angular são só ESM). Instale o pacote da sua stack. Um wrapper de framework traz `@tooark/web-components`, `@tooark/core` e `@tooark/tokens` junto, mas um gerenciador com dependências isoladas (pnpm) só deixa importar as diretas, por isso a tabela também lista o `@tooark/web-components`, cuja folha de estilo você importa:

| Stack                                | Instalação                                                                                                                                                                                                                                | Peer dependencies por sua conta                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Vanilla / qualquer framework         | `pnpm add @tooark/web-components` (mais `@tooark/core` para chamar `toast()`, `announce()` ou `setArkLocale()`)                                                                                                                           | —                                                             |
| React 18 / 19                        | `pnpm add @tooark/react @tooark/web-components`                                                                                                                                                                                           | `react`, `react-dom` ≥ 18                                     |
| Vue 3                                | `pnpm add @tooark/vue @tooark/web-components`                                                                                                                                                                                             | `vue` ≥ 3                                                     |
| Angular                              | `pnpm add @tooark/angular @tooark/web-components`                                                                                                                                                                                         | `@angular/core`, `@angular/common` ≥ 21.2.19                  |
| Gráficos (`ark-chart`)               | `pnpm add @tooark/chart echarts` (wrappers: `@tooark/react/chart`, `@tooark/vue/chart`, `@tooark/angular/chart`; com o seu build do `echarts/core`, `@tooark/chart/core` e as subpaths `/chart-core`)                                     | `echarts` ≥ 5                                                 |
| Texto rico (`ark-wysiwyg-*`)         | `pnpm add @tooark/wysiwyg` (wrappers: a subpath `/wysiwyg` de cada pacote de wrappers)                                                                                                                                                    | — (o Tiptap é instalado como dependência)                     |
| Editor de código (`ark-code-editor`) | `pnpm add @tooark/code @codemirror/state @codemirror/view @codemirror/language @codemirror/commands @codemirror/search @codemirror/autocomplete @codemirror/lang-json @codemirror/lang-javascript @codemirror/lang-yaml @lezer/highlight` | os pacotes do CodeMirror, para a página ter uma cópia de cada |
| Diagramas (`ark-diagram`)            | `pnpm add @tooark/diagram` (wrappers: `@tooark/react/diagram`, `@tooark/vue/diagram`, `@tooark/angular/diagram`)                                                                                                                          | —                                                             |
| Motion avançado                      | `pnpm add @tooark/motion`                                                                                                                                                                                                                 | — (a lib Motion é instalada como dependência)                 |

Duas coisas que todo setup precisa, seja qual for o framework: **importar a folha de estilo uma vez** (`@tooark/web-components/styles.css`, o único CSS necessário — tokens, presets de motion e estilos dos componentes) e **registrar os elementos** (`registerTooarkComponents()`; os wrappers de React, Vue e Angular fazem isso por você no primeiro render). Os pacotes laterais registram os próprios elementos (`registerTooarkChart()`, `registerTooarkWysiwyg()`, `registerTooarkCode()`, `registerTooarkDiagram()`), e os wrappers deles chamam essas funções por você.

**Tamanho do bundle.** O `registerTooarkComponents()` define todos os elementos, então um bundle que o chama leva todos, sejam quais forem os que a página usa: cerca de 565 kB minificado e antes da compressão (133 kB em gzip) na 1.14.0, sem contar o `@tooark/core`. Desde a 1.10.0 o pacote sai com um arquivo por módulo, então uma página que importa só algumas classes e as define à mão leva só essas: cerca de 11 kB para o `ArkBadge`, 14 kB para o `ArkDialog`, 15 kB para o `ArkInput` e 20 kB para o `ArkButton`, tanto no esbuild quanto no Rolldown (na 1.9.4 uma classe só ainda levava cerca de 389 kB). `registerTooarkElements(...classes)` define as classes passadas e, antes de cada uma, o que ela cria por dentro ou coordena, que cada classe lista no seu `dependencies` estático (o input, o calendário e o relógio do `ark-datepicker`, o select do `ark-pagination`, a aba do `ark-tabs`, os itens do `ark-menu`, `ark-nav`, `ark-tree`, `ark-accordion`, `ark-breadcrumb`, `ark-stepper` e `ark-timeline`, os rádios do `ark-radio-group`...), então você nomeia só os elementos que a página escreve; ela pula uma tag já definida e não faz nada sem `customElements`. Os pacotes de wrappers oferecem a mesma escolha: a entrada principal deles (`@tooark/react`, `@tooark/vue`, `@tooark/angular`) registra todos os elementos no primeiro wrapper, como sempre (uma tag crua ao lado de um wrapper conta com isso), enquanto `@tooark/react/elements`, `@tooark/vue/elements` e `@tooark/angular/elements` exportam os mesmos wrappers, cada um registrando só o próprio elemento e o seu `dependencies`: cerca de 26 kB para o `ArkButton` do `@tooark/react/elements` contra 570 kB do `@tooark/react`, e 28 kB contra 507 kB para o `ArkButtonComponent` num `ng build` de produção da 1.10.0 (o README de cada pacote tem os detalhes). Fora isso, carregue a biblioteca num chunk lazy se a primeira tela não precisa dela, mantendo o import do `styles.css` na entrada (veja abaixo). A folha de estilo não tem essa escolha: é um arquivo só para todos os componentes, sejam quais forem os que a página usa, cerca de 128 kB minificada (19 kB em gzip).

```ts
import { ArkButton, ArkDialog, registerTooarkElements } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

// Só essas duas classes (e o que elas criam por dentro) vão para o bundle.
registerTooarkElements(ArkButton, ArkDialog);
```

### Navegadores suportados

| Navegador           | Versão mínima |
| ------------------- | ------------- |
| Chrome, Edge        | 123           |
| Firefox             | 128           |
| Safari (macOS, iOS) | 17.5          |

São as primeiras versões com tudo de que os componentes dependem: a `light-dark()`, que dá todas as cores, a Popover API, que abre todo painel por cima da página, e o que o Tailwind v4, que gera a folha de estilo, exige. Abaixo delas não há reserva: sem a `light-dark()` os componentes perdem as cores, e sem a Popover API o `ark-menu` e o `ark-popover` não aparecem. Numa versão suportada só pode faltar enfeite: o Firefox 128 não tem `@starting-style`, e nele o `ark-menu` e o `ark-popover` abrem e fecham na hora, sem a transição. No iOS e no iPadOS antes do 18.3, tocar fora não fecha nenhum dos dois, um [defeito do WebKit](https://webkit.org/b/267688).

A suíte de testes roda no Chromium, no Firefox e no WebKit atuais, e não nas versões mínimas.

Num navegador sem a Popover API alguns painéis fechados também ficam na página. O balão do `ark-tooltip` e os painéis de cor e de link da barra do `ark-wysiwyg-editor` estão sempre à vista. O calendário do `ark-datepicker` aparece desde o início; depois de fechados, ele e a lista do `ark-combobox` ficam transparentes, mas ainda recebem os cliques do que está embaixo.

### Vanilla / qualquer framework

```ts
import { registerTooarkComponents } from "@tooark/web-components";
import "@tooark/web-components/styles.css";

registerTooarkComponents();
```

O `styles.css` foi feito para conviver com o seu framework CSS:

- **Sem reset global.** O preflight do Tailwind não é distribuído; um reset com escopo se aplica apenas dentro dos elementos `ark-*`, inclusive ao HTML que você escreve neles.
- **Utilitários e variáveis com prefixo.** Toda classe de componente é `ark:*` (ex.: `ark:inline-flex`) e as variáveis de tema são `--ark-*` (ex.: `--ark-color-primary`), então nenhuma classe nem variável de tema colide com um setup Tailwind v3/v4 no seu app.
- **Suas classes num host `ark-*` vencem.** A folha usa os nomes das cascade layers do Tailwind v4 (`theme`, `base`, `components`, `utilities`), que se juntam entre folhas, e guarda os próprios utilitários numa subcamada de `components` (`components.ark-utilities`, depois de `components.ark-structure`, que tem as regras estruturais). Então, quando um utilitário Tailwind v4 seu e uma classe do componente definem a mesma propriedade no mesmo host (`hidden` contra `ark:inline-flex`, `p-0` contra `ark:px-4`, `w-full`, `items-start`), o seu vence em qualquer ordem de import, também quando os elementos carregam num chunk lazy. Regras suas em `@layer components` e CSS fora de qualquer layer (Tailwind v3, CSS puro seu) também vencem. Antes da 1.10.0 os utilitários da biblioteca ficavam na layer `utilities`, e vencia a folha que carregava depois. Uma exceção, de propósito: um overlay fechado continua oculto com qualquer utilitário de `display` que você der a ele. `class="flex flex-col"` num `ark-dialog`, `ark-drawer`, `ark-menu`, `ark-popover` ou `ark-command-palette`, ou no nó `slot="content"` de um `ark-tooltip`, vale enquanto o overlay está aberto e nunca mostra o painel fechado na página.
- **O seu CSS global precisa de uma camada.** Pela mesma regra, um reset seu fora de qualquer layer (um `* { margin: 0; padding: 0 }` escrito à mão, ou a base do Tailwind v3, ligada por padrão) alcança o interior de todo componente e tira o recuo, as bordas e o anel de foco dele. [CSS global e estilos do navegador](#css-global-e-estilos-do-navegador) traz a correção.

Um formulário com um campo, um select, um diálogo de confirmação e um toast — o mesmo cenário que as seções de framework abaixo reproduzem:

```html
<form id="perfil">
  <ark-input name="nome" label="Nome" placeholder="Seu nome completo" helper="Como no documento" required></ark-input>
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

```ts
import { toast } from "@tooark/core";

const form = document.querySelector<HTMLFormElement>("#perfil")!;
const dialog = document.querySelector("ark-dialog")!; // `show()`, `close(reason)`, `open`

form.addEventListener("submit", (event) => {
  event.preventDefault();
  dialog.show(); // popover no top layer: foco preso, Esc e o scrim fecham
});

dialog.addEventListener("click", (event) => {
  const action = (event.target as HTMLElement).closest("[data-action]")?.getAttribute("data-action");
  if (action === "publish") {
    const data = Object.fromEntries(new FormData(form)); // { nome, papel, desde: "YYYY-MM-DD" }
    toast.success("Perfil publicado", { description: `Bem-vindo, ${data.nome}.` });
  }
  if (action) dialog.close();
});

// Todo elemento ark-* também é uma API DOM comum: atributos, propriedades e eventos customizados.
document.querySelector("ark-select")!.addEventListener("change", (event) => {
  console.log((event as CustomEvent<{ value: string }>).detail.value);
});
```

`events` no `ark-calendar`/`ark-scheduler`, `rows` no `ark-kv-editor`, `rows`/`columns` no `ark-data-view` e `options` no `ark-select` também aceitam a propriedade JS, o que evita serializar JSON no atributo:

```ts
document.querySelector("ark-scheduler")!.events = [
  { id: "1", title: "Daily", start: "2026-09-01T09:00", end: "2026-09-01T09:15", intent: "info" }
];
```

O `ark-data-view` recebe os registros e as colunas do mesmo jeito; o `render` de uma coluna devolve um nó DOM (ou um texto) para a célula:

```ts
const view = document.querySelector("ark-data-view")!;
view.columns = [
  {
    key: "name",
    label: "Usuário",
    sortable: true,
    render: ({ row }) => {
      const avatar = document.createElement("ark-avatar");
      avatar.setAttribute("name", row.name);
      return avatar;
    }
  },
  { key: "role", label: "Perfil" }
];
view.rows = users;
view.clickable = true; // sem ele, o clique numa linha não faz nada
view.addEventListener("ark-row-click", (event) => {
  const { row } = (event as CustomEvent<ArkDataViewRowClickDetail<User>>).detail; // tipo do @tooark/core
  openUser(row);
});
```

### React

O `@tooark/react` exporta um componente por elemento (`ArkButton`, `ArkInput`, `ArkDialog`, …) com props camelCase e tipadas, mais os serviços `toast` e `announce` reexportados do `@tooark/core`. Props de lista (`events`, `options`, `colors`) são serializadas para você e `rows` é atribuída como propriedade JS, assim como `columns`, `selected`, `cardRender`, `rowIntent` e `rowIntentLabel` no `ArkDataView`, que é genérico no tipo do registro (`<ArkDataView<User> rows={users} … />` tipa o `render` da coluna e o `event.detail.row`) e desenha as células em JSX; `localeJson` recebe um objeto em `ArkCalendar` e `ArkDatepicker` e uma string JSON nos demais componentes. Os eventos customizados viram handlers que recebem o `CustomEvent` (`onChange`, `onClose`, `onSelect`, …), exceto em `ArkCalendar`, `ArkDatepicker`, `ArkClock`, `ArkCarousel` e `ArkScheduler`, cujos handlers (`onChange`, `onSlideChange`, `onEventClick`, …) recebem o `detail`. `ArkButtonProps` também aceita os atributos e handlers DOM tipados (`onClick`, `onFocus`, `id`, `style`, …). Importe a folha de estilo uma vez (no `main.tsx` ou no layout raiz) e use os componentes em qualquer lugar:

```tsx
// main.tsx
import "@tooark/web-components/styles.css";
```

```tsx
import { ArkButton, ArkDialog, ArkInput, ArkSelect, ArkToaster, toast } from "@tooark/react";
import { type FormEvent, useState } from "react";

const PAPEIS = [
  { value: "dev", label: "Desenvolvimento" },
  { value: "ops", label: "Operações" }
];

export function FormularioPerfil() {
  const [nome, setNome] = useState("");
  const [papel, setPapel] = useState("dev");
  const [confirmando, setConfirmando] = useState(false);

  function enviar(event: FormEvent) {
    event.preventDefault();
    setConfirmando(true);
  }

  function publicar() {
    setConfirmando(false);
    toast.success("Perfil publicado", { description: `Bem-vindo, ${nome}.` });
  }

  return (
    <form onSubmit={enviar}>
      {/* Eventos nativos sobem do controle interno: leia o valor de event.target */}
      <ArkInput label="Nome" value={nome} required onInput={(e) => setNome((e.target as HTMLInputElement).value)} />
      {/* O ark-select consolida o próprio `change` como CustomEvent com detail.value */}
      <ArkSelect label="Papel" options={PAPEIS} value={papel} onChange={(e) => setPapel(e.detail.value)} />
      <ArkButton type="submit" intent="primary">
        Salvar
      </ArkButton>

      {/* `open` é a fonte da verdade: desligá-lo anima a saída (desmontar fecha sem animação) */}
      <ArkDialog label="Publicar alterações?" open={confirmando} onClose={() => setConfirmando(false)}>
        <p>Seu perfil ficará visível para todo o time.</p>
        <div slot="footer">
          <ArkButton variant="ghost" onClick={() => setConfirmando(false)}>
            Cancelar
          </ArkButton>
          <ArkButton intent="primary" onClick={publicar}>
            Publicar
          </ArkButton>
        </div>
      </ArkDialog>

      <ArkToaster position="bottom-right" lang="pt" />
    </form>
  );
}
```

Funciona com React 18 (atributos) e React 19 (propriedades): os setters booleanos de todo elemento aceitam os dois (veja `coerceBooleanAttr` nas notas abaixo). Todo wrapper encaminha `ref` para o elemento `ark-*`, tipada como a classe do elemento (`React.ComponentRef<typeof ArkDialog>`), para métodos como `show()` ou `focus()`. Todo tipo de props também aceita os atributos e handlers DOM do React (`id`, `style`, `aria-*`, `onClick`, …), tipados e repassados ao elemento; um `aria-*` booleano (`aria-pressed={true}`) chega como `"true"`/`"false"`, enquanto numa tag `ark-*` crua o React 19 grava `true` como atributo vazio, então passe o texto nela. Os pacotes laterais também têm wrappers, em subpaths como `@tooark/react/chart` ([abaixo](#gráficos-texto-rico-código-e-diagramas)). Você também pode escrever qualquer tag `ark-*` diretamente: o `@tooark/react` distribui as tipagens `IntrinsicElements` de todas, e a tag de um pacote lateral pede o `registerTooark*()` dele num efeito e um `ref` para atribuir as propriedades JS.

O `ArkDataView` desenha o `render` de uma coluna como JSX: ele devolve o que um componente devolveria (elementos, componentes seus, texto, `null` para nada), roda de novo a cada render como qualquer filho e pode fechar sobre o estado. `columns` não precisa de `useMemo`: um `render` novo não refaz a tabela, e um componente desenhado numa célula continua montado, com o estado dele, enquanto a tabela mostra o registro. `cardRender` faz o mesmo para o corpo inteiro de um card.

```tsx
<ArkDataView<User>
  rows={users}
  selectable
  onSelectionChange={(event) => setSelected(event.detail.selected)}
  columns={[
    {
      key: "name",
      label: "Usuário",
      sortable: true,
      render: ({ row }) => (
        <div className="flex items-center gap-3">
          <ArkAvatar name={row.name} size="sm" />
          <div>
            <strong>{row.name}</strong>
            <small className="block">{row.email}</small>
          </div>
        </div>
      )
    },
    { key: "role", label: "Perfil" }
  ]}
>
  <div slot="selection">
    <ArkButton intent="danger" onClick={removeSelected}>
      Excluir
    </ArkButton>
  </div>
</ArkDataView>;
```

### Vue 3

O `@tooark/vue` exporta um componente por elemento com props tipadas, mais os serviços `toast` e `announce` reexportados do `@tooark/core`; os eventos customizados mantêm o nome nativo (`@ark-change`, `@ark-close`, `@ark-select`, …) e entregam o `CustomEvent`, exceto o `@ark-change` de `ArkCalendar`, `ArkDatepicker` e `ArkClock`, o `@ark-slide-change` de `ArkCarousel` e os eventos de `ArkScheduler`, que entregam o `detail`. Importe a folha de estilo uma vez (no `main.ts`) e use os componentes em qualquer SFC:

```ts
// main.ts
import "@tooark/web-components/styles.css";
```

```vue
<script setup lang="ts">
import { ArkButton, ArkDialog, ArkInput, ArkSelect, ArkToaster, toast } from "@tooark/vue";
import { ref } from "vue";

const papeis = [
  { value: "dev", label: "Desenvolvimento" },
  { value: "ops", label: "Operações" },
];
const nome = ref("");
const papel = ref("dev");
const confirmando = ref(false);

function publicar() {
  confirmando.value = false;
  toast.success("Perfil publicado", { description: `Bem-vindo, ${nome.value}.` });
}
</script>

<template>
  <form @submit.prevent="confirmando = true">
    <!-- Eventos nativos sobem do controle interno: leia o valor de event.target -->
    <ArkInput label="Nome" :value="nome" required @input="nome = ($event.target as HTMLInputElement).value" />
    <!-- O ark-select consolida o próprio `change` como CustomEvent com detail.value -->
    <ArkSelect label="Papel" :options="papeis" :value="papel" @change="papel = $event.detail.value" />
    <ArkButton type="submit" intent="primary">Salvar</ArkButton>

    <ArkDialog label="Publicar alterações?" :open="confirmando" @ark-close="confirmando = false">
      <p>Seu perfil ficará visível para todo o time.</p>
      <div slot="footer">
        <ArkButton variant="ghost" @click="confirmando = false">Cancelar</ArkButton>
        <ArkButton intent="primary" @click="publicar">Publicar</ArkButton>
      </div>
    </ArkDialog>

    <ArkToaster position="bottom-right" lang="pt" />
  </form>
</template>
```

Os pacotes laterais também têm wrappers, em subpaths como `@tooark/vue/chart` ([abaixo](#gráficos-texto-rico-código-e-diagramas)). Quando escrever uma tag `ark-*` diretamente, avise o compilador do Vue de que ela é um custom element: `compilerOptions.isCustomElement = (tag) => tag.startsWith("ark-")` no `vite.config.ts` (`plugins: [vue({ template: { compilerOptions } })]`).

No `ArkDataView` o conteúdo de uma célula é um slot com escopo chamado `cell-<key>` (`{ row, column, value, index, view }`), e `#card` (`{ row, index }`) desenha o corpo inteiro de um card; um `render` de coluna que devolve VNodes também funciona. Os slots são reativos como qualquer outro: seguem o seu estado e os campos do registro sem o elemento refazer as células.

```vue
<ArkDataView :rows="users" :columns="columns" selectable @ark-selection-change="selected = $event.detail.selected">
  <template #cell-name="{ row }">
    <div class="flex items-center gap-3">
      <ArkAvatar :name="row.name" size="sm" />
      <div>
        <strong>{{ row.name }}</strong>
        <small class="block">{{ row.email }}</small>
      </div>
    </div>
  </template>
  <div slot="selection">
    <ArkButton intent="danger" @click="removeSelected">Excluir</ArkButton>
  </div>
</ArkDataView>
```

### Angular

O `@tooark/angular` exporta um componente standalone por elemento (`ArkInputComponent`, `ArkDialogComponent`, …) com o seletor `<ark-*-wrapper>`, mais os serviços `toast` e `announce` reexportados do `@tooark/core`: `@Input()` para os atributos e `@Output()` reemitindo os eventos customizados (`changed`, `arkChange`, `arkClose`, `arkSelect`, …) com o `CustomEvent`, exceto os outputs de calendar, clock, datepicker, carousel e scheduler, que emitem o `detail`. `localeJson` é uma string JSON, exceto no calendar e no datepicker, que recebem um objeto, e o `rows` e o `valueField` do kv-editor são atribuídos como propriedades JS, assim como `rows`, `columns`, `selected`, `cardRender`, `rowIntent` e `rowIntentLabel` do data-view, cujas células aceitam `ng-template`. Todo wrapper expõe o elemento `ark-*` que renderiza em `element`, tipado como a classe do elemento e `null` antes de a view existir, para os métodos e propriedades dele (`@ViewChild(ArkDialogComponent) dialog!: ArkDialogComponent;` e depois `this.dialog.element?.show()`). O wrapper é um elemento próprio em volta do `ark-*`, então só os inputs chegam ao elemento: um `id`, `class`, `style` ou `data-*` escrito na tag `<ark-*-wrapper>` fica no wrapper (use o `element` para esses), enquanto eventos nativos como `(click)` sobem até ele. Adicione a folha de estilo ao `angular.json` (o caminho existe porque o `@tooark/web-components` é dependência direta, ver [Instalação](#instalação)) e importe os componentes que usar:

```json
// angular.json → projects.<app>.architect.build.options
"styles": ["node_modules/@tooark/web-components/dist/styles.css", "src/styles.css"]
```

```ts
import { Component } from "@angular/core";
import {
  ArkButtonComponent,
  ArkDialogComponent,
  ArkInputComponent,
  ArkSelectComponent,
  ArkToasterComponent,
  toast
} from "@tooark/angular";

@Component({
  selector: "app-formulario-perfil",
  standalone: true,
  imports: [ArkInputComponent, ArkSelectComponent, ArkButtonComponent, ArkDialogComponent, ArkToasterComponent],
  template: `
    <form (submit)="$event.preventDefault(); confirmando = true">
      <!-- Eventos nativos sobem do controle interno: leia o valor de $event.target -->
      <ark-input-wrapper
        label="Nome"
        [value]="nome"
        [required]="true"
        (input)="nome = $any($event.target).value"
      ></ark-input-wrapper>
      <!-- O ark-select consolida o próprio change, reemitido como (changed) com detail.value -->
      <ark-select-wrapper
        label="Papel"
        [options]="papeis"
        [value]="papel"
        (changed)="papel = $event.detail.value"
      ></ark-select-wrapper>
      <ark-button-wrapper type="submit" intent="primary">Salvar</ark-button-wrapper>

      <ark-dialog-wrapper label="Publicar alterações?" [open]="confirmando" (arkClose)="confirmando = false">
        <p>Seu perfil ficará visível para todo o time.</p>
        <div slot="footer">
          <ark-button-wrapper variant="ghost" (click)="confirmando = false">Cancelar</ark-button-wrapper>
          <ark-button-wrapper intent="primary" (click)="publicar()">Publicar</ark-button-wrapper>
        </div>
      </ark-dialog-wrapper>

      <ark-toaster-wrapper position="bottom-right" lang="pt"></ark-toaster-wrapper>
    </form>
  `
})
export class FormularioPerfilComponent {
  papeis = [
    { value: "dev", label: "Desenvolvimento" },
    { value: "ops", label: "Operações" }
  ];
  nome = "";
  papel = "dev";
  confirmando = false;

  publicar(): void {
    this.confirmando = false;
    toast.success("Perfil publicado", { description: `Bem-vindo, ${this.nome}.` });
  }
}
```

O pacote é compilado com `ng-packagr` em Ivy parcial, então funciona em builds AOT de produção, e exige Angular ≥ 21.2.19 (o mesmo piso que o workspace impõe por correções de segurança). Os custom elements são registrados sob demanda no construtor de cada wrapper e pulados no servidor, então os wrappers são seguros para SSR. Os pacotes laterais também têm wrappers, em entradas secundárias como `@tooark/angular/chart` ([abaixo](#gráficos-texto-rico-código-e-diagramas)). Para escrever uma tag `ark-*` diretamente, adicione `schemas: [CUSTOM_ELEMENTS_SCHEMA]` ao componente e chame a função `registerTooark*()` no navegador.

No `<ark-data-view-wrapper>` o conteúdo de uma célula é um `ng-template` marcado com `arkDataViewCell="<key>"` (o registro em `let-row`, o resto por nome: `let-value="value"`, `let-index="index"`, `let-view="view"`), e `arkDataViewCard` desenha o corpo inteiro de um card. Importe `ArkDataViewCellDirective` e `ArkDataViewCardDirective` junto de `ArkDataViewComponent`; os templates são checados com o componente que os declara, então seguem o estado dele.

```html
<ark-data-view-wrapper
  [rows]="users"
  [columns]="columns"
  [selectable]="true"
  (arkSelectionChange)="selected = $event.detail.selected"
>
  <ng-template arkDataViewCell="name" let-row>
    <div class="flex items-center gap-3">
      <ark-avatar-wrapper [name]="row.name" size="sm"></ark-avatar-wrapper>
      <div>
        <strong>{{ row.name }}</strong>
        <small class="block">{{ row.email }}</small>
      </div>
    </div>
  </ng-template>
  <div slot="selection">
    <ark-button-wrapper intent="danger" (click)="removeSelected()">Excluir</ark-button-wrapper>
  </div>
</ark-data-view-wrapper>
```

### Gráficos, texto rico, código e diagramas

Os pacotes laterais trazem os próprios Custom Elements, com o mesmo tema (`theme="auto"` segue o `color-scheme` da página, inclusive a troca em tempo de execução) e wrappers de framework em entry points de subpath, para que ECharts, CodeMirror e Tiptap só cheguem aos apps que os importam: `@tooark/react/chart`, `/code` e `/wysiwyg` (`ArkChart`, `ArkCodeEditor`, `ArkWysiwygEditor`, `ArkWysiwygViewer`), as mesmas subpaths no `@tooark/vue`, e as entradas secundárias do Angular `@tooark/angular/chart`, `/code` e `/wysiwyg` (`<ark-chart-wrapper>`, `<ark-code-editor-wrapper>`, `<ark-wysiwyg-editor-wrapper>`, `<ark-wysiwyg-viewer-wrapper>`). Para gráficos há também `/chart-core` nos três pacotes: o mesmo wrapper sem o registro, para o app que registra o `<ark-chart>` pelo `@tooark/chart/core` com o ECharts que monta a partir do `echarts/core`, de modo que o pacote `echarts` inteiro fica fora do bundle. O pacote lateral é peer opcional do pacote de wrappers, então instale-o você (tabela acima); as entradas principais nunca o importam. Os wrappers passam `option`, `value`, as listas e funções do editor de código e o `content`/`uploadFile` do wysiwyg como propriedades, só quando a referência muda, e um editor controlado mantém o cursor (o valor ou o JSON que o evento de mudança acabou de entregar, repassado, não reescreve o editor). No React, importar uma subpath também tipa as propriedades JS da tag crua no JSX (`<ark-chart option={…}>`, `<ark-code-editor value="…" extensions={…}>`); o `content` do wysiwyg fica no wrapper ou na ref, porque o React já tipa `content` como o atributo de texto da `<meta>` em todo elemento. As tags continuam funcionando diretamente em qualquer framework, como descrito acima. Em JavaScript direto e no Angular, registrar no `main.ts` ou depois funciona igual: uma propriedade JS atribuída antes de `registerTooark*()` rodar é aplicada quando o elemento faz o upgrade. No React e no Vue, registre antes de montar o app: numa tag que ainda não foi registrada eles gravam `option` ou `content` como texto, que se perde. Numa página renderizada no servidor, onde o registro espera a hidratação, use os wrappers (ou, no Vue, o modificador `.prop`, que vale em qualquer ordem). O `@tooark/diagram` segue o mesmo modelo, sem dependência de terceiros: `@tooark/react/diagram` e `@tooark/vue/diagram` (`ArkDiagram`) e `@tooark/angular/diagram` (`<ark-diagram-wrapper>`), com `spec` e `highlight` como propriedades e `ark-select`/`ark-hover` repassados só quando vêm do próprio diagrama.

```ts
import { registerTooarkChart } from "@tooark/chart"; // o ECharts é peer dependency

registerTooarkChart();
const chart = document.querySelector("ark-chart")!;
chart.setAttribute("aria-label", "Visitas por dia da semana"); // sem nome, o leitor de tela acha um desenho vazio
chart.setAttribute("table", "sr-only"); // os mesmos números numa tabela, para leitores de tela
chart.option = {
  xAxis: { type: "category", data: ["Seg", "Ter", "Qua"] },
  yAxis: {},
  series: [{ type: "bar", data: [120, 200, 150] }]
};
```

```ts
import { registerTooarkWysiwyg } from "@tooark/wysiwyg"; // o Tiptap é instalado como dependência

registerTooarkWysiwyg();
const editor = document.querySelector("ark-wysiwyg-editor")!;
editor.setAttribute("toolbar", "style,marks,color,lists,link,media,history"); // grupos opt-in
editor.uploadFile = async (file) => ({ src: await enviarParaMeuStorage(file) }); // liga imagem/vídeo; o JSON guarda só a URL
editor.content = jsonSalvo; // JSON do Tiptap, sanitizado ao entrar
editor.addEventListener("ark-wysiwyg-change", (event) => {
  salvar((event as CustomEvent<JSONContent>).detail); // tipo do @tooark/wysiwyg
});
document.querySelector("ark-wysiwyg-viewer")!.content = jsonSalvo;
```

```ts
import { registerTooarkCode } from "@tooark/code"; // os pacotes do CodeMirror são peer dependencies

registerTooarkCode();
const editor = document.querySelector("ark-code-editor")!;
editor.setAttribute("language", "json");
editor.variableKeys = ["baseUrl", "token"]; // completions depois de {{
editor.value = JSON.stringify(body, null, 2);
editor.addEventListener("change", (event) => salvar((event as CustomEvent<{ value: string }>).detail.value));
```

```ts
import { registerTooarkDiagram } from "@tooark/diagram"; // SVG, sem dependência de terceiros

registerTooarkDiagram();
const diagram = document.querySelector("ark-diagram")!;
diagram.spec = {
  width: 640,
  height: 300,
  zones: [{ id: "vpc", label: "Rede principal", x: 160, y: 20, width: 460, height: 260 }],
  nodes: [
    { id: "lb", label: "Balanceador", x: 200, y: 120, zone: "vpc" },
    { id: "app", label: "Aplicação", x: 440, y: 120, zone: "vpc" }
  ],
  edges: [{ id: "e1", from: "lb", to: "app", label: ":8080" }]
};
diagram.highlight = { nodes: ["lb", "app"], edges: ["e1"] }; // um passo: o resto esmaece
const pausa = document.querySelector("#pausa")!; // o ponto da aresta acesa não para sozinho: ofereça um botão de pausa
pausa.addEventListener("click", () => {
  diagram.noFlow = !diagram.noFlow;
  pausa.setAttribute("aria-pressed", String(diagram.noFlow));
});
diagram.addEventListener("ark-select", (event) => {
  // com `interactive`; tipo do @tooark/diagram
  mostrarDetalhes((event as CustomEvent<ArkDiagramSelectDetail>).detail.id);
});
```

```tsx
// O mesmo editor pela subpath do React (também @tooark/vue/code e @tooark/angular/code).
import { ArkCodeEditor } from "@tooark/react/code";

<ArkCodeEditor
  aria-label="Corpo da requisição"
  language="json"
  value={body}
  maxHeight="24rem"
  onChange={(event) => setBody(event.detail.value)}
/>;
```

```ts
import { toast } from "@tooark/core"; // também reexportado por @tooark/react, @tooark/vue e @tooark/angular

toast.success("Salvo", { description: "Suas alterações foram publicadas." });
```

### Receitas

Composições do que já existe, e não componentes próprios. A suíte de testes roda o código de cada uma como está nesta página. Em React, Vue e Angular, o `announce()` também vem do pacote do wrapper, ao lado do `toast`.

#### Conteúdo

**"Isto ajudou?"** — dois toggles num grupo exclusivo. Cada toggle é nomeado pelo próprio `aria-label`, o grupo pelo dele, e um segundo clique no que está pressionado limpa a resposta (`value` volta a `""`). O contorno marca a resposta, porque um emoji não acompanha a cor do texto de um toggle pressionado:

```html
<ark-toggle-group id="ajudou" aria-label="Esta página ajudou?" size="sm">
  <ark-toggle value="sim" aria-label="Sim, ajudou">👍</ark-toggle>
  <ark-toggle value="nao" aria-label="Não ajudou">👎</ark-toggle>
</ark-toggle-group>
```

```css
#ajudou ark-toggle[pressed] {
  outline: 2px solid var(--ark-color-primary-ring);
  outline-offset: -2px;
}
```

```js
document.querySelector("#ajudou").addEventListener("change", (event) => {
  sendFeedback(event.detail.value); // "sim", "nao" ou ""
});
```

**Um indicador (stat)** — um `ark-card` com o rótulo como título, o número como corpo e a variação num `ark-badge`, cujo texto diz a direção para a cor nunca ser a única pista. O `heading-level` põe o rótulo no nível certo da sua página:

```html
<div class="stats">
  <ark-card heading="Requisições" heading-level="3" padding="sm">
    <p class="stat-value">1.284</p>
    <ark-badge intent="success" variant="soft" size="sm">12% a mais que na semana passada</ark-badge>
  </ark-card>
  <ark-card heading="Falhas" heading-level="3" padding="sm">
    <p class="stat-value">12</p>
    <ark-badge intent="danger" variant="soft" size="sm">3 a mais que na semana passada</ark-badge>
  </ark-card>
</div>
```

```css
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 1rem;
}

.stats ark-badge {
  justify-self: start; /* o cartão é uma grade e o esticaria */
  white-space: normal; /* um texto longo quebra em vez de sair de um cartão estreito */
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
```

Um número que muda sozinho não é falado: chame `announce()` quando ele importar.

**Carregando, vazio, sem acesso e erro** — um `<template>` para cada tela de uma consulta. O leitor de tela fala o `ark-alert` quando ele aparece, mas não o `ark-empty`, então o `show()` anuncia o título dele. O "Tentar de novo" sai da página com o foco nele, então a região recebe o foco antes:

```html
<section id="orders" aria-label="Pedidos" tabindex="-1"></section>

<template id="orders-loading">
  <ark-spinner label="Carregando os pedidos"></ark-spinner>
</template>
<template id="orders-empty">
  <ark-empty heading="Nenhum pedido ainda" description="Eles aparecem aqui depois da primeira venda."></ark-empty>
</template>
<template id="orders-denied">
  <ark-empty heading="Você não pode ver os pedidos" description="Peça acesso a um administrador."></ark-empty>
</template>
<template id="orders-failed">
  <ark-alert intent="danger" heading="Os pedidos não carregaram">
    <ark-button slot="action" size="sm" data-retry>Tentar de novo</ark-button>
    Confira a sua conexão.
  </ark-alert>
</template>
```

```js
import { announce } from "@tooark/core";

const orders = document.querySelector("#orders");

function show(state) {
  orders.replaceChildren(document.querySelector(`#orders-${state}`).content.cloneNode(true));
  const empty = orders.querySelector("ark-empty");
  if (empty) announce(empty.getAttribute("heading"));
}

async function load() {
  show("loading");
  try {
    const response = await fetch("/api/orders");
    if (response.status === 403) return show("denied");
    if (!response.ok) throw new Error(response.statusText);
    const list = await response.json();
    if (list.length === 0) show("empty");
    else orders.replaceChildren(drawOrders(list)); // o conteúdo é do seu app
  } catch {
    show("failed");
  }
}

orders.addEventListener("click", (event) => {
  if (!event.target.closest("[data-retry]")) return;
  orders.focus();
  load();
});
load();
```

O `ark-skeleton`, na forma do conteúdo, é a outra escolha para o carregamento. Uma lista de registros não precisa de nada disto: o `ark-data-view` tem `loading`, `slot="empty"` e os próprios textos de sem registros e sem resultado.

**Reordenar uma lista de campos** — um `ark-data-view` com `reorderable` é a lista, e o `cardRender` põe um campo em cada card. O arrasto, as setas na alça, o menu dela e o anúncio da posição nova já vêm com ele, e o formulário envia os valores na ordem da tela:

```html
<form>
  <ark-data-view id="steps" label="Passos" view="cards" no-view-selector reorderable lang="pt"></ark-data-view>
</form>
```

```css
#steps {
  --ark-data-view-card-min: 100%; /* um card por linha */
}
```

```js
const steps = document.querySelector("#steps");
const fields = new Map(); // um campo por passo: o card redesenhado recebe o mesmo, com o texto dele

function createField(step) {
  const field = document.createElement("ark-input");
  field.setAttribute("name", "step");
  field.value = step.text;
  field.addEventListener("input", () => {
    step.text = field.value; // no próprio registro: gravar `rows` a cada tecla redesenharia todos os cards
  });
  fields.set(step.id, field);
  return field;
}

steps.columns = [{ key: "text", label: "Passo" }]; // dá nome a cada alça
steps.cardRender = ({ row, index }) => {
  const field = fields.get(row.id) ?? createField(row);
  field.setAttribute("label", `Passo ${index + 1}`);
  return field;
};
steps.rows = [
  { id: "open", text: "Abrir a página" },
  { id: "sign-in", text: "Preencher o login" }
];
steps.addEventListener("ark-reorder", (event) => save(event.detail.rows)); // na ordem nova, com os textos digitados
```

Para acrescentar ou tirar um passo, grave `rows` com a lista nova e depois escolha para onde o foco vai.

#### Página e navegação

**"Pular para o conteúdo"** — o layout da página é seu, então o `ark-nav` não desenha link de pular. Ponha um antes do nav, como o primeiro elemento focável da página, apontando para a região principal (`tabindex="-1"` deixa a região receber o foco em todo navegador); ele fica fora da vista até receber o foco:

```html
<a class="skip-link" href="#principal">Pular para o conteúdo</a>
<ark-nav label="Principal">…</ark-nav>
<main id="principal" tabindex="-1">…</main>
```

```css
.skip-link {
  position: absolute;
  z-index: 2; /* acima do ark-nav, cujo cabeçalho usa 1 */
  inset-inline-start: 0.5rem;
  top: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  background: var(--ark-color-surface-raised);
  color: var(--ark-color-fg);
  transform: translateY(-200%);
}

.skip-link:focus-visible {
  transform: none;
  outline: 2px solid var(--ark-color-primary-ring);
}
```

**A casca de um app** — a navegação fica no lugar enquanto a página rola, o conteúdo fica ao lado dela, e o link de pular de cima vem primeiro. O componente não guarda se a navegação está recolhida, então isso fica com o seu app:

```html
<a class="skip-link" href="#main">Pular para o conteúdo</a>
<div class="shell">
  <ark-nav id="nav" label="Principal" collapsible lang="pt">…</ark-nav>
  <main id="main" tabindex="-1">…</main>
</div>
```

```css
.shell {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr); /* com 1fr puro, uma tabela larga esticaria a página */
  min-height: 100dvh;
}

.shell > ark-nav {
  position: sticky;
  top: 0;
  height: 100dvh;
}
```

```js
const nav = document.querySelector("#nav");
nav.collapsed = localStorage.getItem("nav") === "collapsed";
nav.addEventListener("ark-collapse", (event) => {
  localStorage.setItem("nav", event.detail.collapsed ? "collapsed" : "open");
});
```

No celular, a navegação aberta quase não deixa espaço para o conteúdo. Com poucos destinos, mostre-a ali como `variant="tabbar"`, fixa no pé da tela: a receita está em [No celular](#no-celular).

**Um menu de conta na navegação** — um `ark-button` com um `ark-avatar` no rodapé do `ark-nav`, e um `ark-menu` que abre para cima a partir dele. O botão tem `aria-label` porque o nome sai da tela com a navegação recolhida, e o `title` vai no avatar, já que no botão o leitor de tela diria o nome duas vezes:

```html
<ark-nav label="Principal" collapsible lang="pt">
  …
  <div slot="footer">
    <ark-button id="account" variant="ghost" full-width aria-label="Conta de Ana Silva">
      <ark-avatar name="Ana Silva" title="Ana Silva" size="sm" aria-hidden="true"></ark-avatar>
      <span class="account-name">Ana Silva</span>
    </ark-button>
    <ark-menu for="account" direction="up">
      <ark-menu-item value="profile">Perfil</ark-menu-item>
      <ark-menu-item divider></ark-menu-item>
      <ark-menu-item value="sign-out" intent="danger">Sair</ark-menu-item>
    </ark-menu>
  </div>
</ark-nav>
```

```css
#account {
  justify-content: flex-start; /* o avatar na coluna dos ícones */
  padding-inline: 0.25rem;
}

.account-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

ark-nav[collapsed] #account {
  justify-content: center;
}

ark-nav[collapsed] .account-name {
  display: none;
}
```

A escolha chega no `ark-select` do menu. Numa navbar, tire o `direction` e use `align="end"`. Com `collapsible="hidden"` o rodapé sai da tela junto com os itens, então dê à conta outro lugar também.

**Um cabeçalho de página** — a trilha, o título com uma linha de contexto e as ações. Ele vai dentro do `<main>`, onde um `<header>` não é mais um banner da página. As ações ficam ao lado do título por mais longo que seja o texto dele, e vão para baixo numa tela estreita:

```html
<header class="page-header">
  <ark-breadcrumb lang="pt">
    <ark-breadcrumb-item href="/projects">Projetos</ark-breadcrumb-item>
    <ark-breadcrumb-item>Ambientes</ark-breadcrumb-item>
  </ark-breadcrumb>
  <div class="page-header-row">
    <div class="page-header-title">
      <h1>Ambientes</h1>
      <p>Onde os testes rodam.</p>
    </div>
    <div class="page-header-actions">
      <ark-button variant="outline">Importar</ark-button>
      <ark-button intent="primary">Novo ambiente</ark-button>
    </div>
  </div>
</header>
```

```css
.page-header {
  display: grid;
  gap: 0.5rem;
}

.page-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
}

.page-header-title {
  flex: 1 1 18rem;
  min-width: 0;
}

.page-header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ark-color-fg);
  overflow-wrap: anywhere;
}

.page-header p {
  margin: 0.25rem 0 0;
  color: var(--ark-color-fg-muted);
}

/* um link de voltar no lugar da trilha: a grade o esticaria */
.page-header > ark-button {
  justify-self: start;
}
```

Para um link de voltar, use `<ark-button variant="ghost" href="/projects">Voltar para Projetos</ark-button>`: o texto diz aonde ele leva.

**Quando a rota muda** — um app de página única troca a tela sem carregar uma página: o leitor de tela não diz nada, e o foco fica no link ou cai no `<body>`. Leve-o ao título da tela nova, que então é lido, sem precisar de `announce()`. Chame `routeChanged()` depois que o seu roteador desenhar a tela:

```html
<main>
  <h1 tabindex="-1">Pedidos</h1>
  …
</main>
```

```js
let current = location.pathname;

function routeChanged() {
  if (location.pathname === current) return; // a primeira carga e uma busca nova na URL não movem nada
  current = location.pathname;
  // um instante depois: um diálogo que fecha junto com a rota devolve antes o foco a quem o abriu
  setTimeout(() => document.querySelector("main h1").focus());
}
```

Com abas que são rotas (a próxima receita), compare o caminho sem a aba, ou cada seta do teclado tira o foco da faixa. Feche um diálogo antes de a rota mudar ou no mesmo passo: um que fecha depois leva o foco de volta a quem o abriu.

**Abas que são rotas** — um `ark-tab-panel` só basta, porque um roteador desenha uma rota por vez. Quem trata o `change` devolve a aba da rota atual antes de navegar, então o conteúdo fica na tela enquanto uma rota lenta carrega, e quando a navegação é recusada. `router` e `view(path)`, que devolve o conteúdo de uma rota, são do seu app:

```html
<ark-tabs id="sections" label="Administração">
  <ark-tab value="users">Usuários</ark-tab>
  <ark-tab value="groups">Grupos</ark-tab>
</ark-tabs>
<ark-tab-panel id="outlet"></ark-tab-panel>
```

```js
const tabs = document.querySelector("#sections");
const outlet = document.querySelector("#outlet");
const section = () => router.pathname.split("/")[1]; // "/groups/42" ainda é a aba "groups"

function render() {
  outlet.replaceChildren(view(router.pathname)); // o conteúdo antes do value
  tabs.value = section();
  outlet.value = section();
}

tabs.addEventListener("change", (event) => {
  tabs.value = section(); // a aba só muda quando a rota muda
  router.navigate(`/${event.detail.value}`);
});

router.subscribe(render); // a cada mudança de rota
render();
```

Numa rota que não é de nenhuma aba, tire a faixa da página e mostre o conteúdo fora do `ark-tab-panel`, que fica escondido sem uma aba. Cada seta do teclado navega: quando cada aba é uma página, um `<ark-nav variant="navbar">` com links é uma escolha melhor.

**Lembrar a aba escolhida** — nenhum componente grava no armazenamento do navegador. `value` e `change` são tudo de que o seu app precisa para isso:

```html
<ark-tabs id="lesson-tabs" label="Aula">
  <ark-tab value="summary">Resumo</ark-tab>
  <ark-tab value="video">Vídeo</ark-tab>
</ark-tabs>
<ark-tab-panel value="summary">…</ark-tab-panel>
<ark-tab-panel value="video">…</ark-tab-panel>
```

```js
const tabs = document.querySelector("#lesson-tabs");
const saved = localStorage.getItem("lesson-tab");
// uma aba gravada que não existe mais deixaria a página sem painel
if (saved && tabs.querySelector(`ark-tab[value="${CSS.escape(saved)}"]`)) tabs.value = saved;
tabs.addEventListener("change", (event) => localStorage.setItem("lesson-tab", event.detail.value));
```

Gravar `value` não dispara `change`, então o mesmo tratamento pode manter várias faixas na mesma aba. Um navegador que bloqueia o armazenamento lança um erro no `localStorage`: ponha as chamadas num `try` quando isso importar.

#### No celular

**A página e as bordas da tela** — a tag `viewport` desenha a página na largura do celular; não ponha limite ao zoom nela. O `viewport-fit=cover` é só para o app que ocupa a tela inteira, como um instalado num iPhone: a página passa então por baixo do recorte da câmera e da barra de início, e quatro variáveis dizem aos componentes quanto de cada borda eles tomam. Um diálogo ou uma gaveta mantém fora dali o título, o conteúdo e os botões, e também a barra de abas, os toasts, os menus e as listas; os fundos continuam chegando à borda:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

```css
:root {
  --ark-safe-area-top: env(safe-area-inset-top);
  --ark-safe-area-right: env(safe-area-inset-right);
  --ark-safe-area-bottom: env(safe-area-inset-bottom);
  --ark-safe-area-left: env(safe-area-inset-left);
}

body {
  overflow-wrap: break-word; /* um e-mail longo quebra em vez de alargar a página */
}
```

Sem as variáveis, nada muda. O que a sua página põe numa borda também as lê, como na próxima receita.

**Uma barra de abas no pé da tela** — numa tela larga, a casca do app, acima, mantém a coluna dela; numa estreita, um segundo nav, o `tabbar`, toma o lugar. O que o `display: none` esconde também sai da ordem do Tab e do leitor de tela, então só existe um dos dois por vez:

```html
<div class="shell">
  <ark-nav label="Principal" collapsible lang="pt">…</ark-nav>
  <main id="main" tabindex="-1">…</main>
</div>
<ark-nav class="tab-bar" variant="tabbar" label="Principal">…</ark-nav>
```

```css
.shell {
  /* no app que ocupa a tela inteira: a coluna fora do recorte, também com o celular deitado */
  padding: var(--ark-safe-area-top) var(--ark-safe-area-right) 0 var(--ark-safe-area-left);
}

.shell > ark-nav {
  top: var(--ark-safe-area-top);
  height: calc(100dvh - var(--ark-safe-area-top) - var(--ark-safe-area-bottom));
}

.tab-bar {
  display: none;
}

@media (max-width: 47.99rem) {
  .shell {
    display: block;
  }

  .shell > ark-nav {
    display: none;
  }

  .tab-bar {
    display: flex;
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    z-index: 1;
  }

  #main {
    padding-bottom: calc(5rem + var(--ark-safe-area-bottom)); /* o fim da página para acima da barra */
  }
}
```

Escreva o `value` da página atual nos dois.

**Filtros numa gaveta de baixo** — uma pergunta ou um formulário longo cabe no celular no `ark-dialog` padrão: o meio rola, e o título e os botões ficam à vista. Os filtros ficam mais perto do polegar numa gaveta que vem de baixo. Com `height: auto` ela tem a altura do conteúdo, e a partir de 85% da tela o meio rola; o `close-on-back` deixa o Voltar do Android fechá-la:

```html
<ark-button id="open-filters" variant="outline">Filtros</ark-button>
<ark-drawer id="filters" side="bottom" label="Filtros" close-on-back lang="pt">
  <ark-radio-group label="Situação" name="status" value="all">
    <ark-radio value="all">Todos</ark-radio>
    <ark-radio value="open">Em aberto</ark-radio>
    <ark-radio value="late">Atrasados</ark-radio>
  </ark-radio-group>
  <div slot="footer">
    <ark-button intent="primary">Ver os pedidos</ark-button>
  </div>
</ark-drawer>
```

```css
#filters {
  height: auto;
  max-height: 85dvh;
}
```

```js
const filters = document.querySelector("#filters");
document.querySelector("#open-filters").addEventListener("click", () => filters.show());
```

**Um menu só para todas as linhas** — numa lista longa, um `ark-menu` por linha deixa cada redesenho mais lento. Um só basta: ele vai para o botão que foi tocado, e o `for` dele diz de qual linha é:

```html
<ark-data-view id="orders" label="Pedidos" no-view-selector lang="pt"></ark-data-view>
<ark-menu id="order-menu">
  <ark-menu-item value="edit">Editar</ark-menu-item>
  <ark-menu-item value="delete" intent="danger">Excluir</ark-menu-item>
</ark-menu>
```

```js
const orders = document.querySelector("#orders");
const menu = document.querySelector("#order-menu");

function menuButton({ row }) {
  const button = document.createElement("ark-button");
  button.id = `order-${row.id}`;
  button.setAttribute("variant", "ghost");
  button.setAttribute("aria-label", `Ações do ${row.name}`);
  button.textContent = "⋯";
  button.addEventListener("click", () => {
    if (menu.getAttribute("for") === button.id) return; // o menu já responde a este
    menu.setAttribute("for", button.id);
    menu.show();
  });
  return button;
}

orders.columns = [
  { key: "name", label: "Pedido", cardRole: "title" },
  { key: "actions", label: "Ações", cardLabel: false, render: menuButton }
];
orders.rows = [
  { id: 1042, name: "Pedido 1042" },
  { id: 1043, name: "Pedido 1043" }
];
menu.addEventListener("ark-select", (event) => {
  const id = Number(menu.getAttribute("for").replace("order-", ""));
  runAction(event.detail.value, id); // do seu app
});
```

Quando a lista se redesenha, o menu acha o botão novo pelo `id`.

**Alvos para o dedo** — um botão ou um campo tem 36 px de altura no tamanho padrão, que serve ao mouse. Para o dedo, o costume é 44 px: `size="lg"` em botões e campos, `variant="card"` no `ark-checkbox` e no `ark-radio`. Para deixar os atributos como estão, esta regra faz a troca só onde o ponteiro principal é um dedo:

```css
@media (pointer: coarse) {
  :root {
    --ark-size-md: 2.75rem;
  }

  :is(ark-checkbox, ark-radio, ark-switch):not([aria-label]) {
    padding-block: 0.75rem; /* o espaço novo também recebe o toque */
  }
}
```

O `:not()` deixa de fora a caixa sem rótulo visível: com ela, toda linha de um `ark-data-view` com seleção cresceria. O slider, os seletores de cor e de forma e os botões dentro de um campo ficam como estão.

#### Formulários e exercícios

**Envio assim que o arquivo é escolhido** — com `transient`, o `ark-file-input` entrega os arquivos e volta vazio, então a lista de envios, o progresso e o que o formulário envia são seus. Cada envio ganha um `ark-progress` e, quando termina, um campo oculto com o id que o seu servidor respondeu:

```html
<ark-file-input
  id="picker"
  label="Evidências"
  lang="pt"
  multiple
  transient
  accept=".png,.pdf"
  strict-accept
  max-size="5000000"
></ark-file-input>
<ul id="uploads" aria-label="Envios"></ul>
```

```js
import { announce } from "@tooark/core";

const picker = document.querySelector("#picker");
const uploads = document.querySelector("#uploads");

// A sua regra: o motivo da recusa de um arquivo, ou "" quando ele serve.
const refuse = (file) => (file.name.includes(" ") ? `${file.name}: o nome não pode ter espaços.` : "");

picker.addEventListener("ark-reject", () => picker.removeAttribute("error-message"));
picker.addEventListener("change", async (event) => {
  const files = event.detail.files;
  const accepted = files.filter((file) => !refuse(file));
  const problems = files.map(refuse).filter(Boolean).join(" ");
  if (problems) {
    picker.setAttribute("error-message", problems);
    announce(problems, "assertive"); // gravar o error-message não fala sozinho
  } else {
    picker.removeAttribute("error-message");
  }
  if (accepted.length === 0) return;
  const sent = (await Promise.all(accepted.map(send))).filter(Boolean).length;
  announce(`${sent} de ${accepted.length} arquivos enviados`); // um aviso por escolha: dois seguidos se apagam
});

async function send(file) {
  const item = document.createElement("li");
  const progress = document.createElement("ark-progress");
  progress.setAttribute("label", `Envio de ${file.name}`);
  progress.setAttribute("show-value", "");
  item.append(file.name, progress);
  uploads.append(item);
  try {
    const { id } = await uploadFile(file, (percent) => {
      progress.value = percent;
    });
    const field = document.createElement("input"); // o formulário leva o id, não o arquivo
    field.type = "hidden";
    field.name = "evidence";
    field.value = id;
    item.append(field);
    return true;
  } catch {
    progress.replaceWith(" não foi enviado");
    return false;
  }
}

// XMLHttpRequest porque o fetch não informa o progresso de um envio.
function uploadFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.upload.addEventListener("progress", (event) => onProgress(Math.round((100 * event.loaded) / event.total)));
    request.addEventListener("load", () => {
      if (request.status < 400) resolve(JSON.parse(request.responseText));
      else reject(new Error("upload"));
    });
    request.addEventListener("error", () => reject(new Error("upload")));
    request.open("POST", "/api/evidence");
    const body = new FormData();
    body.append("file", file);
    request.send(body);
  });
}
```

Deixe `name` e `required` fora deste campo: ele sempre volta vazio, então com `name` o formulário enviaria um arquivo vazio, e com `required` ele nunca seria válido. E segure o botão de salvar até todos os envios terminarem, porque só esses têm o campo oculto no formulário.

**Imagens para escolher** — um `ark-radio-group` para uma resposta, ou um `role="group"` de `ark-checkbox` para várias. Cada opção é um cartão cujo conteúdo é uma imagem decorativa (`alt=""`), então o nome vem do `aria-label`:

```html
<ark-radio-group class="avatars" variant="card" aria-label="Avatar" name="avatar" value="fox">
  <ark-radio value="fox" aria-label="Raposa"><img src="/avatars/fox.svg" alt="" width="64" height="64" /></ark-radio>
  <ark-radio value="owl" aria-label="Coruja"><img src="/avatars/owl.svg" alt="" width="64" height="64" /></ark-radio>
</ark-radio-group>

<div class="avatars" role="group" aria-label="Avatares">
  <ark-checkbox variant="card" name="avatars" value="fox" aria-label="Raposa" checked>
    <img src="/avatars/fox.svg" alt="" width="64" height="64" />
  </ark-checkbox>
  <ark-checkbox variant="card" name="avatars" value="owl" aria-label="Coruja">
    <img src="/avatars/owl.svg" alt="" width="64" height="64" />
  </ark-checkbox>
</div>
```

```css
.avatars {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
  gap: 1rem;
  align-items: stretch; /* cartões da mesma linha com a mesma altura */
}

/* só com label, helper ou error-message no ark-radio-group */
.avatars > :is([data-ark="radio-group-label"], [data-ark="radio-group-helper"], [data-ark="radio-group-error"]) {
  grid-column: 1 / -1;
}

/* opcional: sem a caixa, o próprio cartão mostra a escolha */
.avatars :is(ark-radio, ark-checkbox) {
  position: relative;
  justify-content: center;
}

.avatars :is([data-ark="radio"], [data-ark="checkbox"]) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.avatars :is(ark-radio, ark-checkbox)[checked] {
  border-width: 3px;
  padding: calc(0.75rem - 2px);
}

.avatars :is(ark-radio, ark-checkbox):has(:focus-visible) {
  outline: 2px solid var(--ark-color-primary-ring);
  outline-offset: 2px;
}
```

As setas andam pelas opções uma a uma, como nos rádios nativos, e não por linha e coluna da grade. Um cartão não pode ser opção e link ao mesmo tempo.

**Corrigir uma resposta e travar** — o gabarito fica no seu app. `correct` diz qual é a certa num `helper`, então a cor nunca é a única pista, e `lock` impede a mudança com as opções ainda focáveis e legíveis:

```html
<form class="quiz">
  <ark-radio-group name="answer" label="O que torna uma subnet pública?" variant="card">
    <ark-radio value="a">Marcar public ao criar a subnet</ark-radio>
    <ark-radio value="b">Uma rota para o internet gateway na route table</ark-radio>
    <ark-radio value="c">Um security group aberto</ark-radio>
  </ark-radio-group>
</form>
```

```css
.quiz :is(ark-radio, ark-checkbox) {
  width: 100%;
}

.quiz [data-result] {
  cursor: default;
}

.quiz [data-result="right"] {
  border-color: var(--ark-color-success);
  background-color: var(--ark-color-success-soft);
  --ark-color-fg-muted: var(--ark-color-success-soft-fg);
  --ark-color-fg-soft: var(--ark-color-success-soft-fg);
}

.quiz [data-result="wrong"] {
  border-color: var(--ark-color-danger);
  background-color: var(--ark-color-danger-soft);
  --ark-color-fg-muted: var(--ark-color-danger-soft-fg);
  --ark-color-fg-soft: var(--ark-color-danger-soft-fg);
}
```

```js
import { announce } from "@tooark/core";

const OPTIONS = "ark-radio, ark-checkbox";

function correct(group, answers) {
  for (const option of group.querySelectorAll(OPTIONS)) {
    const right = answers.includes(option.value);
    if (!right && !option.checked) continue;
    option.dataset.result = right ? "right" : "wrong";
    option.setAttribute("helper", right ? "Correta" : "Incorreta");
  }
}

function lock(group) {
  const options = [...group.querySelectorAll(OPTIONS)];
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  const stop = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  // aria-readonly vale no radiogroup e em cada checkbox, não num fieldset
  const targets = group.matches("ark-radio-group") ? [group] : group.querySelectorAll("[role=checkbox]");
  for (const target of targets) target.setAttribute("aria-readonly", "true");
  group.addEventListener("click", stop, true);
  group.addEventListener(
    "keydown",
    (event) => {
      const radio = event.target.closest("ark-radio");
      if (!radio || !step[event.key]) return;
      stop(event); // as setas só movem o foco
      options[(options.indexOf(radio) + step[event.key] + options.length) % options.length].focus();
    },
    true
  );
}

// ao conferir a resposta:
const group = document.querySelector(".quiz ark-radio-group");
correct(group, ["b"]);
lock(group);
announce("Incorreta. É a route table que decide.");
```

Com mais de uma resposta certa, o grupo é um `<fieldset>` de `ark-checkbox variant="card"` (a próxima receita) dentro do mesmo formulário, `answers` traz todos os valores certos, e as duas funções ficam como estão.

**Um grupo de caixas** — um `<fieldset>` nativo é o grupo: a legenda dá o nome, e a dica e o erro descrevem. Este aceita no máximo duas respostas:

```html
<fieldset class="boxes" aria-describedby="right-hint right-error">
  <legend>Respostas certas</legend>
  <ark-checkbox name="right" value="a" label="Marcar public ao criar"></ark-checkbox>
  <ark-checkbox name="right" value="b" label="Rota para o internet gateway"></ark-checkbox>
  <ark-checkbox name="right" value="c" label="IP público automático"></ark-checkbox>
  <p id="right-hint">Marque até duas.</p>
  <p id="right-error" class="error"></p>
</fieldset>
```

```css
.boxes {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

.boxes legend {
  padding: 0;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.boxes p {
  margin: 0;
  font-size: 0.75rem;
  color: var(--ark-color-fg-muted);
}

.boxes .error {
  color: var(--ark-color-danger);
}
```

```js
import { announce } from "@tooark/core";

const boxes = document.querySelector(".boxes");
const error = boxes.querySelector(".error");

boxes.addEventListener("change", (event) => {
  const checked = [...boxes.querySelectorAll("ark-checkbox")].filter((box) => box.checked);
  const over = checked.length > 2;
  if (over) event.target.checked = false;
  error.textContent = over ? "No máximo duas respostas." : "";
  if (over) announce(error.textContent, "assertive");
});
```

Deixe o parágrafo do erro vazio, e não `hidden`. Para exigir ao menos uma resposta, confira no `submit`, escreva e anuncie o erro e leve o foco à primeira caixa.

**Completar o código** — um `ark-code-block` com uma marca numerada para cada lacuna, e um `ark-input` por lacuna abaixo dele. O que se digita entra no lugar da marca:

```html
<ark-code-block id="snippet" language="hcl" filename="vpc.tf" line-numbers wrap></ark-code-block>
<form id="blanks">
  <ark-input name="blank1" label="Lacuna 1 (linha 2)" size="sm"></ark-input>
  <ark-input name="blank2" label="Lacuna 2 (linha 5)" size="sm"></ark-input>
  <ark-button type="submit">Conferir</ark-button>
</form>
```

```css
#blanks {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  margin-top: 1rem;
}
```

```js
import { announce } from "@tooark/core";

const template = `resource "aws_subnet" "public" {
  vpc_id                  = ___1
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "us-east-1a"
  map_public_ip_on_launch = ___2
}`;
const answers = ["aws_vpc.main.id", "true"];
const block = document.querySelector("#snippet");
const form = document.querySelector("#blanks");
const fields = [...form.querySelectorAll("ark-input")];

function draw() {
  // uma função no replace(), porque "$&" ou "$$" numa resposta passada como texto seria lido como comando
  block.code = template.replace(/___(\d+)/g, (mark, number) => fields[number - 1].value || mark);
}

block.highlight = (code) =>
  [...code.matchAll(/___\d+/g)].map((mark) => ({
    from: mark.index,
    to: mark.index + mark[0].length,
    type: "invalid"
  }));
draw();
form.addEventListener("input", draw);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const wrong = fields.filter((field, index) => field.value.trim() !== answers[index]);
  for (const field of fields) {
    if (wrong.includes(field)) field.setAttribute("error-message", "Não é esse o valor.");
    else field.removeAttribute("error-message");
  }
  announce(`${fields.length - wrong.length} de ${fields.length} lacunas certas.`);
  wrong[0]?.focus();
});
```

### Renderização no servidor

Os elementos precisam de um navegador: `customElements` não existe no servidor. Importar qualquer pacote `@tooark/*` lá é seguro (fora do navegador os elementos estendem uma classe base vazia e `registerTooark*()` não faz nada; o CI confere com `pnpm check:ssr`). Renderize a marcação normalmente (uma tag `ark-*` não registrada é HTML inerte, e os filhos em light DOM continuam lá para SEO e para a primeira pintura) e registre no cliente, depois que o seu framework assumiu o HTML do servidor (hidratação): um elemento acrescenta os próprios nós ao host, e um framework que ainda vai comparar esse host com o template dele os remove ou redesenha a página. Os wrappers já esperam por isso, e o README de cada pacote diz o que fazer com as partes da página que hidratam depois (`<ArkDeferHydration>` no React e no Vue). Com tags cruas, escreva o atributo `defer-hydration` no host, no HTML do servidor: com ele um elemento do `@tooark/web-components` não monta nada, mesmo já registrado, até você tirar o atributo. Inclua o `styles.css` na página renderizada no servidor para os hosts terem a caixa antes da hidratação. O que só existe no navegador (gráficos, editores) renderiza depois de montar; dê um `min-height` ao host se o deslocamento de layout importar.

### Notas para integrações com frameworks

O React 18 escreve atributos nos custom elements, o React 19 escreve a propriedade quando o elemento a tem, então um booleano que o wrapper passa como `""` (presente) ou omite chega ao elemento dos dois jeitos: todo setter booleano (`disabled`, `open`, `checked`, …) aceita `true`/`""` como ligado e `false`/`"false"`/`null`/`undefined` como desligado (`coerceBooleanAttr` do `@tooark/core`, se você escrever elementos seus). Uma prop que volta a `undefined` não deixa rastro, como numa tag nativa: em todo `ark-*`, `title`, `lang`, `dir`, `id`, `slot`, `translate`, `tabIndex` e as outras propriedades globais do HTML removem o atributo quando recebem `undefined` ou `null`, onde o React 19 deixaria a palavra "undefined" na dica, ou um cartão na ordem do Tab. Um controle que grava o próprio `tabindex` (botão, toggle, aba, item de menu, item de navegação) volta a ter o dele. Escrito na tag, um atributo booleano segue o HTML: a presença o liga, então `disabled="false"` desabilita; deixe o atributo de fora. Os que `"false"` desliga são `show-dots` e `show-arrows` (carrossel), `close-button` (toaster), `checked` (item de menu e item de árvore), `collapsible` (navegação), `auto-resize` (gráfico), `line-numbers`, `fold`, `tab-indent` e `autocomplete` (editor de código), `editable` e `toolbar` (editor de texto rico).

Todo elemento `ark-*`, de qualquer pacote, também aceita propriedades JS atribuídas antes do seu `registerTooark*()`: o JavaScript direto, o Angular (`[rows]`) e o modificador `.prop` do Vue as deixam no nó, e o elemento as reaplica pelos setters quando faz o upgrade. O React e o binding comum do Vue gravam texto numa tag que ainda não foi registrada, então uma lista, um objeto ou uma função se perde, e no Vue `:open="false"` abre o diálogo. Neles, registre antes de montar o app (`registerTooarkComponents()` antes de `createRoot().render()` ou de `app.mount()`), ou use o que vale em qualquer ordem, também numa página renderizada no servidor: `.prop` no Vue e, no React, texto JSON nos atributos que o aceitam (veja [React](packages/react/README.pt-BR.md#️-configuração) e [Vue](packages/vue/README.pt-BR.md#️-configuração)). Um overlay aberto por uma propriedade atribuída cedo, ou por um atributo `open` no HTML do servidor registrado depois, abre no `connectedCallback` com o `ark-open` num microtask, como um criado aberto.

Os eventos borbulham, então numa tag crua um listener também ouve os elementos de dentro: o `change` de um `ark-select` no rótulo de um `ark-checkbox`, ou de um `ark-switch` em `slot="actions"` do `ark-tabs`, chega ao listener do checkbox ou das abas com o `detail` do controle de dentro. Compare `event.target` com o elemento em que você escuta. Os wrappers React, Vue e Angular já fazem isso: `onChange`, `onSelect`, `onOpen` e `onClose` vêm só do elemento do wrapper, uma vez por ação, também enquanto um `<Suspense>` do React esconde a tela. Dois tipos de evento passam de propósito: o `input` e o `change` nativos do `ArkInput` e do `ArkTextarea`, que são os do campo, e o `ark-navigate` no `ArkNav`, que vem de todo item e link dentro da barra.

O texto dos filhos pode mudar à vontade. O React troca um filho único de texto por `textContent` quando o elemento tem outros filhos, e um template Vue com uma interpolação única numa tag crua faz o mesmo, o que tira todos os filhos de uma vez, inclusive os nós do próprio elemento. Os elementos que recebem texto como conteúdo (`ark-badge`, `ark-button`, `ark-checkbox`, `ark-radio`, `ark-switch`, `ark-dialog`, `ark-drawer`, `ark-alert`, `ark-card`, `ark-empty`, `ark-nav-item`, `ark-menu-item`, `ark-tab` e os itens do accordion e do breadcrumb) devolvem os próprios nós, os mesmos nós, com o foco se um deles o tinha; os wrappers React também passam um texto solto como lista de um item, então o React atualiza o nó de texto no lugar e nada sai do host. No `ark-nav-item` prefira o `label` ao texto solto: num nav recolhido a ícones, o componente esconde o `label` e o mostra como `title` do item, enquanto o texto solto continua à vista, cortado pela largura da coluna. Um elemento cujo conteúdo são outros elementos devolve os próprios nós do mesmo jeito quando você troca todos os filhos de uma vez (`replaceChildren()`, `innerHTML`): `ark-command-palette`, `ark-nav`, `ark-nav-group`, `ark-menu-group`, `ark-radio-group`, `ark-stepper`, `ark-carousel`, `ark-tree-item`, `ark-tooltip` e, com os slots deles, `ark-input` e `ark-progress`. Os outros elementos que desenham todo o conteúdo (os demais campos, os seletores, o calendário, o scheduler, o data view, a paginação, o spinner, o toaster) não recebem texto solto: gravar `textContent` neles apaga o que desenharam.

Copie o HTML que você escreveu, e não um elemento que já está na página. O elemento desenha as próprias partes uma vez, quando entra na página pela primeira vez, e uma cópia feita depois disso (`cloneNode(true)`, `outerHTML`) leva as partes desenhadas e desenha as suas ao lado: duas caixas num checkbox, dois campos num input e, num formulário, o valor enviado duas vezes. Guarde o original num `<template>`, cujo `content` é o seu HTML ainda sem nada desenhado, ou crie o elemento de novo e grave os atributos dele.

Os elementos que mostram texto aceitam `lang`: `en`, `pt`, `es` ou `custom`. O `locale-json` (um JSON com as chaves de `ArkLocale`: textos, as listas de meses e de dias da semana inteiras e o `firstDayOfWeek`, de `0`, domingo, a `6`) troca chave a chave por cima de qualquer idioma: do idioma do `lang` (assim o host fica com uma tag de idioma válida, `lang="pt" locale-json='{"close":"Sair"}'`), do inglês com `custom` e, sem `lang`, do padrão de `setArkLocale()`. Chave desconhecida, texto vazio, valor em outro formato e JSON inválido são ignorados. Uma tag com região, como o `<html lang>` ou o `navigator.language` a entregam (`pt-BR`, `es-419`, `en_US`, em qualquer caixa), usa a tabela do idioma base; um idioma sem tabela cai no inglês. As props dos wrappers continuam tipadas como `ArkLang` (`en | pt | es | custom`).

Para definir o idioma uma vez para o app todo, em vez de um `lang` em cada elemento, chame `setArkLocale(lang, localeJson?)` do `@tooark/core` (os pacotes React, Vue e Angular o reexportam ao lado do `toast`): todo componente sem `lang` próprio passa a usá-lo, os já montados se redesenham na hora (um que estava fora do DOM durante a troca se redesenha ao voltar) e o `lang` do próprio elemento continua valendo. Aceita a tag como o seu app a tem (`setArkLocale(navigator.language)`, `"pt-BR"`), `custom` com as suas strings em objeto ou JSON (JSON inválido lança na chamada) e `null` para voltar ao inglês; o editor do `@tooark/wysiwyg` também segue. `getArkLocale()` lê e `observeArkLocale(onChange)` acompanha (devolve a função que para). É opt-in: sem a chamada nada muda, e o `<html lang>` nunca é lido. Leitores de tela escolhem a pronúncia pelo `lang` que a página ou um ancestral declara, então mantenha o `<html lang>` no mesmo idioma que você passa.

A biblioteca traduz só os próprios textos. As mensagens do seu app ficam no catálogo que você escolher, e uma função troca os dois juntos:

```ts
import { setArkLocale } from "@tooark/core";

// Chame também uma vez ao iniciar: até a primeira chamada os componentes ficam em inglês.
export function setAppLanguage(lang: string): void {
  catalog.use(lang); // o catálogo do seu app
  setArkLocale(lang); // todo ark-* sem `lang` próprio, inclusive os já montados
  document.documentElement.lang = lang; // os leitores de tela escolhem a pronúncia por ele
}
```

Guarde o idioma atual no seu app, e não no `getArkLocale()`: ele responde `en` até alguém chamar `setArkLocale()`, e `custom` quando foi isso que a chamada recebeu.

#### Ícones

A biblioteca não traz ícones. Um SVG, ou um componente de ícone do seu app, entra como filho ou num slot, com `aria-hidden="true"` quando só enfeita. Quem dá o tamanho depende do lugar:

- `slot="icon"` do `ark-alert` e do `ark-nav-item`: o componente, 20 px seja qual for o do ícone.
- `slot="icon"` do `ark-empty`: o componente, 40 px, para um SVG dentro de outro elemento (`<span slot="icon">`). Um SVG que leva o `slot` nele mesmo traz o próprio tamanho.
- `slot="icon"` do `ark-timeline-item`: o ícone, até `1.25rem`, a largura da coluna.
- `slot="icon"` do `ark-tree-item`: o seu CSS, com `width: var(--ark-tree-icon-size)`.
- Um filho de `ark-button`, `ark-badge`, `ark-tab`, `ark-toggle`, `ark-breadcrumb-item`, `ark-menu-item` ou `ark-command-item`, e o `slot="prefix"` do `ark-input`: o ícone, e `1em` serve em todos. Só com o `viewBox`, um SVG some em alguns deles e transborda em outros.

```html
<ark-button>
  <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true">…</svg>
  Salvar
</ark-button>

<ark-empty heading="Nada aqui">
  <span slot="icon"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg></span>
</ark-empty>
```

Os componentes de ícone costumam desenhar com 24 px, o que deixa um botão `md` 2 px mais alto: passe um tamanho a eles.

```tsx
<ArkNavItem href="/ajustes" label="Ajustes">
  <Settings slot="icon" aria-hidden="true" />
</ArkNavItem>

<ArkButton iconOnly aria-label="Salvar">
  <Save size={16} aria-hidden="true" />
</ArkButton>
```

#### Dentro de um shadow root

Os elementos `ark-*` são feitos para o DOM comum da página, e não para o shadow root de outro componente, que é onde o Lit desenha por padrão e o Stencil quando pedido. A folha de estilo da página não chega ali dentro. Mesmo com o `styles.css` adotado também pela raiz, a biblioteca toma o que acontece dentro dela por algo de fora dos painéis: um clique num campo fecha o `ark-dialog` e o `ark-drawer`, um clique num comando fecha o `ark-command-palette` sem executá-lo, e um clique segurado por um instante numa opção ou num dia fecha o `ark-combobox` e o `ark-datepicker` sem escolher nada.

Desenhe-os no DOM comum: no Lit, `createRenderRoot() { return this; }`; no Stencil, um componente sem `shadow: true`. Se o shadow root precisa ficar, carregue o `styles.css` no documento e adote-o também na raiz, e deixe fora dela o diálogo, a gaveta, a paleta, o combobox, o datepicker, e também o editor e o viewer wysiwyg e o diagrama, cujo CSS vai para o `<head>` da página.

### Tema e design tokens

Toda cor usada pelos componentes é um token semântico com valor claro e escuro (`light-dark()`), então o tema é CSS puro:

- **Tema**: por padrão os componentes herdam o `color-scheme` da página, como os controles nativos: uma página clara recebe componentes claros mesmo num sistema escuro, e um app que declara `:root { color-scheme: light dark }` segue o sistema. `theme="light"` ou `theme="dark"` num elemento força um lado para ele e seus descendentes. Ele troca as cores e não pinta o fundo: numa página do outro lado, o que o elemento desenha fora de uma caixa própria (o rótulo de um campo, o texto de um checkbox, o anel de foco de um botão) perde o contraste. Para uma área do outro lado, ponha a superfície no container, sem `theme` nos elementos de dentro: `color-scheme: dark; background: var(--ark-color-surface); color: var(--ark-color-fg)`. Um `ark-card theme="dark"` já faz isso. Não há JavaScript envolvido.
- **Marca**: sobrescreva os tokens no seu CSS. Dentro da folha de estilo dos componentes eles têm o prefixo `ark`. Dê os sete papéis de um intent juntos, porque os que você deixar de fora ficam na cor da biblioteca, e dê ao `-fg` um valor por lado: o lado escuro de um primário é uma cor clara, em que o texto branco não se lê:

```css
:root {
  --ark-color-primary: light-dark(oklch(45% 0.2 264), oklch(80% 0.15 264));
  --ark-color-primary-fg: light-dark(#fff, oklch(12.9% 0.042 264.695));
  --ark-color-primary-hover: light-dark(oklch(40% 0.2 264), oklch(85% 0.15 264));
  --ark-color-primary-soft: light-dark(oklch(97% 0.02 264), oklch(30% 0.08 264));
  --ark-color-primary-soft-fg: light-dark(oklch(45% 0.2 264), oklch(85% 0.12 264));
  --ark-color-primary-border: light-dark(oklch(60% 0.2 264), oklch(70% 0.15 264));
  --ark-color-primary-ring: light-dark(oklch(60% 0.2 264), oklch(70% 0.15 264));
}
```

Os sete também podem sair de duas cores da sua marca, uma por lado:

```css
:root {
  --brand: #1d4ed8; /* 4,5:1 ou mais com branco */
  --brand-dark: #93c5fd; /* 4,5:1 ou mais com a surface escura */
  --ark-color-primary: light-dark(var(--brand), var(--brand-dark));
  --ark-color-primary-fg: light-dark(#fff, oklch(12.9% 0.042 264.695));
  --ark-color-primary-hover: light-dark(
    color-mix(in oklab, var(--brand) 85%, black),
    color-mix(in oklab, var(--brand-dark) 85%, white)
  );
  --ark-color-primary-soft: light-dark(
    color-mix(in oklab, var(--brand) 8%, white),
    color-mix(in oklab, var(--brand-dark) 18%, transparent)
  );
  --ark-color-primary-soft-fg: light-dark(
    color-mix(in oklab, var(--brand) 85%, black),
    color-mix(in oklab, var(--brand-dark) 60%, white)
  );
  --ark-color-primary-border: light-dark(var(--brand), var(--brand-dark));
  --ark-color-primary-ring: light-dark(var(--brand), var(--brand-dark));
}
```

Esses dois contrastes são o que você precisa conferir; com os dois cumpridos, os outros papéis também passam. Declare as duas variáveis, sempre: sem uma delas o `light-dark()` inteiro fica inválido e a cor se perde nos dois lados. Os tokens as leem onde são declarados, em `:root`, então trocar só `--brand` numa parte da página não muda nada ali: redeclare nela os `--ark-color-*`. Uma marca que só passa com texto escuro no lado claro, como um amarelo, não cabe nesta receita e pede os sete papéis escritos à mão.

Cada intent (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`) tem `<intent>`, `-fg`, `-hover`, `-soft`, `-soft-fg`, `-border` e `-ring`; as superfícies neutras são `surface`, `surface-muted`, `surface-strong`, `surface-raised`, `fg`, `fg-soft`, `fg-muted`, `fg-faint`, `fg-placeholder`, `border`, `border-strong`, `muted` e `ring`. A lista completa com o papel de cada um está em [tokens.css](packages/tokens/tokens.css). Os anéis de foco (`-ring` de cada intent e `ring`) têm contraste de pelo menos 3:1 com `surface` e `surface-muted` nos dois lados (WCAG 1.4.11); mantenha isso ao sobrescrevê-los para a sua marca.

Mais duas escalas são compartilhadas pelos controles de formulário:

- **`size`** (`xs`/`sm`/`md`/`lg`/`xl`) mapeia para os tokens `--ark-size-*` (1.5 / 1.75 / 2.25 / 2.75 / 3.25 rem, ou seja, 24 a 52 px). `ark-button`, `ark-input` e `ark-toggle` aplicam o token como `min-height` (e como `min-width` nos botões só de ícone), então controles do mesmo tamanho alinham numa linha e sobrescrever `--ark-size-md` redimensiona todos os controles de uma vez; `ark-switch`, `ark-checkbox` e `ark-radio` usam dimensões proporcionais na escala de espaçamento (trilho e caixa são glifos ao lado do texto, não controles de altura cheia).
- **`rounded`** (`none`/`xs`/`sm`/`md`/`lg`/`xl`/`full`) mapeia para a escala de raios do Tailwind (`--ark-radius-xs` … `--ark-radius-xl`, 0.125 a 0.75 rem). Sobrescrever um passo, `--ark-radius-lg: 0.625rem`, muda todo componente que o usa, inclusive os de raio fixo: `lg` também é o raio de `ark-alert`, `ark-calendar`, `ark-clock`, `ark-code-block`, `ark-data-view`, `ark-kv-editor`, `ark-menu`, `ark-popover`, `ark-scheduler`, `ark-toggle-group`, da lista do `ark-combobox` e do `variant="card"` de checkbox e radio. Os editores `@tooark/wysiwyg` e `@tooark/code` mantêm os 8 px deles. Um raio fora da escala, para a marcação do seu app, é um token do tema do próprio app.

Os popups (menus, diálogos, tooltips, toasts) abrem na top layer do navegador, acima de qualquer `z-index` seu. Na página, nenhuma parte de um componente passa de `z-index: 1`: um cabeçalho fixo do seu app precisa de `z-index: 2` ou mais para ficar por cima do que rola embaixo dele.

#### Integrando com um tema existente

Se o seu app já tem as próprias variáveis de design (um tema gerado, outro design system), faça a ponte delas para os tokens `--ark-*` em vez de duplicar valores. Três coisas decidem a aparência dos componentes:

1. **`color-scheme` na página.** Os tokens são valores `light-dark()`, então os componentes leem o `color-scheme` da página e nada mais: sem uma declaração todo componente renderiza claro, seja qual for a preferência do sistema. Declare-o onde o seu app alterna o tema (e, com o Vite 8, leia [Build com o Vite 8](#build-com-o-vite-8)):

   ```css
   html {
     color-scheme: light;
   }
   html.dark {
     color-scheme: dark;
   } /* ou [data-theme="dark"]; `light dark` segue o sistema */
   ```

2. **Ponte de marca.** Aponte os tokens para as suas variáveis. `light-dark()` não é necessário quando as suas variáveis já trocam com o tema da página. Quando um elemento força outro `theme`, escreva os dois lados, como em `light-dark(var(--brand-light), var(--brand-dark))`, ou ele fica com a cor de marca da página. Todo token que você não tocar mantém o padrão:

   ```css
   :root {
     --ark-color-primary: var(--brand);
     --ark-color-primary-fg: var(--brand-fg);
     --ark-color-primary-hover: var(--brand-hover);
     --ark-color-primary-soft: var(--brand-soft);
     --ark-color-primary-soft-fg: var(--brand-soft-fg);
     --ark-color-primary-border: var(--brand-border);
     --ark-color-primary-ring: var(--brand-ring);
   }
   ```

   Se o seu tema também define neutros, faça a ponte de `--ark-color-surface*`, `--ark-color-fg*` e `--ark-color-border*` também; senão os seus cinzas e os cinzas dos componentes vêm de duas fontes.

3. **Densidade.** `--ark-size-*` define a altura dos controles e `--ark-text-xs`/`--ark-text-sm` a maior parte do texto dentro deles; os micro-rótulos (o rótulo flutuante dos campos `xs`/`sm`, os chips do calendário e da agenda, os rótulos de coluna do relógio, avatares e kbd `xs`) ficam um passo abaixo em `--ark-text-2xs` (0,6875 rem, sem altura de linha própria). Só os rótulos dentro do trilho do switch e o badge de contagem do calendário mantêm tamanhos fixos em pixel, porque estão presos à geometria do contêiner:

   ```css
   :root {
     --ark-size-sm: 2rem; /* 32 px */
     --ark-size-md: 2.5rem; /* 40 px */
     --ark-size-lg: 3rem; /* 48 px */
     --ark-text-sm: 0.75rem;
   }
   ```

Overrides de duração e easing seguem a regra do [sistema de motion](#-sistema-de-motion): mantenha-os dentro de `@media (prefers-reduced-motion: no-preference)`.

`ark-chart`, `ark-wysiwyg-editor`/`ark-wysiwyg-viewer` e `ark-code-editor` não podem ser tematizados só por CSS (ECharts, Tiptap e CodeMirror pintam as próprias cores), então o `theme="auto"` deles resolve o `color-scheme` computado do host quando o elemento é criado: uma página que força `dark` recebe um gráfico escuro, uma página que o deixa em `light dark` (ou sem declarar) segue a preferência do sistema. A resolução acompanha a página enquanto o elemento está conectado: `observeColorScheme(element, onChange)` do `@tooark/tokens` observa os atributos `class`, `style`, `data-theme` e `theme` de `<html>` e `<body>` (onde os apps trocam o tema) mais a preferência do sistema, então um gráfico ou editor deixado em `auto` segue a troca de tema em tempo de execução; `theme="light|dark"` continua forçando um lado. As cores também podem seguir os tokens: o chrome e a sintaxe do editor de código leem `--ark-color-*` e `--ark-syntax-*`, e `ark-chart palette="tokens"` monta o tema do ECharts a partir de `--ark-color-*` (séries nos intents, texto, eixos, grade e tooltip, fundo transparente), lendo-os no lado que o `theme` resolve; sem o CSS dos tokens na página fica a paleta do próprio ECharts (`resolvedPalette` diz qual valeu). Para uma série que precisa de um intent determinado (a série "Aprovado" em `success`), `resolveTokenColors(["success", "danger"], { theme: chart.resolvedTheme ?? "auto" })` do `@tooark/chart` devolve as cores desses tokens prontas para a `option`.

`ark-diagram` não precisa de nada disso: ele desenha SVG com as cores em variáveis CSS sobre os tokens, então `theme="auto"` é o próprio `color-scheme` da página e a troca em tempo de execução chega sem observador; `theme="light|dark"` grava o `color-scheme` no SVG dele.

Para reaproveitar os mesmos tokens como utilities (`bg-primary`, `text-fg-muted`, …) no seu próprio projeto Tailwind v4, importe-os no seu entry CSS:

```css
@import "tailwindcss";
@import "@tooark/tokens/tokens.css";
```

Isso é independente da folha de estilo dos componentes: eles carregam a própria cópia prefixada do theme, então a configuração do Tailwind do seu app nunca altera a aparência dos componentes.

#### CSS global e estilos do navegador

Os componentes ficam em cascade layers, e CSS fora de qualquer layer vence CSS em layer, seja qual for o seletor. É o que faz uma classe sua num host vencer, e é também o que deixa um reset global seu alcançar os nós de dentro dos componentes. Ponha o reset em `base.app`, uma subcamada de `base`: os componentes voltam a vencer, em qualquer ordem de carga.

```css
/* Tailwind v3 */
@layer base.app {
  @tailwind base;
}
@tailwind components;
@tailwind utilities;
```

```css
/* Um reset seu */
@import url("reset.css") layer(base.app);
```

Mantenha o `.app`: o Tailwind v3 descarta uma base escrita em `@layer base` puro, e uma layer com nome próprio (`reset`) só perde para os componentes quando carrega antes da folha. O Tailwind v4 não precisa de nada, porque o preflight dele já fica em `base`.

Uma regra de foco para a página inteira também vai em `@layer base`: `@layer base { :focus-visible { … } }`. Ela alcança os seus elementos, e cada componente fica com o próprio anel. Fora de uma layer, ou em `utilities`, um `ring-*` do Tailwind troca o anel dos componentes, e um `outline` aparece junto com ele.

O reset da própria biblioteca vale também para o HTML que você escreve dentro de um componente. No corpo de um `ark-card` ou de um `ark-dialog`, títulos, listas, links e campos nativos perdem o estilo padrão do navegador, um `<hr>` fica sem linha, e um `border` do Tailwind v3 sem cor sai na cor do texto (escreva `border border-gray-200`). Um app com o preflight do Tailwind já funciona assim. Se o seu não tem reset e conta com os estilos do navegador, devolva-os ao conteúdo que você escolher, aqui tudo o que estiver em `.conteudo`:

```css
@layer base {
  @scope (.conteudo) to ([data-ark]) {
    :where(h1, h2, h3, h4, p, ul, ol, dl, dd, blockquote, pre, hr, a),
    :where(table, th, td, fieldset, legend, button, input, select, textarea) {
      margin: revert;
      padding: revert;
      border: revert;
      border-radius: revert;
      background-color: revert;
      font: revert;
      letter-spacing: revert;
      color: revert;
      text-decoration: revert;
    }
    :where(img, svg, video, canvas) {
      display: revert;
      vertical-align: revert;
    }
  }
}
```

O bloco usa `@scope` (Chrome 118, Safari 17.4, Firefox 146); um navegador mais antigo o ignora.

#### Build com o Vite 8

Para os navegadores que mira por padrão, o Vite 8 minifica o CSS com o Lightning CSS, que troca cada `light-dark()` por um substituto resolvido uma vez só, no `:root`. Os componentes continuam com cor e seguem o `color-scheme` da página, mas `theme="light|dark"` num elemento e uma seção com `color-scheme` próprio deixam de ter efeito, e só no build de produção. Mantenha a função nativa no `vite.config.ts`:

```ts
import { Features } from "lightningcss";
import { defineConfig } from "vite";

export default defineConfig({
  css: { lightningcss: { exclude: Features.LightDark } }
});
```

O `lightningcss` é o pacote que o Vite 8 já usa; com o pnpm, acrescente-o às suas `devDependencies` para poder importá-lo. Sem o import, `build: { cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"] }` (as primeiras versões com `light-dark()`, que a folha publicada usa de todo modo) faz o mesmo, a não ser que você use `css.transformer: "lightningcss"`.

### Modos de exibição

O que os componentes fazem com uma preferência do sistema ou do navegador, no papel e numa página da direita para a esquerda:

- **Tema**: só CSS, pelo `color-scheme` da página, inclusive no `ark-diagram`. O `ark-chart`, o `ark-code-editor` e o editor e o viewer wysiwyg escolhem o lado em JavaScript. Numa página que não declara `color-scheme`, estes seguem o sistema enquanto os componentes ficam claros, então declare.
- **Movimento reduzido** (`prefers-reduced-motion`): as transições e as entradas param, o `ark-carousel` e o `ark-stepper` não começam a avançar sozinhos, e os carregadores continuam girando por design ([sistema de motion](#-sistema-de-motion)).
- **Cores forçadas** (os temas de contraste do Windows): o que está escolhido, pressionado ou atual fica nas cores de seleção do sistema (`Highlight` e `HighlightText`), e as linhas e caixas que eram só um fundo ganham um fio ou uma borda. O que existe para mostrar uma cor fica com ela: o `ark-status-dot`, o marcador do `ark-timeline-item`, o `ark-color-swatches` e as séries do `ark-chart`. Duas coisas ficam sem marca própria: um campo com `error` e sem mensagem, e qual intent uma faixa de `rowIntent` do `ark-data-view` representa. Diga-as em texto. No seu CSS, escreva `@media (forced-colors: active)` com cores do sistema para todo estado que você marca por um fundo.
- **Mais contraste** (`prefers-contrast`): nada muda. Os tokens podem mudar, dentro do seu próprio `@media (prefers-contrast: more)`.
- **Impressão**: não há regras para ela. Feche os diálogos antes de imprimir: no Chromium, um diálogo aberto tira do papel o texto da página. Uma área que rola, como um `ark-data-view` largo ou um `ark-code-block` com altura máxima, imprime só a parte à vista. Os navegadores deixam os fundos de fora por padrão, e com eles o `ark-status-dot` e a barra do `ark-progress`.
- **Da direita para a esquerda** (`dir="rtl"`): a maioria dos componentes se espelha. O `ark-carousel`, o `ark-switch`, o `ark-input` com `slot="prefix"` ou `slot="suffix"` e o `ark-drawer` com `slot="actions"` ainda não funcionam: as partes deles se sobrepõem ou saem da caixa. `side` é um lado físico, então numa página assim o `ark-nav` leva `side="right"` e o `ark-drawer`, `side="left"`.
- **Texto maior e zoom**: as alturas dos controles são em `rem` e crescem com o tamanho de fonte do navegador.

### Links que vêm dos seus usuários

O `ark-button`, o `ark-copy-button`, o `ark-card`, o `ark-nav-item` e o `ark-breadcrumb-item` repassam o `href` a um `<a>` de verdade sem olhar o que há nele, como o `<a>` do HTML: com `href="javascript:..."`, um clique ou o Enter executa aquele script na sua página. O React 19 e o Angular recusam um endereço desses num `<a>`, mas não nestes elementos nem nos wrappers deles, então trocar um pelo outro perde essa proteção. Confira um endereço escrito por uma pessoa ou por outro sistema (o site de um perfil, um link de um CMS) antes de repassá-lo:

```js
const ACEITOS = ["http:", "https:", "mailto:", "tel:"];

// A base só serve aos endereços relativos ("/cursos", "#notas"), que passam.
function hrefSeguro(endereco) {
  try {
    return ACEITOS.includes(new URL(endereco, "https://example.com").protocol) ? endereco : undefined;
  } catch {
    return undefined;
  }
}
```

Sem `href`, o componente é desenhado como botão ou como conteúdo comum, sem link. Endereços escritos no seu próprio código não precisam disso. Uma política de segurança de conteúdo cujo `script-src` não libera `'unsafe-inline'` também recusa o script.

### Política de segurança de conteúdo (CSP)

Os componentes, o `@tooark/core` e os wrappers funcionam sob `default-src 'self'`, sem `'unsafe-inline'` nem `'unsafe-eval'`: a folha de estilo é um arquivo, nenhum texto roda como código, e um estilo definido em execução passa pelo `element.style`, que a política deixa passar. Os pacotes laterais trazem CSS próprio, e cada um tem um caminho por um `style-src` estrito:

| Pacote            | O que fazer                                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@tooark/chart`   | `tooltip: { renderMode: "richText" }` na `option`. A dica em HTML perde o marcador de cor de cada série, que é um atributo `style`                                                                                                                        |
| `@tooark/code`    | `EditorView.cspNonce.of(nonce)` em `extensions`, com o nonce do seu `style-src`                                                                                                                                                                           |
| `@tooark/diagram` | O CSS num arquivo seu, ligado com `id="ark-diagram-styles"` ([como](packages/diagram/README.pt-BR.md#️-configuração))                                                                                                                                     |
| `@tooark/wysiwyg` | As duas folhas dele já na página quando o primeiro editor monta, cada uma num `<style nonce="…">`: o `wysiwygCss` exportado, com `id="ark-wysiwyg-styles"`, e o CSS base do Tiptap (`src/style.ts` do `@tiptap/core`), com o atributo `data-tiptap-style` |

**Trusted Types.** Sob `require-trusted-types-for 'script'` o navegador recusa texto comum em `innerHTML`, que é como os componentes desenham os ícones: sem uma política, muitos deles não montam, o gráfico fica vazio e o editor wysiwyg fica sem a toolbar. Crie esta, de nome `default`, antes do primeiro componente. Ela deixa passar texto sem marcação e um `<svg>` feito só das formas e dos atributos desses ícones, e o navegador continua recusando o resto, inclusive o HTML do seu app:

```js
const S = "[ \\t\\r\\n]";
const NAMES =
  "aria-hidden|class|c[xy]|d|fill|fill-opacity|height|opacity|pathLength|points|r[xy]?|stroke|stroke-linecap|" +
  "stroke-linejoin|stroke-width|viewBox|width|xmlns|[xy][12]?";
const ATTRIBUTES = `(?:${S}+(?:${NAMES})="[^"<>]*")*${S}*`;
const SHAPE = `${S}*</?(?:circle|line|path|polyline|rect)${ATTRIBUTES}/?>`;
const ICON = new RegExp(`^${S}*<svg${ATTRIBUTES}>(?:${SHAPE})*${S}*</svg>${S}*(?:<span></span>)?${S}*$`);

window.trustedTypes?.createPolicy("default", {
  createHTML(text, _type, sink) {
    // Sem destino, a chamada vem do ProseMirror e não do navegador: o erro a manda para a política própria dele.
    if (sink === undefined) throw new TypeError("The default policy only answers the browser.");
    return !text.includes("<") || ICON.test(text) ? text : null; // null: o navegador recusa
  }
});
```

Não a troque por uma política que devolve o que recebe, que desliga a proteção da página inteira. Se a sua CSP também lista os nomes permitidos, some estes dois aos do seu app: `trusted-types default ProseMirrorClipboard`, o segundo para o editor wysiwyg. Duas coisas continuam recusadas: a dica em HTML do `ark-chart` (de novo, `renderMode: "richText"`) e HTML em texto passado à API do Tiptap (passe o JSON).

---

## 🛠️ Desenvolvimento

Requisitos: **Node.js ≥ 22** (o CI roda no 24) e **pnpm 12** (versão fixada via `packageManager`; o pnpm troca para ela sozinho).

```bash
pnpm install          # instala as dependências do workspace
pnpm build            # compila todos os pacotes
pnpm dev:storybook    # roda o Storybook em http://localhost:6006
pnpm check:publish    # empacota cada pacote e valida os tarballs (publint + attw)
pnpm check:ssr        # importa cada build num Node sem DOM e renderiza os wrappers React/Vue para string
pnpm check:consumer   # constrói um app pequeno com o Vite a partir dos pacotes e o compara, no Chromium, com a folha publicada
pnpm clean            # remove os artefatos de build
pnpm check            # lint, formatação e ordem de imports (Biome)
pnpm check:fix        # aplica as correções e a formatação do Biome
```

Os pacotes de biblioteca compilam com Rollup (`tsc` nos wrappers React e Vue, `ng-packagr` no Angular). `@tooark/core` e `@tooark/web-components` também compilam seu entry CSS (`src/styles/index.css`) com o Tailwind CLI para `dist/styles.css` e em seguida rodam `scripts/check-css.mjs`, um smoke test que derruba o build se a folha de estilo não foi compilada, não começa pela ordem das layers ou não contém uma classe que os componentes usam. As classes dos componentes devem ser escritas com o prefixo `ark:` (`ark:flex`, `ark:hover:bg-surface-muted`); utilities sem prefixo não são geradas. O Storybook processa o mesmo CSS pelo plugin `@tailwindcss/vite`, então não existe configuração de PostCSS no repositório.

Lint, formatação e ordenação de imports ficam a cargo do [Biome](https://biomejs.dev/) (`biome.json` na raiz: linhas de 120 colunas, aspas duplas, sem vírgulas finais). O CI roda `biome ci` antes do build, então rode `pnpm check:fix` antes de commitar.

### Testes

Os testes de componente rodam com o **addon Vitest do Storybook**: cada story é executada como smoke test em um navegador Chromium real (Playwright), além de testes de interação (funções `play`) e checagens de acessibilidade (axe-core via `@storybook/addon-a11y`): uma violação reprova a story (`test: "error"` no `.storybook/preview.ts`), e uma story que mostra algo a que uma regra não se aplica desliga só essa regra, com o motivo ao lado.

```bash
pnpm exec playwright install chromium        # download do navegador (uma vez)
pnpm --filter storybook test                 # roda a suíte
pnpm --filter storybook exec vitest run --project storybook --coverage
VITEST_BROWSER=firefox pnpm --filter storybook test   # ou webkit, depois de instalar o navegador; o CI roda os três
```

Os testes também podem ser disparados pela UI do Storybook (widget "Run tests"). O CI roda o lint, compara as tabelas dos READMEs com os manifestos (`node scripts/check-readme-tables.mjs`), compila todos os pacotes (incluindo o smoke test do CSS), confere os tarballs, os imports em SSR e um app construído com o Vite (`pnpm check:publish`, `pnpm check:ssr`, `pnpm check:consumer`) e depois roda a mesma suíte em cada push na `main` e em todo pull request via [GitHub Actions](.github/workflows/tests.yml).

### Hooks para testes e2e

Todo elemento interno criado por um componente do `@tooark/web-components` carrega hooks estáveis para testes end-to-end (os elementos dos pacotes laterais também: a raiz do `ark-code-editor`, o contêiner do `ark-chart`, o SVG do `ark-diagram` e suas partes, e a raiz, a toolbar e o conteúdo do wysiwyg), em duas camadas:

1. **`data-ark` (estático, sem configuração)** — o elemento principal recebe `data-ark="<componente>"` e cada parte interna recebe `data-ark="<componente>-<parte>"`. São seletores que não quebram com mudanças de classes utilitárias.
2. **`testid` (por instância)** — declare `testid="..."` no host e o valor é propagado como `data-testid` para o elemento principal, com sufixo `-<parte>` nas partes internas — o formato que `getByTestId` (Playwright, Cypress, Testing Library) procura por padrão. Disponível também como prop `testid` nos wrappers React/Vue/Angular.

```html
<ark-switch testid="notificacoes"></ark-switch>
<!-- gera: -->
<button data-ark="switch" data-testid="notificacoes" role="switch">
  <span data-ark="switch-thumb" data-testid="notificacoes-thumb"></span>
  ...
</button>
```

```ts
// Playwright
await page.getByTestId("notificacoes").click();
await expect(page.locator('[data-ark="switch-thumb"]')).toBeVisible();
await page.locator('[data-ark="calendar-day"][data-date="2026-09-15"]').click();
```

Hooks por componente:

| Componente            | Elemento principal       | Partes internas                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ark-accordion`       | `accordion`              | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-accordion-item`  | `accordion-item`         | `accordion-item-header` (o título), `accordion-item-trigger` (o botão), `accordion-item-actions` (marca o filho `slot="actions"` do usuário)                                                                                                                                                                                                                                                                    |
| `ark-alert`           | `alert`                  | `alert-heading`, `alert-dismiss`; `alert-icon` / `alert-action` (marcam os seus filhos de slot)                                                                                                                                                                                                                                                                                                                 |
| `ark-avatar`          | `avatar`                 | `avatar-image` (o `<img>` quando há `src`), `avatar-initials`                                                                                                                                                                                                                                                                                                                                                   |
| `ark-badge`           | `badge`                  | `badge-remove` (o botão de `removable`)                                                                                                                                                                                                                                                                                                                                                                         |
| `ark-breadcrumb`      | `breadcrumb`             | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-breadcrumb-item` | `breadcrumb-item`        | `breadcrumb-item-link` (o `<a>` esticado), `breadcrumb-item-separator`                                                                                                                                                                                                                                                                                                                                          |
| `ark-button`          | `button`                 | `button-spinner`, `button-status-icon`, `button-link` (modo href)                                                                                                                                                                                                                                                                                                                                               |
| `ark-button-group`    | `button-group`           | — (enquanto colados, cada botão recebe `data-ark-group-pos`: `first`, `middle`, `last` ou `only`, e `data-ark-group-dir="vertical"` num grupo vertical)                                                                                                                                                                                                                                                         |
| `ark-checkbox`        | `checkbox`               | `checkbox-label` (quando há `label`), `checkbox-helper` (quando há `helper`), `checkbox-input` (o input nativo oculto)                                                                                                                                                                                                                                                                                          |
| `ark-scheduler`       | `scheduler`              | `scheduler-header`, `scheduler-today`, `scheduler-prev`, `scheduler-next`, `scheduler-title`, `scheduler-views`, `scheduler-view-{view}`, `scheduler-body`, `scheduler-scroller`, `scheduler-days`, `scheduler-grid`, `scheduler-day` (+ `data-date`), `scheduler-slot` (+ `data-start`), `scheduler-event` (+ `data-event-id`), `scheduler-event-more`, `scheduler-allday`, `scheduler-now`, `scheduler-empty` |
| `ark-select`          | `select`                 | `select-label`, `select-chevron`, `select-helper`, `select-error`                                                                                                                                                                                                                                                                                                                                               |
| `ark-shape-picker`    | `shape-picker`           | `shape-picker-option` (+ `data-value`); cada opção contém um `ark-mark`                                                                                                                                                                                                                                                                                                                                         |
| `ark-skeleton`        | `skeleton`               | `skeleton-row` (cada barra quando `rows` > 1)                                                                                                                                                                                                                                                                                                                                                                   |
| `ark-slider`          | `slider`                 | `slider-label`, `slider-track`, `slider-fill`, `slider-thumb` (ou `slider-thumb-min`/`slider-thumb-max` com `range`), `slider-marks`                                                                                                                                                                                                                                                                            |
| `ark-spinner`         | `spinner`                | `spinner-icon`, `spinner-label` (visualmente oculto)                                                                                                                                                                                                                                                                                                                                                            |
| `ark-split-pane`      | `split-pane`             | `split-pane-handle` (cada alça)                                                                                                                                                                                                                                                                                                                                                                                 |
| `ark-status-dot`      | `status-dot`             | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-step`            | `step`                   | `step-button`, `step-indicator`                                                                                                                                                                                                                                                                                                                                                                                 |
| `ark-stepper`         | `stepper`                | `stepper-controls`, `stepper-previous`, `stepper-play`, `stepper-next`                                                                                                                                                                                                                                                                                                                                          |
| `ark-switch`          | `switch`                 | `switch-thumb`, `switch-label-on`, `switch-label-off`, `switch-input`, `switch-helper` (só com `helper`)                                                                                                                                                                                                                                                                                                        |
| `ark-toggle`          | `toggle`                 | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-toggle-group`    | `toggle-group`           | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-calendar`        | `calendar`               | `calendar-prev`, `calendar-next`, `calendar-title`, `calendar-grid`, `calendar-day` (+ `data-date`), `calendar-months`/`calendar-month` (+ `data-month`), `calendar-years`/`calendar-year` (+ `data-year`), `calendar-event`, `calendar-event-more`, `calendar-today`, `calendar-clear`                                                                                                                         |
| `ark-clock`           | `clock`                  | `clock-hours`, `clock-minutes`, `clock-seconds`, `clock-meridiem` (opções via `data-value`)                                                                                                                                                                                                                                                                                                                     |
| `ark-file-input`      | `file-input`             | `file-input-label`, `file-input-zone`, `file-input-button`, `file-input-hint`, `file-input-list` (+ `file-input-item` por arquivo ou `file-input-summary` com `directory`, `file-input-rejected` para cada aviso de recusa: pasta, tipo, tamanho), `file-input-helper`/`file-input-error`; o hook principal fica no input nativo oculto (`setInputFiles` no Playwright)                                         |
| `ark-input`           | `input`                  | `input-label`, `input-prefix`, `input-suffix`, `input-reveal`, `input-helper`/`input-error`                                                                                                                                                                                                                                                                                                                     |
| `ark-card`            | `card`                   | `card-heading` (o h2 de `heading`), `card-link` (o link do `href`); `card-header`, `card-actions`, `card-footer`, `card-media` (marcam os seus filhos de slot). O corpo não é marcado: é conteúdo livre, que pode ser outro `ark-*` com os próprios hooks                                                                                                                                                       |
| `ark-carousel`        | `carousel`               | `carousel-overlay`, `carousel-slide-{i}` (nos seus próprios elementos de slide), `carousel-arrow-prev`, `carousel-arrow-next`, `carousel-dots`, `carousel-dot-{i}`                                                                                                                                                                                                                                              |
| `ark-code-block`      | `code-block`             | `code-block-header`, `code-block-filename`, `code-block-copy`, `code-block-pre`, `code-block-code`, `code-block-line`                                                                                                                                                                                                                                                                                           |
| `ark-color-swatches`  | `color-swatches`         | `color-swatches-swatch` (+ `data-value`)                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-combobox`        | `combobox` (o `<input>`) | `combobox-label`, `combobox-buttons`, `combobox-toggle`, `combobox-clear`, `combobox-popup`, `combobox-listbox`, `combobox-option` (cada opção), `combobox-empty`, `combobox-helper` / `combobox-error`                                                                                                                                                                                                         |
| `ark-command-item`    | `command-item`           | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-command-palette` | `command-palette`        | `command-palette-input` (o `ark-input` do componente), `command-palette-close` (o botão para o leitor de tela), `command-palette-list` (o listbox oculto), `command-palette-group` (cada cabeçalho de grupo), `command-palette-empty`; cada item leva `command-item`                                                                                                                                            |
| `ark-copy-button`     | `copy-button`            | `copy-button-icon`, `copy-button-text` (o rótulo próprio, só sem filhos e sem `icon-only`); mais as partes do `ark-button` (`button-spinner`)                                                                                                                                                                                                                                                                   |
| `ark-datepicker`      | —                        | Composição, sem hook principal próprio: com `input` o testid vai ao `ark-input` (com os hooks dele) e o calendário recebe `<testid>-calendar`; inline o calendário recebe o testid sem sufixo; o relógio sempre recebe `<testid>-clock`. Partes próprias, só com `input`: `datepicker-toggle`, `datepicker-popup`.                                                                                              |
| `ark-dialog`          | `dialog`                 | `dialog-header`, `dialog-title`, `dialog-close`, `dialog-footer` (marca o filho `slot="footer"` do usuário)                                                                                                                                                                                                                                                                                                     |
| `ark-drawer`          | `drawer`                 | `drawer-header`, `drawer-title`, `drawer-close`, `drawer-footer` / `drawer-actions` (marcam os seus filhos `slot="footer"` / `slot="actions"`)                                                                                                                                                                                                                                                                  |
| `ark-empty`           | `empty`                  | `empty-heading`, `empty-description`, `empty-icon` / `empty-action` (marcam os filhos slot do usuário)                                                                                                                                                                                                                                                                                                          |
| `ark-kbd`             | `kbd`                    | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-kv-editor`       | `kv-editor`              | `kv-editor-row`, `kv-editor-enabled`, `kv-editor-key`, `kv-editor-value`, `kv-editor-secret`, `kv-editor-type`, `kv-editor-description`, `kv-editor-delete` (por linha), `kv-editor-add`, `kv-editor-bulk` (a textarea), `kv-editor-bulk-toggle`, `kv-editor-list`, `kv-editor-empty`; os controles compostos mantêm o próprio `data-ark` (`input`, `select`, `checkbox`) sem testid                            |
| `ark-data-view`       | `data-view`              | `data-view-search`, `data-view-sort`, `data-view-views`, `data-view-view-{table,cards}`, `data-view-selection`, `data-view-select-all`, `data-view-table`, `data-view-list`, `data-view-row`/`data-view-card` (+ `data-ark-row`), `data-view-cell`, `data-view-select`, `data-view-handle`, `data-view-row-intent`, `data-view-empty`, `data-view-pagination`; o resto em Atributos principais                  |
| `ark-pagination`      | `pagination`             | `pagination-summary`, `pagination-page-size`, `pagination-pages`, `pagination-previous`, `pagination-page` (cada número, + `data-ark-page`), `pagination-gap`, `pagination-next`                                                                                                                                                                                                                                |
| `ark-popover`         | `popover`                | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-mark`            | `mark`                   | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-menu`            | `menu`                   | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-menu-group`      | `menu-group`             | `menu-group-label`                                                                                                                                                                                                                                                                                                                                                                                              |
| `ark-menu-item`       | `menu-item`              | `menu-item-check`; itens `divider` e `static` levam `menu-divider` / `menu-static` como hook principal                                                                                                                                                                                                                                                                                                          |
| `ark-nav`             | `nav`                    | `nav-toggle` (o botão de recolher); `nav-header` / `nav-footer` (marcam os seus filhos com slot)                                                                                                                                                                                                                                                                                                                |
| `ark-nav-group`       | `nav-group`              | `nav-group-heading`                                                                                                                                                                                                                                                                                                                                                                                             |
| `ark-nav-item`        | `nav-item`               | `nav-item-link` (modo href), `nav-item-label`; `nav-item-icon` / `nav-item-trailing` (marcam os seus filhos com slot); um item `divider` leva `nav-divider` como hook principal                                                                                                                                                                                                                                 |
| `ark-otp-input`       | `otp-input`              | `otp-input-label`, `otp-input-input`, `otp-input-boxes`                                                                                                                                                                                                                                                                                                                                                         |
| `ark-progress`        | `progress`               | `progress-track`, `progress-bar`, `progress-value`, `progress-ring` (o anel de `variant="ring"`)                                                                                                                                                                                                                                                                                                                |
| `ark-radio`           | `radio`                  | `radio-dot`, `radio-label` (quando há `label`), `radio-helper` (quando há `helper`), `radio-input` (o input nativo oculto)                                                                                                                                                                                                                                                                                      |
| `ark-radio-group`     | `radio-group`            | `radio-group-label`, `radio-group-helper` ou `radio-group-error` (a mensagem, nomeada pelo que mostra)                                                                                                                                                                                                                                                                                                          |
| `ark-tab`             | `tab`                    | `tab-close`, `tab-dirty`                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-tab-panel`       | `tab-panel`              | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-tabs`            | `tabs`                   | `tabs-actions` (marca o filho `slot="actions"` do usuário)                                                                                                                                                                                                                                                                                                                                                      |
| `ark-textarea`        | `textarea`               | `textarea-label`, `textarea-helper`/`textarea-error`                                                                                                                                                                                                                                                                                                                                                            |
| `ark-time`            | `time`                   | `time-value` (o `<time>`)                                                                                                                                                                                                                                                                                                                                                                                       |
| `ark-timeline`        | `timeline`               | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-timeline-item`   | `timeline-item`          | `timeline-item-marker`, `timeline-item-heading`, `timeline-item-time`; `timeline-item-icon` (marca o seu filho `slot="icon"`)                                                                                                                                                                                                                                                                                   |
| `ark-timer`           | `timer`                  | `timer-time`                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ark-tooltip`         | `tooltip`                | `tooltip-bubble` (o balão do componente ou o seu filho `slot="content"`)                                                                                                                                                                                                                                                                                                                                        |
| `ark-tree`            | `tree`                   | —                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ark-tree-item`       | `tree-item`              | `tree-item-row` (o treeitem), `tree-item-toggle`, `tree-item-check`, `tree-item-icon` (o ícone próprio, quando desenhado; `data-ark-icon` diz qual: `folder`, `folder-open` ou `file`), `tree-item-label`                                                                                                                                                                                                       |
| `ark-toaster`         | `toaster`                | `toaster-toast` (+ `data-toast-id`), `toaster-toast-title`, `toaster-toast-description`, `toaster-toast-close`, `toaster-toast-action`, `toaster-toast-cancel`                                                                                                                                                                                                                                                  |
| `ark-chart`           | `chart`                  | o contêiner do gráfico (`[part="canvas"]`) leva `data-ark="chart"` e o testid; `chart-description` na cópia oculta da descrição gerada (só com nome e `option.aria`); `chart-table` na tabela de dados (só com `table`)                                                                                                                                                                                         |
| `ark-wysiwyg-editor`  | `wysiwyg-editor`         | `wysiwyg-editor-toolbar` (quando a toolbar aparece), `wysiwyg-editor-content` (o `role="textbox"` editável, onde os testes digitam)                                                                                                                                                                                                                                                                             |
| `ark-wysiwyg-viewer`  | `wysiwyg-viewer`         | `wysiwyg-viewer-content`                                                                                                                                                                                                                                                                                                                                                                                        |
| `ark-code-editor`     | `code-editor`            | a raiz do CodeMirror (`.cm-editor`) leva `data-ark="code-editor"` e o testid; com `variables`, cada variável pintada é `code-editor-variable`, com `data-key`, e a dica dela, `code-editor-variable-tooltip`; com `tab-hint`, a frase é `code-editor-tab-hint` (estas três não levam testid)                                                                                                                    |
| `ark-diagram`         | `diagram`                | o `<svg>` leva `data-ark="diagram"` e o testid; `diagram-zone`, `diagram-node`, `diagram-edge`, `diagram-edge-label`, `diagram-flow` (cada um com o id do `spec` em `data-id`; zonas, nós e arestas com o destaque em `data-state` e a categoria em `data-category`; o item selecionado com `data-selected`), `diagram-description`, `diagram-item-descriptions`                                                |

Na maioria dos componentes o hook principal fica no próprio host, já que o host é o controle ou o container. Ele fica num nó interno em `ark-input`, `ark-textarea` e `ark-select` (o campo nativo), `ark-checkbox`, `ark-radio` e `ark-switch` (o `<button>` desenhado), `ark-file-input` (o input nativo oculto), `ark-calendar`, `ark-clock` e `ark-scheduler` (o container raiz) e `ark-toaster` (a pilha). `input-prefix`/`input-suffix` são aplicados aos seus próprios elementos `slot="prefix"`/`slot="suffix"` e `carousel-slide-{i}` aos seus próprios slides.

Prefira sempre seletores semânticos (`getByRole("switch", { name: "..." })`) quando possível — os hooks são a rede de segurança para instâncias repetidas e asserções visuais.

**Atributos espelhados no host.** Os elementos são light DOM e os atributos são a API, então o que você escreve no host fica lá e é espelhado no controle nativo: `placeholder` (e `aria-label`, onde é repassado) está no `ark-input` e no `<input>` dele, e o mesmo vale para o `ark-textarea` e para o `ark-input` que o `ark-datepicker` compõe. Uma consulta por esse atributo (`getByPlaceholderText` do Testing Library, ou `getByLabelText` com `aria-label`; `getByPlaceholder` do Playwright; um CSS `[placeholder="…"]`) acha os dois e falha por ambiguidade. Consulte o controle: por papel e nome (`getByRole("textbox", { name: "E-mail" })`, que precisa de `label` ou `aria-label`, já que o Testing Library não usa o placeholder como nome), pelo `<label for>` real que o `label` renderiza (`getByLabelText`), pelo `testid` (que vai para o controle nativo) ou dentro do host (`within(host).getByPlaceholderText("…")`, que no `ark-datepicker` ainda acha dois nós). O campo de busca do `ark-command-palette` é um `combobox` com o nome do `placeholder` ou, sem ele, do texto da língua: `getByRole("combobox", { name: "Buscar" })`. O rótulo e o `testid` da paleta ficam no painel.

---

## 📐 Convenções

- **Nomes**: elementos `ark-*`, tipos/classes TypeScript `Ark*`, helpers de animação `ark*` (`arkEnter`, `arkStaggerEnter`…; os demais helpers, como `trapFocus`, `openPopover` ou `resolveLocale`, não levam prefixo), custom properties CSS `--ark-*`, pacotes `@tooark/*`.
- **Camadas**: um pacote só pode depender das camadas abaixo dele. Bibliotecas de animação nunca entram em `@tooark/core` ou `@tooark/web-components`.
- **Light DOM**: os componentes nunca movem nem envolvem os filhos que você declara. O host é o próprio controle ou container estilizado (`ark-button`, `ark-toggle`, `ark-toggle-group`, `ark-input`, `ark-carousel`), então os frameworks continuam donos dos filhos.
- **Acessibilidade**: `prefers-reduced-motion` é respeitado globalmente pelos motion tokens; nas cores forçadas (alto contraste do Windows), em que o navegador apaga as sombras que desenham o anel de foco, o controle com foco ganha um contorno na cor de destaque do sistema; as stories rodam checagens do axe-core.

---

## 🪪 Contribuindo

Bugs e pedidos de funcionalidade entram pelos [templates de issue](https://github.com/Tooark/web-components/issues/new/choose); o [CONTRIBUTING.md](CONTRIBUTING.md) cobre o fluxo de desenvolvimento, a convenção de commits (Conventional Commits em português, assinatura DCO) e o checklist de um componente novo. Dúvidas e onde achar ajuda estão no [SUPPORT.md](SUPPORT.md). Questões de segurança seguem o [SECURITY.md](SECURITY.md) (advisories privados, nunca uma issue pública), e todo mundo no espaço do projeto segue o [Código de Conduta](CODE_OF_CONDUCT.md).

---

## 🆘 Ajuda & Segurança

- ❓ **Dúvidas, bugs e ideias** — veja o [SUPPORT.md](SUPPORT.md) para escolher o canal certo
- 🔒 **Vulnerabilidades de segurança** — **não** abra issue pública; siga o [SECURITY.md](SECURITY.md)

---

## 💖 Apoie

Se este projeto ajuda no seu dia a dia, considere apoiar o desenvolvimento:

- 💙 [GitHub Sponsors](https://github.com/sponsors/paulosfjunior)
- ☕ [Ko-fi](https://ko-fi.com/paulosfjunior)

Cada contribuição ajuda a manter o projeto ativo e em evolução. Obrigado! 🙏

---

## 📄 Licença

Licenciado sob a [Apache License 2.0](LICENSE) © 2026 Tooark.

Os avisos de atribuição estão em [NOTICE](NOTICE); as licenças das dependências de terceiros estão documentadas em [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
