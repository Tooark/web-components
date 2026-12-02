import {
  ArkAccordion,
  ArkAccordionItem,
  ArkAlert,
  ArkAvatar,
  ArkBadge,
  ArkBreadcrumb,
  ArkBreadcrumbItem,
  ArkButton,
  ArkButtonGroup,
  ArkCalendar,
  ArkCard,
  ArkCarousel,
  ArkCheckbox,
  ArkClock,
  ArkCodeBlock,
  ArkColorSwatches,
  ArkCombobox,
  ArkCommandItem,
  ArkCommandPalette,
  ArkCopyButton,
  ArkDataView,
  ArkDatepicker,
  ArkDialog,
  ArkDrawer,
  ArkEmpty,
  ArkFileInput,
  ArkInput,
  ArkKbd,
  ArkKvEditor,
  ArkMark,
  ArkMenu,
  ArkMenuGroup,
  ArkMenuItem,
  ArkNav,
  ArkNavGroup,
  ArkNavItem,
  ArkOtpInput,
  ArkPagination,
  ArkPopover,
  ArkProgress,
  ArkRadio,
  ArkRadioGroup,
  ArkScheduler,
  ArkSelect,
  ArkShapePicker,
  ArkSkeleton,
  ArkSlider,
  ArkSpinner,
  ArkSplitPane,
  ArkStatusDot,
  ArkStep,
  ArkStepper,
  ArkSwitch,
  ArkTab,
  ArkTabPanel,
  ArkTabs,
  ArkTextarea,
  ArkTime,
  ArkTimeline,
  ArkTimelineItem,
  ArkTimer,
  ArkToaster,
  ArkToggle,
  ArkToggleGroup,
  ArkTooltip,
  ArkTree,
  ArkTreeItem
} from "./components";

/**
 * Registra os componentes personalizados do Tooark no navegador.
 * Esta função deve ser chamada antes de usar os componentes em qualquer framework (React, Angular, Vue)
 * para garantir que eles estejam disponíveis como elementos personalizados.
 */
export function registerTooarkComponents(): void {
  // Fora do navegador (SSR) não há registro de elementos: no-op, e o cliente registra na hidratação.
  if (typeof customElements === "undefined") return;
  // A seção antes do accordion: ele lê as seções já com upgrade quando conecta.
  if (!customElements.get(ArkAccordionItem.tagName)) {
    customElements.define(ArkAccordionItem.tagName, ArkAccordionItem);
  }

  if (!customElements.get(ArkAccordion.tagName)) {
    customElements.define(ArkAccordion.tagName, ArkAccordion);
  }

  if (!customElements.get(ArkAlert.tagName)) {
    customElements.define(ArkAlert.tagName, ArkAlert);
  }

  if (!customElements.get(ArkAvatar.tagName)) {
    customElements.define(ArkAvatar.tagName, ArkAvatar);
  }

  if (!customElements.get(ArkBadge.tagName)) {
    customElements.define(ArkBadge.tagName, ArkBadge);
  }

  // O item antes do breadcrumb: ele lê os itens já com upgrade quando conecta.
  if (!customElements.get(ArkBreadcrumbItem.tagName)) {
    customElements.define(ArkBreadcrumbItem.tagName, ArkBreadcrumbItem);
  }

  if (!customElements.get(ArkBreadcrumb.tagName)) {
    customElements.define(ArkBreadcrumb.tagName, ArkBreadcrumb);
  }

  if (!customElements.get(ArkButton.tagName)) {
    customElements.define(ArkButton.tagName, ArkButton);
  }

  if (!customElements.get(ArkButtonGroup.tagName)) {
    customElements.define(ArkButtonGroup.tagName, ArkButtonGroup);
  }

  // Depois do botão: herda dele.
  if (!customElements.get(ArkCopyButton.tagName)) {
    customElements.define(ArkCopyButton.tagName, ArkCopyButton);
  }

  // Depois do botão de copiar, que ele usa no cabeçalho.
  if (!customElements.get(ArkCodeBlock.tagName)) {
    customElements.define(ArkCodeBlock.tagName, ArkCodeBlock);
  }

  if (!customElements.get(ArkCheckbox.tagName)) {
    customElements.define(ArkCheckbox.tagName, ArkCheckbox);
  }

  if (!customElements.get(ArkProgress.tagName)) {
    customElements.define(ArkProgress.tagName, ArkProgress);
  }

  if (!customElements.get(ArkRadio.tagName)) {
    customElements.define(ArkRadio.tagName, ArkRadio);
  }

  if (!customElements.get(ArkRadioGroup.tagName)) {
    customElements.define(ArkRadioGroup.tagName, ArkRadioGroup);
  }

  if (!customElements.get(ArkInput.tagName)) {
    customElements.define(ArkInput.tagName, ArkInput);
  }

  // Depois do input (o campo de busca é um ark-input) e o item antes da paleta, que coordena itens já upgraded.
  if (!customElements.get(ArkCommandItem.tagName)) {
    customElements.define(ArkCommandItem.tagName, ArkCommandItem);
  }

  if (!customElements.get(ArkCommandPalette.tagName)) {
    customElements.define(ArkCommandPalette.tagName, ArkCommandPalette);
  }

  if (!customElements.get(ArkFileInput.tagName)) {
    customElements.define(ArkFileInput.tagName, ArkFileInput);
  }

  if (!customElements.get(ArkKbd.tagName)) {
    customElements.define(ArkKbd.tagName, ArkKbd);
  }

  if (!customElements.get(ArkColorSwatches.tagName)) {
    customElements.define(ArkColorSwatches.tagName, ArkColorSwatches);
  }

  if (!customElements.get(ArkCombobox.tagName)) {
    customElements.define(ArkCombobox.tagName, ArkCombobox);
  }

  // A marca antes do seletor de forma: cada opção dele é um ark-mark.
  if (!customElements.get(ArkMark.tagName)) {
    customElements.define(ArkMark.tagName, ArkMark);
  }

  if (!customElements.get(ArkShapePicker.tagName)) {
    customElements.define(ArkShapePicker.tagName, ArkShapePicker);
  }

  if (!customElements.get(ArkSelect.tagName)) {
    customElements.define(ArkSelect.tagName, ArkSelect);
  }

  // Depois do select: o seletor de itens por página é um ark-select.
  if (!customElements.get(ArkPagination.tagName)) {
    customElements.define(ArkPagination.tagName, ArkPagination);
  }

  if (!customElements.get(ArkSkeleton.tagName)) {
    customElements.define(ArkSkeleton.tagName, ArkSkeleton);
  }

  if (!customElements.get(ArkTextarea.tagName)) {
    customElements.define(ArkTextarea.tagName, ArkTextarea);
  }

  if (!customElements.get(ArkOtpInput.tagName)) {
    customElements.define(ArkOtpInput.tagName, ArkOtpInput);
  }

  if (!customElements.get(ArkPopover.tagName)) {
    customElements.define(ArkPopover.tagName, ArkPopover);
  }

  if (!customElements.get(ArkSlider.tagName)) {
    customElements.define(ArkSlider.tagName, ArkSlider);
  }

  // O passo antes do indicador: o ark-stepper coordena passos já upgraded.
  if (!customElements.get(ArkStep.tagName)) {
    customElements.define(ArkStep.tagName, ArkStep);
  }

  if (!customElements.get(ArkStepper.tagName)) {
    customElements.define(ArkStepper.tagName, ArkStepper);
  }

  if (!customElements.get(ArkTime.tagName)) {
    customElements.define(ArkTime.tagName, ArkTime);
  }

  // O item cria um ark-time para a data (definido acima) e vem antes da linha do tempo, que marca o último.
  if (!customElements.get(ArkTimelineItem.tagName)) {
    customElements.define(ArkTimelineItem.tagName, ArkTimelineItem);
  }

  if (!customElements.get(ArkTimeline.tagName)) {
    customElements.define(ArkTimeline.tagName, ArkTimeline);
  }

  if (!customElements.get(ArkTimer.tagName)) {
    customElements.define(ArkTimer.tagName, ArkTimer);
  }

  // A aba antes da faixa: o ark-tabs coordena abas já upgraded.
  if (!customElements.get(ArkTab.tagName)) {
    customElements.define(ArkTab.tagName, ArkTab);
  }

  if (!customElements.get(ArkTabs.tagName)) {
    customElements.define(ArkTabs.tagName, ArkTabs);
  }

  // O painel depois da faixa: ao conectar, ele pede à faixa (já definida) para ligar os painéis.
  if (!customElements.get(ArkTabPanel.tagName)) {
    customElements.define(ArkTabPanel.tagName, ArkTabPanel);
  }

  if (!customElements.get(ArkCalendar.tagName)) {
    customElements.define(ArkCalendar.tagName, ArkCalendar);
  }

  if (!customElements.get(ArkClock.tagName)) {
    customElements.define(ArkClock.tagName, ArkClock);
  }

  if (!customElements.get(ArkDatepicker.tagName)) {
    customElements.define(ArkDatepicker.tagName, ArkDatepicker);
  }

  if (!customElements.get(ArkDialog.tagName)) {
    customElements.define(ArkDialog.tagName, ArkDialog);
  }

  if (!customElements.get(ArkDrawer.tagName)) {
    customElements.define(ArkDrawer.tagName, ArkDrawer);
  }

  if (!customElements.get(ArkEmpty.tagName)) {
    customElements.define(ArkEmpty.tagName, ArkEmpty);
  }

  // Item e grupo antes do menu: o ark-menu coordena filhos já upgraded.
  if (!customElements.get(ArkMenuItem.tagName)) {
    customElements.define(ArkMenuItem.tagName, ArkMenuItem);
  }

  if (!customElements.get(ArkMenuGroup.tagName)) {
    customElements.define(ArkMenuGroup.tagName, ArkMenuGroup);
  }

  if (!customElements.get(ArkMenu.tagName)) {
    customElements.define(ArkMenu.tagName, ArkMenu);
  }

  // Item e grupo antes do nav: o ark-nav coordena filhos já upgraded.
  if (!customElements.get(ArkNavItem.tagName)) {
    customElements.define(ArkNavItem.tagName, ArkNavItem);
  }

  if (!customElements.get(ArkNavGroup.tagName)) {
    customElements.define(ArkNavGroup.tagName, ArkNavGroup);
  }

  if (!customElements.get(ArkNav.tagName)) {
    customElements.define(ArkNav.tagName, ArkNav);
  }

  if (!customElements.get(ArkCard.tagName)) {
    customElements.define(ArkCard.tagName, ArkCard);
  }

  if (!customElements.get(ArkCarousel.tagName)) {
    customElements.define(ArkCarousel.tagName, ArkCarousel);
  }

  if (!customElements.get(ArkToaster.tagName)) {
    customElements.define(ArkToaster.tagName, ArkToaster);
  }

  if (!customElements.get(ArkSpinner.tagName)) {
    customElements.define(ArkSpinner.tagName, ArkSpinner);
  }

  if (!customElements.get(ArkSplitPane.tagName)) {
    customElements.define(ArkSplitPane.tagName, ArkSplitPane);
  }

  if (!customElements.get(ArkStatusDot.tagName)) {
    customElements.define(ArkStatusDot.tagName, ArkStatusDot);
  }

  if (!customElements.get(ArkSwitch.tagName)) {
    customElements.define(ArkSwitch.tagName, ArkSwitch);
  }

  if (!customElements.get(ArkToggle.tagName)) {
    customElements.define(ArkToggle.tagName, ArkToggle);
  }

  if (!customElements.get(ArkToggleGroup.tagName)) {
    customElements.define(ArkToggleGroup.tagName, ArkToggleGroup);
  }

  // Depois de toggle/toggle-group: o scheduler usa o segmented control no header.
  if (!customElements.get(ArkScheduler.tagName)) {
    customElements.define(ArkScheduler.tagName, ArkScheduler);
  }

  if (!customElements.get(ArkTooltip.tagName)) {
    customElements.define(ArkTooltip.tagName, ArkTooltip);
  }

  // O item antes da árvore: o ark-tree coordena itens já upgraded.
  if (!customElements.get(ArkTreeItem.tagName)) {
    customElements.define(ArkTreeItem.tagName, ArkTreeItem);
  }

  if (!customElements.get(ArkTree.tagName)) {
    customElements.define(ArkTree.tagName, ArkTree);
  }

  // Por último: compõe checkbox, input, textarea e button, que precisam estar definidos.
  if (!customElements.get(ArkKvEditor.tagName)) {
    customElements.define(ArkKvEditor.tagName, ArkKvEditor);
  }

  // Compõe input, select, toggle-group, checkbox, button, empty, skeleton, pagination e menu, que precisam estar
  // definidos.
  if (!customElements.get(ArkDataView.tagName)) {
    customElements.define(ArkDataView.tagName, ArkDataView);
  }
}
