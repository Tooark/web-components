// Núcleo dos wrappers Vue do ark-chart: @tooark/vue/chart (registra com o pacote `echarts` inteiro) e
// @tooark/vue/chart-core (não registra; o app registra com o ECharts dele). Só tipos do @tooark/chart aqui, para a
// subpath chart-core não levar o ECharts.
import type { ArkChart as ArkChartElement, EChartsOption } from "@tooark/chart";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref, toRaw, watch } from "vue";

/** O wrapper do ark-chart; `register` define o elemento no setup (sem ele, o app registra antes). */
export function defineArkChart(register?: () => void) {
  return defineComponent({
    name: "ArkChart",
    inheritAttrs: false,
    emits: ["ark-chart-click"],
    props: {
      /** Propagado como data-testid ao contêiner do gráfico. */
      testid: { type: String, default: undefined },
      /** Opções nativas do ECharts; trocar a referência re-renderiza o gráfico (`notMerge`). */
      option: { type: Object as PropType<EChartsOption | null>, default: undefined },
      /** auto (segue o color-scheme da página), light ou dark. Padrão: "auto". */
      theme: { type: String as PropType<"auto" | "light" | "dark">, default: undefined },
      /** default ou tokens (cores dos tokens `--ark-color-*`, @tooark/chart 1.7+). Padrão: "default". */
      palette: { type: String as PropType<"default" | "tokens">, default: undefined },
      renderer: { type: String as PropType<"canvas" | "svg">, default: undefined },
      /** Altura (comprimento CSS). Padrão: "320px". */
      height: { type: String, default: undefined },
      /** false desliga o redimensionamento junto com o contêiner. Padrão: true. */
      autoResize: { type: Boolean, default: undefined },
      /** Tabela de dados lida da `option`: sr-only ou visible (@tooark/chart 1.12+). Padrão: sem tabela. */
      table: { type: String as PropType<"sr-only" | "visible">, default: undefined },
      /** JSON com os textos da tabela, trocados chave a chave por cima do idioma do `lang`. */
      localeJson: { type: String, default: undefined }
    },
    setup(props, { attrs, emit }) {
      register?.();
      const elRef = ref<ArkChartElement | null>(null);

      // Pela propriedade e só com referência nova: um objeto no h() viraria "[object Object]" antes do registro, e
      // cada atribuição re-renderiza o gráfico.
      const syncOption = (): void => {
        const el = elRef.value;
        const next = props.option === undefined ? undefined : (toRaw(props.option) ?? null);
        if (el && next !== undefined && el.option !== next) el.option = next;
      };
      watch(() => props.option, syncOption);

      const clickHandler = (event: Event) => emit("ark-chart-click", event as CustomEvent);
      onMounted(() => {
        syncOption();
        elRef.value?.addEventListener("ark-chart-click", clickHandler);
      });
      onBeforeUnmount(() => elRef.value?.removeEventListener("ark-chart-click", clickHandler));

      return () =>
        h("ark-chart", {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          theme: props.theme,
          palette: props.palette,
          renderer: props.renderer,
          height: props.height,
          "auto-resize": props.autoResize === false ? "false" : undefined,
          table: props.table,
          "locale-json": props.localeJson
        });
    }
  });
}
