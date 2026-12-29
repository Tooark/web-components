// Estado inicial e `reset` dos controles de formulário que guardam o próprio `value` ou `checked`.
//
// O que o app grava depois do `reset`: o controle só responde ao evento num `setTimeout`, para saber se alguém o cancelou,
// e até lá o app já pode ter gravado o próximo registro (`form.reset()` e os valores novos na mesma função). Num campo
// nativo eles ficam. Aqui cada `reset` e cada gravação recebem um passo do mesmo relógio, e o que foi gravado depois do
// começo do `reset` não volta ao inicial. O começo é ouvido na raiz, na captura: um listener do app registrado antes do
// controle (o `(reset)` do Vue e do Angular) também grava valores que ficam.
//
// O estado inicial: o Angular insere o elemento vazio e grava os atributos depois, na mesma tarefa ou, numa rota, na
// seguinte. A leitura feita ao entrar na página se repete no fim do código em andamento e, num controle ainda sem `name`,
// quando o `name` chega. Uma propriedade gravada ou uma escolha da pessoa já é o estado atual, e não o inicial: a leitura
// marcada é feita antes dela, como num campo nativo, em que `checked` e o atributo são coisas distintas.

/** Atributos de estado, que um `reset` devolve ao inicial. */
const STATE_ATTRS = ["value", "checked", "indeterminate"];

/** Leitura do estado inicial de um controle. */
type InitialRead = {
  /** Guarda como inicial o que está nos atributos agora. */
  read: () => void;
  /** Se há uma leitura marcada para o fim do código em andamento. */
  due: boolean;
};

/** Passo atual do relógio: cresce a cada `reset` começado e a cada gravação. */
let clock = 0;
/** Se as gravações em andamento contam: as do próprio componente não contam (withoutNoting). */
let noting = true;
/** Raízes (documento ou shadow root) já ouvidas. */
const roots = new WeakSet<Node>();
/** Passo em que cada `reset` começou. */
const resets = new WeakMap<Event, number>();
/** Passo da última gravação de cada atributo de estado, por controle. */
const writes = new WeakMap<Element, Map<string, number>>();
/** Controles que já entraram na página, com a leitura do estado inicial; `null` quando não há mais o que reler. */
const initialReads = new WeakMap<Element, InitialRead | null>();

/** Anota o começo de cada `reset` da raiz do controle. Chamar no connectedCallback; a raiz é ouvida uma vez só. */
export function listenToResets(host: Element): void {
  const root = host.getRootNode();
  if (roots.has(root)) return;
  roots.add(root);
  root.addEventListener("reset", (event) => resets.set(event, ++clock), true);
}

/**
 * Chamar no connectedCallback, depois da primeira leitura do estado inicial: `read` a refaz quando os atributos gravados
 * logo depois da inserção já chegaram. Só a primeira entrada na página conta.
 */
export function trackInitialState(host: Element, read: () => void): void {
  listenToResets(host);
  if (initialReads.has(host)) return;
  const initial = { read, due: false };
  initialReads.set(host, initial);
  scheduleRead(host, initial);
}

function scheduleRead(host: Element, initial: InitialRead): void {
  if (initial.due) return;
  initial.due = true;
  queueMicrotask(() => {
    if (!initial.due) return;
    initial.due = false;
    // Sem `name`, os atributos ainda podem chegar em outra tarefa, junto com ele.
    if (host.hasAttribute("name")) initialReads.set(host, null);
    initial.read();
  });
}

/** Encerra a leitura do estado inicial; a que estiver marcada é feita agora. Chamar antes de uma gravação do componente. */
export function settleInitialState(host: Element): void {
  const initial = initialReads.get(host);
  if (!initial) return;
  initialReads.set(host, null);
  if (!initial.due) return;
  initial.due = false;
  initial.read();
}

/** Chamar no attributeChangedCallback com o nome do atributo. */
export function noteAttributeWrite(host: Element, name: string): void {
  if (name === "name") {
    const initial = initialReads.get(host);
    if (initial) scheduleRead(host, initial);
  }
  if (!noting || !STATE_ATTRS.includes(name)) return;
  const steps = writes.get(host) ?? new Map<string, number>();
  steps.set(name, ++clock);
  writes.set(host, steps);
}

/**
 * Chamar no setter, antes de gravar o atributo: encerra a leitura do estado inicial e conta também a gravação que não muda
 * o atributo, que não chega ao attributeChangedCallback (marcar o que já estava marcado).
 */
export function notePropertyWrite(host: Element, name: string): void {
  settleInitialState(host);
  noteAttributeWrite(host, name);
}

/** Se o app gravou o atributo depois do começo deste `reset`: o valor dele fica, e o controle não volta ao inicial. */
export function writtenSince(event: Event, host: Element, name: string): boolean {
  const start = resets.get(event);
  return start !== undefined && (writes.get(host)?.get(name) ?? 0) > start;
}

/** Roda gravações do próprio componente (a volta ao inicial, o grupo que marca um rádio) sem que contem como do app. */
export function withoutNoting(write: () => void): void {
  const before = noting;
  noting = false;
  try {
    write();
  } finally {
    noting = before;
  }
}
