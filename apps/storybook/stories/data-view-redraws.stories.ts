// O compilador JIT precisa estar carregado antes de qualquer classe decorada do Angular.
import "@angular/compiler";
import { Component, createComponent, provideZonelessChangeDetection } from "@angular/core";
import { createApplication } from "@angular/platform-browser";
import { ArkDataViewComponent } from "@tooark/angular";
import type { ArkDataViewColumn, ArkDataViewQueryChangeDetail, ArkIntent } from "@tooark/core";
import { ArkDataView as ReactArkDataView } from "@tooark/react";
import { ArkDataView as VueArkDataView } from "@tooark/vue";
import type { ArkDataView as ArkDataViewElement } from "@tooark/web-components";
import { createElement, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { createApp, h, ref } from "vue";

// Quantas vezes o ark-data-view refaz as linhas. Cada vez recria todas, com os componentes de dentro delas, então a
// conta fica fixada: uma na montagem e uma por troca de página, no HTML e nos três wrappers. Antes eram quatro ou cinco.
const meta = {
  title: "Integration/Data View Redraws",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

type Person = { id: number; name: string; late: boolean };

const PEOPLE: Person[] = ["Ana", "Bia", "Caio", "Davi", "Eva"].map((name, index) => ({
  id: index + 1,
  name,
  late: index % 2 === 1
}));
const PAGE_SIZE = 2;
const COLUMNS: ArkDataViewColumn<Person>[] = [
  { key: "name", label: "Nome", rowHeader: true },
  { key: "id", label: "#", render: ({ row }) => `#${row.id}` }
];
const SELECTED = [1];
const rowIntentOf = (row: Person): ArkIntent | null => (row.late ? "danger" : null);
const rowIntentLabelOf = (): string => "Atrasado";
const rowClassOf = (row: Person): string | null => (row.late ? "atrasado" : null);

/** O que um servidor responde a uma página pedida. */
type Answer = { page: number; loading: boolean; rows: Person[]; total: number };
const answerFor = (page: number): Answer => ({
  page,
  loading: false,
  rows: PEOPLE.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  total: PEOPLE.length
});

/** O app das cenas: a cada consulta liga a carga e, pouco depois, entrega a página. */
function serve(event: CustomEvent<ArkDataViewQueryChangeDetail>, show: (state: Partial<Answer>) => void): void {
  const { page } = event.detail;
  show({ page, loading: true });
  window.setTimeout(() => show(answerFor(page)), 60);
}

/** Conta os redesenhos com linhas na tela; na captura, porque o evento não sobe. */
function countRedraws(scope: HTMLElement): { rows: number } {
  const count = { rows: 0 };
  scope.addEventListener(
    "ark-render",
    (event) => {
      if ((event.target as HTMLElement).querySelector("[data-ark-row]")) count.rows += 1;
    },
    true
  );
  return count;
}

/** A conferência, igual nos quatro: um redesenho ao montar, um por página, e a tela certa em cada passo. */
async function expectFewRedraws(scope: HTMLElement, count: { rows: number }): Promise<void> {
  const canvas = within(scope);
  const view = scope.querySelector("ark-data-view") as ArkDataViewElement;
  const names = () => canvas.getAllByRole("rowheader").map((cell) => cell.textContent);
  await waitFor(() => expect(names()).toEqual(["Ana", "Atrasado, Bia"]));
  await expect(count.rows).toBe(1);
  await expect(view.querySelector('[data-ark-row="2"]')).toHaveClass("atrasado");
  await expect(view.querySelector('[data-ark-row="1"]')).toHaveAttribute("data-ark-selected");

  const row = view.querySelector("[data-ark-row]");
  await userEvent.click(canvas.getByRole("button", { name: "Próxima página" }));
  await waitFor(() => expect(view.querySelector("[aria-busy]")).not.toBeNull());
  // Carregando, as linhas são as mesmas, só esmaecidas.
  await expect(view.querySelector("[data-ark-row]") === row).toBe(true);
  await waitFor(() => expect(names()).toEqual(["Caio", "Atrasado, Davi"]));
  await waitFor(() => expect(view.querySelector("[aria-busy]")).toBeNull());
  await expect(count.rows).toBe(2);
  await expect(canvas.getByRole("navigation", { name: "Paginação: Pessoas" })).toHaveTextContent("3–4 de 5");
}

export const Html = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const count = countRedraws(canvasElement);
    const view = document.createElement("ark-data-view") as ArkDataViewElement;
    const attrs = { mode: "server", view: "table", lang: "pt", label: "Pessoas", "page-size": "2", selectable: "" };
    for (const [name, value] of Object.entries(attrs)) view.setAttribute(name, value);
    canvasElement.append(view);
    view.columns = COLUMNS;
    view.rowIntent = rowIntentOf as ArkDataViewElement["rowIntent"];
    view.rowIntentLabel = rowIntentLabelOf;
    view.rowClass = rowClassOf as ArkDataViewElement["rowClass"];
    const show = (state: Partial<Answer>): void => {
      Object.assign(view, state);
    };
    show(answerFor(1));
    view.selected = SELECTED;
    view.addEventListener("ark-query-change", (event) =>
      serve(event as CustomEvent<ArkDataViewQueryChangeDetail>, show)
    );
    await expectFewRedraws(canvasElement, count);
  }
};

function ReactPeople() {
  const [state, setState] = useState(answerFor(1));
  return createElement(ReactArkDataView<Person>, {
    ...state,
    mode: "server",
    view: "table",
    lang: "pt",
    label: "Pessoas",
    pageSize: PAGE_SIZE,
    selectable: true,
    selected: SELECTED,
    columns: COLUMNS,
    rowIntent: rowIntentOf,
    rowIntentLabel: rowIntentLabelOf,
    rowClass: rowClassOf,
    onQueryChange: (event) => serve(event, (next) => setState((current) => ({ ...current, ...next })))
  });
}

export const React = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const errors: unknown[] = [];
    const count = countRedraws(canvasElement);
    const host = document.createElement("div");
    canvasElement.append(host);
    const root = createRoot(host, { onUncaughtError: (error) => errors.push(error) });
    flushSync(() => root.render(createElement(ReactPeople)));
    await expectFewRedraws(canvasElement, count);
    await expect(errors).toEqual([]);
    root.unmount();
  }
};

export const Vue = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const problems: string[] = [];
    const count = countRedraws(canvasElement);
    const state = ref(answerFor(1));
    const app = createApp({
      render: () =>
        h(VueArkDataView, {
          ...state.value,
          mode: "server",
          view: "table",
          lang: "pt",
          label: "Pessoas",
          pageSize: PAGE_SIZE,
          selectable: true,
          selected: SELECTED,
          columns: COLUMNS as ArkDataViewColumn[],
          rowIntent: rowIntentOf as never,
          rowIntentLabel: rowIntentLabelOf,
          rowClass: rowClassOf as never,
          "onArk-query-change": (event: CustomEvent<ArkDataViewQueryChangeDetail>) =>
            serve(event, (next) => {
              state.value = { ...state.value, ...next };
            })
        })
    });
    app.config.warnHandler = (message) => problems.push(message);
    const host = document.createElement("div");
    canvasElement.append(host);
    app.mount(host);
    await expectFewRedraws(canvasElement, count);
    await expect(problems).toEqual([]);
    app.unmount();
  }
};

class PeopleHost {
  state = answerFor(1);
  columns = COLUMNS;
  selected = SELECTED;
  rowIntent = rowIntentOf;
  rowIntentLabel = rowIntentLabelOf;
  rowClass = rowClassOf;
  detect: () => void = () => undefined;
  ask(event: CustomEvent<ArkDataViewQueryChangeDetail>): void {
    serve(event, (next) => {
      this.state = { ...this.state, ...next };
      this.detect();
    });
  }
}

export const Angular = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const count = countRedraws(canvasElement);
    const Host = Component({
      standalone: true,
      imports: [ArkDataViewComponent],
      template: `
        <ark-data-view-wrapper
          mode="server"
          view="table"
          lang="pt"
          label="Pessoas"
          [pageSize]="2"
          [selectable]="true"
          [selected]="selected"
          [columns]="columns"
          [rowIntent]="rowIntent"
          [rowIntentLabel]="rowIntentLabel"
          [rowClass]="rowClass"
          [page]="state.page"
          [loading]="state.loading"
          [rows]="state.rows"
          [total]="state.total"
          (arkQueryChange)="ask($event)">
        </ark-data-view-wrapper>`
    })(PeopleHost);
    const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
    const hostElement = document.createElement("div");
    canvasElement.append(hostElement);
    const component = createComponent(Host, { environmentInjector: app.injector, hostElement });
    app.attachView(component.hostView);
    component.instance.detect = () => component.changeDetectorRef.detectChanges();
    component.instance.detect();
    await expectFewRedraws(canvasElement, count);
    component.destroy();
    app.destroy();
  }
};

// O que refaz as linhas e o que não refaz. Sem refazer, os nós são os mesmos, e o que muda em volta deles (a carga, as
// alças, a paginação) acompanha.
export const WhatRedraws = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const view = document.createElement("ark-data-view") as ArkDataViewElement;
    const attrs = { mode: "server", view: "table", lang: "pt", "page-size": "2", total: "5", reorderable: "" };
    for (const [name, value] of Object.entries(attrs)) view.setAttribute(name, value);
    const rows = PEOPLE.slice(0, 2).map((person) => ({ ...person }));
    view.columns = COLUMNS;
    view.rows = rows;
    canvasElement.append(view);

    let redraws = 0;
    view.addEventListener("ark-render", () => {
      redraws += 1;
    });
    const change = (run: () => void): number => {
      redraws = 0;
      run();
      return redraws;
    };
    const set = (name: string, value: string | null) => () =>
      value === null ? view.removeAttribute(name) : view.setAttribute(name, value);
    const handles = () => Array.from(view.querySelectorAll<HTMLButtonElement>('[data-ark-chrome="handle"]'));
    const content = view.querySelector('[data-ark="data-view-content"]') as HTMLElement;

    // Nada disto está nas linhas.
    const row = view.querySelector("[data-ark-row]");
    const around: Array<[string, string | null]> = [
      ["loading", ""],
      ["total", "9"],
      ["loading", null],
      ["theme", "light"],
      ["searchable", ""],
      ["search-placeholder", "Achar"],
      ["search-debounce", "10"],
      ["page", "2"],
      ["page-sizes", "2,4"],
      ["search", "a"],
      ["search", null],
      ["breakpoint", "10"],
      ["no-view-selector", ""]
    ];
    for (const [name, value] of around) {
      await expect({ name, value, redraws: change(set(name, value)) }).toEqual({ name, value, redraws: 0 });
      const { loading, search } = view;
      // As alças se desligam com a carga e com uma busca, e voltam.
      await expect(handles().map((handle) => handle.disabled)).toEqual(Array(2).fill(loading || search !== ""));
      await expect(content.getAttribute("aria-busy")).toBe(loading ? "true" : null);
      await expect(getComputedStyle(content).opacity).toBe(loading ? "0.6" : "1");
    }
    await expect(view.querySelector("[data-ark-row]") === row).toBe(true);
    await expect(view.querySelector('[data-ark="pagination-summary"]')).toHaveTextContent("3–4 de 9");

    // Isto está.
    const drawn: Array<[string, string | null]> = [
      ["label", "Pessoas"],
      ["testid", "pessoas"],
      ["lang", "es"],
      ["locale-json", '{"reorder":"Mover"}'],
      ["size", "lg"],
      ["sort", "name:asc"],
      ["sort", null],
      ["selectable", ""],
      ["clickable", ""],
      ["row-button", ""],
      ["view", "cards"],
      ["card-columns", "1"]
    ];
    for (const [name, value] of drawn) {
      await expect({ name, value, redraws: change(set(name, value)) }).toEqual({ name, value, redraws: 1 });
    }

    // Listas e funções gravadas de novo refazem, também as mesmas: a função pode ler outro estado do app.
    const cards = view.cardRender;
    for (const run of [
      () => (view.rows = rows),
      () => (view.columns = COLUMNS),
      () => (view.cardRender = cards),
      () => (view.rowIntent = null),
      () => (view.rowIntentLabel = null),
      () => (view.rowClass = null)
    ]) {
      await expect(change(run)).toBe(1);
    }

    // Um registro alterado no lugar aparece na passada seguinte, venha ela de onde vier.
    rows[1].name = "Bianca";
    await expect(change(set("total", "8"))).toBe(1);
    await expect(view.querySelector('[data-ark-row="2"]')).toHaveTextContent("Bianca");
    await expect(change(set("total", "7"))).toBe(0);
  }
};

// Um arrasto e o menu da alça continuam quando muda algo que não está nas linhas, e se encerram quando elas se refazem
// ou quando a alça se desliga.
export const TheHandleMenuStays = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: Ctx) => {
    const view = document.createElement("ark-data-view") as ArkDataViewElement;
    for (const [name, value] of Object.entries({ view: "table", lang: "pt", reorderable: "" })) {
      view.setAttribute(name, value);
    }
    view.columns = COLUMNS;
    view.rows = PEOPLE;
    canvasElement.append(view);
    const canvas = within(canvasElement);
    const menu = () => view.querySelector("ark-menu") as HTMLElement & { open: boolean };
    const open = async (): Promise<void> => {
      canvas.getByRole("button", { name: "Reordenar Bia" }).focus();
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(menu().open).toBe(true));
    };

    await open();
    view.setAttribute("theme", "dark");
    await expect(menu().open).toBe(true);
    view.loading = true;
    await expect(menu().open).toBe(false);
    view.loading = false;

    await open();
    view.rows = PEOPLE.slice(0, 3);
    await expect(menu().open).toBe(false);
    await expect(canvas.getByRole("button", { name: "Reordenar Bia" })).toHaveFocus();
  }
};
