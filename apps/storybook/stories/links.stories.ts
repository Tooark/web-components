import { expect, spyOn, within } from "storybook/test";

const meta = {
  title: "Core/Links",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Os quatro componentes que viram link com `href` (`ark-button`, `ark-card`, `ark-nav-item` e `ark-breadcrumb-item`) seguem a mesma regra: um clique simples emite `ark-navigate`, e o resto é do navegador ou do app. Um `href` que roda um script (`javascript:`) vale como não ter `href`."
      }
    }
  }
};

export default meta;

const TAGS = ["ark-button", "ark-card", "ark-nav-item", "ark-breadcrumb-item"];

/** Um componente com o nome da tag como texto. */
function linkHost(tag: string, href?: string): HTMLElement {
  const el = document.createElement(tag);
  if (href !== undefined) el.setAttribute("href", href);
  if (tag === "ark-nav-item") el.setAttribute("label", tag);
  else el.append(tag);
  return el;
}

const cancel = (event: Event): void => event.preventDefault();

/** Clica e segura o clique na janela, no fim: sem cancelar, o navegador seguiria o link e sairia da página. */
function press(target: Element, init: MouseEventInit = {}): void {
  window.addEventListener("click", cancel, { once: true });
  target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, ...init }));
  window.removeEventListener("click", cancel);
}

export const PlainClickOnly = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-3";
    wrap.append(...TAGS.map((tag) => linkHost(tag, "#destino")));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    let routed = 0;
    canvasElement.addEventListener("ark-navigate", () => routed++);
    const click = (link: Element, init?: MouseEventInit): number => {
      routed = 0;
      press(link, init);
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

// --- Um `href` que roda um script ---

/** Os quatro, e o `ark-copy-button`, que herda o link do `ark-button`. */
const LINK_TAGS = [...TAGS, "ark-copy-button"];

/** Grafias que o navegador lê como `javascript:`. */
const SCRIPTS = [
  "javascript:void(0)",
  "JavaScript:void(0)",
  "  javascript:void(0)",
  "\u0001javascript:void(0)",
  "\njava\r\nscript:void(0)",
  "javascript\t:void(0)",
  "javascript://exemplo.test/%0Avoid(0)"
];

/** Endereços que valem como foram escritos, também os que só lembram um script. */
const ADDRESSES = [
  "/cursos/12",
  "../voltar",
  "?pagina=2",
  "#notas",
  "https://exemplo.test/?q=javascript:1",
  "//exemplo.test/cursos",
  "mailto:contato@exemplo.test",
  "tel:+551130000000",
  "blob:https://exemplo.test/2f1c",
  "data:text/csv,nome;nota",
  "editor://abrir?arquivo=1",
  "/javascript:guia",
  "javascript :void(0)",
  "javascript%3Avoid(0)",
  "https://["
];

const wrapper = (): HTMLElement => {
  const wrap = document.createElement("div");
  wrap.className = "grid justify-items-start gap-3";
  return wrap;
};

// Um `javascript:` no `href` rodaria, no clique, um script na página do app. Para o componente ele vale como não ter
// `href`: o elemento sai igual ao que nunca teve um, sem `<a>` para o clique, o Enter ou o "abrir em nova aba".
export const ScriptAddressIsNotALink = {
  render: wrapper,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const wrap = canvasElement.querySelector("div")!;
    for (const tag of LINK_TAGS) {
      const plain = linkHost(tag);
      const hosts = SCRIPTS.map((address) => linkHost(tag, address));
      wrap.append(plain, ...hosts);
      await expect(hosts.flatMap((host) => Array.from(host.querySelectorAll("a")))).toEqual([]);
      for (const host of hosts) {
        const copy = host.cloneNode(true) as HTMLElement;
        copy.removeAttribute("href");
        await expect(copy.outerHTML).toBe(plain.outerHTML);
      }
    }
    warn.mockRestore();
  }
};

// O endereço troca com o elemento na página: o link sai com o que roda um script e volta com o próximo que vale.
export const LinkComesBackWithTheNextAddress = {
  render: () => {
    const wrap = wrapper();
    wrap.append(...LINK_TAGS.map((tag) => linkHost(tag, "#antes")));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    for (const tag of LINK_TAGS) {
      const host = canvasElement.querySelector(tag)!;
      const links = ["#antes", "javascript:void(0)", "#depois"].map((address) => {
        host.setAttribute("href", address);
        return host.querySelector("a")?.getAttribute("href") ?? null;
      });
      await expect(links).toEqual(["#antes", null, "#depois"]);
      await expect(within(canvasElement).getByRole("link", { name: tag })).toHaveAttribute("href", "#depois");
    }
    warn.mockRestore();
  }
};

// O app que ouve `ark-navigate` cancela o clique e manda o `detail.href` para o roteador ou para o `location`, e o
// endereço recusado não pode chegar lá por esse caminho. Sem link, só o ark-nav-item emite, como sempre fez sem `href`.
export const ScriptAddressStaysOutOfTheEvent = {
  render: () => {
    const wrap = wrapper();
    wrap.append(...TAGS.map((tag) => linkHost(tag, "#antes")));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const details: unknown[] = [];
    canvasElement.addEventListener("ark-navigate", (event) => details.push((event as CustomEvent).detail));
    for (const address of SCRIPTS) {
      for (const tag of TAGS) {
        const host = canvasElement.querySelector(tag)!;
        host.setAttribute("href", address);
        press(host.querySelector("a") ?? host);
        // O elemento continua contando o que o app escreveu (o ark-button só tem o atributo).
        await expect("href" in host ? host.href : host.getAttribute("href")).toBe(address);
      }
    }
    await expect(details).toEqual(SCRIPTS.map(() => ({ href: null, value: "" })));

    // O `value` que o app deu ao item continua no evento.
    const item = canvasElement.querySelector("ark-nav-item")!;
    item.setAttribute("value", "relatorios");
    press(item);
    await expect(details.pop()).toEqual({ href: null, value: "relatorios" });

    // O ark-nav acha o item atual pelo mesmo identificador que sai no evento.
    const nav = document.createElement("ark-nav");
    nav.setAttribute("label", "Menu");
    nav.setAttribute("value", "javascript:void(0)");
    nav.append(linkHost("ark-nav-item", "javascript:void(0)"));
    item.replaceWith(nav);
    await expect(nav.querySelector("ark-nav-item")).not.toHaveAttribute("current");
    warn.mockRestore();
  }
};

// Quem escreve o app precisa saber por que o link não apareceu. Um aviso por endereço: uma lista que se atualiza a cada
// tecla não pode encher o console.
export const ScriptAddressWarnsOnce = {
  render: wrapper,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const wrap = canvasElement.querySelector("div")!;
    for (const tag of LINK_TAGS) {
      warn.mockClear();
      const host = linkHost(tag, "javascript:void(0)");
      wrap.append(host);
      // O endereço é lido de novo quando outro atributo muda, quando chega um filho (ark-card) e no clique.
      host.setAttribute("target", "_blank");
      host.append(" ");
      await new Promise((resolve) => setTimeout(resolve));
      if (tag !== "ark-copy-button") press(host);
      await expect(warn).toHaveBeenCalledTimes(1);
      await expect(warn).toHaveBeenCalledWith(expect.stringContaining(`[${tag}] the href runs a script`), host);

      host.setAttribute("href", "JAVASCRIPT:void(1)");
      await expect(warn).toHaveBeenCalledTimes(2);
    }
    warn.mockRestore();
  }
};

// Com `href`, o `type` do ark-button nunca valeu: é um link. Com o endereço recusado não há link, e o clique não pode
// passar a enviar nem a limpar o formulário, senão quem escolhe o endereço escolhe também o que o botão faz.
export const ScriptAddressDoesNotSubmit = {
  render: () => {
    const form = document.createElement("form");
    form.className = "flex gap-3";
    form.innerHTML = `
      <ark-button type="submit">Salvar</ark-button>
      <ark-button type="reset">Limpar</ark-button>`;
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const seen: string[] = [];
    for (const type of ["submit", "reset"]) {
      canvasElement.addEventListener(type, (event) => {
        event.preventDefault();
        seen.push(type);
      });
    }
    const buttons = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-button"));
    const clickBoth = async (): Promise<string[]> => {
      seen.length = 0;
      for (const button of buttons) button.click();
      // Enviar e limpar são a ação padrão do clique, e vêm na tarefa seguinte.
      await new Promise((resolve) => setTimeout(resolve, 20));
      return [...seen];
    };

    await expect(await clickBoth()).toEqual(["submit", "reset"]);
    for (const button of buttons) button.setAttribute("href", "javascript:void(0)");
    await expect(await clickBoth()).toEqual([]);
    for (const button of buttons) button.removeAttribute("href");
    await expect(await clickBoth()).toEqual(["submit", "reset"]);
    warn.mockRestore();
  }
};

// Só o que roda um script é recusado. Qualquer outro endereço chega ao `<a>` e ao evento letra por letra.
export const OtherAddressesStayAsWritten = {
  render: () => {
    const wrap = wrapper();
    wrap.append(...LINK_TAGS.map((tag) => linkHost(tag, "#antes")));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const details: unknown[] = [];
    canvasElement.addEventListener("ark-navigate", (event) => details.push((event as CustomEvent).detail));
    const withEmptyLink: string[] = [];
    for (const tag of LINK_TAGS) {
      const host = canvasElement.querySelector(tag)!;
      details.length = 0;
      const links = ADDRESSES.map((address) => {
        host.setAttribute("href", address);
        const link = host.querySelector("a")!;
        // O clique no ark-copy-button também copia, e o link dele é o do ark-button.
        if (tag !== "ark-copy-button") press(link);
        return link.getAttribute("href");
      });
      await expect(links).toEqual(ADDRESSES);
      if (tag !== "ark-copy-button") {
        await expect(details).toEqual(ADDRESSES.map((address) => ({ href: address, value: address })));
      }

      host.setAttribute("href", "");
      if (host.querySelector("a")?.getAttribute("href") === "") withEmptyLink.push(tag);
    }
    // Vazio é a própria página, e continua um link; no ark-breadcrumb-item sempre valeu como não ter `href`.
    await expect(withEmptyLink).toEqual(LINK_TAGS.filter((tag) => tag !== "ark-breadcrumb-item"));
    await expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  }
};
