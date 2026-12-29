# @tooark/motion

[![npm](https://img.shields.io/npm/v/@tooark/motion?logo=npm&color=CB3837)](https://www.npmjs.com/package/@tooark/motion)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](https://github.com/Tooark/web-components/blob/main/LICENSE)

Helpers opt-in de animação sobre a lib Motion, calibrados pelos tokens de motion Tooark: entradas escalonadas, scroll reveal, reordenação FLIP e gestos de swipe com física de spring.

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

O pacote `@tooark/motion` fornece:

- `arkStaggerEnter(targets, options)`: entrada de uma lista com os presets `fade`/`slide-*`/`scale`, `interval` e `from` (`first`, `last`, `center`);
- `arkReveal(targets, options)`: animação de entrada quando os elementos entram na viewport (`once`, `amount`, `margin`), devolve a função que para;
- `arkFlip(targets, mutate, options)`: mede, aplica a sua mutação de DOM (reordenar, inserir, filtrar) e anima cada item até a nova posição com spring (`stiffness`, `damping`);
- `arkSwipe(element, options)`: gesto de ponteiro num eixo com `threshold`, `velocityThreshold`, `feedback` de arrasto e `resistance`, chamando `onSwipe(direction, { delta, velocity })`;
- todos respeitam `prefers-reduced-motion`; `arkStaggerEnter` e `arkReveal` também leem os tokens `--ark-duration-*`/`--ark-ease-*`/`--ark-motion-distance` (`arkFlip` e `arkSwipe` animam com spring, sem duração nem curva de token); as primitivas da Motion (`animate`, `spring`, `stagger`, `inView`, …) são reexportadas;
- nada aqui é exigido pelos componentes: o `@tooark/core` já traz uma camada de motion sem dependências.

---

## 🔧 Instalação

```bash
pnpm add @tooark/motion   # traz motion, @tooark/core e @tooark/tokens
```

---

## ⚙️ Configuração

Sem registro: importe os helpers que usar. Durações, easings e distância de slide do `arkStaggerEnter`/`arkReveal` vêm dos tokens na página (`@tooark/web-components/styles.css` ou `@tooark/core/styles.css`); sem eles valem os espelhos JS (durações e distância do `@tooark/tokens`, curvas da tabela bezier do próprio pacote).

---

## 📦 Componentes

- `arkStaggerEnter(targets, { preset?, duration?, ease?, distance?, interval?, from? })` → `Promise<void>`.
- `arkReveal(targets, { preset?, duration?, ease?, distance?, once?, amount?, margin? })` → função que para.
- `arkFlip(targets, mutate, { stiffness?, damping? })` → `Promise<void>`.
- `arkSwipe(element, { axis?, threshold?, velocityThreshold?, feedback?, resistance?, onSwipe })` → função de dispose.
- `targets`: um seletor, um elemento, um array ou uma `NodeList` (`ArkMotionTargets`).
- `duration`: um token (`quick`, `default`, `slow`…) ou um número em milissegundos. `ease`: um token (`out`, `standard`, `overshoot`…), uma curva do CSS (`"ease-in-out"`, `"cubic-bezier(0.2, 0, 0, 1)"`), um array de quatro pontos ou um nome da lib Motion (`easeInOut`, `backOut`, `circIn`…). Qualquer outro valor cai no padrão.
- O `arkReveal` espera aparecer a fração `amount` do alvo (um quarto, por padrão). Um alvo tão alto que esse pedaço nunca cabe na tela entra quando o começo dele passa do meio. Prefira os cards ou as linhas à seção inteira, ou passe `amount: "some"`: dentro de uma área rolável baixa, um alvo muito alto pode não entrar.
- O `arkSwipe` não atrapalha os botões, links e campos de dentro do elemento: o aperto só vira gesto depois de 4 px, e nunca a partir de um campo com o mouse. Quando o navegador assume o ponteiro para rolar a página, o elemento volta ao lugar e o `onSwipe` não é chamado.
- Reexportados da Motion: `animate`, `hover`, `inView`, `press`, `scroll`, `spring`, `stagger`.
- Tipos: `ArkMotionPlusOptions`, `ArkStaggerOptions`, `ArkRevealOptions`, `ArkFlipOptions`, `ArkSwipeOptions`, `ArkSwipeDirection`, `ArkSwipeInfo`, `ArkMotionPreset`, `ArkMotionTargets`.

---

## 📝 Exemplos de Uso

### Entrada escalonada de lista e scroll reveal

```ts
import { arkReveal, arkStaggerEnter } from "@tooark/motion";

await arkStaggerEnter(".resultados > li", { preset: "slide-up", interval: 40, from: "first" });

const parar = arkReveal(".card", { preset: "fade", once: true, amount: 0.3 });
// ao desmontar: parar();
```

### Reordenação FLIP e uma linha com swipe para arquivar

```ts
import { arkFlip, arkSwipe } from "@tooark/motion";

const lista = document.querySelector("ul")!;
await arkFlip(Array.from(lista.children), () => {
  lista.prepend(lista.lastElementChild!); // qualquer mutação de DOM: reordenar, inserir, filtrar
});

const dispose = arkSwipe(linha, {
  axis: "x",
  threshold: 64,
  onSwipe: (direcao) => {
    if (direcao === "left") arquivar(linha);
  }
});
```

### Em React, Vue e Angular

Os helpers são funções comuns, então não precisam de wrapper: chame depois que os elementos existem e chame a função de parar/dispose devolvida quando o componente sai. Passe elementos de uma ref em vez de um seletor, porque um seletor procura no `document` inteiro e animaria também as outras instâncias do componente.

```tsx
// React
useEffect(() => arkReveal(listRef.current!.querySelectorAll(":scope > li"), { preset: "fade", once: true }), []);
```

```ts
// Vue
let stop = () => {};
onMounted(() => (stop = arkSwipe(row.value!, { axis: "x", onSwipe: archive })));
onBeforeUnmount(() => stop());

// Angular
ngAfterViewInit(): void {
  this.stop = arkReveal(this.list.nativeElement.querySelectorAll(":scope > li"), { preset: "fade" });
}
ngOnDestroy(): void {
  this.stop?.();
}
```

---

## 📋 Dependências

Instaladas automaticamente, salvo as marcadas como peer, que ficam por sua conta (os ranges são os que o pacote declara).

| Pacote                                                           | Versão   | Descrição                                                            |
| ---------------------------------------------------------------- | -------- | -------------------------------------------------------------------- |
| [`@tooark/core`](https://www.npmjs.com/package/@tooark/core)     | ^1.13.1  | Tipos, i18n, serviços de toast/announce, motion e helpers de overlay |
| [`@tooark/tokens`](https://www.npmjs.com/package/@tooark/tokens) | ^1.13.1  | Design tokens (cores, tamanhos, motion) e tipos primitivos           |
| [`motion`](https://www.npmjs.com/package/motion)                 | ^14.14.0 | Biblioteca de animação Motion (spring, scroll, gestos)               |
| [`tslib`](https://www.npmjs.com/package/tslib)                   | ^2.9.1   | Helpers de runtime do TypeScript                                     |

---

## 🪪 Contribuição

Contribuições são bem-vindas! Abra issues e pull requests no repositório [Tooark/web-components](https://github.com/Tooark/web-components/issues); o [CONTRIBUTING.md](https://github.com/Tooark/web-components/blob/main/CONTRIBUTING.md) cobre o fluxo, a convenção de commits e o checklist. O `@tooark/motion` é publicado em conjunto com todos os outros pacotes `@tooark/*`, numa única versão.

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
