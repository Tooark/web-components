import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/ArkSwitch",
  parameters: {
    docs: {
      description: {
        component:
          'Interruptor (`role="switch"`): o trilho é um botão desenhado e um `<input type="checkbox">` oculto leva `name`/`value` ao formulário. `checked`, `disabled`, `size`, `intent`, `color`, `labels` (ON/OFF no trilho, `label-on`/`label-off`), `icons`; `label` é o nome acessível e os filhos viram um rótulo visível clicável (`label-position` o põe antes do trilho); `helper` acrescenta uma dica, e `error-message` entra no lugar dela; `required` barra o envio enquanto desligado. Emite `change` com `{ checked }`; com `name`, um `reset` volta ao `checked` do HTML.'
      }
    }
  },
  argTypes: withDocs("ark-switch", {
    checked: { control: "boolean" },
    disabled: { control: "boolean" },
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    labels: { control: "boolean" },
    labelOn: { control: "text" },
    labelOff: { control: "text" },
    icons: { control: "boolean" },
    color: { control: "color" },
    required: { control: "boolean" },
    error: { control: "boolean" },
    errorMessage: { control: "text" }
  }),
  args: {
    checked: false,
    disabled: false,
    intent: "primary",
    theme: "auto",
    size: "md",
    labels: false,
    labelOn: "",
    labelOff: "",
    icons: false,
    color: "",
    required: false,
    error: false,
    errorMessage: ""
  }
};

export default meta;

type StoryArgs = {
  checked: boolean;
  disabled: boolean;
  intent: ArkIntent;
  theme: ArkTheme;
  size: ArkSize;
  labels: boolean;
  labelOn: string;
  labelOff: string;
  icons: boolean;
  color: string;
  required: boolean;
  error: boolean;
  errorMessage: string;
};

function createSwitch(args: Partial<StoryArgs> & { label?: string }): HTMLElement {
  const el = document.createElement("ark-switch");
  el.setAttribute("intent", args.intent || "primary");
  el.setAttribute("theme", args.theme || "auto");
  el.setAttribute("size", args.size || "md");
  el.setAttribute("label", args.label || "Alternar");
  if (args.checked) el.setAttribute("checked", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.labels) el.setAttribute("labels", "");
  if (args.icons) el.setAttribute("icons", "");
  if (args.labelOn) el.setAttribute("label-on", args.labelOn);
  if (args.labelOff) el.setAttribute("label-off", args.labelOff);
  if (args.color) el.setAttribute("color", args.color);
  if (args.required) el.setAttribute("required", "");
  if (args.error) el.setAttribute("error", "");
  if (args.errorMessage) el.setAttribute("error-message", args.errorMessage);
  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createSwitch(args)
};

export const Styles = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";

    const rows: Array<{ label: string; off: Partial<StoryArgs>; on: Partial<StoryArgs> }> = [
      { label: "Simples", off: {}, on: { checked: true } },
      { label: "Com texto", off: { labels: true }, on: { labels: true, checked: true } },
      {
        label: "Com ícones",
        off: { icons: true, intent: "success" },
        on: { icons: true, intent: "success", checked: true }
      },
      {
        label: "Texto + ícones",
        off: { labels: true, icons: true, intent: "success" },
        on: { labels: true, icons: true, intent: "success", checked: true }
      },
      {
        label: "Danger/Success",
        off: { icons: true, intent: "danger", checked: true },
        on: { icons: true, intent: "success", checked: true }
      }
    ];

    rows.forEach((row) => {
      const line = document.createElement("div");
      line.style.display = "flex";
      line.style.alignItems = "center";
      line.style.gap = "16px";

      const label = document.createElement("span");
      label.style.width = "120px";
      label.style.font = "13px sans-serif";
      label.style.color = "#475569";
      label.textContent = row.label;
      line.appendChild(label);

      line.appendChild(createSwitch({ ...row.off, label: `${row.label} off` }));
      line.appendChild(createSwitch({ ...row.on, label: `${row.label} on` }));
      wrap.appendChild(line);
    });

    return wrap;
  }
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "16px";

    ["xs", "sm", "md", "lg", "xl"].forEach((size) => {
      wrap.appendChild(createSwitch({ size: size as ArkSize, checked: true, label: size }));
    });

    return wrap;
  }
};

export const Intents = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexWrap = "wrap";
    wrap.style.gap = "12px";

    ["primary", "secondary", "success", "warning", "danger", "info", "neutral"].forEach((intent) => {
      wrap.appendChild(createSwitch({ intent: intent as ArkIntent, checked: true, label: intent }));
    });

    return wrap;
  }
};

export const TogglesOnClick = {
  render: () => createSwitch({ label: "Notificações" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("switch", { name: "Notificações" });

    await expect(control).toHaveAttribute("aria-checked", "false");
    await userEvent.click(control);
    await expect(control).toHaveAttribute("aria-checked", "true");
    await userEvent.click(control);
    await expect(control).toHaveAttribute("aria-checked", "false");
  }
};

export const TestHooks = {
  render: () => {
    const el = createSwitch({ labels: true, label: "Hooks" });
    el.setAttribute("testid", "meu-switch");
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const control = canvasElement.querySelector('[data-ark="switch"]');
    const thumb = canvasElement.querySelector('[data-ark="switch-thumb"]');

    await expect(control).not.toBeNull();
    await expect(thumb).not.toBeNull();
    await expect(control).toHaveAttribute("data-testid", "meu-switch");
    await expect(thumb).toHaveAttribute("data-testid", "meu-switch-thumb");
  }
};

export const DisabledDoesNotToggle = {
  render: () => createSwitch({ disabled: true, label: "Bloqueado" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const control = canvasElement.querySelector("ark-switch button") as HTMLButtonElement;

    await expect(control).toBeDisabled();
    await expect(control).toHaveAttribute("aria-checked", "false");
  }
};

export const ChildrenAsLabel = {
  parameters: {
    docs: {
      description: {
        story:
          "Filhos do usuário viram o rótulo visível: `<ark-switch>Notificações por e-mail</ark-switch>`. O trilho vem antes do texto (ordem do flex, sem mover nós), o texto dá o nome acessível (`aria-labelledby` no host) e um clique nele alterna, como num `<label>`; um link ou controle dentro do rótulo fica com o próprio comportamento. `aria-label` e `label` continuam com precedência no nome. Sem filhos, nada muda: o host não ganha classe nem layout."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "12px";
    wrap.style.width = "320px";

    const email = document.createElement("ark-switch");
    email.dataset.case = "email";
    email.textContent = "Notificações por e-mail";

    const terms = document.createElement("ark-switch");
    terms.dataset.case = "terms";
    terms.append("Aceito os ");
    const link = document.createElement("a");
    link.href = "#termos";
    link.textContent = "termos";
    terms.append(link);

    const named = document.createElement("ark-switch");
    named.dataset.case = "named";
    named.setAttribute("label", "Modo escuro");
    named.textContent = "Tema";

    const locked = document.createElement("ark-switch");
    locked.dataset.case = "locked";
    locked.setAttribute("disabled", "");
    locked.textContent = "Bloqueado";

    const bare = document.createElement("ark-switch");
    bare.dataset.case = "bare";
    bare.setAttribute("label", "Sem filhos");

    const late = document.createElement("ark-switch");
    late.dataset.case = "late";

    wrap.append(email, terms, named, locked, bare, late);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const host = (id: string) => canvasElement.querySelector(`ark-switch[data-case="${id}"]`) as HTMLElement;
    const track = (id: string) => host(id).querySelector('[role="switch"]') as HTMLElement;
    const changes: string[] = [];
    canvasElement.addEventListener("change", (event) => {
      const id = (event.target as HTMLElement).closest("ark-switch")?.getAttribute("data-case");
      if (id) changes.push(id);
    });

    // O texto dá o nome e fica depois do trilho.
    const email = canvas.getByRole("switch", { name: "Notificações por e-mail" });
    await expect(email).toBe(track("email"));
    await expect(track("email")).toHaveAttribute("aria-labelledby", host("email").id);
    await expect(track("email").getBoundingClientRect().right).toBeLessThanOrEqual(
      host("email").getBoundingClientRect().left + track("email").getBoundingClientRect().width + 0.5
    );

    // Clique no texto alterna uma vez e foca o trilho; clique no trilho também só uma vez.
    await userEvent.click(host("email"));
    await expect(host("email")).toHaveAttribute("checked");
    await expect(document.activeElement).toBe(track("email"));
    await userEvent.click(track("email"));
    await expect(host("email")).not.toHaveAttribute("checked");
    await expect(changes).toEqual(["email", "email"]);

    // Link dentro do rótulo: segue sendo link, sem alternar.
    const termsLink = host("terms").querySelector("a") as HTMLAnchorElement;
    const stay = (event: Event) => event.preventDefault();
    termsLink.addEventListener("click", stay);
    await userEvent.click(termsLink);
    termsLink.removeEventListener("click", stay);
    await expect(host("terms")).not.toHaveAttribute("checked");
    await expect(canvas.getByRole("switch", { name: "Aceito os termos" })).toBe(track("terms"));

    // label continua com precedência no nome; o texto segue clicável.
    await expect(track("named")).toHaveAttribute("aria-label", "Modo escuro");
    await expect(track("named")).not.toHaveAttribute("aria-labelledby");

    // Desabilitado: o texto não alterna.
    host("locked").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(host("locked")).not.toHaveAttribute("checked");

    // Sem filhos: nenhuma classe no host e o nome segue vindo do label.
    await expect(host("bare").className).toBe("");
    await expect(track("bare")).toHaveAttribute("aria-label", "Sem filhos");
    await expect(track("bare")).not.toHaveAttribute("aria-labelledby");

    // Filhos que chegam depois (frameworks) viram o rótulo; quando saem, o host volta a não ter classe.
    await expect(host("late").className).toBe("");
    host("late").append("Chegou depois");
    await waitFor(() => expect(canvas.getByRole("switch", { name: "Chegou depois" })).toBe(track("late")));
    await expect(host("late").className).toContain("ark:inline-flex");
    for (const node of Array.from(host("late").childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) node.remove();
    }
    await waitFor(() => expect(host("late").className).toBe(""));
    await expect(track("late")).not.toHaveAttribute("aria-labelledby");
    host("late").setAttribute("label", "Nome pelo atributo");
    await expect(track("late")).toHaveAttribute("aria-label", "Nome pelo atributo");
    await expect(changes).toEqual(["email", "email"]);
  }
};

// `label-position="start"` põe o rótulo antes do trilho (a linha de uma tela de configurações: num host esticado o
// trilho vai para a ponta) e `helper` acrescenta uma dica empilhada sob o rótulo, que descreve o trilho e alterna como
// o resto do host, como no ark-checkbox. Sem os dois atributos, nada muda.
export const LabelPositionAndHelper = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";
    wrap.style.width = "320px";
    const make = (id: string, attrs: Record<string, string>, text?: string): HTMLElement => {
      const el = document.createElement("ark-switch");
      el.dataset.case = id;
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      if (text) el.textContent = text;
      return el;
    };
    const stretched = (el: HTMLElement): HTMLElement => {
      el.style.width = "100%";
      return el;
    };
    wrap.append(
      make("end-helper", { helper: "Um resumo por dia." }, "Notificações por e-mail"),
      stretched(make("start", { "label-position": "start" }, "Modo escuro")),
      stretched(make("start-helper", { "label-position": "start", helper: "Vale para este navegador." }, "Sons")),
      make("named-helper", { label: "Wi-Fi", helper: "Conectado" }),
      make("plain", {}, "Sem os atributos"),
      make("bare", { label: "Sem filhos", "label-position": "start" })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const host = (id: string) => canvasElement.querySelector(`ark-switch[data-case="${id}"]`) as HTMLElement;
    const track = (id: string) => host(id).querySelector('[role="switch"]') as HTMLElement;
    const helper = (id: string) => host(id).querySelector('[data-ark="switch-helper"]') as HTMLElement | null;
    const rect = (el: Element) => el.getBoundingClientRect();
    // Caixa do texto solto do host (um nó de texto não tem rect próprio).
    const textRect = (id: string) => {
      const range = document.createRange();
      const node = Array.from(host(id).childNodes).find((n) => n.nodeType === Node.TEXT_NODE)!;
      range.selectNodeContents(node);
      return range.getBoundingClientRect();
    };

    // Dica com o rótulo nos filhos: descreve o trilho, fica fora do nome (aria-hidden) e sob o texto.
    const email = canvas.getByRole("switch", { name: "Notificações por e-mail" });
    await expect(email).toHaveAccessibleDescription("Um resumo por dia.");
    await expect(email).toHaveAttribute("aria-describedby", helper("end-helper")!.id);
    await expect(helper("end-helper")).toHaveAttribute("aria-hidden", "true");
    await expect(helper("end-helper")).toHaveAttribute("data-ark-chrome", "helper");
    await expect(rect(track("end-helper")).right).toBeLessThan(textRect("end-helper").left);
    await expect(rect(helper("end-helper")!).top).toBeGreaterThanOrEqual(textRect("end-helper").bottom - 1);
    await expect(Math.abs(rect(helper("end-helper")!).left - textRect("end-helper").left)).toBeLessThanOrEqual(1);
    await expect(getComputedStyle(host("end-helper")).display).toMatch(/grid$/);

    // A dica alterna como o resto do host (paridade com o ark-checkbox).
    await userEvent.click(helper("end-helper")!);
    await expect(host("end-helper")).toHaveAttribute("checked");

    // Rótulo antes: texto na borda inicial e trilho na ponta do host esticado.
    await expect(textRect("start").left).toBeLessThan(rect(track("start")).left);
    await expect(Math.abs(rect(track("start")).right - rect(host("start")).right)).toBeLessThanOrEqual(1);
    await expect(Math.abs(textRect("start").left - rect(host("start")).left)).toBeLessThanOrEqual(1);
    await userEvent.click(host("start"));
    await expect(host("start")).toHaveAttribute("checked");

    // Rótulo antes com dica: trilho na ponta, dica sob o texto, na coluna dele.
    await expect(Math.abs(rect(track("start-helper")).right - rect(host("start-helper")).right)).toBeLessThanOrEqual(1);
    await expect(rect(helper("start-helper")!).top).toBeGreaterThanOrEqual(textRect("start-helper").bottom - 1);
    await expect(rect(helper("start-helper")!).right).toBeLessThan(rect(track("start-helper")).left);
    // Um rótulo que o framework acrescenta depois fica na coluna do texto, acima da dica.
    const extra = document.createElement("span");
    extra.textContent = "(beta)";
    host("start-helper").append(extra);
    await waitFor(() => expect(rect(helper("start-helper")!).top).toBeGreaterThanOrEqual(rect(extra).bottom - 1));
    await expect(rect(extra).right).toBeLessThan(rect(track("start-helper")).left);

    // Sem filhos e com dica: o nome vem do `label` e a dica, visível para a tecnologia assistiva, vai ao lado.
    const wifi = canvas.getByRole("switch", { name: "Wi-Fi" });
    await expect(wifi).toHaveAccessibleDescription("Conectado");
    await expect(helper("named-helper")).not.toHaveAttribute("aria-hidden");
    await expect(rect(helper("named-helper")!).left).toBeGreaterThan(rect(wifi).right);

    // Sem os atributos, nada muda: as classes de sempre e nenhuma dica; sem filhos, nenhuma classe no host.
    await expect(host("plain").className).toBe(
      "ark:inline-flex ark:items-center ark:gap-2 ark:select-none ark:cursor-pointer"
    );
    await expect(track("plain").className).toMatch(/^ark:relative ark:order-first ark:inline-flex /);
    await expect(helper("plain")).toBeNull();
    await expect(track("plain")).not.toHaveAttribute("aria-describedby");
    await expect(host("bare").className).toBe("");

    // A dica liga e desliga em tempo de execução.
    host("plain").setAttribute("helper", "Dica tardia");
    await expect(track("plain")).toHaveAccessibleDescription("Dica tardia");
    await expect(getComputedStyle(host("plain")).display).toMatch(/grid$/);
    host("plain").removeAttribute("helper");
    await expect(helper("plain")).toBeNull();
    await expect(track("plain")).not.toHaveAttribute("aria-describedby");
    // As mesmas classes de antes (a ordem muda: as que ficaram não saem e voltar a ser linha só acrescenta as outras).
    await expect([...host("plain").classList].sort()).toEqual(
      ["ark:cursor-pointer", "ark:gap-2", "ark:inline-flex", "ark:items-center", "ark:select-none"].sort()
    );
    await expect(getComputedStyle(host("plain")).display).toMatch(/flex$/);
  }
};

// `required` para o envio no interruptor desligado e `error-message` entra no lugar da dica, como no ark-checkbox (o
// envio, a volta e o `reset` estão em field-state.stories.ts).
export const RequiredAndError = {
  parameters: {
    docs: {
      description: {
        story:
          "Com `required`, um envio com o interruptor desligado para nele: ele recebe o foco e a mensagem do navegador aparece embaixo, até ser ligado. `error-message` é a mensagem do app, no lugar do `helper`; `error` sozinho marca o estado sem mensagem."
      }
    }
  },
  render: () => {
    const form = document.createElement("form");
    form.className = "flex w-80 flex-col items-start gap-4";
    form.addEventListener("submit", (event) => event.preventDefault());
    const make = (text: string, attrs: Record<string, string>): HTMLElement => {
      const el = document.createElement("ark-switch");
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      el.textContent = text;
      return el;
    };
    const send = document.createElement("ark-button");
    send.setAttribute("type", "submit");
    send.textContent = "Salvar";
    form.append(
      make("Autorizo o débito", { name: "debito", required: "", helper: "No dia 5 de cada mês." }),
      send,
      make("Backup diário", { helper: "Às 3h.", "error-message": "Falta espaço no disco." }),
      make("Sincronizar", { checked: "", "error-message": "Sem conexão desde ontem.", "label-position": "start" }),
      make("Em erro, sem mensagem", { error: "" })
    );
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const debit = canvas.getByRole("switch", { name: "Autorizo o débito" });
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(debit).toHaveFocus());
    await expect(debit).toHaveAttribute("aria-invalid", "true");
    const message = canvasElement.querySelector('[data-ark="switch-error"]') as HTMLElement;
    await expect(message).toBeVisible();
    await expect(debit).toHaveAccessibleDescription(message.textContent as string);

    const backup = canvas.getByRole("switch", { name: "Backup diário" });
    const sync = canvas.getByRole("switch", { name: "Sincronizar" });
    const alone = canvas.getByRole("switch", { name: "Em erro, sem mensagem" });
    await expect(backup).toHaveAccessibleDescription("Falta espaço no disco.");
    await expect(sync).toHaveAccessibleDescription("Sem conexão desde ontem.");

    // O trilho em erro tem a borda, ligado ou não, e a medida de sempre; sem o erro ela é transparente e a dica volta.
    const danger = getComputedStyle(alone).borderTopColor;
    await expect(getComputedStyle(backup).borderTopColor).toBe(danger);
    await expect(getComputedStyle(sync).borderTopColor).toBe(danger);
    const { width, height } = backup.getBoundingClientRect();
    const host = backup.closest("ark-switch") as HTMLElement;
    host.removeAttribute("error-message");
    await expect(backup).toHaveAccessibleDescription("Às 3h.");
    await expect(backup).not.toHaveAttribute("aria-invalid");
    await waitFor(() => expect(getComputedStyle(backup).borderTopColor).toBe("rgba(0, 0, 0, 0)"));
    await expect([backup.getBoundingClientRect().width, backup.getBoundingClientRect().height]).toEqual([
      width,
      height
    ]);
    host.setAttribute("error-message", "Falta espaço no disco.");
  }
};

// Um reset do formulário devolve o `checked` do HTML, no trilho e no input oculto, sem `change`; só com `name`.
export const FormReset = {
  render: () => {
    const form = document.createElement("form");
    const off = createSwitch({ label: "Notificações" });
    off.setAttribute("name", "notificacoes");
    const on = createSwitch({ label: "Tema escuro", checked: true });
    on.setAttribute("name", "escuro");
    form.append(off, on);
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const [off, on] = Array.from(canvasElement.querySelectorAll("ark-switch")) as (HTMLElement & {
      checked: boolean;
    })[];
    const track = (host: HTMLElement) => host.querySelector('[role="switch"]') as HTMLButtonElement;
    let changes = 0;
    form.addEventListener("change", () => changes++);

    await userEvent.click(track(off));
    await userEvent.click(track(on));
    await expect(new FormData(form).get("notificacoes")).toBe("on");
    await expect(new FormData(form).get("escuro")).toBeNull();

    form.reset();
    // Cada switch volta no seu próprio timeout: espera os dois, não só o primeiro.
    await waitFor(() => {
      expect(off.checked).toBe(false);
      expect(on.checked).toBe(true);
    });
    await expect(track(off)).toHaveAttribute("aria-checked", "false");
    await expect(new FormData(form).get("notificacoes")).toBeNull();
    await expect(new FormData(form).get("escuro")).toBe("on");
    await expect(changes).toBe(2);
  }
};

// Um <fieldset disabled> em volta também desabilita o switch. O trilho já não respondia; o clique no texto ou na dica e o
// toggle() ainda trocavam o estado e emitiam `change`.
export const DisabledByFieldset = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const form = document.createElement("form");
    form.innerHTML = `
      <fieldset disabled>
        <legend>Avisos</legend>
        <ark-switch name="resumo" value="sim" helper="Um por semana">Receber o resumo</ark-switch>
      </fieldset>`;
    return form;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const form = canvasElement.querySelector("form") as HTMLFormElement;
    const fieldset = canvasElement.querySelector("fieldset") as HTMLFieldSetElement;
    const host = canvasElement.querySelector("ark-switch") as HTMLElement & { checked: boolean; toggle(): void };
    let changes = 0;
    form.addEventListener("change", () => changes++);

    // O clique no texto livre chega ao próprio host.
    host.click();
    (host.querySelector('[data-ark="switch-helper"]') as HTMLElement).click();
    host.toggle();
    await expect(changes).toBe(0);
    await expect(host.checked).toBe(false);

    fieldset.disabled = false;
    await expect(new FormData(form).get("resumo")).toBeNull();
    host.click();
    await expect(changes).toBe(1);
    await expect(new FormData(form).get("resumo")).toBe("sim");
  }
};

// Rótulo do trilho desligado (`labels`): fg-soft sobre o trilho dá ao menos 4,5:1 nos dois lados (fg-muted dava 3,2:1).
export const TrackLabelContrast = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-4";
    for (const theme of ["light", "dark"]) {
      wrap.append(createSwitch({ labels: true, theme: theme as "light" | "dark", label: `Desligado ${theme}` }));
      wrap.append(
        createSwitch({ labels: true, theme: theme as "light" | "dark", checked: true, label: `Ligado ${theme}` })
      );
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const host of Array.from(canvasElement.querySelectorAll("ark-switch"))) {
      const part = host.hasAttribute("checked") ? "switch-label-on" : "switch-label-off";
      const label = host.querySelector(`[data-ark="${part}"]`) as HTMLElement;
      await expect(textContrast(label), `${host.getAttribute("label")}: ${part}`).toBeGreaterThanOrEqual(4.5);
    }
  }
};

/** As sombras de um anel: a cor de cada camada com espalhamento, da faixa junto do controle para fora. */
function ringLayers(el: Element): string[] {
  const layers = getComputedStyle(el).boxShadow.split(/,(?![^(]*\))/);
  return layers.filter((layer) => /0px 0px 0px [1-9]/.test(layer)).map((layer) => layer.replace(/ 0px.*$/, "").trim());
}

// Entre o controle e o anel há uma faixa, que é da cor da superfície: sem a cor pedida ela nasce branca, e no tema escuro
// parecia um segundo contorno em volta do ark-switch e dos eventos do ark-scheduler.
export const GapUnderTheRing = {
  // Cena de teste, com outros componentes ao lado: fica fora da Docs.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4 p-4";
    wrap.style.colorScheme = "dark";
    wrap.style.background = "var(--ark-color-surface)";
    const events = `[{"id":"1","title":"Entrega","start":"2026-05-20T10:00","end":"2026-05-20T11:00"}]`;
    wrap.innerHTML = [
      '<ark-switch theme="dark" label="Avisos"></ark-switch>',
      '<ark-checkbox theme="dark" label="Lembrar"></ark-checkbox>',
      '<ark-radio theme="dark" label="Entregar"></ark-radio>',
      ...["month", "week", "agenda"].map(
        (view) =>
          `<ark-scheduler theme="dark" lang="pt" view="${view}" date="2026-05-20" events='${events}'></ark-scheduler>`
      )
    ].join("");
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrap = canvasElement.firstElementChild as HTMLElement;
    const controls = (): HTMLElement[] =>
      Array.from(
        wrap.querySelectorAll<HTMLElement>('[role="switch"], [role="checkbox"], [role="radio"], [data-event-id]')
      );
    await waitFor(() => expect(controls().length).toBe(6));
    // Um Tab de verdade liga a modalidade de teclado, que o `:focus-visible` pede.
    await userEvent.tab();
    const surface = getComputedStyle(wrap).backgroundColor;
    const wrong: string[] = [];
    for (const control of controls()) {
      control.style.transition = "none";
      control.focus();
      const [gap, ring] = ringLayers(control);
      const name = control.closest("[view]")?.getAttribute("view") ?? control.getAttribute("role");
      if (gap !== surface) wrong.push(`${name}: a faixa é ${gap}`);
      if (!ring || ring === getComputedStyle(control).color) wrong.push(`${name}: o anel é ${ring}`);
    }
    await expect(wrong).toEqual([]);
  }
};
