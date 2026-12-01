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
- o ECharts é peer dependency: a versão é sua (o engine importa o pacote `echarts` inteiro, então não há tree-shaking).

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

---

## 📦 Componentes

### `ark-chart`

- Atributos: `theme` (`auto` | `light` | `dark`, padrão `auto`), `palette` (`default` | `tokens`, padrão `default`; `tokens` monta o tema do ECharts a partir dos tokens `--ark-color-*` da página, no lado que o `theme` resolve: séries nos intents primary, info, success, warning, danger e neutral, texto, eixos e legenda em `fg`/`fg-muted`, linhas de grade em `border`, tooltip em `surface-raised`, fundo transparente, e as mesmas cores de texto e linha no gauge e no radar (faixas do radar em `surface-muted`); cada cor é convertida para sRGB, já que a maioria dos tokens é `oklch()`, que o ECharts não lê; o `option.color` continua vencendo, e sem o CSS dos tokens na página, os estilos do `@tooark/core` ou do `@tooark/web-components`, cai no `default`), `renderer` (`canvas` | `svg`), `height` (comprimento CSS, padrão `320px`), `auto-resize` (`"false"` desliga; onde não existe `ResizeObserver`, como no jsdom, o gráfico renderiza do mesmo jeito, sem acompanhar o tamanho), `testid`, `aria-label`/`aria-labelledby` (o host vira `role="img"` com esse nome, a menos que você tenha dado um `role`; sem eles nada muda, e a descrição gerada pelo ECharts, `option.aria`, continua disponível; com nome e `option.aria: { enabled: true }`, o host também passa a ser descrito por esse texto gerado, o tipo, o título, as séries e os valores, por `aria-describedby` a uma cópia oculta que o componente mantém em dia, já que dentro de um `role="img"` o contêiner do ECharts não seria lido; o seu `aria-describedby` vence. O texto vem em inglês, o idioma padrão do ECharts: escreva `option.aria.label.description`, ou os modelos de `option.aria.label`, no seu idioma).
- Propriedades: `option` (o `EChartsOption`; atribuir re-renderiza com `notMerge`), `resolvedTheme`, `resolvedPalette` (`tokens` só quando os tokens foram encontrados), `chart` (só leitura: a instância do ECharts, para exportar com `getDataURL()` ou `renderToSVGString()` com `renderer="svg"`, `dispatchAction` e eventos além do clique; `null` antes do primeiro render e enquanto desconectado, e uma instância nova sempre que `theme`, `palette` ou `renderer` recriam o gráfico, então leia na hora de usar em vez de guardar).
- Eventos: `ark-chart-click` com os params do ECharts em `detail`.
- Hooks: o contêiner do gráfico (`[part="canvas"]`) leva `data-ark="chart"` e o `testid` como `data-testid`; a cópia oculta da descrição, só com nome e `option.aria`, leva `data-ark="chart-description"` e `<testid>-description`.
- Tamanho: o gráfico ocupa a largura do contêiner e a altura do atributo `height`. Num contêiner que encolhe ao conteúdo (um item de flex, um layout centralizado), um bloco sem largura própria encolhe a poucos pixels: dê um `width` ao host nesse caso. Quando o gráfico renderiza dentro de um pai com `display: none` (uma aba fechada, uma seção recolhida), o ECharts não consegue medi-lo e registra `Can't get DOM width or height` uma vez; com `auto-resize` (o padrão) ele se redesenha no tamanho certo assim que o pai aparece.

### Engine

- `createChart(container, { option, theme?, palette?, renderer?, autoResize? })` → `{ chart, setOption(option, { notMerge }), setTheme(theme), setPalette(palette), resize(), resolvedTheme(), resolvedPalette(), destroy() }`; `autoResize` (padrão `true`) redimensiona o gráfico junto com o container.
- `resolveChartTheme(theme, element)`.
- `resolveTokenColors(tokens, { theme?, element? })` → `{ [token]: "rgba(...)" }`: as cores dos tokens `--ark-color-*` (nomes sem o prefixo: `success`, `danger`, `fg`, `surface-muted`) em sRGB, prontas para a `option`, para uma série levar um intent determinado enquanto a `palette="tokens"` distribui os intents numa ordem fixa. `theme` (padrão `auto`, o `color-scheme` de `element`) escolhe o lado, e `element` (padrão `document.body`) é onde as cores são lidas, então um override de marca num trecho da página vale ali. Um nome que não é token volta como `""`; fora do navegador ou sem o CSS dos tokens na página o resultado é `null`, como a `palette="tokens"` cai no `default`. Leia as cores de novo quando o tema mudar (`resolvedTheme` do `ark-chart`).
- Tipos: `ArkChartOptions`, `ArkChartTheme`, `ArkChartRenderer`, `ArkChartInstance`, `ArkTokenColorOptions`, `EChartsOption` (reexportado).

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
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.11.0    | Design tokens (cores, tamanhos, motion) e tipos primitivos |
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
