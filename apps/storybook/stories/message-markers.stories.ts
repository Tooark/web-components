import { expect, userEvent, waitFor, within } from "storybook/test";

// As mensagens da biblioteca têm marcadores (`{label}`, `{files}`, `{column}`) que dão lugar a um dado do app. O dado
// entra como está escrito, também com `$&`, `$$` ou outro marcador dentro dele.
const meta = {
  title: "Core/MessageMarkers",
  // Só teste: roda na suíte, mas fica fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" }
};

export default meta;

const STRANGE = "a$&b $$ c$'d";

// Um nome com `$&`, `$$` ou `$'` tem sentido próprio no segundo argumento do `replace`: saía outro nome, às vezes com um
// marcador no meio. No campo de arquivo isso aparecia na tela; nos outros, só no nome lido pelo leitor de tela.
export const NamesStayAsWritten = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid max-w-2xl gap-6";
    const files = document.createElement("ark-file-input");
    files.setAttribute("label", "PDFs");
    files.setAttribute("accept", ".pdf");
    files.setAttribute("strict-accept", "");
    const badge = document.createElement("ark-badge");
    badge.setAttribute("removable", "");
    badge.textContent = STRANGE;
    const stepper = document.createElement("ark-stepper");
    for (const label of ["Dados", STRANGE]) {
      const step = document.createElement("ark-step");
      step.setAttribute("label", label);
      stepper.append(step);
    }
    const slider = document.createElement("ark-slider");
    slider.setAttribute("range", "");
    slider.setAttribute("label", STRANGE);
    slider.setAttribute("value", "20,60");
    const table = document.createElement("ark-data-view");
    table.setAttribute("view", "table");
    table.setAttribute("aria-label", "Valores");
    // O rótulo da segunda coluna traz um marcador da própria mensagem.
    table.setAttribute(
      "columns",
      JSON.stringify([
        { key: "a", label: STRANGE, sortable: true },
        { key: "b", label: "Valor {direction}", sortable: true }
      ])
    );
    table.setAttribute("rows", JSON.stringify([{ id: "1", a: 1, b: 2 }]));
    const row = document.createElement("div");
    row.append(badge);
    wrap.append(files, row, stepper, slider, table);
    for (const el of [files, badge, stepper, slider, table]) el.setAttribute("lang", "pt");
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const announcer = () => document.querySelector('[data-ark="announcer"]')?.textContent ?? "";
    const files = canvasElement.querySelector("ark-file-input") as HTMLElement & { inputElement: HTMLInputElement };

    const transfer = new DataTransfer();
    transfer.items.add(new File(["x"], `${STRANGE}.txt`, { type: "text/plain" }));
    files.inputElement.files = transfer.files;
    // O aviso é montado depois do evento: esvaziar a lista recebida não o apaga.
    files.addEventListener("ark-reject", (event) => {
      (event as CustomEvent<{ files: File[] }>).detail.files.length = 0;
    });
    files.inputElement.dispatchEvent(new Event("change", { bubbles: true }));
    const refused = `Tipo de arquivo não aceito: ${STRANGE}.txt`;
    await expect(files.querySelector('[data-ark="file-input-rejected"]')?.textContent).toBe(refused);
    await waitFor(() => expect(announcer()).toBe(refused));

    await expect(canvas.getByRole("button", { name: `Remover ${STRANGE}` })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: `Passo 2 de 2: ${STRANGE}` })).toBeInTheDocument();
    await expect(canvas.getByRole("slider", { name: `${STRANGE}, mínimo` })).toBeInTheDocument();
    await expect(canvas.getByRole("slider", { name: `${STRANGE}, máximo` })).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: STRANGE }));
    await waitFor(() => expect(announcer()).toBe(`Ordenado por ${STRANGE}, crescente`));
    await userEvent.click(canvas.getByRole("button", { name: "Valor {direction}" }));
    await waitFor(() => expect(announcer()).toBe("Ordenado por Valor {direction}, crescente"));
  }
};
