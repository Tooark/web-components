/**
 * O elemento que recebe o foco pelo `autofocus` de um ark-dialog ou ark-drawer que abre. `stops` são as paradas do Tab
 * no painel. `undefined` quando nada ali aceita o foco (um campo desabilitado ou escondido, um bloco sem controles):
 * com o foco no botão de fechar, o Enter seguinte fechava o painel.
 */
export function autofocusTarget(panel: Element, stops: readonly HTMLElement[]): HTMLElement | undefined {
  const auto = panel.querySelector<HTMLElement>("[autofocus]");
  if (!auto || auto.matches(":disabled, [disabled]")) return undefined;
  // Um ark-*, ou um componente de outra biblioteca, leva o foco ao controle de dentro pelo próprio `focus()`. Um título
  // com `tabindex="-1"`, uma área editável e um rádio nativo de um grupo já marcado o aceitam fora da ordem do Tab.
  const takes = auto.focus !== HTMLElement.prototype.focus || auto.matches("input, [tabindex], [contenteditable]");
  if (takes && auto.getClientRects().length > 0) return auto;
  // Num bloco do app ou num wrapper do Angular, o primeiro controle de dentro; o de um shadow root não se vê daqui.
  return stops.find((el) => auto.contains(el)) ?? (auto.shadowRoot ? auto : undefined);
}
