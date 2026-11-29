import type { ArkCardPadding, ArkRounded } from "@tooark/core";
import { headingTag, retagHeading } from "./heading-level";
import { HTMLElementBase } from "./html-element-base";
import { OwnNodes } from "./own-nodes";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

let cardSeq = 0;

/**
 * Cartão: o PRÓPRIO host é o container (fundo surface, borda, cantos), uma
 * grid de components.css com a linha de cabeçalho, o corpo e o rodapé. Os
 * filhos do usuário ficam onde estão: `slot="header"` e `slot="actions"` na
 * linha de cima (título à esquerda, ações à direita), `slot="footer"` na
 * última linha, com divisor, e os demais são o corpo, na largura toda e na
 * ordem do DOM. `heading` cria um h2 próprio no início do host (outro nível
 * com `heading-level`); com ele, o `slot="header"` do usuário vira a linha
 * seguinte do cabeçalho. `padding`
 * escala o espaçamento interno (padding do host e gap entre as linhas) e
 * `rounded` os cantos. `wrap-actions` (só CSS) faz as ações quebrarem linha em
 * vez de esmagar o título. Opt-in: `slot="media"` (uma imagem no topo, sem o
 * espaçamento) e `href`, um link próprio esticado sobre o cartão inteiro,
 * nomeado pelo título, que emite `ark-navigate` como o ark-button; sem eles o
 * cartão não é interativo e não tem role próprio.
 */
export class ArkCard extends HTMLElementBase {
  static readonly tagName = "ark-card";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private observer: MutationObserver | null = null;
  private headingEl: HTMLHeadingElement | null = null;
  /** Link esticado sobre o cartão, só com `href`. */
  private anchorEl: HTMLAnchorElement | null = null;
  /** Título e link voltam ao lugar quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.headingEl], end: [this.anchorEl] }));

  static get observedAttributes(): string[] {
    return ["heading", "heading-level", "padding", "rounded", "href", "target", "theme", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.ownNodes.connect();
    if (!this.observer) {
      // Slots que chegam depois (frameworks) recebem o hook, e o nome do link segue o título ou o cabeçalho.
      this.observer = new MutationObserver(() => {
        this.syncSlots();
        this.syncAnchor();
      });
      this.observer.observe(this, { childList: true });
    }
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    this.observer?.disconnect();
    this.observer = null;
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;
    this.updateAppearance();
  }

  /** Endereço do link esticado; sem ele o cartão não é um link. */
  get href(): string {
    return this.getAttribute("href") ?? "";
  }

  set href(value: string | null | undefined) {
    if (value === null || value === undefined) {
      this.removeAttribute("href");
    } else {
      this.setAttribute("href", String(value));
    }
  }

  private getPadding(): ArkCardPadding {
    const padding = (this.getAttribute("padding") || "").toLowerCase();
    return padding === "none" || padding === "sm" || padding === "lg" ? padding : "md";
  }

  // Título próprio: h2 (ou o nível de `heading-level`) no início do host (ordem de leitura), só enquanto `heading`
  // existir.
  private syncHeading(): void {
    const heading = this.getAttribute("heading");
    if (!heading) {
      this.headingEl?.remove();
      this.headingEl = null;
      return;
    }
    const tag = headingTag(this, 2);
    if (!this.headingEl) {
      const el = document.createElement(tag) as HTMLHeadingElement;
      el.setAttribute("data-ark-chrome", "heading");
      this.prepend(el);
      this.headingEl = el;
    }
    this.headingEl = retagHeading(this.headingEl, tag);
    this.headingEl.textContent = heading;
    this.headingEl.className = "ark:text-base ark:font-semibold ark:leading-snug ark:text-fg";
  }

  // Link próprio no fim do host, esticado sobre o cartão (o host é `relative`). O nome vem do título próprio, senão do
  // `slot="header"`, senão do conteúdo todo do cartão (dê um título a ele). As ações, o cabeçalho e o rodapé ficam
  // acima do link (components.css), então um botão neles continua clicável.
  private syncAnchor(): void {
    const href = this.getAttribute("href");
    if (href === null) {
      this.anchorEl?.remove();
      this.anchorEl = null;
      return;
    }
    if (!this.anchorEl) {
      const anchor = document.createElement("a");
      anchor.setAttribute("data-ark-chrome", "link");
      anchor.className =
        "ark:absolute ark:inset-0 ark:rounded-[inherit] ark:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring";
      anchor.addEventListener("click", this.handleLinkClick);
      this.append(anchor);
      this.anchorEl = anchor;
    }
    const anchor = this.anchorEl;
    if (anchor.getAttribute("href") !== href) anchor.setAttribute("href", href);
    const target = this.getAttribute("target");
    if (target) {
      if (anchor.getAttribute("target") !== target) anchor.setAttribute("target", target);
      if (target === "_blank") anchor.setAttribute("rel", "noopener noreferrer");
      else anchor.removeAttribute("rel");
    } else {
      anchor.removeAttribute("target");
      anchor.removeAttribute("rel");
    }
    const header = this.querySelector<HTMLElement>(':scope > [slot="header"]');
    const label = this.headingEl ?? header ?? this;
    if (!label.id) label.id = `ark-card-${++cardSeq}`;
    if (anchor.getAttribute("aria-labelledby") !== label.id) anchor.setAttribute("aria-labelledby", label.id);
    applyTestHooks(this, "card", anchor, "link");
  }

  // Clique simples no link: `ark-navigate` cancelável antes de o navegador seguir o href, como no ark-button.
  // Modificadores, outro botão, `target` de outra janela e um clique já cancelado ficam com o navegador, sem evento.
  private readonly handleLinkClick = (event: MouseEvent): void => {
    const anchor = this.anchorEl;
    if (!anchor || event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const target = anchor.getAttribute("target");
    if (target && target !== "_self") return;
    const proceed = this.dispatchEvent(
      new CustomEvent("ark-navigate", { detail: { href: this.href }, bubbles: true, composed: true, cancelable: true })
    );
    if (!proceed) event.preventDefault();
  };

  // Só os slots recebem hook: o corpo é conteúdo livre do usuário (pode ser outro ark-*, com os próprios hooks).
  private syncSlots(): void {
    for (const child of Array.from(this.children)) {
      const slot = child.getAttribute("slot");
      if (slot === "header" || slot === "actions" || slot === "footer" || slot === "media") {
        applyTestHooks(this, "card", child, slot);
      }
    }
  }

  private applyOwnClasses(next: string[]): void {
    this.syncingClass = true;
    for (const cls of this.ownClasses) {
      if (!next.includes(cls)) this.classList.remove(cls);
    }
    for (const cls of next) {
      if (!this.classList.contains(cls)) this.classList.add(cls);
    }
    this.ownClasses = next;
    this.syncingClass = false;
  }

  private updateAppearance(): void {
    this.syncHeading();

    const roundedMap: Record<ArkRounded, string> = {
      none: "ark:rounded-none",
      xs: "ark:rounded-xs",
      sm: "ark:rounded-sm",
      md: "ark:rounded-md",
      lg: "ark:rounded-lg",
      xl: "ark:rounded-xl",
      full: "ark:rounded-full"
    };
    const rounded = roundedMap[(this.getAttribute("rounded") || "lg").toLowerCase() as ArkRounded] ?? roundedMap.lg;

    // display, padding e gap ficam em components.css (dependem do atributo padding e alcançam os filhos). Com `href`
    // o host é o contexto do link esticado e responde ao ponteiro.
    const linked = this.hasAttribute("href")
      ? ["ark:relative", "ark:transition-colors", "ark:hover:border-border-strong", "ark:hover:bg-surface-muted"]
      : [];
    this.applyOwnClasses(["ark:border", "ark:border-border", "ark:bg-surface", "ark:text-fg", rounded, ...linked]);
    this.setAttribute("data-ark-padding", this.getPadding());

    applyTestHooks(this, "card", this);
    if (this.headingEl) applyTestHooks(this, "card", this.headingEl, "heading");
    this.syncSlots();
    this.syncAnchor();
  }
}

export default ArkCard;
