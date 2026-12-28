/** Relógio do teste, devolvido por `controlClock`. */
export type TestClock = {
  /** Faz passar `ms` de uma vez. */
  advance: (ms: number) => void;
  /** Devolve o relógio de verdade. */
  restore: () => void;
};

/**
 * Para o `Date.now()` da página, que passa a andar só quando o teste manda: uma máquina lenta não pula um segundo, e
 * ninguém espera por ele. Os `setTimeout` e `setInterval` continuam reais.
 */
export function controlClock(): TestClock {
  // Troca direta: o `spyOn` da Storybook lê o `Date.now()` a cada chamada que registra, e entraria em laço.
  const real = Date.now;
  let now = Date.now();
  Date.now = () => now;
  return {
    advance: (ms) => {
      now += ms;
    },
    restore: () => {
      Date.now = real;
    }
  };
}
