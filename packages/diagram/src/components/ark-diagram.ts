import { type ArkThemeSelected, getArkLocale, observeArkLocale } from "@tooark/tokens";
import { createDiagram } from "../engine";
import { mergeDiagramLabels, parseLabels, resolveDiagramLabels } from "../i18n";
import type {
  ArkDiagramEdgeRouting,
  ArkDiagramHighlight,
  ArkDiagramHoverDetail,
  ArkDiagramInstance,
  ArkDiagramLabels,
  ArkDiagramSelectDetail,
  ArkDiagramSpec,
  ArkDiagramTheme
} from "../types";
import { HTMLElementBase } from "./html-element-base";
import { upgradeProperties } from "./upgrade-properties";

// `""` liga e `"false"` desliga (React 19 e os wrappers gravam a propriedade); o resto segue o JavaScript, como nos
// outros componentes: `1` liga, `0`, `null` e `undefined` desligam.
function coerceBoolean(value: unknown): boolean {
  return value === "" || (value !== "false" && Boolean(value));
}

// Objeto, JSON ou nada: um wrapper que serializa a propriedade também funciona; JSON inválido vira `null`.
function parseObject<T>(value: unknown): T | null {
  if (typeof value === "string") {
    if (!value.trim()) return null;
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" ? (parsed as T) : null;
    } catch {
      return null;
    }
  }
  return value && typeof value === "object" ? (value as T) : null;
}

/**
 * Custom Element que desenha um diagrama de zonas aninhadas, nós e arestas em SVG.
 *
 * O desenho e o destaque são propriedades JS (objetos), não atributos:
 *
 *   const el = document.createElement("ark-diagram");
 *   el.spec = { width: 640, height: 360, zones: [...], nodes: [...], edges: [...] };
 *   el.highlight = { nodes: ["api"], edges: ["e1"] };
 *
 * Atributos: `selected` (id do nó selecionado), `selected-edge` (id da aresta selecionada; a seleção é uma só),
 * `interactive` (nós focáveis e selecionáveis), `selectable-edges` (arestas clicáveis também), `edge-routing`
 * ("straight" | "orthogonal": linhas retas ou com quinas em ângulo reto), `no-flow` (sem o ponto animado das arestas
 * acesas), `theme` ("auto" | "light" | "dark"), `lang` e `locale-json` (textos da descrição) e `testid`. Uma aresta
 * do `spec` pode dizer o próprio `routing` e o próprio `selectable`, por cima dos atributos. Sem `interactive` o host é
 * `role="img"` com a descrição gerada no `aria-describedby`; com ele, `role="group"` descrito pelas zonas acesas ou com
 * texto extra, e cada nó um botão com `aria-pressed`, descrito pelo estado e pelas conexões. O nome vem do `aria-label`
 * (ou `aria-labelledby`) do app; sem ele, "Diagrama" no idioma do elemento. Um `role` ou um `aria-describedby` do app
 * ficam como estão.
 *
 * Eventos (bubbles/composed): `ark-select` `{ id, kind }` quando o usuário seleciona um nó ou uma aresta (ou limpa com
 * Esc: `id: null`), só com `interactive`, e `ark-hover` `{ id, kind }` quando muda o item sob o ponteiro ou com o foco.
 *
 * Para telas estreitas e para o toque: `min-scale` (o desenho para de encolher nessa escala e o host rola na
 * horizontal), `follow-highlight` (rola até os nós do passo novo), `label-lines` (o rótulo do nó quebra em mais de uma
 * linha antes de ser cortado) e `clearable` (tocar de novo no item selecionado, ou na área vazia, limpa a seleção).
 */
export class ArkDiagram extends HTMLElementBase {
  static readonly tagName = "ark-diagram";

  private instance: ArkDiagramInstance | null = null;
  private pendingSpec: ArkDiagramSpec | null = null;
  private pendingHighlight: ArkDiagramHighlight | null = null;
  /** Para de seguir `setArkLocale()`; existe enquanto conectado. */
  private disposeLocale: (() => void) | null = null;
  /** O `role` que o componente gravou no host; `null` enquanto o que está ali é do app. */
  private ownRole: string | null = null;
  /** O `aria-label` do host é o nome padrão posto pelo componente. */
  private ownsLabel = false;
  /** O `aria-describedby` do host aponta para a descrição gerada, posto pelo componente. */
  private ownsDescription = false;
  /** O próprio componente está gravando um atributo observado (o callback não troca o dono nem reage). */
  private writing = false;

  static get observedAttributes(): string[] {
    return [
      "selected",
      "selected-edge",
      "interactive",
      "clearable",
      "label-lines",
      "min-scale",
      "follow-highlight",
      "selectable-edges",
      "edge-routing",
      "no-flow",
      "theme",
      "lang",
      "locale-json",
      "testid",
      "aria-label",
      "aria-labelledby",
      "aria-describedby"
    ];
  }

  /** O desenho: zonas, nós e arestas. Atribuir redesenha. */
  get spec(): ArkDiagramSpec | null {
    return this.pendingSpec;
  }

  set spec(value: ArkDiagramSpec | string | null) {
    this.pendingSpec = parseObject<ArkDiagramSpec>(value);
    this.instance?.setSpec(this.pendingSpec);
    this.syncA11y();
  }

  /** Ids acesos e com falha. Atribuir muda só os estados. */
  get highlight(): ArkDiagramHighlight | null {
    return this.pendingHighlight;
  }

  set highlight(value: ArkDiagramHighlight | string | null) {
    this.pendingHighlight = parseObject<ArkDiagramHighlight>(value);
    this.instance?.setHighlight(this.pendingHighlight);
    this.syncA11y();
  }

  /** Id do nó selecionado (atributo `selected`); `null` sem seleção. */
  get selected(): string | null {
    return this.getAttribute("selected") || null;
  }

  set selected(value: string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("selected");
    else this.setAttribute("selected", String(value));
  }

  /** Id da aresta selecionada (atributo `selected-edge`); `null` sem aresta selecionada. */
  get selectedEdge(): string | null {
    return this.getAttribute("selected-edge") || null;
  }

  set selectedEdge(value: string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("selected-edge");
    else this.setAttribute("selected-edge", String(value));
  }

  /** Arestas clicáveis e focáveis, com `interactive` (atributo `selectable-edges`). */
  get selectableEdges(): boolean {
    return this.hasAttribute("selectable-edges");
  }

  set selectableEdges(value: boolean | string | null | undefined) {
    this.toggleAttribute("selectable-edges", coerceBoolean(value));
  }

  /** Traçado das arestas: straight ou orthogonal (atributo `edge-routing`). */
  get edgeRouting(): ArkDiagramEdgeRouting {
    return this.getAttribute("edge-routing") === "orthogonal" ? "orthogonal" : "straight";
  }

  set edgeRouting(value: ArkDiagramEdgeRouting | null | undefined) {
    if (value) this.setAttribute("edge-routing", value);
    else this.removeAttribute("edge-routing");
  }

  /** Nós focáveis e selecionáveis por mouse e teclado (atributo `interactive`). */
  get interactive(): boolean {
    return this.hasAttribute("interactive");
  }

  set interactive(value: boolean | string | null | undefined) {
    this.toggleAttribute("interactive", coerceBoolean(value));
  }

  /** Com `interactive`, o item selecionado e a área vazia limpam a seleção (atributo `clearable`). */
  get clearable(): boolean {
    return this.hasAttribute("clearable");
  }

  set clearable(value: boolean | string | null | undefined) {
    this.toggleAttribute("clearable", coerceBoolean(value));
  }

  /** Em quantas linhas o rótulo de um nó pode quebrar antes de ser cortado (atributo `label-lines`). Padrão: 1. */
  get labelLines(): number {
    return Math.max(1, Math.floor(Number(this.getAttribute("label-lines"))) || 1);
  }

  set labelLines(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("label-lines");
    else this.setAttribute("label-lines", String(value));
  }

  /** Menor escala do desenho (atributo `min-scale`); `null` sem limite, e ele encolhe até caber. */
  get minScale(): number | null {
    const scale = Number(this.getAttribute("min-scale"));
    return scale > 0 ? scale : null;
  }

  set minScale(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("min-scale");
    else this.setAttribute("min-scale", String(value));
  }

  /** Um `highlight` novo rola o host até os nós acesos (atributo `follow-highlight`). */
  get followHighlight(): boolean {
    return this.hasAttribute("follow-highlight");
  }

  set followHighlight(value: boolean | string | null | undefined) {
    this.toggleAttribute("follow-highlight", coerceBoolean(value));
  }

  /** Sem o ponto animado nas arestas acesas (atributo `no-flow`). */
  get noFlow(): boolean {
    return this.hasAttribute("no-flow");
  }

  set noFlow(value: boolean | string | null | undefined) {
    this.toggleAttribute("no-flow", coerceBoolean(value));
  }

  /** auto, light ou dark (atributo `theme`). */
  get theme(): ArkDiagramTheme {
    const value = (this.getAttribute("theme") || "auto").toLowerCase();
    return value === "light" || value === "dark" ? value : "auto";
  }

  set theme(value: ArkDiagramTheme | null | undefined) {
    if (value) this.setAttribute("theme", value);
    else this.removeAttribute("theme");
  }

  /** Textos por cima do idioma (atributo `locale-json`, JSON). */
  get localeJson(): string | null {
    return this.getAttribute("locale-json");
  }

  set localeJson(value: string | Partial<ArkDiagramLabels> | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("locale-json");
    else this.setAttribute("locale-json", typeof value === "string" ? value : JSON.stringify(value));
  }

  /** Tema aplicado, depois de resolver `auto`; `null` antes de conectar. */
  get resolvedTheme(): ArkThemeSelected | null {
    return this.instance?.resolvedTheme() ?? null;
  }

  /** Foca o nó (só com `interactive`); `false` se ele não existe. */
  focusNode(id: string): boolean {
    return this.instance?.focusNode(id) ?? false;
  }

  /** Foca a aresta (só se ela é clicável); `false` se ela não existe ou não é. */
  focusEdge(id: string): boolean {
    return this.instance?.focusEdge(id) ?? false;
  }

  connectedCallback(): void {
    // `spec`/`highlight` gravados antes do registro passam pelos setters.
    upgradeProperties(this);
    // Os dois atributos de seleção vindos do HTML ou de propriedades gravadas antes do registro: vence a aresta.
    if (this.hasAttribute("selected") && this.hasAttribute("selected-edge")) {
      this.quietly(() => this.removeAttribute("selected"));
    }
    if (!this.instance) {
      this.instance = createDiagram(this, {
        spec: this.pendingSpec,
        highlight: this.pendingHighlight,
        selected: this.selected,
        selectedEdge: this.selectedEdge,
        interactive: this.interactive,
        clearable: this.clearable,
        labelLines: this.labelLines,
        minScale: this.minScale,
        followHighlight: this.followHighlight,
        selectableEdges: this.selectableEdges,
        edgeRouting: this.edgeRouting,
        flow: !this.noFlow,
        theme: this.theme,
        labels: this.resolveLabels(),
        testid: this.getAttribute("testid"),
        onSelect: (detail) => this.handleSelect(detail),
        onHover: (detail) => this.emit<ArkDiagramHoverDetail>("ark-hover", detail)
      });
    }
    // Sem `lang` próprio os textos seguem setArkLocale(), como no wysiwyg.
    this.disposeLocale ??= observeArkLocale(() => {
      if (!this.hasAttribute("lang")) this.applyLabels();
    });
    this.syncA11y();
  }

  disconnectedCallback(): void {
    this.disposeLocale?.();
    this.disposeLocale = null;
    this.instance?.destroy();
    this.instance = null;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || this.writing) return;
    switch (name) {
      // A seleção é uma só: com o elemento montado, gravar um dos dois atributos tira o outro. Antes (o upgrade de um
      // HTML que já traz os dois, em qualquer ordem) nada sai aqui: o connectedCallback decide, e a aresta vence.
      case "selected":
        if (newValue && this.instance) this.quietly(() => this.removeAttribute("selected-edge"));
        this.instance?.setSelected(newValue || null);
        return;
      case "selected-edge":
        if (newValue && this.instance) this.quietly(() => this.removeAttribute("selected"));
        this.instance?.setSelectedEdge(newValue || null);
        return;
      case "clearable":
        this.instance?.setClearable(newValue !== null);
        return;
      case "label-lines":
        this.instance?.setLabelLines(this.labelLines);
        return;
      case "min-scale":
        this.instance?.setMinScale(this.minScale);
        return;
      case "follow-highlight":
        this.instance?.setFollowHighlight(newValue !== null);
        return;
      case "selectable-edges":
        this.instance?.setSelectableEdges(newValue !== null);
        return;
      case "edge-routing":
        this.instance?.setEdgeRouting(this.edgeRouting);
        return;
      case "interactive":
        this.instance?.setInteractive(newValue !== null);
        this.syncA11y();
        return;
      case "no-flow":
        this.instance?.setFlow(newValue === null);
        return;
      case "theme":
        this.instance?.setTheme(this.theme);
        return;
      case "lang":
      case "locale-json":
        this.applyLabels();
        return;
      case "testid":
        this.instance?.setTestId(newValue);
        return;
      case "aria-label":
        // Um `aria-label` gravado pelo app passa a ser dele; tirado, volta o nome padrão.
        this.ownsLabel = false;
        this.syncA11y();
        return;
      case "aria-labelledby":
        this.syncA11y();
        return;
      case "aria-describedby":
        // Um `aria-describedby` gravado pelo app passa a ser dele: o componente não o troca nem o tira. Tirado, volta a
        // descrição gerada.
        this.ownsDescription = false;
        if (newValue === null) this.syncA11y();
        return;
    }
  }

  private handleSelect(detail: ArkDiagramSelectDetail): void {
    // Os atributos mudam antes do evento, para o handler ler `selected`/`selectedEdge` já novos.
    this.quietly(() => {
      const [own, other] = detail.kind === "edge" ? ["selected-edge", "selected"] : ["selected", "selected-edge"];
      this.removeAttribute(other);
      if (detail.id === null) this.removeAttribute(own);
      else this.setAttribute(own, detail.id);
    });
    this.emit<ArkDiagramSelectDetail>("ark-select", detail);
  }

  // Grava atributos observados sem que o callback reaja (o engine já está no estado novo).
  private quietly(write: () => void): void {
    const was = this.writing;
    this.writing = true;
    try {
      write();
    } finally {
      this.writing = was;
    }
  }

  private emit<T>(type: string, detail: T): void {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  /**
   * Textos: o `lang` próprio com o `locale-json`; sem `lang`, o padrão de `setArkLocale()` (do `@tooark/tokens`, que o
   * core reexporta), com as strings dele por baixo do `locale-json` do elemento.
   */
  private resolveLabels(): ArkDiagramLabels {
    const lang = this.getAttribute("lang");
    const json = this.getAttribute("locale-json");
    if (lang) return resolveDiagramLabels(lang, json);
    const fallback = getArkLocale();
    const base = resolveDiagramLabels(fallback.lang, fallback.localeJson as Partial<ArkDiagramLabels> | null);
    return mergeDiagramLabels(base, parseLabels(json));
  }

  private applyLabels(): void {
    this.instance?.setLabels(this.resolveLabels());
    this.syncA11y();
  }

  // Papel, nome e descrição do host. Sem `interactive` o diagrama é uma imagem com a descrição gerada; com ele, um
  // grupo de botões que já trazem nome e descrição próprios, e a do host só existe quando há uma zona acesa ou com texto
  // extra. O que o app gravou (role, nome, descrição) fica.
  private syncA11y(): void {
    if (!this.isConnected) return;
    this.writing = true;
    try {
      const interactive = this.interactive;
      const role = interactive ? "group" : "img";
      const current = this.getAttribute("role");
      if (current === null || current === this.ownRole) {
        if (current !== role) this.setAttribute("role", role);
        this.ownRole = role;
      } else this.ownRole = null;

      const appNamed = (this.hasAttribute("aria-label") && !this.ownsLabel) || this.hasAttribute("aria-labelledby");
      if (!appNamed) {
        const name = this.resolveLabels().diagram;
        if (this.getAttribute("aria-label") !== name) this.setAttribute("aria-label", name);
        this.ownsLabel = true;
      } else if (this.ownsLabel) {
        this.removeAttribute("aria-label");
        this.ownsLabel = false;
      }

      const id = this.instance?.descriptionId ?? "";
      const described = !!id && !!this.pendingSpec && (!interactive || !!this.querySelector(`#${id}`)?.hasChildNodes());
      if (described && (this.ownsDescription || !this.hasAttribute("aria-describedby"))) {
        if (this.getAttribute("aria-describedby") !== id) this.setAttribute("aria-describedby", id);
        this.ownsDescription = true;
      } else if (!described && this.ownsDescription) {
        this.removeAttribute("aria-describedby");
        this.ownsDescription = false;
      }
    } finally {
      this.writing = false;
    }
  }
}

export default ArkDiagram;
