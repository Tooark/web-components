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
- o ECharts é peer dependency: a versão é sua. A entrada principal importa o pacote `echarts` inteiro, sem tree-shaking; `@tooark/chart/core` recebe o ECharts que você monta com `echarts/core` só com os gráficos e componentes que usa (um app com um gráfico de barras, feito de `BarChart`, `GridComponent`, `TooltipComponent` e `CanvasRenderer`, foi de 1.160 kB para 529 kB minificado, de 389 kB para 180 kB com gzip).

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

Em React, Vue ou Angular use o wrapper da subpath de cada pacote (`@tooark/react/chart`, `@tooark/vue/chart`, `@tooark/angular/chart`), que registra o elemento por você. A tag também funciona diretamente (os READMEs dos wrappers mostram como). Em JavaScript direto e no Angular a ordem não importa: uma `option` atribuída antes desta chamada é aplicada quando o elemento faz o upgrade. No React e no Vue, chame antes de montar o app: numa tag que ainda não foi registrada eles gravam a `option` como texto, e o gráfico fica vazio. Numa página renderizada no servidor, onde o registro espera a hidratação, use o wrapper (ou, no Vue, `:option.prop`, que vale em qualquer ordem).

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

Um gráfico acessível pede três coisas ao app, e nenhuma conferência automática avisa quando elas faltam:

1. Um nome: `aria-label` ou `aria-labelledby`.
2. Os números: `table="sr-only"` ou `table="visible"` quando a `option` tem uma forma que a tabela lê (abaixo), `option.aria: { enabled: true }` nas outras.
3. Um botão ou link seu para o que o `ark-chart-click` faz, porque o teclado não alcança o desenho.

Referência:

- Atributos: `theme` (`auto` | `light` | `dark`, padrão `auto`), `palette` (`default` | `tokens`, padrão `default`; `tokens` monta o tema do ECharts a partir dos tokens `--ark-color-*` da página, no lado que o `theme` resolve: séries nos intents primary, info, success, warning, danger e neutral, texto, eixos e legenda em `fg`/`fg-muted`, linhas de grade em `border`, tooltip em `surface-raised`, fundo transparente, e as mesmas cores de texto e linha no gauge e no radar (faixas do radar em `surface-muted`); cada cor é convertida para sRGB, já que a maioria dos tokens é `oklch()`, que o ECharts não lê; o `option.color` continua vencendo, e sem o CSS dos tokens na página, os estilos do `@tooark/core` ou do `@tooark/web-components`, cai no `default`), `renderer` (`canvas` | `svg`), `height` (comprimento CSS, padrão `320px`), `auto-resize` (`"false"` desliga; onde não existe `ResizeObserver`, como no jsdom, o gráfico renderiza do mesmo jeito, sem acompanhar o tamanho), `table` (`sr-only` | `visible`, ver abaixo), `lang`/`locale-json` (os cabeçalhos da tabela), `testid`, `aria-label`/`aria-labelledby` (o host vira `role="img"` com esse nome, `role="figure"` enquanto há tabela, a menos que você tenha dado um `role`; sem eles nada muda, e a descrição gerada pelo ECharts, `option.aria`, continua disponível; com nome e `option.aria: { enabled: true }`, o host também passa a ser descrito por esse texto gerado, o tipo, o título, as séries e os valores, por `aria-describedby` a uma cópia oculta que o componente mantém em dia, já que dentro de um `role="img"` o contêiner do ECharts não seria lido; o seu `aria-describedby` vence. O texto vem em inglês, o idioma padrão do ECharts: escreva `option.aria.label.description`, ou os modelos de `option.aria.label`, no seu idioma).
- Tabela de dados (`table`, opt-in): `sr-only` desenha, depois do canvas, uma `<table>` lida da `option` que só a tecnologia assistiva alcança (escondida da tela numa caixa própria); `visible` a mostra embaixo do gráfico (as cores do texto e da borda seguem a página; enquanto a tabela é mais larga que o gráfico, a caixa dela rola na horizontal, recebe o Tab e é uma `role="region"` com o nome do gráfico, ou o título dele). Para séries `bar` e `line` num eixo de categorias, as categorias são as linhas e as séries, as colunas: o eixo é o `xAxis` com o `data` dele (ou o `yAxis` com `type: "category"`, barras deitadas), e um valor é um número, um texto numérico, `{ value }` ou um par `[categoria, valor]`, com `null` e `"-"` como célula vazia (o par vai para a linha da categoria dele, dita pelo nome ou pela posição no eixo); o mesmo vale para um `dataset` com o mapeamento padrão (a primeira coluna é a categoria e cada série fica com a seguinte; sem `encode`, `datasetIndex` ou `seriesLayoutBy: "row"`). Uma única série `pie` com fatias nomeadas dá o nome, o valor e o percentual sobre a soma. A coluna das categorias leva o `name` do eixo (ou o cabeçalho do dataset, senão "Categoria"), uma série sem `name` é "Série 1", "Série 2"..., e o título do gráfico (`option.title.text`) é o `<caption>`. Com `baseOption`, a tabela é lida dela. Qualquer outra forma (dispersão, gauge, radar, eixo de tempo ou de valor, pizza junto com barra, duas pizzas, `encode`) fica sem tabela e com o gráfico de sempre, e também uma `option` cujo desenho uma tabela só não conta: `timeline` ou `options`, uma regra de `media` que troca os dados (de uma série, de um eixo ou do `dataset`), uma categoria repetida na série, pares misturados com valores soltos, ou séries em dois eixos de categorias com nomes diferentes. Enquanto a tabela existe, o contêiner do canvas fica `aria-hidden` e um host nomeado é `role="figure"`, e não `role="img"`, cujos filhos o ARIA torna apresentacionais; não há descrição gerada nesse caso. O seu `role` fica como está (um `role="img"` seu esconde a tabela). Os números passam pelo `Intl.NumberFormat` no idioma do elemento; os cabeçalhos vêm do `lang` (`en`, `pt`, `es`, com ou sem região, ou `custom`) e do `locale-json` (chaves `category`, `series` com `{n}` para a posição, `value`, `percent` e `table`, o nome da caixa que rola quando o gráfico não tem nome nem título, trocadas chave a chave por cima do idioma; com palavras suas, deixe no `lang` o idioma de verdade: `custom` não é uma tag de idioma, e o axe a acusa) e, sem `lang`, do `setArkLocale()` (`@tooark/tokens`, reexportado pelo core e pelos wrappers), que os gráficos montados acompanham.
- Propriedades: `option` (o `EChartsOption`; atribuir re-renderiza com `notMerge`), `table` (reflete o atributo; `null` o tira), `resolvedTheme`, `resolvedPalette` (`tokens` só quando os tokens foram encontrados), `chart` (só leitura: a instância do ECharts, para exportar com `getDataURL()` ou `renderToSVGString()` com `renderer="svg"`, `dispatchAction` e eventos além do clique; `null` antes do primeiro render e enquanto desconectado, e uma instância nova sempre que o gráfico é refeito, por `theme`, `palette`, `renderer` ou, em `auto`, pela troca de tema da página, então leia na hora de usar em vez de guardar; os ouvintes do ECharts que você pôs vão embora com a instância antiga).
- Eventos: `ark-chart-click` com os params do ECharts em `detail`.
- Hooks: o contêiner do gráfico (`[part="canvas"]`) leva `data-ark="chart"` e o `testid` como `data-testid`; a cópia oculta da descrição, só com nome e `option.aria`, leva `data-ark="chart-description"` e `<testid>-description`; a tabela de dados leva `data-ark="chart-table"` e `<testid>-table`.
- Tamanho: o gráfico ocupa a largura do contêiner, crescendo e encolhendo com ele também em flex e em grade, e a altura do atributo `height`. Num contêiner que encolhe ao conteúdo (um item de flex sem `flex: 1`, um layout centralizado) não há largura para ocupar e o gráfico fica com 100px: dê um `width` ao host nesse caso. Quando o gráfico renderiza dentro de um pai com `display: none` (uma aba fechada, uma seção recolhida), o ECharts não consegue medi-lo e registra `Can't get DOM width or height` uma vez; com `auto-resize` (o padrão) ele se redesenha no tamanho certo assim que o pai aparece. Com `auto-resize="false"`, chame você o `chart.chart?.resize()`.
- Movimento reduzido: com `prefers-reduced-motion: reduce` ligado, o gráfico aparece pronto, os dados novos não animam e a dica salta em vez de deslizar. O pacote só preenche o que a `option` não diz, numa cópia (`animation: false` e, dentro de um `tooltip` que você já tem, `transitionDuration: 0` e `axisPointer.animation: false`), então um valor seu vence. O elemento também acompanha a preferência que muda com a página aberta. O ECharts tem animações que não leem `animation` e ficam por conta do app: a onda do `effectScatter`, o `effect` de `lines`, o layout de força de um `graph` e o `autoPlay` de uma `timeline`.
- Cores forçadas (os temas de contraste do Windows): com `palette="tokens"`, cada série fica com a cor dela. A página passa ao lado claro ou escuro do tema da pessoa, seja qual for o `color-scheme`: o `theme="auto"` acompanha e um `theme` fixo não, o que pode deixar textos escuros numa página escura. Se você o fixa, tire o atributo enquanto `matchMedia("(forced-colors: active)").matches`.
- Dado de usuário: a `option` é configuração de confiança, entregue ao ECharts como está, então o que uma pessoa digitou só entra nela como nome, valor ou rótulo, que o ECharts desenha como texto. Três campos podem executar um script: o `link` (do título, e dos itens de `treemap` e `sunburst`) aceita `javascript:`, então confira o esquema da URL; o `formatter` em função do tooltip e o `dataView.optionToContent` devolvem HTML, então escape o dado com `format.encodeHTML` (exportado por `echarts` e `echarts/core`) ou devolva um nó do DOM. `tooltip.renderMode: "richText"` desenha a dica sem HTML.

### Engine

- `createChart(container, { option, theme?, palette?, renderer?, autoResize?, echarts? })` → `{ chart, setOption(option, { notMerge }), setTheme(theme), setPalette(palette), resize(), resolvedTheme(), resolvedPalette(), destroy() }`; `autoResize` (padrão `true`) redimensiona o gráfico junto com o container; a preferência de movimento reduzido é lida ao criar o gráfico, num `setOption` com `notMerge: true` e na troca de tema ou de paleta; `echarts` é o ECharts a usar (o pacote inteiro por padrão, obrigatório em `@tooark/chart/core`).
- `resolveChartTheme(theme, element)`.
- `resolveTokenColors(tokens, { theme?, element? })` → `{ [token]: "rgba(...)" }`: as cores dos tokens `--ark-color-*` (nomes sem o prefixo: `success`, `danger`, `fg`, `surface-muted`) em sRGB, prontas para a `option`, para uma série levar um intent determinado enquanto a `palette="tokens"` distribui os intents numa ordem fixa. `theme` (padrão `auto`, o `color-scheme` de `element`) escolhe o lado, e `element` (padrão `document.body`) é onde as cores são lidas, então um override de marca num trecho da página vale ali. Um nome que não é token volta como `""`; fora do navegador ou sem o CSS dos tokens na página o resultado é `null`, como a `palette="tokens"` cai no `default`. Leia as cores de novo quando o tema mudar (`resolvedTheme` do `ark-chart`).
- `resolveChartLabels(lang, localeJson)` → os textos da tabela de dados.
- `ArkChartElement`: a classe do elemento que as duas entradas compartilham; o `ArkChart` a estende com o pacote inteiro, e `document.createElement("ark-chart")` é tipado como `ArkChartElement`.
- Tipos: `ArkChartOptions`, `ArkChartCoreOptions`, `ArkChartTheme`, `ArkChartRenderer`, `ArkChartTable`, `ArkChartLabels`, `ArkChartLang`, `ArkEChartsLib`, `ArkChartInstance`, `ArkTokenColorOptions`, `EChartsOption` (reexportado).

---

## 📝 Exemplos de Uso

### Um gráfico de barras que segue o tema da página

```ts
const chart = document.createElement("ark-chart");
chart.setAttribute("aria-label", "Visitas por dia da semana"); // sem nome, o leitor de tela acha um desenho vazio
chart.setAttribute("table", "sr-only"); // os mesmos números numa tabela, para leitores de tela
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

### Uma tela estreita

Com nomes longos, os padrões do ECharts não cabem num celular: a dica sai da tela, o título é cortado e a legenda cobre o eixo. O `tooltip.confine` e o `media` resolvem (`meses` e `series` são os seus, com quatro séries e `height="380px"`):

```js
const chart = document.querySelector("ark-chart");
chart.option = {
  title: { text: "Receita e custo por mês" },
  tooltip: { trigger: "axis", confine: true },
  legend: {},
  xAxis: { type: "category", data: meses },
  yAxis: { type: "value" },
  series,
  media: [
    {
      query: { maxWidth: 480 },
      option: {
        title: { textStyle: { fontSize: 14, lineHeight: 18, width: 260, overflow: "break" } },
        legend: { orient: "vertical", left: 0, bottom: 0, itemGap: 6 },
        grid: { bottom: 104 }
      }
    },
    {
      option: {
        title: { textStyle: { fontSize: 18, lineHeight: 24, width: null, overflow: "none" } },
        legend: { orient: "horizontal", left: "center", bottom: 0, itemGap: 10 },
        grid: { bottom: 60 }
      }
    }
  ]
};
```

- A consulta olha a largura do gráfico, e não a da janela.
- A última regra, sem `query`, é a que desfaz a estreita quando o gráfico volta a crescer (o celular girado de volta): repita nela cada campo que uma regra muda.
- O `grid.bottom` reserva o lugar da legenda: 104px para quatro séries, uns 20px a mais para cada outra. `legend.type: "scroll"` também cabe, mostrando uma ou duas séries por vez.
- Escreva o `lineHeight` onde o texto quebra: sem ele as linhas podem sair uma por cima da outra no WebKit.
- Um `dataZoom` do tipo `inside` prende o dedo, e a página não rola mais a partir do gráfico: no celular, prefira o `slider`.

| Gráfico         | Regra estreita                                                                                       | Última regra                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Barras deitadas | `yAxis: { axisLabel: { width: 110, overflow: "break", lineHeight: 14 } }, xAxis: { splitNumber: 3 }` | `yAxis: { axisLabel: { width: null, overflow: "none", lineHeight: 14 } }, xAxis: { splitNumber: 5 }` |
| Pizza           | `series: [{ radius: 80, center: ["50%", 120], label: { show: false } }]`, e a mesma legenda          | `series: [{ radius: "60%", center: ["50%", "50%"], label: { show: true } }]`                         |

Depois de um toque a dica continua aberta. Para fechá-la com um toque em qualquer lugar da página:

```js
document.addEventListener("pointerdown", (event) => {
  if (!chart.contains(event.target)) chart.chart?.dispatchAction({ type: "hideTip" });
});
```

### Os números da dica no seu formato

```js
import { format } from "echarts/core";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

// Só o número: o ECharts trata o que volta como texto.
const dicaDoValor = { valueFormatter: (value) => moeda.format(value) };

// A dica inteira: isto é HTML, então escape o que vem de dados. Com trigger: "axis", params é uma lista.
const dicaInteira = {
  formatter: (params) => `<b>${format.encodeHTML(params.seriesName)}</b>: ${moeda.format(params.value)}`
};

// O resto do tooltip continua, como o confine e o trigger.
chart.option = { ...chart.option, tooltip: { ...chart.option.tooltip, ...dicaDoValor } };
```

### Um Sankey, com os fluxos numa tabela

Qualquer série do ECharts vale, não só as destes exemplos. O `table` não lê esta, então os mesmos fluxos vão para um `ark-data-view` (`@tooark/web-components`) ao lado, que é por onde os valores chegam ao leitor de tela:

```html
<ark-chart id="trafego" palette="tokens" aria-label="Para onde vão as visitas"></ark-chart>
<ark-data-view id="trafego-tabela" view="table" no-view-selector label="Para onde vão as visitas, em tabela"></ark-data-view>
```

```js
const links = [
  { source: "Busca", target: "Loja", value: 1200 },
  { source: "Loja", target: "Compra", value: 900 }
];

// A tabela primeiro: o ECharts lança um erro quando os fluxos fazem um ciclo, e os valores já estão na página.
const tabela = document.querySelector("#trafego-tabela");
tabela.columns = [
  { key: "source", label: "Origem", rowHeader: true },
  { key: "target", label: "Destino" },
  { key: "value", label: "Visitas" }
];
tabela.rows = links;

const nomes = [...new Set(links.flatMap((link) => [link.source, link.target]))];
document.querySelector("#trafego").option = {
  tooltip: {},
  series: [{ type: "sankey", data: nomes.map((name) => ({ name })), links }]
};
```

No `ark-chart-click`, o `event.detail.dataType` diz se foi um nó (`node`) ou um fluxo (`edge`). Com `@tooark/chart/core`, registre o `SankeyChart` (`echarts/charts`) no `echarts.use`.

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

### Séries que se distinguem sem a cor

A paleta `tokens` usa as cores dos estados, e algumas têm quase a mesma luminosidade: quem não vê o matiz toma uma série pela outra. A `warning`, que é a quarta, tem só 1,9:1 contra um fundo claro. Em barras e pizzas, o ECharts desenha um padrão por cima de cada cor:

```js
chart.option = {
  ...option,
  // label desligado: ligado, ele também escreve uma descrição do gráfico, em inglês
  aria: { enabled: true, label: { enabled: false }, decal: { show: true } }
};
```

Num gráfico de linhas, o padrão só chega à legenda. Dê a cada linha um traço e um símbolo, e o nome no fim dela:

```js
const tracos = ["solid", "dashed", "dotted"];
const simbolos = ["circle", "rect", "triangle"];

chart.option = {
  grid: { right: 72 }, // espaço para os nomes
  xAxis: { type: "category", data: ["T1", "T2", "T3"] },
  yAxis: { type: "value" },
  series: regioes.map(({ name, data }, index) => ({
    type: "line",
    name,
    data,
    lineStyle: { type: tracos[index % 3] },
    symbol: simbolos[index % 3],
    symbolSize: 8,
    endLabel: { show: true, formatter: "{a}" }
  }))
};
```

Uma lista em `option.color` põe as suas cores no lugar da paleta. Com o `@tooark/chart/core`, o `aria` pede o `AriaComponent` (`echarts/components`).

---

## 📋 Dependências

Instaladas automaticamente, salvo as marcadas como peer, que ficam por sua conta (os ranges são os que o pacote declara).

| Pacote                                                           | Versão     | Descrição                                                  |
| ---------------------------------------------------------------- | ---------- | ---------------------------------------------------------- |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.14.1    | Design tokens (cores, tamanhos, motion) e tipos primitivos |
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
