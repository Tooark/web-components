import type { ArkDataViewReorderDetail } from "@tooark/core";
import { type ArkSwipeDirection, arkSwipe } from "@tooark/motion";
import type {
  ArkCarousel,
  ArkCommandPalette,
  ArkDataView,
  ArkDrawer,
  ArkFileInput,
  ArkMenu,
  ArkPopover,
  ArkSplitPane,
  ArkToaster
} from "@tooark/web-components";
import * as components from "@tooark/web-components";
import type { ArkWysiwygEditor } from "@tooark/wysiwyg";
import { expect, waitFor } from "storybook/test";
import { waitForElement } from "./wait-for-element";

// Um DOM simulado (jsdom e parecidos) não tem todas as funções do navegador. O componente segue sem a que falta: cumpre
// a ação, emite o evento e não lança erro. Cada story tira as funções da página, usa o componente e as devolve.
const meta = {
  title: "Integration/Missing APIs",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { a11y: { disable: true } }
};

export default meta;

type Ctx = { canvasElement: HTMLElement };
type Api = [owner: object, name: string];

const POPOVER: Api[] = ["showPopover", "hidePopover", "togglePopover"].map((name) => [HTMLElement.prototype, name]);
const SCROLL_INTO_VIEW: Api[] = [[Element.prototype, "scrollIntoView"]];
const GET_ANIMATIONS: Api[] = [[Element.prototype, "getAnimations"]];
const POINTER_CAPTURE: Api[] = ["setPointerCapture", "hasPointerCapture", "releasePointerCapture"].map((name) => [
  Element.prototype,
  name
]);

/**
 * Roda `work` sem as funções na página e devolve os erros que saíram dele, também os de um ouvinte ou de um callback do
 * elemento, que o navegador entrega à janela e não a quem chamou.
 */
function without(apis: Api[], work: () => void): string[] {
  const errors: string[] = [];
  const listen = (event: ErrorEvent): void => {
    event.preventDefault();
    errors.push(event.message);
  };
  window.addEventListener("error", listen);
  const originals = apis.map(([owner, name]) => Object.getOwnPropertyDescriptor(owner, name) as PropertyDescriptor);
  for (const [owner, name] of apis) {
    Object.defineProperty(owner, name, { value: undefined, configurable: true, writable: true });
  }
  // Nada de `await` aqui dentro: o runtime da Storybook também usa algumas delas.
  try {
    work();
  } catch (error) {
    errors.push(String(error));
  } finally {
    apis.forEach(([owner, name], index) => {
      Object.defineProperty(owner, name, originals[index]);
    });
    window.removeEventListener("error", listen);
  }
  return errors;
}

function mount(html: string): () => HTMLElement {
  return () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    return wrap;
  };
}

/** Os eventos que chegam ao canvas, na ordem, com o elemento de cada um. */
function hear(canvas: HTMLElement, ...types: string[]): string[] {
  const heard: string[] = [];
  for (const type of types) {
    canvas.addEventListener(type, (event) => heard.push(`${(event.target as Element).localName} ${type}`));
  }
  return heard;
}

const TAGS = (Object.values(components) as unknown[])
  .filter(
    (value): value is { tagName: string } =>
      typeof value === "function" && typeof (value as { tagName?: unknown }).tagName === "string"
  )
  .map(({ tagName }) => tagName);

// Montar, reagir a uma mudança e sair da página: nada disso pede uma função que falta, em elemento nenhum.
export const EveryElement = {
  render: mount(""),
  play: async ({ canvasElement }: Ctx) => {
    const host = canvasElement.firstElementChild as HTMLElement;
    const missing: Api[] = [
      ...POPOVER,
      ...SCROLL_INTO_VIEW,
      ...GET_ANIMATIONS,
      ...POINTER_CAPTURE,
      ...["CSS", "DataTransfer", "ResizeObserver", "IntersectionObserver", "matchMedia"].map(
        (name): Api => [window, name]
      )
    ];
    const failed = TAGS.map((tag) => {
      const errors = without(missing, () => {
        const element = document.createElement(tag);
        host.append(element);
        element.setAttribute("size", "lg");
        element.setAttribute("label", "Nome");
        element.remove();
      });
      return errors.length > 0 ? `${tag}: ${errors.join("; ")}` : "";
    }).filter(Boolean);
    await expect(TAGS.length).toBeGreaterThan(60);
    await expect(failed).toEqual([]);
  }
};

export const Popover = {
  render: mount(
    `<ark-button id="sem-api-mais">Mais</ark-button>
     <ark-menu for="sem-api-mais" aria-label="Mais"><ark-menu-item value="a">Duplicar</ark-menu-item></ark-menu>
     <ark-button id="sem-api-filtro">Filtro</ark-button>
     <ark-popover for="sem-api-filtro" label="Filtro">Conteúdo</ark-popover>`
  ),
  play: async ({ canvasElement }: Ctx) => {
    const overlays = Array.from(canvasElement.querySelectorAll<ArkMenu | ArkPopover>("ark-menu, ark-popover"));
    const heard = hear(canvasElement, "ark-open", "ark-close");
    const errors = without(POPOVER, () => {
      for (const overlay of overlays) {
        overlay.show();
        heard.push(`aberto: ${overlay.hasAttribute("open")}`);
        overlay.hide();
        heard.push(`aberto: ${overlay.hasAttribute("open")}`);
      }
    });
    await expect(errors).toEqual([]);
    await expect(heard).toEqual(
      ["ark-menu", "ark-popover"].flatMap((tag) => [
        `${tag} ark-open`,
        "aberto: true",
        `${tag} ark-close`,
        "aberto: false"
      ])
    );
  }
};

// Os painéis de cor e de link do editor fecham sozinhos ao aplicar; sem a função, ficam para a pessoa fechar, e a
// barra de ferramentas mostra o que foi aplicado do mesmo jeito.
export const EditorPanels = {
  render: mount(`<ark-wysiwyg-editor toolbar="color,link" lang="pt"></ark-wysiwyg-editor>`),
  play: async ({ canvasElement }: Ctx) => {
    const host = canvasElement.querySelector("ark-wysiwyg-editor") as ArkWysiwygEditor;
    const link = await waitForElement<HTMLFormElement>(host, ".ark-wysiwyg__link");
    host.content = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Pedido" }] }] };
    host.editor?.commands.selectAll();
    const [color] = host.querySelectorAll<HTMLButtonElement>(".ark-wysiwyg__swatch");
    const field = link.querySelector("input") as HTMLInputElement;
    const remove = link.querySelector<HTMLButtonElement>('button[type="button"]') as HTMLButtonElement;
    const applied: unknown[] = [];
    const errors = without(POPOVER, () => {
      color.click();
      applied.push(host.editor?.getAttributes("textStyle").color);
      field.value = "https://example.com";
      link.requestSubmit();
      applied.push(host.editor?.getAttributes("link").href);
      remove.click();
      applied.push(host.editor?.getAttributes("link").href);
    });
    await expect(errors).toEqual([]);
    await expect(applied).toEqual([color.title, "https://example.com", undefined]);
  }
};

export const ScrollIntoView = {
  render: mount(
    `<ark-nav variant="navbar" label="Principal"><ark-nav-item label="Início" value="inicio"></ark-nav-item></ark-nav>
     <ark-command-palette label="Comandos">
       <ark-command-item value="novo">Novo</ark-command-item>
       <ark-command-item value="abrir">Abrir</ark-command-item>
     </ark-command-palette>`
  ),
  play: async ({ canvasElement }: Ctx) => {
    const item = canvasElement.querySelector("ark-nav-item") as HTMLElement;
    const palette = canvasElement.querySelector("ark-command-palette") as ArkCommandPalette;
    palette.show();
    const field = await waitForElement<HTMLInputElement>(palette, "input");
    const active = (): string | null | undefined => palette.querySelector("[data-ark-active]")?.getAttribute("value");
    await waitFor(() => expect(active()).toBe("novo"));
    const errors = without(SCROLL_INTO_VIEW, () => {
      field.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
      item.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    });
    await expect(errors).toEqual([]);
    await expect(active()).toBe("abrir");
    palette.close();
  }
};

export const GetAnimations = {
  render: mount(
    `<ark-alert hidden>Salvo</ark-alert>
     <ark-drawer mode="inline" label="Filtros"><p>Conteúdo</p></ark-drawer>`
  ),
  play: async ({ canvasElement }: Ctx) => {
    const alert = canvasElement.querySelector("ark-alert") as HTMLElement;
    const drawer = canvasElement.querySelector("ark-drawer") as ArkDrawer;
    const heard = hear(canvasElement, "ark-open");
    const errors = without(GET_ANIMATIONS, () => {
      alert.hidden = false;
      drawer.show();
    });
    await expect(errors).toEqual([]);
    await expect(heard).toEqual(["ark-drawer ark-open"]);
    await expect(drawer).toHaveAttribute("data-ark-state", "open");
    await waitFor(() => expect(getComputedStyle(alert).opacity).toBe("1"));
  }
};

/** Um arrasto inteiro, do aperto à soltura. */
function drag(target: Element, pointerId: number, from: [x: number, y: number], to: [x: number, y: number]): void {
  const shared = { pointerId, pointerType: "mouse", isPrimary: true, bubbles: true };
  const steps: [type: string, buttons: number, x: number, y: number][] = [
    ["pointerdown", 1, ...from],
    ["pointermove", 1, ...to],
    ["pointerup", 0, ...to]
  ];
  for (const [type, buttons, clientX, clientY] of steps) {
    target.dispatchEvent(new PointerEvent(type, { ...shared, buttons, clientX, clientY }));
  }
}

const DRAGGABLES = `<ark-carousel style="width: 300px"><div>Um</div><div>Dois</div></ark-carousel>
  <ark-split-pane sizes="50,50" style="width: 400px; height: 100px"><div>A</div><div>B</div></ark-split-pane>
  <ark-data-view reorderable view="table"></ark-data-view>
  <div data-card style="width: 200px; height: 60px">Arraste</div>`;

// Sem a captura, o arrasto vale enquanto o ponteiro está sobre o elemento. O `pointerId` 0 é o de um evento fabricado
// sem dizer qual: nenhum ponteiro de verdade o tem, e o navegador recusa a captura.
export const PointerCapture = {
  render: mount(""),
  play: async ({ canvasElement }: Ctx) => {
    for (const { apis, pointerId } of [
      { apis: POINTER_CAPTURE, pointerId: 1 },
      { apis: [], pointerId: 0 }
    ]) {
      const scene = mount(DRAGGABLES)();
      canvasElement.append(scene);
      const carousel = scene.querySelector("ark-carousel") as ArkCarousel;
      const pane = scene.querySelector("ark-split-pane") as ArkSplitPane;
      const table = scene.querySelector("ark-data-view") as ArkDataView;
      const card = scene.querySelector("[data-card]") as HTMLElement;
      table.columns = [{ key: "nome", label: "Nome" }];
      table.rows = ["Ana", "Bia", "Caio"].map((nome, index) => ({ id: index + 1, nome }));
      await waitFor(() => expect(table.querySelectorAll("tr[data-ark-row]")).toHaveLength(3));

      const moved: string[] = [];
      carousel.addEventListener("ark-slide-change", (event) => {
        moved.push(`slide ${(event as CustomEvent<{ index: number }>).detail.index}`);
      });
      table.addEventListener("ark-reorder", (event) => {
        const { key, from, to } = (event as CustomEvent<ArkDataViewReorderDetail>).detail;
        moved.push(`linha ${key}: ${from} para ${to}`);
      });
      arkSwipe(card, { onSwipe: (direction: ArkSwipeDirection) => moved.push(`cartão: ${direction}`) });

      const slide = carousel.getBoundingClientRect();
      const handle = pane.querySelector('[role="separator"]') as HTMLElement;
      const at = handle.getBoundingClientRect();
      const [first, , last] = table.querySelectorAll<HTMLElement>("tr[data-ark-row]");
      const grip = first.querySelector('[data-ark-chrome="handle"]') as HTMLElement;
      const start = grip.getBoundingClientRect();
      const end = last.getBoundingClientRect();
      const box = card.getBoundingClientRect();
      const errors = without(apis, () => {
        drag(carousel, pointerId, [slide.left + 250, slide.top + 5], [slide.left + 20, slide.top + 5]);
        drag(handle, pointerId, [at.left, at.top + 5], [at.left + 40, at.top + 5]);
        drag(grip, pointerId, [start.left + 4, start.top + 4], [start.left + 4, end.bottom - 4]);
        drag(card, pointerId, [box.left + 20, box.top + 5], [box.left + 120, box.top + 5]);
      });
      await expect(errors).toEqual([]);
      await expect(moved).toEqual(["slide 1", "linha 1: 0 para 2", "cartão: right"]);
      await expect(Math.round(pane.sizes[0])).toBe(60);
      for (const host of [carousel, pane, table]) await expect(host).not.toHaveAttribute("data-ark-dragging");
      scene.remove();
    }
  }
};

// O id é do app: um texto com aspas também acha o cartão certo.
export const CssEscape = {
  render: mount(`<ark-toaster lang="pt"></ark-toaster>`),
  play: async ({ canvasElement }: Ctx) => {
    const toaster = canvasElement.querySelector("ark-toaster") as ArkToaster;
    const titles = (): (string | null)[] =>
      Array.from(toaster.querySelectorAll('[data-ark="toaster-toast-title"]'), (title) => title.textContent);
    for (const id of ['pedido "1"', "pedido 2"]) toaster.toast({ id, title: `Salvo: ${id}`, duration: 0 });
    await expect(titles()).toHaveLength(2);
    const errors = without([[window, "CSS"]], () => toaster.dismiss('pedido "1"'));
    await expect(errors).toEqual([]);
    await waitFor(() => expect(titles()).toEqual(["Salvo: pedido 2"]));
    toaster.dismiss("pedido 2");
  }
};

/** Solta arquivos na zona do campo, com a forma que o componente lê: um `DataTransfer` de verdade pede a classe. */
function drop(field: HTMLElement, files: File[]): void {
  const event = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", { value: { items: [], files } });
  (field.querySelector('[data-ark="file-input-zone"]') as HTMLElement).dispatchEvent(event);
}

export const DataTransferMissing = {
  name: "Data Transfer",
  render: mount(`<form><ark-file-input label="Anexos" multiple max-size="5" lang="pt"></ark-file-input></form>`),
  play: async ({ canvasElement }: Ctx) => {
    const field = canvasElement.querySelector("ark-file-input") as ArkFileInput;
    const input = field.querySelector('input[type="file"]') as HTMLInputElement;
    const file = (name: string, size: number): File => new File(["x".repeat(size)], name);
    const names = (files: File[]): string => files.map(({ name }) => name).join(", ");
    const heard: string[] = [];
    field.addEventListener("change", (event) => {
      heard.push(`change: ${names((event as CustomEvent<{ files: File[] }>).detail.files)}`);
    });
    // O que o seletor de arquivos entrega ao input, preparado com a classe ainda na página.
    const picked = [file("certo.txt", 2), file("grande.txt", 9)].reduce((transfer, item) => {
      transfer.items.add(item);
      return transfer;
    }, new DataTransfer()).files;

    const errors = without([[window, "DataTransfer"]], () => {
      drop(field, [file("a.txt", 1), file("b.txt", 1)]);
      heard.push(`files: ${names(field.files)}`);
      // Um arquivo recusado fica de fora da seleção, também quando vem do seletor.
      input.files = picked;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      heard.push(`files: ${names(field.files)}`);
      field.clear();
      heard.push(`files: ${names(field.files)}`);
      drop(field, [file("c.txt", 1)]);
      field.closest("form")?.reset();
    });
    await expect(errors).toEqual([]);
    await expect(heard).toEqual([
      "change: a.txt, b.txt",
      "files: a.txt, b.txt",
      "change: certo.txt",
      "files: certo.txt",
      "files: ",
      "change: c.txt"
    ]);
    await waitFor(() => expect(field.files).toEqual([]));
  }
};
