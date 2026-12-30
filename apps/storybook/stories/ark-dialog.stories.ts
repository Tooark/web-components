import { type ArkDialogSize, type ArkTheme, isScrollLocked, toast } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { expectTabPath } from "./tab-path";

const meta = {
  title: "Core/ArkDialog",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Diálogo modal: o host `ark-dialog` é o próprio painel, aberto como `popover="manual"` (top layer, `::backdrop` como scrim, sem portal nem z-index). Os filhos são o corpo e ficam onde estão; um filho `slot="footer"` vira o rodapé. O componente cria o cabeçalho (título `h2` de `label` + botão de fechar) como primeiro filho. `open` é a fonte da verdade (`show()`/`close(reason)` só o alternam) e a saída anima antes de esconder. Foco preso pelo `trapFocus` de core (Tab cicla, clique fora é cancelado), Esc e scrim fecham salvo `persistent`, foco volta ao opener. Emite `ark-open` e `ark-close` com `detail.reason`.'
      }
    }
  },
  argTypes: withDocs("ark-dialog", {
    size: { control: "inline-radio", options: ["sm", "md", "lg", "xl", "full"] },
    width: { control: "text", description: "Largura própria (comprimento CSS; número vira px), acima do preset" },
    height: {
      control: "text",
      description: "Altura própria (comprimento CSS; número vira px); sem ela, a do conteúdo"
    },
    label: { control: "text", description: "Título e nome acessível (aria-labelledby)" },
    persistent: { control: "boolean", description: "Esc e clique no scrim não fecham" },
    noCloseButton: { control: "boolean", description: "Sem o botão de fechar do cabeçalho" },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    lang: { control: "select", options: ["en", "pt", "es"] }
  }),
  args: {
    size: "md",
    width: "",
    height: "",
    label: "Nova requisição",
    persistent: false,
    noCloseButton: false,
    theme: "auto",
    lang: "pt"
  }
};

export default meta;

type StoryArgs = {
  size: ArkDialogSize;
  width: string;
  height: string;
  label: string;
  persistent: boolean;
  noCloseButton: boolean;
  theme: ArkTheme;
  lang: string;
  testid?: string;
};

type DialogEl = HTMLElement & { show(): void; close(reason?: string): void };

function createField(label: string): HTMLElement {
  const input = document.createElement("ark-input");
  input.setAttribute("label", label);
  input.setAttribute("size", "sm");
  return input;
}

function createFooter(dialog: DialogEl): HTMLElement {
  const footer = document.createElement("div");
  footer.setAttribute("slot", "footer");
  for (const [text, variant] of [
    ["Cancelar", "ghost"],
    ["Salvar", "solid"]
  ]) {
    const button = document.createElement("ark-button");
    button.setAttribute("variant", variant);
    button.setAttribute("size", "sm");
    button.textContent = text;
    button.addEventListener("click", () => dialog.close());
    footer.appendChild(button);
  }
  return footer;
}

function createDialog(args: Partial<StoryArgs>, options: { footer?: boolean; body?: HTMLElement[] } = {}): DialogEl {
  const dialog = document.createElement("ark-dialog") as DialogEl;
  if (args.size) dialog.setAttribute("size", args.size);
  if (args.width) dialog.setAttribute("width", args.width);
  if (args.height) dialog.setAttribute("height", args.height);
  if (args.label) dialog.setAttribute("label", args.label);
  if (args.persistent) dialog.setAttribute("persistent", "");
  if (args.noCloseButton) dialog.setAttribute("no-close-button", "");
  if (args.theme) dialog.setAttribute("theme", args.theme);
  if (args.lang) dialog.setAttribute("lang", args.lang);
  if (args.testid) dialog.setAttribute("testid", args.testid);

  // O corpo é do usuário: aqui uma coluna com dois campos.
  const body = document.createElement("div");
  body.className = "flex flex-col gap-3";
  body.append(...(options.body ?? [createField("Nome"), createField("URL")]));
  dialog.appendChild(body);
  if (options.footer !== false) dialog.appendChild(createFooter(dialog));
  return dialog;
}

function createOpener(dialog: DialogEl, text = "Abrir"): HTMLElement {
  const button = document.createElement("ark-button");
  button.setAttribute("size", "sm");
  button.setAttribute("variant", "outline");
  button.textContent = text;
  button.addEventListener("click", () => dialog.show());
  return button;
}

function createScene(args: Partial<StoryArgs>, options?: { footer?: boolean; body?: HTMLElement[] }): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-wrap items-center gap-3";
  const dialog = createDialog(args, options);
  wrap.append(createOpener(dialog), dialog);
  return wrap;
}

// A saída anima antes de esconder o popover; com a suíte inteira e a cobertura rodando, o fim passou de 1 s uma vez.
function closed(dialog: HTMLElement): Promise<void> {
  return waitFor(() => expect(dialog).not.toHaveAttribute("data-ark-state"));
}

// A entrada anima scale(0.95) -> 1: medir o painel só depois da animação.
function settled(dialog: HTMLElement): Promise<void> {
  return waitFor(() => expect(dialog.getAnimations().length).toBe(0));
}

export const Playground = {
  render: (args: StoryArgs) => createScene(args)
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    for (const size of ["sm", "md", "lg", "xl", "full"] as ArkDialogSize[]) {
      const dialog = createDialog({ size, label: `Painel ${size}`, lang: "pt" });
      wrap.append(createOpener(dialog, size), dialog);
    }
    return wrap;
  }
};

export const FullAndCustomSize = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    const full = createDialog({ size: "full", label: "Tela inteira", lang: "pt" });
    const custom = createDialog({ width: "60rem", height: "80vh", label: "60rem por 80vh", lang: "pt" });
    const capped = createDialog({ width: "5000", label: "Largura maior que a viewport", lang: "pt" });
    wrap.append(
      createOpener(full, "Full"),
      createOpener(custom, "Custom"),
      createOpener(capped, "Maior que a tela"),
      full,
      custom,
      capped
    );
    return wrap;
  },
  // size="full" ocupa a viewport sem cantos; width/height aceitam qualquer comprimento CSS (número vira px) e
  // continuam limitados à viewport; com altura sobrando o rodapé fica no fundo do painel.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [full, custom, capped] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const viewport = document.documentElement;

    await userEvent.click(canvas.getByText("Full"));
    await settled(full);
    let rect = full.getBoundingClientRect();
    expect(Math.round(rect.width)).toBe(viewport.clientWidth);
    expect(Math.round(rect.height)).toBe(viewport.clientHeight);
    expect(getComputedStyle(full).borderTopLeftRadius).toBe("0px");
    full.close();
    await closed(full);

    await userEvent.click(canvas.getByText("Custom"));
    await settled(custom);
    rect = custom.getBoundingClientRect();
    const rem = Number.parseFloat(getComputedStyle(viewport).fontSize);
    expect(Math.abs(rect.width - 60 * rem)).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.height - viewport.clientHeight * 0.8)).toBeLessThanOrEqual(1);
    expect(getComputedStyle(custom).borderTopLeftRadius).not.toBe("0px");
    const footer = custom.querySelector('[slot="footer"]')!.getBoundingClientRect();
    expect(Math.abs(footer.bottom - rect.bottom)).toBeLessThanOrEqual(1.5);
    custom.close();
    await closed(custom);

    await userEvent.click(canvas.getByText("Maior que a tela"));
    expect(capped.style.getPropertyValue("--ark-dialog-width")).toBe("5000px");
    await settled(capped);
    rect = capped.getBoundingClientRect();
    expect(Math.round(rect.width)).toBe(viewport.clientWidth - 32);
    capped.close();
    await closed(capped);
  }
};

export const Persistent = {
  args: { persistent: true, label: "Confirme antes de sair" },
  render: Playground.render
};

export const LongContent = {
  render: () => {
    const paragraphs = Array.from({ length: 24 }, (_, index) => {
      const p = document.createElement("p");
      p.className = "text-sm text-slate-600";
      p.textContent = `Parágrafo ${index + 1}: o cabeçalho e o rodapé ficam fixos enquanto o corpo rola dentro do painel.`;
      return p;
    });
    return createScene({ label: "Termos de uso", lang: "pt" }, { body: paragraphs });
  },
  // O painel rola; cabeçalho e rodapé são sticky nas bordas do painel.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;

    await userEvent.click(canvas.getByText("Abrir"));
    // Em waitFor: com a suíte inteira e a cobertura rodando, o layout do painel chegou depois do clique.
    await waitFor(() => expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight));
    expect(getComputedStyle(dialog.querySelector('[data-ark="dialog-header"]')!).position).toBe("sticky");
    expect(getComputedStyle(dialog.querySelector('[slot="footer"]')!).position).toBe("sticky");

    dialog.close();
    await closed(dialog);
  }
};

// Celular com a letra a 200%: um título em quatro linhas e três botões empilhados, presos nas bordas, ocupavam o painel
// inteiro, e nenhum campo aparecia. Numa janela pequena para a letra os dois rolam com o corpo; com a letra normal, na
// mesma janela, continuam presos.
export const LargeTextOnAPhone = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  globals: { viewport: { value: "phone" } },
  parameters: {
    viewport: { options: { phone: { name: "390 × 664", styles: { width: "390px", height: "664px" } } } }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    for (const tag of ["ark-dialog", "ark-drawer"]) {
      const panel = document.createElement(tag) as DialogEl;
      panel.setAttribute("label", "Editar cadastro do cliente");
      panel.setAttribute("lang", "pt");
      const body = document.createElement("div");
      body.className = "flex flex-col gap-3";
      body.append(...Array.from({ length: 10 }, (_, index) => createField(`Campo ${index + 1}`)));
      const footer = document.createElement("div");
      footer.setAttribute("slot", "footer");
      footer.append(
        ...["Excluir", "Cancelar", "Salvar"].map((text) => {
          const button = document.createElement("ark-button");
          button.textContent = text;
          return button;
        })
      );
      panel.append(body, footer);
      wrap.append(createOpener(panel, tag), panel);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root = document.documentElement;
    const near = async (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1.5);
    for (const panel of canvasElement.querySelectorAll<DialogEl>("ark-dialog, ark-drawer")) {
      const header = panel.querySelector('[data-ark-chrome="header"]') as HTMLElement;
      const footer = panel.querySelector('[slot="footer"]') as HTMLElement;
      const box = (el: Element = panel): DOMRect => el.getBoundingClientRect();
      panel.show();
      await settled(panel);

      panel.scrollTop = 60;
      await expect(panel.scrollTop).toBe(60);
      await near(box(header).top, box().top);
      await near(box(footer).bottom, box().bottom);

      root.style.fontSize = "200%";
      try {
        for (const input of panel.querySelectorAll("input")) {
          input.focus();
          // O WebKit só rola até o campo depois do focus().
          await waitFor(() => {
            const { left, top, width, height } = box(input);
            const middle = document.elementFromPoint(left + width / 2, top + height / 2);
            expect(input.closest("ark-input")).toContainElement(middle as HTMLElement);
          });
        }
        // Os botões e o título continuam ao alcance, no fim e no começo da rolagem.
        panel.scrollTop = panel.scrollHeight;
        await near(box(footer).bottom, box().bottom);
        panel.scrollTop = 0;
        await near(box(header).top, box().top);
      } finally {
        root.style.fontSize = "";
      }
      panel.close();
      await closed(panel);
    }
  }
};

// O `style` do host também é do app: uma variável `--ark-*` que ele pôs ali não some a cada desenho. O atributo vence
// enquanto existe, e o valor do app volta quando ele sai.
export const AppVariablesStay = {
  tags: ["!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const [tag, attr, name] of [
      ["ark-dialog", "width", "--ark-dialog-width"],
      ["ark-dialog", "height", "--ark-dialog-height"],
      ["ark-drawer", "size", "--ark-drawer-size"]
    ]) {
      const panel = document.createElement(tag);
      const value = (): string => panel.style.getPropertyValue(name);
      panel.setAttribute("label", "Painel");
      panel.style.setProperty(name, "33rem");
      canvasElement.append(panel);
      await expect(value()).toBe("33rem");
      panel.setAttribute("label", "Outro título");
      await expect(value()).toBe("33rem");
      panel.setAttribute(attr, "480");
      await expect(value()).toBe("480px");
      panel.removeAttribute(attr);
      await expect(value()).toBe("33rem");
      panel.remove();
    }
  }
};

export const DarkTheme = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "rounded-xl p-4";
    wrap.style.background = "oklch(20.8% 0.042 265.755)";
    const dialog = createDialog({ label: "Tema escuro", theme: "dark", lang: "pt" });
    const opener = createOpener(dialog);
    opener.setAttribute("theme", "dark");
    wrap.append(opener, dialog);
    return wrap;
  }
};

export const OpensClosesAndRestoresFocus = {
  render: () => createScene({ label: "Nova requisição", lang: "pt" }),
  // Abre no top layer com a semântica de diálogo, foca o primeiro focável do corpo, Esc fecha e devolve o foco.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const opener = canvas.getByText("Abrir");
    const events: string[] = [];
    dialog.addEventListener("ark-open", () => events.push("open"));
    dialog.addEventListener("ark-close", (event) => {
      events.push(`close:${(event as CustomEvent<{ reason: string }>).detail.reason}`);
    });

    await userEvent.click(opener);
    await expect(dialog).toHaveAttribute("open");
    expect(dialog.matches(":popover-open")).toBe(true);
    await expect(dialog).toHaveAttribute("popover", "manual");
    await expect(dialog).toHaveAttribute("role", "dialog");
    await expect(dialog).toHaveAttribute("aria-modal", "true");

    const title = dialog.querySelector('[data-ark="dialog-title"]') as HTMLElement;
    expect(title.tagName).toBe("H2");
    expect(title.textContent).toBe("Nova requisição");
    await expect(dialog).toHaveAttribute("aria-labelledby", title.id);
    // O cabeçalho é o primeiro filho, para a leitura começar pelo título; o corpo do usuário vem depois.
    expect(dialog.firstElementChild).toBe(dialog.querySelector('[data-ark="dialog-header"]'));
    expect(document.activeElement).toBe(dialog.querySelector("input"));
    expect(events).toEqual(["open"]);

    await userEvent.keyboard("{Escape}");
    expect(events).toEqual(["open", "close:escape"]);
    await expect(dialog).not.toHaveAttribute("open");
    // A saída anima antes de sair do top layer.
    await expect(dialog).toHaveAttribute("data-ark-state", "closing");
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(false));
    await closed(dialog);
    expect(document.activeElement).toBe(opener);
  }
};

export const FocusTrapCycles = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createScene({ label: "Editar", lang: "pt" }),
  // Tab e Shift+Tab ciclam entre os focáveis do painel; foco levado para fora volta.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const opener = canvas.getByText("Abrir");

    await userEvent.click(opener);
    const [nome, url] = Array.from(dialog.querySelectorAll("input"));
    const close = dialog.querySelector('[data-ark="dialog-close"]');
    const [cancel, save] = Array.from(dialog.querySelectorAll('[slot="footer"] ark-button'));

    expect(document.activeElement).toBe(nome);
    await userEvent.tab();
    expect(document.activeElement).toBe(url);
    await userEvent.tab();
    expect(document.activeElement).toBe(cancel);
    await userEvent.tab();
    expect(document.activeElement).toBe(save);
    // Do último volta ao primeiro do DOM, o botão de fechar do cabeçalho.
    await userEvent.tab();
    expect(document.activeElement).toBe(close);
    await userEvent.tab();
    expect(document.activeElement).toBe(nome);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(close);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(save);

    // Foco levado para fora volta para onde estava, não para o primeiro focável do painel (o botão de fechar).
    opener.focus();
    expect(document.activeElement).toBe(save);

    dialog.close();
    await closed(dialog);
  }
};

// --- Caminho do Tab, com o teclado de verdade ---

function createInput(name: string, type = "text"): HTMLInputElement {
  const input = document.createElement("input");
  input.type = type;
  input.setAttribute("aria-label", name);
  return input;
}

function createButton(text: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  return button;
}

function createFrame(title: string, content: string): HTMLIFrameElement {
  const frame = document.createElement("iframe");
  frame.title = title;
  frame.srcdoc = content;
  frame.style.cssText = "width: 200px; height: 60px";
  return frame;
}

// Área com rolagem própria, só com texto: sem `tabindex`, é o navegador que decide se o Tab para nela.
function createScrollArea(name: string): HTMLElement {
  const area = document.createElement("div");
  area.setAttribute("aria-label", name);
  area.setAttribute("role", "region");
  area.style.cssText = "height: 60px; overflow: auto";
  area.innerHTML = "<p>Texto corrido, sem nenhum controle dentro.</p>".repeat(8);
  return area;
}

// Componente de outra biblioteca, com dois campos no shadow root.
function createForeignFields(name: string, mode: ShadowRootMode): HTMLElement {
  const tag = `story-fields-${mode}`;
  if (!customElements.get(tag)) {
    customElements.define(
      tag,
      class extends HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode }).append(createInput("Interno 1"), createInput("Interno 2"));
        }
      }
    );
  }
  const host = document.createElement(tag);
  host.setAttribute("aria-label", name);
  return host;
}

/** Um campo "Nome", o `body` e, na página, um botão depois do diálogo: é aonde o foco iria numa ponta sem volta. */
function createTabScene(body: HTMLElement[]): HTMLElement {
  const wrap = createScene({ label: "Editar", lang: "pt" }, { body: [createInput("Nome"), ...body], footer: false });
  wrap.append(createButton("Depois do diálogo"));
  return wrap;
}

/** Abre o diálogo da cena com o foco no campo "Nome" e espera os iframes do corpo. */
async function openTabScene(canvasElement: HTMLElement): Promise<DialogEl> {
  const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
  await userEvent.click(within(canvasElement).getByText("Abrir"));
  await waitFor(() => expect(within(dialog).getByLabelText("Nome")).toHaveFocus());
  for (const frame of dialog.querySelectorAll("iframe")) {
    await waitFor(() => expect(frame.contentDocument?.querySelector("button")).toBeTruthy());
  }
  return dialog;
}

/** O ciclo inteiro do Tab, a partir de "Nome", nos dois sentidos: as paradas de `stops` e o botão de fechar. */
function tabCycle(stops: string[], body: () => HTMLElement[]) {
  return {
    render: () => createTabScene(body()),
    play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
      const dialog = await openTabScene(canvasElement);
      await expectTabPath([...stops, "Fechar", "Nome"]);
      await expectTabPath(["Fechar", ...stops.slice().reverse(), "Nome"], true);
      dialog.close();
      await closed(dialog);
    }
  };
}

// O item de um menu não é parada do Tab: o menu fecha, e o foco segue do gatilho dele, e não da ponta do painel.
export const TabGoesOnFromAMenu = {
  tags: ["!autodocs"],
  render: () => {
    const trigger = document.createElement("ark-button");
    trigger.id = "dialog-tab-menu";
    trigger.textContent = "Ações";
    const menu = document.createElement("ark-menu");
    menu.setAttribute("for", trigger.id);
    menu.innerHTML =
      '<ark-menu-item value="copy">Copiar</ark-menu-item><ark-menu-item value="move">Mover</ark-menu-item>';
    return createTabScene([createInput("URL"), trigger, menu, createInput("Corpo"), createButton("Salvar")]);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await openTabScene(canvasElement);
    for (const [back, next] of [
      [false, "Corpo"],
      [true, "URL"]
    ] as const) {
      within(dialog).getByText("Ações").focus();
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(within(dialog).getByText("Copiar").closest("ark-menu-item")).toHaveFocus());
      await expectTabPath([next], back);
    }
    dialog.close();
    await closed(dialog);
  }
};

// Os campos de um shadow root são paradas que a página não lista: quem anda entre eles é o navegador.
export const TabEntersAnOpenShadowRoot = {
  tags: ["!autodocs"],
  ...tabCycle(["Interno 1", "Interno 2", "Salvar"], () => [
    createForeignFields("Cartão", "open"),
    createButton("Salvar")
  ])
};

// Com a raiz fechada, por fora só se vê a caixa: o Tab entra nela também quando é a última do painel, e a volta começa
// quando o foco sai de lá.
export const TabEntersAClosedShadowRoot = {
  tags: ["!autodocs"],
  render: () => createTabScene([createButton("Salvar"), createForeignFields("Cartão", "closed")]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await openTabScene(canvasElement);
    await expectTabPath(["Salvar", "Cartão", "Cartão", "Fechar", "Nome"]);
    dialog.close();
    await closed(dialog);
  }
};

// Controles em que o navegador não para, no fim do painel. Contados como a última parada, prendiam o Tab na de verdade.
export const TabCyclesPastUncheckedRadios = {
  tags: ["!autodocs"],
  ...tabCycle(["Médio"], () =>
    ["Pequeno", "Médio", "Grande"].map((name) => {
      const radio = createInput(name, "radio");
      radio.name = "dialog-tab-size";
      radio.checked = name === "Médio";
      return radio;
    })
  )
};

export const TabCyclesPastClosedDetails = {
  tags: ["!autodocs"],
  ...tabCycle(["Avançado"], () => {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Avançado";
    details.append(summary, createInput("Prazo"));
    return [details];
  })
};

export const TabCyclesPastADisabledFieldset = {
  tags: ["!autodocs"],
  ...tabCycle(["Trocar"], () => {
    const fieldset = document.createElement("fieldset");
    fieldset.disabled = true;
    fieldset.append(createInput("Senha"), createButton("Gerar"));
    return [createButton("Trocar"), fieldset];
  })
};

// O Chromium e o Firefox param numa área que rola, para o teclado poder rolá-la; o WebKit, não. O diálogo segue o navegador,
// no meio do painel e no fim.
export const TabStopsWhereTheBrowserScrolls = {
  tags: ["!autodocs"],
  render: () => createTabScene([createScrollArea("Termos"), createButton("Aceitar"), createScrollArea("Histórico")]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await openTabScene(canvasElement);
    // Onde a área é parada, ela aceita o foco.
    const area = within(dialog).getByLabelText("Termos");
    area.focus();
    const stops = document.activeElement === area ? ["Termos", "Aceitar", "Histórico"] : ["Aceitar"];
    within(dialog).getByLabelText("Nome").focus();

    await expectTabPath([...stops, "Fechar", "Nome"]);
    await expectTabPath(["Fechar", ...stops.slice().reverse(), "Nome"], true);
    dialog.close();
    await closed(dialog);
  }
};

// Uma área editável é parada mesmo sem `tabindex` (a propriedade responde -1), e um link dentro dela não é (responde 0).
export const TabStopsOnEditableText = {
  tags: ["!autodocs"],
  ...tabCycle(["Notas", "Salvar", "Resumo"], () => {
    const [notes, summary] = ["Notas", "Resumo"].map((name) => {
      const area = document.createElement("div");
      area.contentEditable = "true";
      area.setAttribute("role", "textbox");
      area.setAttribute("aria-label", name);
      area.innerHTML = 'Ver o <a href="#contrato">contrato</a> antes.';
      return area;
    });
    return [notes, createButton("Salvar"), summary];
  })
};

// No editor de código o Tab recua o texto, também na última parada do painel. O primeiro Esc só o solta, com o diálogo
// aberto; o segundo fecha.
export const CodeEditorKeepsItsTab = {
  tags: ["!autodocs"],
  render: () => {
    const editor = document.createElement("ark-code-editor");
    editor.setAttribute("aria-label", "Script");
    editor.setAttribute("value", "a");
    return createTabScene([editor]);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await openTabScene(canvasElement);
    const editor = dialog.querySelector("ark-code-editor") as HTMLElement & { value: string };
    const content = editor.querySelector(".cm-content") as HTMLElement;

    content.focus();
    await userEvent.tab();
    expect(editor.value).toBe("  a");
    expect(content).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await expect(dialog).toHaveAttribute("open");
    await expectTabPath(["Fechar"]);
    await expectTabPath(["Script"], true);
    expect(editor.value).toBe("  a");

    content.focus();
    await userEvent.keyboard("{Escape}{Escape}");
    await expect(dialog).not.toHaveAttribute("open");
    await closed(dialog);
  }
};

// O teclado dentro de um iframe é do documento dele: o trap só vê o foco sair, e dali dá a volta. Devolvido ao último campo
// do painel, o foco entrava no iframe de novo a cada Tab.
export const TabCyclesPastAFrame = {
  tags: ["!autodocs"],
  render: () => createTabScene([createFrame("Mapa", "<button>Ampliar</button>")]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await openTabScene(canvasElement);
    await expectTabPath(["Mapa", "Fechar", "Nome"]);
    // Focado pelo trap, o iframe para primeiro nele mesmo e depois no botão de dentro.
    await expectTabPath(["Fechar", "Mapa", "Mapa", "Nome"], true);
    dialog.close();
    await closed(dialog);
  }
};

// Levado por um clique, o foco entra no iframe sem nenhuma tecla na página, e o Tab também sai dali para a volta. O
// Firefox só mostra o iframe em `activeElement` algum tempo depois do clique, e o foco voltava ao campo de antes.
export const TabLeavesAClickedFrame = {
  tags: ["!autodocs"],
  render: () => createTabScene([createFrame("Mapa", '<input aria-label="Endereço"><button>Ampliar</button>')]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = await openTabScene(canvasElement);
    // O clique de verdade, no campo de dentro: o da Storybook só despacha eventos nesta página. Existe só na suíte.
    if ("__vitest_browser__" in globalThis) {
      const { userEvent: mouse } = await import("vitest/browser");
      const frame = within(dialog).getByTitle("Mapa") as HTMLIFrameElement;
      await mouse.click(frame, { position: { x: 40, y: 18 } });
      await waitFor(() => expect(frame.contentDocument?.activeElement?.localName).toBe("input"));
    }
    await expectTabPath(["Mapa", "Fechar", "Nome"]);
    dialog.close();
    await closed(dialog);
  }
};

// O que acontece num iframe não passa pela página, e o trap não via o clique nem o foco num de trás. Com um painel aberto
// eles saem do ponteiro, e o foco que um deles toma por script volta ao painel, com o teclado junto.
export const FramesBehindAreOutOfReach = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = createTabScene([createFrame("Cartão", "<button>Pagar</button>")]);
    const confirm = createDialog(
      { label: "Confirmar", lang: "pt" },
      { body: [createFrame("Resumo", "<button>Imprimir</button>")], footer: false }
    );
    wrap.append(createFrame("Atrás", "<button>Comprar</button>"), confirm);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [dialog, confirm] = Array.from(canvasElement.querySelectorAll<DialogEl>("ark-dialog"));
    const behind = within(canvasElement).getByTitle("Atrás") as HTMLIFrameElement;
    const inReach = (): string[] =>
      Array.from(canvasElement.querySelectorAll("iframe"))
        .filter((frame) => frame.checkVisibility() && getComputedStyle(frame).pointerEvents !== "none")
        .map((frame) => frame.title);
    expect(inReach()).toEqual(["Atrás"]);

    await openTabScene(canvasElement);
    expect(inReach()).toEqual(["Cartão"]);
    await waitFor(() => expect(behind.contentDocument?.querySelector("button")).toBeTruthy());
    behind.contentDocument?.querySelector("button")?.focus();
    await waitFor(() => expect(behind.contentDocument?.hasFocus()).toBe(false));
    expect(within(dialog).getByLabelText("Nome")).toHaveFocus();

    // O de um painel que ficou embaixo de outro também.
    confirm.show();
    await waitFor(() => expect(inReach()).toEqual(["Resumo"]));
    confirm.close();
    await closed(confirm);
    expect(inReach()).toEqual(["Cartão"]);
    dialog.close();
    await closed(dialog);
    expect(inReach()).toEqual(["Atrás"]);
  }
};

// Para onde volta o foco que escapa: o último elemento focado no painel; se ele saiu do DOM, o foco inicial; sem
// nenhum dos dois, o primeiro focável. É o que mantém o campo focado quando um framework devolve o foco ao opener
// depois de abrir o diálogo (o React refoca, ao fim do commit, o elemento que tinha o foco antes dele).
export const EscapedFocusReturnsWhereItWas = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createScene({ label: "Editar", lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const opener = canvas.getByText("Abrir");

    await userEvent.click(opener);
    const [nome, url] = Array.from(dialog.querySelectorAll("input"));
    await expect(document.activeElement).toBe(nome);

    // Logo depois de abrir: volta ao campo que recebeu o foco inicial.
    opener.focus();
    await expect(document.activeElement).toBe(nome);

    url.focus();
    opener.focus();
    await expect(document.activeElement).toBe(url);

    // O último focado saiu do DOM: vale o foco inicial.
    (url.closest("ark-input") as HTMLElement).remove();
    opener.focus();
    await expect(document.activeElement).toBe(nome);

    // Nem ele: o painel, e não o botão de fechar, que é o primeiro focável.
    (nome.closest("ark-input") as HTMLElement).remove();
    opener.focus();
    await expect(document.activeElement).toBe(dialog);

    dialog.close();
    await closed(dialog);
  }
};

// Um diálogo fecha e outro abre no mesmo passo (assistente, confirmação depois do formulário). O que fecha continua
// no top layer durante a animação de saída, mas já não é um popover "por cima" do novo: foco que volte para dentro
// dele (o React refoca o botão que disparou a troca) vai para o diálogo aberto, em vez de ficar num painel que some.
export const FocusLeavesTheClosingDialog = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const first = createDialog({ label: "Passo 1", lang: "pt" }, { footer: false, body: [] });
    const next = document.createElement("ark-button");
    next.setAttribute("size", "sm");
    next.textContent = "Próximo";
    first.appendChild(next);
    const second = createDialog({ label: "Passo 2", lang: "pt" }, { footer: false, body: [createField("Nome")] });
    wrap.append(createOpener(first), first, second);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [first, second] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const next = canvas.getByText("Próximo");

    await userEvent.click(canvas.getByText("Abrir"));
    await expect(document.activeElement).toBe(next);

    // A saída do primeiro fica parada até o fim das checagens: sob carga ela terminava antes delas.
    first.close();
    const leaving = first.getAnimations();
    for (const animation of leaving) animation.pause();
    second.show();
    const field = second.querySelector("input");
    await waitFor(() => expect(document.activeElement === field).toBe(true));
    await expect(first).toHaveAttribute("data-ark-state", "closing");
    expect(first.matches(":popover-open")).toBe(true);

    next.focus();
    await expect(document.activeElement).toBe(field);

    for (const animation of leaving) animation.play();
    await closed(first);
    await expect(document.activeElement).toBe(field);
    second.close();
    await closed(second);
    // Quem abriu o segundo foi um botão do primeiro, que já fechou: o foco sobe para quem abriu o primeiro, em vez
    // de se perder no body.
    await waitFor(() => expect(document.activeElement === canvas.getByText("Abrir")).toBe(true));
  }
};

export const BackdropClosesAndPersistentBlocks = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    const behind = document.createElement("ark-button");
    behind.setAttribute("size", "sm");
    behind.textContent = "Atrás: 0";
    let count = 0;
    behind.addEventListener("click", () => {
      count += 1;
      behind.textContent = `Atrás: ${count}`;
    });

    const dialog = createDialog({ label: "Confirmar", lang: "pt" });
    const persistent = createDialog({ label: "Persistente", persistent: true, lang: "pt" });
    wrap.append(createOpener(dialog), createOpener(persistent, "Abrir persistente"), behind, dialog, persistent);
    return wrap;
  },
  // Clique fora é cancelado antes de chegar à página e fecha pelo scrim; persistent ignora scrim e Esc.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [dialog, persistent] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const behind = canvas.getByText(/^Atrás/);
    const reasons: string[] = [];
    for (const el of [dialog, persistent]) {
      el.addEventListener("ark-close", (event) =>
        reasons.push((event as CustomEvent<{ reason: string }>).detail.reason)
      );
    }

    await userEvent.click(canvas.getByText("Abrir"));
    await userEvent.click(behind);
    expect(behind.textContent).toBe("Atrás: 0");
    expect(reasons).toEqual(["backdrop"]);
    await closed(dialog);

    await userEvent.click(canvas.getByText("Abrir persistente"));
    await userEvent.click(behind);
    expect(behind.textContent).toBe("Atrás: 0");
    await userEvent.keyboard("{Escape}");
    await expect(persistent).toHaveAttribute("open");
    expect(reasons).toEqual(["backdrop"]);

    persistent.close();
    expect(reasons).toEqual(["backdrop", "api"]);
    await closed(persistent);
  }
};

// Um toque fora do painel não gera click: o trap cancela o touchstart. O gesto precisa acabar no fim do toque, senão os
// bloqueios de ponteiro de um overlay já fechado seguem no documento, e a página (e o próximo overlay) não recebe mais
// nenhum toque. O segundo caso é o do botão do mouse solto fora da janela, que não gera evento de fim nenhum.
export const TouchOutsideGivesThePageBack = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    const behind = document.createElement("ark-button");
    behind.setAttribute("size", "sm");
    behind.textContent = "Atrás";
    const dialog = createDialog({ label: "Primeiro", lang: "pt" });
    const persistent = createDialog({ label: "Persistente", persistent: true, lang: "pt" });
    wrap.append(createOpener(dialog), createOpener(persistent, "Abrir persistente"), behind, dialog, persistent);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [dialog, persistent] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const behind = canvas.getByText("Atrás");

    // A sequência de um toque. O navegador só gera mouse e click se ninguém cancelou o touchstart nem o touchend.
    // TouchEvent não existe no Firefox e no WebKit de desktop: um Event com o mesmo nome basta para os ouvintes.
    const fire = (target: Element, event: Event): boolean => target.dispatchEvent(event);
    const pointer = (type: string, pointerType: string): PointerEvent =>
      new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, isPrimary: true, pointerType });
    const touch = (type: string): Event => new Event(type, { bubbles: true, cancelable: true, composed: true });
    const tap = (target: HTMLElement): void => {
      fire(target, pointer("pointerdown", "touch"));
      const started = fire(target, touch("touchstart"));
      fire(target, pointer("pointerup", "touch"));
      const ended = fire(target, touch("touchend"));
      if (started && ended) target.click();
    };

    // O foco só fica preso um microtask depois do show().
    const open = async (el: DialogEl): Promise<void> => {
      el.show();
      await waitFor(() => expect(el.contains(document.activeElement)).toBe(true));
    };

    let taps = 0;
    behind.addEventListener("click", () => {
      taps += 1;
    });
    tap(behind);
    await expect(taps).toBe(1);

    // Toque fora: fecha sem acionar o que está atrás, e o toque seguinte já é da página.
    await userEvent.click(canvas.getByText("Abrir"));
    tap(behind);
    await expect(taps).toBe(1);
    await expect(dialog).not.toHaveAttribute("open");
    tap(behind);
    await expect(taps).toBe(2);
    await closed(dialog);

    // Persistente: o toque fora não fecha, os botões de dentro seguem respondendo, e fechar solta a página.
    await open(persistent);
    tap(behind);
    await expect(persistent).toHaveAttribute("open");
    await expect(taps).toBe(2);
    tap(persistent.querySelector('[data-ark="dialog-close"]') as HTMLElement);
    await closed(persistent);
    tap(behind);
    await expect(taps).toBe(3);

    // Um segundo diálogo aberto logo depois do toque fora do primeiro responde ao toque.
    await open(dialog);
    tap(behind);
    await open(persistent);
    tap(persistent.querySelector('[data-ark="dialog-close"]') as HTMLElement);
    await expect(persistent).not.toHaveAttribute("open");
    await closed(persistent);
    await closed(dialog);

    // Mouse solto fora da janela: nenhum evento encerra o gesto, e o clique seguinte é da página.
    await open(dialog);
    fire(behind, pointer("pointerdown", "mouse"));
    await expect(dialog).not.toHaveAttribute("open");
    await closed(dialog);
    await userEvent.click(behind);
    await expect(taps).toBe(4);
  }
};

export const CloseButtonAndReopen = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createScene({ label: "Editar", lang: "pt" }),
  // Botão de fechar localizado e com motivo próprio; reabrir durante a saída a abandona; no-close-button.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const reasons: string[] = [];
    dialog.addEventListener("ark-close", (event) =>
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason)
    );

    await userEvent.click(canvas.getByText("Abrir"));
    const close = dialog.querySelector('[data-ark="dialog-close"]') as HTMLElement;
    await expect(close).toHaveAttribute("aria-label", "Fechar");
    await userEvent.click(close);
    expect(reasons).toEqual(["close-button"]);
    await expect(dialog).toHaveAttribute("data-ark-state", "closing");

    dialog.show();
    await expect(dialog).toHaveAttribute("data-ark-state", "open");
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(dialog.matches(":popover-open")).toBe(true);
    await expect(dialog).toHaveAttribute("data-ark-state", "open");

    dialog.setAttribute("no-close-button", "");
    expect(dialog.querySelector('[data-ark="dialog-close"]')).toBeNull();
    await userEvent.click(canvas.getByText("Cancelar"));
    expect(reasons).toEqual(["close-button", "api"]);
    await closed(dialog);
  }
};

export const LocksPageScroll = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Com o diálogo aberto a página para de rolar (`lockScroll` de core: `overflow: hidden` na raiz e `padding-right` do tamanho da barra que sumiu, exposto em `--ark-scroll-lock-gap` quando há uma); a trava é liberada depois da saída. `no-scroll-lock` desliga."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    const scene = createScene({ label: "Trava a rolagem", lang: "pt" });
    const filler = document.createElement("div");
    filler.className = "h-[140vh] rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500";
    filler.textContent = "Conteúdo alto: role a página, abra o diálogo e a rolagem para; feche e volta.";
    wrap.append(scene, filler);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const root = document.documentElement;
    const before = root.style.overflow;

    await userEvent.click(canvas.getByText("Abrir"));
    expect(isScrollLocked()).toBe(true);
    expect(root.style.overflow).toBe("hidden");
    // Só há variável quando há barra para compensar: gravar 0px na raiz recalculava o estilo da página inteira.
    expect(root.style.getPropertyValue("--ark-scroll-lock-gap")).toMatch(/^([1-9]\d*px)?$/);
    expect(root.style.paddingRight).toBe(root.style.getPropertyValue("--ark-scroll-lock-gap"));

    // A trava dura até o fim da saída (o scrim ainda está visível enquanto anima).
    // Estado transitório: lido no mesmo passo do close(), sem `await` no meio (sob carga a saída terminava antes).
    dialog.close();
    const closing = { state: dialog.getAttribute("data-ark-state"), locked: isScrollLocked() };
    await expect(closing).toEqual({ state: "closing", locked: true });
    await closed(dialog);
    await waitFor(() => expect(isScrollLocked()).toBe(false));
    expect(root.style.overflow).toBe(before);
    expect(root.style.getPropertyValue("--ark-scroll-lock-gap")).toBe("");

    // Opt-out: a página continua rolando.
    dialog.setAttribute("no-scroll-lock", "");
    dialog.show();
    const opened = {
      state: dialog.getAttribute("data-ark-state"),
      locked: isScrollLocked(),
      overflow: root.style.overflow
    };
    await expect(opened).toEqual({ state: "open", locked: false, overflow: before });
    dialog.close();
    await closed(dialog);
  }
};

export const WarnsOnceWithoutName = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-3";
    const unnamed = createDialog({ lang: "pt" });
    const named = createDialog({ lang: "pt" });
    named.setAttribute("aria-label", "Sem título visível");
    wrap.append(createOpener(unnamed, "Sem nome"), createOpener(named, "Com aria-label"), unnamed, named);
    return wrap;
  },
  // Sem label, aria-label ou aria-labelledby o componente avisa uma vez por elemento, logo depois de abrir.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [unnamed, named] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const original = console.warn;
    const calls: unknown[][] = [];
    console.warn = (...args: unknown[]) => {
      calls.push(args);
    };

    try {
      unnamed.show();
      await Promise.resolve();
      expect(calls.length).toBe(1);
      expect(String(calls[0][0])).toContain("ark-dialog");
      expect(unnamed.querySelector('[data-ark="dialog-title"]')).toBeNull();
      expect(unnamed.querySelector('[data-ark="dialog-close"]')).not.toBeNull();
      unnamed.close();
      await closed(unnamed);

      unnamed.show();
      await Promise.resolve();
      expect(calls.length).toBe(1);
      unnamed.close();
      await closed(unnamed);

      named.show();
      await Promise.resolve();
      expect(calls.length).toBe(1);
      await expect(named).toHaveAttribute("aria-label", "Sem título visível");
      named.close();
      await closed(named);
    } finally {
      console.warn = original;
    }
  }
};

// A regra do foco acima não vale para o ponteiro. Um diálogo aberto por cima de outro e que está fechando ainda recebe
// os cliques durante a animação de saída: o segundo clique de um duplo clique no "Cancelar" de uma confirmação não
// pode contar como clique no scrim do diálogo de baixo e fechá-lo.
export const ClosingDialogOnTopKeepsThePointer = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const form = createDialog({ label: "Formulário", lang: "pt" }, { footer: false });
    const confirm = createDialog({ label: "Descartar?", lang: "pt" }, { footer: false, body: [] });
    const cancel = document.createElement("ark-button");
    cancel.setAttribute("size", "sm");
    cancel.textContent = "Manter";
    cancel.addEventListener("click", () => confirm.close());
    confirm.appendChild(cancel);
    wrap.append(createOpener(form), form, confirm);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [form, confirm] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const cancel = canvas.getByText("Manter");
    const reasons: string[] = [];
    form.addEventListener("ark-close", (event) =>
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason)
    );

    await userEvent.click(canvas.getByText("Abrir"));
    const field = form.querySelector("input");
    await expect(document.activeElement).toBe(field);
    confirm.show();
    await waitFor(() => expect(document.activeElement === cancel).toBe(true));

    await userEvent.click(cancel);
    await expect(confirm).toHaveAttribute("data-ark-state", "closing");
    await userEvent.click(cancel);
    await expect(form).toHaveAttribute("open");
    expect(reasons).toEqual([]);

    await closed(confirm);
    await expect(form).toHaveAttribute("open");
    await expect(document.activeElement).toBe(field);
    form.close();
    await closed(form);
  }
};

// Um diálogo aberto por cima de outro. O de baixo também é um popover aberto, mas não está por cima do trap do de
// cima: foco levado a ele volta, e um clique nele não chega ao alvo e conta como clique no scrim do de cima. Antes o
// trap tratava qualquer popover aberto como "por cima", e o botão do diálogo de baixo fechava-o com o de cima aberto.
export const DialogBelowIsNotOnTop = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const form = createDialog({ label: "Formulário", width: "640", height: "480", lang: "pt" });
    const confirm = createDialog(
      { label: "Descartar?", size: "sm", lang: "pt" },
      { footer: false, body: [createField("Motivo")] }
    );
    wrap.append(createOpener(form), form, confirm);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [form, confirm] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const reasons: string[] = [];
    for (const el of [form, confirm]) {
      el.addEventListener("ark-close", (event) =>
        reasons.push(`${el.getAttribute("label")}:${(event as CustomEvent<{ reason: string }>).detail.reason}`)
      );
    }

    await userEvent.click(canvas.getByText("Abrir"));
    const nome = form.querySelector("input") as HTMLInputElement;
    await waitFor(() => expect(document.activeElement === nome).toBe(true));
    confirm.show();
    const motivo = confirm.querySelector("input") as HTMLInputElement;
    await waitFor(() => expect(document.activeElement === motivo).toBe(true));

    nome.focus();
    await expect(document.activeElement === motivo).toBe(true);
    // Tab com o foco no de cima continua nele.
    await userEvent.tab();
    await expect(confirm.contains(document.activeElement)).toBe(true);

    await userEvent.click(within(form).getByText("Cancelar"));
    expect(reasons).toEqual(["Descartar?:backdrop"]);
    await expect(form).toHaveAttribute("open");
    await closed(confirm);
    // O foco volta a quem o tinha quando o de cima abriu, e o de baixo volta a responder.
    await waitFor(() => expect(document.activeElement === nome).toBe(true));
    await userEvent.click(within(form).getByText("Cancelar"));
    expect(reasons).toEqual(["Descartar?:backdrop", "Formulário:api"]);
    await closed(form);
  }
};

// Quem abriu a confirmação sai da página junto com o fechamento dela (excluir a linha que tinha o botão). Com outro
// diálogo embaixo, o foco vai para ele: para onde estava antes, senão para o foco inicial dele. Ficava no body com um
// modal aberto, e o teclado ficava sem dono: o Esc não chegava ao diálogo. Sem overlay embaixo o foco termina no
// body, como no <dialog> nativo, e o app escolhe o destino no próprio handler.
export const OpenerGoneFocusGoesToTheDialogBelow = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const list = createDialog({ label: "Itens", width: "640", height: "480", lang: "pt" });
    const remove = document.createElement("ark-button");
    remove.setAttribute("size", "sm");
    remove.textContent = "Excluir item";
    (list.querySelector("div") as HTMLElement).append(remove);
    const confirm = createDialog({ label: "Excluir?", size: "sm", lang: "pt" }, { footer: false, body: [] });
    const yes = document.createElement("ark-button");
    yes.setAttribute("size", "sm");
    yes.textContent = "Sim";
    yes.addEventListener("click", () => {
      remove.remove();
      confirm.close();
    });
    confirm.append(yes);
    remove.addEventListener("click", () => confirm.show());
    wrap.append(createOpener(list), list, confirm);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [list, confirm] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const opener = canvas.getByText("Abrir");
    const reasons: string[] = [];
    list.addEventListener("ark-close", (event) => {
      if (event.target === list) reasons.push((event as CustomEvent<{ reason: string }>).detail.reason);
    });

    await userEvent.click(opener);
    const nome = list.querySelector("input") as HTMLInputElement;
    await waitFor(() => expect(document.activeElement === nome).toBe(true));
    await userEvent.click(canvas.getByText("Excluir item"));
    const yes = canvas.getByText("Sim");
    await waitFor(() => expect(document.activeElement === yes).toBe(true));

    await userEvent.click(yes);
    await closed(confirm);
    await expect(canvas.queryByText("Excluir item")).toBeNull();
    await waitFor(() => expect(document.activeElement === nome).toBe(true));

    await userEvent.keyboard("{Escape}");
    expect(reasons).toEqual(["escape"]);
    await closed(list);
    await waitFor(() => expect(document.activeElement === opener).toBe(true));
  }
};

// O elemento focado sai da página com o diálogo aberto (o botão "remover" de uma linha, que some com ela). O
// navegador deixa o foco no body, e ali o Esc não chega ao diálogo: o trap leva o foco ao painel. Se o botão que some
// estava num popover por cima (um toast), o foco volta ao campo onde estava. Um blur() do app, com o elemento ainda
// focável, é escolha dele e fica como está.
export const FocusedElementRemovedStaysInTheDialog = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const dialog = createDialog({ label: "Itens", lang: "pt" });
    const remove = document.createElement("ark-button");
    remove.setAttribute("size", "sm");
    remove.textContent = "Remover linha";
    remove.addEventListener("click", () => remove.remove());
    (dialog.querySelector("div") as HTMLElement).append(remove);
    const above = document.createElement("div");
    above.setAttribute("popover", "manual");
    const undo = document.createElement("button");
    undo.type = "button";
    undo.textContent = "Desfazer";
    undo.addEventListener("click", () => undo.remove());
    above.append(undo);
    wrap.append(createOpener(dialog), dialog, above);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const opener = canvas.getByText("Abrir");

    await userEvent.click(opener);
    const nome = dialog.querySelector("input") as HTMLInputElement;
    await waitFor(() => expect(document.activeElement === nome).toBe(true));

    const remove = canvas.getByText("Remover linha");
    await userEvent.click(remove);
    await expect(remove.isConnected).toBe(false);
    // O último focado saiu: o foco vai ao painel, e não a um controle que um segundo Enter acionaria.
    await waitFor(() => expect(dialog).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(dialog).toHaveAttribute("data-ark-state", "open");

    // O botão que some estava num popover por cima: o foco volta ao campo.
    nome.focus();
    const above = canvasElement.querySelector<HTMLElement>("div[popover]") as HTMLElement;
    above.showPopover();
    const undo = canvas.getByText("Desfazer");
    undo.focus();
    await expect(undo).toHaveFocus();
    await userEvent.click(undo);
    await expect(undo.isConnected).toBe(false);
    await waitFor(() => expect(nome).toHaveFocus());

    // O Firefox e o WebKit não avisam: sem o focusout, quem vê a remoção é o observador do trap, também fora do painel.
    above.append(undo);
    undo.focus();
    await expect(undo).toHaveFocus();
    const swallow = (event: Event): void => event.stopImmediatePropagation();
    window.addEventListener("focusout", swallow, true);
    try {
      undo.remove();
      await waitFor(() => expect(nome).toHaveFocus());
    } finally {
      window.removeEventListener("focusout", swallow, true);
    }
    above.hidePopover();

    // Um blur() do app, com o campo ainda focável, fica como está.
    nome.focus();
    nome.blur();
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(document.activeElement === document.body).toBe(true);

    nome.focus();
    await userEvent.keyboard("{Escape}");
    await closed(dialog);
    await waitFor(() => expect(document.activeElement === opener).toBe(true));
  }
};

// Diálogo A trocado por B no mesmo passo, quando quem "abriu" B é o próprio painel de A (um clique num texto de A foca
// o host, que tem tabindex=-1) ou ninguém (o botão de A ficou `disabled` no clique, e o foco caiu no body antes de B
// abrir). Ao fechar B, o foco volta a quem abriu A: a cadeia de retorno começa no próprio `returnTo`, e o body não
// conta como quem abriu.
export const SwappedDialogReturnsFocusToTheOpener = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const first = createDialog({ label: "Passo 1", lang: "pt" }, { footer: false, body: [] });
    const text = document.createElement("p");
    text.textContent = "Um texto do passo 1";
    const next = document.createElement("ark-button");
    next.setAttribute("size", "sm");
    next.textContent = "Avançar";
    const second = createDialog({ label: "Passo 2", lang: "pt" });
    next.addEventListener("click", () => {
      // O botão fica bloqueado enquanto o passo seguinte abre: o foco sai dele antes da troca.
      next.setAttribute("disabled", "");
      first.close();
      second.show();
    });
    (first.querySelector("div") as HTMLElement).append(text, next);
    wrap.append(createOpener(first), first, second);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [first, second] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const opener = canvas.getByText("Abrir");
    const next = canvas.getByText("Avançar");
    const field = second.querySelector("input") as HTMLInputElement;

    // Clique no texto de A: o host de A é quem tem o foco quando B abre.
    await userEvent.click(opener);
    await waitFor(() => expect(next).toHaveFocus());
    await userEvent.click(canvas.getByText("Um texto do passo 1"));
    await expect(first).toHaveFocus();
    first.close();
    second.show();
    await waitFor(() => expect(field).toHaveFocus());
    await closed(first);
    await userEvent.keyboard("{Escape}");
    await closed(second);
    await waitFor(() => expect(opener).toHaveFocus());

    // Botão de A desabilitado no clique: o foco já estava no body quando B abriu.
    next.removeAttribute("disabled");
    await userEvent.click(opener);
    await waitFor(() => expect(next).toHaveFocus());
    await userEvent.click(next);
    await expect(next).toHaveAttribute("disabled");
    await waitFor(() => expect(field).toHaveFocus());
    await closed(first);
    await userEvent.keyboard("{Escape}");
    await closed(second);
    await waitFor(() => expect(opener).toHaveFocus());
  }
};

// Cada jeito de o elemento focado deixar de aceitar o foco com o diálogo aberto: o foco vai ao painel. A última volta
// barra o focusout antes do trap, como no Firefox e no WebKit, que não o disparam quando o elemento focado sai da
// página: ali quem avisa é a remoção observada no DOM.
export const LostFocusGoesToThePanel = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createScene({ label: "Editar", lang: "pt" }, { footer: false, body: [] }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const body = dialog.querySelector<HTMLElement>(":scope > div:not([data-ark-chrome])") as HTMLElement;
    const field = '<input data-lost aria-label="Campo">';
    const ways: Array<[string, string, (lost: HTMLElement) => void]> = [
      ["disabled", field, (lost) => lost.setAttribute("disabled", "")],
      ["ark-button disabled", "<ark-button data-lost>Ok</ark-button>", (lost) => lost.setAttribute("disabled", "")],
      [
        "fieldset disabled",
        `<fieldset>${field}</fieldset>`,
        (lost) => lost.closest("fieldset")?.setAttribute("disabled", "")
      ],
      ["inert", `<div>${field}</div>`, (lost) => lost.parentElement?.setAttribute("inert", "")],
      ["visibility", `<div>${field}</div>`, (lost) => lost.parentElement?.style.setProperty("visibility", "hidden")],
      ["display", `<div>${field}</div>`, (lost) => lost.parentElement?.style.setProperty("display", "none")],
      [
        "details",
        `<details open><summary>Mais</summary>${field}</details>`,
        (lost) => lost.closest("details")?.removeAttribute("open")
      ],
      ["tabindex", '<div data-lost tabindex="0">Texto</div>', (lost) => lost.removeAttribute("tabindex")],
      ["href", '<a data-lost href="#lost">Texto</a>', (lost) => lost.removeAttribute("href")],
      ["removed", field, (lost) => lost.remove()]
    ];

    await userEvent.click(canvas.getByText("Abrir"));
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(true));
    const focusLost = async (html: string): Promise<HTMLElement> => {
      body.innerHTML = html;
      const lost = body.querySelector<HTMLElement>("[data-lost]") as HTMLElement;
      lost.focus();
      await expect(lost).toHaveFocus();
      return lost;
    };
    for (const [name, html, lose] of ways) {
      lose(await focusLost(html));
      await waitFor(() => expect(dialog, name).toHaveFocus());
    }

    const lost = await focusLost(field);
    const swallow = (event: Event): void => event.stopImmediatePropagation();
    window.addEventListener("focusout", swallow, true);
    try {
      lost.remove();
      await waitFor(() => expect(dialog).toHaveFocus());
    } finally {
      window.removeEventListener("focusout", swallow, true);
    }

    await userEvent.keyboard("{Escape}");
    await closed(dialog);
  }
};

// O campo focado fica `disabled` com o diálogo aberto (o formulário durante o envio; o mesmo com um controle que um
// componente desabilita sozinho, como a seta do ark-carousel no último slide): o navegador larga o foco no body, onde o
// Esc não chega ao diálogo. O trap leva o foco ao painel, e não a outro controle: no botão de fechar, o Enter que o
// usuário repete durante o envio fechava o diálogo; num campo, enviava de novo.
export const DisabledFocusedFieldKeepsTheDialogUsable = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const dialog = createDialog({ label: "Editar", lang: "pt" }, { footer: false, body: [] });
    const form = document.createElement("form");
    const nome = createField("Nome");
    const salvar = document.createElement("ark-button");
    salvar.setAttribute("type", "submit");
    salvar.setAttribute("size", "sm");
    salvar.textContent = "Salvar";
    form.className = "flex flex-col gap-3";
    form.append(nome, salvar);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      // Envio em curso: o campo e o botão ficam bloqueados até a resposta.
      nome.setAttribute("disabled", "");
      salvar.setAttribute("loading", "");
    });
    (dialog.querySelector("div") as HTMLElement).append(form);
    wrap.append(createOpener(dialog), dialog);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const opener = canvas.getByText("Abrir");
    const form = dialog.querySelector("form") as HTMLFormElement;
    let submits = 0;
    form.addEventListener("submit", () => submits++);
    const reasons: string[] = [];
    dialog.addEventListener("ark-close", (event) => {
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason);
    });

    await userEvent.click(opener);
    const nome = dialog.querySelector("input") as HTMLInputElement;
    await waitFor(() => expect(nome).toHaveFocus());

    // Enter envia; o campo fica desabilitado e o foco vai ao painel, não ao botão de fechar nem a outro controle.
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(submits).toBe(1));
    await expect(nome).toBeDisabled();
    await waitFor(() => expect(dialog).toHaveFocus());

    // Enter repetido durante o envio: nada acontece.
    await userEvent.keyboard("{Enter}");
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(submits).toBe(1);
    await expect(dialog).toHaveAttribute("data-ark-state", "open");

    // O envio falhou e o campo voltou: o Esc fecha, e o foco volta a quem abriu.
    (nome.closest("ark-input") as HTMLElement).removeAttribute("disabled");
    await userEvent.keyboard("{Escape}");
    expect(reasons).toEqual(["escape"]);
    await closed(dialog);
    await waitFor(() => expect(opener).toHaveFocus());
  }
};

// Uma confirmação aberta pelo campo que ficou `disabled` fecha com ele ainda assim: o foco não tem a quem voltar, e ia
// ao botão de fechar do diálogo de baixo, onde o Enter seguinte o fechava. Fica no painel.
export const ConfirmationOverADisabledFieldKeepsTheDialogOpen = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    const form = createDialog({ label: "Editar", width: "640", height: "480", lang: "pt" }, { footer: false });
    const confirm = createDialog({ label: "Enviar?", size: "sm", lang: "pt" }, { footer: false, body: [] });
    const keep = document.createElement("ark-button");
    keep.setAttribute("size", "sm");
    keep.textContent = "Voltar";
    keep.addEventListener("click", () => confirm.close());
    confirm.append(keep);
    wrap.append(createOpener(form), form, confirm);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [form, confirm] = Array.from(canvasElement.querySelectorAll("ark-dialog")) as DialogEl[];
    const opener = canvas.getByText("Abrir");

    await userEvent.click(opener);
    const nome = form.querySelector("input") as HTMLInputElement;
    await waitFor(() => expect(nome).toHaveFocus());

    // O campo é quem tem o foco quando a confirmação abre, e fica desabilitado até a resposta.
    confirm.show();
    (nome.closest("ark-input") as HTMLElement).setAttribute("disabled", "");
    await waitFor(() => expect(canvas.getByText("Voltar")).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await closed(confirm);
    await waitFor(() => expect(form).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(form).toHaveAttribute("data-ark-state", "open");

    await userEvent.keyboard("{Escape}");
    await closed(form);
    await waitFor(() => expect(opener).toHaveFocus());
  }
};

// Foco no body com um overlay aberto e nada para o trap trazer de volta: um blur() do app, ou um clique no texto de um
// toast (o toaster é um popover por cima, fora do trap). O Esc morria ali até um Tab; o trap do topo o entrega ao
// overlay. Ficam de fora o Esc que o app já cancelou, o de um diálogo `persistent` (entregue, mas ele não fecha) e o de
// um popover `auto` aberto (um menu), que é do navegador.
export const EscapeReachesTheOverlayWithFocusOnBody = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = createScene({ label: "Editar", lang: "pt" });
    const dialog = wrap.querySelector("ark-dialog") as DialogEl;
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = "escape-menu-trigger";
    trigger.textContent = "Mais";
    const menu = document.createElement("ark-menu");
    menu.setAttribute("for", trigger.id);
    const item = document.createElement("ark-menu-item");
    item.textContent = "Duplicar";
    menu.append(item);
    (dialog.querySelector("div") as HTMLElement).append(trigger, menu);

    const drawer = document.createElement("ark-drawer");
    drawer.setAttribute("label", "Filtros");
    drawer.append(createField("Busca"));
    const palette = document.createElement("ark-command-palette");
    palette.setAttribute("label", "Comandos");
    wrap.append(drawer, palette, document.createElement("ark-toaster"));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const menu = canvasElement.querySelector("ark-menu") as HTMLElement & { hide(): void };
    const opener = canvas.getByText("Abrir");
    const nome = dialog.querySelector("input") as HTMLInputElement;
    const reasons: string[] = [];
    dialog.addEventListener("ark-close", (event) => {
      if (event.target === dialog) reasons.push((event as CustomEvent<{ reason: string }>).detail.reason);
    });
    const open = async (): Promise<void> => {
      await userEvent.click(opener);
      await waitFor(() => expect(nome).toHaveFocus());
    };
    const blur = async (): Promise<void> => {
      (document.activeElement as HTMLElement).blur();
      await expect(document.body).toHaveFocus();
    };

    // blur() do app. O listener do app no host recebe uma tecla só.
    await open();
    await blur();
    const keys: string[] = [];
    const record = (event: KeyboardEvent): void => {
      keys.push(event.key);
    };
    dialog.addEventListener("keydown", record, true);
    await userEvent.keyboard("{Escape}");
    dialog.removeEventListener("keydown", record, true);
    expect(keys).toEqual(["Escape"]);
    expect(reasons).toEqual(["escape"]);
    await closed(dialog);
    await waitFor(() => expect(opener).toHaveFocus());

    // Clique no texto de um toast.
    await open();
    const id = toast("Rascunho salvo", { duration: 60000 });
    await userEvent.click(await canvas.findByText("Rascunho salvo"));
    await expect(document.body).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(reasons).toEqual(["escape", "escape"]);
    await closed(dialog);
    toast.dismiss(id);

    // O Esc que o app já cancelou não fecha; nem o de um diálogo persistent.
    await open();
    await blur();
    const cancel = (event: Event): void => event.preventDefault();
    window.addEventListener("keydown", cancel, true);
    await userEvent.keyboard("{Escape}");
    window.removeEventListener("keydown", cancel, true);
    await expect(dialog).toHaveAttribute("data-ark-state", "open");
    dialog.setAttribute("persistent", "");
    await userEvent.keyboard("{Escape}");
    await expect(dialog).toHaveAttribute("data-ark-state", "open");
    dialog.removeAttribute("persistent");

    // Menu aberto: o Esc é dele (o navegador o fecha; a tecla sintética do teste não), e o diálogo fica.
    const trigger = canvas.getByText("Mais");
    await userEvent.click(trigger);
    await waitFor(() => expect(menu.matches(":popover-open")).toBe(true));
    await blur();
    await userEvent.keyboard("{Escape}");
    await expect(dialog).toHaveAttribute("data-ark-state", "open");
    menu.hide();
    await waitFor(() => expect(menu.matches(":popover-open")).toBe(false));
    await expect(trigger).toHaveFocus();
    await blur();
    await userEvent.keyboard("{Escape}");
    expect(reasons).toEqual(["escape", "escape", "escape"]);
    await closed(dialog);

    // Gaveta e paleta.
    for (const tag of ["ark-drawer", "ark-command-palette"]) {
      const overlay = canvasElement.querySelector(tag) as DialogEl;
      overlay.show();
      await waitFor(() => expect(overlay.contains(document.activeElement), tag).toBe(true));
      await blur();
      await userEvent.keyboard("{Escape}");
      await closed(overlay);
    }
  }
};

// O foco inicial e o `ark-open` saem num microtask depois de `open` mudar, e não na hora: um framework que grava a
// prop dentro da própria atualização (o React, no commit) ainda mexe no foco antes de terminar. O que isso não pode
// custar: o campo que o app foca logo depois de abrir continua com o foco, quem o recebe de volta ao fechar é o
// elemento focado antes de abrir (e não esse campo), e abrir e fechar no mesmo passo ainda publica o par de eventos
// inteiro e em ordem.
export const OpenSettlesAfterTheCurrentStep = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => createScene({ label: "Editar", lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector("ark-dialog") as DialogEl;
    const opener = canvas.getByText("Abrir");
    const events: string[] = [];
    dialog.addEventListener("ark-open", () => events.push("open"));
    dialog.addEventListener("ark-close", () => events.push("close"));
    opener.focus();

    dialog.show();
    const [nome, url] = Array.from(dialog.querySelectorAll("input"));
    url.focus();
    await Promise.resolve();
    expect(events).toEqual(["open"]);
    expect(document.activeElement === url).toBe(true);
    dialog.close();
    await closed(dialog);
    await waitFor(() => expect(document.activeElement === opener).toBe(true));

    events.length = 0;
    dialog.show();
    dialog.close();
    expect(events).toEqual(["open", "close"]);
    await closed(dialog);
    expect(events).toEqual(["open", "close"]);
    expect(document.activeElement === opener).toBe(true);

    events.length = 0;
    dialog.show();
    dialog.close();
    dialog.show();
    await Promise.resolve();
    expect(events).toEqual(["open", "close", "open"]);
    await waitFor(() => expect(document.activeElement === nome).toBe(true));
    await userEvent.keyboard("{Escape}");
    await closed(dialog);
    expect(events).toEqual(["open", "close", "open", "close"]);
    await waitFor(() => expect(document.activeElement === opener).toBe(true));
  }
};

// Inserido já aberto (um framework que só renderiza o diálogo enquanto ele está aberto): o foco inicial espera os
// filhos conectarem. Antes ele era escolhido no connectedCallback do diálogo, quando o ark-input do corpo ainda não
// tinha montado o <input>, e caía no botão de fechar.
export const OpenOnInsertFocusesField = {
  // Cena de teste: o conteúdo só existe durante o play e a tela fica vazia depois dele, então ela fica fora da
  // sidebar e da Docs; a suíte continua rodando.
  tags: ["!dev", "!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = document.createElement("ark-dialog") as DialogEl;
    dialog.setAttribute("label", "Novo projeto");
    dialog.setAttribute("open", "");
    const field = document.createElement("ark-input");
    field.setAttribute("label", "Nome");
    dialog.append(field);
    let opened = 0;
    dialog.addEventListener("ark-open", () => opened++);
    (canvasElement.firstElementChild as HTMLElement).append(dialog);

    await waitFor(() => expect(document.activeElement === field.querySelector("input")).toBe(true));
    await expect(opened).toBe(1);
    // O trap criado no microtask é o mesmo de uma abertura comum: Tab continua dentro do diálogo e Esc fecha.
    await userEvent.tab();
    await expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard("{Escape}");
    await closed(dialog);
  }
};

// O foco inicial é o primeiro focável do corpo, e só o cabeçalho do próprio diálogo fica de fora. O controle dos
// componentes desenhados (a caixa do checkbox e do radio, o botão do file-input, a barra do kv-editor) é chrome
// deles, marcado `data-ark-chrome` como o cabeçalho: descartar tudo o que tinha essa marca fazia o foco pular o
// primeiro controle do corpo e cair no rodapé (ou no botão de fechar, sem rodapé).
export const InitialFocusOnDrawnControls = {
  // Cena de teste: o conteúdo só existe durante o play e a tela fica vazia depois dele, então ela fica fora da
  // sidebar e da Docs; a suíte continua rodando.
  tags: ["!dev", "!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const tag of ["ark-checkbox", "ark-radio", "ark-file-input", "ark-kv-editor"]) {
      const control = document.createElement(tag);
      control.setAttribute("label", "Opção");
      const dialog = createDialog({ label: "Preferências", lang: "pt" }, { body: [control] });
      (canvasElement.firstElementChild as HTMLElement).append(dialog);

      dialog.show();
      await waitFor(() => expect(control.contains(document.activeElement)).toBe(true));
      // O botão de fechar do cabeçalho continua fora da escolha, mesmo sendo o primeiro focável do painel.
      await expect(dialog.querySelector('[data-ark="dialog-header"]')?.contains(document.activeElement)).toBe(false);

      dialog.close();
      await closed(dialog);
      dialog.remove();
    }
  }
};

export const TestHooks = {
  render: () => createScene({ label: "Confirmar", lang: "pt", testid: "confirm" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const dialog = canvasElement.querySelector("ark-dialog")!;

    await expect(dialog).toHaveAttribute("data-ark", "dialog");
    await expect(dialog).toHaveAttribute("data-testid", "confirm");
    await expect(dialog.querySelector('[data-ark="dialog-header"]')).toHaveAttribute("data-testid", "confirm-header");
    await expect(dialog.querySelector('[data-ark="dialog-title"]')).toHaveAttribute("data-testid", "confirm-title");
    await expect(dialog.querySelector('[data-ark="dialog-close"]')).toHaveAttribute("data-testid", "confirm-close");
    // O rodapé é o filho slot="footer" do usuário, marcado no lugar.
    await expect(dialog.querySelector('[slot="footer"]')).toHaveAttribute("data-ark", "dialog-footer");
    await expect(dialog.querySelector('[slot="footer"]')).toHaveAttribute("data-testid", "confirm-footer");
  }
};
