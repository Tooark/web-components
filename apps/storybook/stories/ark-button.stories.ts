import type { ArkButtonStyleOptions, ArkButtonType, ArkIntent, ArkRounded, ArkSize, ArkTheme } from "@tooark/core";
import type { ArkButton } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { colorContrast } from "./contrast";

const meta = {
  title: "Core/ArkButton",
  parameters: {
    docs: {
      description: {
        component:
          'Botão: o PRÓPRIO host é o controle (`role="button"`, foco, teclado, participação no formulário por ElementInternals) e os filhos ficam onde estão. `variant` (`solid`, `outline`, `ghost`, `soft` ou um intent), `intent`, `size`, `rounded`, `loading`, `icon-only`, `full-width`, `disabled` e `soft-disabled`, `type` (`submit` é o botão padrão do formulário no Enter), `href`/`target`/`download` (vira um link com `ark-navigate` cancelável), `status` com `status-label` anunciado.'
      }
    }
  },
  argTypes: withDocs("ark-button", {
    variant: {
      control: "select",
      options: [
        "solid",
        "outline",
        "ghost",
        "soft",
        "primary",
        "secondary",
        "success",
        "warning",
        "danger",
        "info",
        "neutral"
      ]
    },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    rounded: { control: "inline-radio", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
    disabled: { control: "boolean" },
    loading: { control: "boolean" },
    iconOnly: { control: "boolean" },
    fullWidth: { control: "boolean" },
    href: { control: "text" },
    type: { control: "radio", options: ["button", "submit", "reset"] },
    color: { control: "color" },
    textColor: { control: "color" },
    label: { control: "text" }
  }),
  args: {
    variant: "solid",
    intent: "primary",
    theme: "auto",
    size: "md",
    rounded: "md",
    disabled: false,
    loading: false,
    iconOnly: false,
    fullWidth: false,
    href: "",
    type: "button",
    color: "",
    textColor: "",
    label: "Ação principal"
  }
};

export default meta;

type StoryArgs = {
  variant: NonNullable<ArkButtonStyleOptions["variant"]>;
  intent: NonNullable<ArkButtonStyleOptions["intent"]>;
  theme: NonNullable<ArkButtonStyleOptions["theme"]>;
  size: ArkSize;
  rounded: ArkRounded;
  disabled: boolean;
  loading: boolean;
  iconOnly: boolean;
  fullWidth: boolean;
  href: string;
  type: ArkButtonType;
  color: string;
  textColor: string;
  label: string;
};

export const Playground = {
  render: ({
    variant,
    intent,
    theme,
    size,
    rounded,
    disabled,
    loading,
    iconOnly,
    fullWidth,
    href,
    type,
    color,
    textColor,
    label
  }: StoryArgs) => {
    const element = document.createElement("ark-button");
    element.setAttribute("variant", variant);
    element.setAttribute("intent", intent);
    element.setAttribute("theme", theme);
    element.setAttribute("size", size);
    element.setAttribute("rounded", rounded);
    element.setAttribute("type", type);
    if (color) element.setAttribute("color", color);
    if (textColor) element.setAttribute("text-color", textColor);
    if (href) element.setAttribute("href", href);

    if (disabled) element.setAttribute("disabled", "");
    if (loading) element.setAttribute("loading", "");
    if (iconOnly) element.setAttribute("icon-only", "");
    if (fullWidth) element.setAttribute("full-width", "");

    element.textContent = label;
    return element;
  }
};

export const Variants = {
  args: {
    theme: "light",
    disabled: false
  },
  // Aplica o theme dos args: sem ele o host fica em color-scheme "light dark" e segue o sistema,
  // e num SO escuro os tokens resolvem o lado dark sobre o canvas claro do Storybook.
  render: ({ theme, disabled }: Pick<StoryArgs, "theme" | "disabled">) => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexWrap = "wrap";
    wrap.style.gap = "12px";

    ["primary", "secondary", "success", "warning", "danger", "info", "neutral", "outline", "ghost", "soft"].forEach(
      (v) => {
        const el = document.createElement("ark-button");
        el.setAttribute("variant", v);
        el.setAttribute("theme", theme);
        if (disabled) el.setAttribute("disabled", "");
        el.textContent = v;
        wrap.appendChild(el);
      }
    );

    return wrap;
  },
  // Um intent como variant vira solid nessa cor (neutral inclusive); um `intent` explícito ainda vence.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // secondary sólido é a superfície com borda, não uma cor própria.
    const solid: Record<string, string> = {
      primary: "ark:bg-primary",
      secondary: "ark:bg-surface",
      success: "ark:bg-success",
      warning: "ark:bg-warning",
      danger: "ark:bg-danger",
      info: "ark:bg-info",
      neutral: "ark:bg-neutral"
    };
    for (const [intent, bg] of Object.entries(solid)) {
      const el = Array.from(canvasElement.querySelectorAll("ark-button")).find((b) => b.textContent === intent)!;
      await expect(el.classList.contains(bg)).toBe(true);
    }
    const override = canvasElement.querySelector('ark-button[variant="danger"]') as HTMLElement;
    override.setAttribute("intent", "success");
    await expect(override.classList.contains("ark:bg-success")).toBe(true);
    override.removeAttribute("intent");
  }
};

export const IntentsDark = {
  args: {
    variant: "solid",
    theme: "dark"
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexWrap = "wrap";
    wrap.style.gap = "12px";
    wrap.style.padding = "16px";
    wrap.style.borderRadius = "12px";
    wrap.style.background = "#0f172a";

    ["primary", "secondary", "success", "warning", "danger", "info", "neutral"].forEach((intent) => {
      const el = document.createElement("ark-button");
      el.setAttribute("variant", "solid");
      el.setAttribute("intent", intent);
      el.setAttribute("theme", "dark");
      el.textContent = intent;
      wrap.appendChild(el);
    });

    return wrap;
  }
};

export const Soft = {
  // Fundo suave com o texto do intent: o contraste dos sete intents nos dois temas é o que o axe confere aqui.
  parameters: { a11y: { test: "error" } },
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "12px";

    (["light", "dark"] as const).forEach((theme) => {
      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.flexWrap = "wrap";
      row.style.gap = "12px";
      row.style.padding = "16px";
      row.style.borderRadius = "12px";
      row.style.background = theme === "dark" ? "#0f172a" : "#ffffff";
      ["primary", "secondary", "success", "warning", "danger", "info", "neutral"].forEach((intent) => {
        const el = document.createElement("ark-button");
        el.setAttribute("variant", "soft");
        el.setAttribute("intent", intent);
        el.setAttribute("theme", theme);
        el.textContent = intent;
        row.appendChild(el);
      });
      wrap.appendChild(row);
    });

    return wrap;
  },
  // Soft é o fundo -soft com o texto -soft-fg; a borda existe transparente no repouso (aparece no hover), então a
  // caixa tem o mesmo tamanho das outras variantes e não se mexe ao passar o ponteiro.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const soft = canvasElement.querySelector('ark-button[intent="primary"]') as HTMLElement;
    await expect(soft.classList.contains("ark:bg-primary-soft")).toBe(true);
    await expect(soft.classList.contains("ark:text-primary-soft-fg")).toBe(true);
    await expect(soft.classList.contains("ark:hover:border-primary-border")).toBe(true);
    const style = getComputedStyle(soft);
    await expect(style.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    await expect(style.borderTopWidth).toBe("1px");
    await expect(style.borderTopColor).toBe("rgba(0, 0, 0, 0)");

    const height = soft.getBoundingClientRect().height;
    for (const variant of ["solid", "outline", "ghost"]) {
      soft.setAttribute("variant", variant);
      await expect(soft.getBoundingClientRect().height).toBe(height);
    }
    soft.setAttribute("variant", "soft");

    // Um intent como variant continua sólido, e o intent explícito escolhe a cor do soft.
    const danger = canvasElement.querySelector('ark-button[intent="danger"]') as HTMLElement;
    await expect(danger.classList.contains("ark:bg-danger-soft")).toBe(true);
    await expect(danger.classList.contains("ark:bg-danger")).toBe(false);
  }
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "16px";

    (["xs", "sm", "md", "lg", "xl"] as ArkSize[]).forEach((size) => {
      const row = document.createElement("div");
      row.dataset.size = size;
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.gap = "12px";

      const button = document.createElement("ark-button");
      button.setAttribute("size", size);
      button.textContent = `Botão ${size}`;

      const iconOnly = document.createElement("ark-button");
      iconOnly.setAttribute("size", size);
      iconOnly.setAttribute("icon-only", "");
      iconOnly.setAttribute("rounded", "full");
      iconOnly.setAttribute("aria-label", `Ícone ${size}`);
      iconOnly.textContent = "+";

      row.append(button, iconOnly);
      wrap.appendChild(row);
    });

    return wrap;
  },
  // A altura vem do token --ark-size-* (min-height); o botão só de ícone também é quadrado.
  // O alinhamento com os outros controles do mesmo size fica em alignment.stories.ts.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const heights: Record<ArkSize, number> = { xs: 24, sm: 28, md: 36, lg: 44, xl: 52 };

    for (const [size, height] of Object.entries(heights) as [ArkSize, number][]) {
      const row = canvasElement.querySelector<HTMLElement>(`[data-size="${size}"]`);
      if (!row) throw new Error(`linha ${size} não encontrada`);

      const controls = [
        row.querySelector<HTMLElement>("ark-button:not([icon-only])"),
        row.querySelector<HTMLElement>("ark-button[icon-only]")
      ];

      for (const control of controls) {
        expect(control).not.toBeNull();
        expect(Math.round((control as HTMLElement).getBoundingClientRect().height)).toBe(height);
      }

      const circle = row.querySelector<HTMLElement>("ark-button[icon-only]") as HTMLElement;
      expect(Math.round(circle.getBoundingClientRect().width)).toBe(height);
    }
  }
};

export const Rounded = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexWrap = "wrap";
    wrap.style.alignItems = "center";
    wrap.style.gap = "12px";

    ["none", "xs", "sm", "md", "lg", "xl", "full"].forEach((rounded) => {
      const el = document.createElement("ark-button");
      el.setAttribute("rounded", rounded);
      el.textContent = rounded;
      wrap.appendChild(el);
    });

    return wrap;
  }
};

export const IconOnlyCircle = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "12px";

    [
      { intent: "success", icon: "✓" },
      { intent: "danger", icon: "✕" },
      { intent: "info", icon: "i" },
      { intent: "primary", icon: "+" }
    ].forEach(({ intent, icon }) => {
      const el = document.createElement("ark-button");
      el.setAttribute("icon-only", "");
      el.setAttribute("rounded", "full");
      el.setAttribute("intent", intent);
      el.setAttribute("aria-label", intent);
      const span = document.createElement("span");
      span.style.width = "1.25em";
      span.style.textAlign = "center";
      span.textContent = icon;
      el.appendChild(span);
      wrap.appendChild(el);
    });

    return wrap;
  }
};

export const Loading = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "12px";

    ["solid", "outline", "ghost", "soft"].forEach((variant) => {
      const el = document.createElement("ark-button");
      el.setAttribute("variant", variant);
      el.setAttribute("loading", "");
      el.textContent = "Salvando...";
      wrap.appendChild(el);
    });

    return wrap;
  }
};

export const FullWidth = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.width = "360px";
    wrap.style.display = "grid";
    wrap.style.gap = "8px";

    const solid = document.createElement("ark-button");
    solid.setAttribute("full-width", "");
    solid.textContent = "Continuar";
    wrap.appendChild(solid);

    const outline = document.createElement("ark-button");
    outline.setAttribute("full-width", "");
    outline.setAttribute("variant", "outline");
    outline.textContent = "Cancelar";
    wrap.appendChild(outline);

    return wrap;
  }
};

export const AsLink = {
  render: () => {
    const el = document.createElement("ark-button");
    el.setAttribute("href", "https://github.com/tooark");
    el.setAttribute("target", "_blank");
    el.setAttribute("variant", "outline");
    el.textContent = "Abrir no GitHub";
    return el;
  }
};

export const CustomColors = {
  args: {
    variant: "solid",
    color: "#7c3aed",
    textColor: "#ffffff",
    label: "Custom color"
  },
  render: Playground.render
};

// O `style` do host é do app: o botão só escreve ali as cores dos próprios `color` e `text-color`, que vencem enquanto
// existem. Limpar as três a cada desenho apagava as do app, e o React e o Vue não as escrevem de novo.
export const InlineColorsStay = {
  render: () => {
    const el = document.createElement("ark-button");
    el.style.cssText = "background-color: rgb(88, 28, 135); border-color: rgb(250, 204, 21); color: rgb(254, 249, 195)";
    el.textContent = "Cores do app";
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector<HTMLElement>("ark-button")!;
    const colors = (): string[] =>
      ["background-color", "border-color", "color"].map((name) => host.style.getPropertyValue(name));
    const fromApp = ["rgb(88, 28, 135)", "rgb(250, 204, 21)", "rgb(254, 249, 195)"];
    await expect(colors()).toEqual(fromApp);
    host.setAttribute("size", "lg");
    host.setAttribute("loading", "");
    host.removeAttribute("loading");
    await expect(colors()).toEqual(fromApp);

    host.setAttribute("color", "#7c3aed");
    await expect(colors()).toEqual(["rgb(124, 58, 237)", "rgb(124, 58, 237)", "rgb(255, 255, 255)"]);
    host.removeAttribute("color");
    await expect(colors()).toEqual(fromApp);

    // O app troca a própria cor com o atributo presente: é a nova que fica quando o atributo sai.
    host.setAttribute("color", "#7c3aed");
    host.style.backgroundColor = "rgb(6, 78, 59)";
    host.removeAttribute("color");
    await expect(colors()).toEqual(["rgb(6, 78, 59)", ...fromApp.slice(1)]);
  }
};

// No botão pintado o foco é um contorno afastado, com o fundo da página no vão: colado, o anel tem no tema escuro a cor
// do próprio botão em quatro intents, e não se notava. O `secondary` sólido é a superfície com borda, e segue com o anel.
export const FocusOnSolidButtons = {
  render: () => {
    const wrap = document.createElement("div");
    for (const theme of ["light", "dark"] as ArkTheme[]) {
      const box = document.createElement("div");
      box.style.colorScheme = theme;
      box.style.background = "var(--ark-color-surface)";
      box.className = "flex flex-wrap gap-4 p-4";
      for (const intent of ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as ArkIntent[]) {
        for (const href of ["", "#pedido"]) {
          const el = document.createElement("ark-button");
          el.setAttribute("theme", theme);
          el.setAttribute("intent", intent);
          if (href) el.setAttribute("href", href);
          el.textContent = href ? "Abrir" : "Salvar";
          box.appendChild(el);
        }
      }
      wrap.appendChild(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Um Tab de verdade liga a modalidade de teclado, que o `:focus-visible` pede.
    await userEvent.tab();
    const wrong: string[] = [];
    for (const host of Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-button"))) {
      host.style.transition = "none";
      (host.querySelector("a") ?? host).focus();
      const style = getComputedStyle(host);
      const drawn = `${style.outlineStyle} ${style.outlineWidth} ${style.outlineOffset}`;
      const ratio = colorContrast(style.outlineColor, host.parentElement!);
      const ok =
        host.getAttribute("intent") === "secondary"
          ? style.outlineStyle === "none" && style.boxShadow.includes("0px 0px 0px 2px")
          : drawn === "solid 2px 2px" && ratio >= 3;
      if (!ok) {
        const of = (name: string): string | null => host.getAttribute(name);
        wrong.push(`${of("theme")} ${of("intent")} ${of("href") ?? "botão"}: ${drawn}, ${ratio.toFixed(2)}`);
      }
    }
    await expect(wrong).toEqual([]);
  }
};

export const HostIsTheControl = {
  render: () => {
    const el = document.createElement("ark-button");
    el.setAttribute("testid", "salvar");
    el.textContent = "Salvar";
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const host = canvasElement.querySelector<HTMLElement>("ark-button")!;

    // O host é o botão acessível: role, foco e hook de teste no próprio elemento.
    const control = canvas.getByRole("button", { name: "Salvar" });
    await expect(control).toBe(host);
    await expect(host).toHaveAttribute("data-testid", "salvar");
    await expect(host).toHaveAttribute("tabindex", "0");

    let clicks = 0;
    host.addEventListener("click", () => clicks++);
    await userEvent.click(host);
    host.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(clicks).toBe(3);
  }
};

// Quem descreve um botão grava a descrição no host, como o `ark-tooltip` em volta dele. Com `href` o foco é do link de
// dentro, e é nele que o leitor de tela a procura.
export const LinkDescription = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col items-start gap-3";
    const link = (text: string): HTMLElement => {
      const el = document.createElement("ark-button");
      el.setAttribute("href", "#relatorio");
      el.textContent = text;
      return el;
    };
    const tooltip = document.createElement("ark-tooltip");
    tooltip.setAttribute("content", "Com os dados de junho");
    tooltip.appendChild(link("Abrir relatório"));
    const note = document.createElement("p");
    note.id = "botao-link-nota";
    note.textContent = "Um PDF de 2 MB.";
    const described = link("Baixar relatório");
    described.setAttribute("aria-describedby", note.id);
    wrap.append(tooltip, described, note);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const open = canvas.getByRole("link", { name: "Abrir relatório" });
    await waitFor(() => expect(open).toHaveAccessibleDescription("Com os dados de junho"));
    const download = canvas.getByRole("link", { name: "Baixar relatório" });
    await expect(download).toHaveAccessibleDescription("Um PDF de 2 MB.");
    download.closest("ark-button")!.removeAttribute("aria-describedby");
    await expect(download).not.toHaveAttribute("aria-describedby");
  }
};

export const FrameworkProperties = {
  parameters: {
    docs: {
      description: {
        story:
          'O React 19 escreve propriedades nos custom elements quando o accessor existe, e os wrappers passam `""` para atributo presente. Os setters booleanos aceitam `""` como ligado e `"false"` como desligado.'
      }
    }
  },
  render: () => {
    const el = document.createElement("ark-button");
    el.textContent = "Salvar";
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector<ArkButton>("ark-button")!;

    host.disabled = "" as unknown as boolean;
    await expect(host).toHaveAttribute("disabled");
    host.disabled = "false" as unknown as boolean;
    await expect(host).not.toHaveAttribute("disabled");

    host.loading = "" as unknown as boolean;
    await expect(host).toHaveAttribute("loading");
    host.loading = false;
    await expect(host).not.toHaveAttribute("loading");
    host.loading = "true" as unknown as boolean;
    await expect(host).toHaveAttribute("loading");
    host.loading = null as unknown as boolean;
    await expect(host).not.toHaveAttribute("loading");
  }
};

export const ChildrenStayInHost = {
  render: () => {
    const el = document.createElement("ark-button");
    el.setAttribute("loading", "");
    el.appendChild(document.createTextNode("Enviando"));
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector<HTMLElement>("ark-button")!;
    const text = Array.from(host.childNodes).find((node) => node.nodeType === Node.TEXT_NODE)!;

    // Simula o que React/Vue fazem ao reconciliar filhos: inserir antes de um
    // nó existente e remover nós. Como o componente não move os filhos do
    // usuário, as referências continuam válidas e nada lança.
    const icon = document.createElement("span");
    icon.textContent = "✓";
    host.insertBefore(icon, text);
    host.removeChild(text);
    host.appendChild(document.createTextNode("Enviado"));

    await expect(host.textContent).toContain("✓");
    await expect(host.textContent).toContain("Enviado");
    await expect(host.querySelector('[data-ark="button-spinner"]')).not.toBeNull();

    host.removeAttribute("loading");
    await expect(host.querySelector('[data-ark="button-spinner"]')).toBeNull();
  }
};

export const SubmitsForm = {
  render: () => {
    const form = document.createElement("form");
    form.className = "flex items-center gap-2";
    const input = document.createElement("input");
    input.name = "q";
    input.className = "rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900";
    input.setAttribute("aria-label", "Busca");
    input.value = "tooark";
    form.appendChild(input);

    const el = document.createElement("ark-button");
    el.setAttribute("type", "submit");
    el.textContent = "Enviar";
    form.appendChild(el);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form")!;
    const submits: string[] = [];
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits.push(new FormData(form).get("q") as string);
    });

    await userEvent.click(within(canvasElement).getByRole("button", { name: "Enviar" }));
    await waitFor(() => expect(submits).toEqual(["tooark"]));
  }
};

// Espera o setTimeout do handleClick, que adia o requestSubmit() para depois dos listeners do click.
// `form` associa o botão a um formulário de fora dele, como no `<button form>` nativo. A propriedade tem setter: o
// React 19 atribui a prop como propriedade, e só com o getter a atribuição lançava e desmontava a árvore.
export const FormAttribute = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-center gap-3";
    const form = document.createElement("form");
    form.id = "ark-button-form-attribute";
    const field = document.createElement("ark-input");
    field.setAttribute("name", "nome");
    field.setAttribute("aria-label", "Nome");
    field.setAttribute("value", "Ana");
    form.appendChild(field);
    const button = document.createElement("ark-button");
    button.setAttribute("type", "submit");
    button.setAttribute("form", form.id);
    button.textContent = "Salvar (fora do form)";
    wrap.append(form, button);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const button = canvasElement.querySelector("ark-button[type='submit']") as ArkButton;
    let submits = 0;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits++;
    });

    await expect(button.form === form).toBe(true);
    await userEvent.click(button);
    await expect(submits).toBe(1);

    button.form = null;
    await expect(button).not.toHaveAttribute("form");
    await expect(button.form).toBe(null);
    await userEvent.click(button);
    await expect(submits).toBe(1);

    button.form = form.id;
    await expect(button).toHaveAttribute("form", form.id);
    await expect(button.form === form).toBe(true);
    await userEvent.click(button);
    await expect(submits).toBe(2);
  }
};

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 30));

export const EnterSubmitsForm = {
  parameters: {
    docs: {
      description: {
        story:
          'Formulário de login: dois campos de texto e nenhum submit nativo, onde o navegador sozinho não envia no Enter (um elemento form-associated nunca é o botão padrão). O primeiro `ark-button` com `type="submit"` faz esse papel: Enter em qualquer campo de texto do formulário o clica, com validação e o `submit` do formulário.'
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "flex w-80 flex-col gap-3";

    const user = document.createElement("ark-input");
    user.setAttribute("label", "E-mail");
    user.setAttribute("name", "user");
    user.setAttribute("type", "email");
    form.appendChild(user);

    const pass = document.createElement("ark-input");
    pass.setAttribute("label", "Senha");
    pass.setAttribute("name", "pass");
    pass.setAttribute("type", "password");
    pass.setAttribute("reveal", "");
    form.appendChild(pass);

    const el = document.createElement("ark-button");
    el.setAttribute("type", "submit");
    el.textContent = "Entrar";
    form.appendChild(el);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form")!;
    const submits: string[][] = [];
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      submits.push([data.get("user") as string, data.get("pass") as string]);
    });
    const canvas = within(canvasElement);

    await userEvent.type(canvas.getByLabelText("E-mail"), "ana@tooark.com");
    await userEvent.type(canvas.getByLabelText("Senha"), "segredo{Enter}");
    await waitFor(() => expect(submits).toEqual([["ana@tooark.com", "segredo"]]));

    // Enter no primeiro campo também envia, e uma vez só por Enter.
    await userEvent.type(canvas.getByLabelText("E-mail"), "{Enter}");
    await settle();
    await expect(submits).toHaveLength(2);
  }
};

export const EnterSubmitRules = {
  // Cena de teste: o conteúdo só existe durante o play e a tela fica vazia depois dele, então ela fica fora da
  // sidebar e da Docs; a suíte continua rodando.
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          'Regras do Enter, as do botão padrão nativo: um submit nativo no formulário fica com o Enter, um `ark-button` padrão desabilitado ou em `loading` bloqueia o envio, o Enter que o app ou um componente já cancelou fica com eles, `textarea` quebra linha, composição de IME e Ctrl/Alt/Meta+Enter não enviam, e `form="id"` num campo fora do `<form>` vale.'
      }
    }
  },
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Um formulário isolado por caso: campos nativos, botões de submit e a contagem de envios.
    const setup = (fields = 2): { form: HTMLFormElement; inputs: HTMLInputElement[]; count: () => number } => {
      const form = document.createElement("form");
      const inputs = Array.from({ length: fields }, (_, index) => {
        const input = document.createElement("input");
        input.name = `campo${index}`;
        input.setAttribute("aria-label", `Campo ${index}`);
        form.appendChild(input);
        return input;
      });
      let submits = 0;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        submits++;
      });
      canvasElement.appendChild(form);
      return { form, inputs, count: () => submits };
    };
    const submitButton = (form: HTMLFormElement, type = "submit"): ArkButton => {
      const el = document.createElement("ark-button");
      el.setAttribute("type", type);
      el.textContent = "Enviar";
      form.appendChild(el);
      return el;
    };
    // KeyboardEvent feito à mão: o retorno de dispatchEvent diz se o Enter foi cancelado.
    const enter = (target: Element, init: KeyboardEventInit = {}): KeyboardEvent => {
      const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
        composed: true,
        ...init
      });
      target.dispatchEvent(event);
      return event;
    };

    // Dois campos: o Enter é cancelado (para o navegador não agir junto) e vira o click no botão.
    const login = setup();
    const loginButton = submitButton(login.form);
    let clicks = 0;
    loginButton.addEventListener("click", () => clicks++);
    await expect(enter(login.inputs[1]).defaultPrevented).toBe(true);
    await settle();
    await expect(clicks).toBe(1);
    await expect(login.count()).toBe(1);

    // Um campo só: o navegador submeteria sozinho; o preventDefault evita o envio duplo.
    const single = setup(1);
    submitButton(single.form);
    await expect(enter(single.inputs[0]).defaultPrevented).toBe(true);
    await settle();
    await expect(single.count()).toBe(1);

    // Com dois ark-button de submit, só o primeiro é clicado.
    const pair = setup();
    submitButton(pair.form);
    const second = submitButton(pair.form);
    let secondClicks = 0;
    second.addEventListener("click", () => secondClicks++);
    enter(pair.inputs[0]);
    await settle();
    await expect(pair.count()).toBe(1);
    await expect(secondClicks).toBe(0);

    // Um submit nativo, mesmo depois do ark-button, é o botão padrão do navegador: o Enter fica com ele.
    const native = setup();
    const nativeArk = submitButton(native.form);
    const nativeButton = document.createElement("button");
    nativeButton.type = "submit";
    nativeButton.textContent = "Nativo";
    native.form.appendChild(nativeButton);
    let nativeArkClicks = 0;
    nativeArk.addEventListener("click", () => nativeArkClicks++);
    await expect(enter(native.inputs[0]).defaultPrevented).toBe(false);
    await settle();
    await expect(nativeArkClicks).toBe(0);

    // Botão padrão desabilitado ou carregando: o Enter é cancelado e nada é enviado.
    for (const state of ["disabled", "loading"]) {
      const blocked = setup();
      submitButton(blocked.form).setAttribute(state, "");
      await expect(enter(blocked.inputs[0]).defaultPrevented).toBe(true);
      await settle();
      await expect(blocked.count()).toBe(0);
    }

    // O app cancela o click do botão: o Enter passa pelo mesmo caminho e também não envia.
    const cancelled = setup();
    submitButton(cancelled.form).addEventListener("click", (event) => event.preventDefault());
    enter(cancelled.inputs[0]);
    await settle();
    await expect(cancelled.count()).toBe(0);

    // Enter já cancelado pelo app (ou por um componente, como o ark-kv-editor) fica com quem o cancelou.
    const consumed = setup();
    submitButton(consumed.form);
    consumed.inputs[0].addEventListener("keydown", (event) => event.preventDefault());
    enter(consumed.inputs[0]);
    await settle();
    await expect(consumed.count()).toBe(0);

    // Composição de IME, modificadores, textarea, checkbox e formulário sem ark-button de submit: nada acontece.
    const ignored = setup();
    submitButton(ignored.form);
    const area = document.createElement("textarea");
    area.setAttribute("aria-label", "Notas");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.setAttribute("aria-label", "Lembrar");
    ignored.form.append(area, check);
    await expect(enter(ignored.inputs[0], { isComposing: true }).defaultPrevented).toBe(false);
    await expect(enter(ignored.inputs[0], { ctrlKey: true }).defaultPrevented).toBe(false);
    await expect(enter(area).defaultPrevented).toBe(false);
    await expect(enter(check).defaultPrevented).toBe(false);
    const plain = setup();
    submitButton(plain.form, "button");
    await expect(enter(plain.inputs[0]).defaultPrevented).toBe(false);
    await settle();
    await expect(ignored.count()).toBe(0);
    await expect(plain.count()).toBe(0);

    // Campo fora do <form>, ligado por form="id": envia o formulário dele.
    const owner = setup(0);
    owner.form.id = "ark-button-enter-owner";
    submitButton(owner.form);
    const outside = document.createElement("input");
    outside.setAttribute("form", owner.form.id);
    outside.setAttribute("aria-label", "Fora");
    canvasElement.appendChild(outside);
    await expect(enter(outside).defaultPrevented).toBe(true);
    await settle();
    await expect(owner.count()).toBe(1);
  }
};

export const LinkIsFocusable = {
  render: AsLink.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector<HTMLElement>("ark-button")!;
    const link = within(canvasElement).getByRole("link", { name: "Abrir no GitHub" });

    await expect(link).toHaveAttribute("href", "https://github.com/tooark");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(host).not.toHaveAttribute("role");

    host.setAttribute("disabled", "");
    await expect(link).not.toHaveAttribute("href");
    await expect(link).toHaveAttribute("aria-disabled", "true");
  }
};

export const Status = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "12px";

    for (const [status, label, variant, loading] of [
      ["success", "Salvo", "solid", false],
      ["error", "Falhou", "outline", false],
      ["success", "Carregando vence", "ghost", true]
    ] as [string, string, string, boolean][]) {
      const el = document.createElement("ark-button");
      el.setAttribute("variant", variant);
      el.setAttribute("status", status);
      el.setAttribute("status-label", label);
      if (loading) el.setAttribute("loading", "");
      el.textContent = label;
      wrap.appendChild(el);
    }
    return wrap;
  }
};

// Um botão que já nasce com `status` não é anunciado: nada acabou de acontecer. Os atributos iniciais também chegam com
// ele já na página, lidos do `innerHTML` ou gravados logo depois de inserir, como faz o Angular.
export const StatusAtMountIsSilent = {
  tags: ["!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const box = canvasElement.firstElementChild as HTMLElement;
    const announced = (): Array<string | null> =>
      Array.from(document.querySelectorAll('[data-ark^="announcer-"]'), (region) => region.textContent);
    // O texto de um anúncio chega à região 50 ms depois.
    const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 150));

    box.innerHTML = '<ark-button status="success" status-label="Pedido salvo">Salvar</ark-button>';
    await settle();
    await expect(announced()).not.toContain("Pedido salvo");

    const inserted = document.createElement("ark-button");
    inserted.textContent = "Enviar";
    box.appendChild(inserted);
    inserted.setAttribute("status", "success");
    inserted.setAttribute("status-label", "Pedido enviado");
    await settle();
    await expect(announced()).not.toContain("Pedido enviado");

    // A troca feita depois é um resultado novo, nos dois.
    for (const [button, label] of [
      [box.firstElementChild as HTMLElement, "Falha ao salvar o pedido"],
      [inserted, "Falha ao enviar o pedido"]
    ] as [HTMLElement, string][]) {
      button.setAttribute("status", "error");
      button.setAttribute("status-label", label);
      await waitFor(() => expect(announced()).toContain(label));
    }
  }
};

export const StatusAnnounces = {
  render: () => {
    const el = document.createElement("ark-button");
    el.textContent = "Enviar";
    return el;
  },
  // success/error trocam o glifo (com fade-in) e anunciam status-label pela live region única do core; loading
  // vence o status; nada de live region dentro do host, cujo nome acessível continua "Enviar".
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-button")!;
    const icon = (): Element | null => host.querySelector('[data-ark="button-status-icon"]');
    const region = (politeness: string): HTMLElement | null =>
      document.querySelector<HTMLElement>(`[data-ark="announcer-${politeness}"]`);

    expect(icon()).toBeNull();
    host.setAttribute("status-label", "Requisição enviada");
    host.setAttribute("status", "success");
    expect(icon()).not.toBeNull();
    await expect(icon()).toHaveAttribute("aria-hidden", "true");
    expect(icon()?.querySelector("svg")?.classList.contains("ark-animate-fade-in")).toBe(true);
    expect(host.firstElementChild).toBe(icon());
    await waitFor(() => expect(region("polite")?.textContent).toBe("Requisição enviada"));
    expect(host.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull();
    expect(host.textContent?.trim()).toBe("Enviar");

    // Ordem do React (status antes de status-label na mesma passada): o anúncio lê o rótulo novo; erro é assertive.
    const successIcon = icon();
    host.setAttribute("status", "error");
    host.setAttribute("status-label", "Falha ao enviar");
    expect(icon()).not.toBe(successIcon);
    await waitFor(() => expect(region("assertive")?.textContent).toBe("Falha ao enviar"));

    host.setAttribute("loading", "");
    expect(icon()).toBeNull();
    expect(host.querySelector('[data-ark="button-spinner"]')).not.toBeNull();
    host.removeAttribute("loading");
    expect(icon()).not.toBeNull();

    // O app limpa o status; o botão só mostra.
    host.removeAttribute("status");
    expect(icon()).toBeNull();
  }
};

export const LinkNavigateAndDownload = {
  parameters: {
    docs: {
      description: {
        story:
          'Com `href`, um clique simples emite `ark-navigate` (cancelável, `detail: { href, value }`) antes de o navegador seguir o link: um app SPA chama `preventDefault()` e roteia. Clique com Ctrl/Cmd/Shift/Alt, outro botão do mouse, `target="_blank"` e `download` ficam com o navegador, sem evento; um clique já cancelado também. `download` passa ao `<a>`: vazio usa o nome da URL, com valor define o nome do arquivo (para conteúdo gerado, `href` de um `blob:` URL).'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.gap = "12px";
    const make = (id: string, attrs: Record<string, string>, text: string) => {
      const el = document.createElement("ark-button");
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      el.dataset.case = id;
      el.textContent = text;
      wrap.appendChild(el);
    };
    make("route", { href: "/projetos/42" }, "Abrir projeto");
    make("blank", { href: "/ajuda", target: "_blank" }, "Ajuda");
    make("download", { href: "/relatorio.csv", download: "relatorio-2026.csv", variant: "outline" }, "Baixar");
    make("disabled", { href: "/bloqueado", disabled: "" }, "Bloqueado");
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const link = (id: string) => canvasElement.querySelector(`[data-case="${id}"] a`) as HTMLAnchorElement;
    const host = (id: string) => canvasElement.querySelector(`[data-case="${id}"]`) as HTMLElement;
    const seen: string[] = [];
    const onNavigate = (event: Event) => {
      seen.push((event as CustomEvent<{ href: string }>).detail.href);
      event.preventDefault();
    };
    // Nenhum clique da story pode tirar o iframe da página: cancela tudo no fim da propagação.
    const stay = (event: Event) => event.preventDefault();
    canvasElement.addEventListener("ark-navigate", onNavigate);
    window.addEventListener("click", stay);
    try {
      // Clique simples: o evento sai com o href e, cancelado, o clique do link também fica cancelado.
      const plain = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
      link("route").dispatchEvent(plain);
      await expect(seen).toEqual(["/projetos/42"]);
      await expect(plain.defaultPrevented).toBe(true);

      // Sem cancelar o ark-navigate, o navegador seguiria o link: o clique não é cancelado pelo componente.
      canvasElement.removeEventListener("ark-navigate", onNavigate);
      const listen = (event: Event) => seen.push((event as CustomEvent<{ href: string }>).detail.href);
      canvasElement.addEventListener("ark-navigate", listen);
      let prevented: boolean | null = null;
      const probe = (event: Event) => {
        prevented = event.defaultPrevented;
      };
      host("route").addEventListener("click", probe);
      link("route").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      await expect(prevented).toBe(false);
      host("route").removeEventListener("click", probe);
      canvasElement.removeEventListener("ark-navigate", listen);
      canvasElement.addEventListener("ark-navigate", onNavigate);
      seen.length = 0;

      // Modificadores e botão do meio: com o navegador.
      for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
        link("route").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
      }
      await expect(seen).toEqual([]);

      // Clique que o app já cancelou antes (o contorno antigo de onClick + navigate) não emite de novo.
      const early = (event: Event) => event.preventDefault();
      link("route").addEventListener("click", early);
      link("route").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      link("route").removeEventListener("click", early);
      await expect(seen).toEqual([]);

      // target="_blank", download e disabled: sem evento.
      link("blank").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      link("download").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      host("disabled").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      await expect(seen).toEqual([]);

      // download chega ao <a> com e sem nome, e sai junto com o atributo.
      await expect(link("download")).toHaveAttribute("download", "relatorio-2026.csv");
      host("download").setAttribute("download", "");
      await expect(link("download")).toHaveAttribute("download", "");
      host("download").removeAttribute("download");
      await expect(link("download")).not.toHaveAttribute("download");
      // Sem download, o mesmo link volta a emitir ark-navigate.
      link("download").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      await expect(seen).toEqual(["/relatorio.csv"]);
    } finally {
      canvasElement.removeEventListener("ark-navigate", onNavigate);
      window.removeEventListener("click", stay);
    }
  }
};

// `soft-disabled`: a ação bloqueada continua no Tab e sob o ponteiro, com `aria-disabled`, para um tooltip dizer o
// motivo; clique, Enter, Espaço e o envio implícito do formulário não fazem nada. `disabled` continua tirando o botão
// do Tab, e vence quando os dois estão presentes.
export const SoftDisabled = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col items-start gap-3";
    const before = document.createElement("button");
    before.type = "button";
    before.className = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700";
    before.textContent = "Antes";
    const tooltip = document.createElement("ark-tooltip");
    tooltip.setAttribute("content", "Já existe execução para a versão");
    const soft = document.createElement("ark-button");
    soft.setAttribute("soft-disabled", "");
    soft.textContent = "Executar";
    tooltip.appendChild(soft);
    const hard = document.createElement("ark-button");
    hard.setAttribute("disabled", "");
    hard.textContent = "Desabilitado";
    const link = document.createElement("ark-button");
    link.setAttribute("href", "/relatorios");
    link.setAttribute("soft-disabled", "");
    link.textContent = "Relatórios";
    const form = document.createElement("form");
    form.className = "flex gap-2";
    const field = document.createElement("input");
    field.name = "versao";
    field.className = "rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900";
    field.placeholder = "Versão";
    field.setAttribute("aria-label", "Versão");
    const submit = document.createElement("ark-button");
    submit.setAttribute("type", "submit");
    submit.setAttribute("soft-disabled", "");
    submit.textContent = "Publicar";
    form.append(field, submit);
    const copy = document.createElement("ark-copy-button");
    copy.setAttribute("value", "abc");
    copy.setAttribute("soft-disabled", "");
    wrap.append(before, tooltip, hard, link, form, copy);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [soft, hard, link, submit] = Array.from(canvasElement.querySelectorAll("ark-button")) as ArkButton[];
    const copy = canvasElement.querySelector("ark-copy-button") as HTMLElement;
    const bubble = canvasElement.querySelector('[data-ark="tooltip-bubble"]') as HTMLElement;
    const clicks: string[] = [];
    for (const el of [soft, link, submit, copy]) {
      el.addEventListener("click", () => clicks.push(el.textContent || el.tagName));
    }
    const copies: unknown[] = [];
    copy.addEventListener("ark-copy", (event) => copies.push(event));
    const submits: unknown[] = [];
    const form = canvasElement.querySelector("form")!;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits.push(event);
    });

    // No Tab, anunciado como desabilitado, e o tooltip abre no foco; o `disabled` é pulado.
    (canvasElement.querySelector("button") as HTMLButtonElement).focus();
    await userEvent.tab();
    await expect(document.activeElement).toBe(soft);
    await expect(soft).toHaveAttribute("aria-disabled", "true");
    await expect(soft).toHaveAccessibleName("Executar");
    await waitFor(() => expect(bubble.matches(":popover-open")).toBe(true));
    await userEvent.tab();
    await expect(document.activeElement).toBe(link.querySelector("a"));
    await expect(hard).toHaveAttribute("tabindex", "-1");

    // Enter e Espaço no botão focado não ativam; o ponteiro chega (o tooltip abre no hover) e o clique é bloqueado.
    soft.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(getComputedStyle(soft).pointerEvents).toBe("auto");
    await expect(getComputedStyle(hard).pointerEvents).toBe("none");
    await userEvent.click(soft);
    await expect(clicks).toEqual([]);

    // Link: no Tab, anunciado como link desabilitado, sem href e sem navegar.
    const anchor = link.querySelector("a") as HTMLAnchorElement;
    await expect(anchor).toHaveAttribute("role", "link");
    await expect(anchor).toHaveAttribute("tabindex", "0");
    await expect(anchor).toHaveAttribute("aria-disabled", "true");
    await expect(anchor.hasAttribute("href")).toBe(false);
    const navigations: unknown[] = [];
    link.addEventListener("ark-navigate", (event) => navigations.push(event));
    await userEvent.click(anchor);
    await expect(navigations).toEqual([]);

    // Formulário: o Enter implícito e o clique no submit não enviam; o ark-copy-button herda o atributo.
    await userEvent.type(canvasElement.querySelector("input[name=versao]") as HTMLInputElement, "1.2{Enter}");
    await userEvent.click(submit);
    await expect(copy).toHaveAttribute("tabindex", "0");
    await userEvent.click(copy);
    await new Promise((resolve) => setTimeout(resolve, 20));
    await expect(submits).toEqual([]);
    await expect(copies).toEqual([]);
    await expect(clicks).toEqual([]);

    // `disabled` vence: fora do Tab e sem ponteiro.
    soft.setAttribute("disabled", "");
    await expect(soft).toHaveAttribute("tabindex", "-1");
    await expect(getComputedStyle(soft).pointerEvents).toBe("none");
    soft.removeAttribute("disabled");

    // Sem o atributo, volta a ser um botão comum; o link volta a ter href e perde o role.
    soft.softDisabled = false;
    link.removeAttribute("soft-disabled");
    await expect(soft.hasAttribute("aria-disabled")).toBe(false);
    await expect(anchor).toHaveAttribute("href", "/relatorios");
    await expect(anchor.hasAttribute("role")).toBe(false);
    await expect(anchor.hasAttribute("tabindex")).toBe(false);
    await userEvent.click(soft);
    await expect(clicks).toEqual(["Executar"]);
  }
};
