import { expect, within } from "storybook/test";

const meta = {
  title: "Core/Links",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Os quatro componentes que viram link com `href` (`ark-button`, `ark-card`, `ark-nav-item` e `ark-breadcrumb-item`) seguem a mesma regra: um clique simples emite `ark-navigate`, e o resto é do navegador ou do app."
      }
    }
  }
};

export default meta;

const TAGS = ["ark-button", "ark-card", "ark-nav-item", "ark-breadcrumb-item"];

export const PlainClickOnly = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-3";
    for (const tag of TAGS) {
      const el = document.createElement(tag);
      el.setAttribute("href", "#destino");
      if (tag === "ark-nav-item") el.setAttribute("label", tag);
      else el.append(tag);
      wrap.append(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    let routed = 0;
    canvasElement.addEventListener("ark-navigate", () => routed++);
    const cancel = (event: Event): void => event.preventDefault();
    const click = (link: Element, init: MouseEventInit = {}): number => {
      routed = 0;
      // O clique chega à janela sem cancelar e o navegador seguiria o link: a story o segura no fim.
      window.addEventListener("click", cancel, { once: true });
      link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, ...init }));
      window.removeEventListener("click", cancel);
      return routed;
    };

    for (const tag of TAGS) {
      const host = canvasElement.querySelector(tag) as HTMLElement;
      const link = host.querySelector("a") as HTMLAnchorElement;
      await expect(click(link)).toBe(1);
      await expect(click(link, { ctrlKey: true })).toBe(0);
      await expect(click(link, { shiftKey: true })).toBe(0);

      // Um clique que o app já cancelou é dele: o roteador que ouve o evento não troca de rota.
      document.addEventListener("click", cancel, { capture: true, once: true });
      await expect(click(link)).toBe(0);

      // Como no navegador, `_blank` e `_self` valem em qualquer grafia, e o `rel` só acompanha a aba nova.
      host.setAttribute("target", "_BLANK");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      await expect(click(link)).toBe(0);
      host.setAttribute("target", "_SELF");
      await expect(link).not.toHaveAttribute("rel");
      await expect(click(link)).toBe(1);
      host.setAttribute("target", "relatorio");
      await expect(link).toHaveAttribute("target", "relatorio");
      await expect(link).not.toHaveAttribute("rel");
      await expect(click(link)).toBe(0);
      host.removeAttribute("target");
      await expect(link).not.toHaveAttribute("target");
    }
  }
};

// Desabilitar tira o `href` do `<a>`, e sem ele o leitor de tela recebia só um texto. O papel de link fica, seja qual for
// o caminho que desabilitou, e com o `href` de volta quem o dá é o próprio `<a>`.
export const DisabledIsStillALink = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-3";
    wrap.innerHTML = `
      <ark-button href="#destino" disabled>Relatório</ark-button>
      <ark-button href="#destino" loading>Exportar</ark-button>
      <fieldset disabled><ark-button href="#destino">Anexo</ark-button></fieldset>
      <ark-nav-item href="#destino" label="Equipes" disabled></ark-nav-item>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const names = ["Relatório", "Exportar", "Anexo", "Equipes"];
    const links = names.map((name) => within(canvasElement).getByRole("link", { name }));
    for (const link of links) {
      await expect(link).toHaveAttribute("aria-disabled", "true");
      await expect(link).toHaveAttribute("tabindex", "-1");
      await expect(link).not.toHaveAttribute("href");
    }

    for (const el of Array.from(canvasElement.querySelectorAll("[disabled], [loading]"))) {
      el.removeAttribute("disabled");
      el.removeAttribute("loading");
    }
    for (const link of links) {
      await expect(link).toHaveAttribute("href", "#destino");
      await expect(link).not.toHaveAttribute("role");
      await expect(link).not.toHaveAttribute("aria-disabled");
      await expect(link).not.toHaveAttribute("tabindex");
    }
  }
};
