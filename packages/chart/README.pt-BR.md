# @tooark/chart

[![npm](https://img.shields.io/npm/v/@tooark/chart?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/chart)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

`<ark-chart>`: um gráfico ECharts como Custom Element que segue o tema claro/escuro da página, com auto-resize e evento de clique — mais o engine imperativo para uso sem o elemento.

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

O pacote `@tooark/chart` fornece:

- `ark-chart` com o `option` nativo do ECharts como propriedade JS, `theme` (`auto` segue o `color-scheme` da página, inclusive a troca em tempo de execução), `palette="tokens"` (o tema do ECharts montado a partir dos tokens `--ark-color-*`), `renderer` (`canvas`/`svg`), `height` e `auto-resize`;
- `ark-chart-click` (`bubbles`, `composed`) com os params nativos do ECharts em `detail`;
- engine `createChart(container, options)`: `setOption`, `setTheme`, `setPalette`, `resize`, `resolvedTheme`, `resolvedPalette`, `destroy` e a instância `chart` crua;
- `table` (`sr-only` | `visible`, opt-in): uma tabela de dados lida da `option`, para a tecnologia assistiva ou na tela, com os cabeçalhos no idioma do elemento;
- o ECharts é peer dependency: a versão é sua. A entrada principal importa o pacote `echarts` inteiro, sem tree-shaking; `@tooark/chart/core` recebe o ECharts que você monta com `echarts/core` só com os gráficos e componentes que usa (um app com um gráfico de barras foi de 1.131 kB para 490 kB minificado, de 380 kB para 168 kB com gzip).

---

## 🔧 Instalação

```bash
pnpm add @tooark/chart echarts   # o echarts é peer dependency (>= 5)
```

---

## ⚙️ Configuração

Registre o elemento uma vez (só no navegador); o gráfico pinta as próprias cores com o tema padrão (claro) ou o `dark` embutido do ECharts, não com os tokens `--ark-color-*`, então nenhuma folha de estilo é necessária — o tema segue o `color-scheme` da página ou o atributo `theme` do elemento:

```ts
import { registerTooarkChart } from "@tooark/chart";

registerTooarkChart();
```

Em React, Vue ou Angular use a tag diretamente (os READMEs dos wrappers mostram como); uma propriedade JS que o framework atribui antes desta chamada, como `option` ligada na tag, é aplicada quando o elemento faz o upgrade, então a ordem não importa.

### Só com as partes do ECharts que você usa

`@tooark/chart/core` (@tooark/chart 1.12+) é o mesmo elemento e o mesmo engine sem o import do `echarts`: registre o `<ark-chart>` com o ECharts que você monta.

```ts
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { registerTooarkChart } from "@tooark/chart/core";

echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, CanvasRenderer]);
registerTooarkChart(echarts);
```

- Atributos, propriedades, eventos e a tabela de dados são os mesmos. Não importe nada do `@tooark/chart` (a entrada principal) como valor nesse app, ou o pacote inteiro volta; tipos podem.
- O que você não registra o ECharts não desenha: um tipo de série fora do `use` registra `Series line is used but not imported` e não desenha nada (a tabela de dados, lida da `option`, sai do mesmo jeito), `renderer="svg"` sem o `SVGRenderer` cai no canvas, e a descrição gerada do `option.aria` precisa do `AriaComponent`. `theme="dark"` e `palette="tokens"` funcionam como estão.
- Se o `ark-chart` já estiver definido (a entrada principal registrou antes), a chamada o mantém. Uma classe sua também serve: `class MeuGrafico extends ArkChartElement { static echarts = echarts }`.
- O engine recebe nas opções: `createChart(container, { echarts, option })`.
- Com um wrapper, use a subpath `chart-core` dele (`@tooark/react/chart-core`, `@tooark/vue/chart-core`, `@tooark/angular/chart-core`): o mesmo componente sem o registro, então chame `registerTooarkChart(echarts)` antes de ele renderizar.

---

## 📦 Componentes

### `ark-chart`

- Atributos: `theme` (`auto` | `light` | `dark`, padrão `auto`), `palette` (`default` | `tokens`, padrão `default`; `tokens` monta o tema do ECharts a partir dos tokens `--ark-color-*` da página, no lado que o `theme` resolve: séries nos intents primary, info, success, warning, danger e neutral, texto, eixos e legenda em `fg`/`fg-muted`, linhas de grade em `border`, tooltip em `surface-raised`, fundo transparente, e as mesmas cores de texto e linha no gauge e no radar (faixas do radar em `surface-muted`); cada cor é convertida para sRGB, já que a maioria dos tokens é `oklch()`, que o ECharts não lê; o `option.color` continua vencendo, e sem o CSS dos tokens na página, os estilos do `@tooark/core` ou do `@tooark/web-components`, cai no `default`), `renderer` (`canvas` | `svg`), `height` (comprimento CSS, padrão `320px`), `auto-resize` (`"false"` desliga; onde não existe `ResizeObserver`, como no jsdom, o gráfico renderiza do mesmo jeito, sem acompanhar o tamanho), `table` (`sr-only` | `visible`, ver abaixo), `lang`/`locale-json` (os cabeçalhos da tabela), `testid`, `aria-label`/`aria-labelledby` (o host vira `role="img"` com esse nome, `role="figure"` enquanto há tabela, a menos que você tenha dado um `role`; sem eles nada muda, e a descrição gerada pelo ECharts, `option.aria`, continua disponível; com nome e `option.aria: { enabled: true }`, o host também passa a ser descrito por esse texto gerado, o tipo, o título, as séries e os valores, por `aria-describedby` a uma cópia oculta que o componente mantém em dia, já que dentro de um `role="img"` o contêiner do ECharts não seria lido; o seu `aria-describedby` vence. O texto vem em inglês, o idioma padrão do ECharts: escreva `option.aria.label.description`, ou os modelos de `option.aria.label`, no seu idioma).
- Tabela de dados (`table`, opt-in): `sr-only` desenha, depois do canvas, uma `<table>` lida da `option` que só a tecnologia assistiva alcança (escondida da tela numa caixa própria); `visible` a mostra embaixo do gráfico (a caixa rola na horizontal quando a tabela é mais larga, e as cores do texto e da borda seguem a página). Para séries `bar` e `line` num eixo de categorias, as categorias são as linhas e as séries, as colunas: o eixo é o `xAxis` com o `data` dele (ou o `yAxis` com `type: "category"`, barras deitadas), e um valor é um número, um texto numérico, `{ value }` ou um par `[categoria, valor]`, com `null` e `"-"` como célula vazia; o mesmo vale para um `dataset` com o mapeamento padrão (a primeira coluna é a categoria e cada série fica com a seguinte; sem `encode`, `datasetIndex` ou `seriesLayoutBy: "row"`). Uma única série `pie` com fatias nomeadas dá o nome, o valor e o percentual sobre a soma. A coluna das categorias leva o `name` do eixo (ou o cabeçalho do dataset, senão "Categoria"), uma série sem `name` é "Série 1", "Série 2"..., e o título do gráfico (`option.title.text`) é o `<caption>`. Qualquer outra forma (dispersão, gauge, radar, eixo de tempo ou de valor, pizza junto com barra, duas pizzas, `encode`) fica sem tabela e com o gráfico de sempre. Enquanto a tabela existe, o contêiner do canvas fica `aria-hidden` e um host nomeado é `role="figure"`, e não `role="img"`, cujos filhos o ARIA torna apresentacionais; não há descrição gerada nesse caso. O seu `role` fica como está (um `role="img"` seu esconde a tabela). Os números passam pelo `Intl.NumberFormat` no idioma do elemento; os cabeçalhos vêm do `lang` (`en`, `pt`, `es`, com ou sem região, ou `custom`) e do `locale-json` (chaves `category`, `series` com `{n}` para a posição, `value` e `percent`, trocadas chave a chave por cima do idioma) e, sem `lang`, do `setArkLocale()` (`@tooark/tokens`, reexportado pelo core e pelos wrappers), que os gráficos montados acompanham.
- Propriedades: `option` (o `EChartsOption`; atribuir re-renderiza com `notMerge`), `table` (reflete o atributo; `null` o tira), `resolvedTheme`, `resolvedPalette` (`tokens` só quando os tokens foram encontrados), `chart` (só leitura: a instância do ECharts, para exportar com `getDataURL()` ou `renderToSVGString()` com `renderer="svg"`, `dispatchAction` e eventos além do clique; `null` antes do primeiro render e enquanto desconectado, e uma instância nova sempre que `theme`, `palette` ou `renderer` recriam o gráfico, então leia na hora de usar em vez de guardar).
- Eventos: `ark-chart-click` com os params do ECharts em `detail`.
- Hooks: o contêiner do gráfico (`[part="canvas"]`) leva `data-ark="chart"` e o `testid` como `data-testid`; a cópia oculta da descrição, só com nome e `option.aria`, leva `data-ark="chart-description"` e `<testid>-description`; a tabela de dados leva `data-ark="chart-table"` e `<testid>-table`.
- Tamanho: o gráfico ocupa a largura do contêiner e a altura do atributo `height`. Num contêiner que encolhe ao conteúdo (um item de flex, um layout centralizado), um bloco sem largura própria encolhe a poucos pixels: dê um `width` ao host nesse caso. Quando o gráfico renderiza dentro de um pai com `display: none` (uma aba fechada, uma seção recolhida), o ECharts não consegue medi-lo e registra `Can't get DOM width or height` uma vez; com `auto-resize` (o padrão) ele se redesenha no tamanho certo assim que o pai aparece.

### Engine

- `createChart(container, { option, theme?, palette?, renderer?, autoResize?, echarts? })` → `{ chart, setOption(option, { notMerge }), setTheme(theme), setPalette(palette), resize(), resolvedTheme(), resolvedPalette(), destroy() }`; `autoResize` (padrão `true`) redimensiona o gráfico junto com o container; `echarts` é o ECharts a usar (o pacote inteiro por padrão, obrigatório em `@tooark/chart/core`).
- `resolveChartTheme(theme, element)`.
- `resolveTokenColors(tokens, { theme?, element? })` → `{ [token]: "rgba(...)" }`: as cores dos tokens `--ark-color-*` (nomes sem o prefixo: `success`, `danger`, `fg`, `surface-muted`) em sRGB, prontas para a `option`, para uma série levar um intent determinado enquanto a `palette="tokens"` distribui os intents numa ordem fixa. `theme` (padrão `auto`, o `color-scheme` de `element`) escolhe o lado, e `element` (padrão `document.body`) é onde as cores são lidas, então um override de marca num trecho da página vale ali. Um nome que não é token volta como `""`; fora do navegador ou sem o CSS dos tokens na página o resultado é `null`, como a `palette="tokens"` cai no `default`. Leia as cores de novo quando o tema mudar (`resolvedTheme` do `ark-chart`).
- `resolveChartLabels(lang, localeJson)` → os cabeçalhos da tabela de dados.
- `ArkChartElement`: a classe do elemento que as duas entradas compartilham; o `ArkChart` a estende com o pacote inteiro, e `document.createElement("ark-chart")` é tipado como `ArkChartElement`.
- Tipos: `ArkChartOptions`, `ArkChartCoreOptions`, `ArkChartTheme`, `ArkChartRenderer`, `ArkChartTable`, `ArkChartLabels`, `ArkChartLang`, `ArkEChartsLib`, `ArkChartInstance`, `ArkTokenColorOptions`, `EChartsOption` (reexportado).

---

## 📝 Exemplos de Uso

### Um gráfico de barras que segue o tema da página

```ts
const chart = document.createElement("ark-chart");
chart.setAttribute("height", "320px");
chart.option = {
  xAxis: { type: "category", data: ["Seg", "Ter", "Qua"] },
  yAxis: { type: "value" },
  series: [{ type: "bar", data: [120, 200, 150] }]
};
chart.addEventListener("ark-chart-click", (event) => {
  console.log((event as CustomEvent).detail.name, (event as CustomEvent).detail.value);
});
document.body.appendChild(chart);

// Depois, para levar a um relatório: um data URL PNG (ou o texto do SVG com renderer="svg").
const png = chart.chart?.getDataURL({ type: "png", pixelRatio: 2 });
```

### O engine sem o elemento

```ts
import { createChart } from "@tooark/chart";

const instancia = createChart(document.querySelector("#vendas")!, { option, theme: "auto" });
instancia.setOption(proximaOption, { notMerge: true });
instancia.chart.on("legendselectchanged", handler); // API crua do ECharts
instancia.destroy();
```

### Uma tabela de dados para leitores de tela

```html
<ark-chart table="sr-only" lang="pt-BR" aria-label="Receita por mês"></ark-chart>
```

O host vira uma `role="figure"` com o nome "Receita por mês", o canvas sai da árvore de acessibilidade, e a tabela relê a `option` a cada atribuição (`table="visible"` mostra a mesma tabela embaixo do gráfico).

### Só com as partes do ECharts que você usa

```ts
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { registerTooarkChart } from "@tooark/chart/core";

echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, CanvasRenderer]);
registerTooarkChart(echarts);

const chart = document.createElement("ark-chart");
chart.option = { xAxis: { type: "category", data: ["T1", "T2"] }, yAxis: {}, series: [{ type: "bar", data: [5, 8] }] };
document.body.append(chart);
```

### Uma série num intent determinado

```ts
import { resolveTokenColors } from "@tooark/chart";

const chart = document.querySelector("ark-chart")!;
const cores = resolveTokenColors(["success", "danger"], { theme: chart.resolvedTheme ?? "auto" });
chart.option = {
  xAxis: { type: "category", data: ["T1", "T2", "T3"] },
  yAxis: {},
  series: [
    { name: "Aprovado", type: "bar", data: [12, 18, 15], color: cores?.success },
    { name: "Recusado", type: "bar", data: [3, 2, 4], color: cores?.danger }
  ]
};
```

---

## 📋 Dependências

Instaladas automaticamente, salvo as marcadas como peer, que ficam por sua conta (os ranges são os que o pacote declara).

| Pacote                                                           | Versão     | Descrição                                                  |
| ---------------------------------------------------------------- | ---------- | ---------------------------------------------------------- |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.12.0    | Design tokens (cores, tamanhos, motion) e tipos primitivos |
| [`tslib`](https://www.npmjs.com/package/tslib)                   | ^2.9.1     | Helpers de runtime do TypeScript                           |
| [`echarts`](https://www.npmjs.com/package/echarts)               | >=5 (peer) | Motor de gráficos                                          |

---

## 🪪 Contribuição

Contribuições são bem-vindas! Abra issues e pull requests no repositório [Tooark/web-components](https://github.com/Tooark/web-components/issues); o [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) cobre o fluxo, a convenção de commits e o checklist. O `@tooark/chart` é publicado em conjunto com todos os outros pacotes `@tooark/*`, numa única versão.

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
