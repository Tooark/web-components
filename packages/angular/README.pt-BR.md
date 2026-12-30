# @tooark/angular

[![npm](https://img.shields.io/npm/v/@tooark/angular?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/angular)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

Wrappers Angular standalone dos Tooark Web Components: `@Input()` para os atributos, `@Output()` para os eventos customizados, Ivy parcial, seguro para SSR.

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

O pacote `@tooark/angular` fornece:

- um componente standalone por elemento (`ArkButtonComponent`, `ArkInputComponent`, `ArkDialogComponent`, …) com o seletor `<ark-*-wrapper>` e `CUSTOM_ELEMENTS_SCHEMA`;
- `@Input()` ligados aos atributos do elemento (`[attr.*]`), inputs de objeto serializados para você (`events`, `options` e o `localeJson` do calendário e do datepicker; nos demais o `localeJson` é uma string JSON), e as `rows` do editor chave/valor atribuídas como propriedade;
- `@Output()` reemitindo os eventos customizados (`arkClose`, `arkSelect`, `changed`, …) como o `CustomEvent` original ou, no calendário, relógio, datepicker, carrossel e agenda (`arkChange`, `arkSlideChange`, `arkEventClick`, …), o `detail` dele;
- os elementos se registram com o primeiro wrapper, só no navegador, e numa página que veio do servidor depois que o Angular a hidratou: todos pelo `@tooark/angular`, só o do wrapper pelo `@tooark/angular/elements` (veja [Configuração](#️-configuração));
- compilado com ng-packagr em Ivy parcial: funciona em builds AOT de produção;
- `toast`, `showToast`, `dismissToast`, `announce` e `setArkLocale`, `getArkLocale`, `observeArkLocale` (o idioma padrão do app) reexportados do `@tooark/core`.

---

## 🔧 Instalação

```bash
pnpm add @tooark/angular @tooark/web-components
```

O `@tooark/angular` já traz `@tooark/web-components`, `@tooark/core` e `@tooark/tokens`; adicione o `@tooark/web-components` também às suas dependências, porque o `angular.json` aponta para a folha de estilo dele e gerenciadores com dependências isoladas (pnpm) não colocam pacotes transitivos na raiz do seu `node_modules`.

Peer dependencies: `@angular/core` e `@angular/common` ≥ 21.2.19 (o piso de segurança do workspace).

---

## ⚙️ Configuração

Adicione a folha de estilo ao `angular.json` (ou importe-a do seu `styles.css` global) e importe os componentes wrapper onde usar; nada a registrar à mão:

```json
// angular.json → projects.<app>.architect.build.options
"styles": ["node_modules/@tooark/web-components/dist/styles.css", "src/styles.css"]
```

**Bundles menores: `@tooark/angular/elements`.** A entrada principal registra todos os elementos no primeiro wrapper, então uma tag `ark-*` crua ao lado de um wrapper simplesmente funciona, e o bundle leva todos eles: num `ng build` de produção, cerca de 507 kB a mais no app (medido na 1.10.0, como os números seguintes), sem contar o Angular e com o `@tooark/core`. A entrada secundária `@tooark/angular/elements` exporta os mesmos wrappers, e cada um registra só o próprio elemento e o que ele cria por dentro ou coordena (os itens de um menu, o input e o calendário de um datepicker): cerca de 28 kB para o `ArkButtonComponent`, 64 kB para `ArkButtonComponent`, `ArkDialogComponent` e `ArkInputComponent`. Os wrappers que você não usa saem pelo otimizador do Angular CLI nos builds de produção. Importe todos os wrappers dela: um import do `@tooark/angular` em qualquer lugar do app, seu ou de uma biblioteca, traz de volta o registro de todos os elementos. Uma tag `ark-*` crua que você escreve sem o wrapper fica, então, por sua conta, com o `registerTooarkElements` do `@tooark/web-components`.

```ts
import { ArkButtonComponent, ArkDialogComponent } from "@tooark/angular/elements";
```

Nada avisa quando um import do `@tooark/angular` volta: o app funciona, só que maior. Deixe o linter recusar esse caminho exato; o `@tooark/angular/elements` e as outras subpaths continuam livres. No Biome (no ESLint a regra é `no-restricted-imports`):

```json
{
  "linter": {
    "rules": {
      "style": {
        "noRestrictedImports": {
          "level": "error",
          "options": { "paths": { "@tooark/angular": "Import it from @tooark/angular/elements." } }
        }
      }
    }
  }
}
```

O linter não vê um import feito por uma biblioteca. Esse aparece no build de produção: procure nos arquivos `.js` gerados uma tag que o app não usa, como `ark-scheduler`. Deixe o `.css` fora da busca, porque ele tem todas as tags.

**Renderização no servidor.** Os wrappers funcionam com `provideClientHydration()`, com a repetição de eventos e a hidratação incremental incluídas. O servidor envia as tags `ark-*` com o seu conteúdo, e cada elemento monta as partes internas no navegador: os wrappers registram os elementos quando o componente raiz e a rota inicial terminam de hidratar, ou um segundo depois do primeiro render se a rota demorar mais. Três casos dependem de você:

- **Métodos do `element` enquanto a página carrega.** Numa página hidratada o elemento ainda não os tem no `ngAfterViewInit`. Espere o registro:

  ```ts
  afterNextRender(async () => {
    await customElements.whenDefined("ark-dialog");
    this.dialog.element?.show();
  });
  ```

- **Uma parte que hidrata depois** (uma rota lenta, um `@defer` com `hydrate on …`) encontra os elementos registrados. Um wrapper sem conteúdo (`<ark-input-wrapper>`, `<ark-select-wrapper>`…) hidrata normalmente ali e mantém o que a pessoa já digitou. Um com conteúdo é renderizado de novo no navegador: o resultado sai certo, mas o texto digitado dentro dele antes disso se perde, e num bloco `hydrate on interaction` o primeiro clique só hidrata o bloco.
- **Tags `ark-*` cruas** (sem wrapper): não chame `registerTooarkComponents()` antes do `bootstrapApplication()`, ou o Angular encontra nós que não espera (NG0500). Chame quando o app estiver estável: `inject(ApplicationRef).whenStable().then(() => registerTooarkComponents())`.

**Com o zone.js** os temporizadores e os ouvintes internos dos elementos rodam fora da zona do Angular, então um relógio ou um carrossel na tela não dispara detecção de mudanças nem deixa o app instável. O seu código continua rodando dentro dela: os outputs, a função `valueField` do editor chave/valor e o que você passa aos pacotes laterais (gráfico, código, diagrama, wysiwyg), cujos elementos ficam na zona.

---

## 📦 Componentes

Um componente standalone por elemento: `ark-button` → `ArkButtonComponent` (`<ark-button-wrapper>`), `ark-kv-editor` → `ArkKvEditorComponent` (`<ark-kv-editor-wrapper>`), e assim por diante.

- Inputs: os atributos do elemento em camelCase (`iconOnly`, `stepMinutes`, `localeJson`) mais `ariaLabel` no input, textarea, select, combobox, datepicker, otp-input, checkbox, radio, radio-group, switch, slider, toggle, color-swatches, shape-picker, button, button-group, copy-button, avatar, breadcrumb, dialog, drawer, popover, paleta de comandos, menu, menu-group, paginação e árvore, e no gráfico, no editor de código, no diagrama e no editor wysiwyg das entradas secundárias (o gráfico e o diagrama também recebem `ariaLabelledby` e `ariaDescribedby`, com o `id` de um texto da página); inputs de objeto onde importam (`events`, `rows`, `options`, `valueField` no editor chave/valor, e `columns`, `selected`, `cardRender`, `rowIntent` e `rowIntentLabel` no data view). No data view o conteúdo de uma célula é um `<ng-template arkDataViewCell="<key>" let-row>` e `<ng-template arkDataViewCard let-row>` desenha o corpo de um card (importe `ArkDataViewCellDirective` e `ArkDataViewCardDirective`); os templates são checados com o componente que os declara.
- Outputs: os eventos customizados em camelCase (`(arkClose)` no dialog e no drawer, `(arkSelect)` no menu e na paleta, `(changed)` no select e no editor chave/valor, …) entregando o `CustomEvent`; `(arkChange)` no calendário, no relógio e no datepicker, `(arkInvalid)` no datepicker, `(arkSlideChange)` no carrossel e `(arkEventClick)`/`(arkSlotClick)`/`(arkViewChange)`/`(arkRangeChange)` na agenda entregam o próprio `detail`; eventos nativos sobem do controle interno (`(input)` no input: leia `$any($event.target).value`).
- Estado: atributos como `open` são a fonte da verdade (`[open]="bool"` + `(arkClose)`). `(arkOpen)`/`(arkClose)` nos wrappers de dialog, drawer, paleta de comandos, menu e popover só emitem para o evento do próprio elemento, e `(arkClose)` no wrapper das abas só para as abas dele: os eventos do DOM borbulham, e os de um overlay de dentro (um menu num diálogo) não são reemitidos pelo wrapper de fora. O `(arkToggle)` do `ark-accordion-wrapper` dispara só para as seções dele e o do `ark-accordion-item-wrapper` só para ela mesma (um accordion aninhado num painel fica com os seus). O `(arkQuery)` nos wrappers da paleta de comandos e do combobox só emite para o do próprio elemento (os dois elementos o emitem). O mesmo vale para `(arkResize)` no split pane, `(arkSlideChange)` no carrossel, `(arkCollapse)` no nav, `(changed)` no stepper, `(arkToggle)` no grupo do nav e os outputs da árvore e do data view: um deles dentro de outro (um split pane num painel de outro) não é reemitido pelo de fora. `(input)`/`(change)` no `ark-input-wrapper` são listeners nativos, e um controle seu em `slot="prefix"`/`slot="suffix"` manda os dele por ali: confira `$event.target` quando puser um.
- Elemento: todo wrapper expõe o elemento `ark-*` que renderiza em `element`, tipado como a classe do elemento (`null` antes da view): `@ViewChild(ArkDialogComponent) dialog!: ArkDialogComponent;` e depois `this.dialog.element?.show()`. As view children `*Ref` que alguns wrappers já tinham continuam, por compatibilidade.
- Host do wrapper: o wrapper é um elemento próprio em volta do `ark-*`, então só os inputs chegam ao elemento. Um `id`, `class`, `style` ou `data-*` escrito na tag `<ark-*-wrapper>` fica no wrapper (atribua pelo `element`), e o `aria-label` vai pelo input `ariaLabel`; eventos nativos como `(click)` sobem até o wrapper. Um `for` da biblioteca que cita o `id` de um wrapper (o gatilho do menu e do popover, a origem do botão de copiar, a faixa de um painel de abas) chega ao elemento `ark-*` de dentro.
- Links: o `href` dos wrappers do botão, do card, do item de nav e do item de breadcrumb chega ao `<a>` como está. O Angular neutraliza `javascript:` num `<a>`, e aqui não: confira antes um endereço que vem de uma pessoa ou de outro sistema ([uma função para isso](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#links-que-vêm-dos-seus-usuários)).
- Layout: o wrapper também é uma caixa própria (`display: inline`); numa grade ou numa linha flex sua, quem vira o item e estica é o wrapper, e não o elemento de dentro. Para o elemento ser o item, tire a caixa no seu CSS, nos wrappers que você usa assim: `ark-input-wrapper:not([slot]), ark-card-wrapper:not([slot]) { display: contents; }`. Deixe de fora um wrapper posicionado por `slot` e os slides de um carrossel, e note que uma margem ou uma largura posta no wrapper deixa de valer. Os wrappers de um item filho (`ark-step-wrapper`, `ark-nav-item-wrapper`, `ark-tab-panel-wrapper`…) e de um painel que abre por cima da página (dialog, drawer, menu, popover, paleta de comandos) já não têm caixa, pelo CSS da biblioteca: sem atributo `style`, então uma CSP sem `'unsafe-inline'` não barra.
- Tags `ark-*` cruas: adicione `schemas: [CUSTOM_ELEMENTS_SCHEMA]` ao seu componente e chame a função `registerTooark*()` no navegador.
- Tags `ark-*` cruas, atributos: ligue o atributo, e não a propriedade. Nem todo atributo tem uma propriedade JS de mesmo nome, então `[disabled]="true"` num `<ark-input>` cria uma que ninguém lê, e o campo continua livre, sem erro nenhum. Escreva `[attr.disabled]="travado ? '' : null"` para um booleano (`false` o liga, como no HTML; só `null` o tira) e `[attr.label]="nome"` para um texto. Os wrappers aceitam `[disabled]="travado"`.

### Pacotes laterais (entradas secundárias)

`@tooark/angular/chart` (`ArkChartComponent`, `<ark-chart-wrapper>`), `@tooark/angular/code` (`ArkCodeEditorComponent`, `<ark-code-editor-wrapper>`) e `@tooark/angular/wysiwyg` (`ArkWysiwygEditorComponent`, `ArkWysiwygViewerComponent`) envolvem os pacotes laterais sem trazê-los para a entrada principal: instale `@tooark/chart`, `@tooark/code` ou `@tooark/wysiwyg` (peers opcionais) com os peers deles. `[option]`, `[value]`, as listas e funções do editor de código e o `[content]`/`[uploadFile]` do wysiwyg são property bindings, reatribuídos só com valor novo; um editor controlado mantém o cursor. Outputs: `(chartClick)`; `(changed)`, `(arkSubmit)`, `(arkFormatError)` no editor de código (`$event.detail.value`); `(changed)` (o JSON do Tiptap em `$event.detail`) e `(uploadError)` no editor wysiwyg. Cada wrapper chama o `registerTooark*()` do próprio pacote e expõe `element`.

`@tooark/angular/chart-core` é o mesmo `ArkChartComponent` sem o registro, para o app que registra o `<ark-chart>` com o ECharts que monta a partir do `echarts/core` (`registerTooarkChart(echarts)` de `@tooark/chart/core`, @tooark/chart 1.12+, antes do bootstrap do app): mesmo seletor `<ark-chart-wrapper>`; nada nele importa o `@tooark/chart` como valor, então o pacote `echarts` inteiro fica fora do bundle. Nas duas subpaths, `table` (`"sr-only"` | `"visible"`) liga a tabela de dados do gráfico, com os cabeçalhos no `lang` e no `localeJson` (@tooark/chart 1.12+).

`@tooark/angular/diagram` (`ArkDiagramComponent`, `<ark-diagram-wrapper>`) faz o mesmo para o `@tooark/diagram` (peer opcional, sem dependência própria): `[spec]` e `[highlight]` são property bindings, reatribuídos só com valor novo, e `[selected]`, `[selectedEdge]`, `[interactive]`, `[selectableEdges]`, `edgeRouting`, `[noFlow]`, `theme`, `lang`, `localeJson`, `ariaLabel`, `ariaLabelledby` e `ariaDescribedby` são inputs; outputs `(arkSelect)` e `(arkHover)` (`$event.detail.id` e `$event.detail.kind`, `node` ou `edge`), só os do próprio diagrama.

Quatro atributos do `ark-diagram` para tela estreita e toque pedem o `@tooark/diagram` 1.15+: `[minScale]`, `[followHighlight]`, `[labelLines]` e `[clearable]`. O `inferDiagramZones(spec)`, da mesma versão, aninha as zonas pelas coordenadas; chame-o quando os dados chegam, ou dentro de um `computed()`, nunca no template: um `spec` novo desenha o diagrama de novo.

### Testes

No Testing Library, procure um campo pelo papel e pelo nome: `getByRole("textbox", { name: "E-mail" })`, em que o nome é o `label` ou o `ariaLabel` que você deu a ele. Essa consulta acha só o controle. Uma consulta pelo `placeholder` acha dois ou três nós e falha por ambiguidade, porque o atributo está também no elemento `ark-*` e, quando você o escreve sem colchetes, no wrapper. O campo da paleta de comandos é um `combobox`, e o nome dele é o `placeholder`. O motivo está no [README da raiz](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#hooks-para-testes-e2e), em "Atributos espelhados no host".

Referência completa de atributos, guia de tema e hooks de E2E: [https://github.com/Tooark/web-components/blob/main/README.pt-BR.md](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md) · exemplos vivos com testes de interação: [Storybook](https://tooark.com/web-components/).

---

## 📝 Exemplos de Uso

### Um formulário com diálogo de confirmação e toast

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
      <ark-input-wrapper
        label="Nome"
        [value]="nome"
        [required]="true"
        (input)="nome = $any($event.target).value"
      ></ark-input-wrapper>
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

### Rotear o `ark-navigate` pelo seu router

O `ark-navigate` borbulha de todo link `ark-*` (`ark-nav-item-wrapper`, `ark-button-wrapper`, `ark-card-wrapper` e `ark-breadcrumb-item-wrapper` com `href`), então um listener na raiz roteia todos eles, tags cruas incluídas. Ele só dispara num clique simples: um clique com modificador, `target="_blank"` ou `download` (`ark-button-wrapper`, o único que o aceita) nunca o emite e fica com o navegador, como os links do próprio router, e um clique que o seu app já cancelou também não o emite. Links para outro site também ficam com o navegador.

O Router do Angular, no componente raiz, ouvindo o `document` pelo `host`. O `value` do nav segue a rota, então o item atual segue junto.

```ts
import { Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { ArkNavComponent, ArkNavItemComponent } from "@tooark/angular";
import { filter, map } from "rxjs";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, ArkNavComponent, ArkNavItemComponent],
  host: { "(document:ark-navigate)": "route($event)" },
  template: `
    <ark-nav-wrapper [value]="path()">
      <ark-nav-item-wrapper href="/courses" label="Cursos" />
      <ark-nav-item-wrapper href="/settings" label="Configurações" />
    </ark-nav-wrapper>
    <router-outlet />
  `
})
export class AppComponent {
  private readonly router = inject(Router);
  protected readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url.split(/[?#]/)[0])
    ),
    { initialValue: "" }
  );

  // Roteia os cliques simples de todo link ark-* pelo Router do Angular.
  protected route(event: Event): void {
    if (event.defaultPrevented) return; // um handler próprio do app já roteou
    const { href } = (event as CustomEvent<{ href: string | null }>).detail;
    if (!href) return; // um item de nav sem href: roteie pelo `event.detail.value` no handler do próprio nav
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return; // outro site: o navegador segue o link
    event.preventDefault();
    void this.router.navigateByUrl(url.pathname + url.search + url.hash);
  }
}
```

Com um caminho base (`basename`, `basepath`, `createWebHistory("/app/")`, `<base href>`), o `href` da página o inclui, e o router espera o caminho sem ele: tire-o antes de rotear.

### Levar o foco quando a rota muda

Um app de página única troca a tela sem carregar uma página: o leitor de tela não diz nada, e o foco fica no link ou cai no `<body>`. Dê ao `<h1>` de cada tela um `tabindex="-1"` e chame o `routeChanged()` da receita ["Quando a rota muda"](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#receitas) do README da raiz quando o router emite o `NavigationEnd`: ele leva o foco a esse título, que então é lido, sem precisar de `announce()`.

### Um cabeçalho de página e um indicador

Duas das [receitas](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md#receitas) do README da raiz, em componentes. O CSS das classes está lá: ponha-o na folha global, porque os estilos de um componente não chegam ao elemento que o wrapper desenha.

```ts
import { Component } from "@angular/core";
import {
  ArkBadgeComponent,
  ArkBreadcrumbComponent,
  ArkBreadcrumbItemComponent,
  ArkButtonComponent,
  ArkCardComponent
} from "@tooark/angular";

@Component({
  selector: "app-ambientes",
  imports: [
    ArkBadgeComponent,
    ArkBreadcrumbComponent,
    ArkBreadcrumbItemComponent,
    ArkButtonComponent,
    ArkCardComponent
  ],
  template: `
    <header class="page-header">
      <ark-breadcrumb-wrapper>
        <ark-breadcrumb-item-wrapper href="/projetos">Projetos</ark-breadcrumb-item-wrapper>
        <ark-breadcrumb-item-wrapper>Ambientes</ark-breadcrumb-item-wrapper>
      </ark-breadcrumb-wrapper>
      <div class="page-header-row">
        <div class="page-header-title">
          <h1>Ambientes</h1>
          <p>Onde os testes rodam.</p>
        </div>
        <div class="page-header-actions">
          <ark-button-wrapper variant="outline">Importar</ark-button-wrapper>
          <ark-button-wrapper intent="primary">Novo ambiente</ark-button-wrapper>
        </div>
      </div>
    </header>
    <div class="stats">
      <ark-card-wrapper heading="Requisições" [headingLevel]="2" padding="sm">
        <p class="stat-value">1.284</p>
        <ark-badge-wrapper intent="success" variant="soft" size="sm">12% a mais que na semana passada</ark-badge-wrapper>
      </ark-card-wrapper>
    </div>
  `
})
export class AmbientesComponent {}
```

### Um elemento cru de um pacote lateral

```ts
import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, ViewChild } from "@angular/core";
import { registerTooarkChart } from "@tooark/chart";

@Component({
  selector: "app-vendas",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<ark-chart #chart height="320px"></ark-chart>`
})
export class VendasComponent implements AfterViewInit {
  @ViewChild("chart") chart!: ElementRef<HTMLElement & { option: object }>;

  ngAfterViewInit(): void {
    registerTooarkChart(); // só no navegador: proteja com isPlatformBrowser em SSR
    this.chart.nativeElement.option = { series: [{ type: "bar", data: [120, 200, 150] }] };
  }
}
```

---

## 📋 Dependências

Instaladas automaticamente, salvo as marcadas como peer, que ficam por sua conta (os ranges são os que o pacote declara).

| Pacote                                                                           | Versão                   | Descrição                                                            |
| -------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)                     | ^1.14.1                  | Tipos, i18n, serviços de toast/announce, motion e helpers de overlay |
| [`@tooark/web-components`](https://www.npmjs.com/package/@tooark/web-components) | ^1.14.1                  | Os Custom Elements `ark-*` e a folha de estilo deles                 |
| [`tslib`](https://www.npmjs.com/package/tslib)                                   | ^2.9.1                   | Helpers de runtime do TypeScript                                     |
| [`@angular/common`](https://www.npmjs.com/package/@angular/common)               | >=21.2.19 (peer)         | Angular common                                                       |
| [`@angular/core`](https://www.npmjs.com/package/@angular/core)                   | >=21.2.19 (peer)         | Núcleo do Angular (piso de segurança do workspace)                   |
| [`@tooark/chart`](https://www.npmjs.com/package/@tooark/chart)                   | >=1.0.0 (peer opcional)  | ark-chart, para as subpaths `/chart` e `/chart-core`                 |
| [`@tooark/code`](https://www.npmjs.com/package/@tooark/code)                     | >=1.6.0 (peer opcional)  | ark-code-editor, para a subpath `/code`                              |
| [`@tooark/diagram`](https://www.npmjs.com/package/@tooark/diagram)               | >=1.12.0 (peer opcional) | ark-diagram, para a subpath `/diagram`                               |
| [`@tooark/wysiwyg`](https://www.npmjs.com/package/@tooark/wysiwyg)               | >=1.0.0 (peer opcional)  | ark-wysiwyg-*, para a subpath `/wysiwyg`                             |

---

## 🪪 Contribuição

Contribuições são bem-vindas! Abra issues e pull requests no repositório [Tooark/web-components](https://github.com/Tooark/web-components/issues); o [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) cobre o fluxo, a convenção de commits e o checklist. O `@tooark/angular` é publicado em conjunto com todos os outros pacotes `@tooark/*`, numa única versão.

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
