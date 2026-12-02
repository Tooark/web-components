// Contrato do realce de código entre quem o calcula (`@tooark/code/highlight`, ou o realçador do app) e quem o desenha
// (`ark-code-block`): intervalos tipados por papel, nunca HTML. Mora no tokens porque os dois pacotes dependem dele e
// os papéis são os dos tokens `--ark-syntax-*`.

/** Papel de um trecho de código, o mesmo dos tokens `--ark-syntax-*`. */
export type ArkSyntaxType =
  | "keyword"
  | "string"
  | "number"
  | "property"
  | "comment"
  | "atom"
  | "punctuation"
  | "invalid";

/** Trecho realçado: `from` e `to` são posições no texto (`to` exclusivo), `type` é o papel. */
export type ArkCodeHighlightRange = {
  /** Posição inicial no texto. */
  from: number;
  /** Posição final no texto, exclusiva. */
  to: number;
  /** Papel do trecho; um papel desconhecido fica sem cor. */
  type: ArkSyntaxType | (string & {});
};

/**
 * Realçador: recebe o código e a linguagem (o atributo `language` do bloco, ou `null`) e devolve os trechos em ordem,
 * ou `null`/`undefined` para o texto sem realce. Tirado de um método (parâmetros bivariantes), como os renders.
 */
export type ArkCodeHighlighter = {
  highlight(code: string, language: string | null): readonly ArkCodeHighlightRange[] | null | undefined;
}["highlight"];
