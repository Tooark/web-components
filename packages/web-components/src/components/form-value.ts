// Participação no formulário de um seletor desenhado que não tem campo nativo (ark-toggle-group, ark-shape-picker,
// ark-color-swatches), ligada pelo atributo `name` do host. Sem `name` nada é escutado e nada muda.
//
// O valor entra pelo evento `formdata` do formulário (o envio e `new FormData(form)` o disparam), lido na hora, uma
// entrada por valor: nenhum campo oculto entra num host que guarda os filhos do app, e o que vai é sempre o estado
// do momento. No `reset` o seletor volta, sem `change`, ao `value` com que se conectou a primeira vez com `name`, a não
// ser que o app já tenha gravado outro depois dele (o host anota as gravações do `value` com o reset-state.ts).

import { listenToResets, writtenSince } from "./reset-state";

/** Liga um seletor com `name` ao `<form>` que o contém: valores no `FormData` e o valor inicial no `reset`. */
export class FormValue {
  private form: HTMLFormElement | null = null;
  /** O atributo `value` do primeiro connect com `name` (null = sem valor); undefined enquanto não houve um. */
  private initial: string | null | undefined;
  /** O `defaultValue` dado pelo app (`undefined` = não dado). */
  private explicit: string | undefined;

  constructor(
    private readonly host: HTMLElement,
    private readonly values: () => string[],
    private readonly restore: (value: string | null) => void
  ) {}

  /** Chamar no connectedCallback e quando `name` muda: escuta o formulário atual, ou nenhum sem `name`. */
  sync(): void {
    if (this.host.isConnected) listenToResets(this.host);
    const named = this.host.isConnected && this.host.hasAttribute("name");
    if (named && this.initial === undefined) this.initial = this.host.getAttribute("value");
    const form = named ? this.host.closest("form") : null;
    if (form === this.form) return;
    this.release();
    this.form = form;
    form?.addEventListener("formdata", this.handleFormData);
    form?.addEventListener("reset", this.handleReset);
  }

  /** Valor que o `reset` devolve: o dado pelo app, senão o do primeiro connect com `name` (`null` = sem valor). */
  get defaultValue(): string | null {
    return this.explicit ?? this.initial ?? null;
  }

  /** `null` ou `undefined` voltam ao do primeiro connect com `name` (o Angular grava o binding mesmo vazio). */
  set defaultValue(value: string | null | undefined) {
    this.explicit = value === null || value === undefined ? undefined : String(value);
  }

  /** Chamar no disconnectedCallback. */
  release(): void {
    this.form?.removeEventListener("formdata", this.handleFormData);
    this.form?.removeEventListener("reset", this.handleReset);
    this.form = null;
  }

  private readonly handleFormData = (event: FormDataEvent): void => {
    const name = this.host.getAttribute("name");
    // Desabilitado (por conta própria ou por um fieldset) não envia, como um campo nativo.
    if (!name || this.host.hasAttribute("disabled") || this.host.closest("fieldset[disabled]")) return;
    for (const value of this.values()) event.formData.append(name, value);
  };

  private readonly handleReset = (event: Event): void => {
    // Depois dos campos nativos, e só se ninguém cancelou o reset.
    setTimeout(() => {
      const target = this.explicit !== undefined ? this.explicit : this.initial;
      if (event.defaultPrevented || target === undefined || !this.host.hasAttribute("name")) return;
      if (writtenSince(event, this.host, "value")) return;
      this.restore(target);
    }, 0);
  };
}
