import type { ArkTheme, ArkToastPosition } from "@tooark/core";
import { announce, toast } from "@tooark/core";
import type { ArkToaster } from "@tooark/web-components";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/ArkToaster",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Toaster inspirado no Sonner com API programática: tipos de toast, posição configurável, rich colors, botões de ação/cancelamento e dismiss global."
      }
    }
  },
  argTypes: withDocs("ark-toaster", {
    theme: { control: "select", options: ["auto", "light", "dark"] },
    lang: { control: "select", options: ["en", "pt", "es"] },
    position: {
      control: "select",
      options: ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"]
    },
    richColors: { control: "boolean" },
    closeButton: { control: "boolean" },
    maxVisible: { control: { type: "number", min: 1, max: 8, step: 1 } },
    duration: { control: { type: "number", min: 0, max: 12000, step: 200 } }
  }),
  args: {
    theme: "light",
    lang: "en",
    position: "bottom-right",
    richColors: false,
    closeButton: true,
    maxVisible: 4,
    duration: 4000
  }
};

export default meta;

type StoryArgs = {
  theme: ArkTheme;
  lang: "en" | "pt" | "es";
  position: ArkToastPosition;
  richColors: boolean;
  closeButton: boolean;
  maxVisible: number;
  duration: number;
  testid?: string;
};

// Títulos dos cards na ordem da pilha (o mais novo primeiro).
function titlesOf(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll('[data-ark="toaster-toast-title"]')).map((title) => title.textContent ?? "");
}

function cardOf(root: HTMLElement, title: string): HTMLElement {
  return within(root).getByText(title).closest<HTMLElement>('[data-ark="toaster-toast"]')!;
}

function closeOf(root: HTMLElement, title: string): HTMLButtonElement {
  return cardOf(root, title).querySelector<HTMLButtonElement>('[data-ark="toaster-toast-close"]')!;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** O texto que a região do `announce()` tem agora: é o que o leitor de tela fala. */
function spoken(politeness: "polite" | "assertive"): string {
  return document.querySelector(`[data-ark="announcer-${politeness}"]`)?.textContent ?? "";
}

// Espera o anúncio, e a janela do `announce()` passar: um toast nesse mesmo instante ainda sairia junto com ele.
async function expectSpoken(politeness: "polite" | "assertive", text: string): Promise<void> {
  await waitFor(() => expect(spoken(politeness)).toBe(text));
  await wait(20);
}

function createButton(label: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.style.padding = "10px 14px";
  button.style.borderRadius = "10px";
  button.style.border = "1px solid #cbd5e1";
  button.style.background = "#ffffff";
  button.style.cursor = "pointer";
  button.addEventListener("click", onClick);
  return button;
}

// Atributos do toaster a partir dos args da story.
function configureToaster(toaster: HTMLElement, args: StoryArgs): void {
  toaster.setAttribute("theme", args.theme);
  toaster.setAttribute("lang", args.lang || "en");
  toaster.setAttribute("position", args.position);
  toaster.setAttribute("max-visible", String(args.maxVisible));
  toaster.setAttribute("duration", String(args.duration));
  toaster.toggleAttribute("rich-colors", Boolean(args.richColors));
  if (args.closeButton) toaster.removeAttribute("close-button");
  else toaster.setAttribute("close-button", "false");
  if (args.testid) toaster.setAttribute("testid", args.testid);
  else toaster.removeAttribute("testid");
}

function listenToRetry(toaster: HTMLElement, duration: () => number): void {
  toaster.addEventListener("ark-toast-action", (event) => {
    const detail = (event as CustomEvent<{ id: string; actionId: string | null }>).detail;
    if (detail.actionId === "retry-publish") {
      toast.info("Tentando novamente", {
        description: "Nova tentativa iniciada.",
        duration: duration()
      });
    }
  });
}

// Na página Docs todas as stories ficam na mesma página, e o serviço `toast()` fala com todo `ark-toaster` montado:
// com um por exemplo, cada toast apareceria uma vez por exemplo. Lá os exemplos dividem um único toaster, no fim do
// <body>, que assume a configuração do exemplo em que se clica.
const DOCS_TOASTER_ID = "ark-toaster-da-docs";
let docsDuration = 4000;
function docsToaster(): HTMLElement {
  let toaster = document.getElementById(DOCS_TOASTER_ID);
  if (!toaster) {
    toaster = document.createElement("ark-toaster");
    toaster.id = DOCS_TOASTER_ID;
    listenToRetry(toaster, () => docsDuration);
    document.body.appendChild(toaster);
  }
  return toaster;
}

function renderToaster(args: StoryArgs, context?: { viewMode?: string }): HTMLElement {
  const inDocs = context?.viewMode === "docs";
  const page = document.createElement("section");
  page.style.minHeight = inDocs ? "0" : "100vh";
  page.style.padding = "40px";
  page.style.background = "linear-gradient(140deg, #f8fafc 0%, #e2e8f0 100%)";

  const title = document.createElement("h2");
  title.textContent = "ArkToaster Playground";
  title.style.fontSize = "28px";
  title.style.fontWeight = "700";
  title.style.marginBottom = "10px";

  const subtitle = document.createElement("p");
  subtitle.textContent = "Dispare diferentes toasts para validar o comportamento no estilo Sonner.";
  subtitle.style.fontSize = "14px";
  subtitle.style.opacity = "0.8";
  subtitle.style.marginBottom = "20px";

  const controls = document.createElement("div");
  controls.style.display = "flex";
  controls.style.flexWrap = "wrap";
  controls.style.gap = "10px";

  controls.appendChild(
    createButton("Default", () => {
      toast("Projeto salvo", {
        description: "Alterações publicadas no repositório.",
        duration: args.duration
      });
    })
  );

  controls.appendChild(
    createButton("Success", () => {
      toast.success("Upload concluido", {
        description: "3 arquivos enviados com sucesso.",
        duration: args.duration
      });
    })
  );

  controls.appendChild(
    createButton("Info", () => {
      toast.info("Nova versão disponível", {
        description: "Atualize para acessar os novos componentes.",
        duration: args.duration
      });
    })
  );

  controls.appendChild(
    createButton("Warning", () => {
      toast.warning("Conexão instável", {
        description: "Reconectando ao servidor...",
        duration: args.duration
      });
    })
  );

  controls.appendChild(
    createButton("Error", () => {
      toast.error("Falha ao publicar", {
        description: "Tente novamente em alguns instantes.",
        actionLabel: "Retry",
        actionId: "retry-publish",
        cancelLabel: "Close",
        duration: 0
      });
    })
  );

  controls.appendChild(
    createButton("Loading", () => {
      const id = toast.loading("Processando pagamento", {
        description: "Validando dados de cobranca.",
        duration: 0
      });

      window.setTimeout(() => {
        toast.dismiss(id);
        toast.success("Pagamento confirmado", {
          description: "Recibo enviado para o email.",
          duration: args.duration
        });
      }, 1800);
    })
  );

  controls.appendChild(
    createButton("Dismiss all", () => {
      toast.dismiss();
    })
  );

  page.appendChild(title);
  page.appendChild(subtitle);
  page.appendChild(controls);

  if (inDocs) {
    // Antes do clique no botão: o toaster compartilhado assume a configuração deste exemplo.
    page.addEventListener(
      "pointerdown",
      () => {
        docsDuration = args.duration;
        configureToaster(docsToaster(), args);
      },
      { capture: true }
    );
    docsToaster();
    return page;
  }

  const toaster = document.createElement("ark-toaster");
  configureToaster(toaster, args);
  listenToRetry(toaster, () => args.duration);
  page.appendChild(toaster);

  return page;
}

export const Playground = {
  render: renderToaster
};

export const DarkTopCenter = {
  args: {
    theme: "dark",
    position: "top-center",
    richColors: true
  },
  render: renderToaster
};

export const BottomLeftPersistent = {
  args: {
    position: "bottom-left",
    duration: 0,
    closeButton: true
  },
  render: renderToaster
};

export const FluxoDeDismiss = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: dispara um toast, verifica a exibição, fecha pelo botão Close e aguarda a animação de saída remover o card do DOM."
      }
    }
  },
  args: {
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Default" }));

    const title = await canvas.findByText("Projeto salvo");
    await expect(title).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Close" }));

    // arkExit anima a saída antes de remover o card do DOM
    await waitFor(() => expect(canvas.queryByText("Projeto salvo")).not.toBeInTheDocument());
  }
};

export const TopLayer = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          'A pilha é um `popover="manual"` próprio: entra no top layer com o primeiro toast e sai quando esvazia, sem z-index. Um toast que chega com um diálogo aberto fica por cima do scrim, porque a pilha reentra no top layer a cada toast novo.'
      }
    }
  },
  args: {
    duration: 0
  },
  render: (args: StoryArgs) => {
    const page = renderToaster(args);
    const dialog = document.createElement("ark-dialog");
    dialog.setAttribute("label", "Diálogo aberto");
    dialog.setAttribute("lang", "pt");
    const body = document.createElement("p");
    body.textContent = "Dispare um toast com este diálogo aberto: ele aparece por cima do scrim.";
    dialog.appendChild(body);
    const footer = document.createElement("div");
    footer.setAttribute("slot", "footer");
    footer.appendChild(
      createButton("Toast por cima", () => {
        toast.success("Por cima do diálogo", { duration: args.duration });
      })
    );
    dialog.appendChild(footer);
    page.querySelector("div")?.appendChild(createButton("Abrir diálogo", () => dialog.setAttribute("open", "")));
    page.appendChild(dialog);
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const stack = canvasElement.querySelector<HTMLElement>('[data-ark="toaster"]')!;
    await expect(stack).toHaveAttribute("popover", "manual");
    expect(stack.matches(":popover-open")).toBe(false);
    expect(getComputedStyle(stack).display).toBe("none");

    await userEvent.click(canvas.getByRole("button", { name: "Default" }));
    await canvas.findByText("Projeto salvo");
    expect(stack.matches(":popover-open")).toBe(true);
    expect(getComputedStyle(stack).display).toBe("flex");

    // Diálogo aberto depois da pilha: o toast seguinte reentra no top layer e fica por cima do scrim.
    await userEvent.click(canvas.getByRole("button", { name: "Abrir diálogo" }));
    const dialog = canvasElement.querySelector<HTMLElement>("ark-dialog")!;
    await waitFor(() => expect(dialog.matches(":popover-open")).toBe(true));
    await userEvent.click(canvas.getByRole("button", { name: "Toast por cima" }));
    const card = (await canvas.findByText("Por cima do diálogo")).closest<HTMLElement>('[data-ark="toaster-toast"]')!;
    // O cartão anima a entrada e a pilha reentra no top layer: o ponto é conferido até assentar, não lido uma vez.
    await waitFor(() => {
      expect(card.getAnimations().length).toBe(0);
      const rect = card.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      expect(card.contains(hit)).toBe(true);
    });

    (dialog as HTMLElement & { close(): void }).close();
    await waitFor(() => expect(dialog).not.toHaveAttribute("data-ark-state"));

    // Esvaziar a pilha a tira do top layer.
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss all" }));
    await waitFor(() => expect(stack.matches(":popover-open")).toBe(false));
    expect(getComputedStyle(stack).display).toBe("none");
  }
};

export const TiposAcoesERichColors = {
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: cada tipo do serviço (`toast.success/info/warning/error/loading`) ganha ícone e, com `rich-colors`, a paleta do intent; o botão de ação emite `ark-toast-action` e o de cancelamento só fecha; o mais novo fica no topo e o excedente de `max-visible` espera na fila, voltando quando um card sai."
      }
    }
  },
  args: {
    richColors: true,
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const toaster = canvasElement.querySelector<ArkToaster>("ark-toaster")!;
    const actions: Array<{ id: string; actionId: string | null }> = [];
    toaster.addEventListener("ark-toast-action", (event) => {
      actions.push((event as CustomEvent<{ id: string; actionId: string | null }>).detail);
    });

    await userEvent.click(canvas.getByRole("button", { name: "Success" }));
    await userEvent.click(canvas.getByRole("button", { name: "Info" }));
    await userEvent.click(canvas.getByRole("button", { name: "Warning" }));
    await userEvent.click(canvas.getByRole("button", { name: "Error" }));
    await canvas.findByText("Falha ao publicar");
    expect(titlesOf(canvasElement)).toEqual([
      "Falha ao publicar",
      "Conexão instável",
      "Nova versão disponível",
      "Upload concluido"
    ]);

    // A cor calculada, e não a classe: com duas classes de fundo no mesmo nó vale a que vem depois na folha. O tom do
    // tipo é uma imagem, que o `textContrast` não lê: o texto é medido num filho do card pintado com o mesmo tom.
    const expectType = (title: string, type: string, intent: string): void => {
      const card = cardOf(canvasElement, title);
      expect(card).toHaveAttribute("data-toast-type", type);
      const soft = `var(--ark-color-${intent}-soft)`;
      const sample = document.createElement("div");
      const text = document.createElement("span");
      sample.append(text);
      card.append(sample);
      sample.style.background = `linear-gradient(${soft}, ${soft})`;
      expect(getComputedStyle(card).backgroundImage, title).toBe(getComputedStyle(sample).backgroundImage);
      sample.style.background = soft;
      for (const el of card.querySelectorAll<HTMLElement>("h4, p, button")) {
        // O botão de ação tem fundo próprio.
        const own = el.dataset.ark === "toaster-toast-action";
        text.style.color = getComputedStyle(el).color;
        expect(textContrast(own ? el : text), `${el.textContent} em ${title}`).toBeGreaterThanOrEqual(4.5);
      }
      sample.remove();
    };
    // No escuro a página da story continua clara: um card translúcido perderia o texto.
    for (const theme of ["dark", "light"]) {
      toaster.setAttribute("theme", theme);
      expectType("Upload concluido", "success", "success");
      expectType("Nova versão disponível", "info", "info");
      expectType("Conexão instável", "warning", "warning");
      expectType("Falha ao publicar", "error", "danger");
    }

    // Ação: emite ark-toast-action com o actionId e fecha o toast; a story responde com um toast informativo,
    // disparado enquanto o card sai (re-render no meio da saída).
    await userEvent.click(
      cardOf(canvasElement, "Falha ao publicar").querySelector('[data-ark="toaster-toast-action"]')!
    );
    expect(actions).toEqual([{ id: expect.stringMatching(/^ark-toast-/), actionId: "retry-publish" }]);
    await canvas.findByText("Tentando novamente");
    // O toast de resposta é o quinto: com max-visible 4 o mais antigo espera na fila e volta quando um card sai.
    expect(canvas.queryByText("Upload concluido")).not.toBeInTheDocument();
    await waitFor(() => expect(canvas.queryByText("Falha ao publicar")).not.toBeInTheDocument());
    expect(titlesOf(canvasElement)).toEqual([
      "Tentando novamente",
      "Conexão instável",
      "Nova versão disponível",
      "Upload concluido"
    ]);

    // Cancelamento: só fecha, sem evento.
    await userEvent.click(canvas.getByRole("button", { name: "Error" }));
    await canvas.findByText("Falha ao publicar");
    await userEvent.click(
      cardOf(canvasElement, "Falha ao publicar").querySelector('[data-ark="toaster-toast-cancel"]')!
    );
    await waitFor(() => expect(canvas.queryByText("Falha ao publicar")).not.toBeInTheDocument());
    expect(actions).toHaveLength(1);

    // Loading entra no topo e não expira sozinho (direto pelo serviço: o botão da demo agenda um timer de 1,8 s
    // que vazaria para a story seguinte).
    toast.loading("Processando pagamento", { description: "Validando dados de cobranca." });
    await canvas.findByText("Processando pagamento");
    expect(titlesOf(canvasElement)).toEqual([
      "Processando pagamento",
      "Tentando novamente",
      "Conexão instável",
      "Nova versão disponível"
    ]);
    expectType("Processando pagamento", "loading", "info");

    await userEvent.click(canvas.getByRole("button", { name: "Dismiss all" }));
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
  }
};

export const TipoNoIcone = {
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: sem `rich-colors` o cartão fica neutro e o tipo aparece no ícone, pelo desenho e pela cor, nos dois temas; o `loading` gira. O cartão leva o tipo em `data-toast-type`."
      }
    }
  },
  args: {
    duration: 0,
    maxVisible: 7
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const toaster = canvasElement.querySelector<ArkToaster>("ark-toaster")!;
    const intents = {
      default: "",
      success: "success",
      info: "info",
      warning: "warning",
      error: "danger",
      loading: "info"
    };
    const types = Object.keys(intents) as (keyof typeof intents)[];
    for (const type of types) toaster.toast({ title: `Aviso ${type}`, type });

    for (const theme of ["dark", "light"]) {
      toaster.setAttribute("theme", theme);
      const drawings = types.map((type) => {
        const card = cardOf(canvasElement, `Aviso ${type}`);
        const icon = card.querySelector<HTMLElement>('span[aria-hidden="true"]')!;
        expect(card).toHaveAttribute("data-toast-type", type);
        expect(getComputedStyle(card).backgroundImage, type).toBe("none");
        expect(icon, type).toHaveTextContent("");
        const sample = document.createElement("span");
        sample.style.color = `var(--ark-color-${intents[type] ? `${intents[type]}-soft-fg` : "fg-soft"})`;
        card.append(sample);
        expect(getComputedStyle(icon).color, type).toBe(getComputedStyle(sample).color);
        sample.remove();
        expect(textContrast(icon), type).toBeGreaterThanOrEqual(3);
        expect(icon.querySelectorAll(".ark-animate-spin")).toHaveLength(type === "loading" ? 1 : 0);
        return icon.innerHTML;
      });
      expect(new Set(drawings).size).toBe(types.length);
    }
    // Um tipo que não existe, de um evento montado à mão, fica com o ícone do padrão.
    window.dispatchEvent(new CustomEvent("ark-toast", { detail: { title: "Aviso solto", type: "outro" } }));
    const [unknown, plain] = ["solto", "default"].map((name) =>
      cardOf(canvasElement, `Aviso ${name}`).querySelector('span[aria-hidden="true"]')
    );
    expect(unknown?.innerHTML).toBe(plain?.innerHTML);

    toaster.dismiss();
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
  }
};

export const Posicoes = {
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: as seis posições ancoram a pilha nos cantos e no centro; a entrada desce nas de cima e sobe nas de baixo, a saída vai para o lado da borda (fade no centro). Valor inválido cai em bottom-right."
      }
    }
  },
  args: {
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const toaster = canvasElement.querySelector<ArkToaster>("ark-toaster")!;
    // As bordas da tela de que o card fica a 16 px.
    const edge = (start: number, end: number, first: string, last: string): string => {
      if (Math.abs(start - end) < 1) return "center";
      if (Math.abs(start - 16) < 1) return first;
      return Math.abs(end - 16) < 1 ? last : `${start} e ${end}`;
    };
    const place = (card: HTMLElement): string => {
      const { left, right, top, bottom } = card.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      return `${edge(top, clientHeight - bottom, "top", "bottom")}-${edge(left, clientWidth - right, "left", "right")}`;
    };
    const expected: Array<[string, string]> = [
      ["top-left", "top-left"],
      ["top-center", "top-center"],
      ["top-right", "top-right"],
      ["bottom-left", "bottom-left"],
      ["bottom-center", "bottom-center"],
      ["bottom-right", "bottom-right"],
      ["middle", "bottom-right"],
      ["TOP-LEFT", "top-left"]
    ];

    for (const [position, where] of expected) {
      toaster.setAttribute("position", position);

      const id = toast(`Posição ${position}`);
      const card = cardOf(canvasElement, `Posição ${position}`);
      expect(card.getAnimations().length, `entrada em ${position}`).toBeGreaterThan(0);
      await waitFor(() => expect(card.getAnimations()).toHaveLength(0));
      expect(place(card), position).toBe(where);

      toast.dismiss(id);
      expect(card.getAnimations().length, `saída em ${position}`).toBeGreaterThan(0);
      await waitFor(() => expect(canvas.queryByText(`Posição ${position}`)).not.toBeInTheDocument());
    }
  }
};

export const AutoDismissEFila = {
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: `duration` do host vale para toasts sem duração própria e o timer para enquanto o toast espera na fila de `max-visible` e quando o host sai do DOM; o mesmo `id` substitui o toast; valores inválidos dos atributos caem nos padrões e um evento sem título é ignorado."
      }
    }
  },
  args: {
    duration: 300,
    maxVisible: 2
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const toaster = canvasElement.querySelector<ArkToaster>("ark-toaster")!;
    const cards = (): number => canvasElement.querySelectorAll('[data-ark="toaster-toast"]').length;

    // Três toasts sem duração própria com max-visible 2: o primeiro espera na fila com o relógio parado e só
    // aparece (e conta os seus 300 ms) quando os outros expiram.
    toast("Primeiro");
    toast("Segundo");
    toast("Terceiro");
    expect(titlesOf(canvasElement)).toEqual(["Terceiro", "Segundo"]);
    await waitFor(() => expect(titlesOf(canvasElement)).toEqual(["Primeiro"]), { interval: 20 });
    await waitFor(() => expect(cards()).toBe(0));

    // Infinity e um atraso maior que o que cabe num timer mantêm o toast, e NaN cai na duração do host: o navegador
    // trataria os três como atraso zero.
    toaster.setAttribute("duration", "0");
    toast("Infinity", { duration: Number.POSITIVE_INFINITY });
    toast("NaN", { duration: Number.NaN });
    await wait(400);
    expect(titlesOf(canvasElement)).toEqual(["NaN", "Infinity"]);
    toast("Um mês", { duration: 2 ** 31 });
    await wait(400);
    expect(titlesOf(canvasElement)).toEqual(["Um mês", "NaN"]);
    toast.dismiss();
    await waitFor(() => expect(cards()).toBe(0));
    toaster.setAttribute("duration", "300");

    // Mesmo id substitui o toast por um card novo; dispensar duas vezes durante a saída não quebra e um toast novo
    // nesse meio tempo entra por cima sem tocar no card que sai (a animação de saída segue nele).
    toast("Um", { id: "fixo", duration: 0 });
    const um = cardOf(canvasElement, "Um");
    toast("Dois", { id: "fixo", duration: 0 });
    expect(titlesOf(canvasElement)).toEqual(["Dois"]);
    const dois = cardOf(canvasElement, "Dois");
    expect(dois).not.toBe(um);
    toast.dismiss("fixo");
    toast.dismiss("fixo");
    toast("Durante a saída", { duration: 0 });
    expect(cardOf(canvasElement, "Dois")).toBe(dois);
    expect(dois.getAnimations().length).toBeGreaterThan(0);
    expect(titlesOf(canvasElement)).toEqual(["Durante a saída", "Dois"]);
    await waitFor(() => expect(titlesOf(canvasElement)).toEqual(["Durante a saída"]));

    // Atributos inválidos: max-visible volta a 4 e duration a 4000 ms; evento sem título é ignorado.
    toaster.setAttribute("max-visible", "abc");
    toaster.setAttribute("duration", "abc");
    for (let i = 1; i <= 5; i++) toast(`Fila ${i}`, { duration: 0 });
    expect(titlesOf(canvasElement)).toEqual(["Fila 5", "Fila 4", "Fila 3", "Fila 2"]);
    window.dispatchEvent(new CustomEvent("ark-toast", { detail: { description: "sem título" } }));
    expect(cards()).toBe(4);
    toast("Base");
    expect(titlesOf(canvasElement)[0]).toBe("Base");

    // Fora do DOM os timers pendentes são cancelados; de volta, a pilha é re-renderizada.
    toaster.remove();
    canvasElement.appendChild(toaster);
    expect(titlesOf(canvasElement)[0]).toBe("Base");
    toaster.dismiss();
    await waitFor(() => expect(cards()).toBe(0));
  }
};

export const PrazoParado = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: com o ponteiro ou o foco num toast, e com a aba oculta, os prazos de todos os toasts à vista param, e depois seguem de onde estavam. Fechar o toast que estava sob o ponteiro solta os outros."
      }
    }
  },
  args: {
    duration: 300
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const toaster = canvasElement.querySelector<ArkToaster>("ark-toaster")!;
    const stack = toaster.querySelector<HTMLElement>('[data-ark="toaster"]')!;
    const empty = (): Promise<void> =>
      waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0), { interval: 20 }) as Promise<void>;
    let visibility: DocumentVisibilityState = "visible";
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
    const show = (state: DocumentVisibilityState): void => {
      visibility = state;
      document.dispatchEvent(new Event("visibilitychange"));
    };

    // Parado no mesmo instante em que nasce, o toast tem o prazo inteiro pela frente quando solta. Só o mínimo é
    // conferido: a máquina ocupada atrasa, e não adianta.
    const holds: [string, () => void, () => void][] = [
      ["ponteiro", () => fireEvent.pointerOver(cardOf(canvasElement, "Um")), () => fireEvent.pointerLeave(stack)],
      ["foco", () => closeOf(canvasElement, "Um").focus(), () => closeOf(canvasElement, "Um").blur()],
      ["aba oculta", () => show("hidden"), () => show("visible")]
    ];
    for (const [name, hold, release] of holds) {
      toast("Um");
      toast("Dois");
      hold();
      await wait(500);
      expect(titlesOf(canvasElement), name).toEqual(["Dois", "Um"]);
      const released = performance.now();
      release();
      await empty();
      expect(performance.now() - released, name).toBeGreaterThanOrEqual(295);
    }

    // Um toast que nasce com a aba oculta espera a pessoa voltar.
    show("hidden");
    toast("Enquanto isso");
    await wait(400);
    expect(titlesOf(canvasElement)).toEqual(["Enquanto isso"]);
    show("visible");
    await empty();
    Reflect.deleteProperty(document, "visibilityState");

    // Quem chegou ao botão pelo teclado tem tempo de apertar.
    const actions: string[] = [];
    toaster.addEventListener("ark-toast-action", (event) => actions.push((event as CustomEvent).detail.actionId));
    toast("Mensagem arquivada", { actionLabel: "Desfazer", actionId: "undo" });
    within(canvasElement).getByRole("button", { name: "Desfazer" }).focus();
    await wait(500);
    await userEvent.keyboard("{Enter}");
    expect(actions).toEqual(["undo"]);
    await empty();

    toast("Fica");
    toast("Fechado");
    fireEvent.pointerOver(cardOf(canvasElement, "Fechado"));
    closeOf(canvasElement, "Fechado").click();
    await empty();
  }
};

export const FocoNoTeclado = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: um toast novo entra por cima sem recriar os cards existentes, então o botão que o usuário de teclado está lendo continua focado (e a pilha não reentra no top layer nesse caso). Trocar um atributo do host recria os cards, sem reanimar a entrada."
      }
    }
  },
  args: {
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const toaster = canvasElement.querySelector<ArkToaster>("ark-toaster")!;

    toast.success("Verde", { duration: 0 });
    toast("Lendo", { duration: 0 });
    const lendo = cardOf(canvasElement, "Lendo");
    const close = lendo.querySelector<HTMLButtonElement>('[data-ark="toaster-toast-close"]')!;
    close.focus();
    expect(document.activeElement).toBe(close);

    toast("Outro", { duration: 0 });
    expect(document.activeElement).toBe(close);
    expect(cardOf(canvasElement, "Lendo")).toBe(lendo);
    expect(titlesOf(canvasElement)).toEqual(["Outro", "Lendo", "Verde"]);
    expect(cardOf(canvasElement, "Verde").className).not.toContain("ark:text-success-soft-fg");

    // Atributo do host: cards recriados com a nova aparência, sem animação de entrada.
    toaster.setAttribute("rich-colors", "");
    const verde = cardOf(canvasElement, "Verde");
    expect(verde.className).toContain("ark:text-success-soft-fg");
    expect(cardOf(canvasElement, "Lendo")).not.toBe(lendo);
    expect(verde.getAnimations()).toHaveLength(0);
    expect(titlesOf(canvasElement)).toEqual(["Outro", "Lendo", "Verde"]);

    toast.dismiss();
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
  }
};

export const AnunciadoAoLeitorDeTela = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: todo toast é anunciado pela região do `announce()`, com título e descrição; erro e alerta interrompem a fala e começam pelo tipo. Avisos seguidos saem num anúncio só, e o mesmo `id` só fala de novo com outro texto."
      }
    }
  },
  args: {
    lang: "pt",
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);

    toast("Projeto salvo", { description: "Alterações publicadas no repositório." });
    await expectSpoken("polite", "Projeto salvo. Alterações publicadas no repositório.");
    toast.error("Falha ao publicar", { description: "Tente de novo!" });
    await expectSpoken("assertive", "Erro: Falha ao publicar. Tente de novo!");
    toast.warning("Conexão instável");
    await expectSpoken("assertive", "Atenção: Conexão instável.");

    // Três toasts em 40 ms: o announce() troca o texto pendente durante 50 ms, e só o último seria lido.
    toast("Um");
    await wait(20);
    toast("Dois");
    await wait(20);
    toast("Três");
    await expectSpoken("polite", "Um. Dois. Três.");
    toast("Quatro");
    await expectSpoken("polite", "Quatro.");

    // Mesmo id: com o mesmo texto não fala de novo, com outro texto fala.
    toast.loading("Enviando", { id: "envio" });
    await expectSpoken("polite", "Enviando.");
    announce("Outro assunto");
    await expectSpoken("polite", "Outro assunto");
    toast.loading("Enviando", { id: "envio" });
    await wait(150);
    expect(spoken("polite")).toBe("Outro assunto");
    toast.success("Enviado", { id: "envio" });
    await expectSpoken("polite", "Enviado.");

    // No cartão o tipo está em palavras fora do título, e o caractere do ícone fica fora da leitura.
    toast.error("Sem conexão");
    const card = cardOf(canvasElement, "Sem conexão");
    expect(canvas.getByRole("heading", { name: "Sem conexão" })).toBeInTheDocument();
    expect(card.querySelector("span")).toHaveAttribute("aria-hidden", "true");
    expect(within(card).getByText("Erro").getBoundingClientRect().width).toBeLessThanOrEqual(1);

    toast.dismiss();
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
  }
};

export const MesmoIdDuranteASaida = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: um toast emitido com o `id` de outro que ainda está saindo (a limpeza de um efeito do React seguida do efeito novo) fica na pilha: o fim daquela saída não o leva junto. Um atributo trocado durante a saída não traz o card de volta."
      }
    }
  },
  args: {
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    toast("Sem conexão", { id: "rede" });
    toast.dismiss("rede");
    toast("Conexão de volta", { id: "rede" });
    const card = cardOf(canvasElement, "Conexão de volta");
    await wait(400);
    expect(card.isConnected).toBe(true);
    expect(titlesOf(canvasElement)).toEqual(["Conexão de volta"]);

    // O card que sai é o mesmo depois da troca, no lugar dele entre os refeitos: um novo apareceria inteiro.
    toast("Antes", { id: "antes" });
    toast.dismiss("rede");
    canvasElement.querySelector("ark-toaster")!.setAttribute("rich-colors", "");
    expect(titlesOf(canvasElement)).toEqual(["Antes", "Conexão de volta"]);
    expect(cardOf(canvasElement, "Conexão de volta")).toBe(card);
    expect(card.getAnimations()).not.toHaveLength(0);
    await waitFor(() => expect(titlesOf(canvasElement)).toEqual(["Antes"]));

    toast.dismiss();
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
  }
};

export const FocoDepoisDeFechar = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: fechar um toast nunca deixa o foco no body. Pelo teclado ele vai ao toast vizinho e, no último, volta a quem o tinha antes; o clique do mouse num botão do toast não tira o foco do campo."
      }
    }
  },
  args: {
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const toaster = canvasElement.querySelector<ArkToaster>("ark-toaster")!;
    const before = canvas.getByRole("button", { name: "Default" });

    before.focus();
    toast("Antigo");
    toast("Novo");
    closeOf(canvasElement, "Novo").focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(closeOf(canvasElement, "Antigo")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(before).toHaveFocus());

    toast("Com o mouse");
    await userEvent.click(closeOf(canvasElement, "Com o mouse"));
    expect(before).toHaveFocus();
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
    expect(before).toHaveFocus();

    // O card trocado pelo mesmo id, e o refeito por um atributo do host, ficam com o foco no mesmo botão.
    toast.loading("Enviando", { id: "envio" });
    closeOf(canvasElement, "Enviando").focus();
    toast.success("Enviado", { id: "envio" });
    expect(closeOf(canvasElement, "Enviado")).toHaveFocus();
    toaster.setAttribute("rich-colors", "");
    expect(closeOf(canvasElement, "Enviado")).toHaveFocus();

    toast.dismiss();
    await waitFor(() => expect(before).toHaveFocus());
  }
};

export const PilhaMaiorQueATela = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: com mais avisos do que cabem na altura da tela (três ou quatro num celular), a pilha rola e o mais novo fica à vista."
      }
    }
  },
  args: {
    duration: 0,
    maxVisible: 40
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stack = canvasElement.querySelector<HTMLElement>('[data-ark="toaster"]')!;
    const total = Math.ceil(window.innerHeight / 60);
    for (let i = 1; i <= total; i++) {
      toast(`Aviso ${i}`, { description: "O servidor recusou a conexão depois de três tentativas." });
    }
    await waitFor(() => expect(stack.getAnimations({ subtree: true })).toHaveLength(0));

    expect(stack.scrollHeight).toBeGreaterThan(stack.clientHeight);
    expect(stack.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight);
    expect(cardOf(canvasElement, `Aviso ${total}`).getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    stack.scrollTop = stack.scrollHeight;
    expect(cardOf(canvasElement, "Aviso 1").getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);

    toast.dismiss();
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
  }
};

export const TextoQueNaoCabe = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  parameters: {
    docs: {
      description: {
        story:
          "Interaction test: um nome de arquivo sem espaços quebra em vez de empurrar o cartão para fora da tela; com a letra a 200% numa tela de 320 px, o ícone, o texto e os botões se empilham e nada sai do cartão."
      }
    }
  },
  args: {
    lang: "pt",
    duration: 0
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stack = canvasElement.querySelector<HTMLElement>('[data-ark="toaster"]')!;
    const file = "relatorio_de_compras_do_mes_de_dezembro_de_2026_revisado_pela_gerencia.xlsx";
    toast(file);
    toast.error("Não foi possível enviar o arquivo", { actionLabel: "Tentar de novo", cancelLabel: "Agora não" });

    const expectInside = (): void => {
      const box = stack.getBoundingClientRect();
      for (const card of stack.querySelectorAll<HTMLElement>('[data-ark="toaster-toast"]')) {
        const outer = card.getBoundingClientRect();
        expect(outer.left).toBeGreaterThanOrEqual(box.left);
        expect(outer.right).toBeLessThanOrEqual(box.right);
        for (const part of card.querySelectorAll("span[aria-hidden], h4, button")) {
          const range = document.createRange();
          range.selectNodeContents(part);
          const inner = range.getBoundingClientRect();
          expect(inner.left, part.textContent ?? "").toBeGreaterThanOrEqual(outer.left);
          expect(inner.right, part.textContent ?? "").toBeLessThanOrEqual(outer.right);
        }
      }
    };
    await waitFor(() => expect(stack.getAnimations({ subtree: true })).toHaveLength(0));
    expectInside();
    const rowOf = (title: string): CSSStyleDeclaration =>
      getComputedStyle(cardOf(canvasElement, title).firstElementChild as HTMLElement);
    expect(rowOf(file).flexWrap).toBe("nowrap");

    const root = document.documentElement;
    root.style.fontSize = "200%";
    stack.style.width = "320px";
    try {
      expect(rowOf(file).flexWrap).toBe("wrap");
      expectInside();
    } finally {
      root.style.fontSize = "";
      stack.style.width = "";
    }

    toast.dismiss();
    await waitFor(() => expect(titlesOf(canvasElement)).toHaveLength(0));
  }
};

export const TestHooks = {
  // Cena de teste: fora da Docs (lá os exemplos dividem um toaster só), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  args: {
    duration: 0,
    testid: "avisos"
  },
  render: renderToaster,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stack = canvasElement.querySelector('[data-ark="toaster"]');
    await expect(stack).toHaveAttribute("data-testid", "avisos");

    const id = toast.error("Hooks", {
      description: "Descrição",
      actionLabel: "Tentar",
      cancelLabel: "Cancelar"
    });
    const card = cardOf(canvasElement, "Hooks");
    await expect(card).toHaveAttribute("data-testid", "avisos-toast");
    await expect(card).toHaveAttribute("data-toast-id", id);
    for (const part of ["title", "description", "close", "action", "cancel"]) {
      const node = card.querySelector(`[data-ark="toaster-toast-${part}"]`);
      await expect(node).not.toBeNull();
      await expect(node).toHaveAttribute("data-testid", `avisos-toast-${part}`);
    }
    toast.dismiss(id);
  }
};
