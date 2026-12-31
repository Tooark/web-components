import { expect, waitFor } from "storybook/test";

// Conferência comum às stories dos wrappers React, Vue e Angular (não é uma story: o nome do arquivo fica fora do
// glob): o fundo inerte e o fim da animação de saída.
//
// A cena, igual nos três frameworks: um diálogo, uma gaveta e uma paleta com a prop `inertOutside`, um menu e um
// popover, cada um com um [data-child] dentro. O handler do fim da saída escreve `<tag>:<reason>` no log, e `<tag>:-`
// quando o evento não diz o motivo.

type Closable = HTMLElement & { show(): void; close?(): void; hide?(): void };

const EXITS = {
  "ark-dialog": "api",
  "ark-drawer": "api",
  "ark-command-palette": "-",
  "ark-menu": "-",
  "ark-popover": "-"
};

/** O que o handler da cena escreve no log. */
export const exitOf = (tag: string, event: CustomEvent<{ reason?: string } | null>): string =>
  `${tag}:${event.detail?.reason ?? "-"}`;

export async function expectOverlayExit(scope: HTMLElement, log: string[]): Promise<void> {
  for (const [tag, reason] of Object.entries(EXITS)) {
    const panel = scope.querySelector<Closable>(tag)!;
    const child = panel.querySelector("[data-child]")!;
    log.length = 0;
    // O de um painel de dentro borbulha até aqui, e não é deste.
    child.dispatchEvent(new CustomEvent("ark-after-close", { bubbles: true, composed: true }));
    await expect(log, `${tag}: evento de um descendente`).toEqual([]);

    panel.show();
    await waitFor(() => expect(child, tag).toBeVisible());
    if (panel.close) {
      // Os vizinhos do painel saem do alcance: a prop chegou ao elemento.
      const others = Array.from(scope.querySelectorAll(Object.keys(EXITS).join(","))).filter((el) => el !== panel);
      await waitFor(() => expect(others.filter((el) => !el.closest("[inert]")).length, tag).toBe(0));
      panel.close();
    } else {
      panel.hide?.();
    }
    await waitFor(() => expect(log, tag).toEqual([`${tag}:${reason}`]));
    await expect(scope.querySelector("[inert]"), tag).toBeNull();
  }
}
