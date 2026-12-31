import type { ArkKvRow } from "@tooark/core";

/** O que o modo em massa do ark-kv-editor escreve no lugar de um valor secreto, com `mask-secrets`. */
export const SECRET_MASK = "••••••";

/** Uma linha do texto: a chave escrita nela e a linha de onde ela veio, com o valor que a máscara esconde. */
type BulkLine = { key: string; source: ArkKvRow };

/** O valor é só a máscara, inteira ou com pontos a menos: não é um valor novo. */
function isMask(value: unknown): boolean {
  return typeof value === "string" && /^•{2,}$/.test(value);
}

/**
 * De que linha veio cada linha do texto em massa, para devolver o valor que a máscara esconde. Só a posição não serve:
 * apagar uma linha passaria o segredo de uma chave para a de baixo. O texto é comparado com o anterior a cada edição,
 * que mexe num trecho só: as linhas do começo e do fim são as mesmas, e no meio valem a chave e a ordem.
 */
export class BulkLines {
  private lines: BulkLine[] = [];
  /** Toda linha vista desde que o texto foi escrito: a que foi apagada pode voltar (desfazer, recortar e colar). */
  private seen: BulkLine[] = [];

  /** O componente escreveu o texto a partir destas linhas. */
  start(rows: ArkKvRow[]): void {
    this.lines = rows.map((row) => ({ key: row.key, source: row }));
    this.seen = [...this.lines];
  }

  /** Esquece as linhas, e com elas os segredos: o modo em massa fechou. */
  stop(): void {
    this.start([]);
  }

  /** A linha de origem de cada linha lida do texto; `undefined` numa linha nova. Uma origem só se repete numa cópia. */
  sources(read: ReadonlyArray<Partial<ArkKvRow>>): Array<ArkKvRow | undefined> {
    const before = this.lines;
    const keys = read.map(({ key }) => (typeof key === "string" ? key : ""));
    const found: Array<ArkKvRow | undefined> = keys.map(() => undefined);
    const shared = Math.min(keys.length, before.length);
    let start = 0;
    while (start < shared && keys[start] === before[start].key) {
      found[start] = before[start].source;
      start += 1;
    }
    let end = 0;
    while (end < shared - start && keys[keys.length - 1 - end] === before[before.length - 1 - end].key) {
      found[keys.length - 1 - end] = before[before.length - 1 - end].source;
      end += 1;
    }

    // O trecho que mudou: a mesma chave, em outro lugar; depois a ordem, para uma chave renomeada. Quem ainda tem a
    // máscara escolhe primeiro entre as secretas.
    const left = before.slice(start, before.length - end);
    const take = (index: number, fits: (line: BulkLine) => boolean): void => {
      const at = found[index] ? -1 : left.findIndex(fits);
      if (at >= 0) found[index] = left.splice(at, 1)[0].source;
    };
    const middle = keys.map((_, index) => index).slice(start, keys.length - end);
    for (const index of middle) take(index, (line) => line.key === keys[index]);
    for (const index of middle) if (isMask(read[index].value)) take(index, (line) => line.source.secret === true);
    for (const index of middle) take(index, () => true);

    // O que sobrou é uma linha nova ou uma que volta. A cópia de uma linha mascarada repete a origem.
    keys.forEach((key, index) => {
      if (found[index]) return;
      const past = this.seen.filter((line) => line.key === key);
      const back =
        past.find((line) => !found.includes(line.source)) ?? (isMask(read[index].value) ? past[0] : undefined);
      found[index] = back?.source;
    });
    return found;
  }

  /** O texto lido foi aceito: estas são as linhas dele, com a origem de cada uma. */
  accept(rows: ArkKvRow[], sources: Array<ArkKvRow | undefined>): void {
    this.lines = rows.map((row, index) => ({ key: row.key, source: sources[index] ?? row }));
    for (const line of this.lines) {
      if (!this.seen.some(({ key, source }) => key === line.key && source === line.source)) this.seen.push(line);
    }
  }

  /** O valor de uma linha: o que a máscara esconde, ou o que está escrito. */
  value(written: string | undefined, source: ArkKvRow | undefined): string | undefined {
    return source?.secret === true && isMask(written) ? source.value : written;
  }
}
