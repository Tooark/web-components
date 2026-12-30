import { expect, userEvent, waitFor, within } from "storybook/test";

/** O que muda entre um desenho e o outro da cena. */
export type AddedOptions = { count: number; on: boolean };

/** A linha secreta do ark-kv-editor da cena. */
export const SECRET_ROWS = [{ id: "s1", key: "apiKey", value: "chave", enabled: true, secret: true }];

/**
 * Confere recursos opt-in de elementos desenhados por um wrapper (React, Vue ou Angular), na mesma cena nos três: um
 * ark-avatar "Time N" com um filho `slot="icon"`; uma seção de ark-accordion fechada, "Conta", também com um
 * `slot="icon"`; um ark-toggle-group `mandatory` com "Lista" (escolhida) e "Grade"; um ark-menu `disabled-focusable`
 * com "Colar" desabilitado; e um ark-kv-editor em massa, com `mask-secrets` e a linha de `SECRET_ROWS`. Com `on` falso
 * os ícones e os três atributos saem.
 */
export async function expectAddedOptions(
  scope: HTMLElement,
  rerender: (next: AddedOptions) => void | Promise<void>
): Promise<void> {
  const find = <T extends HTMLElement = HTMLElement>(selector: string): T => scope.querySelector<T>(selector) as T;
  const avatar = find("ark-avatar");
  const group = find("ark-toggle-group");
  const menu = find<HTMLElement & { openAt(x: number, y: number): void; hide(): void }>("ark-menu");
  const editor = find("ark-kv-editor");
  const list = within(group).getByRole("button", { name: "Lista" });
  const initials = (): HTMLElement => find('[data-ark="avatar-initials"]');
  const attributes = (): boolean[] => [
    group.hasAttribute("mandatory"),
    menu.hasAttribute("disabled-focusable"),
    editor.hasAttribute("mask-secrets")
  ];
  const withIcons = async (): Promise<void> => {
    await waitFor(() => expect(find('ark-avatar > [slot="icon"]')).toBeVisible());
    await expect(initials()).not.toBeVisible();
    await expect(find('ark-accordion-item > [slot="icon"]')).toBeVisible();
  };

  await withIcons();
  await expect(attributes()).toEqual([true, true, true]);
  await waitFor(() => expect(list).toHaveAttribute("aria-pressed", "true"));
  await userEvent.click(list);
  await expect(list).toHaveAttribute("aria-pressed", "true");
  await waitFor(() => expect(find("ark-kv-editor textarea")).toHaveValue("apiKey:••••••"));
  menu.openAt(20, 20);
  await waitFor(() => expect(document.activeElement).toHaveAttribute("aria-disabled", "true"));
  menu.hide();

  // Um novo desenho mantém os ícones e os atributos; sem eles, voltam as iniciais e os valores.
  await rerender({ count: 2, on: true });
  await waitFor(() => expect(avatar).toHaveAccessibleName("Time 2"));
  await withIcons();
  await expect(attributes()).toEqual([true, true, true]);
  await rerender({ count: 3, on: false });
  await waitFor(() => expect(initials()).toBeVisible());
  await expect(initials()).toHaveTextContent("T3");
  await expect(scope.querySelector('[slot="icon"]')).toBeNull();
  await expect(attributes()).toEqual([false, false, false]);
  await expect(find("ark-kv-editor textarea")).toHaveValue("apiKey:chave");
  await rerender({ count: 4, on: true });
  await withIcons();
}
