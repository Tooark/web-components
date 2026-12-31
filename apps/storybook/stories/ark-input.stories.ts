import type { ArkIntent, ArkRounded, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { hearAnnouncements } from "./announcements";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkInput",
  parameters: {
    docs: {
      description: {
        component:
          'Campo de texto padronizado da família Ark. Serve como componente público e como base visual de orquestradores (ark-datepicker), que colocam seus botões na área de sufixo (`slot="suffix"`) e acessam o campo nativo via `inputElement`/`focus()`. O `label` vira um `<label for>` real e a mensagem de erro tem precedência sobre o helper, refletida em `aria-invalid`/`aria-describedby`.'
      }
    }
  },
  argTypes: withDocs("ark-input", {
    type: {
      control: "select",
      options: ["text", "password", "email", "number", "tel", "url", "search", "date", "time", "datetime-local"]
    },
    label: { control: "text", description: "Rótulo acessível; vazio esconde o label" },
    placeholder: { control: "text" },
    value: { control: "text", description: "Valor inicial do campo (também disponível como propriedade JS)" },
    name: { control: "text", description: "Nome do campo para envio em formulário" },
    helper: { control: "text", description: "Texto de ajuda abaixo do campo" },
    errorMessage: {
      control: "text",
      description: "Mensagem de erro; substitui o helper e liga o estado de erro. Vazia, não é erro"
    },
    error: { control: "boolean", description: "Estado de erro sem mensagem (borda + aria-invalid)" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    readonly: { control: "boolean", description: "Campo somente leitura" },
    reveal: { control: "boolean", description: "Com type=password, botão de mostrar/ocultar na ponta direita" },
    lang: { control: "select", options: ["en", "pt", "es"], description: "Idioma dos rótulos internos (reveal)" },
    prefix: { control: "text", description: 'Conteúdo do slot="prefix" (ex.: R$); vazio não renderiza prefixo' },
    suffix: { control: "text", description: 'Conteúdo do slot="suffix" (ex.: um ícone); vazio não renderiza sufixo' },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    intent: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
      description: "Define a cor do anel de foco"
    },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    rounded: { control: "inline-radio", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
    testid: {
      control: "text",
      description: "Propaga data-testid para o input e suas partes (`<testid>`-label, -suffix, -helper/-error)"
    }
  }),
  args: {
    type: "text",
    label: "Nome",
    placeholder: "Digite seu nome",
    value: "",
    name: "",
    helper: "",
    errorMessage: "",
    error: false,
    disabled: false,
    required: false,
    readonly: false,
    reveal: false,
    lang: "pt",
    prefix: "",
    suffix: "",
    size: "md",
    intent: "primary",
    theme: "auto",
    rounded: "lg",
    testid: ""
  }
};

export default meta;

type StoryArgs = {
  type: string;
  label: string;
  placeholder: string;
  value: string;
  name: string;
  helper: string;
  errorMessage: string;
  error: boolean;
  disabled: boolean;
  required: boolean;
  readonly: boolean;
  reveal: boolean;
  lang: string;
  prefix: string;
  suffix: string;
  size: ArkSize;
  intent: ArkIntent;
  theme: ArkTheme;
  rounded: ArkRounded;
  testid: string;
};

function createInput(args: Partial<StoryArgs>): HTMLElement {
  const el = document.createElement("ark-input");
  el.setAttribute("type", args.type || "text");
  el.setAttribute("size", args.size || "md");
  el.setAttribute("intent", args.intent || "primary");
  el.setAttribute("theme", args.theme || "auto");
  el.setAttribute("rounded", args.rounded || "lg");
  if (args.label) el.setAttribute("label", args.label);
  if (args.placeholder) el.setAttribute("placeholder", args.placeholder);
  if (args.value) el.setAttribute("value", args.value);
  if (args.name) el.setAttribute("name", args.name);
  if (args.helper) el.setAttribute("helper", args.helper);
  if (args.errorMessage) el.setAttribute("error-message", args.errorMessage);
  if (args.error) el.setAttribute("error", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.required) el.setAttribute("required", "");
  if (args.readonly) el.setAttribute("readonly", "");
  if (args.reveal) el.setAttribute("reveal", "");
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.testid) el.setAttribute("testid", args.testid);

  if (args.prefix) {
    const prefix = document.createElement("span");
    prefix.setAttribute("slot", "prefix");
    prefix.textContent = args.prefix;
    el.appendChild(prefix);
  }

  if (args.suffix) {
    // O sufixo precisa existir antes do primeiro render (light DOM).
    const suffix = document.createElement("span");
    suffix.setAttribute("slot", "suffix");
    suffix.textContent = args.suffix;
    el.appendChild(suffix);
  }

  return el;
}

const field = (host: Element): HTMLInputElement => host.querySelector<HTMLInputElement>('[data-ark="input"]')!;

/** Onde o texto digitado aparece dentro do campo, em px da página. */
function textRoom(host: Element): { left: number; right: number } {
  const box = field(host).getBoundingClientRect();
  const style = getComputedStyle(field(host));
  return {
    left: box.left + Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft),
    right: box.right - Number.parseFloat(style.borderRightWidth) - Number.parseFloat(style.paddingRight)
  };
}

/** Dois quadros: a largura do prefixo e do sufixo já foi medida, e o recuo acompanhou. */
const measured = (): Promise<unknown> =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** Quanto o prefixo, o sufixo e o botão de revelar cobrem do espaço do texto, em px. */
function covered(host: Element): number {
  const room = textRoom(host);
  const over = (name: string, amount: (box: DOMRect) => number): number => {
    const part = host.querySelector(`[data-ark="input-${name}"]`);
    return part ? amount(part.getBoundingClientRect()) : 0;
  };
  return Math.max(
    0,
    over("prefix", (box) => box.right - room.left),
    over("suffix", (box) => room.right - box.left),
    over("reveal", (box) => room.right - box.left)
  );
}

export const Playground = {
  render: (args: StoryArgs) => createInput(args)
};

export const States = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";
    wrap.style.maxWidth = "280px";

    const normal = document.createElement("ark-input");
    normal.setAttribute("label", "Com helper");
    normal.setAttribute("placeholder", "Digite algo");
    normal.setAttribute("helper", "Texto de ajuda opcional");
    wrap.appendChild(normal);

    const error = document.createElement("ark-input");
    error.setAttribute("label", "Com erro");
    error.setAttribute("value", "valor inválido");
    error.setAttribute("error-message", "Este campo está inválido");
    wrap.appendChild(error);

    const disabled = document.createElement("ark-input");
    disabled.setAttribute("label", "Desabilitado");
    disabled.setAttribute("value", "Não editável");
    disabled.setAttribute("disabled", "");
    wrap.appendChild(disabled);

    return wrap;
  }
};

// O envio grava as mensagens e leva o foco ao primeiro campo em erro, que o leitor de tela lê com a mensagem. O erro
// que chega depois, sem o foco no campo (a resposta do servidor), sai no anúncio, com o nome dele.
export const ErrorsInAForm = {
  parameters: {
    docs: {
      description: {
        story:
          "`required-mark` põe um asterisco no rótulo, fora do nome do campo; a legenda que o explica é do app. No envio, o app grava as mensagens e leva o foco ao primeiro campo em erro. O que chega sem o foco, como a recusa do servidor, é falado com `announce-error`."
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "grid w-80 gap-4";
    form.noValidate = true;
    const legend = document.createElement("p");
    legend.className = "text-sm";
    legend.textContent = "* Campo obrigatório";
    const name = createInput({ label: "Nome", required: true });
    const email = createInput({ label: "E-mail", type: "email", helper: "Só para avisos do pedido.", required: true });
    const phone = createInput({ label: "Telefone", type: "tel" });
    const hosts = [name, email, phone];
    for (const host of hosts) {
      host.setAttribute("required-mark", "");
      host.setAttribute("announce-error", "");
    }
    const send = document.createElement("ark-button");
    send.setAttribute("type", "submit");
    send.textContent = "Criar conta";
    form.append(legend, ...hosts, send);

    const messages = new Map([
      [name, "Informe o seu nome."],
      [email, "Informe um e-mail como ana@exemplo.com."]
    ]);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const wrong = hosts.filter((host) => !field(host).validity.valid);
      for (const host of hosts) host.setAttribute("error-message", wrong.includes(host) ? messages.get(host)! : "");
      if (wrong.length > 0) wrong[0].focus();
      // Aqui o servidor responderia; o foco continua no botão.
      else email.setAttribute("error-message", "Este e-mail já tem uma conta.");
    });
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { said, stop } = hearAnnouncements();
    const canvas = within(canvasElement);
    const name = canvas.getByRole("textbox", { name: "Nome" });
    const email = canvas.getByRole("textbox", { name: "E-mail" });
    const send = canvas.getByRole("button", { name: "Criar conta" });
    const marks = Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-ark="input-required-mark"]'));
    await expect(marks.map((mark) => mark.closest("ark-input")?.getAttribute("label"))).toEqual(["Nome", "E-mail"]);

    await userEvent.click(send);
    await expect(name).toHaveFocus();
    await expect(name).toHaveAccessibleDescription("Informe o seu nome.");
    await expect(email).toHaveAccessibleDescription("Informe um e-mail como ana@exemplo.com.");

    await userEvent.type(name, "Ana");
    await userEvent.type(email, "ana@exemplo.com");
    await userEvent.click(send);
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription("Este e-mail já tem uma conta.");
    // Só a recusa: quando as duas primeiras mensagens apareceram, o foco foi a um dos campos.
    await waitFor(() => expect(said).toEqual(["E-mail: Este e-mail já tem uma conta."]));
    stop();
  }
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "12px";
    wrap.style.maxWidth = "280px";

    ["xs", "sm", "md", "lg", "xl"].forEach((size) => {
      const el = document.createElement("ark-input");
      el.setAttribute("size", size);
      el.setAttribute("placeholder", size);
      wrap.appendChild(el);
    });

    return wrap;
  }
};

export const WithSuffix = {
  args: { label: "Buscar", placeholder: "Pesquisar...", suffix: "🔍" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const suffix = host.querySelector<HTMLElement>('[slot="suffix"]')!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    // O sufixo do usuário continua filho direto do host e é posicionado por
    // CSS sobre a ponta direita do campo.
    await expect(suffix.parentElement).toBe(host);
    await expect(suffix).toHaveAttribute("data-ark", "input-suffix");

    const inputRect = input.getBoundingClientRect();
    const suffixRect = suffix.getBoundingClientRect();
    await expect(suffixRect.right).toBeLessThanOrEqual(inputRect.right);
    await expect(suffixRect.left).toBeGreaterThan(inputRect.left + inputRect.width / 2);
    await expect(suffixRect.top).toBeGreaterThanOrEqual(inputRect.top - 1);
    await expect(suffixRect.bottom).toBeLessThanOrEqual(inputRect.bottom + 1);

    // Sufixo removido depois da montagem: o padding extra do campo some.
    const paddedRight = getComputedStyle(input).paddingRight;
    suffix.remove();
    await waitFor(() => expect(getComputedStyle(input).paddingRight).not.toBe(paddedRight));

    // De volta, para a tela terminar como o exemplo: o padding extra reaparece com ele.
    host.appendChild(suffix);
    await waitFor(() => expect(getComputedStyle(input).paddingRight).toBe(paddedRight));
  }
};

export const ReadOnly = {
  args: { label: "Protocolo", value: "2026-000123", readonly: true, helper: "Gerado automaticamente" },
  render: Playground.render
};

export const TypingUpdatesValue = {
  args: { label: "Nome", placeholder: "", testid: "campo-nome" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    await expect(input).toHaveAttribute("data-testid", "campo-nome");
    await userEvent.type(input, "Tooark");

    const host = canvasElement.querySelector("ark-input") as HTMLElement & { value: string };
    await expect(host.value).toBe("Tooark");
  }
};

// O app guarda o texto no estado e o devolve a cada tecla, pela propriedade (React 19, Vue) ou pelo atributo (React 18,
// Angular). Num campo de número o valor lido não é sempre o texto na tela ("1." é lido como 1 ou como vazio): reescrever
// um valor igual ao do campo apagava o separador, e 1.5 virava 5 ou 15.
export const ControlledByTheApp = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex w-72 flex-col gap-3";
    for (const [via, type] of [
      ["prop", "number"],
      ["attr", "number"],
      ["prop", "text"],
      ["attr", "text"]
    ]) {
      const el = document.createElement("ark-input") as HTMLElement & { value: string };
      el.setAttribute("label", `${type} por ${via}`);
      el.setAttribute("type", type);
      if (type === "number") el.setAttribute("step", "any");
      el.addEventListener("input", () => {
        const text = el.value;
        if (via === "prop") el.value = text;
        else el.setAttribute("value", text);
      });
      wrap.append(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hosts = Array.from(canvasElement.querySelectorAll("ark-input")) as Array<HTMLElement & { value: string }>;
    for (const host of hosts) {
      const input = host.querySelector("input") as HTMLInputElement;
      await userEvent.type(input, "1.5");
      await expect(host.value).toBe("1.5");
      await userEvent.clear(input);
      await userEvent.type(input, "1.25{Backspace}{Backspace}7");
      await expect(host.value).toBe("1.7");
      await expect(input).toHaveFocus();
      // Um valor diferente do app continua valendo, inclusive vazio.
      host.value = "42";
      await expect(input.value).toBe("42");
      host.value = "";
      await expect(input.value).toBe("");
    }
  }
};

// Um framework cria de novo o campo que volta à tela e grava `value` antes de o pôr na página. Sem o <input>, a
// propriedade vai para o atributo, que é o valor inicial e aparece no HTML: a senha que a pessoa digitou não pode ficar
// lá. O atributo que o app escreveu e os outros tipos continuam como estavam.
export const PasswordSetBeforeInsertion = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    form.className = "flex w-72 flex-col gap-3";
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const insert = (type: string, fill: (el: HTMLElement & { value: string | null }) => void): HTMLInputElement => {
      const el = document.createElement("ark-input") as unknown as HTMLElement & { value: string | null };
      el.setAttribute("type", type);
      el.setAttribute("label", `Campo ${form.childElementCount + 1}`);
      fill(el);
      form.append(el);
      return el.querySelector("input") as HTMLInputElement;
    };
    const attributeOf = (input: HTMLInputElement) => input.closest("ark-input")?.getAttribute("value") ?? null;

    const secrets = [
      insert("password", (el) => {
        el.value = "S3nha";
      }),
      // Gravada antes de a tag ser registrada: uma propriedade comum do nó, que o elemento reaplica ao conectar.
      insert("password", (el) => {
        Object.defineProperty(el, "value", { value: "S3nha", writable: true, enumerable: true, configurable: true });
      })
    ];
    for (const input of secrets) {
      await expect(input).toHaveValue("S3nha");
      await expect(attributeOf(input)).toBeNull();
    }
    await expect(form.outerHTML).not.toContain("S3nha");
    // O texto do campo não depende mais do atributo: tirá-lo da página e devolvê-lo não o apaga.
    const host = secrets[0].closest("ark-input") as HTMLElement;
    host.remove();
    form.prepend(host);
    await expect(secrets[0]).toHaveValue("S3nha");
    await expect(form.outerHTML).not.toContain("S3nha");

    const written = [
      insert("password", (el) => el.setAttribute("value", "padrão")),
      insert("password", (el) => {
        el.value = "S3nha";
        el.setAttribute("value", "padrão");
      }),
      insert("text", (el) => {
        el.value = "padrão";
      })
    ];
    for (const input of written) {
      await expect(input).toHaveValue("padrão");
      await expect(attributeOf(input)).toBe("padrão");
    }

    form.reset();
    await waitFor(() => expect(secrets[0]).toHaveValue(""));
    for (const input of written) await expect(input).toHaveValue("padrão");
  }
};

export const WithPrefix = {
  args: { label: "Preco", placeholder: "0,00", prefix: "R$" },
  render: Playground.render,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const prefix = host.querySelector<HTMLElement>('[slot="prefix"]')!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    // O prefixo do usuário continua filho direto do host, posicionado por CSS sobre a ponta esquerda.
    await expect(prefix.parentElement).toBe(host);
    await expect(prefix).toHaveAttribute("data-ark", "input-prefix");

    const inputRect = input.getBoundingClientRect();
    const prefixRect = prefix.getBoundingClientRect();
    await expect(prefixRect.left).toBeGreaterThanOrEqual(inputRect.left);
    await expect(prefixRect.right).toBeLessThan(inputRect.left + inputRect.width / 2);

    // Prefixo removido depois da montagem: o padding extra some.
    const paddedLeft = getComputedStyle(input).paddingLeft;
    prefix.remove();
    await waitFor(() => expect(getComputedStyle(input).paddingLeft).not.toBe(paddedLeft));

    // De volta, para a tela terminar como o exemplo: o padding extra reaparece com ele.
    host.appendChild(prefix);
    await waitFor(() => expect(getComputedStyle(input).paddingLeft).toBe(paddedLeft));
  }
};

// O texto digitado fica entre o prefixo e o sufixo, por mais largos que eles sejam, e continua assim quando o texto deles
// muda (outro idioma, letra maior): o recuo do campo acompanha a largura dos dois.
export const WideAffixes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    wrap.style.width = "20rem";
    const load = createInput({ label: "Carga", value: "12.500" });
    const unit = document.createElement("select");
    unit.slot = "suffix";
    unit.className = "text-sm";
    unit.setAttribute("aria-label", "Unidade");
    unit.append(new Option("kg"), new Option("toneladas"));
    load.appendChild(unit);
    wrap.append(
      createInput({ label: "Site", value: "loja.exemplo.com.br", prefix: "https://" }),
      createInput({ label: "Preço", value: "1.250,00", prefix: "R$", suffix: "por kg" }),
      load,
      createInput({ type: "password", label: "Senha", value: "segredo", reveal: true, suffix: "opcional" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hosts = Array.from(canvasElement.querySelectorAll<HTMLElement>("ark-input"));
    await expect(hosts).toHaveLength(4);
    await measured();
    for (const host of hosts) await expect(covered(host), host.getAttribute("label") ?? "").toBe(0);

    const [site, price] = hosts;
    const prefix = site.querySelector<HTMLElement>('[slot="prefix"]')!;
    prefix.textContent = "https://www.";
    await measured();
    await expect(covered(site)).toBe(0);
    prefix.style.fontSize = "1.5rem";
    await measured();
    await expect(covered(site)).toBe(0);
    prefix.style.fontSize = "";
    prefix.textContent = "https://";

    // Num campo estreito demais para os dois o texto ainda aparece, e o campo não passa da largura dele.
    price.style.width = "6rem";
    await measured();
    await expect(field(price).getBoundingClientRect().width).toBe(96);
    await expect(textRoom(price).right - textRoom(price).left).toBeGreaterThanOrEqual(20);
    price.style.width = "";
    await measured();
  }
};

export const RevealPassword = {
  args: { type: "password", label: "Senha", value: "segredo", reveal: true, lang: "pt" },
  render: Playground.render,
  // O botão alterna o type do input e o nome dele diz a próxima ação, no idioma do host.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const button = host.querySelector<HTMLButtonElement>('[data-ark="input-reveal"]')!;

    await expect(input.type).toBe("password");
    await expect(button).toHaveAttribute("aria-label", "Mostrar senha");

    await userEvent.click(button);
    await expect(input.type).toBe("text");
    await expect(button).toHaveAttribute("aria-label", "Ocultar senha");
    // Sem `aria-pressed`: com o nome que muda, os dois juntos diriam "Ocultar senha, pressionado".
    await expect(button).not.toHaveAttribute("aria-pressed");
    await expect(input.value).toBe("segredo");

    host.setAttribute("lang", "en");
    await expect(button).toHaveAttribute("aria-label", "Hide password");

    await userEvent.click(button);
    await expect(input.type).toBe("password");

    // Sem `reveal` o botão some e o campo volta a ser uma senha comum.
    host.removeAttribute("reveal");
    await expect(host.querySelector('[data-ark="input-reveal"]')).toBeNull();
    await expect(input.type).toBe("password");
  }
};

export const RevealWithSuffix = {
  args: { type: "password", label: "Senha", reveal: true, suffix: "🔒" },
  render: Playground.render,
  // Sufixo do usuário e botão de revelar convivem: o sufixo abre espaço e não sobrepõe o botão.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const suffix = host.querySelector<HTMLElement>('[slot="suffix"]')!;
    const button = host.querySelector<HTMLButtonElement>('[data-ark="input-reveal"]')!;

    const suffixRect = suffix.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    await expect(suffixRect.right).toBeLessThanOrEqual(buttonRect.left + 0.5);
  }
};

// Enviar ou limpar o formulário esconde a senha de novo, também quando o app cancela e para o evento, como num app de
// página única: ela ficava legível na tela, e depois de um `reset` a próxima já aparecia ao ser digitada. À mostra, o
// navegador não corrige o que se digita, e ao esconder volta o que o app tinha no campo.
export const RevealedPasswordHides = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    form.appendChild(
      createInput({ type: "password", label: "Senha", name: "senha", value: "segredo", reveal: true, lang: "pt" })
    );
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    });
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const host = canvasElement.querySelector("ark-input")!;
    const input = field(host);
    const button = host.querySelector<HTMLButtonElement>('[data-ark="input-reveal"]')!;
    const attributes = () => ["autocorrect", "autocapitalize", "spellcheck"].map((name) => input.getAttribute(name));

    await expect(attributes()).toEqual([null, null, null]);
    await userEvent.click(button);
    await expect(input.type).toBe("text");
    await expect(attributes()).toEqual(["off", "off", "false"]);

    // Já no evento o campo é de senha outra vez, e o valor vai inteiro.
    const seen: unknown[] = [];
    form.addEventListener("submit", () => seen.push(input.type, new FormData(form).get("senha")), true);
    form.requestSubmit();
    await expect(seen).toEqual(["password", "segredo"]);
    await expect(input.type).toBe("password");
    await expect(button).toHaveAttribute("aria-label", "Mostrar senha");
    await expect(attributes()).toEqual([null, null, null]);

    host.setAttribute("spellcheck", "true");
    input.setAttribute("autocapitalize", "words");
    await userEvent.click(button);
    await expect(attributes()).toEqual(["off", "off", "false"]);
    form.reset();
    await expect(input.type).toBe("password");
    await expect(attributes()).toEqual([null, "words", "true"]);
  }
};

// O botão de revelar tem pelo menos 24 px de lado em todos os tamanhos (WCAG 2.5.8), com o ícone de sempre e sem cobrir o
// texto: ele fica por cima do campo, e quem o errava por pouco só punha o foco ali. Um ícone no prefixo ou no sufixo não
// muda o recuo.
export const PartsInEverySize = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid grid-cols-2 gap-4";
    const icon = (slot: string): SVGElement => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("slot", slot);
      svg.setAttribute("width", "16");
      svg.setAttribute("height", "16");
      return svg;
    };
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      const icons = createInput({ size, label: "Busca", value: "pedido" });
      icons.append(icon("prefix"), icon("suffix"));
      wrap.append(createInput({ size, type: "password", label: "Senha", value: "segredo", reveal: true }), icons);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const height = { xs: 24, sm: 28, md: 36, lg: 44, xl: 52 };
    const target = { xs: 24, sm: 24, md: 24, lg: 24, xl: 28 };
    const drawing = { xs: 16, sm: 16, md: 20, lg: 20, xl: 24 };
    const pad = { xs: "28px", sm: "32px", md: "36px", lg: "40px", xl: "48px" };
    await measured();
    for (const host of Array.from(canvasElement.querySelectorAll("ark-input"))) {
      const size = host.getAttribute("size") as ArkSize;
      await expect(field(host).getBoundingClientRect().height, size).toBe(height[size]);
      await expect(covered(host), size).toBe(0);
      const button = host.querySelector<HTMLElement>('[data-ark="input-reveal"]');
      if (!button) {
        const { paddingLeft, paddingRight } = getComputedStyle(field(host));
        await expect([paddingLeft, paddingRight], size).toEqual([pad[size], pad[size]]);
        continue;
      }
      const box = button.getBoundingClientRect();
      await expect([box.width, box.height], size).toEqual([target[size], target[size]]);
      await expect(button.querySelector("svg")!.getBoundingClientRect().width, size).toBe(drawing[size]);
      // A 11 px do centro, para os dois lados, o clique ainda é do botão.
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
      const hits = [-11, 11].map((far) => document.elementFromPoint(x + far, y)?.closest("button") === button);
      await expect(hits, size).toEqual([true, true]);
    }
  }
};

export const PassThroughAttributes = {
  render: () => {
    const el = createInput({ label: "CEP" });
    el.setAttribute("inputmode", "numeric");
    el.setAttribute("maxlength", "9");
    el.setAttribute("pattern", "[0-9-]*");
    el.setAttribute("autocomplete", "postal-code");
    el.setAttribute("aria-label", "CEP");
    return el;
  },
  // Atributos nativos do host chegam ao <input> sem interpretação e somem quando removidos.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;

    await expect(input).toHaveAttribute("inputmode", "numeric");
    await expect(input).toHaveAttribute("maxlength", "9");
    await expect(input).toHaveAttribute("pattern", "[0-9-]*");
    await expect(input).toHaveAttribute("autocomplete", "postal-code");
    await expect(input).toHaveAttribute("aria-label", "CEP");

    host.removeAttribute("maxlength");
    await expect(input).not.toHaveAttribute("maxlength");
  }
};

// `list` chega ao <input>, que passa a oferecer as sugestões de um <datalist> da página (o campo é light DOM, então
// o id é resolvido no mesmo documento).
export const Datalist = {
  render: () => {
    const wrap = document.createElement("div");
    const el = createInput({ label: "Fruta", placeholder: "Digite ou escolha" });
    el.setAttribute("list", "ark-input-frutas");
    const datalist = document.createElement("datalist");
    datalist.id = "ark-input-frutas";
    for (const name of ["Abacaxi", "Banana", "Caju"]) {
      const option = document.createElement("option");
      option.value = name;
      datalist.appendChild(option);
    }
    wrap.append(el, datalist);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const host = canvasElement.querySelector("ark-input")!;
    const input = host.querySelector<HTMLInputElement>('[data-ark="input"]')!;
    const datalist = canvasElement.querySelector("datalist")!;

    await expect(input).toHaveAttribute("list", "ark-input-frutas");
    await expect(input.list === datalist).toBe(true);

    host.removeAttribute("list");
    await expect(input).not.toHaveAttribute("list");
    await expect(input.list).toBe(null);
  }
};

// Light DOM com atributos como API: `placeholder` e `aria-label` ficam no host (é onde o app escreve) e são
// espelhados no <input>, então consultas pelo atributo acham os dois. O que acha só o campo: papel + nome (com
// `label` ou `aria-label`; o Testing Library não usa o placeholder como nome), o `<label for>` do `label`, o testid e
// qualquer consulta dentro do host. A story fixa esse contrato, que o README documenta.
export const TestingQueries = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    const search = document.createElement("ark-input");
    search.setAttribute("placeholder", "Buscar pedidos");
    search.setAttribute("aria-label", "Busca");
    search.setAttribute("testid", "busca");
    const email = document.createElement("ark-input");
    email.setAttribute("label", "E-mail");
    email.setAttribute("placeholder", "voce@empresa.com");
    wrap.append(search, email);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const [search, email] = Array.from(canvasElement.querySelectorAll("ark-input"));
    const searchInput = search.querySelector("input") as HTMLInputElement;
    const emailInput = email.querySelector("input") as HTMLInputElement;

    // Pelo atributo: host e <input>.
    await expect(canvas.getAllByPlaceholderText("Buscar pedidos")).toEqual([search, searchInput]);
    await expect(canvas.getAllByLabelText("Busca")).toEqual([search, searchInput]);

    // Só o campo.
    await expect(canvas.getByRole("textbox", { name: "Busca" })).toBe(searchInput);
    await expect(canvas.getByRole("textbox", { name: "E-mail" })).toBe(emailInput);
    await expect(canvas.getByLabelText("E-mail")).toBe(emailInput);
    await expect(canvas.getByTestId("busca")).toBe(searchInput);
    await expect(within(search).getByPlaceholderText("Buscar pedidos")).toBe(searchInput);

    await userEvent.type(canvas.getByRole("textbox", { name: "Busca" }), "123");
    await expect(searchInput).toHaveValue("123");
  }
};

/** Um de cada campo de texto da biblioteca, todos com os mesmos atributos. */
function createFields(tags: string[], attributes: Record<string, string>): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "grid gap-4";
  wrap.style.width = "20rem";
  for (const tag of tags) {
    const el = document.createElement(tag);
    if (tag === "ark-datepicker") el.setAttribute("input", "");
    for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
    wrap.appendChild(el);
  }
  return wrap;
}

// Sem `label` nem `aria-label` o nome do campo é o `placeholder`, como num <input> nativo. O <label> vazio do componente
// não pode ficar ligado ao campo: o Chromium para nele, e o campo chegava sem nome ao leitor de tela. O Testing Library
// não usa o `placeholder` como nome, por isso a conferência é pela ligação.
export const PlaceholderNamesTheField = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () =>
    createFields(["ark-input", "ark-textarea", "ark-combobox", "ark-datepicker"], { placeholder: "Buscar cliente" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const host of Array.from(canvasElement.querySelectorAll<HTMLElement>(".grid > *"))) {
      const control = host.querySelector<HTMLInputElement>("[placeholder]:not(ark-input)")!;
      const labels = () => Array.from(control.labels ?? []).map((label) => label.textContent);
      await expect(labels(), host.localName).toEqual([]);

      host.setAttribute("label", "Cliente");
      await expect(labels(), host.localName).toEqual(["Cliente"]);
      await userEvent.click(within(host).getByText("Cliente"));
      await expect(document.activeElement, host.localName).toBe(control);
      control.blur();
      host.removeAttribute("label");
      await expect(labels(), host.localName).toEqual([]);
    }
  }
};

// Um app que guarda a mensagem no estado grava `error-message=""` enquanto não há erro, e de novo quando a pessoa corrige:
// o campo só fica inválido com texto, ou com `error`. Antes o formulário abria todo em vermelho, sem dizer por quê.
export const EmptyErrorMessage = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () =>
    createFields(["ark-input", "ark-textarea", "ark-select", "ark-combobox", "ark-file-input", "ark-datepicker"], {
      label: "Campo",
      "error-message": ""
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const hosts = Array.from(canvasElement.querySelectorAll<HTMLElement>(".grid > *"));
    const invalid = () =>
      hosts
        .filter((host) => host.querySelector("[aria-invalid]")!.getAttribute("aria-invalid") === "true")
        .map((host) => host.localName);
    const all = hosts.map((host) => host.localName);
    const write = (name: string, value: string): void => {
      for (const host of hosts) host.setAttribute(name, value);
    };

    await expect(all).toHaveLength(6);
    await expect(invalid()).toEqual([]);
    write("error-message", "Campo obrigatório");
    await expect(invalid()).toEqual(all);
    write("error-message", "");
    await expect(invalid()).toEqual([]);
    write("error", "");
    await expect(invalid()).toEqual(all);
    for (const host of hosts) host.removeAttribute("error");
  }
};

// Um e-mail no rótulo, na ajuda ou na mensagem quebra a linha: inteiro, ele alargava a página no celular com a letra grande.
export const LongWordsFit = {
  render: () => {
    const email = "maria.fernanda.de.souza.albuquerque@exemplo.com.br";
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    wrap.append(
      createInput({ label: email, helper: `Avisaremos em ${email}` }),
      createInput({ label: "Convite", errorMessage: `Sem acesso: ${email}` })
    );
    for (const host of Array.from(wrap.children) as HTMLElement[]) host.style.width = "12rem";
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const parts = canvasElement.querySelectorAll(
      '[data-ark="input-label"], [data-ark="input-helper"], [data-ark="input-error"]'
    );
    await expect(parts).toHaveLength(4);
    for (const part of parts) await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth);
  }
};

/** Tira da página as regras do preflight para as peças dos campos de data, menos as da biblioteca; devolve o desfazer. */
function dropDatePreflight(): () => void {
  const undo: Array<() => void> = [];
  const visit = (group: CSSStyleSheet | CSSGroupingRule): void => {
    for (let index = group.cssRules.length - 1; index >= 0; index--) {
      const rule = group.cssRules[index];
      if (!(rule instanceof CSSStyleRule)) {
        if ("cssRules" in rule) visit(rule as CSSGroupingRule);
      } else if (rule.selectorText.includes("::-webkit-date") && !rule.selectorText.includes("ark-input")) {
        const text = rule.cssText;
        group.deleteRule(index);
        undo.unshift(() => group.insertRule(text, index));
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) visit(sheet);
  return () => {
    for (const run of undo) run();
  };
}

// Um campo de data ou de hora tem a altura dos outros também numa página sem reset de CSS. No WebKit as peças internas dele
// têm espaço próprio, que só o preflight do Tailwind zerava: aqui o da Storybook sai, e fica o da biblioteca.
export const DateFieldsWithoutPreflight = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid grid-cols-4 gap-4";
    const values = { text: "abc", date: "2026-06-10", time: "10:30", "datetime-local": "2026-06-10T10:30" };
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      for (const [type, value] of Object.entries(values)) wrap.append(createInput({ size, type, value, label: type }));
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const restore = dropDatePreflight();
    try {
      const height = { xs: 24, sm: 28, md: 36, lg: 44, xl: 52 };
      for (const host of Array.from(canvasElement.querySelectorAll("ark-input"))) {
        const size = host.getAttribute("size") as ArkSize;
        // O Chromium arredonda a hora em xs e sm para 0,6 px a mais, com ou sem o preflight.
        const extra = field(host).getBoundingClientRect().height - height[size];
        await expect(Math.abs(extra), `${host.getAttribute("type")} ${size}`).toBeLessThan(1);
      }
    } finally {
      restore();
    }
  }
};

// Um reset do formulário devolve o `value` do HTML: o atributo é o valor padrão do campo, como no <input> nativo (antes o
// campo ficava vazio com o atributo ainda lá). Um reset cancelado não muda nada.
export const FormReset = {
  render: () => {
    const form = document.createElement("form");
    const field = document.createElement("ark-input");
    field.setAttribute("label", "Cidade");
    field.setAttribute("name", "cidade");
    field.setAttribute("value", "Recife");
    const reset = document.createElement("button");
    reset.type = "reset";
    reset.className = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700";
    reset.textContent = "Limpar";
    form.className = "grid justify-items-start gap-3";
    form.append(field, reset);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const host = canvasElement.querySelector("ark-input") as HTMLElement & { value: string };
    const input = host.querySelector("input") as HTMLInputElement;
    await userEvent.clear(input);
    await userEvent.type(input, "Olinda");
    await expect(new FormData(form).get("cidade")).toBe("Olinda");

    form.reset();
    await waitFor(() => expect(input).toHaveValue("Recife"));
    await expect(host.value).toBe("Recife");
    await expect(new FormData(form).get("cidade")).toBe("Recife");

    host.setAttribute("value", "Caruaru");
    await userEvent.clear(input);
    await userEvent.type(input, "Garanhuns");
    form.reset();
    await waitFor(() => expect(input).toHaveValue("Caruaru"));

    await userEvent.clear(input);
    await userEvent.type(input, "Petrolina");
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 30));
    await expect(input).toHaveValue("Petrolina");
  }
};
