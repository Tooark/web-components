import type { ArkDiagram } from "@tooark/diagram";
import { expect, userEvent, waitFor } from "storybook/test";
import { SAMPLE_SPEC } from "./diagram-sample";

// Conferência comum às cenas dos wrappers React, Vue e Angular do ark-diagram (não é uma story: o nome do arquivo fica
// fora do glob). A cena, igual nos três: um ArkDiagram com `spec` = SAMPLE_SPEC (a mesma referência a cada render),
// `highlight` = SAMPLE_STEPS[passo] (o passo começa em 1), `interactive`, `selectableEdges`, `edgeRouting`
// "orthogonal", `aria-label` "Rede", `lang` "pt", `testid` "rede" e `selected`/`selectedEdge` vindos do estado do
// app, que o handler de seleção atualiza pelo `kind` (gravando `select:<kind>:<id>` no log); o de hover grava
// `hover:<kind>:<id>`. `nextStep` leva a cena ao passo 2 com um novo render.

export async function expectDiagramWrapper(
  scope: HTMLElement,
  log: string[],
  nextStep: () => void | Promise<void>
): Promise<void> {
  const el = scope.querySelector("ark-diagram") as ArkDiagram;
  const node = (id: string) => el.querySelector(`[data-ark="diagram-node"][data-id="${id}"]`) as SVGGElement;
  await waitFor(() => expect(node("app")).not.toBeNull());
  // Objetos pela propriedade, com a referência do app; atributos como atributos.
  await expect(el.spec === SAMPLE_SPEC).toBe(true);
  await expect(el).toHaveAttribute("role", "group");
  await expect(el).toHaveAccessibleName("Rede");
  await expect(el).toHaveAttribute("lang", "pt");
  await expect(el.querySelector('[data-ark="diagram"]')).toHaveAttribute("data-testid", "rede");
  await expect(el).toHaveAttribute("edge-routing", "orthogonal");
  await expect(el).toHaveAttribute("selectable-edges");
  await expect(node("internet")).toHaveAttribute("data-state", "active");

  // Um novo render troca o destaque e não reatribui o `spec` (cada atribuição redesenharia tudo).
  let assigned = 0;
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "spec") as PropertyDescriptor;
  Object.defineProperty(el, "spec", {
    configurable: true,
    get: () => descriptor.get?.call(el),
    set: (value) => {
      assigned += 1;
      descriptor.set?.call(el, value);
    }
  });
  await nextStep();
  await waitFor(() => expect(node("lb")).toHaveAttribute("data-state", "active"));
  await expect(node("internet")).not.toHaveAttribute("data-state");
  await expect(assigned).toBe(0);
  delete (el as { spec?: unknown }).spec;

  // Só os eventos do próprio elemento chegam ao handler: um `ark-select` que borbulha de dentro não é dele.
  log.length = 0;
  const svg = el.querySelector("svg") as SVGSVGElement;
  svg.dispatchEvent(new CustomEvent("ark-select", { detail: { id: "x" }, bubbles: true }));
  svg.dispatchEvent(new CustomEvent("ark-hover", { detail: { id: "x" }, bubbles: true }));
  await expect(log).toEqual([]);

  // Clique: o handler recebe o id e o tipo, o app grava o estado e o atributo certo volta ao elemento.
  await userEvent.click(node("app"));
  await expect(log).toContain("select:node:app");
  await expect(log).toContain("hover:node:app");
  await waitFor(() => expect(el).toHaveAttribute("selected", "app"));
  await expect(node("app")).toHaveAttribute("aria-pressed", "true");
  await userEvent.unhover(node("app"));

  // Clique numa conexão: a seleção passa para a aresta, e o `selected` do nó sai.
  const e3 = el.querySelector('[data-ark="diagram-edge"][data-id="e3"]') as SVGGElement;
  await userEvent.click(e3.querySelector(".ark-diagram__edge-hit") as Element);
  await expect(log).toContain("select:edge:e3");
  await waitFor(() => expect(el).toHaveAttribute("selected-edge", "e3"));
  await expect(el).not.toHaveAttribute("selected");
  await expect(e3).toHaveAttribute("aria-pressed", "true");
  await userEvent.unhover(e3.querySelector(".ark-diagram__edge-hit") as Element);

  // As opções da cena para o toque e para telas estreitas (`clearable`, `labelLines` 2, `minScale` 0.5 e
  // `followHighlight`) chegam como atributos, e o clique na mesma conexão limpa a seleção também no estado do app.
  await expect(el).toHaveAttribute("label-lines", "2");
  await expect(el).toHaveAttribute("min-scale", "0.5");
  await expect(el).toHaveAttribute("follow-highlight");
  await expect(el).toHaveAttribute("clearable");
  await userEvent.click(e3.querySelector(".ark-diagram__edge-hit") as Element);
  await expect(log).toContain("select:edge:null");
  await waitFor(() => expect(e3).toHaveAttribute("aria-pressed", "false"));
  await expect(el).not.toHaveAttribute("selected-edge");
}
