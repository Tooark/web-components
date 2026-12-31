# @tooark/diagram

[![npm](https://img.shields.io/npm/v/@tooark/diagram?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/diagram)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

`<ark-diagram>`: zonas aninhadas, nós e arestas desenhados em SVG como Custom Element, com destaque por passo, seleção por mouse e teclado e uma descrição em texto gerada — mais o engine imperativo para uso sem o elemento. Sem dependência de terceiros.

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

O pacote `@tooark/diagram` fornece:

- `ark-diagram`, um visualizador: zonas que se aninham (conta › região › rede › sub-rede), nós com rótulo, segunda linha e ícone, e arestas com rótulo, rota e setas, tudo nas coordenadas de um `spec` passado como propriedade JS; o SVG escala para a largura do host e mantém a proporção do `spec`;
- `highlight`, um passo de um roteiro: os ids listados acendem (um ponto animado percorre cada aresta acesa) ou ficam marcados como falha, e o resto esmaece;
- `interactive`: os nós viram botões com uma parada de Tab, setas, Home/End, Enter/Espaço para selecionar e Esc para limpar, e com `selectable-edges` as conexões também (a linha ou o rótulo dela); `ark-select` e `ark-hover` avisam o app;
- `edge-routing`: linhas retas (o padrão) ou em ângulo reto, para o diagrama inteiro, e cada aresta pode dizer a sua;
- acessibilidade desde o começo: sem `interactive` o diagrama é uma imagem (`role="img"`) descrita por um texto gerado (zonas, nós, conexões e o estado do destaque), ou uma figura com esse texto em listas (`description-format`); com ele, cada nó é nomeado pelo rótulo e pelo caminho de zonas e descrito pelo estado e pelas conexões, com o sentido de cada uma;
- cores em variáveis CSS (`--ark-diagram-*`) sobre os tokens `--ark-color-*`, então claro e escuro seguem a página sem folha de estilo para importar;
- `createDiagram(container, options)`, o mesmo desenho sem o elemento.

Fora desta versão: arrastar, conectar e redimensionar (um editor), layout automático (a rota em ângulo reto só põe as quinas entre caixas fixas), zoom e pan, exportação. O `spec` traz ids estáveis e coordenadas absolutas, então o app pode calcular o layout antes de entregá-lo: com uma biblioteca de layout, mantenha os ids estáveis, converta o centro para o canto (veja `x`/`y` abaixo) e ponha os pontos de cada rota em `points`.

O componente foi pensado para desenhos que uma pessoa lê, de até algumas centenas de itens. No Chromium, 200 nós e 400 arestas levam cerca de 0,2 s para desenhar, e cada passo do destaque, poucos milissegundos; com milhares de nós, o primeiro desenho leva vários segundos.

---

## 🔧 Instalação

```bash
pnpm add @tooark/diagram
```

---

## ⚙️ Configuração

Registre o elemento uma vez (só no navegador). O pacote injeta uma folha de estilo pequena no primeiro uso (`<style id="ark-diagram-styles">`, todo seletor dentro de `:where()`, então qualquer regra sua ganha); as cores leem os tokens `--ark-color-*` quando a página os tem (`@tooark/web-components/styles.css` ou `@tooark/core/styles.css`) e, sem eles, usam um par claro/escuro próprio:

```ts
import { registerTooarkDiagram } from "@tooark/diagram";

registerTooarkDiagram();
```

Em React, Vue ou Angular use o wrapper da subpath de cada pacote (`@tooark/react/diagram`, `@tooark/vue/diagram`, `@tooark/angular/diagram`), que registra o elemento por você. A tag também funciona diretamente. Em JavaScript direto e no Angular a ordem não importa: um `spec` ou `highlight` atribuído antes desta chamada é aplicado quando o elemento faz o upgrade. No React e no Vue, chame antes de montar o app: numa tag que ainda não foi registrada eles gravam o `spec` como texto, e nada é desenhado. Numa página renderizada no servidor, onde o registro espera a hidratação, use o wrapper (ou, no Vue, `:spec.prop`, que vale em qualquer ordem).

Com uma Content-Security-Policy que bloqueia estilos inline, o `<style>` injetado não vale. Sirva o mesmo CSS você mesmo: grave o `diagramCss` (exportado) num arquivo no build e ligue-o com `id="ark-diagram-styles"` (`DIAGRAM_STYLE_ID`); o pacote não injeta nada quando um elemento com esse id já está na página.

---

## 📦 Componentes

### `ark-diagram`

- `spec` (propriedade JS): `{ width, height, zones?, nodes, edges? }`. Coordenadas absolutas, em unidades do `viewBox` (`0 0 width height`); `x`/`y` é o canto superior esquerdo; a partir do centro, `cx - width / 2` e `cy - height / 2`, com `DIAGRAM_NODE_SIZE` num nó sem tamanho próprio.
  - **Zona**: `{ id, label, x, y, width, height, parent?, category?, description? }`. `parent` (id de uma zona) dá a hierarquia ao texto acessível; o desenho segue a geometria, das zonas externas para as internas.
  - **Nó**: `{ id, label, sublabel?, x, y, width? (128), height? (56), zone?, category?, icon?, description? }`. Um rótulo que não cabe é cortado com reticências; o texto inteiro fica no nome acessível e, sem `interactive`, numa dica do navegador. `icon` é uma URL de imagem: http(s), caminho relativo ou `data:image/*`; qualquer outra é ignorada.
  - **Aresta**: `{ id, from, to, label?, points?, direction? ("forward" | "both" | "none", padrão "forward"), dashed?, category?, routing?, selectable?, description? }`. Reta (`routing: "straight"`), sem `points` liga os centros dos dois nós, cortada na borda de cada um, e com `points` (`[[x, y], …]`) passa por eles em ordem, em linha reta. Em ângulo reto (`routing: "orthogonal"`), só tem trechos horizontais e verticais e sai e chega pelo meio de um lado: duas caixas lado a lado (ou uma sobre a outra) que dividem pelo menos metade da menor se ligam por uma reta no meio da faixa em comum; senão a aresta sai pelo lado que encara o destino e faz duas quinas no meio do vão, a pelo menos 20 unidades de cada borda (no meio de um vão menor que 40). Com `points` anda 20 unidades para fora antes da primeira quina (direto ao primeiro ponto quando ele está alinhado com a caixa), passa por eles com uma quina entre dois pontos desalinhados (primeiro na horizontal) e faz a última quina a 20 unidades do destino. Sem `routing` a aresta segue o `edge-routing` do diagrama, e sem `selectable`, o `selectable-edges`. O rótulo fica no meio do trajeto, com fundo.
  - O que não tem id, geometria finita ou referência válida fica de fora sem derrubar o resto: aresta para um nó desconhecido não é desenhada, nó numa zona desconhecida fica sem zona, id repetido fica no primeiro.
- `highlight` (propriedade JS): `{ nodes?, edges?, zones?, failedNodes?, failedEdges?, description? }`, listas de ids e o texto do passo para o leitor de tela, que abre a descrição do diagrama nos dois modos (dizer que o passo mudou é com o app, como no roteiro abaixo). O que acende ganha a cor ativa (`--ark-diagram-active`, padrão o token primary) e contorno mais grosso; nó com falha ganha a cor de perigo mais um selo com X, aresta com falha ganha essa cor e um traço mais curto que o do `dashed`, nunca só a cor. Com algum id na lista, os outros nós e arestas esmaecem (`--ark-diagram-dim-opacity`, padrão `0.35`), e o texto deles também, que cai abaixo dos 4,5:1 da WCAG 1.4.3: com `--ark-diagram-dim-text-opacity: 1` o texto e a caixa atrás dele ficam como estão, e só os contornos, as linhas e os ícones esmaecem. As zonas só esmaecem quando o passo lista zonas.
- Atributos:
  - `selected` — id do nó selecionado (aqui é um texto, não um booleano), desenhado com um anel nos dois modos e citado na descrição gerada sem `interactive`. Com `interactive`, clique, Enter e Espaço reescrevem e Esc tira; um id que não está no `spec` fica guardado e vale quando o nó chegar.
  - `interactive` — os nós viram `role="button"` com `aria-pressed`, o host `role="group"`. Um nó é descrito pelo estado e pelas conexões em cada sentido ("Envia para … Recebe de …"), cada uma com o rótulo, o estado e a `description` dela (a de uma aresta clicável fica no botão da própria aresta); o host, pelas zonas acesas ou com `description`. Uma parada de Tab (o nó selecionado, senão o primeiro), setas vão ao nó mais próximo naquela direção, Home/End ao primeiro e ao último. Esc limpa a seleção e só é consumido quando há uma: dentro de um `ark-dialog` o primeiro Esc limpa e o segundo fecha o dialog.
  - `selected-edge` — id da aresta selecionada, desenhada nos dois modos como uma moldura opaca ao longo da linha, na cor do anel (pelo menos 3:1 contra a superfície), com a linha ainda visível no meio. A seleção é uma só: gravar `selected-edge` tira o `selected`, e o contrário também; um elemento que conecta com os dois (HTML, ou propriedades gravadas antes do registro) fica com a aresta.
  - `selectable-edges` — com `interactive`, as arestas também são botões (`role="button"` com `aria-pressed`, nomeadas pela conexão, "Balanceador para Aplicação: :8080"): um clique na linha (uma faixa larga e transparente o recebe) ou no rótulo seleciona, elas entram nas setas (pelo meio do trajeto; as que dividem esse ponto andam uma a uma, na ordem do `spec`) e depois dos nós no Home/End, e o foco aparece como uma faixa tracejada ao longo da linha. Uma aresta com `selectable` no `spec` vence o atributo, nos dois sentidos. Ida e volta entre os mesmos nós ficam uma em cima da outra, e o mouse só alcança a de cima: dê `points` a uma delas, ou use uma aresta só com `direction: "both"`.
  - `edge-routing` — `straight` (padrão) ou `orthogonal` (linhas em ângulo reto), para as arestas sem `routing` próprio.
  - `no-flow` — sem o ponto animado nas arestas acesas. O ponto também para com `prefers-reduced-motion` e com `--ark-diagram-flow-duration: 0ms`. Sozinho ele não tem fim, e `--ark-diagram-flow-iterations: 3` o tira depois dessas voltas (`0`: sem ponto; um valor que não é número: sem fim); ele corre de novo quando a aresta se apaga e acende, e quando o `no-flow` é desligado. Passando de 5 segundos ao todo, a duração vezes as voltas, a página precisa de um botão de pausa (WCAG 2.2.2), como no roteiro abaixo.
  - `description-format` — sem `interactive`, a forma da descrição gerada: `text` (padrão), um texto só no `aria-describedby`, que o leitor de tela lê do começo ao fim, ou `list`, um título e uma lista para as zonas, os nós e as conexões, fora da tela, que ele percorre item por item. Com `list` o host é um `role="figure"`: o ARIA torna apresentacional tudo o que está dentro de uma imagem, então não escreva `role="img"` no host. Com `interactive` nada muda, porque os botões já contam tudo.
  - `theme` — `auto` (padrão, segue o `color-scheme` da página), `light` ou `dark`.
  - `lang`, `locale-json` — idioma do nome padrão e da descrição gerada (`en`, `pt`, `es`, também com região, ou `custom`, que parte do inglês; sem `lang`, o padrão de `setArkLocale()`), e um JSON que troca esses textos chave a chave por cima de qualquer um deles.
  - `aria-label` / `aria-labelledby` — o nome do diagrama; sem eles, "Diagrama" no idioma do elemento. Um `role` ou um `aria-describedby` seu fica como está.
  - `testid`.
- Propriedades: `spec`, `highlight`, `selected`, `selectedEdge`, `interactive`, `selectableEdges`, `edgeRouting`, `noFlow`, `descriptionFormat`, `theme`, `localeJson`, `resolvedTheme` (só leitura), `focusNode(id)` (foca um nó com `interactive`; `false` quando ele não existe), `focusEdge(id)` (foca uma aresta clicável; `false` quando ela não existe ou não é clicável).
- Eventos (`bubbles`, `composed`): `ark-select`, só com `interactive`, com `detail: { id, kind }` (`kind` é `node` ou `edge`) quando o usuário seleciona um nó ou uma aresta (`id: null` quando o Esc limpa, com o `kind` do que saiu; `selected` ou `selected-edge` já está atualizado), nunca por uma mudança feita pelo app nem para o item que já estava selecionado; `ark-hover` com `detail: { id, kind }` quando muda o item sob o ponteiro (nós nos dois modos, arestas quando clicáveis) ou o item com o foco, com `interactive` (os dois nulos quando nenhum). Um app controlado devolve o id pelo `kind`: `selected` para um nó, `selectedEdge` para uma aresta. O menu e a paleta de comandos também emitem `ark-select`: num listener num ancestral, confira o `event.target`.
- Hooks: `data-ark="diagram"` no `<svg>` (com o `testid` como `data-testid`), e `diagram-zone`, `diagram-node`, `diagram-edge`, `diagram-edge-label`, `diagram-flow`, `diagram-description` e, para os textos dos botões com `interactive`, `diagram-item-descriptions` nas partes (com `<testid>-<parte>`). Zonas, nós, arestas, rótulos e pontos levam o id do `spec` em `data-id`: `[data-ark="diagram-node"][data-id="db"]`. Zonas, nós e arestas levam o destaque em `data-state` (`active`, ou `failed` em nós e arestas) e a categoria em `data-category`; o nó ou a aresta com a seleção, `data-selected`.
- Cores: `category` é um nome seu (letras, números e hífen) e pega a cor da variável CSS `--ark-diagram-category-<nome>` que você define; os sete intents (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`) funcionam sem CSS (o `warning` usa a cor do anel de foco dele: o amarelo em si não chega a 3:1 num fundo claro). A categoria é só uma cor: quando ela diz algo de que o leitor precisa, escreva também no `sublabel` ou na `description`. Outras variáveis, cada uma com um padrão sobre os tokens: `--ark-diagram-zone-bg`, `--ark-diagram-zone-border`, `--ark-diagram-node-bg`, `--ark-diagram-node-hover-bg`, `--ark-diagram-node-border`, `--ark-diagram-node-fg`, `--ark-diagram-node-muted`, `--ark-diagram-edge`, `--ark-diagram-edge-label-bg`, `--ark-diagram-active`, `--ark-diagram-failed`, `--ark-diagram-selected`, `--ark-diagram-dim-opacity`, `--ark-diagram-dim-text-opacity`, `--ark-diagram-flow-duration`, `--ark-diagram-flow-iterations`.
- Tamanho: o host é um bloco com a largura do contêiner; a altura segue a proporção do `spec`. Num contêiner que encolhe ao conteúdo, dê uma `width` ao host.

### Engine

- `createDiagram(container, { spec?, highlight?, selected?, selectedEdge?, interactive?, selectableEdges?, edgeRouting?, flow? (true), descriptionFormat?, theme?, labels?, testid?, onSelect?, onHover? })` → `{ svg, descriptionId, setSpec, setHighlight, setSelected, setSelectedEdge, setInteractive, setSelectableEdges, setEdgeRouting, setFlow, setDescriptionFormat, setTheme, setLabels, setTestId, resolvedTheme(), focusNode(id), focusEdge(id), destroy() }`. Desenha o `<svg>` e as descrições ocultas dentro do `container` e não dá papel nem nome ao contêiner: dê a ele um nome, `aria-describedby={instance.descriptionId}` e `role="img"`, ou `role="group"` com `interactive`; com `descriptionFormat: "list"`, `role="figure"` e nenhum `aria-describedby`.
- `resolveDiagramLabels(lang, localeJson?)`, `isSafeIconUrl(url)`, `DIAGRAM_NODE_SIZE`, `diagramCss` e `DIAGRAM_STYLE_ID`.
- Tipos: `ArkDiagramDescriptionFormat`, `ArkDiagramSpec`, `ArkDiagramZone`, `ArkDiagramNode`, `ArkDiagramEdge`, `ArkDiagramEdgeDirection`, `ArkDiagramEdgeRouting`, `ArkDiagramItemKind`, `ArkDiagramHighlight`, `ArkDiagramSelectDetail`, `ArkDiagramHoverDetail`, `ArkDiagramLabels`, `ArkDiagramLang`, `ArkDiagramTheme`, `ArkDiagramOptions`, `ArkDiagramInstance`.

---

## 📝 Exemplos de Uso

### Um roteiro pela rede

```ts
import { registerTooarkDiagram } from "@tooark/diagram";

registerTooarkDiagram();
const diagram = document.createElement("ark-diagram");
diagram.setAttribute("aria-label", "Caminho da requisição");
diagram.setAttribute("lang", "pt");
diagram.spec = {
  width: 640,
  height: 300,
  zones: [
    { id: "vpc", label: "Rede principal", x: 160, y: 20, width: 460, height: 260, category: "info" },
    {
      id: "public",
      label: "Sub-rede pública",
      x: 180,
      y: 60,
      width: 200,
      height: 200,
      parent: "vpc",
      category: "success"
    }
  ],
  nodes: [
    { id: "internet", label: "Internet", x: 10, y: 120 },
    { id: "lb", label: "Balanceador", sublabel: "HTTPS :443", x: 200, y: 120, zone: "public" },
    { id: "app", label: "Aplicação", x: 440, y: 120, zone: "vpc", category: "primary" }
  ],
  edges: [
    { id: "e1", from: "internet", to: "lb", label: "0.0.0.0/0" },
    { id: "e2", from: "lb", to: "app", label: ":8080" }
  ]
};
document.body.append(diagram);

const steps = [
  { description: "Passo 1 de 2: a requisição chega ao balanceador.", nodes: ["internet", "lb"], edges: ["e1"] },
  { description: "Passo 2 de 2: o balanceador escolhe a aplicação.", nodes: ["lb", "app"], edges: ["e2"] }
];
const status = document.querySelector("#passo")!; // <p id="passo" role="status"></p>
let atual = 0;
function mostrar(): void {
  diagram.highlight = steps[atual];
  status.textContent = steps[atual].text;
}
mostrar();
document.querySelector("#proximo")!.addEventListener("click", () => {
  atual = (atual + 1) % steps.length;
  mostrar();
});
const pausa = document.querySelector("#pausa")!; // <button id="pausa" aria-pressed="false">Pausar animação</button>
pausa.addEventListener("click", () => {
  diagram.noFlow = !diagram.noFlow;
  pausa.setAttribute("aria-pressed", String(diagram.noFlow));
});
```

O `role="status"` é o que diz ao leitor de tela que o passo mudou; um app que tem o `@tooark/core` pode chamar `announce(texto)` no lugar dele. A `description` do passo fica para quem chega ao diagrama depois.

### Selecionar um nó ou uma conexão

```ts
diagram.setAttribute("interactive", "");
diagram.setAttribute("selectable-edges", ""); // as conexões também recebem clique
diagram.setAttribute("edge-routing", "orthogonal"); // linhas em ângulo reto
diagram.addEventListener("ark-select", (event) => {
  const { id, kind } = (event as CustomEvent<{ id: string | null; kind: "node" | "edge" | null }>).detail;
  mostrarDetalhes(kind, id); // o app decide o que um nó ou uma aresta selecionados significam
});
diagram.selected = "app"; // pelo app: sem evento
diagram.selectedEdge = "e2"; // a seleção é uma só: isto tira o `selected`
```

Uma aresta pode dizer a sua: `{ id: "e3", from: "lb", to: "app", routing: "straight", selectable: false }` fica reta e sem clique num diagrama em ângulo reto com `selectable-edges`.

Uma tela de toque não tem o Esc que limpa a seleção, e tocar de novo no nó selecionado não emite nada. Ofereça um botão que a limpe e, quando a seleção abre uma gaveta com os detalhes, limpe-a ao fechar a gaveta, para o mesmo nó abri-la outra vez:

```ts
botaoLimpar.addEventListener("click", () => {
  diagram.selected = null;
  diagram.selectedEdge = null;
});
gaveta.addEventListener("ark-close", (event) => {
  // O `ark-close` de um componente de dentro também sobe até a gaveta.
  if (event.target === gaveta) diagram.selected = null;
});
```

### Categorias suas

```css
ark-diagram {
  --ark-diagram-category-rede: light-dark(#7c3aed, #a78bfa);
  --ark-diagram-category-banco: light-dark(#be185d, #f472b6);
}
```

### Uma conexão bloqueada

`failedEdges` é de um passo. Para uma conexão bloqueada em todos os passos, ponha o estado no `label` (é o que o leitor de tela ouve), a cor numa categoria sua e um prefixo no `id`, que deixa o CSS alcançar a linha, o rótulo e o ponto:

```ts
const aresta = { id: "blocked-app-db", from: "app", to: "db", label: "bloqueada", category: "blocked", dashed: true };
```

```css
ark-diagram {
  --ark-diagram-category-blocked: var(--ark-color-danger, #dc2626);
}
ark-diagram [data-ark^="diagram-edge"][data-id^="blocked-"] {
  --ark-diagram-dim-opacity: 1;
  --ark-diagram-active: var(--ark-diagram-category-blocked);
}
ark-diagram [data-ark="diagram-flow"][data-id^="blocked-"] {
  display: none;
}
```

Com uma porta no rótulo, escreva os dois: `":5432, bloqueada"`. Se o app também usa `failedEdges`, escolha uma cor que não seja a de perigo, para os dois estados não ficarem iguais.

### O engine sem o elemento

```ts
import { createDiagram } from "@tooark/diagram";

const host = document.querySelector<HTMLElement>("#mapa")!;
const instance = createDiagram(host, { spec, highlight, theme: "auto" });
host.setAttribute("role", "img");
host.setAttribute("aria-label", "Mapa da rede");
host.setAttribute("aria-describedby", instance.descriptionId);
instance.setHighlight(proximoPasso);
instance.destroy();
```

---

## 📋 Dependências

Instaladas automaticamente; o pacote não tem peer dependency.

| Pacote                                                           | Versão  | Descrição                                                  |
| ---------------------------------------------------------------- | ------- | ---------------------------------------------------------- |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.14.1 | Design tokens (cores, tamanhos, motion) e tipos primitivos |
| [`tslib`](https://www.npmjs.com/package/tslib)                   | ^2.9.1  | Helpers de runtime do TypeScript                           |

---

## 🪪 Contribuição

Contribuições são bem-vindas! Abra issues e pull requests no repositório [Tooark/web-components](https://github.com/Tooark/web-components/issues); o [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) cobre o fluxo, a convenção de commits e o checklist. O `@tooark/diagram` é publicado em conjunto com todos os outros pacotes `@tooark/*`, numa única versão.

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
