import { expect, userEvent, waitFor, within } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular (não é uma story: o nome do arquivo fica fora do glob).
// O `change` de um campo borbulha, e um wrapper que o repassa sem olhar o alvo entrega ao app o do campo de dentro: um
// ark-select no rótulo de um ark-checkbox chamava o onChange do checkbox com o `detail` do select, e a opção se
// desmarcava; um ark-input, cujo evento é o nativo, sem `detail`, derrubava o handler.
//
// A cena, igual nos três frameworks, com o handler de cada elemento escrevendo `<tag>:<detail em JSON>` no log:
//  - ark-checkbox, ark-switch e ark-radio (value "r"), cada um com um [data-child], um select e um input no rótulo;
//  - ark-toggle-group (value "a") com os toggles "a" (com um [data-child]) e "b" e um input;
//  - um ark-toggle solto com um [data-child];
//  - ark-tabs (value "a") com as abas "a" (com um [data-child]) e "b" e, em slot="actions", um switch, um select e um
//    input;
//  - um ark-alert que fecha, com um [data-child] e outro ark-alert que fecha dentro (o handler dele escreve `inner`);
//  - um ark-nav com um item (value "inicio", href "#inicio") e um ark-button com href "#novo"; o handler cancela;
//  - um botão "Mais" com um ark-menu (um item "copy", texto "Duplicar") e uma ark-command-palette (um item "a", texto
//    "Alpha").
// Os selects têm as opções "dias" e "semanas".
const OWNERS: Array<[tag: string, own: () => Array<string>]> = [
  ["ark-checkbox", () => ['ark-checkbox:{"checked":true}']],
  ["ark-switch", () => ['ark-switch:{"checked":true}']],
  ["ark-radio", () => ['ark-radio:{"value":"r"}']],
  ["ark-toggle-group", () => ['ark-toggle-group:{"value":"b"}']],
  ["ark-tabs", () => ['ark-tabs:{"value":"b"}']]
];

function fire(el: Element, type: string): void {
  el.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail: { value: "x" } }));
}

export async function expectOwnFieldEvents(scope: HTMLElement, log: string[]): Promise<void> {
  const q = (selector: string) => scope.querySelector(selector) as HTMLElement;

  for (const [tag, own] of OWNERS) {
    const el = q(tag);
    log.length = 0;
    fire(el.querySelector("[data-child]") as HTMLElement, "change");
    const inner = el.querySelector("ark-switch");
    if (inner) await userEvent.click(inner);
    const select = el.querySelector("select");
    if (select) await userEvent.selectOptions(select, "semanas");
    await userEvent.type(el.querySelector("ark-input input") as HTMLElement, "3");
    await userEvent.tab();
    await expect(log, `${tag}: campo de dentro`).toEqual([]);

    // O próprio controle, com um clique de verdade: uma chamada só.
    await userEvent.click(el.querySelector('ark-toggle[value="b"], ark-tab[value="b"]') ?? el);
    await expect(log, `${tag}: evento próprio`).toEqual(own());
  }

  const toggle = q("ark-toggle:not(ark-toggle-group ark-toggle)");
  log.length = 0;
  fire(toggle.querySelector("[data-child]") as HTMLElement, "change");
  await expect(log, "ark-toggle: evento de um descendente").toEqual([]);
  await userEvent.click(toggle);
  await expect(log).toEqual(['ark-toggle:{"pressed":true,"value":""}']);

  // O alerta de dentro fecha sem que o de fora receba o ark-dismiss.
  log.length = 0;
  const alert = q("ark-alert");
  fire(alert.querySelector("[data-child]") as HTMLElement, "ark-dismiss");
  await expect(log, "ark-alert: evento de um descendente").toEqual([]);
  (alert.querySelector("ark-alert") as HTMLElement & { dismiss(): void }).dismiss();
  await waitFor(() => expect(log).toEqual(["inner"]));
  (alert as HTMLElement & { dismiss(): void }).dismiss();
  await waitFor(() => expect(log).toEqual(["inner", "ark-alert:null"]));

  // O ark-navigate é a exceção: o do botão posto entre os itens chega ao nav de propósito, que o roteia, e com o
  // `value` que o tipo do detail promete.
  log.length = 0;
  await userEvent.click(q("ark-nav ark-nav-item a"));
  await userEvent.click(q("ark-nav ark-button a"));
  await expect(log).toEqual([
    'ark-nav:{"href":"#inicio","value":"inicio"}',
    'ark-nav:{"href":"#novo","value":"#novo"}'
  ]);

  // Uma escolha, uma chamada.
  log.length = 0;
  await userEvent.click(within(scope).getByRole("button", { name: "Mais" }));
  await userEvent.click(await within(scope).findByRole("menuitem", { name: "Duplicar" }));
  await expect(log).toEqual(['ark-menu:{"value":"copy"}']);
  log.length = 0;
  (q("ark-command-palette") as HTMLElement & { show(): void }).show();
  await userEvent.click(await within(scope).findByRole("option", { name: "Alpha" }));
  await waitFor(() => expect(log).toEqual(['ark-command-palette:{"value":"a"}']));
}
