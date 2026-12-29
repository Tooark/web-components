// Repasse dos atributos de um contêiner aos filhos em ark-nav, ark-menu, ark-tabs, ark-tree e ark-toggle-group, pela
// mesma regra dos grupos (group-attrs.ts): o do contêiner vale enquanto existe; sem ele, vale o do filho.
import { releaseGroupAttrs, stampGroupAttr } from "./group-attrs";

/** Contêiner que gravou por último em cada filho. */
const owners = new WeakMap<Element, TrackedChildren>();

/** Grava nos filhos os atributos do contêiner e devolve os próprios a quem saiu dele. */
export class TrackedChildren {
  private known = new Set<Element>();

  constructor(
    private readonly host: Element,
    private readonly names: readonly string[]
  ) {}

  /** `children` são os filhos de agora; os da chamada anterior que faltam nela saíram. */
  sync(children: readonly Element[]): void {
    const current = new Set(children);
    for (const gone of Array.from(this.known)) {
      // Um filho que passou a outro contêiner já tem os atributos dele: devolver os próprios aqui os apagaria.
      if (!current.has(gone) && owners.get(gone) === this) releaseGroupAttrs(gone);
    }
    this.known = current;
    for (const child of children) {
      owners.set(child, this);
      for (const name of this.names) stampGroupAttr(child, name, this.host.getAttribute(name));
    }
  }
}
