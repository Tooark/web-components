# @tooark/vue

[![npm](https://img.shields.io/npm/v/@tooark/vue?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/vue)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

Wrappers Vue 3 dos Tooark Web Components: props tipadas, eventos com o nome nativo entregando o `CustomEvent` (ou o `detail` dele), props de objeto serializadas para você.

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

O pacote `@tooark/vue` fornece:

- um `defineComponent` por elemento (`ArkButton`, `ArkInput`, `ArkDialog`, …) com props tipadas e `inheritAttrs: false`, então atributos extras e listeners nativos vão direto ao elemento;
- eventos customizados reemitidos com o nome nativo (`@ark-close`, `@ark-select`, `@change` no `ArkSelect`, …) entregando o `CustomEvent` ou, no calendário, datepicker, relógio, carrossel e agenda, o `detail` dele;
- props de objeto (`events`, `rows`, `options` e o `localeJson` de `ArkCalendar`/`ArkDatepicker`) serializadas ou atribuídas como propriedade para você (nos demais wrappers o `localeJson` é uma string JSON);
- os elementos se registram no primeiro render, só no navegador, e numa página renderizada no servidor (Nuxt) depois que o Vue assumiu o HTML: todos pelo `@tooark/vue`, só o do wrapper pelo `@tooark/vue/elements` (veja [Configuração](#️-configuração));
- `toast` e `setArkLocale`, `getArkLocale`, `observeArkLocale` (o idioma padrão do app) reexportados do `@tooark/core`.

---

## 🔧 Instalação

```bash
pnpm add @tooark/vue @tooark/web-components
```

O `@tooark/vue` já depende de `@tooark/web-components`, `@tooark/core` e `@tooark/tokens`, mas o pnpm não expõe dependências transitivas ao seu app, e o import da folha de estilo abaixo vem do `@tooark/web-components`: instale-o diretamente. O `toast` é reexportado pelo `@tooark/vue`.

Peer dependency: `vue` ≥ 3.2.

---

## ⚙️ Configuração

Importe a folha de estilo uma vez no `main.ts`. Se também usar tags `ark-*` cruas (pacotes laterais), avise o compilador de que são custom elements:

```ts
// main.ts
import "@tooark/web-components/styles.css";
```

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";

export default {
  plugins: [vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("ark-") } } })]
};
```

**Bundles menores: `@tooark/vue/elements`.** A entrada principal registra todos os elementos no primeiro wrapper, então uma tag `ark-*` crua ao lado de um wrapper simplesmente funciona, e o bundle leva todos eles: cerca de 481 kB minificado e antes da compressão, sem contar o Vue e o `@tooark/core`. O `@tooark/vue/elements` exporta os mesmos wrappers e tipos, e cada um registra só o próprio elemento e o que ele cria por dentro ou coordena (os itens de um menu, o input e o calendário de um datepicker): cerca de 22 kB para o `ArkButton`, 42 kB para `ArkButton`, `ArkDialog` e `ArkInput`. Importe todos os wrappers dela: um import do `@tooark/vue` em qualquer lugar do app, seu ou de uma dependência, traz de volta o registro de todos os elementos. Uma tag `ark-*` crua que você escreve sem o wrapper fica, então, por sua conta, com o `registerTooarkElements` do `@tooark/web-components`.

```ts
import { ArkButton, ArkDialog } from "@tooark/vue/elements";
```

**Renderização no servidor (Nuxt).** O servidor envia as tags `ark-*` com o seu conteúdo, e cada elemento monta as partes internas no navegador. Numa página que o Vue hidrata, os wrappers só registram os elementos quando o app está montado: registrados antes, eles acrescentariam nós que o Vue não espera e remove. Dois casos dependem de você:

- **Uma parte da página que hidrata depois** (um componente assíncrono, um `<Suspense>` dentro da página, `hydrate-on-*`) encontra os elementos já registrados. Os wrappers sem slot (`ArkInput`, `ArkSelect`, `ArkDataView`…) hidratam normalmente ali. Um com conteúdo no slot perde partes que o elemento já tinha montado (o rótulo de um `ArkRadioGroup`, os botões de um `ArkStepper`), e o Vue pode desenhar de novo o seu próprio conteúdo ali, sem o texto já digitado. Ponha `<ArkDeferHydration>` em volta do app para evitar isso, ou esses wrappers dentro de `<ClientOnly>`. Uma página do Nuxt com `await useFetch()` não entra nesse caso: os wrappers já esperam por ela.

  ```vue
  <!-- app.vue -->
  <script setup>
  import { ArkDeferHydration } from "@tooark/vue";
  </script>

  <template>
    <ArkDeferHydration>
      <NuxtPage />
    </ArkDeferHydration>
  </template>
  ```

  Dentro dele, os wrappers com conteúdo no slot só montam as partes internas depois que o Vue os hidratou, em qualquer ponto da página. Até lá mostram só o seu conteúdo (um card sem o `heading`, uma caixa de seleção sem o quadrado), e por isso ele fica desligado se você não o puser.

- **Tags `ark-*` cruas** (sem wrapper): registre-as depois da hidratação, e não no corpo de um plugin de cliente. No Nuxt, isso é `onNuxtReady(() => registerTooarkComponents())`.

---

## 📦 Componentes

Um wrapper por elemento, com o nome dele: `ark-button` → `ArkButton`, `ark-kv-editor` → `ArkKvEditor`, `ark-command-palette` → `ArkCommandPalette` + `ArkCommandItem`.

- Props: os atributos do elemento em camelCase (`iconOnly`, `stepMinutes`, `localeJson`), `testid` para os hooks de E2E, mais as propriedades JS onde importam (`events`, `rows`, `options`, `sizes`, `valueField` no `ArkKvEditor`, e `columns`, `selected`, `cardRender`, `rowIntent` e `rowIntentLabel` no `ArkDataView`). No `ArkDataView` o conteúdo de uma célula é o slot com escopo `#cell-<key>="{ row, column, value, index, view }"` e `#card="{ row, index }"` desenha o corpo de um card, teleportados para as células e reativos como qualquer slot; um `render` de coluna que devolve VNodes também funciona.
- Eventos: os customizados com o nome nativo (`@ark-close` em `ArkDialog`/`ArkDrawer`, `@ark-select` em `ArkMenu`/`ArkCommandPalette`, `@change` em `ArkSelect`/`ArkKvEditor` com `$event.detail`, …); `@ark-change` em `ArkCalendar`/`ArkDatepicker`/`ArkClock`, `@ark-slide-change` em `ArkCarousel` e `@ark-event-click`/`@ark-slot-click`/`@ark-view-change`/`@ark-range-change` em `ArkScheduler` entregam o próprio `detail`; eventos nativos sobem do controle interno (`@input` em `ArkInput`: leia `$event.target.value`).
- Estado: atributos como `open` são a fonte da verdade (`:open="bool"` + `@ark-close`). `@ark-open`/`@ark-close` em `ArkDialog`, `ArkDrawer`, `ArkCommandPalette`, `ArkMenu` e `ArkPopover` só são emitidos para o evento do próprio elemento, e `@ark-close` em `ArkTabs` só para as abas dele: os eventos do DOM borbulham, e os de um overlay de dentro (um `ArkMenu` num diálogo) não são reemitidos pelo componente de fora. O `@ark-query` em `ArkCommandPalette` e `ArkCombobox` só é emitido para o do próprio elemento (os dois elementos o emitem). O mesmo vale para `@ark-resize` em `ArkSplitPane`, `@ark-slide-change` em `ArkCarousel`, `@ark-collapse` em `ArkNav`, `@change` em `ArkStepper`, `@ark-toggle` em `ArkNavGroup` e os eventos de `ArkTree` e `ArkDataView`: um deles dentro de outro (um split pane num painel de outro) não é reemitido pelo de fora. `@ark-toggle` em `ArkAccordion` é emitido só para as seções dele e em `ArkAccordionItem` só para ela mesma (um accordion aninhado num painel fica com os seus). `@input`/`@change` em `ArkInput` são listeners nativos no host, e um controle seu em `slot="prefix"`/`slot="suffix"` manda os dele por ali: confira `$event.target` quando puser um.

### Pacotes laterais (subpaths)

`@tooark/vue/chart` (`ArkChart`), `@tooark/vue/code` (`ArkCodeEditor`) e `@tooark/vue/wysiwyg` (`ArkWysiwygEditor`, `ArkWysiwygViewer`) envolvem os pacotes laterais sem trazê-los para a entrada principal: instale `@tooark/chart`, `@tooark/code` ou `@tooark/wysiwyg` (peers opcionais) com os peers deles. `option`, `value`, as listas e funções do editor de código (mantenha `extensions` estável, `markRaw`) e o `content`/`uploadFile` do wysiwyg entram como propriedades, sem o proxy do Vue e só quando a referência muda; um editor controlado mantém o cursor. Eventos: `@ark-chart-click`; `@change`, `@ark-submit`, `@ark-format-error` no editor de código (`$event.detail.value`); `@ark-wysiwyg-change` (o JSON do Tiptap em `$event.detail`) e `@ark-wysiwyg-upload-error` no editor wysiwyg.

`@tooark/vue/chart-core` é o mesmo `ArkChart` sem o registro, para o app que registra o `<ark-chart>` com o ECharts que monta a partir do `echarts/core` (`registerTooarkChart(echarts)` de `@tooark/chart/core`, @tooark/chart 1.12+, antes de montar o app): nada nele importa o `@tooark/chart` como valor, então o pacote `echarts` inteiro fica fora do bundle. Nas duas subpaths, `table` (`"sr-only"` | `"visible"`) liga a tabela de dados do gráfico, com os cabeçalhos no `lang` e no `localeJson` (@tooark/chart 1.12+).

`@tooark/vue/diagram` (`ArkDiagram`) faz o mesmo para o `@tooark/diagram` (peer opcional, sem dependência própria): `spec` e `highlight` entram como propriedades, desembrulhadas do proxy do Vue e só quando a referência muda; `selected` e `selectedEdge` só são gravados quando você os passa, então um novo render não apaga a seleção do usuário; `selectableEdges` e `edgeRouting` entram como atributos. Eventos: `@ark-select` e `@ark-hover` (`$event.detail.id` e `$event.detail.kind`, `node` ou `edge`), só os do próprio diagrama.

Referência completa de atributos, guia de tema e hooks de E2E: [https://github.com/Tooark/web-components/blob/main/README.pt-BR.md](https://github.com/Tooark/web-components/blob/main/README.pt-BR.md) · exemplos vivos com testes de interação: [Storybook](https://tooark.com/web-components/).

---

## 📝 Exemplos de Uso

### Um formulário com diálogo de confirmação e toast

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
    <ArkInput label="Nome" :value="nome" required @input="nome = ($event.target as HTMLInputElement).value" />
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

### Rotear o `ark-navigate` pelo seu router

O `ark-navigate` borbulha de todo link `ark-*` (`ArkNavItem`, `ArkButton`, `ArkCard` e `ArkBreadcrumbItem` com `href`), então um listener na raiz roteia todos eles, tags cruas incluídas. Ele só dispara num clique simples: um clique com modificador, `target="_blank"` ou `download` (`ArkButton`, o único que o aceita) nunca o emite e fica com o navegador, como os links do próprio router, e um clique que o seu app já cancelou também não o emite. Links para outro site também ficam com o navegador.

Vue Router, no `main.ts`, junto do `app.use(router)`:

```ts
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";

createApp(App).use(router).mount("#app");

// Roteia os cliques simples de todo link ark-* pelo Vue Router.
document.addEventListener("ark-navigate", (event) => {
  if (event.defaultPrevented) return; // um handler próprio do app já roteou
  const { href } = (event as CustomEvent<{ href: string | null }>).detail;
  if (!href) return; // um item de nav sem href: roteie pelo `event.detail.value` no handler do próprio nav
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return; // outro site: o navegador segue o link
  event.preventDefault();
  void router.push(url.pathname + url.search + url.hash);
});
```

No layout, o `value` do nav segue a rota, então o item atual segue junto.

```vue
<script setup lang="ts">
import { ArkNav, ArkNavItem } from "@tooark/vue";
import { useRoute } from "vue-router";

const route = useRoute();
</script>

<template>
  <ArkNav :value="route.path">
    <ArkNavItem href="/courses">Cursos</ArkNavItem>
    <ArkNavItem href="/settings">Configurações</ArkNavItem>
  </ArkNav>
  <RouterView />
</template>
```

No Nuxt, o mesmo listener vai num plugin de cliente (`plugins/ark-navigate.client.ts`, `defineNuxtPlugin`) e roteia com `navigateTo(path)`. Com um caminho base (`basename`, `basepath`, `createWebHistory("/app/")`, `<base href>`), o `href` da página o inclui, e o router espera o caminho sem ele: tire-o antes de rotear.

### Um elemento cru de um pacote lateral

```vue
<script setup lang="ts">
import { registerTooarkCode } from "@tooark/code";
import { onMounted, ref } from "vue";

const editor = ref<HTMLElement & { value: string }>();
onMounted(() => {
  registerTooarkCode();
  editor.value!.value = JSON.stringify({ ola: "mundo" }, null, 2);
});

function salvar(valor: string) {
  localStorage.setItem("config", valor);
}
</script>

<template>
  <ark-code-editor ref="editor" language="json" @change="salvar($event.detail.value)" />
</template>
```

---

## 📋 Dependências

Instaladas automaticamente, salvo as marcadas como peer, que ficam por sua conta (os ranges são os que o pacote declara).

| Pacote                                                                           | Versão                   | Descrição                                                            |
| -------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)                     | ^1.13.1                  | Tipos, i18n, serviços de toast/announce, motion e helpers de overlay |
| [`@tooark/web-components`](https://www.npmjs.com/package/@tooark/web-components) | ^1.13.1                  | Os Custom Elements `ark-*` e a folha de estilo deles                 |
| [`vue`](https://www.npmjs.com/package/vue)                                       | >=3.2 (peer)             | Vue 3                                                                |
| [`@tooark/chart`](https://www.npmjs.com/package/@tooark/chart)                   | >=1.0.0 (peer opcional)  | ark-chart, para as subpaths `/chart` e `/chart-core`                 |
| [`@tooark/code`](https://www.npmjs.com/package/@tooark/code)                     | >=1.6.0 (peer opcional)  | ark-code-editor, para a subpath `/code`                              |
| -------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------- |
| [`@tooark/diagram`](https://www.npmjs.com/package/@tooark/diagram)               | >=1.12.0 (peer opcional) | ark-diagram, para a subpath `/diagram`                               |
| [`@tooark/wysiwyg`](https://www.npmjs.com/package/@tooark/wysiwyg)               | >=1.0.0 (peer opcional)  | ark-wysiwyg-*, para a subpath `/wysiwyg`                             |

---

## 🪪 Contribuição

Contribuições são bem-vindas! Abra issues e pull requests no repositório [Tooark/web-components](https://github.com/Tooark/web-components/issues); o [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) cobre o fluxo, a convenção de commits e o checklist. O `@tooark/vue` é publicado em conjunto com todos os outros pacotes `@tooark/*`, numa única versão.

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
