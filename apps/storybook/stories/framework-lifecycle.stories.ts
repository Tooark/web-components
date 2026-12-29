import type { ArkDataViewColumn, ArkDataViewLayout } from "@tooark/core";
import {
  ArkAlert as ReactArkAlert,
  ArkButton as ReactArkButton,
  ArkMenu as ReactArkMenu,
  ArkMenuItem as ReactArkMenuItem,
  ArkNav as ReactArkNav,
  ArkNavItem as ReactArkNavItem,
  ArkTab as ReactArkTab,
  ArkTabs as ReactArkTabs,
  ArkToggle as ReactArkToggle
} from "@tooark/react";
import {
  ArkAlert as VueArkAlert,
  ArkButton as VueArkButton,
  ArkCard as VueArkCard,
  ArkDataView as VueArkDataView,
  ArkMenu as VueArkMenu,
  ArkMenuItem as VueArkMenuItem,
  ArkNav as VueArkNav,
  ArkNavItem as VueArkNavItem,
  ArkTab as VueArkTab,
  ArkTabs as VueArkTabs,
  ArkToggle as VueArkToggle
} from "@tooark/vue";
import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  type ComponentPublicInstance,
  createApp,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  Transition,
  vShow,
  withDirectives
} from "vue";

// O wrapper no que acontece em volta dele: uma prop que deixa de valer, a tela que se esconde ou dá lugar a outra, e os
// dados que mudam com um componente do app dentro da tabela.
const meta = {
  title: "Integration/Framework Lifecycle",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

type Person = { id: number; name: string; team: string };

const PEOPLE: Person[] = [
  { id: 1, name: "Ana Lima", team: "Plataforma" },
  { id: 2, name: "Bruno Reis", team: "Produto" },
  { id: 3, name: "Carla Dias", team: "Suporte" }
];

const COLUMNS: ArkDataViewColumn<Person>[] = [
  { key: "name", label: "Nome", sortable: true, cardRole: "title" },
  { key: "team", label: "Time" }
];

function mountPoint(canvasElement: HTMLElement): HTMLElement {
  const host = document.createElement("div");
  canvasElement.append(host);
  return host;
}

// O `tabindex` que o app dá enquanto a prop vale: o contrário do que cada elemento tem sozinho.
const APP_TABINDEX: Record<string, number> = {
  "ark-alert": 0,
  "ark-button": -1,
  "ark-toggle": -1,
  "ark-tab": -1,
  "ark-menu-item": 0,
  "ark-nav-item": -1
};

// Num item de grupo o componente regrava o próprio `tabindex` a cada redesenho (o Vue regrava `value` sempre, e já basta):
// enquanto a prop vale não há o que conferir neles, só a volta.
const GROUP_ITEMS = ["ark-tab", "ark-menu-item", "ark-nav-item"];

// Um aviso que deixa de ser focável sai da ordem do Tab, como numa tag nativa: o navegador fazia 0 do `undefined` que o
// React 19 grava. Um controle que grava o próprio `tabindex` volta ao dele: no Vue e no Angular o atributo saía, e o
// botão sumia da ordem do Tab.
export const TabIndexBackToUndefined = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const reactHost = mountPoint(canvasElement);
    const root = createRoot(reactHost, { onUncaughtError: (error) => errors.push(error) });
    const react = (on: boolean): void => {
      const own = (tag: string) => ({ tabIndex: on ? APP_TABINDEX[tag] : undefined });
      const nodes = [
        createElement(ReactArkAlert, { key: "alert", ...own("ark-alert") }, "Aviso"),
        createElement(ReactArkButton, { key: "button", ...own("ark-button") }, "Salvar"),
        createElement(ReactArkToggle, { key: "toggle", ...own("ark-toggle") }, "Negrito"),
        createElement(
          ReactArkTabs,
          { key: "tabs", label: "Seções", value: "a" },
          createElement(ReactArkTab, { value: "a", ...own("ark-tab") }, "Geral")
        ),
        createElement(
          ReactArkMenu,
          { key: "menu", htmlFor: "nenhum", "aria-label": "Mais" },
          createElement(ReactArkMenuItem, { value: "copy", ...own("ark-menu-item") }, "Duplicar")
        ),
        createElement(
          ReactArkNav,
          { key: "nav", label: "Principal" },
          createElement(ReactArkNavItem, { label: "Início", value: "inicio", ...own("ark-nav-item") })
        )
      ];
      flushSync(() => root.render(nodes));
    };

    const vueOn = ref(false);
    const app = createApp({
      setup: () => () => {
        const own = (tag: string) => ({ tabindex: vueOn.value ? APP_TABINDEX[tag] : undefined });
        return [
          h(VueArkAlert, own("ark-alert"), () => "Aviso"),
          h(VueArkButton, own("ark-button"), () => "Salvar"),
          h(VueArkToggle, own("ark-toggle"), () => "Negrito"),
          h(VueArkTabs, { label: "Seções da página", value: "a" }, () => [
            h(VueArkTab, { value: "a", ...own("ark-tab") }, () => "Geral")
          ]),
          h(VueArkMenu, { for: "nenhum", "aria-label": "Mais" }, () => [
            h(VueArkMenuItem, { value: "copy", ...own("ark-menu-item") }, () => "Duplicar")
          ]),
          h(VueArkNav, { label: "Secundária" }, () => [
            h(VueArkNavItem, { label: "Início", value: "inicio", ...own("ark-nav-item") })
          ])
        ];
      }
    });
    app.config.warnHandler = (message) => errors.push(message);
    const vueHost = mountPoint(canvasElement);

    react(false);
    app.mount(vueHost);
    await nextTick();
    const alone: Record<string, string | null> = {
      "ark-alert": null,
      "ark-button": "0",
      "ark-toggle": "0",
      "ark-tab": "0",
      "ark-menu-item": "-1",
      "ark-nav-item": "0"
    };
    for (const on of [false, true, false]) {
      react(on);
      vueOn.value = on;
      await nextTick();
      const tags = Object.keys(APP_TABINDEX).filter((tag) => !on || !GROUP_ITEMS.includes(tag));
      const read = (host: HTMLElement) =>
        Object.fromEntries(tags.map((tag) => [tag, host.querySelector(tag)?.getAttribute("tabindex") ?? null]));
      const expected = Object.fromEntries(tags.map((tag) => [tag, on ? String(APP_TABINDEX[tag]) : alone[tag]]));
      await expect({ react: read(reactHost), vue: read(vueHost) }).toEqual({ react: expected, vue: expected });
    }

    // O `disabled` de um controle de formulário chega em dois avisos do navegador, e o segundo roda no meio do primeiro
    // quando o elemento grava um atributo que ele mesmo observa: o que fica é o estado novo, não uma mistura dos dois.
    for (const tag of ["ark-button", "ark-toggle"]) {
      const control = reactHost.querySelector(tag) as HTMLElement & { disabled: boolean };
      const seen = [true, false].map((disabled) => {
        control.disabled = disabled;
        return [control.getAttribute("tabindex"), control.getAttribute("aria-disabled")];
      });
      await expect(seen).toEqual([
        ["-1", "true"],
        ["0", null]
      ]);
    }
    await expect(errors).toEqual([]);
    root.unmount();
    app.unmount();
  }
};

/** Os nomes que o app desenha nas células, na ordem da tela. */
function drawnNames(scope: Element): string[] {
  return Array.from(scope.querySelectorAll("[data-ark-row] .nome")).map((name) => name.textContent ?? "");
}

// A raiz do ArkDataView é o elemento, como nos outros wrappers do Vue: o `v-show` numa aba que guarda a tabela montada a
// esconde, e o `<Transition mode="out-in">` da troca de tela anima a saída e chama a tela seguinte. As células do app
// ficam na tela até a saída terminar.
export const VueDataViewHidesAndLeaves = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const shown = ref(false);
    const screen = ref<"table" | "card">("table");
    const instance = ref<ComponentPublicInstance | null>(null);
    const leaves: Array<() => void> = [];
    const table = (key: string, extra: Record<string, unknown> = {}) =>
      h(
        VueArkDataView,
        { key, rows: PEOPLE, columns: COLUMNS, view: "table", lang: "pt", label: `Pessoas, ${key}`, ...extra },
        { "cell-name": ({ row }: { row: Person }) => h("strong", { class: "nome" }, row.name) }
      );
    const app = createApp({
      setup: () => () =>
        h("div", [
          h("section", { class: "aba" }, [withDirectives(table("aba", { ref: instance }), [[vShow, shown.value]])]),
          h("section", { class: "tela" }, [
            h(
              Transition,
              { mode: "out-in", css: false, onLeave: (_el: Element, done: () => void) => leaves.push(done) },
              () =>
                screen.value === "table"
                  ? table("tela")
                  : h(VueArkCard, { key: "cartao", label: "Resumo" }, () => "Três pessoas")
            )
          ])
        ])
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));

    const tab = canvasElement.querySelector(".aba") as HTMLElement;
    const height = () => tab.getBoundingClientRect().height;
    const names = PEOPLE.map((person) => person.name);
    await waitFor(() => expect(drawnNames(tab)).toEqual(names));
    await expect(instance.value?.$el === tab.querySelector("ark-data-view")).toBe(true);
    await expect(height()).toBe(0);
    shown.value = true;
    await nextTick();
    await expect(height()).toBeGreaterThan(100);
    shown.value = false;
    await nextTick();
    await expect(height()).toBe(0);

    const stage = canvasElement.querySelector(".tela") as HTMLElement;
    await expect(drawnNames(stage)).toEqual(names);
    screen.value = "card";
    await nextTick();
    await expect(leaves).toHaveLength(1);
    await expect(drawnNames(stage)).toEqual(names);
    await expect(stage.querySelector("ark-card")).toBeNull();
    leaves[0]();
    await waitFor(() => expect(stage.querySelector("ark-card")).not.toBeNull());
    await expect(stage.querySelector("ark-data-view")).toBeNull();
    app.unmount();
    await expect(problems).toEqual([]);
  }
};

// Um componente do app na célula fica montado enquanto a linha existir: dados novos, a ordenação e a troca para cards o
// redesenham, e o que a pessoa digitou nele continua lá. Antes cada redesenho da tabela o montava de novo, vazio.
export const VueCellsKeepTheirState = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const log: string[] = [];
    const Note = defineComponent({
      props: { name: { type: String, required: true }, team: { type: String, required: true } },
      setup(props) {
        const text = ref("");
        onMounted(() => log.push(`entra ${props.name}`));
        onBeforeUnmount(() => log.push(`sai ${props.name}`));
        return () =>
          h("input", {
            class: "nota",
            "aria-label": `Nota de ${props.name}, ${props.team}`,
            value: text.value,
            onInput: (event: Event) => {
              text.value = (event.target as HTMLInputElement).value;
            }
          });
      }
    });
    const rows = ref<Person[]>(PEOPLE);
    const view = ref<ArkDataViewLayout>("table");
    const columns: ArkDataViewColumn<Person>[] = [...COLUMNS, { key: "note", label: "Nota" }];
    const app = createApp({
      setup: () => () =>
        h(
          VueArkDataView,
          { rows: rows.value, columns, view: view.value, lang: "pt", label: "Pessoas" },
          {
            "cell-name": ({ row }: { row: Person }) => h("strong", { class: "nome" }, row.name),
            "cell-note": ({ row }: { row: Person }) => h(Note, { name: row.name, team: row.team })
          }
        )
    });
    app.config.warnHandler = (message) => problems.push(message);
    app.config.errorHandler = (error) => problems.push(String(error));
    app.mount(mountPoint(canvasElement));

    const note = (id: number) => canvasElement.querySelector(`[data-ark-row="${id}"] .nota`) as HTMLInputElement;
    await waitFor(() => expect(canvasElement.querySelectorAll(".nota")).toHaveLength(3));
    const entered = PEOPLE.map((person) => `entra ${person.name}`);
    await expect(log).toEqual(entered);
    const first = note(1);
    await userEvent.type(first, "liga na sexta");

    // Dados novos: o mesmo campo, com o registro novo.
    rows.value = PEOPLE.map((person) => ({ ...person, team: `${person.team} 2` }));
    await waitFor(() => expect(note(1)).toHaveAccessibleName("Nota de Ana Lima, Plataforma 2"));
    await expect(note(1) === first).toBe(true);
    // A ordem invertida, pelo cabeçalho.
    const sort = () => within(canvasElement).getByRole("button", { name: /Nome/ });
    await userEvent.click(sort());
    await userEvent.click(sort());
    await expect(drawnNames(canvasElement)).toEqual(["Carla Dias", "Bruno Reis", "Ana Lima"]);
    await expect(note(1) === first).toBe(true);
    // Os mesmos registros em cards.
    view.value = "cards";
    await waitFor(() => expect(canvasElement.querySelector("li[data-ark-row]")).not.toBeNull());
    await expect(note(1) === first).toBe(true);
    await expect(first).toHaveValue("liga na sexta");
    await expect(log).toEqual(entered);

    // A linha que sai leva o componente dela, e só ele.
    rows.value = rows.value.filter((person) => person.id !== 2);
    await waitFor(() => expect(log).toEqual([...entered, "sai Bruno Reis"]));
    await expect(first).toHaveValue("liga na sexta");
    // Dois registros com a mesma chave têm cada um a sua célula.
    rows.value = [PEOPLE[0], { ...PEOPLE[2], id: 1 }];
    await waitFor(() => expect(drawnNames(canvasElement).sort()).toEqual(["Ana Lima", "Carla Dias"]));
    await expect(canvasElement.querySelectorAll(".nota")).toHaveLength(2);
    app.unmount();
    await expect(problems).toEqual([]);
  }
};
