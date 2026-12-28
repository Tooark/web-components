import { expect } from "storybook/test";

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
