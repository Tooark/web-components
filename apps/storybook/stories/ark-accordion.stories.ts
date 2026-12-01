import type { ArkAccordionVariant, ArkIntent, ArkRounded, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkAccordion",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Seções que abrem e fecham. Cada `ark-accordion-item` cria o próprio cabeçalho (`<h3>`, ou o nível de `heading-level`, com um `<button aria-expanded>`); um filho `slot="actions"` fica na linha do cabeçalho, fora do botão, e os outros filhos são o painel, onde estão. Uma seção aberta por vez por padrão, `multiple` para várias. Setas, Home e End movem o foco entre os cabeçalhos; cada clique emite `ark-toggle` com `detail: { open, value }`.'
      }
    }
  },
  argTypes: withDocs(
    "ark-accordion",
    {
      multiple: { control: "boolean" },
      animated: { control: "boolean" },
      variant: { control: "inline-radio", options: ["outline", "ghost"] },
      rounded: { control: "select", options: ["none", "xs", "sm", "md", "lg", "xl"] },
      size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
      intent: {
        control: "select",
        options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]
      },
      headingLevel: { control: "select", options: [2, 3, 4, 5, 6] },
      theme: { control: "select", options: ["auto", "light", "dark"] }
    },
    { children: ["ark-accordion-item"] }
  ),
  args: {
    multiple: false,
    animated: false,
    variant: "outline",
    rounded: "lg",
    size: "md",
    intent: "primary",
    headingLevel: 3,
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  multiple: boolean;
  animated: boolean;
  variant: ArkAccordionVariant;
  rounded: ArkRounded;
  size: ArkSize;
  intent: ArkIntent;
  headingLevel: number;
  theme: ArkTheme;
};

type ItemSpec = { heading: string; value: string; body: string; open?: boolean; disabled?: boolean };

const SECTIONS: ItemSpec[] = [
  { heading: "Dados da conta", value: "conta", body: "Nome, e-mail e foto do perfil.", open: true },
  { heading: "Notificações", value: "notificacoes", body: "Quando avisar por e-mail e no navegador." },
  { heading: "Integrações", value: "integracoes", body: "Chaves de API e webhooks." },
  { heading: "Zona de perigo", value: "perigo", body: "Excluir a conta e os dados.", disabled: true }
];

function createItem(spec: ItemSpec): HTMLElement {
  const item = document.createElement("ark-accordion-item");
  item.setAttribute("heading", spec.heading);
  item.setAttribute("value", spec.value);
  if (spec.open) item.setAttribute("open", "");
  if (spec.disabled) item.setAttribute("disabled", "");
  const body = document.createElement("p");
  body.textContent = spec.body;
  item.append(body);
  return item;
}

function createAccordion(args: Partial<StoryArgs>, sections: ItemSpec[] = SECTIONS): HTMLElement {
  const accordion = document.createElement("ark-accordion");
  if (args.multiple) accordion.setAttribute("multiple", "");
  if (args.animated) accordion.setAttribute("animated", "");
  if (args.variant) accordion.setAttribute("variant", args.variant);
  if (args.rounded) accordion.setAttribute("rounded", args.rounded);
  if (args.size) accordion.setAttribute("size", args.size);
  if (args.intent) accordion.setAttribute("intent", args.intent);
  if (args.headingLevel) accordion.setAttribute("heading-level", String(args.headingLevel));
  if (args.theme) accordion.setAttribute("theme", args.theme);
  accordion.append(...sections.map(createItem));
  accordion.style.maxWidth = "32rem";
  return accordion;
}

const triggers = (root: HTMLElement): HTMLButtonElement[] =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ark="accordion-item-trigger"]'));

export const Playground = {
  render: (args: StoryArgs) => createAccordion(args)
};

export const Variants = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1.5rem";
    wrap.append(
      createAccordion({ variant: "outline" }),
      createAccordion({ variant: "ghost", multiple: true }),
      createAccordion({ size: "sm", rounded: "md" })
    );
    return wrap;
  }
};

// Uma por vez: abrir uma fecha a que estava aberta e as duas avisam; `multiple` deixa várias. A seção desabilitada
// não abre, e o painel fechado sai da leitura e do Tab.
export const OpensOneAtATime = {
  render: () => createAccordion({}),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const accordion = canvasElement.querySelector("ark-accordion") as HTMLElement;
    const canvas = within(canvasElement);
    const items = Array.from(accordion.querySelectorAll("ark-accordion-item"));
    const log: string[] = [];
    accordion.addEventListener("ark-toggle", (event) => {
      const { open, value } = (event as CustomEvent<{ open: boolean; value: string }>).detail;
      log.push(`${value}:${open}`);
    });

    const conta = canvas.getByRole("button", { name: "Dados da conta" });
    await expect(conta).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Nome, e-mail e foto do perfil.")).toBeVisible();
    await expect(canvas.getByText("Chaves de API e webhooks.")).not.toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Integrações" }));
    await expect(log).toEqual(["conta:false", "integracoes:true"]);
    await expect(items.filter((item) => item.hasAttribute("open")).map((item) => item.getAttribute("value"))).toEqual([
      "integracoes"
    ]);
    await expect(conta).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByText("Chaves de API e webhooks.")).toBeVisible();

    // Fechar a aberta deixa todas fechadas.
    log.length = 0;
    await userEvent.click(canvas.getByRole("button", { name: "Integrações" }));
    await expect(log).toEqual(["integracoes:false"]);
    await expect(items.some((item) => item.hasAttribute("open"))).toBe(false);

    // Desabilitada: o botão não age.
    const perigo = canvas.getByRole("button", { name: "Zona de perigo" });
    await expect(perigo).toBeDisabled();
    perigo.click();
    await expect(log).toEqual(["integracoes:false"]);

    // O app abre por atributo: as outras fecham em silêncio (sem ark-toggle).
    items[0].setAttribute("open", "");
    items[1].setAttribute("open", "");
    await waitFor(() => expect(items[0].hasAttribute("open")).toBe(false));
    await expect(items[1].hasAttribute("open")).toBe(true);
    await expect(log).toEqual(["integracoes:false"]);

    // multiple: várias abertas.
    accordion.setAttribute("multiple", "");
    await userEvent.click(canvas.getByRole("button", { name: "Dados da conta" }));
    await expect(items[0].hasAttribute("open")).toBe(true);
    await expect(items[1].hasAttribute("open")).toBe(true);
  }
};

// Cabeçalho pelo padrão da WAI-ARIA: um título com um botão dentro, `aria-controls` nos filhos do painel, o controle
// do slot actions fora do botão (o clique nele não abre nem fecha) e o nível de `heading-level`.
export const HeaderSemantics = {
  render: () => {
    const accordion = createAccordion({ headingLevel: 4 }, SECTIONS.slice(0, 2));
    const first = accordion.querySelector("ark-accordion-item") as HTMLElement;
    const action = document.createElement("ark-button");
    action.setAttribute("slot", "actions");
    action.setAttribute("size", "xs");
    action.setAttribute("variant", "ghost");
    action.textContent = "Editar";
    first.append(action);
    return accordion;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const heading = canvas.getByRole("heading", { level: 4, name: "Dados da conta" });
    const trigger = within(heading).getByRole("button", { name: "Dados da conta" });
    const body = canvas.getByText("Nome, e-mail e foto do perfil.");
    await expect(body.id).not.toBe("");
    await expect(trigger).toHaveAttribute("aria-controls", body.id);

    const edit = canvas.getByRole("button", { name: "Editar" });
    await expect(heading.contains(edit)).toBe(false);
    await userEvent.click(edit);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    // heading-level do accordion troca o nível de todas as seções, mantendo o botão e o id.
    const accordion = canvasElement.querySelector("ark-accordion") as HTMLElement;
    accordion.setAttribute("heading-level", "2");
    await waitFor(() => expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(2));
    await expect(canvas.getByRole("button", { name: "Dados da conta" }).id).toBe(trigger.id);

    // Um filho que sai do painel perde o id que o componente deu.
    body.remove();
    await waitFor(() => expect(trigger.hasAttribute("aria-controls")).toBe(false));
    await expect(body.id).toBe("");
  }
};

// Setas, Home e End entre os cabeçalhos habilitados, sem descer num accordion aninhado; Enter e Espaço abrem.
export const KeyboardNavigation = {
  render: () => {
    const accordion = createAccordion({ multiple: true });
    const inner = createAccordion({ variant: "ghost" }, [
      { heading: "Interna A", value: "a", body: "Conteúdo A." },
      { heading: "Interna B", value: "b", body: "Conteúdo B." }
    ]);
    const host = accordion.querySelectorAll("ark-accordion-item")[1] as HTMLElement;
    host.setAttribute("open", "");
    host.append(inner);
    return accordion;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const outer = canvasElement.querySelector("ark-accordion") as HTMLElement;
    const own = triggers(outer).filter((button) => button.closest("ark-accordion") === outer);
    own[0].focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(own[1]);
    // A próxima é a terceira do externo, não a primeira do interno; a quarta (desabilitada) é pulada.
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(own[2]);
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(own[0]);
    await userEvent.keyboard("{End}");
    await expect(document.activeElement).toBe(own[2]);
    await userEvent.keyboard("{Home}");
    await expect(document.activeElement).toBe(own[0]);
    await userEvent.keyboard("{ArrowUp}");
    await expect(document.activeElement).toBe(own[2]);

    await userEvent.keyboard("{Enter}");
    await expect(own[2]).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    await expect(own[2]).toHaveAttribute("aria-expanded", "false");

    // Dentro do interno, as setas ficam nele.
    const inner = outer.querySelector("ark-accordion ark-accordion") as HTMLElement;
    const innerTriggers = triggers(inner);
    innerTriggers[0].focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(innerTriggers[1]);
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(innerTriggers[0]);
  }
};

// Uma seção solta funciona como disclosure, sem divisória; propriedades refletem nos atributos.
export const StandaloneItem = {
  render: () => {
    const item = createItem({ heading: "Detalhes técnicos", value: "detalhes", body: "Versão 1.10.0." });
    item.style.maxWidth = "24rem";
    return item;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const item = canvasElement.querySelector("ark-accordion-item") as HTMLElement & {
      open: boolean;
      heading: string;
      toggle: () => void;
    };
    await expect(item.classList.contains("ark:border-t")).toBe(false);
    const events: boolean[] = [];
    item.addEventListener("ark-toggle", (event) => events.push((event as CustomEvent<{ open: boolean }>).detail.open));
    item.toggle();
    await expect(item.open).toBe(true);
    await expect(events).toEqual([true]);
    item.open = false;
    await expect(item.hasAttribute("open")).toBe(false);
    item.heading = "Outro título";
    await expect(within(canvasElement).getByRole("button", { name: "Outro título" })).toBeInTheDocument();

    // Um `textContent =` (é o que o React faz com um filho único de texto) apaga o cabeçalho, que volta ao início.
    item.textContent = "Painel novo";
    await waitFor(() =>
      expect(within(canvasElement).getByRole("button", { name: "Outro título" })).toBeInTheDocument()
    );
    await expect(item.firstElementChild).toHaveAttribute("data-ark-chrome", "header");
    await expect(item.textContent).toContain("Painel novo");
  }
};

// animated: a altura do host vai do cabeçalho à altura inteira (e de volta) na duração do token. O estado muda na
// hora (open, aria-expanded, ark-toggle); só a altura leva tempo, e o painel que fecha fica visível até ela chegar.
export const Animated = {
  parameters: {
    docs: {
      description: {
        story:
          "`animated` no accordion anima a altura de cada seção ao abrir e fechar, na duração de `--ark-duration-default`. O estado muda na hora; com movimento reduzido não há animação."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "1.5rem";
    const alone = createItem({
      heading: "Detalhes do pedido",
      value: "detalhes",
      body: "Três itens, entrega em dois dias."
    });
    alone.setAttribute("animated", "");
    alone.style.maxWidth = "32rem";
    wrap.append(createAccordion({ animated: true }), alone);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const accordion = canvasElement.querySelector("ark-accordion") as HTMLElement;
    const canvas = within(canvasElement);
    const items = Array.from(accordion.querySelectorAll<HTMLElement>("ark-accordion-item"));
    const [conta, , integracoes] = items;
    const height = (el: HTMLElement) => el.getBoundingClientRect().height;
    const running = (el: HTMLElement) => el.getAnimations().length;
    const finish = (...els: HTMLElement[]) => {
      for (const el of els) for (const animation of el.getAnimations()) animation.finish();
    };
    // Duração longa só no teste: a animação fica parada no começo até o teste a levar ao meio ou ao fim, sem depender
    // do relógio. Quem abre a story vê os 250 ms do token.
    wrap.style.setProperty("--ark-duration-default", "60s");

    // O accordion grava o atributo em cada seção, e a que nasce aberta não anima.
    await waitFor(() => expect(items.every((item) => item.hasAttribute("animated"))).toBe(true));
    await expect(items.reduce((sum, item) => sum + running(item), 0)).toBe(0);
    const closedHeight = height(integracoes);
    const openHeight = height(conta);
    await expect(openHeight).toBeGreaterThan(closedHeight);

    // Abrir uma: o estado muda no mesmo passo, a altura parte do cabeçalho; a que fecha segura o painel visível.
    await userEvent.click(canvas.getByRole("button", { name: "Integrações" }));
    await expect(integracoes).toHaveAttribute("open");
    await expect(canvas.getByRole("button", { name: "Integrações" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("button", { name: "Dados da conta" })).toHaveAttribute("aria-expanded", "false");
    await expect(conta).not.toHaveAttribute("open");
    await expect(running(integracoes)).toBe(1);
    await expect(running(conta)).toBe(1);
    await expect(conta).toHaveAttribute("data-ark-closing");
    await expect(canvas.getByText("Nome, e-mail e foto do perfil.")).toBeVisible();
    await expect(height(integracoes)).toBeLessThan(openHeight);
    await expect(height(conta)).toBeGreaterThan(closedHeight);

    // No fim, as alturas naturais: a aberta inteira, a fechada só o cabeçalho, com o painel fora do layout.
    finish(integracoes, conta);
    await waitFor(() => expect(conta).not.toHaveAttribute("data-ark-closing"));
    await expect(running(integracoes) + running(conta)).toBe(0);
    await expect(canvas.getByText("Nome, e-mail e foto do perfil.")).not.toBeVisible();
    // A primeira seção não tem a divisória: fechada, é só a linha do cabeçalho.
    const header = conta.querySelector('[data-ark="accordion-item-header"]') as HTMLElement;
    await expect(Math.abs(height(conta) - height(header))).toBeLessThan(1);
    // A aberta tem a divisória que a primeira não tem: um pixel a mais que ela.
    await expect(Math.abs(height(integracoes) - openHeight)).toBeLessThanOrEqual(1);

    // Reabrir no meio do fechamento: a animação nova parte de onde a outra estava, sem voltar ao cabeçalho.
    const alone = canvasElement.querySelector<HTMLElement & { toggle(): void }>(
      'ark-accordion-item[value="detalhes"]'
    ) as HTMLElement & { toggle(): void };
    const aloneClosed = height(alone);
    alone.toggle();
    finish(alone);
    await waitFor(() => expect(running(alone)).toBe(0));
    const aloneOpen = height(alone);
    alone.toggle();
    alone.getAnimations()[0].currentTime = 15000;
    const midway = height(alone);
    await expect(midway).toBeLessThan(aloneOpen - 2);
    await expect(midway).toBeGreaterThan(aloneClosed + 2);
    alone.toggle();
    await expect(alone).not.toHaveAttribute("data-ark-closing");
    await expect(running(alone)).toBe(1);
    await expect(Math.abs(height(alone) - midway)).toBeLessThan(1.5);
    finish(alone);
    await waitFor(() => expect(running(alone)).toBe(0));
    await expect(Math.abs(height(alone) - aloneOpen)).toBeLessThan(1);

    // Token zerado (é o que o CSS faz com movimento reduzido): sem animação, o painel some no mesmo passo.
    alone.style.setProperty("--ark-duration-default", "0ms");
    alone.toggle();
    await expect(running(alone)).toBe(0);
    await expect(alone).not.toHaveAttribute("data-ark-closing");
    await expect(canvas.getByText("Três itens, entrega em dois dias.")).not.toBeVisible();

    // Uma seção inserida já aberta não anima, nem quando o `open` chega logo depois de ela conectar (é como o
    // Angular escreve os atributos); a mesma seção, um passo depois, anima.
    const late = createItem({ heading: "Entrega", value: "entrega", body: "Chega na quinta-feira." });
    late.setAttribute("animated", "");
    wrap.append(late);
    late.setAttribute("open", "");
    await expect(running(late)).toBe(0);
    await expect(canvas.getByText("Chega na quinta-feira.")).toBeVisible();
    await Promise.resolve();
    late.removeAttribute("open");
    await expect(running(late)).toBe(1);
    late.remove();

    // Sem o atributo, como antes: nenhuma animação.
    accordion.removeAttribute("animated");
    await waitFor(() => expect(items.some((item) => item.hasAttribute("animated"))).toBe(false));
    await userEvent.click(canvas.getByRole("button", { name: "Notificações" }));
    await expect(items.reduce((sum, item) => sum + running(item), 0)).toBe(0);
    await expect(canvas.getByText("Chaves de API e webhooks.")).not.toBeVisible();
    // A story termina como começou, para quem for clicar nela: animada e com a duração do token.
    wrap.style.removeProperty("--ark-duration-default");
    alone.style.removeProperty("--ark-duration-default");
    accordion.setAttribute("animated", "");
    await waitFor(() => expect(items.every((item) => item.hasAttribute("animated"))).toBe(true));
  }
};

export const TestHooks = {
  render: () => {
    const accordion = createAccordion({}, SECTIONS.slice(0, 1));
    accordion.setAttribute("testid", "config");
    const item = accordion.querySelector("ark-accordion-item") as HTMLElement;
    item.setAttribute("testid", "conta");
    const action = document.createElement("button");
    action.setAttribute("slot", "actions");
    action.type = "button";
    action.className = "rounded border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-700";
    action.textContent = "Editar";
    item.append(action);
    return accordion;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const accordion = canvasElement.querySelector("ark-accordion") as HTMLElement;
    await expect(accordion).toHaveAttribute("data-ark", "accordion");
    await expect(accordion).toHaveAttribute("data-testid", "config");
    const item = accordion.querySelector("ark-accordion-item") as HTMLElement;
    await expect(item).toHaveAttribute("data-ark", "accordion-item");
    for (const part of ["header", "trigger", "actions"]) {
      await expect(item.querySelector(`[data-ark="accordion-item-${part}"]`)).toHaveAttribute(
        "data-testid",
        `conta-${part}`
      );
    }
  }
};
