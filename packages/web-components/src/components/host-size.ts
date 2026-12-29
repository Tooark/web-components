// Medidas que vão para uma variável no `style` do host, lida pelas classes dele: `width` e `height` do ark-dialog,
// `size` e a largura das ações do ark-drawer.
import { OwnStyle } from "./own-style";

/**
 * Comprimento CSS de um atributo: número sem unidade vira px; vazio, ou um texto que o navegador não aceita como
 * largura, vira null.
 */
export function cssLength(value: string | null): string | null {
  const text = (value || "").trim();
  if (!text) return null;
  const length = /^\d+(\.\d+)?$/.test(text) ? `${text}px` : text;
  // Sem CSS.supports (SSR, jsdom) não há como conferir: o texto passa.
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") return length;
  return CSS.supports("width", length) ? length : null;
}

const styles = new WeakMap<HTMLElement, OwnStyle>();

/** Grava uma medida numa variável do `style` do host; `null` a tira, e volta o que o app tinha posto nela. */
export function setHostSize(host: HTMLElement, name: string, value: string | null): void {
  let own = styles.get(host);
  if (!own) {
    own = new OwnStyle(host);
    styles.set(host, own);
  }
  own.set(name, value ?? "");
}
