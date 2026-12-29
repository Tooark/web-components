import type { ArkOrientation, ArkStepperVariant } from "@tooark/core";
import type { ArkStepper } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { withMotionPreference } from "./motion-preference";

const meta = {
  title: "Core/ArkStepper",
  parameters: {
    docs: {
      description: {
        component:
          'Indicador de passos com navegação: o host `ark-stepper` é um `role="group"` e cada `ark-step` desenha um botão com o indicador (número, check em `status="complete"`, "!" em `error`, ou um ponto em `variant="dots"`) e o `label`. `value` é o índice do passo atual (a partir de 0); clique, setas, Home e End movem e selecionam, com uma parada de Tab só, e cada passo é nomeado "Passo 3 de 7: VPC". Opt-in: `linear`, `controls` (anterior e próximo) e `autoplay-ms` (avança sozinho, com reproduzir e pausar). Emite `change` com `{ value, previous }` e anuncia o passo novo.'
      }
    }
  },
  argTypes: withDocs(
    "ark-stepper",
    {
      variant: { control: "inline-radio", options: ["numbers", "dots"] },
      orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
      value: { control: { type: "number", min: 0, max: 4 } }
    },
    { children: ["ark-step"] }
  ),
  args: { variant: "numbers", orientation: "horizontal", value: 1 }
};

export default meta;

type StoryArgs = { variant: ArkStepperVariant; orientation: ArkOrientation; value: number };

const LABELS = ["Região", "AZs", "VPC", "Sub-redes", "Rotas"];

const createStepper = (attrs: Record<string, string> = {}, labels = LABELS): ArkStepper => {
  const stepper = document.createElement("ark-stepper") as ArkStepper;
  stepper.setAttribute("lang", "pt");
  // Largura própria: o layout centralizado da Storybook encolhe o host ao conteúdo, e os rótulos quebravam em duas
  // linhas com as linhas de ligação quase sem tamanho.
  if (attrs.orientation !== "vertical" && attrs.variant !== "dots") {
    stepper.style.width = "40rem";
    stepper.style.maxWidth = "100%";
  }
  for (const [name, value] of Object.entries(attrs)) stepper.setAttribute(name, value);
  for (const label of labels) {
    const step = document.createElement("ark-step");
    step.setAttribute("label", label);
    stepper.appendChild(step);
  }
  return stepper;
};

const buttons = (stepper: HTMLElement): HTMLButtonElement[] =>
  Array.from(stepper.querySelectorAll<HTMLButtonElement>('[data-ark-chrome="step"]'));

/** Os `change` do indicador, na ordem em que saem. */
const changesOf = (stepper: ArkStepper): Array<{ value: number; previous: number }> => {
  const changes: Array<{ value: number; previous: number }> = [];
  stepper.addEventListener("change", (event) => changes.push((event as CustomEvent).detail));
  return changes;
};

// O ponteiro em cima segura a sequência, e o Chromium sem tela do Linux (o do CI) deixa o mouse parado em (0, 0) do
// iframe e manda um pointerenter confiável a quem aparece ali: o indicador fica abaixo desse canto, senão a sequência
// nem começa.
const belowTheCorner = (...content: HTMLElement[]): HTMLElement => {
  const box = document.createElement("div");
  box.style.paddingTop = "3rem";
  box.append(...content);
  return box;
};

// O pointerenter do Chromium chega um pouco depois do layout, então a causa vai na mensagem de cada tentativa: com o
// ponteiro em cima, a falha diz por quê em vez de só esgotar o tempo.
const hovered = (stepper: HTMLElement): string =>
  stepper.matches(":hover") ? "o ponteiro está em cima do indicador e segura a sequência" : "";

export const Playground = {
  render: (args: StoryArgs) =>
    createStepper({ variant: args.variant, orientation: args.orientation, value: String(args.value) })
};

// Passo atual com aria-current e nome com a posição; o clique troca, anuncia e emite change com o anterior.
export const ClickSelectsAndAnnounces = {
  render: () => createStepper({ value: "1" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    const group = within(canvasElement).getByRole("group", { name: "Etapas" });
    await expect(group).toBe(stepper);
    await waitFor(() => expect(buttons(stepper)[1]).toHaveAttribute("aria-current", "step"));
    await expect(buttons(stepper)[1]).toHaveAccessibleName("Passo 2 de 5: AZs");

    const changes: Array<{ value: number; previous: number }> = [];
    stepper.addEventListener("change", (event) => changes.push((event as CustomEvent).detail));
    await userEvent.click(buttons(stepper)[2]);
    await expect(stepper.value).toBe(2);
    await expect(changes).toEqual([{ value: 2, previous: 1 }]);
    await expect(buttons(stepper)[2]).toHaveAttribute("aria-current", "step");
    await expect(buttons(stepper)[1]).not.toHaveAttribute("aria-current");
    const region = document.querySelector('[data-ark="announcer"]');
    await waitFor(() => expect(region?.textContent).toContain("Passo 3 de 5: VPC"));

    // Atribuir o value não emite change.
    stepper.value = 0;
    await waitFor(() => expect(buttons(stepper)[0]).toHaveAttribute("aria-current", "step"));
    await expect(changes).toHaveLength(1);
  }
};

// Uma parada de Tab (o passo atual); setas, Home e End movem o foco e selecionam.
export const KeyboardRoving = {
  render: () => createStepper({ value: "0" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    await waitFor(() => expect(buttons(stepper)[0]).toHaveAttribute("tabindex", "0"));
    await expect(buttons(stepper)[1]).toHaveAttribute("tabindex", "-1");
    buttons(stepper)[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(stepper.value).toBe(1);
    await expect(document.activeElement).toBe(buttons(stepper)[1]);
    await userEvent.keyboard("{End}");
    await expect(stepper.value).toBe(4);
    await expect(document.activeElement).toBe(buttons(stepper)[4]);
    await userEvent.keyboard("{Home}");
    await expect(stepper.value).toBe(0);
  }
};

// O passo atual desabilitado não recebe o foco: a parada de Tab passa para o primeiro que responde, e volta com ele.
export const DisabledCurrentStep = {
  render: () => {
    const wrap = document.createElement("div");
    const before = document.createElement("button");
    before.textContent = "Antes";
    const stepper = createStepper({ value: "1" });
    stepper.querySelectorAll("ark-step")[1].setAttribute("disabled", "");
    wrap.append(before, stepper);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    const stops = () => buttons(stepper).flatMap((button, index) => (button.tabIndex === 0 ? [index] : []));
    await waitFor(() => expect(buttons(stepper)[1]).toBeDisabled());
    await expect(buttons(stepper)[1]).toHaveAttribute("aria-current", "step");
    await expect(stops()).toEqual([0]);

    within(canvasElement).getByRole("button", { name: "Antes" }).focus();
    await userEvent.tab();
    await expect(buttons(stepper)[0]).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(buttons(stepper)[2]).toHaveFocus();
    await expect(stepper.value).toBe(2);
    await expect(stops()).toEqual([2]);

    stepper.value = 1;
    await expect(stops()).toEqual([0]);
    stepper.querySelectorAll("ark-step")[1].removeAttribute("disabled");
    await waitFor(() => expect(stops()).toEqual([1]));
  }
};

// linear: os passos depois do seguinte ao atual não respondem, a menos que já estejam concluídos.
export const Linear = {
  render: () => {
    const stepper = createStepper({ value: "0", linear: "" });
    stepper.querySelectorAll("ark-step")[3].setAttribute("status", "complete");
    return stepper;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    await waitFor(() => expect(buttons(stepper)[2]).toBeDisabled());
    await expect(buttons(stepper)[1]).toBeEnabled();
    await expect(buttons(stepper)[3]).toBeEnabled();
    await expect(buttons(stepper)[3]).toHaveAccessibleName("Passo 4 de 5: Sub-redes, concluído");
    await userEvent.click(buttons(stepper)[1]);
    await expect(stepper.value).toBe(1);
    await waitFor(() => expect(buttons(stepper)[2]).toBeEnabled());
  }
};

// controls: anterior e próximo no fim, sem ação nas pontas.
export const Controls = {
  render: () => createStepper({ value: "0", controls: "" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    const previous = await within(stepper).findByRole("button", { name: "Passo anterior" });
    const next = within(stepper).getByRole("button", { name: "Próximo passo" });
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(next);
    await expect(stepper.value).toBe(1);
    await expect(previous).not.toHaveAttribute("aria-disabled");
    stepper.value = 4;
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"));
  }
};

// Chegar ao fim pelo teclado não tira o foco do botão: com `disabled` ele ia para o <body>, e num diálogo o Tab recomeçava
// do início. Vale também para o passo seguinte que o app só libera depois.
export const ControlsKeepTheFocus = {
  render: () => {
    const stepper = createStepper({ value: "0", controls: "" }, ["Conta", "Plano", "Pagamento"]);
    stepper.querySelectorAll("ark-step")[2].setAttribute("disabled", "");
    return stepper;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    const changes = changesOf(stepper);
    const next = within(stepper).getByRole("button", { name: "Próximo passo" });
    // O navegador só tira o foco de um botão desabilitado no quadro seguinte.
    const pressEnter = async (): Promise<void> => {
      await userEvent.keyboard("{Enter}");
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    };
    next.focus();
    await pressEnter();
    await expect(stepper.value).toBe(1);
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await pressEnter();
    await expect(stepper.value).toBe(1);

    stepper.querySelectorAll("ark-step")[2].removeAttribute("disabled");
    await waitFor(() => expect(next).not.toHaveAttribute("aria-disabled"));
    await pressEnter();
    await expect(stepper.value).toBe(2);
    await expect(next).toHaveFocus();
    await pressEnter();
    await expect(changes).toEqual([
      { value: 1, previous: 0 },
      { value: 2, previous: 1 }
    ]);
  }
};

const CHECKOUT = [
  "Dados pessoais",
  "Endereço de entrega",
  "Forma de pagamento",
  "Revisão do pedido",
  "Termos de uso",
  "Confirmação final",
  "Envio do pedido"
];

// Sem lugar para os rótulos, nenhum cobre o passo seguinte, como acontecia já com 4 passos em 360 px: a palavra que não
// cabe termina em reticências, e o rótulo que ficou sem lugar não aparece nem conta na altura. 7 passos ficam numa
// fileira só desde 320 px. Com lugar (800 px) o rótulo quebra em linhas e aparece inteiro.
export const NarrowLabels = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-6";
    for (const [count, width] of [
      [4, 360],
      [7, 320],
      [7, 400],
      [5, 800]
    ]) {
      const stepper = createStepper({ value: "1", label: `${count} etapas em ${width} px` }, CHECKOUT.slice(0, count));
      stepper.style.width = `${width}px`;
      stepper.style.maxWidth = "none";
      wrap.append(stepper);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const steppers = Array.from(canvasElement.querySelectorAll<ArkStepper>("ark-stepper"));
    for (const stepper of steppers) {
      const boxes = buttons(stepper).map((button) => {
        const [circle, label] = Array.from(button.children, (part) => part.getBoundingClientRect());
        return { button: button.getBoundingClientRect(), circle, label };
      });
      for (const [index, { button, circle, label }] of boxes.entries()) {
        const name = `${stepper.getAttribute("label")}, passo ${index + 1}`;
        // O anel de foco é o do botão: ele nunca fica menor que o círculo.
        await expect(button.width, name).toBeGreaterThanOrEqual(circle.width);
        const next = boxes[index + 1]?.circle;
        if (next) await expect(next.left, name).toBeGreaterThan(circle.right);
        // Um rótulo de largura zero não aparece. A última borda é a do próprio indicador de passos.
        if (label.width > 0)
          await expect(label.right, name).toBeLessThanOrEqual(
            next?.left ?? stepper.getBoundingClientRect().right + 0.5
          );
      }
    }
    const circle = buttons(steppers[1])[0].firstElementChild!;
    await expect(steppers[1].getBoundingClientRect().height).toBe(circle.getBoundingClientRect().height);
    for (const { lastElementChild: label } of buttons(steppers[3]))
      await expect(label!.scrollWidth, label!.textContent!).toBeLessThanOrEqual(label!.clientWidth);
  }
};

// Onde cabe, o rótulo continua inteiro: a palavra que avança sobre a linha de ligação, até perto do passo seguinte, e o
// último, que fica com a largura exata do texto (uma fração de pixel a menos já o quebraria em duas linhas).
export const LabelsThatFit = {
  // Cena de teste: fica fora da Docs (a largura só é a que interessa durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    for (const last of [...CHECKOUT, "J"]) wrap.append(createStepper({ value: "0" }, ["Pagamento", last]));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const stepper of canvasElement.querySelectorAll<ArkStepper>("ark-stepper")) {
      const [first, last] = stepper.querySelectorAll<HTMLElement>("ark-step");
      const [word, end] = buttons(stepper).map((button) => button.lastElementChild!);
      const whole = word.getBoundingClientRect();
      // Com folga, o rótulo tem a largura da palavra. A nova largura deixa 10 px entre ela e o passo seguinte.
      const step = whole.right - first.getBoundingClientRect().left + 10;
      stepper.style.width = `${step + last.getBoundingClientRect().width}px`;
      await expect(word.scrollWidth).toBeLessThanOrEqual(word.clientWidth);
      await expect(word.getBoundingClientRect().width).toBeCloseTo(whole.width, 0);
      await expect(last.getBoundingClientRect().left - word.getBoundingClientRect().right).toBeCloseTo(10, 0);

      const lines = document.createRange();
      lines.selectNodeContents(end);
      await expect(lines.getClientRects(), end.textContent!).toHaveLength(1);
      await expect(end.getBoundingClientRect().width, end.textContent!).toBeGreaterThan(0);
    }
  }
};

// Só leitura: com `disabled` em todos os passos ninguém clica nem chega neles pelo Tab, a aparência é a mesma e o app
// move a marca por `value` e `status`, sem `change`.
export const ReadOnly = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid justify-items-start gap-4";
    const [before, after] = ["Antes", "Depois"].map((text) => {
      const button = document.createElement("button");
      button.textContent = text;
      return button;
    });
    const stepper = createStepper({ value: "1" }, ["Pedido", "Entrega", "Nota fiscal"]);
    for (const step of stepper.querySelectorAll("ark-step")) step.setAttribute("disabled", "");
    stepper.querySelector("ark-step")!.setAttribute("status", "complete");
    wrap.append(before, stepper, after);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    const changes = changesOf(stepper);
    await expect(buttons(stepper)[1]).toHaveAttribute("aria-current", "step");

    within(canvasElement).getByRole("button", { name: "Antes" }).focus();
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button", { name: "Depois" })).toHaveFocus();
    buttons(stepper)[2].click();
    await expect(stepper.value).toBe(1);

    stepper.querySelectorAll("ark-step")[1].setAttribute("status", "complete");
    stepper.value = 2;
    await waitFor(() => expect(buttons(stepper)[1]).toHaveAccessibleName("Passo 2 de 3: Entrega, concluído"));
    await expect(buttons(stepper)[2]).toHaveAttribute("aria-current", "step");
    await expect(changes).toEqual([]);
  }
};

// autoplay-ms: avança sozinho até o último passo e pausa; reproduzir recomeça e avança mesmo com o ponteiro e o foco
// no botão; o foco num passo segura a sequência.
export const Autoplay = {
  render: () => belowTheCorner(createStepper({ value: "0", "autoplay-ms": "150" }, ["Um", "Dois", "Três"])),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    const events: string[] = [];
    stepper.addEventListener("ark-pause", () => events.push("pause"));
    stepper.addEventListener("ark-play", () => events.push("play"));
    await waitFor(() => expect(stepper.value, hovered(stepper)).toBe(2));
    await waitFor(() => expect(stepper.isPlaying).toBe(false));
    await expect(events).toContain("pause");
    const play = within(stepper).getByRole("button", { name: "Reproduzir" });

    // Reproduzir no fim recomeça do primeiro e avança com o ponteiro e o foco ainda no botão.
    await userEvent.click(play);
    await expect(stepper.value).toBe(0);
    await expect(stepper.isPlaying).toBe(true);
    await expect(play).toHaveAccessibleName("Pausar");
    await waitFor(() => expect(stepper.value).toBe(1));

    // O foco num passo segura a sequência enquanto ele está lá.
    const step = stepper.querySelectorAll<HTMLButtonElement>('[data-ark-chrome="step"]')[1];
    step.focus();
    const held = stepper.value;
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(stepper.value).toBe(held);
    stepper.pause();
  }
};

// Quem guarda o progresso monta o indicador já no último passo, que é onde a sequência para: ele fica ali, sem `change`,
// e só o botão de reproduzir recomeça do primeiro.
export const AutoplayKeepsTheMountedStep = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => belowTheCorner(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = createStepper({ value: "2", "autoplay-ms": "150" }, ["Um", "Dois", "Três"]);
    const changes = changesOf(stepper);
    canvasElement.querySelector("div")!.append(stepper);
    await expect(stepper.isPlaying).toBe(true);
    await waitFor(() => expect(stepper.isPlaying, hovered(stepper)).toBe(false));
    await expect(stepper.value).toBe(2);
    await expect(changes).toEqual([]);

    await userEvent.click(within(stepper).getByRole("button", { name: "Reproduzir" }));
    await expect(changes[0]).toEqual({ value: 0, previous: 2 });
    stepper.pause();
  }
};

// O avanço pula o passo desabilitado, como as setas, e pausa quando nenhum outro responde.
export const AutoplaySkipsDisabledSteps = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => belowTheCorner(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = createStepper({ value: "0", "autoplay-ms": "150" }, ["Um", "Dois", "Três", "Quatro"]);
    for (const index of [1, 3]) stepper.querySelectorAll("ark-step")[index].setAttribute("disabled", "");
    const changes = changesOf(stepper);
    canvasElement.querySelector("div")!.append(stepper);
    await waitFor(() => expect(stepper.isPlaying, hovered(stepper)).toBe(false));
    await expect(changes).toEqual([{ value: 2, previous: 0 }]);
  }
};

// Quem liga o movimento reduzido com a página aberta não precisa recarregá-la para a sequência parar, e o botão de
// reproduzir continua à mão.
export const ReducedMotionTurnedOnStops = {
  // Cena de teste: fica fora da Docs (o conteúdo só existe durante o play), continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => belowTheCorner(),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await withMotionPreference(async (setReduced) => {
      const stepper = createStepper({ value: "0", "autoplay-ms": "300" });
      canvasElement.querySelector("div")!.append(stepper);
      await waitFor(() => expect(stepper.value, hovered(stepper)).toBeGreaterThan(0));

      setReduced(true);
      await expect(stepper.isPlaying).toBe(false);
      const stopped = stepper.value;
      await expect(within(stepper).getByRole("button", { name: "Reproduzir" })).toBeVisible();
      await new Promise((resolve) => setTimeout(resolve, 700));
      await expect(stepper.value).toBe(stopped);
    });
  }
};

// Vertical, com a descrição do usuário embaixo do rótulo e a linha entre os passos.
export const Vertical = {
  render: () => {
    const stepper = createStepper({ value: "1", orientation: "vertical" }, ["Conta", "Plano", "Pagamento"]);
    const description = document.createElement("p");
    description.className = "text-xs text-gray-500";
    description.textContent = "Escolha entre mensal e anual.";
    stepper.querySelectorAll("ark-step")[1].appendChild(description);
    return stepper;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    const step = stepper.querySelectorAll<HTMLElement>("ark-step")[1];
    const button = step.querySelector<HTMLElement>('[data-ark-chrome="step"]')!;
    const description = step.querySelector("p")!;
    await waitFor(() => expect(step).toHaveAttribute("data-ark-orientation", "vertical"));
    await expect(description.getBoundingClientRect().top).toBeGreaterThanOrEqual(button.getBoundingClientRect().bottom);
    await expect(getComputedStyle(step, "::before").content).not.toBe("none");
  }
};

// A descrição escrita direto no passo, sem um elemento em volta, fica embaixo do rótulo como a de um <p>: antes caía na
// coluna do número, com uma palavra por linha.
export const VerticalLooseDescription = {
  render: () => {
    const text = "Falta o contrato social.";
    const stepper = createStepper({ value: "1", orientation: "vertical" }, ["Conta", "Plano"]);
    const [loose, wrapped] = stepper.querySelectorAll("ark-step");
    loose.append(text);
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    wrapped.append(paragraph);
    return stepper;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [loose, wrapped] = canvasElement.querySelectorAll<HTMLElement>("ark-step");
    const range = document.createRange();
    range.selectNodeContents(loose.lastChild!);
    const paragraph = wrapped.querySelector("p")!.getBoundingClientRect();
    await expect(range.getClientRects()).toHaveLength(1);
    await expect(range.getBoundingClientRect().left).toBeCloseTo(paragraph.left, 0);
  }
};

// dots: só pontos; o rótulo continua no nome acessível do botão.
export const Dots = {
  render: () => createStepper({ value: "2", variant: "dots" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector<ArkStepper>("ark-stepper")!;
    await waitFor(() => expect(buttons(stepper)[2]).toHaveAccessibleName("Passo 3 de 5: VPC"));
    const indicator = buttons(stepper)[2].querySelector<HTMLElement>('[data-ark="step-indicator"]')!;
    await expect(Math.round(indicator.getBoundingClientRect().width)).toBe(10);

    // O rótulo, que em `dots` não aparece, é lido ao passar o mouse: `title` no host do passo, e não no botão, onde
    // viraria descrição e o leitor de tela leria o passo duas vezes.
    const steps = Array.from(stepper.querySelectorAll<HTMLElement>("ark-step"));
    await expect(steps.map((step) => step.title)).toEqual(LABELS);
    await expect(buttons(stepper)[2]).not.toHaveAttribute("title");
    await expect(buttons(stepper)[2]).toHaveAccessibleDescription("");
    steps[2].setAttribute("label", "Rede");
    await waitFor(() => expect(steps[2].title).toBe("Rede"));

    // Fora de `dots` o rótulo está na tela e o title sai; um title que o app pôs no passo fica como está.
    stepper.removeAttribute("variant");
    await waitFor(() => expect(steps[0]).not.toHaveAttribute("title"));
    steps[1].title = "Zonas de disponibilidade";
    stepper.setAttribute("variant", "dots");
    await waitFor(() => expect(steps[0].title).toBe(LABELS[0]));
    await expect(steps[1].title).toBe("Zonas de disponibilidade");
  }
};

export const TestHooks = {
  render: () => {
    const stepper = createStepper({ value: "0", controls: "", testid: "licao" });
    stepper.querySelector("ark-step")!.setAttribute("testid", "passo");
    return stepper;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stepper = canvasElement.querySelector("ark-stepper")!;
    await expect(stepper).toHaveAttribute("data-ark", "stepper");
    await expect(stepper).toHaveAttribute("data-testid", "licao");
    await waitFor(() => expect(stepper.querySelector('[data-ark="stepper-next"]')).not.toBeNull());
    await expect(stepper.querySelector('[data-ark="stepper-previous"]')).not.toBeNull();
    const step = stepper.querySelector("ark-step")!;
    await expect(step).toHaveAttribute("data-ark", "step");
    await expect(step).toHaveAttribute("data-testid", "passo");
    await expect(step.querySelector('[data-ark="step-button"]')).not.toBeNull();
    await expect(step.querySelector('[data-ark="step-indicator"]')).not.toBeNull();
  }
};
