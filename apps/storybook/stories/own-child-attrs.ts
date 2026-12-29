import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular do ark-nav, do ark-menu e do ark-tabs (não é uma story:
// o nome do arquivo fica fora do glob). A cena, igual nos três: cada contêiner sem `variant`, `size`, `intent` nem
// `theme`, com um filho que traz o seu ("Sair" com `intent="danger"`, "Perfil" com `size="lg"`, "Accueil" com
// `lang="fr"`). Um padrão que o wrapper gravasse no contêiner valeria como escolha do app e venceria o do filho.
export async function expectOwnChildAttrs(scope: HTMLElement): Promise<void> {
  const find = (selector: string) => scope.querySelector(selector) as HTMLElement;
  // Os filhos são arrumados de novo num MutationObserver, depois de o framework inserir a árvore.
  await waitFor(() => expect(find('ark-tab[value="fr"]')).toHaveAttribute("selected"));
  await new Promise((resolve) => setTimeout(resolve));

  for (const tag of ["ark-nav", "ark-menu", "ark-tabs"]) {
    const written = ["variant", "size", "intent", "theme"].filter((name) => find(tag).hasAttribute(name));
    await expect(written, `${tag}: atributos que o app não pediu`).toEqual([]);
  }
  await expect(find("ark-nav-item")).toHaveAttribute("intent", "danger");
  await expect(find("ark-nav-item")).toHaveClass("ark:bg-danger-soft");
  await expect(find("ark-menu-item")).toHaveAttribute("size", "lg");
  await expect(find('ark-tab[value="fr"]')).toHaveAttribute("lang", "fr");
  await expect(find('ark-tab[value="pt"]')).not.toHaveAttribute("size");
}
