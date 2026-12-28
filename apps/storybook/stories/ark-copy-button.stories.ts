import type { ArkButtonVariant, ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkCopyButton",
  parameters: {
    docs: {
      description: {
        component:
          'Botão de copiar: um `ark-button` com ícone próprio que escreve `value` (ou o valor do elemento `for`) na área de transferência, troca o ícone pelo check, anuncia "copiado" e volta depois de `feedback-ms`. Aceita os atributos do `ark-button` que fazem sentido (`variant`, `intent`, `size`, `icon-only`...). Emite `ark-copy` com `{ value }`.'
      }
    },
    layout: "padded"
  },
  argTypes: withDocs("ark-copy-button", {
    value: { control: "text" },
    label: { control: "text", description: "Filhos do usuário; vazio usa o rótulo próprio (copy/copied)" },
    feedbackMs: { control: "number" },
    variant: { control: "select", options: ["primary", "solid", "outline", "ghost", "secondary", "neutral"] },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    iconOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    value: "https://api.example.com/v1/requests/42",
    label: "",
    feedbackMs: 1500,
    variant: "outline",
    intent: "primary",
    size: "sm",
    iconOnly: false,
    disabled: false,
    lang: "pt",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  value: string;
  label: string;
  feedbackMs: number;
  variant: ArkButtonVariant;
  intent: ArkIntent;
  size: ArkSize;
  iconOnly: boolean;
  disabled: boolean;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
  testid?: string;
  htmlFor?: string;
};

type CopyButtonEl = HTMLElement & { copy: () => Promise<boolean>; value: string; feedbackMs: number };

function createCopyButton(args: Partial<StoryArgs>): CopyButtonEl {
  const el = document.createElement("ark-copy-button") as CopyButtonEl;
  if (args.value !== undefined) el.setAttribute("value", args.value);
  if (args.htmlFor) el.setAttribute("for", args.htmlFor);
  if (args.feedbackMs !== undefined) el.setAttribute("feedback-ms", String(args.feedbackMs));
  if (args.variant) el.setAttribute("variant", args.variant);
  if (args.intent) el.setAttribute("intent", args.intent);
  if (args.size) el.setAttribute("size", args.size);
  if (args.iconOnly) el.setAttribute("icon-only", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  if (args.label) el.textContent = args.label;
  return el;
}

function row(...items: HTMLElement[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-wrap items-center gap-3";
  for (const item of items) wrap.appendChild(item);
  return wrap;
}

export const Playground = {
  render: (args: StoryArgs) => createCopyButton(args)
};

export const Variants = {
  render: () =>
    row(
      createCopyButton({ value: "x", variant: "primary", lang: "pt" }),
      createCopyButton({ value: "x", variant: "outline", lang: "pt" }),
      createCopyButton({ value: "x", variant: "ghost", intent: "neutral", lang: "pt" }),
      createCopyButton({ value: "x", variant: "outline", iconOnly: true, lang: "pt" }),
      createCopyButton({ value: "x", variant: "outline", label: "Copiar URL", lang: "pt" })
    )
};

export const Sizes = {
  render: () =>
    row(
      ...(["xs", "sm", "md", "lg", "xl"] as ArkSize[]).map((size) =>
        createCopyButton({ value: "x", size, variant: "outline", lang: "pt" })
      )
    )
};

// Painel de resposta: o botão copia o texto do elemento apontado por `for`.
export const CopyFromElement = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-2";
    wrap.style.maxWidth = "32rem";
    const bar = document.createElement("div");
    bar.className = "flex items-center justify-between text-xs";
    bar.style.color = "var(--ark-color-fg-muted)";
    bar.append("Resposta · 200 OK");
    bar.appendChild(
      createCopyButton({
        htmlFor: "resposta-json",
        variant: "ghost",
        intent: "neutral",
        size: "xs",
        iconOnly: true,
        lang: "pt"
      })
    );
    const pre = document.createElement("pre");
    pre.id = "resposta-json";
    pre.className = "rounded-lg p-3 text-xs";
    pre.style.background = "var(--ark-color-surface-muted)";
    pre.textContent = '{\n  "id": 42,\n  "status": "ok"\n}';
    wrap.append(bar, pre);
    return wrap;
  }
};

export const CopyFromInput = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-end gap-2";
    const input = document.createElement("ark-input");
    input.setAttribute("label", "Token");
    input.setAttribute("value", "sk-live-9f2a…");
    input.setAttribute("size", "sm");
    input.id = "token";
    wrap.appendChild(input);
    // `for` aponta para o ark-input: o value vem da propriedade `value` do host.
    wrap.appendChild(createCopyButton({ htmlFor: "token", variant: "outline", size: "sm", lang: "pt" }));
    return wrap;
  }
};

// Copia, troca ícone/rótulo/title por "copiado" durante feedback-ms, anuncia e emite ark-copy com o texto;
// com filhos só o ícone e o title mudam; icon-only leva o rótulo ao aria-label; `for` lê value ou texto.
export const CopiesAndGivesFeedback = {
  render: () => {
    const wrap = row(
      createCopyButton({ value: "texto copiado", feedbackMs: 300, lang: "pt", variant: "outline" }),
      createCopyButton({ value: "com rótulo", feedbackMs: 300, lang: "pt", label: "Copiar URL", variant: "outline" }),
      createCopyButton({ value: "só ícone", feedbackMs: 300, lang: "pt", iconOnly: true, variant: "outline" })
    );
    const source = document.createElement("span");
    source.id = "fonte-texto";
    source.textContent = "texto da fonte";
    wrap.appendChild(source);
    wrap.appendChild(
      createCopyButton({ htmlFor: "fonte-texto", feedbackMs: 300, lang: "pt", variant: "ghost", intent: "neutral" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [plain, labelled, iconOnly, fromEl] = Array.from(
      canvasElement.querySelectorAll("ark-copy-button")
    ) as CopyButtonEl[];
    const copies: string[] = [];
    canvasElement.addEventListener("ark-copy", (event) =>
      copies.push((event as CustomEvent<{ value: string }>).detail.value)
    );
    // Sem permissão de clipboard no runner: registra o que seria escrito.
    const written: string[] = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (text: string) => {
          written.push(text);
          return Promise.resolve();
        }
      }
    });

    await expect(plain).toHaveAttribute("data-ark", "copy-button");
    await expect(plain).toHaveAttribute("role", "button");
    await expect(plain.textContent?.trim()).toBe("Copiar");
    await expect(plain.title).toBe("Copiar");

    await userEvent.click(plain);
    await waitFor(() => expect(plain).toHaveAttribute("data-ark-copied"));
    await expect(plain.textContent?.trim()).toBe("Copiado");
    await expect(plain.title).toBe("Copiado");
    await expect(written).toEqual(["texto copiado"]);
    await expect(copies).toEqual(["texto copiado"]);
    await waitFor(() => expect(document.querySelector('[data-ark="announcer"]')?.textContent).toContain("Copiado"));
    await waitFor(() => expect(plain).not.toHaveAttribute("data-ark-copied"));
    await expect(plain.textContent?.trim()).toBe("Copiar");

    // Filhos do usuário: rótulo intacto, só ícone e title mudam.
    await expect(labelled.querySelector('[data-ark="copy-button-text"]')).toBeNull();
    await userEvent.click(labelled);
    await waitFor(() => expect(labelled).toHaveAttribute("data-ark-copied"));
    await expect(labelled.textContent?.trim()).toBe("Copiar URL");
    await expect(labelled.title).toBe("Copiado");

    // icon-only: nome pelo aria-label.
    await expect(iconOnly).toHaveAccessibleName("Copiar");
    await expect(canvas.getAllByRole("button", { name: "Copiar" })).toContain(iconOnly);
    await userEvent.click(iconOnly);
    await waitFor(() => expect(iconOnly).toHaveAttribute("aria-label", "Copiado"));

    // `for`: texto do elemento; a propriedade value também devolve.
    await expect(fromEl.value).toBe("texto da fonte");
    await expect(await fromEl.copy()).toBe(true);
    await expect(written.at(-1)).toBe("texto da fonte");

    // Desabilitado não copia.
    plain.setAttribute("disabled", "");
    await expect(await plain.copy()).toBe(false);
  }
};

export const TestHooks = {
  render: () => createCopyButton({ value: "x", lang: "pt", testid: "copiar" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="copy-button"]')).toHaveAttribute("data-testid", "copiar");
    await expect(canvasElement.querySelector('[data-ark="copy-button-icon"]')).toHaveAttribute(
      "data-testid",
      "copiar-icon"
    );
    await expect(canvasElement.querySelector('[data-ark="copy-button-text"]')).toHaveAttribute(
      "data-testid",
      "copiar-text"
    );
    await expect(canvasElement.querySelector('[data-ark="button"]')).toBeNull();
  }
};

export const PropertiesAndFallbacks = {
  render: () => {
    const wrap = row(createCopyButton({ value: "inicial", feedbackMs: 300, lang: "en", variant: "outline" }));
    const input = document.createElement("input");
    input.id = "fonte-input";
    input.setAttribute("aria-label", "Texto a copiar");
    input.value = "valor do input";
    input.className = "rounded border border-slate-300 px-2 py-1 text-sm";
    wrap.appendChild(input);
    wrap.appendChild(createCopyButton({ htmlFor: "fonte-input", feedbackMs: 300, lang: "en", variant: "outline" }));
    wrap.appendChild(createCopyButton({ htmlFor: "nao-existe", feedbackMs: 300, lang: "en", variant: "outline" }));
    return wrap;
  },
  // Setters refletem nos atributos; `for` lê o value de um input e devolve vazio sem alvo; `locale-json` troca os
  // rótulos; copiar de novo dentro do feedback reinicia o timer; sem Clipboard API cai no execCommand com um
  // textarea temporário; icon-only escreve o aria-label próprio sem apagar um do usuário; filhos do usuário
  // (fora comentários) tiram o rótulo próprio e o ícone volta ao início do host.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [el, fromInput, missing] = Array.from(canvasElement.querySelectorAll("ark-copy-button")) as CopyButtonEl[];
    const written: string[] = [];
    let denied = false;
    const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (text: string) => {
          if (denied) return Promise.reject(new Error("denied"));
          written.push(text);
          return Promise.resolve();
        }
      }
    });
    const execCommand = document.execCommand;

    try {
      el.value = "novo";
      await expect(el).toHaveAttribute("value", "novo");
      expect(el.value).toBe("novo");
      el.feedbackMs = 200;
      await expect(el).toHaveAttribute("feedback-ms", "200");
      expect(el.feedbackMs).toBe(200);
      el.setAttribute("feedback-ms", "abc");
      expect(el.feedbackMs).toBe(1500);
      el.feedbackMs = 200;

      expect(fromInput.value).toBe("valor do input");
      expect(missing.value).toBe("");
      missing.removeAttribute("for");
      expect(missing.value).toBe("");

      // locale-json troca as strings por cima do idioma do lang (aqui o en) e, com lang="custom", por cima do en.
      el.setAttribute("locale-json", JSON.stringify({ copy: "Copiar link", copied: "Link copiado" }));
      expect(el.textContent?.trim()).toBe("Copiar link");
      el.setAttribute("lang", "custom");
      expect(el.textContent?.trim()).toBe("Copiar link");
      expect(el.title).toBe("Copiar link");
      el.setAttribute("lang", "en");

      // Duas cópias dentro do feedback: um só ciclo, timer reiniciado.
      expect(await el.copy()).toBe(true);
      expect(await el.copy()).toBe(true);
      expect(el.textContent?.trim()).toBe("Link copiado");
      expect(written).toEqual(["novo", "novo"]);
      await waitFor(() => expect(el).not.toHaveAttribute("data-ark-copied"));

      // Clipboard API negada: fallback com textarea + execCommand, removido depois; erro no execCommand = falha.
      denied = true;
      document.execCommand = () => true;
      expect(await el.copy()).toBe(true);
      expect(document.querySelector("textarea")).toBeNull();
      await waitFor(() => expect(el).not.toHaveAttribute("data-ark-copied"));
      document.execCommand = () => {
        throw new Error("sem permissão");
      };
      expect(await el.copy()).toBe(false);
      expect(el).not.toHaveAttribute("data-ark-copied");

      // icon-only: aria-label próprio, retirado ao voltar; um aria-label do usuário fica.
      el.setAttribute("icon-only", "");
      await expect(el).toHaveAttribute("aria-label", "Copiar link");
      expect(el.querySelector('[data-ark="copy-button-text"]')).toBeNull();
      el.removeAttribute("icon-only");
      expect(el.hasAttribute("aria-label")).toBe(false);
      expect(el.querySelector('[data-ark="copy-button-text"]')).not.toBeNull();
      el.setAttribute("aria-label", "Meu rótulo");
      el.setAttribute("icon-only", "");
      await expect(el).toHaveAttribute("aria-label", "Meu rótulo");
      el.removeAttribute("icon-only");
      await expect(el).toHaveAttribute("aria-label", "Meu rótulo");

      // Comentário não conta como conteúdo do usuário; um elemento inserido antes do ícone manda o ícone de
      // volta ao início e dispensa o rótulo próprio.
      el.appendChild(document.createComment("nota"));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(el.querySelector('[data-ark="copy-button-text"]')).not.toBeNull();
      const badge = document.createElement("b");
      badge.textContent = "!";
      el.prepend(badge);
      await waitFor(() => expect(el.firstElementChild).toHaveAttribute("data-ark", "copy-button-icon"));
      expect(el.querySelector('[data-ark="copy-button-text"]')).toBeNull();
      expect(el.contains(badge)).toBe(true);
    } finally {
      document.execCommand = execCommand;
      if (clipboard) Object.defineProperty(navigator, "clipboard", clipboard);
      else delete (navigator as { clipboard?: unknown }).clipboard;
    }
  }
};

// Com `href` o botão de copiar também é um link, como o ark-button: o clique copia e segue o link, com o
// `ark-navigate` cancelável antes (aqui cancelado, para a story não navegar).
export const WithHref = {
  tags: ["!autodocs"],
  render: () => {
    const el = createCopyButton({ value: "segredo", lang: "en" });
    el.setAttribute("href", "#destino");
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-copy-button") as CopyButtonEl;
    const written: string[] = [];
    const events: string[] = [];
    const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (text: string) => {
          written.push(text);
          return Promise.resolve();
        }
      }
    });
    const onNavigate = (event: Event) => {
      events.push(`ark-navigate ${(event as CustomEvent<{ href: string }>).detail.href}`);
      event.preventDefault();
    };
    el.addEventListener("ark-navigate", onNavigate);
    el.addEventListener("ark-copy", () => events.push("ark-copy"));
    try {
      await waitFor(() => expect(el.querySelector("a[href]")).not.toBeNull());
      await userEvent.click(el);
      await waitFor(() => expect(written).toEqual(["segredo"]));
      await waitFor(() => expect(events).toEqual(["ark-navigate #destino", "ark-copy"]));
    } finally {
      el.removeEventListener("ark-navigate", onNavigate);
      if (clipboard) Object.defineProperty(navigator, "clipboard", clipboard);
      else delete (navigator as { clipboard?: unknown }).clipboard;
    }
  }
};
