import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkBreadcrumb",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Trilha de navegação: o host é o landmark (`role="navigation"`, nomeado por `label` ou pela string do idioma) e os `ark-breadcrumb-item` ficam onde estão. Cada item com `href` ganha um link esticado nomeado pelo próprio conteúdo; um clique simples emite `ark-navigate` cancelável antes de seguir o link. A página atual (`current`, ou a última) não é link e leva `aria-current="page"`.'
      }
    }
  },
  argTypes: withDocs(
    "ark-breadcrumb",
    {
      label: { control: "text" },
      size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
      intent: {
        control: "select",
        options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"]
      },
      lang: { control: "inline-radio", options: ["en", "pt", "es"] },
      theme: { control: "select", options: ["auto", "light", "dark"] }
    },
    { children: ["ark-breadcrumb-item"] }
  ),
  args: { label: "", size: "md", intent: "primary", lang: "pt", theme: "auto" }
};

export default meta;

type StoryArgs = { label: string; size: ArkSize; intent: ArkIntent; lang: "en" | "pt" | "es"; theme: ArkTheme };

const STEPS: Array<{ text: string; href?: string; current?: boolean }> = [
  { text: "Início", href: "#inicio" },
  { text: "Projetos", href: "#projetos" },
  { text: "Tooark", href: "#tooark" },
  { text: "Configurações" }
];

function createBreadcrumb(args: Partial<StoryArgs>, steps = STEPS): HTMLElement {
  const nav = document.createElement("ark-breadcrumb");
  if (args.label) nav.setAttribute("label", args.label);
  if (args.size) nav.setAttribute("size", args.size);
  if (args.intent) nav.setAttribute("intent", args.intent);
  if (args.lang) nav.setAttribute("lang", args.lang);
  if (args.theme) nav.setAttribute("theme", args.theme);
  for (const step of steps) {
    const item = document.createElement("ark-breadcrumb-item");
    if (step.href) item.setAttribute("href", step.href);
    if (step.current) item.setAttribute("current", "");
    item.textContent = step.text;
    nav.append(item);
  }
  return nav;
}

export const Playground = {
  render: (args: StoryArgs) => createBreadcrumb(args)
};

// Landmark nomeado, links nomeados pelo conteúdo, a última como página atual sem link, ark-navigate cancelável só no
// clique simples, separador fora do clique.
export const NavigatesAndCurrent = {
  render: () => createBreadcrumb({ lang: "pt" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Trilha de navegação" });
    const links = within(nav).getAllByRole("link");
    await expect(links.map((link) => link.textContent === "" && link.getAttribute("href"))).toEqual([
      "#inicio",
      "#projetos",
      "#tooark"
    ]);
    await expect(within(nav).getByRole("link", { name: "Projetos" })).toBeInTheDocument();
    const last = nav.querySelectorAll("ark-breadcrumb-item")[3] as HTMLElement;
    await expect(last).toHaveAttribute("aria-current", "page");
    await expect(within(last).queryByRole("link")).toBeNull();

    const hash = window.location.hash;
    const events: string[] = [];
    nav.addEventListener("ark-navigate", (event) => {
      events.push((event as CustomEvent<{ href: string }>).detail.href);
      event.preventDefault();
    });
    await userEvent.click(within(nav).getByRole("link", { name: "Projetos" }));
    await expect(events).toEqual(["#projetos"]);
    await expect(window.location.hash).toBe(hash);

    // Com Ctrl o link é do navegador: sem ark-navigate (a story cancela a abertura em nova aba antes).
    const block = (event: Event) => event.preventDefault();
    canvasElement.addEventListener("click", block, true);
    within(nav)
      .getByRole("link", { name: "Tooark" })
      .dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }));
    canvasElement.removeEventListener("click", block, true);
    await expect(events).toEqual(["#projetos"]);

    // O separador fica por cima do link: o clique nele não navega.
    const separator = nav.querySelector('[data-ark="breadcrumb-item-separator"]') as HTMLElement;
    await expect(separator).toHaveAttribute("aria-hidden", "true");
    await userEvent.click(separator);
    await expect(events).toEqual(["#projetos"]);
    await expect(nav.querySelector("ark-breadcrumb-item")?.querySelector('[data-ark-chrome="separator"]')).toBeNull();

    // Um `textContent =` (é o que o React faz com um filho único de texto) apaga o link e o separador, que voltam.
    const projetos = nav.querySelectorAll("ark-breadcrumb-item")[1] as HTMLElement;
    projetos.textContent = "Repositórios";
    await waitFor(() => expect(within(nav).getByRole("link", { name: "Repositórios" })).toBeInTheDocument());
    await expect(projetos.firstElementChild).toHaveAttribute("data-ark-chrome", "separator");
  }
};

// `current` num item do meio: ele vira a página atual e a última volta a ser link; um `label` e um aria-label do app
// nomeiam o landmark.
export const ExplicitCurrentAndLabel = {
  render: () =>
    createBreadcrumb({ label: "Você está em", lang: "en" }, [
      { text: "Home", href: "#home" },
      { text: "Docs", href: "#docs", current: true },
      { text: "Next", href: "#next" }
    ]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const nav = within(canvasElement).getByRole("navigation", { name: "Você está em" });
    const items = Array.from(nav.querySelectorAll("ark-breadcrumb-item"));
    await expect(items.map((item) => item.getAttribute("aria-current"))).toEqual([null, "page", null]);
    await expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"))
    ).toEqual(["#home", "#next"]);
    items[1].removeAttribute("current");
    await waitFor(() => expect(items[2]).toHaveAttribute("aria-current", "page"));
    await expect(items[1]).not.toHaveAttribute("aria-current");
    nav.setAttribute("aria-label", "Do app");
    nav.setAttribute("label", "Outro");
    await expect(nav).toHaveAttribute("aria-label", "Do app");
    // Tirado (o [attr.aria-label] vazio de um wrapper Angular), o nome do label volta.
    nav.removeAttribute("aria-label");
    await expect(nav).toHaveAttribute("aria-label", "Outro");
  }
};

export const TestHooks = {
  render: () => {
    const nav = createBreadcrumb({ lang: "pt" }, STEPS.slice(0, 2));
    nav.setAttribute("testid", "trilha");
    (nav.lastElementChild as HTMLElement).setAttribute("testid", "passo");
    (nav.lastElementChild as HTMLElement).setAttribute("href", "#x");
    (nav.lastElementChild as HTMLElement).setAttribute("current", "");
    (nav.firstElementChild as HTMLElement).setAttribute("testid", "inicio");
    return nav;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const nav = canvasElement.querySelector("ark-breadcrumb") as HTMLElement;
    await expect(nav).toHaveAttribute("data-ark", "breadcrumb");
    await expect(nav).toHaveAttribute("data-testid", "trilha");
    const [first, second] = Array.from(nav.querySelectorAll("ark-breadcrumb-item"));
    await expect(first).toHaveAttribute("data-ark", "breadcrumb-item");
    await expect(first.querySelector('[data-ark="breadcrumb-item-link"]')).toHaveAttribute(
      "data-testid",
      "inicio-link"
    );
    await expect(second.querySelector('[data-ark="breadcrumb-item-separator"]')).toHaveAttribute(
      "data-testid",
      "passo-separator"
    );
  }
};

// separator, opt-in: o glifo entre os itens (`slash` ou `dot`); sem ele, o chevron de sempre.
export const Separators = {
  render: () => {
    const trail = document.createElement("ark-breadcrumb");
    trail.setAttribute("separator", "slash");
    for (const [href, text] of [
      ["#trilhas", "Trilhas"],
      ["#aws", "AWS na prática"],
      ["", "Nível 1"]
    ]) {
      const item = document.createElement("ark-breadcrumb-item");
      if (href) item.setAttribute("href", href);
      item.textContent = text;
      trail.appendChild(item);
    }
    return trail;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trail = canvasElement.querySelector<HTMLElement>("ark-breadcrumb")!;
    const glyphs = () =>
      Array.from(trail.querySelectorAll<HTMLElement>('[data-ark="breadcrumb-item-separator"]')).map((el) =>
        el.querySelector("svg") ? "chevron" : el.textContent
      );
    await waitFor(() => expect(glyphs()).toEqual(["/", "/"]));
    trail.setAttribute("separator", "dot");
    await waitFor(() => expect(glyphs()).toEqual(["·", "·"]));
    trail.removeAttribute("separator");
    await waitFor(() => expect(glyphs()).toEqual(["chevron", "chevron"]));
  }
};
