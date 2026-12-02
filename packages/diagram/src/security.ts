// O `spec` é dado de autor e pode vir de um banco: nada dele vira marcação. Texto entra por `textContent`, a cor vem só
// do CSS (a categoria filtrada vira o nome de uma variável) e o ícone é uma URL de imagem com esquema permitido.

/** Esquema permitido para o ícone: http(s), caminho relativo ou `data:image/*` (um `<image>` do SVG não roda script). */
export function isSafeIconUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const url = value.trim();
  if (!url || hasControlCharacter(url)) return false;
  if (/^data:image\/[a-z0-9.+-]+[;,]/i.test(url)) return true;
  if (/^https?:\/\//i.test(url)) return true;
  // Sem esquema: um caminho relativo ou absoluto do mesmo site. Um ":" antes da primeira barra seria um esquema.
  const colon = url.indexOf(":");
  if (colon === -1) return !url.startsWith("//");
  const slash = url.search(/[/?#]/);
  return slash !== -1 && slash < colon && !url.startsWith("//");
}

// Caractere de controle (tabulação, quebra de linha, nulo...) no meio da URL: um esquema escondido como "java\tscript:".
function hasControlCharacter(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

/** Categoria do app reduzida a letras minúsculas, números e hífen; vazia vira `null`. */
export function sanitizeCategory(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");
  return name || null;
}

/** Número finito, ou `null`. */
export function finite(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Texto de um campo opcional: string não vazia, ou `null`. */
export function text(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" && value.trim() ? value : null;
}
