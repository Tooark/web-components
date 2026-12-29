import type { ArkAlertLive, ArkAlertVariant, ArkIntent, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { withoutHiddenReset } from "./without-reset";

const meta = {
  title: "Core/ArkAlert",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Alerta ou banner: o host `ark-alert` é a caixa e os filhos são a mensagem (texto solto ou elementos). `slot="icon"` à esquerda e `slot="action"` à direita ficam onde estão, posicionados por CSS; `heading` cria um título próprio e `dismissible` o botão de dispensar. `live` define a live region (polite = role status, assertive = role alert, off). Dispensar anima a saída, emite `ark-dismiss` e esconde o host com `hidden`; remover é do app.'
      }
    }
  },
  argTypes: withDocs("ark-alert", {
    intent: { control: "select", options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] },
    variant: { control: "inline-radio", options: ["box", "banner"] },
    heading: { control: "text" },
    message: { control: "text" },
    dismissible: { control: "boolean" },
    live: { control: "inline-radio", options: ["polite", "assertive", "off"] },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] },
    theme: { control: "select", options: ["auto", "light", "dark"] },
    withIcon: { control: "boolean" },
    withAction: { control: "boolean" }
  }),
  args: {
    intent: "info",
    variant: "box",
    heading: "Nova versão disponível",
    message: "Recarregue para usar a versão 2.4 do app.",
    dismissible: true,
    live: undefined,
    lang: "pt",
    theme: "auto",
    withIcon: true,
    withAction: true
  }
};

export default meta;

type StoryArgs = {
  intent: ArkIntent;
  variant: ArkAlertVariant;
  heading: string;
  message: string;
  dismissible: boolean;
  live?: ArkAlertLive;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
  withIcon: boolean;
  withAction: boolean;
  testid?: string;
  /** Mensagem como texto solto (nó de texto) em vez de <p>. */
  bareText?: boolean;
  actionLabel?: string;
};

type AlertEl = HTMLElement & { dismiss: () => void; dismissible: boolean };

const INFO_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 8h.01M11 12h1v4h1"></path></svg>';
const WARN_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"></path><path d="M12 10v4M12 17h.01"></path></svg>';

function createAlert(args: Partial<StoryArgs>): AlertEl {
  const alert = document.createElement("ark-alert") as AlertEl;
  if (args.intent) alert.setAttribute("intent", args.intent);
  if (args.variant) alert.setAttribute("variant", args.variant);
  if (args.heading) alert.setAttribute("heading", args.heading);
  if (args.dismissible) alert.setAttribute("dismissible", "");
  if (args.live) alert.setAttribute("live", args.live);
  if (args.lang) alert.setAttribute("lang", args.lang);
  if (args.theme) alert.setAttribute("theme", args.theme);
  if (args.testid) alert.setAttribute("testid", args.testid);

  if (args.withIcon !== false) {
    const icon = document.createElement("span");
    icon.setAttribute("slot", "icon");
    icon.innerHTML = args.intent === "warning" || args.intent === "danger" ? WARN_SVG : INFO_SVG;
    alert.appendChild(icon);
  }
  const message = args.message ?? "Recarregue para usar a versão 2.4 do app.";
  if (args.bareText) {
    alert.appendChild(document.createTextNode(message));
  } else {
    const p = document.createElement("p");
    p.textContent = message;
    alert.appendChild(p);
  }
  if (args.withAction) {
    const action = document.createElement("span");
    action.setAttribute("slot", "action");
    const button = document.createElement("ark-button");
    button.setAttribute("size", "sm");
    button.setAttribute("variant", "outline");
    button.setAttribute("intent", args.intent ?? "info");
    button.textContent = args.actionLabel ?? "Recarregar";
    action.appendChild(button);
    alert.appendChild(action);
  }
  return alert;
}

function column(...items: HTMLElement[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col gap-4";
  for (const item of items) wrap.appendChild(item);
  return wrap;
}

export const Playground = {
  render: (args: StoryArgs) => createAlert(args)
};

export const Intents = {
  render: () =>
    column(
      ...(["info", "success", "warning", "danger", "neutral", "primary"] as ArkIntent[]).map((intent) =>
        createAlert({
          intent,
          message: `Alerta ${intent}: cor suave do intent, com ícone e botão de dispensar.`,
          dismissible: true,
          lang: "pt"
        })
      )
    )
};

export const Banner = {
  render: () =>
    column(
      createAlert({
        variant: "banner",
        intent: "warning",
        message: "Você está offline. As alterações serão sincronizadas quando a conexão voltar.",
        withAction: false,
        lang: "pt"
      }),
      createAlert({
        variant: "banner",
        intent: "info",
        message: "Nova versão disponível.",
        actionLabel: "Atualizar",
        dismissible: true,
        lang: "pt"
      })
    )
};

export const HeadingAndAction = {
  render: () =>
    createAlert({
      intent: "primary",
      heading: "Workspace pessoal",
      message:
        "Este workspace é só seu. Convide pessoas para colaborar ou crie um workspace de equipe para compartilhar coleções, ambientes e variáveis com todo mundo.",
      actionLabel: "Criar equipe",
      dismissible: true,
      lang: "pt"
    })
};

export const BareText = {
  render: () =>
    column(
      createAlert({ intent: "success", message: "Salvo com sucesso.", bareText: true, withAction: false }),
      createAlert({
        intent: "danger",
        message: "Sem ícone nem ação: o texto começa na borda esquerda e vai até a direita.",
        bareText: true,
        withIcon: false,
        withAction: false
      })
    )
};

// Dispensar: saída animada, `ark-dismiss` uma vez, host `hidden`; tirar o hidden reexibe sem a opacidade
// presa da animação. O rótulo do botão segue lang; `live` e o intent definem o role.
export const Dismiss = {
  render: () => createAlert({ intent: "info", message: "Dispense este alerta.", dismissible: true, lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const alert = canvasElement.querySelector("ark-alert") as AlertEl;
    const dismissed: Event[] = [];
    alert.addEventListener("ark-dismiss", (event) => dismissed.push(event));

    await expect(alert).toHaveAttribute("role", "status");
    alert.setAttribute("intent", "danger");
    await expect(alert).toHaveAttribute("role", "alert");
    alert.setAttribute("live", "polite");
    await expect(alert).toHaveAttribute("role", "status");
    alert.setAttribute("live", "off");
    await expect(alert).not.toHaveAttribute("role");
    alert.removeAttribute("live");
    alert.setAttribute("intent", "info");

    const button = canvas.getByRole("button", { name: "Dispensar" });
    alert.setAttribute("lang", "en");
    await expect(button).toHaveAttribute("aria-label", "Dismiss");

    await userEvent.click(button);
    await waitFor(() => expect(alert).toHaveAttribute("hidden"));
    await expect(dismissed).toHaveLength(1);
    await expect(getComputedStyle(alert).display).toBe("none");

    alert.removeAttribute("hidden");
    await expect(alert.getAnimations()).toHaveLength(0);
    await expect(getComputedStyle(alert).opacity).toBe("1");

    // Sem dismissible o botão sai; dismiss() pelo JS continua funcionando.
    alert.dismissible = false;
    await expect(canvas.queryByRole("button", { name: "Dismiss" })).toBeNull();
    alert.dismiss();
    await waitFor(() => expect(alert).toHaveAttribute("hidden"));
    await expect(dismissed).toHaveLength(2);

    // De volta à tela, como o exemplo começa (o app decide quando o alerta reaparece).
    alert.removeAttribute("hidden");
    alert.dismissible = true;
    alert.setAttribute("lang", "pt");
    await expect(canvas.getByRole("button", { name: "Dispensar" })).toBeVisible();
  }
};

// Numa página sem reset o `display` do componente vencia o `hidden`: o alerta dispensado deixava um vão, com o botão
// invisível ainda na ordem do Tab.
export const DismissedLeavesNoGap = {
  render: () => createAlert({ message: "Dispense este alerta.", dismissible: true, lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert = canvasElement.querySelector("ark-alert") as AlertEl;
    const button = within(alert).getByRole("button", { name: "Dispensar" });
    await withoutHiddenReset(async () => {
      await expect(alert.offsetHeight).toBeGreaterThan(30);
      alert.dismiss();
      await waitFor(() => expect(alert).toHaveAttribute("hidden"));
      await expect(alert.offsetHeight).toBe(0);
      button.focus();
      await expect(button).not.toHaveFocus();
    });
    alert.removeAttribute("hidden");
  }
};

// Dispensar não larga o foco no body: pelo teclado ele volta para onde a pessoa estava antes do alerta, com o mouse
// ele nem sai do campo, e o app que tem um destino melhor o escolhe no `ark-dismiss`.
export const FocusAfterDismiss = {
  render: () => {
    const field = document.createElement("input");
    field.setAttribute("aria-label", "Nome");
    field.className = "rounded border border-slate-400 px-2 py-1 text-sm";
    const next = document.createElement("button");
    next.type = "button";
    next.textContent = "Continuar";
    const alerts = ["Primeiro aviso.", "Segundo aviso."].map((message) =>
      createAlert({ message, dismissible: true, lang: "pt" })
    );
    return column(field, ...alerts, next);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const field = within(canvasElement).getByRole("textbox", { name: "Nome" });
    const next = within(canvasElement).getByRole("button", { name: "Continuar" });
    const [first, second] = canvasElement.querySelectorAll<AlertEl>("ark-alert");
    const close = (alert: AlertEl): HTMLElement => within(alert).getByRole("button", { name: "Dispensar" });
    const gone = (alert: AlertEl): Promise<void> => waitFor(() => expect(alert).toHaveAttribute("hidden"));

    // Teclado, do segundo para o primeiro: cada um devolve o foco a quem o tinha, e o Tab continua dali.
    field.focus();
    await userEvent.tab();
    await userEvent.tab();
    await expect(close(second)).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await gone(second);
    await expect(close(first)).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await gone(first);
    await expect(field).toHaveFocus();
    await userEvent.tab();
    await expect(next).toHaveFocus();

    // Mouse: o foco fica no campo do começo ao fim.
    first.hidden = false;
    field.focus();
    await userEvent.click(close(first));
    await expect(field).toHaveFocus();
    await gone(first);
    await expect(field).toHaveFocus();

    // O destino que o app escolhe no evento vale.
    second.hidden = false;
    second.addEventListener("ark-dismiss", () => next.focus(), { once: true });
    close(second).focus();
    await userEvent.keyboard("{Enter}");
    await gone(second);
    await expect(next).toHaveFocus();

    // Dispensado por fora, com o foco em outro lugar: ele não sai de lá.
    second.hidden = false;
    second.dismiss();
    await gone(second);
    await expect(next).toHaveFocus();
    first.hidden = false;
    second.hidden = false;
  }
};

// Texto solto flui entre o ícone e o botão de dispensar; a ação flutua à direita da primeira linha.
export const Layout = {
  render: () =>
    createAlert({
      intent: "info",
      message: "Texto solto ao lado do ícone.",
      bareText: true,
      dismissible: true,
      withAction: true
    }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert = canvasElement.querySelector("ark-alert") as AlertEl;
    const icon = alert.querySelector('[slot="icon"]') as HTMLElement;
    const action = alert.querySelector('[slot="action"]') as HTMLElement;
    const dismiss = alert.querySelector('[data-ark="alert-dismiss"]') as HTMLElement;
    const range = document.createRange();
    range.selectNodeContents(Array.from(alert.childNodes).find((node) => node.nodeType === Node.TEXT_NODE) as Node);
    const text = range.getBoundingClientRect();
    const iconBox = icon.getBoundingClientRect();
    const actionBox = action.getBoundingClientRect();
    const dismissBox = dismiss.getBoundingClientRect();
    const box = alert.getBoundingClientRect();

    await expect(iconBox.right).toBeLessThanOrEqual(text.left);
    await expect(text.right).toBeLessThanOrEqual(actionBox.left);
    await expect(actionBox.right).toBeLessThanOrEqual(dismissBox.left);
    await expect(Math.round(dismissBox.right)).toBe(Math.round(box.right - 12 - 1));
    // Ícone e texto centrados na mesma linha.
    await expect(Math.abs(iconBox.top + iconBox.height / 2 - (text.top + text.height / 2))).toBeLessThan(2);
    await expect(Math.abs(actionBox.top + actionBox.height / 2 - (text.top + text.height / 2))).toBeLessThan(3);
    // Sem ícone o texto encosta no padding.
    icon.remove();
    await waitFor(() => expect(Math.round(range.getBoundingClientRect().left)).toBe(Math.round(box.left + 16 + 1)));
  }
};

// A ação depois de um texto que quebra não fica na primeira linha: o float desce para a última, e o deslocamento
// que a centra na primeira linha a fazia cobrir a linha de cima. O host mede e zera a margem; com espaço, a ação
// volta à primeira linha e ao deslocamento.
export const ActionBelowWrappedText = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.width = "280px";
    wrap.appendChild(
      createAlert({
        intent: "info",
        message: "As alterações foram salvas, mas a sincronização com o servidor ainda não terminou.",
        bareText: true,
        withIcon: false,
        withAction: true,
        actionLabel: "Desfazer"
      })
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert = canvasElement.querySelector("ark-alert") as AlertEl;
    const action = alert.querySelector('[slot="action"]') as HTMLElement;
    const range = document.createRange();
    range.selectNodeContents(Array.from(alert.childNodes).find((node) => node.nodeType === Node.TEXT_NODE) as Node);
    // Maior sobreposição vertical entre a ação e uma linha do texto que passa por baixo dela.
    const overlap = (): number => {
      const box = action.getBoundingClientRect();
      let max = 0;
      for (const line of range.getClientRects()) {
        const x = Math.min(line.right, box.right) - Math.max(line.left, box.left);
        const y = Math.min(line.bottom, box.bottom) - Math.max(line.top, box.top);
        if (x > 0 && y > 0) max = Math.max(max, y);
      }
      return max;
    };

    await waitFor(() => expect(alert).toHaveAttribute("data-ark-action-below"));
    await expect(range.getClientRects().length).toBeGreaterThan(1);
    await expect(overlap()).toBeLessThan(0.5);
    await expect(action.getBoundingClientRect().bottom).toBeLessThanOrEqual(alert.getBoundingClientRect().bottom);

    // Com largura para o texto e a ação na mesma linha, ela volta a ficar centrada na primeira linha.
    (alert.parentElement as HTMLElement).style.width = "900px";
    await waitFor(() => expect(alert).not.toHaveAttribute("data-ark-action-below"));
    const text = range.getBoundingClientRect();
    const box = action.getBoundingClientRect();
    await expect(Math.abs(box.top + box.height / 2 - (text.top + text.height / 2))).toBeLessThan(3);
  }
};

// Num celular o título ocupa quase toda a largura e chega até em cima da ação: o deslocamento que a centra na primeira
// linha punha a borda do botão sobre as letras do título.
export const ActionBelowHeading = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.width = "358px";
    const alert = createAlert({
      heading: "Sua assinatura vence hoje",
      message: "Renove para não perder o acesso aos pedidos.",
      withAction: true,
      actionLabel: "Renovar agora",
      dismissible: true,
      lang: "pt"
    });
    // Antes do texto, como o README pede, para ficar na primeira linha.
    alert.insertBefore(alert.querySelector('[slot="action"]') as Node, alert.querySelector("p"));
    wrap.appendChild(alert);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert = canvasElement.querySelector("ark-alert") as AlertEl;
    const heading = alert.querySelector('[data-ark="alert-heading"]') as HTMLElement;
    const action = alert.querySelector('[slot="action"]') as HTMLElement;
    const gap = (): number => action.getBoundingClientRect().top - heading.getBoundingClientRect().bottom;
    const titleEnd = document.createRange();
    titleEnd.selectNodeContents(heading);
    await expect(titleEnd.getBoundingClientRect().right).toBeGreaterThan(action.getBoundingClientRect().left);
    await waitFor(() => expect(gap()).toBeGreaterThanOrEqual(0));

    // Com o título ao lado da ação nada muda: ela segue centrada na primeira linha da mensagem.
    (alert.parentElement as HTMLElement).style.width = "900px";
    await waitFor(() => expect(gap()).toBeCloseTo(-4, 0));
  }
};

// Dois botões que não cabem lado a lado (a letra a 200% num celular estreito) ficam um embaixo do outro. Numa linha só o
// primeiro saía pela esquerda da tela, para onde o navegador não rola.
export const TwoActionsLargeText = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.width = "288px";
    const alert = createAlert({ message: "O pedido foi cancelado.", withAction: true, actionLabel: "Ver pedido" });
    const undo = document.createElement("ark-button");
    undo.setAttribute("size", "sm");
    undo.textContent = "Desfazer";
    (alert.querySelector('[slot="action"]') as HTMLElement).prepend(undo);
    wrap.appendChild(alert);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const alert = canvasElement.querySelector("ark-alert") as AlertEl;
    const boxes = (): DOMRect[] => [...alert.querySelectorAll("ark-button")].map((el) => el.getBoundingClientRect());
    const [undo, see] = boxes();
    await expect(undo.top).toBe(see.top);

    const root = document.documentElement;
    root.style.fontSize = "200%";
    try {
      const box = alert.getBoundingClientRect();
      const [first, second] = boxes();
      await expect(first.left).toBeGreaterThanOrEqual(box.left);
      await expect(second.left).toBeGreaterThanOrEqual(box.left);
      await expect(second.top).toBeGreaterThanOrEqual(first.bottom);
      await expect(second.right).toBeCloseTo(first.right, 0);
      await expect(second.right).toBeLessThanOrEqual(box.right);
    } finally {
      root.style.fontSize = "";
    }
  }
};

export const TestHooks = {
  render: () => createAlert({ heading: "Hooks", dismissible: true, withAction: true, testid: "meu-alerta" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="alert"]')).toHaveAttribute("data-testid", "meu-alerta");
    await expect(canvasElement.querySelector('[data-ark="alert-heading"]')).toHaveAttribute(
      "data-testid",
      "meu-alerta-heading"
    );
    await expect(canvasElement.querySelector('[data-ark="alert-icon"]')).toHaveAttribute(
      "data-testid",
      "meu-alerta-icon"
    );
    await expect(canvasElement.querySelector('[data-ark="alert-action"]')).toHaveAttribute(
      "data-testid",
      "meu-alerta-action"
    );
    await expect(canvasElement.querySelector('[data-ark="alert-dismiss"]')).toHaveAttribute(
      "data-testid",
      "meu-alerta-dismiss"
    );
  }
};
