import { headingTag, retagHeading } from "./heading-level";
import { HTMLElementBase } from "./html-element-base";
import { OwnNodes } from "./own-nodes";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/**
 * Estado vazio: caixa de borda tracejada com ícone apagado, título, descrição
 * e ação opcional. O PRÓPRIO host é a caixa: os filhos do usuário
 * (`slot="icon"` e `slot="action"`, um ark-button) ficam onde estão e são
 * ordenados por CSS; título e descrição vêm dos atributos `heading` e
 * `description`, em nós do componente no início do host, então a ordem de
 * leitura (a do DOM) começa por eles. Filhos sem slot entram entre a descrição
 * e a ação. Não é interativo e não tem role próprio.
 */
export class ArkEmpty extends HTMLElementBase {
  static readonly tagName = "ark-empty";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private observer: MutationObserver | null = null;
  private headingEl: HTMLHeadingElement | null = null;
  private descriptionEl: HTMLParagraphElement | null = null;
  /** Título e descrição voltam ao início quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.headingEl, this.descriptionEl] }));

  static get observedAttributes(): string[] {
    return ["heading", "heading-level", "description", "theme", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.ownNodes.connect();
    if (!this.observer) {
      // Ícone ou ação que chegam depois (frameworks) recebem o hook, e um filho inserido antes do título o devolve
      // ao início.
      this.observer = new MutationObserver(() => {
        this.placeText();
        this.syncSlots();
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

  // Título e descrição: nós próprios no início do host (placeText), ordenados por CSS na tela (ícone, título,
  // descrição, resto, ação).
  private syncText(): void {
    const heading = this.getAttribute("heading");
    if (heading) {
      const tag = headingTag(this, 3);
      if (!this.headingEl) {
        const el = document.createElement(tag) as HTMLHeadingElement;
        el.setAttribute("data-ark-chrome", "heading");
        this.prepend(el);
        this.headingEl = el;
      }
      this.headingEl = retagHeading(this.headingEl, tag);
      this.headingEl.textContent = heading;
      // O max-w faz a palavra comprida quebrar: centralizado na coluna, o título toma a largura da maior palavra.
      this.headingEl.className =
        "ark:-order-2 ark:max-w-full ark:text-base ark:font-semibold ark:break-words ark:text-fg";
    } else {
      this.headingEl?.remove();
      this.headingEl = null;
    }

    const description = this.getAttribute("description");
    if (description) {
      if (!this.descriptionEl) {
        const el = document.createElement("p");
        el.setAttribute("data-ark-chrome", "description");
        // Depois do título, quando ele existir; senão, no início.
        this.insertBefore(el, this.headingEl ? this.headingEl.nextSibling : this.firstChild);
        this.descriptionEl = el;
      }
      this.descriptionEl.textContent = description;
      this.descriptionEl.className =
        "ark:-order-1 ark:max-w-[min(100%,24rem)] ark:text-sm ark:break-words ark:text-fg-muted";
    } else {
      this.descriptionEl?.remove();
      this.descriptionEl = null;
    }
  }

  // Título e descrição no início do host, como a legenda do ark-radio-group: a ordem do DOM, que é a de leitura,
  // fica título, descrição, filhos do usuário (a ação por último, se o app a puser por último), seja qual for a
  // ordem em que os nós chegaram. Só se movem nós do componente, e só os fora do lugar, para o observer não entrar
  // em laço. Um nó fora do host fica de fora da conta: o anterior de um nó solto nunca é o esperado, e a descrição era
  // reinserida para sempre depois de um `textContent =` (quem devolve os nós soltos é o OwnNodes, que roda antes).
  private placeText(): void {
    let previous: Element | null = null;
    for (const el of [this.headingEl, this.descriptionEl]) {
      if (!el || el.parentNode !== this) continue;
      if (el.previousElementSibling !== previous) {
        this.insertBefore(el, previous ? previous.nextSibling : this.firstChild);
      }
      previous = el;
    }
  }

  private syncSlots(): void {
    const icon = this.querySelector<HTMLElement>(':scope > [slot="icon"]');
    if (icon) applyTestHooks(this, "empty", icon, "icon");
    const action = this.querySelector<HTMLElement>(':scope > [slot="action"]');
    if (action) applyTestHooks(this, "empty", action, "action");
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
    this.syncText();
    this.placeText();

    this.applyOwnClasses(
      "ark:flex ark:flex-col ark:items-center ark:justify-center ark:gap-2 ark:rounded-xl ark:border ark:border-dashed ark:border-border ark:px-6 ark:py-10 ark:text-center ark:text-fg".split(
        " "
      )
    );

    applyTestHooks(this, "empty", this);
    if (this.headingEl) applyTestHooks(this, "empty", this.headingEl, "heading");
    if (this.descriptionEl) applyTestHooks(this, "empty", this.descriptionEl, "description");
    this.syncSlots();
  }
}

export default ArkEmpty;
