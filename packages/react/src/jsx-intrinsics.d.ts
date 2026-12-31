import type {
  ArkAccordionVariant,
  ArkAlertLive,
  ArkAlertVariant,
  ArkAvatarShape,
  ArkAvatarVariant,
  ArkBadgeSize,
  ArkBadgeVariant,
  ArkBreadcrumbSeparator,
  ArkButtonStatus,
  ArkButtonType,
  ArkButtonVariant,
  ArkCardPadding,
  ArkCarouselSnap,
  ArkChoiceVariant,
  ArkComboboxMode,
  ArkDataViewMode,
  ArkDataViewView,
  ArkDatepickerLang,
  ArkDialogSize,
  ArkDrawerMode,
  ArkDrawerSide,
  ArkHeadingLevel,
  ArkInputType,
  ArkIntent,
  ArkLang,
  ArkMarkShape,
  ArkMenuAlign,
  ArkMenuDirection,
  ArkNavCollapsible,
  ArkNavSide,
  ArkNavVariant,
  ArkOrientation,
  ArkOtpType,
  ArkPopoverSide,
  ArkPopoverTrigger,
  ArkProgressVariant,
  ArkRounded,
  ArkSize,
  ArkStepperVariant,
  ArkStepStatus,
  ArkTabsFill,
  ArkTabsVariant,
  ArkTextareaResize,
  ArkTheme,
  ArkTimeFormat,
  ArkToastPosition,
  ArkToggleVariant,
  ArkTooltipSide,
  ArkTreeIcons,
  ArkTreeItemIcon,
  ArkTreeSelection
} from "@tooark/core";
import React from "react";

// Atributos de cada ark-* no JSX, inclusive os dos pacotes laterais (chart, wysiwyg, code), que não têm wrapper.
interface ArkIntrinsicElements {
  "ark-alert": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    intent?: ArkIntent;
    variant?: ArkAlertVariant;
    heading?: string;
    dismissible?: boolean;
    live?: ArkAlertLive;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-avatar": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    name?: string;
    src?: string;
    size?: ArkSize;
    shape?: ArkAvatarShape;
    color?: string;
    variant?: ArkAvatarVariant;
    theme?: ArkTheme;
  };
  "ark-badge": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    removable?: boolean;
    lang?: ArkLang;
    "locale-json"?: string;
    intent?: ArkIntent;
    variant?: ArkBadgeVariant;
    size?: ArkBadgeSize;
    rounded?: ArkRounded;
    color?: string;
    theme?: ArkTheme;
  };
  "ark-button": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    type?: ArkButtonType;
    form?: string;
    disabled?: boolean;
    "soft-disabled"?: boolean;
    variant?: ArkButtonVariant;
    intent?: ArkIntent;
    theme?: ArkTheme;
    size?: ArkSize;
    rounded?: ArkRounded;
    loading?: boolean;
    status?: ArkButtonStatus;
    "status-label"?: string;
    "icon-only"?: boolean;
    "full-width"?: boolean;
    href?: string;
    target?: string;
    download?: string;
    color?: string;
    "text-color"?: string;
  };
  "ark-checkbox": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    variant?: ArkChoiceVariant;
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    intent?: ArkIntent;
    theme?: ArkTheme;
    size?: ArkSize;
    name?: string;
    value?: string;
    label?: string;
    helper?: string;
    required?: boolean;
    "required-mark"?: boolean;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
  };
  "ark-progress": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    variant?: ArkProgressVariant;
    segments?: number | string;
    value?: number | string;
    max?: number | string;
    indeterminate?: boolean;
    label?: string;
    "show-value"?: boolean;
    intent?: ArkIntent;
    size?: ArkSize;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-button-group": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    orientation?: ArkOrientation;
    spaced?: boolean;
    "full-width"?: boolean;
    disabled?: boolean;
    label?: string;
    variant?: ArkButtonVariant;
    intent?: ArkIntent;
    size?: ArkSize;
    rounded?: ArkRounded;
    theme?: ArkTheme;
  };
  "ark-radio-group": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    variant?: ArkChoiceVariant;
    value?: string;
    name?: string;
    label?: string;
    helper?: string;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
    orientation?: ArkOrientation;
    required?: boolean;
    "required-mark"?: boolean;
    disabled?: boolean;
    intent?: ArkIntent;
    size?: ArkSize;
    theme?: ArkTheme;
  };
  "ark-radio": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    variant?: ArkChoiceVariant;
    checked?: boolean;
    disabled?: boolean;
    intent?: ArkIntent;
    theme?: ArkTheme;
    size?: ArkSize;
    name?: string;
    value?: string;
    label?: string;
    helper?: string;
  };
  "ark-spinner": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    size?: ArkSize;
    intent?: ArkIntent;
    label?: string;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-split-pane": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    direction?: "horizontal" | "vertical";
    sizes?: string;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-status-dot": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    intent?: ArkIntent;
    label?: string;
    size?: ArkSize;
    theme?: ArkTheme;
  };
  "ark-switch": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    checked?: boolean;
    disabled?: boolean;
    intent?: ArkIntent;
    theme?: ArkTheme;
    size?: ArkSize;
    labels?: boolean;
    "label-on"?: string;
    "label-off"?: string;
    icons?: boolean;
    color?: string;
    name?: string;
    value?: string;
    label?: string;
    "label-position"?: "start" | "end";
    helper?: string;
    required?: boolean;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
  };
  "ark-toggle": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    variant?: ArkToggleVariant;
    pressed?: boolean;
    disabled?: boolean;
    intent?: ArkIntent;
    theme?: ArkTheme;
    size?: ArkSize;
    value?: string;
  };
  "ark-toggle-group": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    variant?: ArkToggleVariant;
    value?: string;
    name?: string;
    multiple?: boolean;
    orientation?: ArkOrientation;
    disabled?: boolean;
    intent?: ArkIntent;
    theme?: ArkTheme;
    size?: ArkSize;
  };
  "ark-calendar": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    lang?: ArkDatepickerLang;
    theme?: ArkTheme;
    intent?: ArkIntent;
    "accent-color"?: string;
    "locale-json"?: string;
    value?: string;
    min?: string;
    max?: string;
    events?: string;
    "event-display"?: "dots" | "count" | "list";
  };
  "ark-clock": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    lang?: ArkDatepickerLang;
    "locale-json"?: string;
    theme?: ArkTheme;
    intent?: ArkIntent;
    value?: string;
    seconds?: boolean;
    "step-minutes"?: number;
    "hours-format"?: "24" | "12";
  };
  "ark-color-swatches": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    name?: string;
    colors?: string;
    label?: string;
    disabled?: boolean;
    size?: ArkSize;
    theme?: ArkTheme;
  };
  "ark-command-palette": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    open?: boolean;
    placeholder?: string;
    hotkey?: string;
    filter?: boolean;
    "no-scroll-lock"?: boolean;
    "query-delay"?: number | string;
    label?: string;
    hint?: string;
    busy?: boolean;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-command-item": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    group?: string;
    label?: string;
    disabled?: boolean;
  };
  "ark-copy-button": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    for?: string;
    "feedback-ms"?: number | string;
    variant?: ArkButtonVariant;
    intent?: ArkIntent;
    theme?: ArkTheme;
    size?: ArkSize;
    rounded?: ArkRounded;
    loading?: boolean;
    disabled?: boolean;
    "soft-disabled"?: boolean;
    "icon-only"?: boolean;
    "full-width"?: boolean;
    color?: string;
    "text-color"?: string;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-datepicker": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    lang?: ArkDatepickerLang;
    theme?: ArkTheme;
    intent?: ArkIntent;
    "accent-color"?: string;
    "locale-json"?: string;
    value?: string;
    min?: string;
    max?: string;
    mode?: "datetime" | "date" | "time";
    input?: boolean;
    placeholder?: string;
    name?: string;
    format?: string;
    seconds?: boolean;
    disabled?: boolean;
    events?: string;
    "event-display"?: "dots" | "count" | "list";
    "step-minutes"?: number;
    "hours-format"?: "24" | "12";
    label?: string;
    helper?: string;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
    required?: boolean;
    "required-mark"?: boolean;
    readonly?: boolean;
    size?: ArkSize;
    rounded?: ArkRounded;
    autocomplete?: string;
    "full-width"?: boolean;
    "keep-invalid"?: boolean;
  };
  "ark-dialog": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    open?: boolean;
    size?: ArkDialogSize;
    width?: string | number;
    height?: string | number;
    label?: string;
    "heading-level"?: ArkHeadingLevel;
    "no-close-button"?: boolean;
    persistent?: boolean;
    "no-scroll-lock"?: boolean;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-kbd": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    size?: ArkSize;
    theme?: ArkTheme;
  };
  "ark-kv-editor": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    rows?: string;
    bulk?: boolean;
    "bulk-format"?: "lines" | "json";
    types?: string;
    description?: boolean;
    secret?: boolean;
    "key-placeholder"?: string;
    "value-placeholder"?: string;
    "description-placeholder"?: string;
    readonly?: boolean;
    size?: ArkSize;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-pagination": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    page?: number | string;
    "page-size"?: number | string;
    total?: number | string;
    /** Opções do seletor de itens por página, separadas por vírgula; sem ele o seletor não aparece. */
    "page-sizes"?: string;
    siblings?: number | string;
    disabled?: boolean;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-data-view": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    /** JSON das colunas (sem `render`/`compare`, que só existem na propriedade JS). */
    columns?: string;
    rows?: string;
    "row-key"?: string;
    view?: ArkDataViewView;
    /** Esconde o seletor de visualização; `view` continua valendo. */
    "no-view-selector"?: boolean;
    breakpoint?: number | string;
    mode?: ArkDataViewMode;
    page?: number | string;
    "page-size"?: number | string;
    "page-sizes"?: string;
    total?: number | string;
    /** "chave:asc" ou "chave:desc". */
    sort?: string;
    search?: string;
    searchable?: boolean;
    "search-placeholder"?: string;
    "search-debounce"?: number | string;
    selectable?: boolean;
    reorderable?: boolean;
    clickable?: boolean;
    loading?: boolean;
    "card-columns"?: number | string;
    label?: string;
    size?: ArkSize;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-mark": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    shape?: ArkMarkShape;
    color?: string;
    size?: number | string;
    label?: string;
    theme?: ArkTheme;
  };
  "ark-menu": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    for?: string;
    open?: boolean;
    align?: ArkMenuAlign;
    direction?: ArkMenuDirection;
    size?: ArkSize;
    theme?: ArkTheme;
  };
  "ark-menu-group": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    label?: string;
    size?: ArkSize;
    theme?: ArkTheme;
  };
  "ark-menu-item": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    disabled?: boolean;
    intent?: ArkIntent;
    checked?: boolean | "false";
    divider?: boolean;
    static?: boolean;
  };
  "ark-nav": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    variant?: ArkNavVariant;
    side?: ArkNavSide;
    value?: string;
    collapsed?: boolean;
    collapsible?: boolean | ArkNavCollapsible;
    label?: string;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-nav-item": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    href?: string;
    target?: string;
    label?: string;
    value?: string;
    current?: boolean;
    disabled?: boolean;
    divider?: boolean;
  };
  "ark-nav-group": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    label?: string;
    expandable?: boolean;
    open?: boolean;
  };
  "ark-tooltip": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    content?: string;
    side?: ArkTooltipSide;
    delay?: number | string;
    open?: boolean;
    theme?: ArkTheme;
  };
  "ark-tree": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    selection?: ArkTreeSelection;
    checkboxes?: boolean;
    propagate?: boolean;
    value?: string;
    label?: string;
    icons?: ArkTreeIcons;
    "icon-color"?: string;
    size?: ArkSize;
    theme?: ArkTheme;
  };
  "ark-tree-item": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    label?: string;
    icon?: ArkTreeItemIcon;
    expanded?: boolean;
    lazy?: boolean;
    loading?: boolean;
    selected?: boolean;
    checked?: boolean | "mixed" | "false";
    disabled?: boolean;
  };
  "ark-accordion": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    multiple?: boolean;
    animated?: boolean;
    variant?: ArkAccordionVariant;
    rounded?: ArkRounded;
    size?: ArkSize;
    intent?: ArkIntent;
    "heading-level"?: ArkHeadingLevel;
    theme?: ArkTheme;
  };
  "ark-accordion-item": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    heading?: string;
    open?: boolean;
    animated?: boolean;
    disabled?: boolean;
    value?: string;
    size?: ArkSize;
    intent?: ArkIntent;
    "heading-level"?: ArkHeadingLevel;
    theme?: ArkTheme;
  };
  "ark-combobox": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    label?: string;
    placeholder?: string;
    options?: string;
    value?: string;
    name?: string;
    mode?: ArkComboboxMode;
    loading?: boolean;
    clearable?: boolean;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    rounded?: ArkRounded;
    helper?: string;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
    disabled?: boolean;
    required?: boolean;
    "required-mark"?: boolean;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-breadcrumb": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    separator?: ArkBreadcrumbSeparator;
    label?: string;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-breadcrumb-item": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    href?: string;
    target?: string;
    current?: boolean;
    size?: ArkSize;
    intent?: ArkIntent;
  };
  "ark-card": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    href?: string;
    target?: string;
    heading?: string;
    "heading-level"?: ArkHeadingLevel;
    padding?: ArkCardPadding;
    rounded?: ArkRounded;
    theme?: ArkTheme;
    "wrap-actions"?: boolean;
  };
  "ark-drawer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    open?: boolean;
    side?: ArkDrawerSide;
    mode?: ArkDrawerMode;
    size?: string | number;
    label?: string;
    "heading-level"?: ArkHeadingLevel;
    "no-close-button"?: boolean;
    persistent?: boolean;
    "no-scroll-lock"?: boolean;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-empty": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    heading?: string;
    "heading-level"?: ArkHeadingLevel;
    description?: string;
    theme?: ArkTheme;
  };
  "ark-shape-picker": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: ArkMarkShape;
    name?: string;
    /** Formas oferecidas, separadas por vírgula, ou "all"; sem ele, as dez. */
    shapes?: string;
    color?: string;
    label?: string;
    disabled?: boolean;
    size?: ArkSize;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-skeleton": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    rows?: number | string;
    animated?: boolean;
    rounded?: ArkRounded;
    color?: string;
    ratio?: string;
    theme?: ArkTheme;
  };
  "ark-scheduler": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    view?: "week" | "day" | "month" | "agenda";
    date?: string;
    events?: string;
    lang?: ArkDatepickerLang;
    "locale-json"?: string;
    theme?: ArkTheme;
    intent?: ArkIntent;
    views?: string;
    "hour-start"?: number;
    "hour-end"?: number;
    "slot-minutes"?: number;
    "hours-format"?: "24" | "12";
  };
  "ark-select": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    label?: string;
    placeholder?: string;
    options?: string;
    value?: string;
    name?: string;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    rounded?: ArkRounded;
    helper?: string;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
    disabled?: boolean;
    required?: boolean;
    "required-mark"?: boolean;
  };
  "ark-file-input": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    accept?: string;
    multiple?: boolean;
    directory?: boolean;
    label?: string;
    helper?: string;
    "error-message"?: string;
    "announce-error"?: boolean;
    error?: boolean;
    disabled?: boolean;
    required?: boolean;
    "required-mark"?: boolean;
    name?: string;
    intent?: ArkIntent;
    size?: ArkSize;
    rounded?: ArkRounded;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
    "strict-accept"?: boolean;
    "max-size"?: number | string;
    transient?: boolean;
  };
  "ark-input": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    type?: ArkInputType | (string & {});
    label?: string;
    placeholder?: string;
    value?: string;
    name?: string;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    rounded?: ArkRounded;
    helper?: string;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
    disabled?: boolean;
    required?: boolean;
    "required-mark"?: boolean;
    readonly?: boolean;
    reveal?: boolean;
    lang?: ArkLang;
    "locale-json"?: string;
    autocomplete?: string;
    autofocus?: boolean;
    inputmode?: string;
    list?: string;
    maxlength?: number | string;
    minlength?: number | string;
    pattern?: string;
    min?: number | string;
    max?: number | string;
    step?: number | string;
    spellcheck?: boolean | "true" | "false";
  };
  "ark-tabs": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    variant?: ArkTabsVariant;
    size?: ArkSize;
    intent?: ArkIntent;
    rounded?: ArkRounded;
    fill?: ArkTabsFill;
    theme?: ArkTheme;
    label?: string;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-tab": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    disabled?: boolean;
    controls?: string;
    closable?: boolean;
    dirty?: boolean;
  };
  "ark-otp-input": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    length?: number | string;
    rows?: number | string;
    type?: ArkOtpType;
    label?: string;
    helper?: string;
    required?: boolean;
    "required-mark"?: boolean;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
    name?: string;
    disabled?: boolean;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
  };
  "ark-popover": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    for?: string;
    open?: boolean;
    side?: ArkPopoverSide;
    trigger?: ArkPopoverTrigger;
    label?: string;
    theme?: ArkTheme;
  };
  "ark-timeline": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    orientation?: ArkOrientation;
    theme?: ArkTheme;
  };
  "ark-timeline-item": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    heading?: string;
    datetime?: string;
    "time-format"?: ArkTimeFormat;
    intent?: ArkIntent;
    lang?: ArkLang;
  };
  "ark-slider": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: number | string;
    min?: number | string;
    max?: number | string;
    step?: number | string;
    range?: boolean;
    label?: string;
    name?: string;
    "show-value"?: boolean;
    disabled?: boolean;
    marks?: string;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-stepper": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: number | string;
    variant?: ArkStepperVariant;
    orientation?: ArkOrientation;
    linear?: boolean;
    controls?: boolean;
    "autoplay-ms"?: number | string;
    size?: ArkSize;
    intent?: ArkIntent;
    label?: string;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-step": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    label?: string;
    status?: ArkStepStatus;
    disabled?: boolean;
  };
  "ark-timer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    duration?: number | string;
    deadline?: string;
    running?: boolean;
    "warn-at"?: number | string;
    "announce-at"?: string;
    label?: string;
    size?: ArkSize;
    theme?: ArkTheme;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-tab-panel": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    value?: string;
    for?: string;
  };
  "ark-textarea": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    label?: string;
    placeholder?: string;
    value?: string;
    name?: string;
    rows?: number | string;
    "max-rows"?: number | string;
    autosize?: boolean;
    monospace?: boolean;
    resize?: ArkTextareaResize;
    size?: ArkSize;
    intent?: ArkIntent;
    theme?: ArkTheme;
    rounded?: ArkRounded;
    helper?: string;
    error?: boolean;
    "error-message"?: string;
    "announce-error"?: boolean;
    wrap?: "soft" | "hard" | "off";
    disabled?: boolean;
    required?: boolean;
    "required-mark"?: boolean;
    readonly?: boolean;
    autocomplete?: string;
    autofocus?: boolean;
    maxlength?: number | string;
    minlength?: number | string;
    spellcheck?: boolean | "true" | "false";
  };
  "ark-time": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    datetime?: string;
    format?: ArkTimeFormat;
  };
  "ark-carousel": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
    intent?: ArkIntent;
    "accent-color"?: string;
    "slides-per-view"?: number;
    gap?: number;
    "start-index"?: number;
    loop?: boolean;
    autoplay?: boolean;
    "autoplay-delay"?: number;
    "show-dots"?: boolean | "false";
    "show-arrows"?: boolean | "false";
    "drag-free"?: boolean;
    snap?: ArkCarouselSnap;
  };
  "ark-toaster": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
    position?: ArkToastPosition;
    "rich-colors"?: boolean;
    "close-button"?: boolean | "false";
    "max-visible"?: number;
    duration?: number;
    lang?: ArkLang;
  };
  "ark-code-block": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
    code?: string;
    language?: string;
    filename?: string;
    "line-numbers"?: boolean;
    "highlight-lines"?: string;
    wrap?: boolean;
    "max-height"?: string;
    copy?: boolean;
    lang?: ArkLang;
    "locale-json"?: string;
  };
  "ark-chart": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
    palette?: "default" | "tokens";
    renderer?: "canvas" | "svg";
    height?: string;
    "auto-resize"?: boolean | "false";
    table?: "sr-only" | "visible";
    "locale-json"?: string;
  };
  "ark-diagram": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
    selected?: string;
    "selected-edge"?: string;
    interactive?: boolean | "";
    "selectable-edges"?: boolean | "";
    "edge-routing"?: "straight" | "orthogonal";
    "no-flow"?: boolean | "";
    "locale-json"?: string;
  };
  "ark-wysiwyg-editor": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
    placeholder?: string;
    editable?: boolean | "false";
    toolbar?: string;
    lang?: ArkLang;
    "locale-json"?: string;
    colors?: string;
    highlights?: string;
    "max-file-size"?: number;
  };
  "ark-wysiwyg-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
  };
  "ark-code-editor": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
    testid?: string;
    theme?: ArkTheme;
    language?: "json" | "javascript" | "yaml" | "text";
    readonly?: boolean;
    placeholder?: string;
    "min-height"?: string;
    "max-height"?: string;
    "line-numbers"?: boolean | "false";
    fold?: boolean | "false";
    wrap?: boolean;
    "indent-style"?: "space" | "tab";
    "indent-size"?: number;
    "line-ending"?: "auto" | "lf" | "crlf";
    "tab-indent"?: boolean | "false";
    "tab-hint"?: boolean;
    autocomplete?: boolean | "false";
    "mark-unknown-variables"?: boolean;
    "single-line"?: boolean;
    size?: ArkSize;
  };
}

// @types/react 19 só tem o JSX dentro do módulo (React.JSX), que o runtime "react-jsx" lê.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements extends ArkIntrinsicElements {}
  }
}

// @types/react 18 com o runtime clássico ("jsx": "react") ainda lê o JSX global.
declare global {
  namespace JSX {
    interface IntrinsicElements extends ArkIntrinsicElements {}
  }
}
