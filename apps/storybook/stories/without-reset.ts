/** As regras do app que escondem `[hidden]` à força (o preflight do Tailwind), dentro de qualquer camada. */
function hiddenResets(rules: CSSRuleList): CSSStyleRule[] {
  return [...rules].flatMap((rule) => {
    if (rule instanceof CSSStyleRule) {
      const { selectorText, style } = rule;
      return selectorText.startsWith("[hidden]") && style.getPropertyPriority("display") === "important" ? [rule] : [];
    }
    return "cssRules" in rule ? hiddenResets((rule as CSSGroupingRule).cssRules) : [];
  });
}

/**
 * Roda `check` numa página sem reset, como a de um app que só importa a folha da lib. O preflight que a Storybook
 * carrega esconde tudo o que tem `hidden`, e com ele passaria no teste um componente que ignora o atributo.
 */
export async function withoutHiddenReset(check: () => Promise<void>): Promise<void> {
  const rules = [...document.styleSheets].flatMap((sheet) => hiddenResets(sheet.cssRules));
  if (rules.length === 0) throw new Error("O reset de [hidden] do app não está na página: o teste não provaria nada.");
  for (const rule of rules) rule.style.removeProperty("display");
  try {
    await check();
  } finally {
    for (const rule of rules) rule.style.setProperty("display", "none", "important");
  }
}
