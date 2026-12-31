// Entry point @tooark/react/diagram: o wrapper do ark-diagram, fora da entrada principal para que o @tooark/diagram
// só entre no app que importa este caminho. Também tipa a tag crua <ark-diagram> com as propriedades JS.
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
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

/** Atributos da tag `ark-diagram`, os mesmos da entrada principal, mais as propriedades JS. */
type ArkDiagramTagProps = React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
  testid?: string;
  theme?: "auto" | "light" | "dark";
  selected?: string;
  "selected-edge"?: string;
  interactive?: boolean | "";
  clearable?: boolean | "";
  "label-lines"?: number | string;
  "min-scale"?: number | string;
  "follow-highlight"?: boolean | "";
  "selectable-edges"?: boolean | "";
  "edge-routing"?: ArkDiagramEdgeRouting;
  "no-flow"?: boolean | "";
  "locale-json"?: string;
  /** O desenho (propriedade JS; o React 19 a atribui como propriedade). */
  spec?: ArkDiagramSpec | null;
  /** O destaque (propriedade JS). */
  highlight?: ArkDiagramHighlight | null;
};

// A tag crua ganha `spec` e `highlight` no JSX: o bloco da entrada principal só tem os atributos. Redeclarar com um
// tipo mais estreito (os mesmos atributos e mais as propriedades) é aceito pela herança de ArkIntrinsicElements.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "ark-diagram": ArkDiagramTagProps;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "ark-diagram": ArkDiagramTagProps;
    }
  }
}

export type ArkDiagramProps = ArkDomProps<{
  /** O desenho: `{ width, height, zones, nodes, edges }`; trocar a referência redesenha. */
  spec?: ArkDiagramSpec | null;
  /** Ids acesos e com falha; trocar a referência muda só os estados. */
  highlight?: ArkDiagramHighlight | null;
  /** Id do nó selecionado. Sem a prop, o elemento guarda a seleção do usuário sozinho. */
  selected?: string | null;
  /** Id da aresta selecionada (a seleção é uma só: vence o `selected`). */
  selectedEdge?: string | null;
  /** Nós focáveis e selecionáveis por mouse e teclado. Padrão: false. */
  interactive?: boolean;
  /** Com `interactive`, o item selecionado limpa a seleção quando escolhido de novo, e a área vazia também. Padrão: false. */
  clearable?: boolean;
  /** Em quantas linhas o rótulo de um nó pode quebrar antes de ser cortado. Padrão: 1. */
  labelLines?: number;
  /** Menor escala do desenho (0.8 = 80%): abaixo dela o elemento rola na horizontal. Sem ela, o desenho encolhe até caber. */
  minScale?: number;
  /** Um `highlight` novo rola o elemento até os nós acesos (com `minScale`). Padrão: false. */
  followHighlight?: boolean;
  /** Arestas clicáveis também (com `interactive`), salvo as que dizem `selectable` no `spec`. Padrão: false. */
  selectableEdges?: boolean;
  /** Traçado das arestas que não dizem o próprio `routing`: straight ou orthogonal. Padrão: "straight". */
  edgeRouting?: ArkDiagramEdgeRouting;
  /** Sem o ponto animado nas arestas acesas. Padrão: false. */
  noFlow?: boolean;
  /** auto (segue o color-scheme da página), light ou dark. Padrão: "auto". */
  theme?: "auto" | "light" | "dark";
  /** Textos por cima do idioma: objeto ou JSON. */
  localeJson?: string | Partial<ArkDiagramLabels>;
  testid?: string;
  className?: string;
  /** O usuário selecionou um nó ou uma aresta (`detail.kind`), ou limpou com Esc (`detail.id` nulo). Só com `interactive`. */
  onSelect?: (event: CustomEvent<ArkDiagramSelectDetail>) => void;
  /** O nó sob o ponteiro (nos dois modos) ou com o foco (com `interactive`) mudou. */
  onHover?: (event: CustomEvent<ArkDiagramHoverDetail>) => void;
}>;

export const ArkDiagram = forwardRef<ArkDiagramElement, ArkDiagramProps>(
  function ArkDiagram(props, forwardedRef): React.JSX.Element {
    const {
      className,
      spec,
      highlight,
      selected,
      selectedEdge,
      interactive,
      clearable,
      labelLines,
      minScale,
      followHighlight,
      selectableEdges,
      edgeRouting,
      noFlow,
      localeJson,
      onSelect,
      onHover,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkDiagramElement>(forwardedRef);

    useEffect(() => {
      registerTooarkDiagram();
    }, []);

    // Pela propriedade, como no React 18 (que gravaria o objeto como texto no atributo), e só quando a referência
    // muda: cada atribuição do `spec` redesenha.
    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (el && el.spec !== (spec ?? null)) el.spec = spec ?? null;
    }, [ref, spec]);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (el && el.highlight !== (highlight ?? null)) el.highlight = highlight ?? null;
    }, [ref, highlight]);

    // Só os eventos do próprio elemento: `ark-select` também vem do ark-menu e da paleta de comandos.
    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      const handleSelect = (event: Event): void => {
        if (event.target === event.currentTarget) onSelect?.(event as CustomEvent<ArkDiagramSelectDetail>);
      };
      const handleHover = (event: Event): void => {
        if (event.target === event.currentTarget) onHover?.(event as CustomEvent<ArkDiagramHoverDetail>);
      };
      el.addEventListener("ark-select", handleSelect);
      el.addEventListener("ark-hover", handleHover);
      return () => {
        el.removeEventListener("ark-select", handleSelect);
        el.removeEventListener("ark-hover", handleHover);
      };
    }, [ref, onSelect, onHover]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      selected: selected ?? undefined,
      "selected-edge": selectedEdge ?? undefined,
      interactive: interactive ? "" : undefined,
      clearable: clearable ? "" : undefined,
      "label-lines": labelLines,
      "min-scale": minScale,
      "follow-highlight": followHighlight ? "" : undefined,
      "selectable-edges": selectableEdges ? "" : undefined,
      "edge-routing": edgeRouting,
      "no-flow": noFlow ? "" : undefined,
      "locale-json": typeof localeJson === "object" ? JSON.stringify(localeJson) : localeJson
    };

    return useArkHost("ark-diagram", attrs);
  }
);
