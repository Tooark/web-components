import type { ArkCommandPalette, ArkMenu } from "@tooark/web-components";
import { expect, waitFor } from "storybook/test";
import { colorContrast, textContrast } from "./contrast";
import { withMedia } from "./media-rules";

const meta = {
  title: "Core/FocusContrast",
  // Verificação dos tokens, não um componente: roda na suíte, mas fica fora da barra lateral e das docs (o
  // comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Os anéis de foco (`--ark-color-<intent>-ring` dos sete intents e o `--ark-color-ring` genérico) têm contraste de pelo menos 3:1 contra `surface` e `surface-muted` nos dois temas (WCAG 1.4.11), e o texto de placeholder (`--ark-color-fg-placeholder`) pelo menos 4,5:1 contra `surface` (WCAG 1.4.3). O item que o Enter aciona, no `ark-menu` e na `ark-command-palette`, tem um contorno com 3:1 contra o fundo dele e contra o painel, e os textos na cor do `intent` têm 4,5:1. O contorno dos controles tem 3:1 com a preferência por mais contraste."
      }
    }
  }
};

export default meta;

const RINGS = [
  "primary-ring",
  "secondary-ring",
  "success-ring",
  "warning-ring",
  "danger-ring",
  "info-ring",
  "neutral-ring",
  "ring"
] as const;

// Cor do token no lado pedido como o canvas a pinta (sRGB de 8 bits), lida num nó-sonda no `root`.
function tokenRgb(root: HTMLElement, token: string, side: "light" | "dark"): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color-scheme:${side};color:var(--ark-color-${token})`;
  root.appendChild(probe);
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = getComputedStyle(probe).color;
  context.fillRect(0, 0, 1, 1);
  probe.remove();
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

// Luminância relativa e razão de contraste da WCAG 2.
function luminance([r, g, b]: [number, number, number]): number {
  const linear = (value: number) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(a: [number, number, number], b: [number, number, number]): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export const RingsAgainstSurfaces = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const below: string[] = [];
    for (const side of ["light", "dark"] as const) {
      for (const surface of ["surface", "surface-muted"]) {
        const background = tokenRgb(canvasElement, surface, side);
        for (const ring of RINGS) {
          const ratio = contrast(tokenRgb(canvasElement, ring, side), background);
          if (ratio < 3) below.push(`${side} ${ring} / ${surface}: ${ratio.toFixed(2)}`);
        }
      }
    }
    await expect(below).toEqual([]);
  }
};

const INTENTS = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const;

// O item que o Enter aciona é o focado no menu e o ativo na paleta. O fundo dele quase não difere do painel: quem o mostra
// é o contorno por dentro, com 3:1 contra os dois. O texto do item de menu com `intent`, em repouso e sobre esse fundo, e
// o do item atual da barra inferior do ark-nav têm 4,5:1.
export const MarkedItems = {
  render: () => {
    const wrap = document.createElement("div");
    for (const theme of ["light", "dark"]) {
      const menu = document.createElement("ark-menu");
      menu.setAttribute("aria-label", "Ações");
      for (const intent of [null, ...INTENTS]) {
        const item = document.createElement("ark-menu-item");
        if (intent) item.setAttribute("intent", intent);
        item.textContent = intent ?? "sem intent";
        menu.append(item);
      }
      const palette = document.createElement("ark-command-palette");
      palette.setAttribute("label", "Comandos");
      palette.innerHTML =
        '<ark-command-item value="abrir">Abrir</ark-command-item><ark-command-item value="copiar">Copiar</ark-command-item>';
      const navs = INTENTS.map((intent) => {
        const nav = document.createElement("ark-nav");
        nav.setAttribute("variant", "tabbar");
        nav.setAttribute("intent", intent);
        nav.setAttribute("label", `Principal (${intent}, ${theme})`);
        nav.setAttribute("value", "inicio");
        nav.innerHTML = '<ark-nav-item value="inicio" label="Início"></ark-nav-item>';
        return nav;
      });
      for (const el of [menu, palette, ...navs]) el.setAttribute("theme", theme);
      wrap.append(menu, palette, ...navs);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const wrong: string[] = [];
    const check = (what: string, ratio: number, min: number): void => {
      if (ratio < min) wrong.push(`${what}: ${ratio.toFixed(2)}`);
    };
    const checkMarked = (name: string, item: Element, panel: Element): void => {
      const { outlineStyle, outlineWidth, outlineOffset, outlineColor } = getComputedStyle(item);
      const outline = `${outlineStyle} ${outlineWidth} ${outlineOffset}`;
      if (outline !== "solid 2px -2px") wrong.push(`${name}: contorno ${outline}`);
      check(`${name}, contorno / item`, colorContrast(outlineColor, item), 3);
      check(`${name}, contorno / painel`, colorContrast(outlineColor, panel), 3);
      check(`${name}, texto`, textContrast(item), 4.5);
    };
    for (const theme of ["light", "dark"]) {
      const menu = canvasElement.querySelector<ArkMenu>(`ark-menu[theme="${theme}"]`)!;
      menu.show();
      for (const item of menu.querySelectorAll<HTMLElement>("ark-menu-item")) {
        const name = `${theme} menu ${item.textContent}`;
        item.blur();
        if (getComputedStyle(item).outlineStyle !== "none") wrong.push(`${name}: contorno sem foco`);
        check(`${name}, texto em repouso`, textContrast(item), 4.5);
        item.focus();
        checkMarked(name, item, menu);
      }
      menu.hide();

      const palette = canvasElement.querySelector<ArkCommandPalette>(`ark-command-palette[theme="${theme}"]`)!;
      palette.show();
      await waitFor(() => expect(palette.querySelector("[data-ark-active]")).not.toBeNull());
      checkMarked(`${theme} paleta`, palette.querySelector("[data-ark-active]")!, palette);
      palette.close();
      await waitFor(() => expect(palette.matches(":popover-open")).toBe(false));

      for (const label of canvasElement.querySelectorAll(`ark-nav[theme="${theme}"] [data-ark="nav-item-label"]`)) {
        const intent = label.closest("ark-nav")!.getAttribute("intent");
        check(`${theme} barra inferior ${intent}`, textContrast(label), 4.5);
      }
    }
    await expect(wrong).toEqual([]);
  }
};

// O placeholder é texto: no ark-select ele é a opção mostrada, e nos campos é o que orienta o preenchimento. O token
// tem de dar 4,5:1 sobre `surface`, o fundo de todo campo, nos dois lados; a segunda parte confere o texto de um
// ark-select de verdade mostrando o placeholder.
export const PlaceholderAgainstSurface = {
  render: () => {
    const wrap = document.createElement("div");
    for (const side of ["light", "dark"] as const) {
      const box = document.createElement("div");
      box.style.cssText = `color-scheme: ${side}; background: var(--ark-color-surface); padding: 12px;`;
      const select = document.createElement("ark-select");
      select.setAttribute("aria-label", `Idioma (${side})`);
      select.setAttribute("placeholder", "Escolha um idioma");
      select.setAttribute("options", JSON.stringify([{ value: "pt", label: "Português" }]));
      select.dataset.side = side;
      box.appendChild(select);
      wrap.appendChild(box);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const below: string[] = [];
    for (const side of ["light", "dark"] as const) {
      const ratio = contrast(tokenRgb(canvasElement, "fg-placeholder", side), tokenRgb(canvasElement, "surface", side));
      if (ratio < 4.5) below.push(`${side} fg-placeholder / surface: ${ratio.toFixed(2)}`);
      // O texto do select com o placeholder à mostra usa a mesma cor.
      const native = canvasElement.querySelector(`ark-select[data-side="${side}"] select`) as HTMLElement;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      context.fillStyle = getComputedStyle(native).color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
      const shown = contrast([r, g, b], tokenRgb(canvasElement, "surface", side));
      if (shown < 4.5) below.push(`${side} select com placeholder: ${shown.toFixed(2)}`);
    }
    await expect(below).toEqual([]);
  }
};

// --- Contorno dos controles ---

type Side = "light" | "dark";

const LIST = '[{"value":"a","label":"Alfa"}]';
const SWATCHES = '[{"value":"#ffffff","name":"Branco"}]';

/** Cada controle com contorno em repouso e o nó que o desenha. Um controle novo entra aqui. */
const OUTLINED: Array<[what: string, html: string, part: string]> = [
  ["campo", '<ark-input label="Nome"></ark-input>', "input"],
  ["área de texto", '<ark-textarea label="Notas"></ark-textarea>', "textarea"],
  ["select", `<ark-select label="Estado" options='${LIST}'></ark-select>`, "select"],
  ["combobox", `<ark-combobox label="Cidade" options='${LIST}'></ark-combobox>`, "input"],
  ["código", '<ark-otp-input label="Código" length="4"></ark-otp-input>', '[data-ark="otp-input-boxes"] > *'],
  ["arquivo", '<ark-file-input label="Anexo"></ark-file-input>', '[data-ark="file-input-zone"]'],
  ["caixa", '<ark-checkbox label="Aceito"></ark-checkbox>', '[role="checkbox"]'],
  ["radio", '<ark-radio value="1" label="Um"></ark-radio>', '[role="radio"]'],
  ["switch", '<ark-switch label="Avisos" labels></ark-switch>', '[role="switch"]'],
  [
    "caixa da árvore",
    '<ark-tree label="Pastas" selection="multiple" checkboxes><ark-tree-item value="a" label="Um"></ark-tree-item></ark-tree>',
    '[data-ark="tree-item-check"]'
  ],
  ["cor", `<ark-color-swatches label="Cor" colors='${SWATCHES}'></ark-color-swatches>`, '[role="radio"]'],
  ["forma", '<ark-shape-picker label="Forma" value="square"></ark-shape-picker>', '[aria-checked="true"]'],
  ["toggle", "<ark-toggle>Negrito</ark-toggle>", "ark-toggle"],
  ["toggle pressionado", "<ark-toggle pressed>Itálico</ark-toggle>", "ark-toggle"],
  ["chip", '<ark-toggle variant="chip">Filtro</ark-toggle>', "ark-toggle"]
];

/** Os campos dos editores, de outros pacotes: sem o token a borda deles não é o `border-strong`. */
const EDITORS: typeof OUTLINED = [
  ["editor de código", '<ark-code-editor aria-label="Corpo" min-height="3rem"></ark-code-editor>', ".cm-editor"],
  ["editor de texto", '<ark-wysiwyg-editor aria-label="Texto"></ark-wysiwyg-editor>', ".ark-wysiwyg__content"]
];

/** Uma caixa com cada controle da lista, no lado e no fundo pedidos, com as variáveis do app nela. */
function outlined(
  side: Side,
  surface = "surface",
  vars: Record<string, string> = {},
  list: typeof OUTLINED = OUTLINED
): HTMLElement {
  const box = document.createElement("div");
  box.style.cssText = `color-scheme:${side};background:var(--ark-color-${surface});color:var(--ark-color-fg);padding:12px`;
  for (const [name, value] of Object.entries(vars)) box.style.setProperty(name, value);
  box.dataset.box = `${side} ${surface}`;
  box.innerHTML = list
    .map(([what, html, part]) => `<div data-what="${what}" data-part='${part}'>${html}</div>`)
    .join("");
  return box;
}

const boxes = (root: HTMLElement): HTMLElement[] => Array.from(root.querySelectorAll<HTMLElement>("[data-box]"));

/** A cor do contorno de cada controle da caixa: a da borda ou, no switch desligado, a do trilho, que é um fundo. */
function outlines(box: HTMLElement): Record<string, string> {
  return Object.fromEntries(
    Array.from(box.querySelectorAll<HTMLElement>(":scope > [data-what]"), (cell) => {
      const { what = "", part = "" } = cell.dataset;
      const { backgroundColor, borderTopColor } = getComputedStyle(cell.querySelector(part)!);
      return [what, what === "switch" ? backgroundColor : borderTopColor];
    })
  );
}

const offLabel = (box: HTMLElement): HTMLElement => box.querySelector<HTMLElement>('[data-ark="switch-label-off"]')!;

/** As cores de um app: o `border-strong` e o `muted` dele e, à parte, o contorno dos controles. */
const APP_LINE = "rgb(120, 200, 120)";
const APP_TRACK = "rgb(250, 200, 200)";
const APP_CONTROL = "rgb(150, 150, 255)";

// Sem o `--ark-color-control-border` nada muda: o contorno é o `border-strong`, e o trilho do switch desligado o `muted`,
// também onde o app troca os dois só numa parte da página. Com ele, os dois o usam, e a faixa do slider e o trilho do
// progress seguem em `muted`.
export const ControlBorderToken = {
  render: () => {
    const wrap = document.createElement("div");
    const app = { "--ark-color-border-strong": APP_LINE, "--ark-color-muted": APP_TRACK };
    const token = outlined("light", "surface", { ...app, "--ark-color-control-border": APP_CONTROL });
    token.insertAdjacentHTML(
      "beforeend",
      '<ark-slider label="Volume" value="40"></ark-slider><ark-progress label="Envio" value="40"></ark-progress>'
    );
    wrap.append(outlined("light"), outlined("dark"), outlined("light", "surface", app), token);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [light, dark, app, token] = boxes(canvasElement);
    // A sonda mexe na página, e o `waitFor` repete a cada mudança dela: as cores esperadas saem antes.
    const color = (box: HTMLElement, name: string): string => {
      const probe = document.createElement("span");
      probe.style.color = `var(--ark-color-${name})`;
      box.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    };
    const all = (border: string, track: string): Record<string, string> =>
      Object.fromEntries(OUTLINED.map(([what]) => [what, what === "switch" ? track : border]));

    for (const box of [light, dark]) {
      const expected = all(color(box, "border-strong"), color(box, "muted"));
      const soft = color(box, "fg-soft");
      await waitFor(() => expect(outlines(box)).toEqual(expected));
      await expect(getComputedStyle(offLabel(box)).color).toBe(soft);
    }
    await waitFor(() => expect(outlines(app)).toEqual(all(APP_LINE, APP_TRACK)));

    await waitFor(() => expect(outlines(token)).toEqual(all(APP_CONTROL, APP_CONTROL)));
    for (const part of ["slider-track", "progress-track"]) {
      const { backgroundColor } = getComputedStyle(token.querySelector(`[data-ark="${part}"]`)!);
      await expect([part, backgroundColor]).toEqual([part, APP_TRACK]);
    }
  }
};

// Com a preferência por mais contraste o contorno tem 3:1 (WCAG 1.4.11) contra as duas superfícies, nos dois temas: o
// valor do token, e a cor que cada controle de fato mostra. O rótulo do switch desligado, que fica em cima do trilho, tem
// 4,5:1. É o mesmo valor que o README mostra para usar sempre.
export const ControlBorderInMoreContrast = {
  render: () => {
    const wrap = document.createElement("div");
    const list = [...OUTLINED, ...EDITORS];
    for (const side of ["light", "dark"] as const) {
      wrap.append(outlined(side, "surface", {}, list), outlined(side, "surface-muted", {}, list));
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const below = (): string[] =>
      boxes(canvasElement).flatMap((box) => {
        const where = box.dataset.box;
        const low = Object.entries(outlines(box))
          .map(([what, color]): [string, number] => [what, colorContrast(color, box)])
          .filter(([, ratio]) => ratio < 3)
          .map(([what, ratio]) => `${where}, ${what}: ${ratio.toFixed(2)}`);
        const label = textContrast(offLabel(box));
        return label < 4.5 ? [...low, `${where}, rótulo do switch: ${label.toFixed(2)}`] : low;
      });

    await withMedia("prefers-contrast:more", async () => {
      const values: string[] = [];
      for (const side of ["light", "dark"] as const) {
        const border = tokenRgb(canvasElement, "control-border", side);
        for (const surface of ["surface", "surface-muted"]) {
          const ratio = contrast(border, tokenRgb(canvasElement, surface, side));
          if (ratio < 3) values.push(`${side} control-border / ${surface}: ${ratio.toFixed(2)}`);
        }
      }
      await expect(values).toEqual([]);
      await waitFor(() => expect(below()).toEqual([]));
    });
  }
};
