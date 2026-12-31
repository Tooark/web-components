// Entry point @tooark/vue/diagram: o wrapper do ark-diagram, fora da entrada principal para que o @tooark/diagram só
// entre no app que importa este caminho.
import {
  type ArkDiagramEdgeRouting,
  type ArkDiagram as ArkDiagramElement,
  type ArkDiagramHighlight,
  type ArkDiagramHoverDetail,
  type ArkDiagramLabels,
  type ArkDiagramSelectDetail,
  type ArkDiagramSpec,
  registerTooarkDiagram
} from "@tooark/diagram";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref, toRaw, watch } from "vue";

export const ArkDiagram = defineComponent({
  name: "ArkDiagram",
  inheritAttrs: false,
  emits: ["ark-select", "ark-hover"],
  props: {
    /** Propagado como data-testid ao SVG. */
    testid: { type: String, default: undefined },
    /** O desenho: `{ width, height, zones, nodes, edges }`; trocar a referência redesenha. */
    spec: { type: Object as PropType<ArkDiagramSpec | null>, default: undefined },
    /** Ids acesos e com falha; trocar a referência muda só os estados. */
    highlight: { type: Object as PropType<ArkDiagramHighlight | null>, default: undefined },
    /** Id do nó selecionado. Sem a prop, o elemento guarda a seleção do usuário sozinho. */
    selected: { type: String as PropType<string | null>, default: undefined },
    /** Id da aresta selecionada (a seleção é uma só: vence o `selected`). */
    selectedEdge: { type: String as PropType<string | null>, default: undefined },
    /** Nós focáveis e selecionáveis por mouse e teclado. Padrão: false. */
    interactive: { type: Boolean, default: undefined },
    /** Arestas clicáveis também (com `interactive`), salvo as que dizem `selectable` no `spec`. Padrão: false. */
    selectableEdges: { type: Boolean, default: undefined },
    /** Traçado das arestas que não dizem o próprio `routing`: straight ou orthogonal. Padrão: "straight". */
    edgeRouting: { type: String as PropType<ArkDiagramEdgeRouting>, default: undefined },
    /** Sem o ponto animado nas arestas acesas. Padrão: false. */
    noFlow: { type: Boolean, default: undefined },
    /** Forma da descrição gerada, sem `interactive`: text ou list (listas, item por item). Padrão: "text". */
    descriptionFormat: { type: String as PropType<"text" | "list">, default: undefined },
    /** auto (segue o color-scheme da página), light ou dark. Padrão: "auto". */
    theme: { type: String as PropType<"auto" | "light" | "dark">, default: undefined },
    /** Textos por cima do idioma: objeto ou JSON. */
    localeJson: { type: [String, Object] as PropType<string | Partial<ArkDiagramLabels>>, default: undefined }
  },
  setup(props, { attrs, emit }) {
    registerTooarkDiagram();
    const elRef = ref<ArkDiagramElement | null>(null);

    // Pela propriedade e só com referência nova: um objeto no h() viraria "[object Object]" antes do registro, e cada
    // atribuição do `spec` redesenha.
    const syncSpec = (): void => {
      const el = elRef.value;
      const next = props.spec === undefined ? undefined : (toRaw(props.spec) ?? null);
      if (el && next !== undefined && el.spec !== next) el.spec = next;
    };
    const syncHighlight = (): void => {
      const el = elRef.value;
      const next = props.highlight === undefined ? undefined : (toRaw(props.highlight) ?? null);
      if (el && next !== undefined && el.highlight !== next) el.highlight = next;
    };
    watch(() => props.spec, syncSpec);
    watch(() => props.highlight, syncHighlight);

    // Só os eventos do próprio elemento: `ark-select` também vem do ark-menu e da paleta de comandos.
    const selectHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-select", event as CustomEvent<ArkDiagramSelectDetail>);
    };
    const hoverHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-hover", event as CustomEvent<ArkDiagramHoverDetail>);
    };
    onMounted(() => {
      syncSpec();
      syncHighlight();
      elRef.value?.addEventListener("ark-select", selectHandler);
      elRef.value?.addEventListener("ark-hover", hoverHandler);
    });
    onBeforeUnmount(() => {
      elRef.value?.removeEventListener("ark-select", selectHandler);
      elRef.value?.removeEventListener("ark-hover", hoverHandler);
    });

    return () =>
      h("ark-diagram", {
        ...attrs,
        ref: elRef,
        testid: props.testid,
        theme: props.theme,
        // `selected` só quando o app passa: o Vue grava um `undefined` como "" e apagaria a seleção do usuário.
        ...(props.selected !== undefined ? { selected: props.selected } : {}),
        ...(props.selectedEdge !== undefined ? { "selected-edge": props.selectedEdge } : {}),
        interactive: props.interactive ? "" : undefined,
        "selectable-edges": props.selectableEdges ? "" : undefined,
        "edge-routing": props.edgeRouting,
        "no-flow": props.noFlow ? "" : undefined,
        "description-format": props.descriptionFormat,
        "locale-json": typeof props.localeJson === "object" ? JSON.stringify(props.localeJson) : props.localeJson
      });
  }
});
