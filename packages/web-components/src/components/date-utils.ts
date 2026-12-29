// Helpers de data compartilhados pelos componentes de calendário/agenda.
//
// Regra central: strings ISO são interpretadas no fuso LOCAL. `new Date("2026-09-04")`
// usa meia-noite UTC, o que desloca a data em um dia em fusos negativos (UTC-3) —
// origem clássica de "clico no dia 4 e seleciona o 3".

/**
 * Meia-noite local do dia lido, ou null se ele não existe: `new Date(2026, 1, 31)` não recusa, passa para 3 de março.
 * Recusa também os anos de 0 a 99, que o construtor lê como 1900 e tantos.
 */
function existingDay(year: number, month: number, day: number): Date | null {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/**
 * Converte "YYYY-MM-DD" (ou data completa) em Date local; null se inválida ou impossível, como 31 de fevereiro. O que
 * não é texto também dá null: um evento vindo de uma API com um `end` numérico não pode derrubar os outros.
 */
export function parseLocalDate(value: string | null | undefined): Date | null {
  if (!value || typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (match) return existingDay(Number(match[1]), Number(match[2]), Number(match[3]));
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Converte "YYYY-MM-DDTHH:mm[:ss]" (T ou espaço) em Date local; null se não é texto ou se o dia ou a hora não existem.
 * "24:00" é o fim do dia na ISO 8601, e vale: uma API o manda no `end` de um evento.
 */
export function parseLocalDateTime(value: string | null | undefined): Date | null {
  if (!value || typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(value.trim());
  const day = match && existingDay(Number(match[1]), Number(match[2]), Number(match[3]));
  if (!day) return null;
  const [hours, minutes, seconds] = match.slice(4, 7).map((part) => Number(part || 0));
  if (minutes > 59 || seconds > 59 || hours * 3600 + minutes * 60 + seconds > 86400) return null;
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes, seconds);
}

/** Inteiro com dois dígitos, preenchido com zero à esquerda. */
export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Formata a data como "YYYY-MM-DD" no fuso local. */
export function formatISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Formata a hora como "HH:mm" (ou "HH:mm:ss") no fuso local. */
export function formatISOTime(date: Date, withSeconds = false): string {
  const base = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  return withSeconds ? `${base}:${pad2(date.getSeconds())}` : base;
}

/** Formata data e hora como "YYYY-MM-DDTHH:mm[:ss]" no fuso local. */
export function formatISODateTime(date: Date, withSeconds = false): string {
  return `${formatISODate(date)}T${formatISOTime(date, withSeconds)}`;
}

/** Meia-noite local do dia informado. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Soma dias preservando a hora; amount negativo subtrai. */
export function addDays(date: Date, amount: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds()
  );
}

/** Soma meses preservando o dia quando possível (31 de janeiro + 1 mês = 28/29 de fevereiro). */
export function addMonths(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

/** Compara ano, mês e dia; ignora a hora. */
export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Início da semana que contém `date`, respeitando o primeiro dia da semana do locale. */
export function startOfWeek(date: Date, firstDayOfWeek: number): Date {
  let diff = date.getDay() - firstDayOfWeek;
  if (diff < 0) diff += 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - diff);
}

/** Minutos decorridos desde a meia-noite, usado para posicionar eventos na grade. */
export function minutesSinceMidnight(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}
