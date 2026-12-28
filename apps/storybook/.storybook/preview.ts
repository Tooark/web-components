// Tailwind das stories (app consumidor) e CSS da lib, como um consumidor importaria.
import "./preview.css";
import "../../../packages/web-components/src/styles/index.css";
import { registerTooarkChart } from "@tooark/chart";
import { registerTooarkCode } from "@tooark/code";
import { registerTooarkDiagram } from "@tooark/diagram";
import { registerTooarkComponents } from "@tooark/web-components";
import { registerTooarkWysiwyg } from "@tooark/wysiwyg";
import { configure } from "storybook/test";

// Prazo das esperas (`waitFor`, `findBy*`): o padrão de 1 s vence antes do fim de uma animação numa máquina ocupada. A
// espera volta assim que a condição vale, então só fica mais lento o teste que falha.
configure({ asyncUtilTimeout: 10_000 });

registerTooarkComponents();
registerTooarkChart();
registerTooarkCode();
registerTooarkDiagram();
registerTooarkWysiwyg();

// O axe lê as cores no fim da story, e uma entrada ou saída pela metade tem o texto meio transparente: a mesma story
// passaria ou falharia conforme o instante. Este gancho roda antes dele e leva ao fim o que veio de
// `element.animate()`. As animações de CSS o próprio Storybook congela no último quadro, tocando ao contrário:
// terminá-las voltaria ao primeiro. Um laço não tem fim, e fica como está.
async function finishAnimations(): Promise<void> {
  // Só na suíte: na tela, o Storybook já espera a animação acabar.
  if (!("__vitest_browser__" in globalThis)) return;
  for (const animation of document.getAnimations()) {
    if (animation instanceof CSSAnimation || animation instanceof CSSTransition) continue;
    const end = animation.effect?.getComputedTiming().endTime;
    if (typeof end === "number" && Number.isFinite(end)) animation.finish();
  }
  // Quem espera o fim da saída para fechar (um popover) fecha na volta seguinte.
  await new Promise((resolve) => setTimeout(resolve));
}

const preview = {
  // Gera página de docs automaticamente para todas as stories
  tags: ["autodocs"],
  afterEach: finishAnimations,
  parameters: {
    layout: "centered",
    controls: {
      expanded: true
    },
    a11y: {
      // Uma violação do axe reprova a story. Quando a regra não vale para o que a story mostra, ela desliga só essa
      // regra, com o motivo ao lado: `a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } }`.
      test: "error",
      options: {
        // O addon anexa o resultado inteiro do axe a cada story e o dev server guarda todos para o painel.
        // Com os `passes` completos (um nó por elemento por regra) o "Run tests" da UI somava gigabytes e
        // matava o dev server por falta de heap; com resultTypes o axe só detalha violações e pendências
        // (os outros tipos ficam com um nó de amostra). O CLI não muda: ele não retém os relatórios.
        resultTypes: ["violations", "incomplete"]
      }
    }
  }
};

export default preview;
