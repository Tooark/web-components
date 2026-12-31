import type { ArkScheduler } from "@tooark/web-components";
import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do que muda pela largura do componente (não é uma
// story: o nome do arquivo fica fora do glob). A cena, igual nos três: um ark-scheduler com view "auto" e breakpoint
// 480, e um ark-carousel com cinco slides `article`, slidesPerView 3 e minSlideWidth 240. O `clear` tira breakpoint e
// minSlideWidth, como um app que deixa de passar os dois.

export async function expectComponentWidthWrapper(scope: HTMLElement, clear: () => void): Promise<void> {
  const scheduler = scope.querySelector("ark-scheduler") as ArkScheduler;
  const slides = Array.from(scope.querySelectorAll<HTMLElement>("article"));
  await expect(slides).toHaveLength(5);
  const shows = (view: string, perView: number): Promise<void> =>
    waitFor(() => {
      expect(scheduler.view).toBe(view);
      const room = (scope.querySelector("ark-carousel") as HTMLElement).clientWidth;
      const width = (room - (perView - 1) * 12) / perView;
      for (const slide of slides) expect(slide.getBoundingClientRect().width).toBeCloseTo(width, 0);
    });

  scope.style.width = "560px";
  await shows("week", 2);
  scope.style.width = "400px";
  await shows("agenda", 1);
  await expect(scheduler).toHaveAttribute("view", "auto");

  // Sem os dois, o breakpoint volta a ser 640 e os três slides aparecem em qualquer largura.
  scope.style.width = "560px";
  await shows("week", 2);
  clear();
  await shows("agenda", 3);
}
