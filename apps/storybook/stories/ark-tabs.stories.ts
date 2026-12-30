import type { ArkIntent, ArkOverflow, ArkRounded, ArkSize, ArkTabsFill, ArkTabsVariant, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { colorContrast } from "./contrast";
import { edgeOf, expectClearOfEdges, expectEdges, isHit, layoutOf, measured } from "./strip-overflow";
import { expectTabPath } from "./tab-path";

const meta = {
  title: "Core/ArkTabs",
  parameters: {
    docs: {
      description: {
        component:
          'Faixa de abas: o host `ark-tabs` é o `role="tablist"` e cada `ark-tab` é o próprio `role="tab"` (ícone, texto e badge como filhos livres). Três variantes: `underline` (padrão), `chips` (filtros) e `editor` (abas fecháveis com `closable`, ponto de não salvo com `dirty`; o "x", o clique do meio e Delete fecham). Setas, Home e End movem e selecionam (com `activation="manual"` só movem, e Enter ou Espaço selecionam); um filho `slot="actions"` vai para o fim da faixa, e `separate-actions` o tira da lista de abas. Quando as abas não cabem, a faixa rola, e `overflow` diz que há mais ao lado. Os painéis são do app (o grupo emite `change` com `detail: { value }` e a aba emite `ark-close`) ou, opt-in, elementos `ark-tab-panel` depois da faixa, que ela mostra e liga às abas. Sem motion na troca.'
      }
    }
  },
  argTypes: withDocs(
    "ark-tabs",
    {
      variant: { control: "inline-radio", options: ["underline", "chips", "editor"] },
      value: { control: "text", description: "Value da aba ativa; sem ele a primeira habilitada assume" },
      size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
      intent: {
        control: "select",
        options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]
      },
      rounded: {
        control: "select",
        options: ["", "none", "xs", "sm", "md", "lg", "xl", "full"],
        description: "Cantos das abas (só o topo em editor). Padrão: full em chips, none nas outras"
      },
      fill: {
        control: "inline-radio",
        options: ["", "none", "soft", "solid"],
        description: "Pintura da aba ativa. Padrão: soft em chips, none nas outras"
      },
      theme: { control: "select", options: ["auto", "light", "dark"] },
      lang: { control: "select", options: ["en", "pt", "es"] },
      label: { control: "text", description: "aria-label da faixa" }
    },
    { children: ["ark-tab", "ark-tab-panel"] }
  ),
  args: {
    variant: "underline",
    value: "headers",
    size: "md",
    intent: "primary",
    rounded: "",
    fill: "",
    theme: "auto",
    lang: "pt",
    label: "Seções da requisição"
  }
};

export default meta;

type StoryArgs = {
  variant: ArkTabsVariant;
  value: string;
  size: ArkSize;
  intent: ArkIntent;
  rounded: ArkRounded | "";
  fill: ArkTabsFill | "";
  theme: ArkTheme;
  lang: string;
  label: string;
};

type TabSpec = {
  value: string;
  label: string;
  disabled?: boolean;
  closable?: boolean;
  dirty?: boolean;
  testid?: string;
};

const SECTIONS: TabSpec[] = [
  { value: "params", label: "Params" },
  { value: "headers", label: "Headers" },
  { value: "body", label: "Body" },
  { value: "auth", label: "Auth", disabled: true }
];

const REQUESTS: TabSpec[] = [
  { value: "req-1", label: "GET /users", closable: true },
  { value: "req-2", label: "POST /login", closable: true, dirty: true },
  { value: "req-3", label: "PUT /users/1", closable: true }
];

function createTab(spec: TabSpec): HTMLElement {
  const tab = document.createElement("ark-tab");
  tab.setAttribute("value", spec.value);
  if (spec.disabled) tab.setAttribute("disabled", "");
  if (spec.closable) tab.setAttribute("closable", "");
  if (spec.dirty) tab.setAttribute("dirty", "");
  if (spec.testid) tab.setAttribute("testid", spec.testid);
  tab.textContent = spec.label;
  return tab;
}

function createTabs(args: Partial<StoryArgs>, specs: TabSpec[] = SECTIONS, testid?: string): HTMLElement {
  const tabs = document.createElement("ark-tabs");
  if (args.variant) tabs.setAttribute("variant", args.variant);
  if (args.value) tabs.setAttribute("value", args.value);
  if (args.size) tabs.setAttribute("size", args.size);
  if (args.intent) tabs.setAttribute("intent", args.intent);
  if (args.rounded) tabs.setAttribute("rounded", args.rounded);
  if (args.fill) tabs.setAttribute("fill", args.fill);
  if (args.theme) tabs.setAttribute("theme", args.theme);
  if (args.lang) tabs.setAttribute("lang", args.lang);
  if (args.label) tabs.setAttribute("label", args.label);
  if (testid) tabs.setAttribute("testid", testid);
  for (const spec of specs) tabs.appendChild(createTab(spec));
  return tabs;
}

export const Playground = {
  render: (args: StoryArgs) => createTabs(args)
};

export const Underline = {
  args: { variant: "underline" },
  render: Playground.render
};

export const Chips = {
  args: { variant: "chips", value: "params" },
  render: Playground.render
};

export const Editor = {
  // O botão do slot `actions` fica dentro do `role="tablist"`, que só aceita abas.
  parameters: { a11y: { config: { rules: [{ id: "aria-required-children", enabled: false }] } } },
  render: (args: StoryArgs) => {
    const tabs = createTabs({ ...args, variant: "editor", value: "req-2" }, REQUESTS);
    // O "+" é um ark-button do usuário no slot de ações; vai para o fim da faixa.
    const add = document.createElement("ark-button");
    add.setAttribute("slot", "actions");
    add.setAttribute("variant", "ghost");
    add.setAttribute("size", "xs");
    add.setAttribute("icon-only", "");
    add.setAttribute("aria-label", "Nova requisição");
    add.textContent = "+";
    tabs.appendChild(add);
    return tabs;
  }
};

// A receita do README: ao lado da faixa, e não dentro dela, o botão fica fora do `role="tablist"` e o axe não reclama.
export const ActionsBesideTheStrip = {
  parameters: { a11y: { test: "error" } },
  render: () => {
    const row = document.createElement("div");
    row.className = "flex max-w-xs items-center";
    const tabs = createTabs({ variant: "editor", value: "req-2", label: "Requisições" }, REQUESTS);
    tabs.className = "min-w-0 flex-1";
    const add = document.createElement("ark-button");
    add.setAttribute("variant", "ghost");
    add.setAttribute("size", "xs");
    add.setAttribute("icon-only", "");
    add.setAttribute("aria-label", "Nova requisição");
    add.textContent = "+";
    row.append(tabs, add);
    return row;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const add = within(canvasElement).getByRole("button", { name: "Nova requisição" });
    await expect(within(canvasElement).getByRole("tablist")).not.toContainElement(add);
    // A faixa vai até o botão, e quem não cabe rola dentro dela.
    await expect(Math.abs(add.getBoundingClientRect().left - tabs.getBoundingClientRect().right)).toBeLessThan(1);
    await expect(tabs.scrollWidth).toBeGreaterThan(tabs.clientWidth);
  }
};

// `separate-actions`: o `role="tablist"` passa do host para um nó próprio, que aponta para as abas por `aria-owns`. O
// botão continua na faixa e sai da lista, que só pode conter abas: aqui o axe roda com todas as regras.
export const SeparateActions = {
  render: () => {
    const wrap = document.createElement("div");
    const heading = document.createElement("h3");
    heading.id = "titulo-da-faixa";
    heading.textContent = "Requisições abertas";
    const tabs = createTabs({ variant: "editor", value: "req-2", label: "Requisições" }, REQUESTS, "requests");
    tabs.setAttribute("separate-actions", "");
    const add = document.createElement("ark-button");
    add.setAttribute("slot", "actions");
    add.setAttribute("variant", "ghost");
    add.setAttribute("size", "xs");
    add.setAttribute("icon-only", "");
    add.setAttribute("aria-label", "Nova requisição");
    add.textContent = "+";
    tabs.append(add);
    wrap.append(heading, tabs);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const list = canvas.getByRole("tablist", { name: "Requisições" });
    const all = () => Array.from(tabs.querySelectorAll("ark-tab"));
    const owned = () => (list.getAttribute("aria-owns") ?? "").split(" ").map((id) => document.getElementById(id));

    await expect(list).toHaveAttribute("data-ark", "tabs-list");
    await expect(list).toHaveAttribute("data-testid", "requests-list");
    await expect(list).not.toContainElement(canvas.getByRole("button", { name: "Nova requisição" }));
    await expect(tabs).not.toHaveAttribute("role");
    await expect(tabs).not.toHaveAttribute("aria-label");
    await expect(owned()).toEqual(all());

    // A lista acompanha a aba que entra, a que muda de id e a que sai, na ordem da faixa.
    const extra = createTab({ value: "req-0", label: "DELETE /users/1", closable: true });
    all()[0].before(extra);
    await waitFor(() => expect(owned()).toEqual(all()));
    extra.id = "aba-do-app";
    await waitFor(() => expect(owned()).toEqual(all()));
    extra.remove();
    await waitFor(() => expect(owned()).toEqual(all()));
    await expect(all()).toHaveLength(3);

    // O nome que o app dá ao host vai para a lista; o `label` vence.
    tabs.setAttribute("aria-labelledby", "titulo-da-faixa");
    await expect(list).toHaveAccessibleName("Requisições");
    tabs.removeAttribute("label");
    await expect(list).toHaveAccessibleName("Requisições abertas");
    tabs.removeAttribute("aria-labelledby");
    tabs.setAttribute("label", "Requisições");
    await expect(list).toHaveAccessibleName("Requisições");

    // Sem o atributo, o papel e o nome voltam para o host.
    tabs.removeAttribute("separate-actions");
    await expect(canvas.getByRole("tablist", { name: "Requisições" })).toBe(tabs);
    await expect(tabs.querySelector('[data-ark="tabs-list"]')).toBeNull();
    tabs.setAttribute("separate-actions", "");
    await expect(canvas.getByRole("tablist", { name: "Requisições" })).not.toBe(tabs);
  }
};

const MANY: TabSpec[] = Array.from({ length: 10 }, (_, index) => ({
  value: `s${index + 1}`,
  label: `Seção ${index + 1}`
}));

function createOverflowing(overflow: ArkOverflow, args: Partial<StoryArgs> = {}, testid?: string): HTMLElement {
  const tabs = createTabs({ value: "s1", label: "Seções", ...args }, MANY, testid);
  tabs.setAttribute("overflow", overflow);
  return tabs;
}

// `overflow`: quando as abas não cabem, a ponta em que ainda há abas diz isso, com um degradê ou com ele e uma seta
// para o mouse. Sem o atributo a faixa rola igual, e nada avisa. Nenhum item muda de lugar.
export const Overflow = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    wrap.style.width = "320px";
    wrap.append(
      createOverflowing("fade"),
      createOverflowing("arrows", {}, "sections"),
      createOverflowing("arrows", { variant: "chips" }),
      createOverflowing("arrows", { variant: "editor" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const tabs of Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-tabs"))) {
      const plain = createTabs({ variant: tabs.getAttribute("variant") as ArkTabsVariant, value: "s1" }, MANY);
      tabs.after(plain);
      await measured();
      await expect(layoutOf(tabs, "ark-tab")).toEqual(layoutOf(plain, "ark-tab"));
      await expect(tabs.offsetHeight).toBe(plain.offsetHeight);
      plain.remove();

      await expectEdges(tabs, ["end"]);
      tabs.scrollLeft = 100;
      await expectEdges(tabs, ["start", "end"]);
      tabs.scrollLeft = tabs.scrollWidth;
      await expectEdges(tabs, ["start"]);
      tabs.scrollLeft = 0;
      await expectEdges(tabs, ["end"]);

      // Só para quem vê: as pontas ficam fora da árvore de acessibilidade, e a seta não é uma parada de Tab.
      await expect(edgeOf(tabs, "end")).toHaveAttribute("aria-hidden", "true");
      await expect(tabs.querySelectorAll('[data-ark-chrome^="edge-"] :is(button, a, [tabindex])')).toHaveLength(0);
      const arrows = tabs.getAttribute("overflow") === "arrows" ? 2 : 0;
      await expect(tabs.querySelectorAll('[data-ark^="tabs-scroll-"]')).toHaveLength(arrows);
    }

    const [first, second] = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-tabs"));
    await expect(edgeOf(second, "end")).toHaveAttribute("data-testid", "sections-edge-end");
    await expect(second.querySelector('[data-ark="tabs-scroll-end"]')).toHaveAttribute(
      "data-testid",
      "sections-scroll-end"
    );
    first.removeAttribute("overflow");
    await expect(first.querySelectorAll('[data-ark-chrome^="edge-"]')).toHaveLength(0);
    await expect(first).not.toHaveAttribute("data-ark-overflow");
    first.setAttribute("overflow", "fade");
    await expectEdges(first, ["end"]);
  }
};

// A seta rola a faixa menos as duas pontas, então a aba cortada de um lado aparece inteira do outro. O foco e a aba
// ativa ficam onde estão, também no clique a mais de quem chegou ao fim. Da direita para a esquerda, tudo espelhado.
export const OverflowArrows = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    wrap.style.width = "320px";
    for (const [dir, label] of [
      ["ltr", "Da esquerda para a direita"],
      ["rtl", "Da direita para a esquerda"]
    ]) {
      const box = document.createElement("div");
      box.dir = dir;
      box.append(createOverflowing("arrows", { label }));
      wrap.append(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const received: string[] = [];
    canvasElement.addEventListener("change", (event) => received.push((event as CustomEvent).detail.value));
    for (const tabs of Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-tabs"))) {
      const sign = getComputedStyle(tabs).direction === "rtl" ? -1 : 1;
      const arrow = (edge: string) => tabs.querySelector(`[data-ark="tabs-scroll-${edge}"]`)!;
      const at = (left: number) =>
        waitFor(() => expect(Math.abs(tabs.scrollLeft * sign - left)).toBeLessThan(2), { timeout: 3000 });
      const first = tabs.querySelector<HTMLElement>("ark-tab")!;
      const step = tabs.clientWidth - 2 * edgeOf(tabs, "end").offsetWidth;

      await expectEdges(tabs, ["end"]);
      await expect(isHit(arrow("end"))).toBe(true);
      first.focus();
      await userEvent.click(arrow("end"));
      await at(step);
      await expectEdges(tabs, ["start", "end"]);
      await userEvent.click(arrow("start"));
      await at(0);

      // No fim a seta some, mas segura o ponteiro por um instante: a aba de baixo não recebe o clique a mais.
      const arrived = new Promise((resolve) => {
        tabs.addEventListener("scroll", () => requestAnimationFrame(resolve), { once: true });
      });
      tabs.scrollLeft = sign * tabs.scrollWidth;
      await arrived;
      await expect(edgeOf(tabs, "end")).not.toHaveAttribute("data-ark-more");
      await expect(isHit(arrow("end"))).toBe(true);
      await expectEdges(tabs, ["start"]);
      await expect(isHit(arrow("end"))).toBe(false);

      await expect(first).toHaveFocus();
      await expect(first).toHaveAttribute("aria-selected", "true");
    }
    await expect(received).toEqual([]);
  }
};

// A aba com o foco e a ativa param fora do degradê, e as pontas acompanham a largura da faixa e as abas que entram e
// saem.
export const OverflowFollowsTheTabs = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const box = document.createElement("div");
    box.style.width = "320px";
    box.append(createOverflowing("fade"));
    return box;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tabs = canvasElement.querySelector<HTMLElement>("ark-tabs")!;
    const all = () => Array.from(tabs.querySelectorAll<HTMLElement>("ark-tab"));
    all()[0].focus();
    for (const tab of all().slice(1)) {
      await userEvent.keyboard("{ArrowRight}");
      await expect(tab).toHaveFocus();
      await expectClearOfEdges(tabs, tab);
    }
    for (const index of [1, 5, 9, 4]) {
      tabs.setAttribute("value", MANY[index].value);
      await expectClearOfEdges(tabs, all()[index]);
    }

    // Uma faixa que nasce na largura exata das abas: nada fica de fora, e nenhuma ponta aparece.
    const exact = document.createElement("div");
    exact.style.width = `${tabs.scrollWidth}px`;
    exact.append(createOverflowing("fade", { label: "Largura exata" }));
    canvasElement.append(exact);
    await measured();
    const fits = exact.querySelector<HTMLElement>("ark-tabs")!;
    await expect(fits.scrollWidth).toBe(fits.clientWidth);
    await expect(fits.querySelectorAll("[data-ark-more]")).toHaveLength(0);
    exact.style.width = "320px";
    await expectEdges(fits, ["end"]);
    exact.remove();

    tabs.scrollLeft = 0;
    for (const tab of all().slice(2)) tab.remove();
    await expectEdges(tabs, []);
    for (const spec of MANY.slice(2)) tabs.append(createTab(spec));
    await expectEdges(tabs, ["end"]);
  }
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      wrap.appendChild(createTabs({ variant: "chips", size, value: "headers" }));
    }
    return wrap;
  }
};

export const Rounded = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    wrap.appendChild(createTabs({ variant: "chips", rounded: "md", value: "headers" }));
    wrap.appendChild(createTabs({ variant: "editor", rounded: "md", value: "req-1" }, REQUESTS));
    wrap.appendChild(createTabs({ variant: "chips", value: "headers" }));
    return wrap;
  },
  // `rounded` propaga às abas; chips são pílula por padrão e o editor arredonda só o topo.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [chips, editor, defaults] = Array.from(canvasElement.querySelectorAll("ark-tabs"));
    await expect(chips.querySelector("ark-tab")).toHaveClass("ark:rounded-md");
    await expect(editor.querySelector("ark-tab")).toHaveClass("ark:rounded-t-md");
    await expect(defaults.querySelector("ark-tab")).toHaveClass("ark:rounded-full");

    defaults.setAttribute("rounded", "none");
    await expect(defaults.querySelector("ark-tab")).toHaveClass("ark:rounded-none");
  }
};

export const Fill = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    wrap.appendChild(createTabs({ variant: "chips", fill: "solid", value: "headers" }));
    wrap.appendChild(createTabs({ variant: "chips", value: "headers" }));
    wrap.appendChild(createTabs({ variant: "underline", fill: "soft", value: "headers" }));
    wrap.appendChild(createTabs({ variant: "editor", fill: "solid", value: "req-1" }, REQUESTS));
    return wrap;
  },
  // `fill` pinta a aba ativa inteira: solid com a cor do intent, soft com a versão suave; chips vêm soft por padrão.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [solidChips, defaultChips, softUnderline, solidEditor] = Array.from(
      canvasElement.querySelectorAll("ark-tabs")
    );
    await expect(solidChips.querySelector("ark-tab[selected]")).toHaveClass("ark:bg-primary");
    await expect(defaultChips.querySelector("ark-tab[selected]")).toHaveClass("ark:bg-primary-soft");
    await expect(softUnderline.querySelector("ark-tab[selected]")).toHaveClass("ark:bg-primary-soft");
    await expect(softUnderline.querySelector("ark-tab[selected]")).toHaveClass("ark:border-primary");
    await expect(solidEditor.querySelector("ark-tab[selected]")).toHaveClass("ark:bg-primary");
    await expect(solidEditor.querySelector("ark-tab:not([selected])")).not.toHaveClass("ark:bg-primary");

    solidChips.setAttribute("fill", "none");
    await expect(solidChips.querySelector("ark-tab[selected]")).toHaveClass("ark:bg-surface-muted");
  }
};

const INTENTS: ArkIntent[] = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"];

// A linha da aba selecionada tem a cor do intent nos sete, e nenhuma aparece nas outras abas.
export const UnderlineInEveryIntent = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    for (const intent of INTENTS) wrap.appendChild(createTabs({ intent, value: "headers" }));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const probe = document.createElement("span");
    canvasElement.append(probe);
    const wrong: string[] = [];
    for (const intent of INTENTS) {
      probe.style.color = `var(--ark-color-${intent})`;
      const tabs = canvasElement.querySelector(`ark-tabs[intent="${intent}"]`)!;
      const line = getComputedStyle(tabs.querySelector("ark-tab[selected]")!);
      if (line.borderBottomColor !== getComputedStyle(probe).color || line.borderBottomWidth !== "2px") {
        wrong.push(`${intent}: ${line.borderBottomWidth} ${line.borderBottomColor}`);
      }
      const other = getComputedStyle(tabs.querySelector("ark-tab:not([selected])")!);
      if (other.borderBottomColor !== "rgba(0, 0, 0, 0)") wrong.push(`${intent}, outra: ${other.borderBottomColor}`);
    }
    probe.remove();
    await expect(wrong).toEqual([]);
  }
};

// O anel de foco da aba ativa contra a pintura dela, nos sete intents e nos dois temas (WCAG 1.4.11): numa aba
// `fill="solid"` o anel do intent teria a mesma cor do fundo.
export const FocusRingOnFilledTabs = {
  render: () => {
    const wrap = document.createElement("div");
    for (const theme of ["light", "dark"] as ArkTheme[]) {
      const box = document.createElement("div");
      box.style.colorScheme = theme;
      box.style.background = "var(--ark-color-surface)";
      box.className = "flex flex-col gap-4 p-4";
      for (const intent of INTENTS) {
        for (const variant of ["underline", "chips", "editor"] as ArkTabsVariant[]) {
          box.appendChild(createTabs({ variant, theme, intent, fill: "solid", value: "headers" }));
        }
      }
      wrap.appendChild(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await userEvent.tab();
    const low: string[] = [];
    for (const tab of Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-tab[selected]"))) {
      tab.style.transition = "none";
      tab.focus();
      await expect(tab.matches(":focus-visible")).toBe(true);
      // O anel é o único `box-shadow` com espessura: "cor 0px 0px 0px 2px inset".
      const ring = /((?:rgba?|oklch|oklab|color)\([^)]*\)) 0px 0px 0px 2px inset/.exec(getComputedStyle(tab).boxShadow);
      const ratio = ring ? colorContrast(ring[1], tab) : 0;
      if (ratio < 3) {
        const of = (name: string) => tab.getAttribute(name);
        low.push(`${of("theme")} ${of("variant")} ${of("intent")}: ${ratio.toFixed(2)}`);
      }
    }
    await expect(low).toEqual([]);
  }
};

export const DarkTheme = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.style.borderRadius = "12px";
    wrap.style.background = "#0f172a";
    wrap.className = "flex flex-col gap-4";
    wrap.appendChild(createTabs({ variant: "underline", theme: "dark", value: "headers" }));
    wrap.appendChild(createTabs({ variant: "editor", theme: "dark", value: "req-1" }, REQUESTS));
    return wrap;
  }
};

export const ClickSelectsAndEmitsOnce = {
  render: () => createTabs({ value: "params", lang: "pt" }),
  // O grupo publica um único `change` com o value; o da aba não vaza acima dele nem para quem escuta no grupo.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const received: string[] = [];
    canvasElement.addEventListener("change", (event) => {
      received.push(`${(event.target as HTMLElement).tagName.toLowerCase()}:${(event as CustomEvent).detail.value}`);
    });
    const onHost: string[] = [];
    tabs.addEventListener("change", (event) => onHost.push((event.target as HTMLElement).tagName.toLowerCase()));

    const headers = canvas.getByRole("tab", { name: "Headers" });
    await expect(canvas.getByRole("tab", { name: "Params" })).toHaveAttribute("aria-selected", "true");
    await expect(tabs).toHaveAttribute("role", "tablist");

    await userEvent.click(headers);
    await expect(headers).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tab", { name: "Params" })).toHaveAttribute("aria-selected", "false");
    await expect(tabs).toHaveAttribute("value", "headers");
    await expect(received).toEqual(["ark-tabs:headers"]);
    await expect(onHost).toEqual(["ark-tabs"]);

    // Clicar na aba ativa não emite de novo; aba desabilitada não seleciona (pointer-events: none barra o
    // ponteiro real, então o clique sintético cobre a guarda do handler).
    await userEvent.click(headers);
    canvas.getByRole("tab", { name: "Auth" }).dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(received).toHaveLength(1);
    await expect(tabs).toHaveAttribute("value", "headers");
  }
};

export const KeyboardRoving = {
  render: () => createTabs({ value: "params" }),
  // Setas e Home/End movem o foco, pulam abas desabilitadas e selecionam; só a ativa é parada de Tab.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const params = canvas.getByRole("tab", { name: "Params" });
    const headers = canvas.getByRole("tab", { name: "Headers" });
    const body = canvas.getByRole("tab", { name: "Body" });
    const auth = canvas.getByRole("tab", { name: "Auth" });

    await expect(params).toHaveAttribute("tabindex", "0");
    await expect(headers).toHaveAttribute("tabindex", "-1");
    await expect(auth).toHaveAttribute("aria-disabled", "true");

    params.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(headers);
    await expect(headers).toHaveAttribute("aria-selected", "true");
    await expect(headers).toHaveAttribute("tabindex", "0");
    await expect(params).toHaveAttribute("tabindex", "-1");

    // Da última habilitada, a seta pula a desabilitada e volta ao início.
    await userEvent.keyboard("{End}");
    await expect(document.activeElement).toBe(body);
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(params);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(document.activeElement).toBe(body);
    await userEvent.keyboard("{Home}");
    await expect(document.activeElement).toBe(params);
    await expect(params).toHaveAttribute("aria-selected", "true");
  }
};

// A aba ativa desabilitada continua mostrada, mas não recebe o Tab: a primeira habilitada recebe no lugar dela, e as
// setas partem do lugar da aba que tem o foco, mesmo que ela tenha acabado de ser desabilitada.
export const DisabledActiveTab = {
  render: () => {
    const wrap = document.createElement("div");
    const before = document.createElement("button");
    before.textContent = "Antes";
    const specs = ["a", "b", "c", "d"].map((value) => ({ value, label: value.toUpperCase(), disabled: value === "b" }));
    wrap.append(before, createTabs({ value: "b", label: "Letras" }, specs));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const tab = (name: string) => canvas.getByRole("tab", { name });
    const stops = () =>
      Array.from(tabs.querySelectorAll('ark-tab[tabindex="0"]')).map((el) => el.getAttribute("value"));

    // Montada com o `value` numa aba desabilitada.
    await expect(tab("B")).toHaveAttribute("aria-selected", "true");
    await expect(stops()).toEqual(["a"]);
    canvas.getByRole("button", { name: "Antes" }).focus();
    await userEvent.tab();
    await expect(tab("A")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tab("C")).toHaveFocus();
    await expect(tabs).toHaveAttribute("value", "c");
    await expect(stops()).toEqual(["c"]);

    // A aba com o foco é desabilitada depois: a seta vai para a vizinha dela, para os dois lados, e não para o começo.
    for (const [key, next] of [
      ["{ArrowRight}", "D"],
      ["{ArrowLeft}", "A"]
    ]) {
      tab("C").removeAttribute("disabled");
      tabs.setAttribute("value", "c");
      tab("C").focus();
      tab("C").setAttribute("disabled", "");
      await waitFor(() => expect(stops()).toEqual(["a"]));
      await expect(tab("C")).toHaveFocus();
      await userEvent.keyboard(key);
      await expect(tab(next)).toHaveFocus();
      await expect(tab(next)).toHaveAttribute("aria-selected", "true");
    }

    // Habilitada de novo, ela volta a ser a parada de Tab.
    tabs.setAttribute("value", "c");
    await expect(stops()).toEqual(["a"]);
    tab("C").removeAttribute("disabled");
    await waitFor(() => expect(stops()).toEqual(["c"]));
  }
};

export const EditorCloseAndDirty = {
  render: () =>
    createTabs({ variant: "editor", value: "req-1", lang: "pt" }, [
      { ...REQUESTS[0], testid: "req-get" },
      ...REQUESTS.slice(1)
    ]),
  // O "x" próprio, o clique do meio e Delete emitem ark-close; o ponto de dirty tem nome.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const closed: string[] = [];
    tabs.addEventListener("ark-close", (event) => closed.push((event as CustomEvent).detail.value));

    const first = canvas.getByRole("tab", { name: /GET \/users/ });
    const close = first.querySelector<HTMLElement>('[data-ark="tab-close"]')!;
    // Fora da árvore de acessibilidade (seria um controle dentro do role=tab); o title fica para o ponteiro.
    await expect(close).toHaveAttribute("aria-hidden", "true");
    await expect(close).toHaveAttribute("title", "Fechar aba");
    // O testid é por aba (a faixa não o propaga): a parte interna recebe o sufixo.
    await expect(close).toHaveAttribute("data-testid", "req-get-close");

    // A aba diz ao leitor de tela que fecha, e com que tecla.
    await expect(first).toHaveAttribute("aria-keyshortcuts", "Delete");
    await expect(first).toHaveAccessibleDescription("Pressione Delete para fechar");

    await userEvent.click(close);
    await expect(closed).toEqual(["req-1"]);
    // Fechar não seleciona nem remove: remover a aba é do app.
    await expect(tabs).toHaveAttribute("value", "req-1");
    await expect(first.isConnected).toBe(true);

    const second = canvas.getByRole("tab", { name: /POST \/login/ });
    const dirty = second.querySelector('[data-ark="tab-dirty"]')!;
    await expect(dirty).toHaveAttribute("role", "img");
    await expect(dirty).toHaveAttribute("aria-label", "Alterações não salvas");

    second.dispatchEvent(new MouseEvent("auxclick", { button: 1, bubbles: true }));
    await expect(closed).toEqual(["req-1", "req-2"]);

    second.focus();
    await userEvent.keyboard("{Delete}");
    await expect(closed).toEqual(["req-1", "req-2", "req-2"]);

    // Fora da variante editor, closable é ignorado.
    tabs.setAttribute("variant", "underline");
    await waitFor(() => expect(first.querySelector('[data-ark="tab-close"]')).toBeNull());
    await expect(first).not.toHaveAttribute("aria-keyshortcuts");
    await expect(first).not.toHaveAttribute("aria-description");
  }
};

// A dica de como fechar não passa por cima da descrição que o app deu à aba, e sai com a aba desabilitada.
export const CloseHintKeepsTheAppOne = {
  render: () => createTabs({ variant: "editor", value: "req-1", lang: "pt" }, REQUESTS),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const [first, second] = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-tab"));
    first.setAttribute("aria-description", "Aberta há 3 dias");
    second.setAttribute("disabled", "");
    await expect(second).not.toHaveAttribute("aria-description");
    await expect(second).not.toHaveAttribute("aria-keyshortcuts");

    tabs.setAttribute("lang", "en");
    await expect(first).toHaveAttribute("aria-description", "Aberta há 3 dias");
    second.removeAttribute("disabled");
    await expect(second).toHaveAttribute("aria-description", "Press Delete to close");
    tabs.setAttribute("variant", "chips");
    await expect(first).toHaveAttribute("aria-description", "Aberta há 3 dias");
    await expect(second).not.toHaveAttribute("aria-description");
  }
};

// O alvo de clique do "x" tem 24 por 24 px (WCAG 2.5.8) nos cinco tamanhos, sem fazer a faixa rolar na vertical. Em
// `xs` a aba vizinha cobre meio pixel dele, e por isso a conferência é a 11 px do meio.
export const CloseTarget = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      wrap.appendChild(createTabs({ variant: "editor", size, value: "req-1" }, REQUESTS));
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const missed: string[] = [];
    for (const tabs of Array.from(canvasElement.querySelectorAll("ark-tabs"))) {
      const size = tabs.getAttribute("size");
      const close = tabs.querySelector('[data-ark="tab-close"]')!;
      const box = close.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2 - 1;
      for (const [dx, dy] of [
        [0, 0],
        [-11, 0],
        [11, 0],
        [0, -11],
        [0, 11]
      ]) {
        const hit = document.elementFromPoint(x + dx, y + dy);
        if (hit?.closest('[data-ark="tab-close"]') !== close) missed.push(`${size} ${dx},${dy}`);
      }
      if (tabs.scrollHeight > tabs.clientHeight) missed.push(`${size} rola`);
    }
    await expect(missed).toEqual([]);
  }
};

export const RemovingSelectedTabPicksNeighbour = {
  render: () => createTabs({ variant: "editor", value: "req-2" }, REQUESTS),
  // O app removeu a aba ativa: a vizinha assume e o grupo avisa com `change`.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const received: string[] = [];
    tabs.addEventListener("change", (event) => received.push((event as CustomEvent).detail.value));

    canvas.getByRole("tab", { name: /POST \/login/ }).focus();
    canvas.getByRole("tab", { name: /POST \/login/ }).remove();

    await waitFor(() => expect(tabs).toHaveAttribute("value", "req-3"));
    await expect(received).toEqual(["req-3"]);
    await expect(canvas.getByRole("tab", { name: /PUT \/users\/1/ })).toHaveAttribute("aria-selected", "true");
    // O foco estava na aba removida: vai para a que assumiu.
    await expect(canvas.getByRole("tab", { name: /PUT \/users\/1/ })).toHaveFocus();

    // Aba adicionada depois herda a variante e o tamanho do grupo.
    tabs.setAttribute("size", "sm");
    const extra = createTab({ value: "req-4", label: "DELETE /users/1", closable: true });
    tabs.appendChild(extra);
    await waitFor(() => expect(extra).toHaveAttribute("variant", "editor"));
    await expect(extra).toHaveAttribute("size", "sm");
    await expect(extra.querySelector('[data-ark="tab-close"]')).not.toBeNull();
  }
};

// Fechar mantém o foco na faixa: com Delete, várias abas seguidas; com o "x" numa aba que não é a ativa, o foco vai para
// a ativa sem rolar a faixa até ela. O foco que está num campo do app fica onde está.
export const ClosingKeepsTheFocus = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.width = "320px";
    const specs = Array.from({ length: 12 }, (_, i) => ({ value: `f${i}`, label: `arquivo-${i}.ts`, closable: true }));
    const tabs = createTabs({ variant: "editor", value: "f0", label: "Arquivos" }, specs);
    tabs.addEventListener("ark-close", (event) => {
      tabs.querySelector(`ark-tab[value="${(event as CustomEvent<{ value: string }>).detail.value}"]`)?.remove();
    });
    const field = document.createElement("input");
    field.setAttribute("aria-label", "Busca");
    wrap.append(tabs, field);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvasElement.querySelector<HTMLElement>("ark-tabs")!;
    const tab = (index: number) => canvas.queryByRole("tab", { name: `arquivo-${index}.ts` });

    tab(0)!.focus();
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(tab(1)).toHaveFocus());
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(tab(2)).toHaveFocus());
    await expect(tab(1)).toBeNull();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tab(3)).toHaveFocus();

    // Com o ponteiro, longe da aba ativa: a faixa não sai de onde estava.
    tabs.scrollLeft = 600;
    await waitFor(() => expect(tabs.scrollLeft).toBeGreaterThan(500));
    const before = tabs.scrollLeft;
    // Sem o user-event: ele também move a seleção de texto, e o WebKit rolaria a faixa por ela.
    tab(9)!.focus({ preventScroll: true });
    tab(9)!.querySelector<HTMLElement>('[data-ark="tab-close"]')!.click();
    await waitFor(() => expect(tab(9)).toBeNull());
    await waitFor(() => expect(tab(3)).toHaveFocus());
    await expect(tab(3)).toHaveAttribute("aria-selected", "true");
    await expect(Math.abs(tabs.scrollLeft - before)).toBeLessThan(2);

    // O foco já está em outro lugar: fechar uma aba não o traz de volta.
    const field = canvas.getByRole("textbox", { name: "Busca" });
    field.focus();
    tab(3)!.remove();
    await waitFor(() => expect(tab(4)).toHaveAttribute("aria-selected", "true"));
    await expect(field).toHaveFocus();
  }
};

// `value` sem aba, depois da montagem: a faixa fica sem aba ativa, em silêncio, e nada que mude nela escolhe outra; a aba
// certa assume quando chega. Tirado o `value`, vale a regra da montagem: a primeira habilitada, sem `change`.
export const ValueWithoutTab = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.append(createTabs({ value: "params", label: "Requisição" }, SECTIONS.slice(0, 2)));
    for (const value of ["params", "headers", "body"]) {
      const panel = document.createElement("ark-tab-panel");
      panel.setAttribute("value", value);
      panel.textContent = `Painel ${value}`;
      wrap.append(panel);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const received: string[] = [];
    tabs.addEventListener("change", (event) => received.push((event as CustomEvent).detail.value));
    const active = () => [
      tabs.querySelector("ark-tab[selected]")?.getAttribute("value"),
      canvasElement.querySelector("ark-tab-panel:not([hidden])")?.getAttribute("value")
    ];
    await waitFor(() => expect(active()).toEqual(["params", "params"]));

    tabs.setAttribute("value", "body");
    await expect(active()).toEqual([undefined, undefined]);
    // Um contador que entra numa aba e uma troca de tamanho não trocam de aba.
    tabs.querySelector("ark-tab")!.append(" (3)");
    await waitFor(() => expect(tabs.querySelector("ark-tab")).toHaveTextContent("Params (3)"));
    tabs.setAttribute("size", "sm");
    await expect(active()).toEqual([undefined, undefined]);
    // A primeira habilitada continua alcançável pelo Tab.
    await expect(tabs.querySelector("ark-tab")).toHaveAttribute("tabindex", "0");

    tabs.append(createTab(SECTIONS[2]));
    await waitFor(() => expect(active()).toEqual(["body", "body"]));

    tabs.removeAttribute("value");
    await expect(active()).toEqual(["params", "params"]);
    await expect(tabs).toHaveAttribute("value", "params");
    await expect(received).toEqual([]);
  }
};

// Com o elemento registrado antes da marcação, o parser do HTML entrega uma aba por vez: a faixa espera a do `value`
// enquanto o documento é lido, em vez de passar para a primeira que chega.
export const ValueWhileTheHtmlArrives = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const received: string[] = [];
    const tabs = createTabs({ value: "body", label: "Requisição" }, []);
    tabs.addEventListener("change", (event) => received.push((event as CustomEvent).detail.value));
    Object.defineProperty(document, "readyState", { configurable: true, get: () => "loading" });
    try {
      canvasElement.append(tabs);
      for (const spec of SECTIONS.slice(0, 3)) {
        await expect(tabs.querySelector("ark-tab[selected]")).toBeNull();
        tabs.append(createTab(spec));
        await Promise.resolve();
      }
    } finally {
      Reflect.deleteProperty(document, "readyState");
    }
    await expect(tabs.querySelector("ark-tab[selected]")).toHaveAttribute("value", "body");
    await expect(received).toEqual([]);
  }
};

// Painéis opt-in: ark-tab-panel depois da faixa, no mesmo contêiner, com o value da aba. A faixa mostra o da aba ativa,
// esconde os outros e liga os nomes; sem painéis, nada muda.
const createPanels = (): HTMLElement => {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col gap-3";
  const tabs = createTabs({ value: "params", label: "Requisição" });
  wrap.appendChild(tabs);
  for (const [value, text] of [
    ["params", "Parâmetros da URL."],
    ["headers", "Cabeçalhos enviados."],
    ["body", "Corpo da requisição."]
  ]) {
    const panel = document.createElement("ark-tab-panel");
    panel.setAttribute("value", value);
    const p = document.createElement("p");
    p.textContent = text;
    panel.appendChild(p);
    wrap.appendChild(panel);
  }
  const button = document.createElement("button");
  button.textContent = "Enviar";
  wrap.querySelector('ark-tab-panel[value="body"]')!.appendChild(button);
  return wrap;
};

// A faixa só rolava com o foco: aberta na última aba, ou com o `value` trocado pelo app, ela mostrava o começo, sem
// nenhuma aba marcada.
export const ActiveTabInView = {
  // Cena de teste: fica fora da Docs (as faixas só aparecem na rolagem), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const many = Array.from({ length: 12 }, (_, index) => ({ value: `t${index + 1}`, label: `Seção ${index + 1}` }));
    const wrap = document.createElement("div");
    // As faixas ficam abaixo da tela: trazer a aba para a vista não pode rolar a página.
    wrap.style.cssText = "width: 320px; padding-top: 150vh";
    const closed = document.createElement("div");
    closed.hidden = true;
    closed.append(createTabs({ variant: "chips", value: "t12", label: "Num painel fechado" }, many));
    wrap.append(
      createTabs({ value: "t12", label: "Seções" }, many),
      createTabs({ variant: "editor", value: "t12", label: "Arquivos" }, many),
      closed
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const strips = Array.from(canvasElement.querySelectorAll("ark-tabs"));
    const tab = (strip: Element, value: string): Element => strip.querySelector(`[value="${value}"]`)!;
    const inView = (strip: Element, value: string): Promise<void> =>
      waitFor(() => {
        const box = tab(strip, value).getBoundingClientRect();
        const around = strip.getBoundingClientRect();
        expect(box.left, `${value}, à esquerda`).toBeGreaterThanOrEqual(around.left - 1);
        expect(box.right, `${value}, à direita`).toBeLessThanOrEqual(around.right + 1);
      }) as Promise<void>;

    for (const strip of strips.slice(0, 2)) {
      await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth);
      await inView(strip, "t12");
      for (const value of ["t1", "t7", "t12"]) {
        strip.setAttribute("value", value);
        await inView(strip, value);
      }

      // Quem rolou a faixa atrás de outra aba não perde o lugar com uma mudança que não é da aba ativa.
      strip.scrollLeft = 0;
      strip.setAttribute("size", "sm");
      tab(strip, "t3").setAttribute("disabled", "");
      strip.append(createTab({ value: "t13", label: "Seção 13" }));
      await new Promise((resolve) => setTimeout(resolve, 100));
      await expect(strip.scrollLeft).toBe(0);
    }

    // A posição que o app devolve na montagem (a da última visita) fica: só a aba que muda depois é trazida.
    const [restored] = strips;
    const wrap = restored.parentElement!;
    restored.remove();
    wrap.append(restored);
    restored.scrollLeft = 40;
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(restored.scrollLeft).toBe(40);
    restored.setAttribute("value", "t1");
    await inView(restored, "t1");

    // Num painel fechado a faixa não tem medida: a aba aparece com ele.
    strips[2].parentElement!.hidden = false;
    await inView(strips[2], "t12");
    await expect(window.scrollY).toBe(0);
  }
};

export const Panels = {
  render: () => createPanels(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const params = canvas.getByRole("tab", { name: "Params" });
    const panel = (value: string) => canvasElement.querySelector<HTMLElement>(`ark-tab-panel[value="${value}"]`)!;

    // Ligação: role, nome pela aba, aria-controls na aba e só o painel ativo visível.
    await waitFor(() => expect(panel("params")).toBeVisible());
    await expect(panel("params")).toHaveAttribute("role", "tabpanel");
    await expect(panel("params")).toHaveAccessibleName("Params");
    await expect(params).toHaveAttribute("aria-controls", panel("params").id);
    await expect(panel("headers")).not.toBeVisible();
    await expect(panel("body")).not.toBeVisible();
    // Sem nada focável dentro, o painel ativo entra no Tab.
    await expect(panel("params")).toHaveAttribute("tabindex", "0");

    // A seta troca a aba e o painel junto.
    params.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(panel("headers")).toBeVisible();
    await expect(panel("params")).not.toBeVisible();
    await expect(panel("params")).not.toHaveAttribute("tabindex");

    // Com um botão dentro, o painel não entra no Tab: o botão já entra.
    await userEvent.click(canvas.getByRole("tab", { name: "Body" }));
    await expect(panel("body")).toBeVisible();
    await expect(panel("body")).not.toHaveAttribute("tabindex");

    // Um display dado pelo app ao painel não mostra um painel inativo.
    panel("params").className = "flex";
    await expect(panel("params")).not.toBeVisible();
  }
};

// `activation="manual"`: a seta só move o foco, e Enter, Espaço ou o clique trocam a aba. É para a troca que carrega
// dados e para as abas que são rotas. A parada de Tab vai com o foco: dali o Tab sai da faixa, e a volta cai na aba
// ativa.
export const ManualActivation = {
  render: () => {
    const wrap = createPanels();
    wrap.querySelector("ark-tabs")!.setAttribute("activation", "manual");
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const tab = (name: string) => within(canvasElement).getByRole("tab", { name });
    const panel = (value: string) => canvasElement.querySelector(`ark-tab-panel[value="${value}"]`);
    const stops = () => Array.from(tabs.querySelectorAll('[tabindex="0"]'), (el) => el.textContent);
    const received: string[] = [];
    tabs.addEventListener("change", (event) => received.push((event as CustomEvent).detail.value));

    tab("Params").focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tab("Headers")).toHaveFocus();
    await expect(tab("Headers")).toHaveAttribute("aria-selected", "false");
    await expect(panel("params")).toBeVisible();
    await expect(stops()).toEqual(["Headers"]);

    // Com a tecla de verdade: o Tab não passa pela aba ativa antes de sair, e o Shift+Tab volta a ela.
    if (await expectTabPath(["Parâmetros da URL."])) {
      await expect(stops()).toEqual(["Params"]);
      await expectTabPath(["Params"], true);
    }
    await expect(received).toEqual([]);

    tab("Params").focus();
    for (const [key, name, value] of [
      ["{Enter}", "Headers", "headers"],
      [" ", "Body", "body"]
    ]) {
      await userEvent.keyboard("{ArrowRight}");
      await expect(tab(name)).toHaveFocus();
      await userEvent.keyboard(key);
      await expect(tab(name)).toHaveAttribute("aria-selected", "true");
      await expect(panel(value)).toBeVisible();
    }
    await userEvent.click(tab("Params"));
    await expect(received).toEqual(["headers", "body", "params"]);

    // De volta à automática com o foco na faixa: a parada volta à aba ativa, e a seta troca a aba.
    await userEvent.keyboard("{ArrowRight}");
    await expect(stops()).toEqual(["Headers"]);
    tabs.removeAttribute("activation");
    await expect(stops()).toEqual(["Params"]);
    await userEvent.keyboard("{Home}{ArrowRight}");
    await expect(tabs).toHaveAttribute("value", "headers");
  }
};

// Na ativação manual, fechar pelo teclado uma aba que não é a ativa deixa o foco na que ficou no lugar dela: várias se
// fecham em seguida, sem voltar à ativa. Fechada a última, o foco vai para a anterior.
export const ManualActivationClosing = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const specs = Array.from({ length: 5 }, (_, i) => ({ value: `f${i}`, label: `arquivo-${i}.ts`, closable: true }));
    const tabs = createTabs({ variant: "editor", value: "f0", label: "Arquivos" }, specs);
    tabs.setAttribute("activation", "manual");
    tabs.addEventListener("ark-close", (event) => {
      tabs.querySelector(`[value="${(event as CustomEvent<{ value: string }>).detail.value}"]`)?.remove();
    });
    return tabs;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tabs = canvasElement.querySelector("ark-tabs")!;
    const focused = () => document.activeElement?.getAttribute("value");
    const received: string[] = [];
    tabs.addEventListener("change", (event) => received.push((event as CustomEvent).detail.value));

    tabs.querySelector<HTMLElement>("ark-tab")!.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(focused()).toBe("f2");
    for (const next of ["f3", "f4", "f1"]) {
      await userEvent.keyboard("{Delete}");
      await waitFor(() => expect(focused()).toBe(next));
      await expect(tabs).toHaveAttribute("value", "f0");
    }
    await expect(received).toEqual([]);

    // Fechada a ativa, a vizinha assume e fica com o foco.
    await userEvent.keyboard("{Home}{Delete}");
    await waitFor(() => expect(focused()).toBe("f1"));
    await expect(tabs).toHaveAttribute("value", "f1");
    await expect(received).toEqual(["f1"]);
  }
};

// Painel longe da faixa, ligado pelo `for` com o id dela; um painel que sai devolve à aba o `controls` dela.
export const PanelLinkedByFor = {
  render: () => {
    const wrap = document.createElement("div");
    const tabs = createTabs({ value: "params", label: "Requisição" });
    tabs.id = "requisicao";
    // O app já apontava a aba para um painel dele: esse valor volta quando o ark-tab-panel sai.
    tabs.querySelector('ark-tab[value="params"]')?.setAttribute("controls", "do-app");
    const elsewhere = document.createElement("section");
    const own = document.createElement("div");
    own.id = "do-app";
    elsewhere.appendChild(own);
    const panel = document.createElement("ark-tab-panel");
    panel.setAttribute("for", "requisicao");
    panel.setAttribute("value", "params");
    panel.textContent = "Parâmetros";
    elsewhere.appendChild(panel);
    wrap.append(elsewhere, tabs);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tab = within(canvasElement).getByRole("tab", { name: "Params" });
    const panel = canvasElement.querySelector<HTMLElement>("ark-tab-panel")!;
    await waitFor(() => expect(tab).toHaveAttribute("aria-controls", panel.id));
    await expect(panel).toHaveAccessibleName("Params");
    panel.remove();
    await waitFor(() => expect(tab).toHaveAttribute("controls", "do-app"));
  }
};

export const TestHooks = {
  // Como na story Editor: o botão do slot `actions` dentro do `role="tablist"`.
  parameters: { a11y: { config: { rules: [{ id: "aria-required-children", enabled: false }] } } },
  render: () => {
    const tabs = createTabs({ variant: "editor", value: "req-2", label: "Requisições" }, REQUESTS, "requests");
    const add = document.createElement("ark-button");
    add.setAttribute("slot", "actions");
    add.textContent = "+";
    tabs.appendChild(add);
    return tabs;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tabs = canvasElement.querySelector("ark-tabs")!;
    await expect(tabs).toHaveAttribute("data-ark", "tabs");
    await expect(tabs).toHaveAttribute("data-testid", "requests");
    await expect(tabs).toHaveAttribute("aria-label", "Requisições");
    await expect(tabs.querySelector('[slot="actions"]')).toHaveAttribute("data-ark", "tabs-actions");

    const tab = tabs.querySelector('[value="req-2"]')!;
    await expect(tab).toHaveAttribute("data-ark", "tab");
    await expect(tab.querySelector('[data-ark="tab-close"]')).not.toBeNull();
    await expect(tab.querySelector('[data-ark="tab-dirty"]')).not.toBeNull();

    const panel = document.createElement("ark-tab-panel");
    panel.setAttribute("value", "req-2");
    panel.setAttribute("testid", "request-panel");
    tabs.after(panel);
    await waitFor(() => expect(panel).toHaveAttribute("data-ark", "tab-panel"));
    await expect(panel).toHaveAttribute("data-testid", "request-panel");
    panel.remove();
  }
};

// O "x" fica dentro do próprio `role="tab"`: não é um botão (seria controle aninhado para a WAI-ARIA e o axe, mesmo
// escondido) nem recebe o foco, e sai da árvore de acessibilidade; Delete, o clique do meio e o ponteiro fecham.
export const CloseIsNotANestedControl = {
  parameters: { a11y: { test: "error" } },
  render: () => createTabs({ variant: "editor", value: "req-2" }, REQUESTS),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const pieces = Array.from(canvasElement.querySelectorAll('[data-ark="tab-close"]'));
    await expect(pieces.length).toBeGreaterThan(0);
    await expect(canvasElement.querySelectorAll("ark-tab button, ark-tab [tabindex]")).toHaveLength(0);
    for (const piece of pieces) {
      await expect(piece).toHaveAttribute("aria-hidden", "true");
      await expect(piece).toHaveAttribute("title");
      await expect(piece).not.toHaveAttribute("aria-label");
    }
    const tab = canvasElement.querySelector("ark-tab[closable]") as HTMLElement;
    const closes: string[] = [];
    (tab.closest("ark-tabs") as HTMLElement).addEventListener("ark-close", (event) =>
      closes.push((event as CustomEvent<{ value: string }>).detail.value)
    );
    (tab.querySelector('[data-ark="tab-close"]') as HTMLElement).click();
    await expect(closes).toEqual([tab.getAttribute("value")]);
    const next = canvasElement.querySelectorAll("ark-tab[closable]")[1] as HTMLElement;
    next.focus();
    next.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true, cancelable: true }));
    await expect(closes).toEqual([tab.getAttribute("value"), next.getAttribute("value")]);
  }
};
