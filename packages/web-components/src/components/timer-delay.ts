// setTimeout e setInterval guardam o atraso em 32 bits com sinal. Acima disso o navegador fica só com uma parte do
// número: um atraso enorme, escrito para o timer não disparar, disparava na hora.
const MAX_DELAY = 2_147_483_647;

/** Atraso em ms que cabe num timer: no máximo cerca de 24,8 dias. */
export function timerDelay(ms: number): number {
  return Math.min(ms, MAX_DELAY);
}
