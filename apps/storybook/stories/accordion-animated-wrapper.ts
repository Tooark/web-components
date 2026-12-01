import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do `animated` do accordion (não é uma story: o nome
// do arquivo fica fora do glob). A cena, igual nos três, dentro de um contêiner com `--ark-duration-default: 60s`
// (a animação fica parada no começo até a conferência a terminar, sem depender do relógio): um ark-accordion com
// `animated` e duas seções sem o atributo, "Conta" (aberta) e "Avisos N" (N muda a cada render), e uma seção solta
// "Detalhes" com `animated` e aberta. `rerender` desenha a cena de novo com outro N: o wrapper da seção não pode
// tirar o atributo que o accordion gravou.

export async function expectAccordionAnimatedWrapper(
  scope: HTMLElement,
  rerender: () => void | Promise<void>
): Promise<void> {
  const accordion = scope.querySelector("ark-accordion") as HTMLElement;
  const items = (): HTMLElement[] => Array.from(accordion.querySelectorAll<HTMLElement>("ark-accordion-item"));
  const alone = Array.from(scope.querySelectorAll<HTMLElement>("ark-accordion-item")).find(
    (item) => !accordion.contains(item)
  ) as HTMLElement;
  const stamped = (): Promise<void> =>
    waitFor(() => expect(items().map((item) => item.hasAttribute("animated"))).toEqual([true, true]));
  const running = (): number => [...items(), alone].reduce((sum, item) => sum + item.getAnimations().length, 0);

  // O que nasce aberto não anima: o framework grava `open` no mesmo passo em que insere a seção.
  await expect(running()).toBe(0);
  await expect(items()[0]).toHaveAttribute("open");
  await expect(alone).toHaveAttribute("open");
  await expect(accordion).toHaveAttribute("animated");
  await expect(items()).toHaveLength(2);
  await stamped();
  await expect(alone).toHaveAttribute("animated");

  await rerender();
  await waitFor(() => expect(items()[1]).toHaveAttribute("heading", "Avisos 2"));
  await stamped();
  await expect(alone).toHaveAttribute("animated");
  await expect(running()).toBe(0);

  // Abrir a segunda pelo cabeçalho: a altura anima nas duas (a que abre e a que fecha) e o estado muda na hora.
  (items()[1].querySelector('[data-ark="accordion-item-trigger"]') as HTMLButtonElement).click();
  await expect(items()[1]).toHaveAttribute("open");
  await expect(items()[0]).not.toHaveAttribute("open");
  await expect(items()[1].getAnimations()).toHaveLength(1);
  await expect(items()[0].getAnimations()).toHaveLength(1);
  await expect(items()[0]).toHaveAttribute("data-ark-closing");
  for (const item of items()) for (const animation of item.getAnimations()) animation.finish();
  await waitFor(() => expect(items()[0]).not.toHaveAttribute("data-ark-closing"));
  await expect(running()).toBe(0);
}
