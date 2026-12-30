import { expect, within } from "storybook/test";

// O nome que o leitor de tela recebe é do app, e vários componentes gravam no mesmo elemento: o `label` vira
// `aria-label`, uma marca sem nome ganha `aria-hidden`. Cada um só desfaz o que ele mesmo gravou (written-attrs.ts).
const meta = {
  title: "Integration/Accessible Names",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

/** Monta o elemento com os atributos já na marcação, como o HTML, o React e o Vue o entregam. */
function mount(host: Element, tag: string, attrs: Record<string, string> = {}): HTMLElement {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  host.append(el);
  return el;
}

/** Um texto da página, para o `aria-labelledby`. */
function mountText(host: Element, id: string, text: string): HTMLElement {
  const el = mount(host, "span", { id });
  el.textContent = text;
  return el;
}

// O ponto e a marca só são lidos quando têm nome, e o nome pode vir do app: na marcação, depois da montagem e depois de
// outro atributo mudar. Antes o `aria-label` era apagado e o elemento sumia do leitor de tela, sem aviso.
export const DotAndMarkTakeTheAppName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    mountText(host, "names-server", "Servidor no ar");
    for (const tag of ["ark-status-dot", "ark-mark"]) {
      const el = mount(host, tag, { "aria-label": "Online" });
      const isNamed = (name: string) => expect(within(host).queryByRole("img", { name })).toBe(el);
      const isDecorative = async () => {
        await expect(within(host).queryByRole("img")).toBeNull();
        await expect(el).toHaveAttribute("aria-hidden", "true");
      };
      await isNamed("Online");
      el.setAttribute("theme", "light");
      await isNamed("Online");
      el.removeAttribute("aria-label");
      await isDecorative();
      el.setAttribute("aria-label", "Fora do ar");
      await isNamed("Fora do ar");

      // O `label` vence enquanto existe. Quando ele sai, volta o nome do app.
      el.setAttribute("label", "Verificando");
      await isNamed("Verificando");
      el.removeAttribute("label");
      await isNamed("Fora do ar");
      el.removeAttribute("aria-label");
      el.setAttribute("aria-labelledby", "names-server");
      await isNamed("Servidor no ar");
      el.removeAttribute("aria-labelledby");
      await isDecorative();

      // O `aria-hidden` do app fica, mesmo com nome e com o valor que o componente já tinha posto: um ponto ao lado do
      // texto "Online" seria lido duas vezes.
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("label", "Online");
      await isDecorative();
      el.setAttribute("theme", "dark");
      await isDecorative();
      el.removeAttribute("aria-hidden");
      await isNamed("Online");
      el.remove();

      const hidden = mount(host, tag, { label: "Online", "aria-hidden": "true" });
      await expect(hidden).toHaveAttribute("aria-hidden", "true");
      hidden.remove();
    }
  }
};

// O spinner sempre tem nome: o `label`, senão o `aria-label` do app, senão o do idioma. O texto oculto é o conteúdo da
// região que o leitor de tela anuncia, e diz o mesmo.
export const SpinnerTakesTheAppName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = mount(canvasElement.firstElementChild as HTMLElement, "ark-spinner", {
      "aria-label": "Enviando arquivo"
    });
    const says = async (name: string) => {
      await expect(el).toHaveAccessibleName(name);
      await expect(el.querySelector('[data-ark="spinner-label"]')?.textContent).toBe(name);
    };
    await says("Enviando arquivo");
    el.setAttribute("size", "lg");
    await says("Enviando arquivo");
    el.setAttribute("aria-label", "Quase pronto");
    await says("Quase pronto");
    el.setAttribute("label", "Conferindo");
    await says("Conferindo");
    el.removeAttribute("label");
    await says("Quase pronto");
    el.removeAttribute("aria-label");
    await says("Loading");
    el.setAttribute("lang", "pt");
    await says("Carregando");
  }
};

// Um comando só com ícone não tem texto: o `aria-label` do app é o único nome dele.
export const CommandItemKeepsTheAppName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const item = mount(canvasElement.firstElementChild as HTMLElement, "ark-command-item", {
      value: "reload",
      "aria-label": "Recarregar"
    });
    item.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 4h16"></path></svg>';
    await expect(item).toHaveAccessibleName("Recarregar");
    item.setAttribute("disabled", "");
    await expect(item).toHaveAccessibleName("Recarregar");
    item.setAttribute("label", "Recarregar a página");
    await expect(item).toHaveAccessibleName("Recarregar a página");
    item.removeAttribute("label");
    await expect(item).toHaveAccessibleName("Recarregar");
    item.remove();
  }
};

// Sem `name`, um avatar nomeado por um texto da página é uma imagem como a que tem `aria-label`.
export const AvatarNamedByAnotherElement = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    mountText(host, "names-person", "Ana Lima");
    const avatar = mount(host, "ark-avatar", { "aria-labelledby": "names-person" });
    const image = () => within(host).queryByRole("img", { name: "Ana Lima" });
    await expect(image()).toBe(avatar);
    avatar.removeAttribute("aria-labelledby");
    await expect(avatar).toHaveAttribute("aria-hidden", "true");
    avatar.setAttribute("aria-labelledby", "names-person");
    await expect(image()).toBe(avatar);
  }
};

/** Os componentes em que o `label` vira o `aria-label` do host e vence o do app, com o nome que fica sem nenhum. */
const LABELLED: Record<string, { attrs?: Record<string, string>; fallback?: string }> = {
  "ark-color-swatches": { attrs: { colors: '[{"name":"Azul","value":"#2563eb"}]' } },
  "ark-command-palette": {},
  "ark-nav": {},
  "ark-popover": {},
  "ark-progress": { fallback: "Progress" },
  "ark-shape-picker": {},
  "ark-tabs": {},
  "ark-tree": {}
};

// Quando o `label` sai, ou fica vazio, o nome dele sai junto e volta o que o app tinha posto. Antes o leitor de tela
// continuava lendo o nome antigo.
export const LabelLeavesWithItsName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const problems: string[] = [];
    for (const [tag, { attrs, fallback = null }] of Object.entries(LABELLED)) {
      const el = mount(host, tag, { ...attrs, label: "Rótulo A" });
      const check = (step: string, expected: string | null): void => {
        const name = el.getAttribute("aria-label");
        if (name !== expected) problems.push(`${tag}, ${step}: "${name}" no lugar de "${expected}"`);
      };
      check("com label", "Rótulo A");
      el.setAttribute("label", "Rótulo B");
      check("com o label trocado", "Rótulo B");
      el.removeAttribute("label");
      check("sem label", fallback);
      el.setAttribute("label", "Rótulo C");
      el.setAttribute("label", "");
      check("com o label vazio", fallback);

      el.setAttribute("aria-label", "Nome do app");
      el.setAttribute("theme", "light");
      check("só com o nome do app", "Nome do app");
      el.setAttribute("label", "Rótulo D");
      check("com os dois", "Rótulo D");
      el.removeAttribute("label");
      check("com o label fora", "Nome do app");

      // O app troca um pelo outro, e grava o nome novo antes de tirar o `label`.
      for (const name of ["Nome novo", "Rótulo E"]) {
        el.setAttribute("label", "Rótulo E");
        el.setAttribute("aria-label", name);
        check("com o nome novo e o label", "Rótulo E");
        el.removeAttribute("label");
        check(`trocado por "${name}"`, name);
      }
      el.remove();
    }
    await expect(problems).toEqual([]);
  }
};

// Sem nome próprio, o painel tem o nome do gatilho. O nome antigo do `label` impedia que ele voltasse.
export const PopoverReturnsToTheTriggerName = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    mount(host, "button", { id: "names-trigger", type: "button" }).textContent = "Filtros";
    const popover = mount(host, "ark-popover", { for: "names-trigger", label: "Filtros da lista" });
    await expect(popover).not.toHaveAttribute("aria-labelledby");
    popover.removeAttribute("label");
    await expect(popover).not.toHaveAttribute("aria-label");
    await expect(popover).toHaveAttribute("aria-labelledby", "names-trigger");
    popover.setAttribute("label", "Filtros da lista");
    await expect(popover).toHaveAttribute("aria-label", "Filtros da lista");
    await expect(popover).not.toHaveAttribute("aria-labelledby");
  }
};
