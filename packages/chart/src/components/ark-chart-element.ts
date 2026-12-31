import { type ArkThemeSelected, getArkLocale, observeArkLocale, observeColorScheme } from "@tooark/tokens";
import type { EChartsOption, EChartsType } from "echarts";
import { type ArkChartInstance, createChartWith } from "../engine/create";
import { type ChartTableModel, chartTableModel } from "../engine/table";
import { parseChartLocaleJson, resolveChartLabels } from "../i18n";
import type {
  ArkChartLabels,
  ArkChartPalette,
  ArkChartRenderer,
  ArkChartTable,
  ArkChartTheme,
  ArkEChartsLib
} from "../types";
import { HTMLElementBase } from "./html-element-base";
import { upgradeProperties } from "./upgrade-properties";

/** Contador dos ids gerados (descrição), que o `aria-describedby` do host referencia. */
let nextId = 0;

// A tabela mora numa caixa própria: a largura de uma tabela é só um mínimo, então o `sr-only` (fora da tela, dentro da
// árvore de acessibilidade) vai na caixa, que encolhe de fato; no modo visível a caixa rola na horizontal quando a
// tabela é mais larga que o gráfico, e o `contain` não deixa a tabela segurar aberta a coluna em que o gráfico está. O
// pacote não traz CSS, vai tudo pelo `style`.
const SR_ONLY =
  "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
const BOX_VISIBLE = "overflow-x:auto;margin-top:0.75rem;contain:inline-size";
const TABLE_VISIBLE = "width:100%;border-collapse:collapse;font-size:0.875rem;line-height:1.25rem";
const CAPTION = "text-align:start;font-weight:600;padding-bottom:0.5rem";
// A borda sai da cor do texto, então acompanha o tema da página sem token.
const CELL =
  "padding:0.375rem 0.5rem;border-bottom:1px solid color-mix(in srgb, currentColor 18%, transparent);text-align:start";
const NUMBER_CELL = `${CELL};text-align:end;font-variant-numeric:tabular-nums`;

/**
 * Base do `<ark-chart>`, sem o ECharts: o ECharts sai do `echarts` estático da classe registrada (o pacote inteiro no
 * `ArkChart` da entrada principal, o do app em `registerTooarkChart(echarts)` da entrada `core`).
 *
 * As opções do ECharts são passadas pela propriedade `option` (objeto), não por atributo:
 *
 *   const el = document.createElement("ark-chart");
 *   el.option = { xAxis: { type: "category", data: [...] }, series: [...] };
 *   document.body.appendChild(el);
 *
 * Atributos: `theme` ("auto" | "light" | "dark"), `palette` ("default" | "tokens":
 * séries, texto, eixos e tooltip nos tokens `--ark-color-*`, fundo transparente), `renderer` ("canvas" | "svg"),
 * `height` (ex.: "320px" | "20rem"), `auto-resize` ("false" desliga), `table` ("sr-only" | "visible": tabela de
 * dados lida da `option`), `lang`/`locale-json` (textos da tabela) e `testid`. Em `auto` o tema segue o color-scheme
 * da página e acompanha a troca em tempo de execução (`observeColorScheme` de @tooark/tokens). O contêiner do gráfico
 * leva `data-ark="chart"` e o `testid` como `data-testid`. Com `aria-label` (ou `aria-labelledby`) o host vira
 * `role="img"` com esse nome (`role="figure"` enquanto há tabela), a menos que o app já tenha dado outro `role`; sem
 * eles nada muda, e a descrição gerada pelo ECharts (`option.aria`) continua disponível. Com nome e `option.aria`, o
 * host aponta para essa descrição por `aria-describedby`.
 *
 * Eventos: dispara `ark-chart-click` (bubbles/composed) ao clicar em uma série,
 * com `detail` = params nativos do ECharts.
 */
export class ArkChartElement extends HTMLElementBase {
  static readonly tagName = "ark-chart";

  /** O ECharts que esta classe usa; sem ele o elemento não desenha. */
  static echarts: ArkEChartsLib | null = null;

  private container: HTMLDivElement | null = null;
  private instance: ArkChartInstance | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private pendingOption: EChartsOption | null = null;
  /** Para de observar o tema da página; só existe com `theme="auto"`. */
  private disposeTheme: (() => void) | null = null;
  /** Para de seguir `setArkLocale()`; existe enquanto conectado. */
  private disposeLocale: (() => void) | null = null;
  /** Para de ouvir a preferência de movimento reduzido; existe enquanto conectado. */
  private disposeMotion: (() => void) | null = null;
  /** O `role` que o componente pôs no host (`img`, ou `figure` com tabela); sai com o nome. */
  private ownedRole: string | null = null;
  /** O `aria-describedby` do host foi posto pelo componente (descrição gerada pelo ECharts). */
  private ownsDescription = false;
  /** Cópia oculta da descrição gerada pelo ECharts, referenciada pelo `aria-describedby` do host. */
  private descriptionEl: HTMLSpanElement | null = null;
  /** Acompanha o `aria-label` que o ECharts grava no contêiner. */
  private descriptionObserver: MutationObserver | null = null;
  /** O próprio componente está gravando o `aria-describedby` (o callback não troca o dono). */
  private writingDescription = false;
  /** Tabela de dados própria; só existe com `table` e uma `option` que ela sabe ler. */
  private tableEl: HTMLTableElement | null = null;
  /** Caixa própria da tabela, logo depois do canvas (o `sr-only` e a rolagem horizontal ficam nela). */
  private tableBox: HTMLDivElement | null = null;
  /** Assinatura do que a tabela mostra, para não redesenhar a mesma. */
  private tableKey = "";
  /** Mede se a tabela visível cabe na caixa; só existe com ela. */
  private tableObserver: ResizeObserver | null = null;

  static get observedAttributes(): string[] {
    return [
      "theme",
      "palette",
      "renderer",
      "height",
      "auto-resize",
      "table",
      "lang",
      "locale-json",
      "testid",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
      "hidden"
    ];
  }

  /** Opções nativas do ECharts. Atribuir re-renderiza o gráfico. */
  get option(): EChartsOption | null {
    return this.pendingOption;
  }

  set option(value: EChartsOption | null) {
    this.pendingOption = value;
    if (this.instance && value) {
      this.instance.setOption(value, { notMerge: true });
      this.syncTable();
    } else if (value) {
      // Conectado sem instância (primeira option) monta agora; desconectado, o connectedCallback monta.
      this.render();
    }
  }

  /** Tabela de dados: "sr-only", "visible" ou `null` (sem tabela); reflete o atributo `table`. */
  get table(): ArkChartTable | null {
    const value = (this.getAttribute("table") || "").trim().toLowerCase();
    return value === "sr-only" || value === "visible" ? value : null;
  }

  set table(value: ArkChartTable | string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("table");
    else this.setAttribute("table", String(value));
  }

  /** Tema efetivamente aplicado ao gráfico (depois de resolver `auto`); `null` antes de renderizar. */
  get resolvedTheme(): ArkThemeSelected | null {
    return this.instance?.resolvedTheme() ?? null;
  }

  /** Paleta efetivamente aplicada: "tokens" só com o CSS dos tokens na página; `null` antes de renderizar. */
  get resolvedPalette(): ArkChartPalette | null {
    return this.instance?.resolvedPalette() ?? null;
  }

  /**
   * Instância do ECharts (exportar com `getDataURL`/`renderToSVGString`, `dispatchAction`, eventos além do clique);
   * `null` antes de renderizar. Troca quando o gráfico é recriado (`theme`, `palette`, `renderer`, reconexão ou, em
   * `auto`, a troca de tema da página): leia na hora de usar, sem guardar.
   */
  get chart(): EChartsType | null {
    return this.instance?.chart ?? null;
  }

  connectedCallback(): void {
    // Uma `option` gravada antes do registro já monta o gráfico ao passar pelo setter.
    upgradeProperties(this);
    // Sem `lang` próprio os textos da tabela seguem setArkLocale().
    this.disposeLocale ??= observeArkLocale(() => {
      if (!this.hasAttribute("lang")) this.syncTable();
    });
    this.disposeMotion ??= this.observeMotion();
    this.syncRole();
    if (!this.instance) this.render();
  }

  disconnectedCallback(): void {
    this.disposeLocale?.();
    this.disposeLocale = null;
    this.disposeMotion?.();
    this.disposeMotion = null;
    this.teardown();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;

    if (name === "height" && this.container) {
      this.container.style.height = this.getHeight();
      this.instance?.resize();
      return;
    }

    if (name === "auto-resize") {
      this.syncAutoResize();
      return;
    }

    if (name === "testid") {
      this.applyHooks();
      return;
    }

    if (name === "table" || name === "lang" || name === "locale-json") {
      this.syncTable();
      return;
    }

    // Um `aria-describedby` gravado pelo app passa a ser dele: o componente não o troca nem o tira. Tirado, volta a
    // descrição do ECharts: o Angular o remove ao montar quando a entrada do wrapper está vazia.
    if (name === "aria-describedby") {
      if (this.writingDescription) return;
      this.ownsDescription = false;
      if (!this.hasAttribute(name)) this.syncDescription();
      return;
    }

    if (name === "aria-label" || name === "aria-labelledby") {
      this.syncRole();
      this.syncTableRegion();
      return;
    }

    if (name === "hidden") {
      if (this.container) this.syncDisplay();
      return;
    }

    // theme / palette / renderer exigem reconstrução da instância.
    this.render();
  }

  // O host nasce inline e vira bloco pelo próprio `style`, que venceria o `hidden`: escondido, o bloco sai, e volta
  // quando o app o reexibe. Outro `display` no `style` é do app, e fica.
  private syncDisplay(): void {
    const hidden = this.hasAttribute("hidden") && this.getAttribute("hidden") !== "until-found";
    if (hidden && this.style.display === "block") this.style.display = "";
    else if (!hidden && !this.style.display) this.style.display = "block";
  }

  private getTheme(): ArkChartTheme {
    const value = (this.getAttribute("theme") || "auto").toLowerCase();
    if (value === "light" || value === "dark") return value;
    return "auto";
  }

  private getPalette(): ArkChartPalette {
    return (this.getAttribute("palette") || "").toLowerCase() === "tokens" ? "tokens" : "default";
  }

  private getRenderer(): ArkChartRenderer {
    return this.getAttribute("renderer") === "svg" ? "svg" : "canvas";
  }

  private getHeight(): string {
    return this.getAttribute("height")?.trim() || "320px";
  }

  private isAutoResize(): boolean {
    return this.getAttribute("auto-resize") !== "false";
  }

  private render(): void {
    // Fora do DOM o ECharts iniciaria num contêiner sem largura e deixaria instância e observer sem dono.
    if (!this.pendingOption || !this.isConnected) return;
    const lib = (this.constructor as typeof ArkChartElement).echarts;
    if (!lib) return;

    this.dropChart();

    this.syncDisplay();

    const container = document.createElement("div");
    container.setAttribute("part", "canvas");
    container.setAttribute("data-ark-chrome", "canvas");
    container.style.width = "100%";
    // O desenho tem a largura em px e, sem isto, segura aberto o item de flex ou de grade em que está: o gráfico cresce
    // com a coluna e não encolhe mais. Os 100px são os que o ECharts usa num contêiner sem largura.
    container.style.contain = "inline-size";
    container.style.setProperty("contain-intrinsic-inline-size", "100px");
    container.style.height = this.getHeight();
    this.prepend(container);
    this.container = container;
    // O ECharts regrava a descrição gerada a cada atualização dos dados: a cópia do host acompanha.
    this.descriptionObserver = new MutationObserver(() => this.syncDescription());
    this.descriptionObserver.observe(container, { attributes: true, attributeFilter: ["aria-label"] });
    this.applyHooks();

    try {
      this.instance = createChartWith(lib, container, {
        option: this.pendingOption,
        theme: this.getTheme(),
        palette: this.getPalette(),
        renderer: this.getRenderer(),
        // O elemento tem o próprio observer, que o atributo auto-resize liga e desliga em tempo de execução.
        autoResize: false
      });
    } catch (error) {
      // Um ECharts montado sem o renderer pedido (entrada `core`) recusa o init: nada fica pela metade, e o erro sobe.
      this.teardown();
      throw error;
    }

    this.instance.chart.on("click", (params) => {
      this.dispatchEvent(
        new CustomEvent("ark-chart-click", {
          detail: params,
          bubbles: true,
          composed: true
        })
      );
    });

    this.syncAutoResize();
    this.syncThemeObserver();
    this.syncTable();
  }

  // Com nome, o gráfico inteiro é uma imagem para a tecnologia assistiva (o canvas não tem semântica própria); com a
  // tabela de dados, uma figura, porque o ARIA torna apresentacionais os filhos de uma imagem. O `role`
  // do app, se houver, fica como está.
  private syncRole(): void {
    const named = this.hasAttribute("aria-label") || this.hasAttribute("aria-labelledby");
    const current = this.getAttribute("role");
    const owned = this.ownedRole !== null && current === this.ownedRole;
    if (!owned) this.ownedRole = null;
    const wanted = named ? (this.tableEl ? "figure" : "img") : null;
    if (wanted && (owned || current === null)) {
      if (current !== wanted) this.setAttribute("role", wanted);
      this.ownedRole = wanted;
    } else if (!wanted && owned) {
      this.removeAttribute("role");
      this.ownedRole = null;
    }
    this.syncDescription();
  }

  /** Textos da tabela: o `lang` próprio com o `locale-json`; sem `lang`, o padrão de `setArkLocale()` por baixo. */
  private labels(): ArkChartLabels {
    const lang = this.getAttribute("lang");
    const json = this.getAttribute("locale-json");
    if (lang) return resolveChartLabels(lang, json);
    const fallback = getArkLocale();
    const inherited = resolveChartLabels(fallback.lang, fallback.localeJson as Partial<ArkChartLabels> | undefined);
    return resolveChartLabels(fallback.lang, { ...inherited, ...parseChartLocaleJson(json) });
  }

  // Números no idioma da tabela; uma tag que o Intl recusa (`custom`) usa o idioma do navegador.
  private formatters(): { number: Intl.NumberFormat; percent: Intl.NumberFormat } {
    const tag = this.getAttribute("lang") || getArkLocale().lang;
    const make = (options?: Intl.NumberFormatOptions): Intl.NumberFormat => {
      try {
        return new Intl.NumberFormat(tag === "custom" ? undefined : tag.replace("_", "-"), options);
      } catch {
        return new Intl.NumberFormat(undefined, options);
      }
    };
    return { number: make(), percent: make({ style: "percent", maximumFractionDigits: 1 }) };
  }

  // A tabela é lida da `option` a cada troca (dela, de `table`, do idioma); sem `table`, ou com uma `option` que ela
  // não sabe ler, não existe, e o gráfico continua sendo a imagem de sempre.
  private syncTable(): void {
    const mode = this.table;
    const model = mode && this.container ? chartTableModel(this.pendingOption, this.labels()) : null;
    if (!model || !mode) {
      this.removeTable();
      this.container?.removeAttribute("aria-hidden");
      this.syncRole();
      return;
    }
    const { number, percent } = this.formatters();
    const key = JSON.stringify([mode, model, number.resolvedOptions().locale]);
    if (!this.tableEl || key !== this.tableKey) {
      const table = this.buildTable(model, mode, number, percent);
      if (!this.tableBox) {
        this.tableBox = document.createElement("div");
        this.tableBox.setAttribute("data-ark-chrome", "table");
        this.container?.after(this.tableBox);
      }
      this.tableBox.style.cssText = mode === "visible" ? BOX_VISIBLE : SR_ONLY;
      this.tableBox.replaceChildren(table);
      this.tableEl = table;
      this.tableKey = key;
      this.applyHooks();
      this.observeTable();
    }
    this.syncTableRegion();
    // O canvas sai da árvore de acessibilidade: a tabela já diz o que ele mostra.
    if (this.container && this.container.getAttribute("aria-hidden") !== "true") {
      this.container.setAttribute("aria-hidden", "true");
    }
    this.syncRole();
  }

  private buildTable(
    model: ChartTableModel,
    mode: ArkChartTable,
    number: Intl.NumberFormat,
    percent: Intl.NumberFormat
  ): HTMLTableElement {
    const visible = mode === "visible";
    const table = document.createElement("table");
    if (visible) table.style.cssText = TABLE_VISIBLE;
    if (model.caption) {
      const caption = table.createCaption();
      caption.textContent = model.caption;
      if (visible) caption.style.cssText = CAPTION;
    }
    const headRow = table.createTHead().insertRow();
    for (const column of model.columns) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = column;
      if (visible) th.style.cssText = `${CELL};font-weight:600`;
      headRow.append(th);
    }
    const body = table.createTBody();
    for (const row of model.rows) {
      const tr = body.insertRow();
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = row.header;
      if (visible) th.style.cssText = `${CELL};font-weight:500`;
      tr.append(th);
      row.values.forEach((value, index) => {
        const td = tr.insertCell();
        const isPercent = model.percent && index === row.values.length - 1;
        td.textContent = value === null ? "" : (isPercent ? percent : number).format(value);
        if (visible) td.style.cssText = NUMBER_CELL;
      });
    }
    return table;
  }

  /** Mede de novo quando a caixa muda de largura ou a tabela muda de tamanho (dados, fonte que chegou depois). */
  private observeTable(): void {
    this.tableObserver?.disconnect();
    this.tableObserver = null;
    if (!this.tableBox || !this.tableEl || this.table !== "visible" || typeof ResizeObserver === "undefined") return;
    this.tableObserver = new ResizeObserver(() => this.syncTableRegion());
    this.tableObserver.observe(this.tableBox);
    this.tableObserver.observe(this.tableEl);
  }

  // Enquanto a tabela visível não cabe na caixa, a caixa vira uma região com nome e entra na ordem do Tab: o WebKit não
  // dá foco a uma área rolável por conta própria, e as colunas de fora ficariam longe do teclado.
  private syncTableRegion(): void {
    const box = this.tableBox;
    if (!box) return;
    const scrolls = this.table === "visible" && box.scrollWidth > box.clientWidth + 1;
    const sync = (name: string, value: string | null | undefined): void => {
      if (!scrolls || !value) box.removeAttribute(name);
      else if (box.getAttribute(name) !== value) box.setAttribute(name, value);
    };
    // O nome é o do gráfico; sem ele, o título, e por fim um texto do idioma.
    const labelledby = this.getAttribute("aria-labelledby");
    const label = this.getAttribute("aria-label") || this.tableEl?.caption?.textContent || this.labels().table;
    sync("tabindex", "0");
    sync("role", "region");
    sync("aria-labelledby", labelledby);
    sync("aria-label", labelledby ? null : label);
  }

  private removeTable(): void {
    this.tableObserver?.disconnect();
    this.tableObserver = null;
    this.tableBox?.remove();
    this.tableBox = null;
    this.tableEl = null;
    this.tableKey = "";
  }

  // Com `option.aria` o ECharts grava a descrição gerada (tipo, título, séries e valores) como `aria-label` do
  // contêiner, que ele também marca `role="img"`. Com o host nomeado, o contêiner é filho de uma imagem e a tecnologia
  // assistiva não o lê: o host passa a apontar para ele por `aria-describedby`, ficando com o nome do app e a
  // descrição do gráfico. Sem nome o contêiner já é lido sozinho; um `aria-describedby` do app fica como está.
  // A referência é um <span hidden> próprio com o mesmo texto, e não o contêiner: o cálculo da descrição de um nó
  // referenciado nem sempre usa o aria-label dele, e o texto de conteúdo entra em todos. Com a tabela não há
  // descrição: o host é uma figura e a tabela diz os valores.
  private syncDescription(): void {
    const text = this.container?.getAttribute("aria-label")?.trim() ?? "";
    const named = this.hasAttribute("aria-label") || this.hasAttribute("aria-labelledby");
    const described = text !== "" && named && this.getAttribute("role") === "img";
    if (described && (this.ownsDescription || !this.hasAttribute("aria-describedby"))) {
      if (!this.descriptionEl) {
        const span = document.createElement("span");
        span.hidden = true;
        span.id = `ark-chart-${++nextId}-description`;
        span.setAttribute("data-ark", "chart-description");
        span.setAttribute("data-ark-chrome", "description");
        this.appendChild(span);
        this.descriptionEl = span;
        this.applyHooks();
      }
      if (this.descriptionEl.textContent !== text) this.descriptionEl.textContent = text;
      this.writingDescription = true;
      if (this.getAttribute("aria-describedby") !== this.descriptionEl.id) {
        this.setAttribute("aria-describedby", this.descriptionEl.id);
      }
      this.writingDescription = false;
      this.ownsDescription = true;
    } else if (!described && this.ownsDescription) {
      this.writingDescription = true;
      this.removeAttribute("aria-describedby");
      this.writingDescription = false;
      this.ownsDescription = false;
    }
    if (!this.ownsDescription && this.descriptionEl) {
      this.descriptionEl.remove();
      this.descriptionEl = null;
    }
  }

  // O contêiner leva o hook de E2E, como os componentes de @tooark/web-components (descrição e tabela, o testid
  // sufixado).
  private applyHooks(): void {
    if (!this.container) return;
    this.container.setAttribute("data-ark", "chart");
    this.tableEl?.setAttribute("data-ark", "chart-table");
    const testid = this.getAttribute("testid");
    if (testid) {
      this.container.setAttribute("data-testid", testid);
      this.descriptionEl?.setAttribute("data-testid", `${testid}-description`);
      this.tableEl?.setAttribute("data-testid", `${testid}-table`);
    } else {
      this.container.removeAttribute("data-testid");
      this.descriptionEl?.removeAttribute("data-testid");
      this.tableEl?.removeAttribute("data-testid");
    }
  }

  // Em `auto`, a troca de tema da página (classe/atributo em html ou body, preferência do sistema) refaz o gráfico pelo
  // mesmo caminho dos atributos, que liga de novo o clique; com tema fixo não há o que observar. Sem `option` o
  // `render()` não age, e o gráfico que ficou na tela só troca de tema.
  private syncThemeObserver(): void {
    this.disposeTheme?.();
    this.disposeTheme = null;
    if (this.getTheme() !== "auto") return;
    this.disposeTheme = observeColorScheme(this, () => {
      if (this.pendingOption) this.render();
      else this.instance?.setTheme("auto");
    });
  }

  // O engine lê a preferência ao aplicar a `option`: quando ela muda com a página aberta, aplica a mesma de novo.
  private observeMotion(): (() => void) | null {
    if (typeof window.matchMedia !== "function") return null;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reapply = (): void => {
      this.option = this.pendingOption;
    };
    query.addEventListener?.("change", reapply);
    return () => query.removeEventListener?.("change", reapply);
  }

  private syncAutoResize(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    // Sem ResizeObserver (jsdom e outros ambientes de teste) o gráfico monta sem acompanhar o tamanho, como o engine.
    if (!this.isAutoResize() || !this.container || typeof ResizeObserver === "undefined") return;

    this.resizeObserver = new ResizeObserver(() => {
      this.instance?.resize();
    });
    this.resizeObserver.observe(this.container);
  }

  private teardown(): void {
    this.dropChart();
    this.removeTable();
  }

  // A tabela não sai junto quando o gráfico é refeito: ela diz o mesmo, e quem a lê ou rola perderia o lugar.
  private dropChart(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.disposeTheme?.();
    this.disposeTheme = null;
    this.instance?.destroy();
    this.instance = null;
    this.descriptionObserver?.disconnect();
    this.descriptionObserver = null;
    if (this.container) {
      this.container.remove();
      this.container = null;
    }
  }
}
