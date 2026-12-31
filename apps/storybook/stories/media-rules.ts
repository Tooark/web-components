// As preferências do sistema que a suíte não tem ligadas (cores forçadas, menos movimento, mais contraste), aplicadas ao
// CSS com a página já aberta (não é uma story: o nome do arquivo fica fora do glob).
import { expect } from "storybook/test";

/** As `@media` cujo texto tem `query`, também as de dentro de uma layer ou de uma regra de estilo. */
function mediaRules(query: string): CSSMediaRule[] {
  const found: CSSMediaRule[] = [];
  const visit = (rules: CSSRuleList | undefined): void => {
    for (const rule of Array.from(rules ?? [])) {
      if (rule instanceof CSSMediaRule && rule.media.mediaText.replaceAll(" ", "").includes(query)) found.push(rule);
      visit((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) visit(sheet.cssRules);
  return found;
}

/** Roda `run` com essas `@media` casando sempre: a suíte não tem as preferências ligadas. */
export async function withMedia(query: string, run: () => Promise<void>): Promise<void> {
  const rules = mediaRules(query);
  await expect(rules.length).toBeGreaterThan(0);
  const before = rules.map((rule) => rule.media.mediaText);
  try {
    for (const rule of rules) rule.media.mediaText = "all";
    await run();
  } finally {
    rules.forEach((rule, index) => {
      rule.media.mediaText = before[index];
    });
  }
}
