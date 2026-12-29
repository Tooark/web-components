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
import { defineElement } from "./define-element";

/**
 * Registra os componentes personalizados do Tooark no navegador.
 * Esta função deve ser chamada antes de usar os componentes em qualquer framework (React, Angular, Vue)
 * para garantir que eles estejam disponíveis como elementos personalizados.
 */
export function registerTooarkComponents(): void {
  // Fora do navegador (SSR) não há registro de elementos: no-op, e o cliente registra na hidratação.
  if (typeof customElements === "undefined") return;
  // A seção antes do accordion: ele lê as seções já com upgrade quando conecta.
  defineElement(ArkAccordionItem);
  defineElement(ArkAccordion);
  defineElement(ArkAlert);
  defineElement(ArkAvatar);
  defineElement(ArkBadge);

  // O item antes do breadcrumb: ele lê os itens já com upgrade quando conecta.
  defineElement(ArkBreadcrumbItem);
  defineElement(ArkBreadcrumb);
  defineElement(ArkButton);
  defineElement(ArkButtonGroup);

  // Depois do botão: herda dele.
  defineElement(ArkCopyButton);

  // Depois do botão de copiar, que ele usa no cabeçalho.
  defineElement(ArkCodeBlock);
  defineElement(ArkCheckbox);
  defineElement(ArkProgress);
  defineElement(ArkRadio);
  defineElement(ArkRadioGroup);
  defineElement(ArkInput);

  // Depois do input (o campo de busca é um ark-input) e o item antes da paleta, que coordena itens já upgraded.
  defineElement(ArkCommandItem);
  defineElement(ArkCommandPalette);
  defineElement(ArkFileInput);
  defineElement(ArkKbd);
  defineElement(ArkColorSwatches);
  defineElement(ArkCombobox);

  // A marca antes do seletor de forma: cada opção dele é um ark-mark.
  defineElement(ArkMark);
  defineElement(ArkShapePicker);
  defineElement(ArkSelect);

  // Depois do select: o seletor de itens por página é um ark-select.
  defineElement(ArkPagination);
  defineElement(ArkSkeleton);
  defineElement(ArkTextarea);
  defineElement(ArkOtpInput);
  defineElement(ArkPopover);
  defineElement(ArkSlider);

  // O passo antes do indicador: o ark-stepper coordena passos já upgraded.
  defineElement(ArkStep);
  defineElement(ArkStepper);
  defineElement(ArkTime);

  // O item cria um ark-time para a data (definido acima) e vem antes da linha do tempo, que marca o último.
  defineElement(ArkTimelineItem);
  defineElement(ArkTimeline);
  defineElement(ArkTimer);

  // A aba antes da faixa: o ark-tabs coordena abas já upgraded.
  defineElement(ArkTab);
  defineElement(ArkTabs);

  // O painel depois da faixa: ao conectar, ele pede à faixa (já definida) para ligar os painéis.
  defineElement(ArkTabPanel);
  defineElement(ArkCalendar);
  defineElement(ArkClock);
  defineElement(ArkDatepicker);
  defineElement(ArkDialog);
  defineElement(ArkDrawer);
  defineElement(ArkEmpty);

  // Item e grupo antes do menu: o ark-menu coordena filhos já upgraded.
  defineElement(ArkMenuItem);
  defineElement(ArkMenuGroup);
  defineElement(ArkMenu);

  // Item e grupo antes do nav: o ark-nav coordena filhos já upgraded.
  defineElement(ArkNavItem);
  defineElement(ArkNavGroup);
  defineElement(ArkNav);
  defineElement(ArkCard);
  defineElement(ArkCarousel);
  defineElement(ArkToaster);
  defineElement(ArkSpinner);
  defineElement(ArkSplitPane);
  defineElement(ArkStatusDot);
  defineElement(ArkSwitch);
  defineElement(ArkToggle);
  defineElement(ArkToggleGroup);

  // Depois de toggle/toggle-group: o scheduler usa o segmented control no header.
  defineElement(ArkScheduler);
  defineElement(ArkTooltip);

  // O item antes da árvore: o ark-tree coordena itens já upgraded.
  defineElement(ArkTreeItem);
  defineElement(ArkTree);

  // Por último: compõe checkbox, input, textarea e button, que precisam estar definidos.
  defineElement(ArkKvEditor);

  // Compõe input, select, toggle-group, checkbox, button, empty, skeleton, pagination e menu, que precisam estar
  // definidos.
  defineElement(ArkDataView);
}
