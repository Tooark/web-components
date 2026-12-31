import { toast } from "@tooark/core";
import * as components from "@tooark/web-components";
import { expect, userEvent, waitFor } from "storybook/test";
import { type HydrationNode, structures, WITH_CONTENT, WITHOUT_CONTENT } from "./hydration-cases";
import { withoutHiddenReset } from "./without-reset";

const meta = {
  title: "Core/AppUtilities",
  // Verificação do CSS entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Uma utility do Tailwind v4 do app num host `ark-*` vence a classe do componente para a mesma propriedade, em qualquer ordem de import: as utilities da lib ficam na subcamada `components.ark-utilities`. Aqui o `preview.css` (Tailwind sem prefixo) carrega antes do CSS da lib, a ordem em que o app perdia."
      }
    }
  }
};

export default meta;

export const AppUtilityWinsOnHosts = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.width = "320px";
    wrap.innerHTML = `
      <ark-button class="hidden" data-case="hidden">Some</ark-button>
      <ark-badge class="p-0" data-case="p-0">Sem padding</ark-badge>
      <div class="flex">
        <ark-checkbox class="items-start" data-case="items-start" label="Topo"></ark-checkbox>
        <div class="flex items-start" data-case="control"></div>
      </div>
      <ark-empty class="w-full" data-case="w-full" heading="Nada aqui"></ark-empty>
      <ark-button data-case="plain">Sem classe</ark-button>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = (id: string) => canvasElement.querySelector(`[data-case="${id}"]`) as HTMLElement;
    const style = (id: string) => getComputedStyle(host(id));

    // A utility do app vence a da lib no mesmo host (ark:inline-flex, ark:px-*, ark:items-center, ark:w-*).
    await expect(style("hidden").display).toBe("none");
    await expect(style("p-0").paddingLeft).toBe("0px");
    await expect(style("items-start").alignItems).toBe(style("control").alignItems);
    await expect(style("items-start").alignItems).not.toBe("center");
    await expect(host("w-full").getBoundingClientRect().width).toBe(320);
    // Sem classe do app, as da lib valem como sempre.
    await expect(style("plain").display).toBe("inline-flex");
  }
};

// `hidden` num host solto, sem o reset do app: o navegador esconde com a regra mais fraca que há, e o `display` do
// componente a vencia. A classe de `display` do app continua vencendo, e o que `open` mostra, `hidden` não esconde.
export const HiddenHostsLeaveThePage = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root = canvasElement.firstElementChild as HTMLElement;
    const display = (el: Element): string => getComputedStyle(el).display;
    const tags = (Object.values(components) as unknown[]).flatMap((value) =>
      typeof value === "function" && "tagName" in value ? [String(value.tagName)] : []
    );
    await expect(tags.length).toBeGreaterThan(65);
    tags.push("ark-chart", "ark-diagram", "ark-wysiwyg-editor", "ark-wysiwyg-viewer");

    await withoutHiddenReset(async () => {
      const wrong: string[] = [];
      for (const tag of tags) {
        const host = document.createElement(tag);
        // O gráfico só vira bloco quando desenha.
        if (tag === "ark-chart") Object.assign(host, { option: { series: [] } });
        root.append(host);
        const before = display(host);
        host.setAttribute("hidden", "");
        if (display(host) !== "none") wrong.push(`${tag} na tela: ${display(host)}`);
        host.removeAttribute("hidden");
        if (display(host) !== before) wrong.push(`${tag} de volta: ${display(host)}, era ${before}`);
        host.remove();
      }
      await expect(wrong).toEqual([]);

      root.innerHTML = `
        <button type="button" hidden class="flex">Nativo</button>
        <ark-button hidden class="flex">Com a classe do app</ark-button>
        <ark-drawer mode="inline" open hidden label="Gaveta"><p>Corpo</p></ark-drawer>
        <ark-card hidden="until-found">A busca da página encontra</ark-card>`;
      const [native, button, drawer, card] = root.children;
      await expect(display(native)).toBe("flex");
      await expect(display(button)).toBe("flex");
      await expect(display(drawer)).toBe("flex");
      await expect(display(card)).toBe("grid");
    });
    root.replaceChildren();
  }
};

// Um utilitário de display do app no host de um overlay (`class="flex flex-col"` num diálogo, `grid` na paleta) ou no
// conteúdo rico de um tooltip, que vira o balão, não pode mostrá-lo fechado: o app vence as regras da lib desde a
// subcamada, e o `display: none` do host fechado perdia. Aberto, o display do app vale.
export const ClosedOverlaysStayHidden = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <button type="button" id="gatilho-popover" class="rounded border border-slate-300 px-2 py-1 text-sm">Popover</button>
      <button type="button" id="gatilho-menu" class="rounded border border-slate-300 px-2 py-1 text-sm">Menu</button>
      <ark-dialog class="flex flex-col" data-case="dialog" label="Diálogo"><p>Corpo</p></ark-dialog>
      <ark-drawer class="flex flex-col" data-case="drawer" label="Gaveta"><p>Corpo</p></ark-drawer>
      <ark-command-palette class="grid" data-case="palette"><ark-command-item value="a">Abrir</ark-command-item></ark-command-palette>
      <ark-menu class="flex" data-case="menu" for="gatilho-menu"><ark-menu-item>Item</ark-menu-item></ark-menu>
      <ark-popover class="flex" data-case="popover" for="gatilho-popover" label="Detalhes"><p>Corpo</p></ark-popover>
      <ark-tooltip data-case="tooltip">
        <button type="button" class="rounded border border-slate-300 px-2 py-1 text-sm">Dica</button>
        <div slot="content" class="flex flex-col gap-1"><strong>Rico</strong><span>Linha</span></div>
      </ark-tooltip>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = (id: string) => canvasElement.querySelector(`[data-case="${id}"]`) as HTMLElement;
    const bubble = (): HTMLElement => host("tooltip").querySelector('[data-ark="tooltip-bubble"]') as HTMLElement;
    const display = (el: HTMLElement): string => getComputedStyle(el).display;

    // Fechados: nada na página, apesar da classe do app.
    await waitFor(() => expect(bubble()).not.toBeNull());
    for (const id of ["dialog", "drawer", "palette", "menu", "popover"]) await expect(display(host(id))).toBe("none");
    await expect(display(bubble())).toBe("none");

    // Aberto, o display do app vale; fechado de novo, some (o diálogo anima a saída antes).
    const dialog = host("dialog") as HTMLElement & { show(): void; close(): void };
    dialog.show();
    await expect(display(dialog)).toBe("flex");
    dialog.close();
    await waitFor(() => expect(display(dialog)).toBe("none"));

    // Popover auto: a transição de saída (allow-discrete) ainda termina escondendo o painel.
    const popover = host("popover");
    await userEvent.click(canvasElement.querySelector("#gatilho-popover") as HTMLElement);
    await waitFor(() => expect(display(popover)).toBe("flex"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(display(popover)).toBe("none"));

    const menu = host("menu");
    await userEvent.click(canvasElement.querySelector("#gatilho-menu") as HTMLElement);
    await waitFor(() => expect(display(menu)).toBe("flex"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(display(menu)).toBe("none"));

    // Conteúdo rico do tooltip: aparece no foco do gatilho e some ao sair.
    const trigger = host("tooltip").querySelector("button") as HTMLElement;
    trigger.focus();
    await waitFor(() => expect(display(bubble())).toBe("flex"));
    trigger.blur();
    await waitFor(() => expect(display(bubble())).toBe("none"));
  }
};

// Os tokens de movimento e de sintaxe saem na camada `theme`, como os de cor. Fora de camada eles venciam o app: a troca
// só valia numa folha também fora de camada e carregada depois da lib.
export const MotionAndSyntaxTokensYieldToTheApp = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = '<code style="color: var(--ark-syntax-keyword)">const</code>';
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const names = ["--ark-duration-quick", "--ark-ease-out", "--ark-motion-distance", "--ark-syntax-keyword"];
    const tokens = (): string[] => {
      const style = getComputedStyle(canvasElement.querySelector("code") as HTMLElement);
      return names.map((name) => style.getPropertyValue(name));
    };
    // Movimento reduzido zera a duração com `!important`, e a troca do app não o desfaz.
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches ? "0ms" : "90ms";
    const own = [quick, "linear", "2rem", "#123456"];
    const override =
      ":root { --ark-duration-quick: 90ms; --ark-ease-out: linear; --ark-motion-distance: 2rem; --ark-syntax-keyword: #123456 }";
    const before = tokens();

    const sheet = document.createElement("style");
    try {
      // Na camada `base` do Tailwind do app.
      sheet.textContent = `@layer base { ${override} }`;
      document.head.append(sheet);
      await expect(tokens()).toEqual(own);

      // Fora de camada, numa folha carregada antes da lib.
      sheet.textContent = override;
      document.head.prepend(sheet);
      await expect(tokens()).toEqual(own);
    } finally {
      sheet.remove();
    }
    await expect(tokens()).toEqual(before);
  }
};

// CSS do app fora de camada vence as camadas da lib, qualquer que seja o seletor: um reset global alcança os nós de
// dentro dos componentes. Em `base.app`, a receita dos READMEs, os componentes voltam a vencer, mesmo com a folha do app
// carregada depois da lib, como aqui.
export const GlobalResetInBaseApp = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <ark-button>Salvar</ark-button>
      <ark-input label="Nome" value="Ana"></ark-input>
      <ark-checkbox label="Aceito"></ark-checkbox>
      <ark-switch label="Avisos" checked></ark-switch>
      <ark-badge>Novo</ark-badge>
      <ark-card heading="Título">Conteúdo</ark-card>
      <button type="button" class="border p-4" data-case="do-app">Do app</button>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // O reset escrito à mão e a parte da base do Tailwind v3 que apagava os controles.
    const reset = `
      *, ::before, ::after { margin: 0; padding: 0; border: 0 solid; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000 }
      button, input, select { background-color: transparent; background-image: none; color: inherit }`;
    const props = ["padding", "margin", "border-width", "background-color", "color", "box-shadow"];
    const look = async (): Promise<string[]> => {
      await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
      const nodes = canvasElement.querySelectorAll("[class*='ark:'], [class*='ark:'] *");
      return [...nodes].map((node) => {
        const style = getComputedStyle(node);
        return `${node.localName}: ${props.map((prop) => style.getPropertyValue(prop)).join(" | ")}`;
      });
    };
    await waitFor(() => expect(canvasElement.querySelector("ark-switch button")).not.toBeNull());
    const before = await look();
    await expect(before.length).toBeGreaterThan(10);

    const sheet = document.createElement("style");
    canvasElement.append(sheet);
    sheet.textContent = reset;
    await expect(await look()).not.toEqual(before);

    sheet.textContent = `@layer base.app { ${reset} }`;
    await expect(await look()).toEqual(before);
    // E continua valendo no app, abaixo das classes dele.
    const own = getComputedStyle(canvasElement.querySelector("[data-case='do-app']") as HTMLElement);
    await expect(own.marginTop).toBe("0px");
    await expect(own.paddingTop).toBe("16px");
  }
};

// Uma regra de foco do app em `base`, como `:focus-visible { @apply ring-2 ring-offset-2 }`, grava as mesmas variáveis --tw-*
// que desenham o anel da biblioteca. O dos campos, das abas e da alça do slider saía afastado da borda, com uma faixa a mais,
// e o do botão não: agora cada controle fica com o próprio anel. O `<a>` do botão com `href` não ganha um segundo.
export const FocusRuleInBase = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4 p-4";
    // Na primeira aba, as classes do app vêm antes das `ark:` e em várias linhas: o `classList`, com que a biblioteca grava
    // as dela, junta todas com um espaço.
    wrap.innerHTML = `
      <ark-input label="Nome"></ark-input>
      <ark-textarea label="Notas"></ark-textarea>
      <ark-select label="Estado" options='[{"value":"sp","label":"São Paulo"}]'></ark-select>
      <ark-checkbox label="Aceito"></ark-checkbox>
      <ark-slider label="Volume" value="40"></ark-slider>
      <ark-tabs label="Abas" value="a">
        <ark-tab value="a" class="
          mt-1
          font-bold
        ">Um</ark-tab>
        <ark-tab value="b">Dois</ark-tab>
      </ark-tabs>
      <ark-clock value="09:30"></ark-clock>
      <ark-button variant="outline">Salvar</ark-button>
      <ark-button href="#abrir" variant="outline">Abrir</ark-button>
      <button type="button" class="rounded-md border p-1 dark:border-white" data-case="do-app">Do app</button>`;
    // O anel entra com uma transição: sem ela o estilo lido logo depois do foco já é o final.
    wrap.style.setProperty("--ark-duration-quick", "0ms");
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const own = wrap.querySelector<HTMLElement>("[data-case='do-app']")!;
    /** Os anéis de um nó: as sombras sem deslocamento nem desfoque que têm largura. */
    const rings = (node: Element): string[] =>
      getComputedStyle(node)
        .boxShadow.split(/,(?![^(]*\))/)
        .filter((shadow) => Number.parseFloat(shadow.match(/0px 0px 0px (\S+)px/)?.[1] ?? "0") > 0)
        .map((shadow) => shadow.trim());
    /** O que se vê com o foco em cada controle da biblioteca. */
    const look = (): string[] => {
      const seen: string[] = [];
      for (const control of wrap.querySelectorAll<HTMLElement>("input, textarea, select, button, a, [tabindex='0']")) {
        if (control === own || control.tabIndex < 0) continue;
        control.focus({ preventScroll: true });
        if (document.activeElement !== control) continue;
        for (const node of wrap.querySelectorAll("*")) {
          for (const ring of rings(node)) seen.push(`${control.localName} > ${node.localName}: ${ring}`);
        }
      }
      return seen;
    };
    await waitFor(() => expect(wrap.querySelector("ark-clock button")).not.toBeNull());
    const before = look();
    for (const name of ["input", "textarea", "select", "ark-button", "ark-tab"]) {
      await expect(
        before.some((line) => line.includes(`> ${name}:`)),
        name
      ).toBe(true);
    }

    // O que o Tailwind v4 gera para o @apply acima.
    const sheet = document.createElement("style");
    sheet.textContent = `@layer base {
      :focus-visible {
        --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
        --tw-ring-offset-width: 2px;
        --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
        --tw-ring-color: rgb(59, 130, 246);
        box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
      }
    }`;
    canvasElement.append(sheet);
    await expect(look()).toEqual(before);
    // O botão do app fica com o afastamento que o app escolheu, também com uma classe `dark:`, que contém `ark:`.
    own.focus({ preventScroll: true });
    await expect(rings(own)).toHaveLength(2);
    own.blur();
  }
};

/** Monta um caso sem framework. O que é do app entra em `own`; o resto dos nós quem cria é a biblioteca. */
function mountCase(node: HydrationNode, own: Set<Element>): Node {
  if (typeof node === "string") return document.createTextNode(node);
  const [name, props = {}, children = []] = node;
  const kebab = (text: string): string => text.replace(/(?!^)[A-Z]/g, "-$&").toLowerCase();
  const el = document.createElement(kebab(name));
  if (!name.startsWith("Ark")) own.add(el);
  for (const [prop, value] of Object.entries(props)) {
    if (typeof value === "object") Object.assign(el, { [prop]: value });
    else if (value !== false) el.setAttribute(kebab(prop), value === true ? "" : String(value));
  }
  el.append(...children.map((child) => mountCase(child, own)));
  return el;
}

/** Conteúdo do app num card: num slot e solto, com os elementos que um app costuma estilizar pela tag. */
const APP_CONTENT: HydrationNode = [
  "ArkCard",
  { heading: "Título" },
  [
    ["button", { slot: "actions", type: "button" }, ["Editar"]],
    ["h3", {}, ["Do app"]],
    ["p", {}, ["Um ", ["a", { href: "#do-app" }, ["link"]]]],
    ["label", {}, ["Campo ", ["input"]]],
    ["ul", {}, [["li", {}, ["Um item"]]]]
  ]
];

// Uma regra do app por elemento em `@layer base`, como `button { @apply px-4 bg-blue-600 }`, mora na mesma camada do
// reset da biblioteca e vence por especificidade: os dias do calendário viravam botões do app. Ela vale no conteúdo do
// app, dentro de um componente também, e para nas peças da biblioteca.
export const ElementRulesInBase = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root = canvasElement.firstElementChild as HTMLElement;
    const own = new Set<Element>();
    const drawn: Record<string, HydrationNode> = {
      ...WITHOUT_CONTENT,
      codeBlockMarks: ["ArkCodeBlock", { code: "a\nb", highlightLines: "2" }]
    };
    for (const [name, node] of Object.entries({ appContent: APP_CONTENT, ...drawn, ...WITH_CONTENT })) {
      const box = document.createElement("div");
      box.dataset.case = name;
      own.add(box);
      box.append(mountCase(node, own));
      root.append(box);
    }
    const sheet = document.createElement("style");
    canvasElement.append(sheet);
    const toastId = toast("Salvo", {
      description: "Tudo certo",
      duration: 0,
      actionLabel: "Desfazer"
    });
    await userEvent.type(
      root.querySelector<HTMLElement>("[data-case='combobox'] input")!,
      "{Control>}a{/Control}plano"
    );
    await structures(root);

    // As peças: os elementos nativos da biblioteca que aparecem. Uma `div` ou um `span` não tem estilo do navegador, o
    // `<time>` é o próprio texto do ark-time, e a `option` quem desenha é o navegador.
    const free = ["div", "span", "time", "option"];
    const pieces = [...root.querySelectorAll<HTMLElement>("*")].filter(
      (el) =>
        !own.has(el) &&
        !el.localName.includes("-") &&
        !el.closest("svg") &&
        !free.includes(el.localName) &&
        !el.matches("[hidden], [type='hidden']")
    );
    const describe = (el: HTMLElement): string =>
      `${el.closest<HTMLElement>("[data-case]")?.dataset.case} ${el.localName}.${el.dataset.ark ?? el.className}`;
    await expect(pieces.length).toBeGreaterThan(250);
    const tags = [...new Set(pieces.map((el) => el.localName))];
    for (const tag of ["button", "input", "select", "textarea", "p", "h2", "li", "td", "mark", "section"])
      await expect(tags).toContain(tag);

    // Toda peça leva a marca que a regra de components.css procura.
    const marked = '[class^="ark:"], [class*=" ark:"], [data-ark-chrome]';
    await expect(pieces.filter((el) => !el.matches(marked)).map(describe)).toEqual([]);

    // Um valor que não passa despercebido para cada coisa que o app escreve, e as variáveis que um `@apply` dele grava.
    sheet.textContent = `@layer base {
      ${tags.join(", ")} {
        --tw-border-style: dashed; --tw-leading: 77px; --tw-outline-style: none; --tw-ring-color: red;
        --tw-ring-inset: inset; --tw-ring-shadow: 0 0 0 3px red; --tw-inset-ring-shadow: inset 0 0 0 3px red;
        --tw-ring-offset-shadow: 0 0 0 5px red; --tw-ring-offset-color: red; --tw-shadow: 0 9px 9px red;
        --tw-inset-shadow: inset 0 9px 9px red; --tw-shadow-color: red;
        --tw-scale-x: 90%; --tw-scale-y: 90%; --tw-translate-x: 9px; --tw-translate-y: 9px;
        display: inline-flex; flex-flow: column wrap; align-items: end; justify-content: end; gap: 9px;
        position: relative; box-sizing: content-box; overflow: scroll; margin: 9px; padding: 9px;
        width: 123px; min-width: 99px; max-width: 234px; height: 87px; min-height: 77px; max-height: 99px;
        border: 3px dashed rgb(9, 8, 7); border-radius: 9px; background: rgb(1, 2, 3) linear-gradient(red, red);
        box-shadow: 0 9px 9px red; opacity: 0.5; filter: blur(1px); outline: 3px dotted red; outline-offset: 9px;
        rotate: 3deg; scale: 0.9; translate: 9px 9px; transform: skew(3deg); list-style: square; table-layout: fixed;
        font: italic 800 31px/77px monospace; color: rgb(4, 5, 6); letter-spacing: 5px; text-align: right;
        text-decoration: underline; text-indent: 9px; text-shadow: 0 1px red; text-transform: uppercase;
        vertical-align: top; white-space: pre;
      }
      h1, h2, h3, h4, h5, h6 { font-family: unset; letter-spacing: unset; text-transform: unset; }
    }`;
    const rules = (sheet.sheet as CSSStyleSheet).cssRules[0] as CSSLayerBlockRule;
    const props = [...(rules.cssRules[0] as CSSStyleRule).style];
    await expect(props.length).toBeGreaterThan(80);
    /** O estilo de cada peça. O tamanho de uma que envolve o conteúdo do app acompanha o dele. */
    const look = (): string[] =>
      pieces.flatMap((el) => {
        const style = getComputedStyle(el);
        const alone = (el.closest<HTMLElement>("[data-case]")?.dataset.case ?? "") in drawn;
        return props
          .filter((prop) => alone || !["width", "height"].includes(prop))
          .map((prop) => `${describe(el)} ${prop}: ${style.getPropertyValue(prop)}`);
      });
    const withRules = look();
    // O conteúdo do app segue com as regras dele, num slot também.
    const mine = [...own].filter((el) => tags.includes(el.localName));
    await expect(new Set(mine.map((el) => el.localName))).toEqual(
      new Set(["button", "h3", "p", "a", "label", "input", "ul", "li"])
    );
    for (const el of mine) {
      const { color, borderTopWidth } = getComputedStyle(el);
      await expect(`${el.localName} ${color} ${borderTopWidth}`).toBe(`${el.localName} rgb(4, 5, 6) 3px`);
    }
    sheet.disabled = true;
    const without = look();
    await expect(withRules.filter((line, index) => line !== without[index])).toEqual([]);

    toast.dismiss(toastId);
    root.replaceChildren();
    sheet.remove();
  }
};

// O que o app escolhe para a página inteira continua chegando às peças a partir da `base`: o cursor, a transição e a
// letra dos títulos. O resto chega por uma regra em `@layer components` ou fora de camada. E um `outline: none` nos
// botões, que num app costuma vir com um anel no lugar, não deixa sem indicador de foco uma peça que usa o do
// navegador.
export const RulesThatReachTheParts = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <ark-card heading="Título">Corpo</ark-card>
      <ark-calendar value="2026-12-25"></ark-calendar>
      <ark-carousel><div>Um</div><div>Dois</div></ark-carousel>`;
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const part = (name: string) => canvasElement.querySelector<HTMLElement>(`[data-ark="${name}"]`)!;
    await waitFor(() => expect(part("carousel-dot-0")).not.toBeNull());
    const sheet = document.createElement("style");
    canvasElement.append(sheet);
    const [day, previous, heading] = ["calendar-day", "calendar-prev", "card-heading"].map((name) =>
      getComputedStyle(part(name))
    );

    sheet.textContent = `@layer base {
      button { cursor: pointer; transition: opacity 3s; padding: 9px; }
      h2 { font-family: Georgia, serif; font-weight: 900; letter-spacing: 3px; text-transform: uppercase; }
    }`;
    await expect([day.cursor, previous.transitionDuration, day.paddingTop]).toEqual(["pointer", "3s", "0px"]);
    await expect([heading.fontFamily, heading.letterSpacing, heading.textTransform, heading.fontWeight]).toEqual([
      "Georgia, serif",
      "3px",
      "uppercase",
      "600"
    ]);

    sheet.textContent = "@layer components { button { padding: 9px } }";
    await expect(day.paddingTop).toBe("9px");
    sheet.textContent = '[data-ark="calendar-day"] { padding: 9px }';
    await expect(day.paddingTop).toBe("9px");

    sheet.textContent = "@layer base { button { outline: none } }";
    part("carousel-dot-0").focus({ preventScroll: true });
    await expect(getComputedStyle(part("carousel-dot-0")).outlineStyle).toBe("auto");
    part("carousel-dot-0").blur();
    sheet.remove();
  }
};
