import type { ArkChart, EChartsOption } from "@tooark/chart";
import { expect, waitFor } from "storybook/test";

// Conferência comum às cenas dos wrappers `chart-core` (React, Vue e Angular), que não registram o elemento: na
// Storybook o <ark-chart> já está definido pela entrada principal, então a cena confere o que o wrapper entrega (a
// `option` pela propriedade, `table`, `lang`, `locale-json` e o nome); que a subpath não importa o @tooark/chart como
// valor é conferido no dist pelo `check:ssr`. Não é uma story: o nome do arquivo fica fora do glob.

/** A `option` das três cenas: uma série "Vendas" numa categoria. */
export const CHART_CORE_OPTION: EChartsOption = {
  xAxis: { type: "category", data: ["Jan"] },
  yAxis: {},
  series: [{ type: "bar", name: "Vendas", data: [3] }]
};

/**
 * A cena, igual nos três: o wrapper `chart-core` com `option` = CHART_CORE_OPTION, `table="sr-only"`, `lang="pt"`,
 * `localeJson='{"category":"Mês"}'`, nome "Vendas" e altura de 160px.
 */
export async function expectChartCoreWrapper(scope: HTMLElement): Promise<void> {
  const chart = scope.querySelector("ark-chart") as ArkChart;
  await waitFor(() => expect(chart.querySelector("table")).not.toBeNull());
  await expect(chart.option === CHART_CORE_OPTION).toBe(true);
  await expect(chart.hasAttribute("option")).toBe(false);
  await expect(chart).toHaveAttribute("table", "sr-only");
  await expect(chart).toHaveAttribute("role", "figure");
  await expect(chart).toHaveAccessibleName("Vendas");
  const head = Array.from(chart.querySelectorAll("thead th")).map((th) => th.textContent);
  await expect(head).toEqual(["Mês", "Vendas"]);
}
