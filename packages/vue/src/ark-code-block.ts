import type { ArkCodeHighlighter, ArkLang, ArkTheme } from "@tooark/core";
import { ArkCodeBlock as ArkCodeBlockElement } from "@tooark/web-components";
import { defineComponent, h, onMounted, type PropType, ref, watch } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkCodeBlock = defineComponent({
  name: "ArkCodeBlock",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    /** O código, como texto (nunca HTML). */
    code: { type: String, default: undefined },
    /** Linguagem passada ao `highlight`. */
    language: { type: String, default: undefined },
    /** Nome do arquivo, no cabeçalho. */
    filename: { type: String, default: undefined },
    lineNumbers: { type: Boolean, default: false },
    /** Linhas destacadas, como "1,3-5". */
    highlightLines: { type: String, default: undefined },
    /** Linhas acrescentadas, como "2,5-7". */
    addedLines: { type: String, default: undefined },
    /** Linhas removidas, como "1,3-4"; o botão de copiar as deixa de fora. */
    removedLines: { type: String, default: undefined },
    wrap: { type: Boolean, default: false },
    /** Altura máxima antes de rolar (comprimento CSS). */
    maxHeight: { type: String, default: undefined },
    copy: { type: Boolean, default: false },
    /** Realçador: `(code, language) => trechos` (propriedade JS). */
    highlight: { type: Function as PropType<ArkCodeHighlighter>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    /** Strings próprias (JSON), por cima do idioma. */
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs }) {
    ensureTooarkElementsRegistered(ArkCodeBlockElement);
    const elRef = ref<ArkCodeBlockElement | null>(null);
    // Função, então propriedade, gravada só quando a referência muda (cada gravação redesenha).
    const syncHighlight = () => {
      const el = elRef.value;
      const next = props.highlight ?? null;
      if (el && el.highlight !== next) el.highlight = next;
    };
    watch(() => props.highlight, syncHighlight);
    onMounted(syncHighlight);
    return () =>
      h("ark-code-block", {
        ...attrs,
        ref: elRef,
        testid: props.testid,
        code: props.code,
        language: props.language,
        filename: props.filename,
        "line-numbers": props.lineNumbers ? "" : undefined,
        "highlight-lines": props.highlightLines,
        "added-lines": props.addedLines,
        "removed-lines": props.removedLines,
        wrap: props.wrap ? "" : undefined,
        "max-height": props.maxHeight,
        copy: props.copy ? "" : undefined,
        theme: props.theme,
        lang: props.lang,
        "locale-json": props.localeJson
      });
  }
});
