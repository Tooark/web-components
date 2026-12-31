import { expect, userEvent, within } from "storybook/test";

// Os atributos que um contêiner repassa aos filhos do app (`size`, `intent`, `theme`...) seguem uma regra só: o do
// contêiner vale enquanto existe; sem ele vale o do próprio filho, que também volta quando o filho sai.
const meta = {
  title: "Core/GroupAttributes",
  // Só testes: rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

/** O valor que o app pôs no filho e o que põe no contêiner. */
type Values = [own: string, group: string];

const size: Values = ["lg", "sm"];
const intent: Values = ["danger", "success"];
const theme: Values = ["dark", "light"];
const rounded: Values = ["lg", "sm"];
const indicator: Values = ["own", "group"];

/** Contêiner, filho e os atributos que um repassa ao outro. */
const CASES: Array<[host: string, child: string, attrs: Record<string, Values>]> = [
  ["ark-nav", "ark-nav-item", { variant: ["navbar", "tabbar"], size, intent, indicator, theme }],
  ["ark-nav", "ark-nav-group", { variant: ["navbar", "tabbar"], size, theme }],
  ["ark-menu", "ark-menu-item", { size, theme }],
  ["ark-menu", "ark-menu-group", { size, theme }],
  [
    "ark-tabs",
    "ark-tab",
    {
      variant: ["chips", "editor"],
      size,
      intent,
      indicator,
      rounded,
      fill: ["soft", "solid"],
      theme,
      lang: ["fr", "pt"],
      "locale-json": ['{"close":"Fermer"}', '{"close":"Tirar"}']
    }
  ],
  ["ark-tree", "ark-tree-item", { size, theme }],
  ["ark-toggle-group", "ark-toggle", { size, intent, theme }],
  ["ark-accordion", "ark-accordion-item", { size, intent, theme, "heading-level": ["4", "2"] }],
  ["ark-breadcrumb", "ark-breadcrumb-item", { size, intent, separator: ["dot", "slash"] }],
  ["ark-button-group", "ark-button", { variant: ["ghost", "outline"], size, intent, rounded, theme }],
  ["ark-radio-group", "ark-radio", { size, intent, theme }],
  ["ark-stepper", "ark-step", { size, intent }]
];

/** Quem entra e sai é visto por um MutationObserver, que roda depois do código em curso. */
const settled = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

function create(tag: string, attrs: Record<string, string> = {}, ...children: Array<Element | string>): HTMLElement {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.append(...children);
  return el;
}

// Em cada contêiner, atributo por atributo: um filho com valor próprio e um sem, com o contêiner sem o atributo, com ele,
// de novo sem, e o filho fora do contêiner.
export const TheChildKeepsItsOwn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const wrong: string[] = [];
    for (const [host, child, attrs] of CASES) {
      for (const [name, [own, group]] of Object.entries(attrs)) {
        const mine = create(child, { [name]: own, label: "Um" });
        const plain = create(child, { label: "Dois" });
        const container = create(host, {}, mine, plain);
        const seen: Array<string | null> = [];
        const read = async (): Promise<void> => {
          await settled();
          seen.push(mine.getAttribute(name), plain.getAttribute(name));
        };

        canvasElement.append(container);
        await read();
        container.setAttribute(name, group);
        await read();
        container.removeAttribute(name);
        await read();
        container.setAttribute(name, group);
        canvasElement.append(mine);
        await read();

        const expected = [own, null, group, group, own, null, own, group];
        if (seen.join() !== expected.join()) wrong.push(`${host} > ${child} [${name}]: ${seen.join()}`);
        container.remove();
        mine.remove();
      }
    }
    await expect(wrong).toEqual([]);
  }
};

// Um item que passa de um contêiner a outro fica com o tamanho do novo, seja qual dos dois reparar primeiro na mudança.
export const TheChildMovesToAnotherContainer = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const PAIRS = ["ark-nav-item", "ark-menu-item", "ark-tab", "ark-tree-item", "ark-toggle"];
    for (const [index, host] of ["ark-nav", "ark-menu", "ark-tabs", "ark-tree", "ark-toggle-group"].entries()) {
      const moved = create(PAIRS[index], { size: "xs", label: "Um" });
      const small = create(host, { size: "sm" }, moved);
      const large = create(host, { size: "lg" });
      canvasElement.append(small, large);
      await settled();
      await expect(moved.getAttribute("size"), `${host}, no primeiro`).toBe("sm");
      large.append(moved);
      await settled();
      await expect(moved.getAttribute("size"), `${host}, no segundo`).toBe("lg");
      small.append(moved);
      await settled();
      await expect(moved.getAttribute("size"), `${host}, de volta ao primeiro`).toBe("sm");
      small.removeAttribute("size");
      await settled();
      await expect(moved.getAttribute("size"), `${host}, sem size`).toBe("xs");
      small.remove();
      large.remove();
    }
  }
};

// `disabled` do ark-toggle-group: quem sai de um grupo desabilitado volta a responder, e o item que o app desabilitou por
// conta própria continua desabilitado.
export const LeavingADisabledToggleGroup = {
  render: () =>
    create(
      "div",
      { class: "flex items-center gap-3" },
      create(
        "ark-toggle-group",
        { disabled: "", "aria-label": "Alinhamento" },
        create("ark-toggle", { value: "left" }, "Esquerda"),
        create("ark-toggle", { value: "center" }, "Centro"),
        create("ark-toggle", { value: "right", disabled: "" }, "Direita")
      )
    ),
  play: async ({ canvasElement }: Ctx) => {
    const group = canvasElement.querySelector("ark-toggle-group")!;
    const [left, center, right] = Array.from(group.querySelectorAll("ark-toggle"));
    for (const toggle of [left, center, right]) await expect(toggle).toHaveAttribute("aria-disabled", "true");

    group.after(left, right);
    await settled();
    await expect(left).not.toHaveAttribute("disabled");
    await expect(right).toHaveAttribute("disabled");
    await userEvent.click(left);
    await expect(left).toHaveAttribute("aria-pressed", "true");

    group.removeAttribute("disabled");
    await expect(center).not.toHaveAttribute("disabled");
  }
};

// Um grupo posto dentro de outro cuida dos próprios itens: o de fora não os redesenha, não os solta e não anda por eles.
export const NestedGroupsStayApart = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const canvas = within(canvasElement);
    const inner = create(
      "ark-toggle-group",
      { value: "x", size: "lg", "aria-label": "Dentro" },
      create("ark-toggle", { value: "x" }, "X"),
      create("ark-toggle", { value: "y" }, "Y")
    );
    const outer = create(
      "ark-toggle-group",
      { value: "a", size: "sm", "aria-label": "Fora" },
      create("ark-toggle", { value: "a" }, "A"),
      create("ark-toggle", { value: "b" }, "B"),
      inner
    );
    canvasElement.append(outer);
    await settled();
    const x = canvas.getByRole("button", { name: "X" });
    await expect(x).toHaveAttribute("size", "lg");
    await userEvent.click(canvas.getByRole("button", { name: "B" }));
    await expect(outer).toHaveAttribute("value", "b");
    await expect(inner).toHaveAttribute("value", "x");
    await expect(x).toHaveAttribute("aria-pressed", "true");
    outer.append(create("ark-toggle", { value: "c" }, "C"));
    await settled();
    await expect(x).toHaveAttribute("size", "lg");
    await expect(x).toHaveAttribute("aria-pressed", "true");
    outer.remove();

    // A faixa de dentro, em slot="actions", vem antes no DOM e tem uma aba com o mesmo `value` da de fora.
    const views = create(
      "ark-tabs",
      { slot: "actions", variant: "chips", label: "Vista", value: "um" },
      create("ark-tab", { value: "um" }, "Lista"),
      create("ark-tab", { value: "dois" }, "Grade")
    );
    const files = create(
      "ark-tabs",
      { id: "ga-files", label: "Arquivos", value: "um" },
      views,
      create("ark-tab", { value: "um" }, "Leia-me"),
      create("ark-tab", { value: "tres" }, "Licença")
    );
    const panel = create("ark-tab-panel", { for: "ga-files", value: "um" }, "Texto");
    canvasElement.append(files, panel);
    await settled();
    const tab = (name: string) => canvas.getByRole("tab", { name });
    await expect(tab("Lista")).toHaveAttribute("variant", "chips");
    await expect(tab("Leia-me")).not.toHaveAttribute("variant");
    await expect(panel).toHaveAttribute("aria-labelledby", tab("Leia-me").id);

    tab("Lista").focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tab("Grade")).toHaveFocus();
    await expect(views).toHaveAttribute("value", "dois");
    await expect(files).toHaveAttribute("value", "um");
    await expect(tab("Leia-me")).toHaveAttribute("aria-selected", "true");
    files.remove();
    panel.remove();
  }
};
