import type { ArkAvatarShape, ArkAvatarVariant, ArkSize, ArkTheme } from "@tooark/core";
import { expect, waitFor } from "storybook/test";
import { withDocs } from "./arg-docs";
import { colorContrast, textContrast } from "./contrast";

const meta = {
  title: "Core/ArkAvatar",
  parameters: {
    docs: {
      description: {
        component:
          'Avatar: o host é o `role="img"` nomeado por `name`, que vira as iniciais (`"Ana Lima"` → `AL`); `src` mostra a foto e cai nas iniciais se falhar. Um filho `slot="icon"` fica no lugar das iniciais. `size`, `shape` (círculo ou quadrado), `color` (cor própria, suave ou sólida com `variant`) e `theme`. Sem `name` nem `aria-label` é decorativo.'
      }
    }
  },
  argTypes: withDocs("ark-avatar", {
    name: { control: "text" },
    src: { control: "text" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    shape: { control: "inline-radio", options: ["circle", "square"] },
    color: { control: "color" },
    variant: { control: "inline-radio", options: ["soft", "solid"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    name: "Ana Lima",
    src: "",
    size: "md",
    shape: "circle",
    color: "",
    variant: "soft",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  name: string;
  src: string;
  size: ArkSize;
  shape: ArkAvatarShape;
  color: string;
  variant: ArkAvatarVariant;
  theme: ArkTheme;
  testid?: string;
};

type AvatarEl = HTMLElement & { initials: string };

/** Imagem quebrada sem rede: bytes que não decodificam disparam `error` na hora (uma URL inválida depende de DNS). */
const BROKEN = "data:image/png;base64,AAAA";

/** Imagem de exemplo inline (SVG em data URI), sem rede. */
const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#f59e0b"/><circle cx="32" cy="24" r="12" fill="#fff7ed"/><path d="M8 64c0-14 10-22 24-22s24 8 24 22z" fill="#fff7ed"/></svg>'
)}`;

function createAvatar(args: Partial<StoryArgs>): AvatarEl {
  const el = document.createElement("ark-avatar") as AvatarEl;
  if (args.name) el.setAttribute("name", args.name);
  if (args.src) el.setAttribute("src", args.src);
  if (args.size) el.setAttribute("size", args.size);
  if (args.shape) el.setAttribute("shape", args.shape);
  if (args.color) el.setAttribute("color", args.color);
  if (args.variant) el.setAttribute("variant", args.variant);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  return el;
}

function row(...items: HTMLElement[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-wrap items-center gap-4";
  for (const item of items) wrap.appendChild(item);
  return wrap;
}

/** Ícone de um time, com o traço na cor do texto do avatar. */
const TEAM =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"></circle><path d="M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3 2.8 3 5.5"></path></svg>';

function createIcon(): HTMLElement {
  const icon = document.createElement("span");
  icon.setAttribute("slot", "icon");
  icon.innerHTML = TEAM;
  return icon;
}

export const Playground = {
  render: (args: StoryArgs) => createAvatar(args)
};

export const Sizes = {
  render: () =>
    row(...(["xs", "sm", "md", "lg", "xl"] as ArkSize[]).map((size) => createAvatar({ name: "Ana Lima", size })))
};

export const Shapes = {
  render: () =>
    row(
      createAvatar({ name: "Ana Lima", shape: "circle", size: "lg" }),
      createAvatar({ name: "Ana Lima", shape: "square", size: "lg" }),
      createAvatar({ name: "Ana Lima", src: PHOTO, shape: "circle", size: "lg" }),
      createAvatar({ name: "Ana Lima", src: PHOTO, shape: "square", size: "lg" })
    )
};

export const Colors = {
  render: () =>
    row(
      createAvatar({ name: "Ana Lima" }),
      createAvatar({ name: "Bruno Costa", color: "#0ea5e9" }),
      createAvatar({ name: "Carla Dias", color: "#16a34a" }),
      createAvatar({ name: "Diego Faria", color: "#dc2626" }),
      createAvatar({ name: "Elisa", color: "oklch(55% 0.2 300)" })
    )
};

/** Cor computada de um valor CSS (token ou literal), para comparar com a do avatar. */
function resolvedColor(value: string, host: HTMLElement): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  host.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

// soft (padrão, igual a antes) é fundo suave e texto na cor; solid preenche o fundo: primary com o texto de contraste
// do token, ou a `color` do app com texto preto ou branco, o que se lê sobre ela. A imagem cobre o fundo nos dois.
export const Variants = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    wrap.append(
      row(
        createAvatar({ name: "Ana Lima", testid: "soft" }),
        createAvatar({ name: "Bruno Costa", color: "#0ea5e9" }),
        createAvatar({ name: "Carla Dias", color: "#dc2626" })
      ),
      row(
        createAvatar({ name: "Ana Lima", variant: "solid", testid: "solid" }),
        createAvatar({ name: "Bruno Costa", color: "#0ea5e9", variant: "solid", testid: "solid-color" }),
        createAvatar({ name: "Carla Dias", color: "#dc2626", variant: "solid" }),
        createAvatar({ name: "Ana Lima", src: PHOTO, variant: "solid" })
      )
    );
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const byId = (id: string) => canvasElement.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const soft = getComputedStyle(byId("soft"));
    await expect(soft.backgroundColor).toBe(resolvedColor("var(--ark-color-primary-soft)", canvasElement));
    await expect(soft.color).toBe(resolvedColor("var(--ark-color-primary-soft-fg)", canvasElement));

    const solid = getComputedStyle(byId("solid"));
    await expect(solid.backgroundColor).toBe(resolvedColor("var(--ark-color-primary)", canvasElement));
    await expect(solid.color).toBe(resolvedColor("var(--ark-color-primary-fg)", canvasElement));

    const solidColor = byId("solid-color");
    await expect(getComputedStyle(solidColor).backgroundColor).toBe("rgb(14, 165, 233)");
    // Branco dava 2,8:1 neste azul.
    await expect(textContrast(solidColor)).toBeCloseTo(colorContrast("rgb(0, 0, 0)", solidColor), 2);

    // Trocar a variante em tempo de execução refaz a cor própria; sem variant volta ao suave.
    solidColor.removeAttribute("variant");
    // Suave: o texto é a cor puxada para o preto (lado claro), não a cor pura.
    await expect(solidColor.style.getPropertyValue("--ark-avatar-fg")).toContain("color-mix");
    await expect(getComputedStyle(solidColor).color).not.toBe("rgb(14, 165, 233)");
    await expect(getComputedStyle(solidColor).backgroundColor).not.toBe("rgb(14, 165, 233)");
    solidColor.setAttribute("variant", "solid");
    await expect(getComputedStyle(solidColor).backgroundColor).toBe("rgb(14, 165, 233)");
  }
};

export const WithImage = {
  render: () =>
    row(
      createAvatar({ name: "Ana Lima", src: PHOTO, size: "xl" }),
      createAvatar({ name: "Ana Lima", src: BROKEN, size: "xl" })
    )
};

export const NoName = {
  render: () => row(createAvatar({}), createAvatar({ size: "lg", shape: "square" }))
};

export const Stack = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex items-center";
    const people = ["Ana Lima", "Bruno Costa", "Carla Dias", "Diego Faria"];
    people.forEach((name, index) => {
      const avatar = createAvatar({ name, size: "sm", color: ["#0ea5e9", "#16a34a", "#dc2626", "#7c3aed"][index] });
      avatar.style.marginLeft = index ? "-0.5rem" : "0";
      avatar.style.boxShadow = "0 0 0 2px var(--ark-color-surface)";
      wrap.appendChild(avatar);
    });
    return wrap;
  }
};

// O aria-hidden do app fica: um avatar ao lado do nome escrito não precisa ser lido duas vezes. O componente só tira o
// que ele mesmo gravou (avatar decorativo que ganhou nome), e um aria-hidden regravado pelo app passa a ser do app.
export const AppAriaHidden = {
  render: () => {
    // Como um framework faz: o atributo chega antes de o elemento entrar na página.
    const before = createAvatar({ name: "Ana Lima" });
    before.setAttribute("aria-hidden", "true");
    before.dataset.case = "before";
    const after = createAvatar({ name: "Bruno Costa" });
    after.dataset.case = "after";
    const decorative = createAvatar({});
    decorative.dataset.case = "decorative";
    const control = createAvatar({});
    control.dataset.case = "control";
    return row(before, after, decorative, control);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const avatar = (name: string): AvatarEl =>
      canvasElement.querySelector(`ark-avatar[data-case="${name}"]`) as AvatarEl;

    // Antes de conectar: continua com o nome, trocado ou tirado e devolvido.
    const before = avatar("before");
    await expect(before).toHaveAttribute("aria-hidden", "true");
    await expect(before).toHaveAttribute("aria-label", "Ana Lima");
    before.setAttribute("name", "Ana Maria Lima");
    await expect(before).toHaveAttribute("aria-hidden", "true");
    before.removeAttribute("name");
    await expect(before).toHaveAttribute("aria-hidden", "true");
    before.setAttribute("name", "Ana Lima");
    await expect(before).toHaveAttribute("aria-hidden", "true");

    // Depois de conectar, com nome.
    const after = avatar("after");
    await expect(after.hasAttribute("aria-hidden")).toBe(false);
    after.setAttribute("aria-hidden", "true");
    after.setAttribute("name", "Bruno C. Costa");
    await expect(after).toHaveAttribute("aria-hidden", "true");

    // Decorativo: o app regrava o mesmo valor que o componente pôs, e o atributo passa a ser dele.
    const decorative = avatar("decorative");
    await expect(decorative).toHaveAttribute("aria-hidden", "true");
    decorative.setAttribute("aria-hidden", "true");
    decorative.setAttribute("name", "Carla Dias");
    await expect(decorative).toHaveAttribute("aria-hidden", "true");

    // Controle: o aria-hidden que o componente gravou sai quando o nome chega, e volta quando ele sai.
    const control = avatar("control");
    await expect(control).toHaveAttribute("aria-hidden", "true");
    control.setAttribute("name", "Diego Faria");
    await expect(control.hasAttribute("aria-hidden")).toBe(false);
    await expect(control).toHaveAccessibleName("Diego Faria");
    control.removeAttribute("name");
    await expect(control).toHaveAttribute("aria-hidden", "true");
  }
};

// Um filho `slot="icon"` fica no lugar das iniciais: um time, um robô, uma pasta. A imagem ainda vem antes dele, e o
// nome continua sendo o do avatar.
export const WithIcon = {
  parameters: {
    docs: {
      description: {
        story:
          'Um filho `slot="icon"` toma o lugar das iniciais e do glifo de pessoa, na cor do texto e na medida do `size`: um time, um robô, uma pasta. A ordem é imagem, ícone, iniciais: o ícone some quando a foto carrega e volta quando ela falha. O nome acessível segue vindo de `name`.'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-4";
    const sizes = (["xs", "sm", "md", "lg", "xl"] as ArkSize[]).map((size) => createAvatar({ name: "Time Web", size }));
    const others = [
      createAvatar({ name: "Robô", color: "#0ea5e9" }),
      createAvatar({ name: "Plantão", color: "#16a34a", variant: "solid", shape: "square" }),
      createAvatar({ name: "Ana Lima", src: PHOTO }),
      createAvatar({})
    ];
    for (const avatar of [...sizes, ...others]) avatar.append(createIcon());
    wrap.append(row(...sizes), row(...others));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const avatars = Array.from(canvasElement.querySelectorAll("ark-avatar")) as AvatarEl[];
    const [xs, sm, md, lg, xl, robot, , photo, unnamed] = avatars;
    const icon = (avatar: AvatarEl): HTMLElement => avatar.querySelector('[slot="icon"]') as HTMLElement;
    const initials = (avatar: AvatarEl): HTMLElement =>
      avatar.querySelector('[data-ark="avatar-initials"]') as HTMLElement;

    // No lugar das iniciais, centralizado, com 60% do lado em cada tamanho.
    for (const avatar of [xs, sm, md, lg, xl]) {
      await expect(initials(avatar)).not.toBeVisible();
      const box = avatar.getBoundingClientRect();
      const drawn = icon(avatar).querySelector("svg")!.getBoundingClientRect();
      const name = avatar.getAttribute("size") ?? "";
      await expect(drawn.width / box.width, name).toBeCloseTo(0.6, 1);
      await expect(drawn.height, name).toBeCloseTo(drawn.width, 1);
      await expect(drawn.left + drawn.width / 2, name).toBeCloseTo(box.left + box.width / 2, 0);
      await expect(drawn.top + drawn.height / 2, name).toBeCloseTo(box.top + box.height / 2, 0);
    }
    // O nome é o do avatar; sem nome, ele é decorativo, com o ícone junto. A cor é a do texto.
    await expect(md).toHaveAccessibleName("Time Web");
    await expect(unnamed).toHaveAttribute("aria-hidden", "true");
    await expect(getComputedStyle(icon(robot)).color).toBe(getComputedStyle(robot).color);
    await expect(getComputedStyle(robot).color).not.toBe(getComputedStyle(md).color);

    // Foto, ícone, iniciais, nessa ordem.
    await waitFor(() => expect(photo.querySelector("img")).toBeVisible());
    await expect(icon(photo)).not.toBeVisible();
    await expect(initials(photo)).not.toBeVisible();
    photo.setAttribute("src", BROKEN);
    await waitFor(() => expect(icon(photo)).toBeVisible());
    await expect(initials(photo)).not.toBeVisible();

    // O ícone que sai devolve as iniciais; o que chega depois as esconde de novo.
    icon(md).remove();
    await waitFor(() => expect(initials(md)).toBeVisible());
    await expect(initials(md)).toHaveTextContent("TW");
    md.append(createIcon());
    await waitFor(() => expect(initials(md)).not.toBeVisible());

    // Trocar o conteúdo inteiro, como fazem alguns frameworks, não leva as partes do avatar.
    photo.replaceChildren();
    await waitFor(() => expect(initials(photo)).toBeVisible());
    await expect(initials(photo)).toHaveTextContent("AL");
    photo.setAttribute("src", PHOTO);
    await waitFor(() => expect(photo.querySelector("img")).toBeVisible());
    photo.append(createIcon());
    await expect(icon(photo)).not.toBeVisible();
  }
};

// Iniciais por name (primeira letra, ou primeira + última com sobrenome), role="img" nomeado; sem nome fica
// decorativo com o glifo; a imagem cai para as iniciais em erro de carga e volta quando o src muda.
export const Semantics = {
  render: () => createAvatar({ name: "Ana Lima" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const avatar = canvasElement.querySelector("ark-avatar") as AvatarEl;
    const initials = avatar.querySelector('[data-ark="avatar-initials"]') as HTMLElement;

    await expect(avatar).toHaveAttribute("role", "img");
    await expect(avatar).toHaveAccessibleName("Ana Lima");
    await expect(initials.textContent).toBe("AL");
    avatar.setAttribute("name", "  ana   maria   lima ");
    await expect(avatar.initials).toBe("AL");
    avatar.setAttribute("name", "Ana");
    await expect(initials.textContent).toBe("A");
    await expect(Math.round(avatar.getBoundingClientRect().width)).toBe(40);
    avatar.setAttribute("size", "xs");
    await expect(Math.round(avatar.getBoundingClientRect().width)).toBe(24);

    avatar.removeAttribute("name");
    await expect(avatar).toHaveAttribute("aria-hidden", "true");
    await expect(initials.querySelector("svg")).not.toBeNull();
    avatar.setAttribute("aria-label", "Sem foto");
    await expect(avatar).not.toHaveAttribute("aria-hidden");
    avatar.removeAttribute("aria-label");
    avatar.setAttribute("name", "Ana Lima");
    await expect(initials.textContent).toBe("AL");

    // Imagem válida: as iniciais somem; imagem quebrada: voltam.
    avatar.setAttribute("src", PHOTO);
    const image = avatar.querySelector('[data-ark="avatar-image"]') as HTMLImageElement;
    await expect(image.alt).toBe("Ana Lima");
    await waitFor(() => expect(initials).not.toBeVisible());
    await expect(image).toBeVisible();
    avatar.setAttribute("src", BROKEN);
    await waitFor(() => expect(image).not.toBeVisible());
    await expect(initials).toBeVisible();
    avatar.removeAttribute("src");
    await expect(avatar.querySelector("img")).toBeNull();

    // Cor própria: variáveis inline e classes por variável.
    avatar.setAttribute("color", "rgb(220, 38, 38)");
    await expect(avatar.style.getPropertyValue("--ark-avatar-fg")).toContain("rgb(220, 38, 38)");
    await expect(avatar.style.getPropertyValue("--ark-avatar-fg")).toContain("color-mix");
    await expect(getComputedStyle(avatar).color).not.toBe("rgb(220, 38, 38)");
  }
};

export const TestHooks = {
  render: () => createAvatar({ name: "Hooks", src: PHOTO, testid: "meu-avatar" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="avatar"]')).toHaveAttribute("data-testid", "meu-avatar");
    await expect(canvasElement.querySelector('[data-ark="avatar-image"]')).toHaveAttribute(
      "data-testid",
      "meu-avatar-image"
    );
    await expect(canvasElement.querySelector('[data-ark="avatar-initials"]')).toHaveAttribute(
      "data-testid",
      "meu-avatar-initials"
    );
    const avatar = canvasElement.querySelector("ark-avatar")!;
    avatar.append(createIcon());
    await waitFor(() =>
      expect(avatar.querySelector('[data-ark="avatar-icon"]')).toHaveAttribute("data-testid", "meu-avatar-icon")
    );
  }
};

// Iniciais sobre uma cor própria, suave ou sólida: ao menos 4,5:1 nos dois lados, em cores médias e saturadas e numa
// quase preta. A cor pura como texto dava de 2,3:1 a 3,6:1, e o branco sobre uma cor clara, menos ainda.
export const CustomColorContrast = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    for (const theme of ["light", "dark"]) {
      for (const variant of ["soft", "solid"]) {
        // Cada linha sobre a superfície do próprio lado: o fundo suave é translúcido e conta com a página por baixo.
        const row = document.createElement("div");
        row.className = "flex flex-wrap items-center gap-3 p-3";
        row.style.colorScheme = theme;
        row.style.background = "var(--ark-color-surface)";
        for (const color of ["#0ea5e9", "#16a34a", "#dc2626", "#f59e0b", "oklch(55% 0.2 300)", "#64748b", "#111827"]) {
          const options = { name: "Ana Lima", color, theme, variant } as Partial<StoryArgs>;
          row.append(createAvatar(options));
        }
        wrap.append(row);
      }
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const host of Array.from(canvasElement.querySelectorAll("ark-avatar"))) {
      const initials = host.querySelector('[data-ark="avatar-initials"]') as HTMLElement;
      const name = ["variant", "color", "theme"].map((attr) => host.getAttribute(attr)).join(" ");
      await expect(textContrast(initials), name).toBeGreaterThanOrEqual(4.5);
    }
  }
};

// O `style` do host também é do app: a variável que ele pôs lá volta quando `color` sai, e nenhum desenho a apaga.
export const AppVariablesStay = {
  render: () => {
    const avatar = createAvatar({ name: "Ana Lima" });
    avatar.style.setProperty("--ark-avatar-bg", "rebeccapurple");
    return avatar;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const avatar = canvasElement.querySelector("ark-avatar") as AvatarEl;
    const variable = (): string => avatar.style.getPropertyValue("--ark-avatar-bg");
    await expect(variable()).toBe("rebeccapurple");
    avatar.setAttribute("size", "lg");
    await expect(variable()).toBe("rebeccapurple");
    avatar.setAttribute("color", "#16a34a");
    await expect(variable()).toContain("#16a34a");
    avatar.removeAttribute("color");
    await expect(variable()).toBe("rebeccapurple");
  }
};
