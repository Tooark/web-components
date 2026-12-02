// Tipa document.createElement, querySelector e closest com a classe de cada ark-* (sem cast no consumidor).
import type {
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

declare global {
  interface HTMLElementTagNameMap {
    "ark-accordion": ArkAccordion;
    "ark-accordion-item": ArkAccordionItem;
    "ark-alert": ArkAlert;
    "ark-avatar": ArkAvatar;
    "ark-badge": ArkBadge;
    "ark-breadcrumb": ArkBreadcrumb;
    "ark-breadcrumb-item": ArkBreadcrumbItem;
    "ark-button": ArkButton;
    "ark-button-group": ArkButtonGroup;
    "ark-calendar": ArkCalendar;
    "ark-card": ArkCard;
    "ark-carousel": ArkCarousel;
    "ark-checkbox": ArkCheckbox;
    "ark-clock": ArkClock;
    "ark-color-swatches": ArkColorSwatches;
    "ark-combobox": ArkCombobox;
    "ark-command-item": ArkCommandItem;
    "ark-code-block": ArkCodeBlock;
    "ark-command-palette": ArkCommandPalette;
    "ark-copy-button": ArkCopyButton;
    "ark-data-view": ArkDataView;
    "ark-datepicker": ArkDatepicker;
    "ark-dialog": ArkDialog;
    "ark-drawer": ArkDrawer;
    "ark-empty": ArkEmpty;
    "ark-file-input": ArkFileInput;
    "ark-input": ArkInput;
    "ark-kbd": ArkKbd;
    "ark-kv-editor": ArkKvEditor;
    "ark-mark": ArkMark;
    "ark-menu": ArkMenu;
    "ark-menu-group": ArkMenuGroup;
    "ark-menu-item": ArkMenuItem;
    "ark-nav": ArkNav;
    "ark-nav-group": ArkNavGroup;
    "ark-nav-item": ArkNavItem;
    "ark-otp-input": ArkOtpInput;
    "ark-pagination": ArkPagination;
    "ark-popover": ArkPopover;
    "ark-progress": ArkProgress;
    "ark-radio": ArkRadio;
    "ark-radio-group": ArkRadioGroup;
    "ark-scheduler": ArkScheduler;
    "ark-select": ArkSelect;
    "ark-shape-picker": ArkShapePicker;
    "ark-skeleton": ArkSkeleton;
    "ark-slider": ArkSlider;
    "ark-spinner": ArkSpinner;
    "ark-split-pane": ArkSplitPane;
    "ark-status-dot": ArkStatusDot;
    "ark-step": ArkStep;
    "ark-stepper": ArkStepper;
    "ark-switch": ArkSwitch;
    "ark-tab": ArkTab;
    "ark-tab-panel": ArkTabPanel;
    "ark-tabs": ArkTabs;
    "ark-textarea": ArkTextarea;
    "ark-time": ArkTime;
    "ark-timeline": ArkTimeline;
    "ark-timeline-item": ArkTimelineItem;
    "ark-timer": ArkTimer;
    "ark-toaster": ArkToaster;
    "ark-toggle": ArkToggle;
    "ark-toggle-group": ArkToggleGroup;
    "ark-tooltip": ArkTooltip;
    "ark-tree": ArkTree;
    "ark-tree-item": ArkTreeItem;
  }
}
