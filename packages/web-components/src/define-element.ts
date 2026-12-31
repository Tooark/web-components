import type { ArkElementClass } from "./register-elements";
import { VERSION } from "./version";

// `defer-hydration`: com esse atributo no host, o elemento não cria nada e espera. Quem o põe é o servidor, num trecho
// da página que o framework só vai conferir depois de os elementos estarem registrados (um <Suspense>, um componente
// assíncrono): sem ele o elemento criaria os próprios nós antes, e o framework jogaria fora o HTML que não esperava.
// Tirado o atributo, o elemento se monta na hora. O nome é o do protocolo da comunidade de Web Components.

/** Atributo que faz o elemento esperar o framework. */
const DEFER = "defer-hydration";

/** Elementos que já se montaram uma vez: o atributo não vale mais para eles. */
const started = new WeakSet<HTMLElement>();

const isWaiting = (host: HTMLElement): boolean => !started.has(host) && host.hasAttribute(DEFER);

/** Os avisos do navegador que um elemento do pacote usa. */
type Lifecycle = {
  connectedCallback?(): void;
  disconnectedCallback?(): void;
  attributeChangedCallback?(name: string, oldValue: string | null, newValue: string | null): void;
  formDisabledCallback?(disabled: boolean): void;
};

/** Os avisos da classe, com a espera na frente. */
function waitFirst(own: Lifecycle, observed: string[]): Lifecycle & ThisType<HTMLElement> {
  // As funções ficam guardadas aqui: a classe recebe por cima delas as que esta função devolve.
  const { connectedCallback, disconnectedCallback, attributeChangedCallback, formDisabledCallback } = own;
  return {
    connectedCallback() {
      if (isWaiting(this)) return;
      started.add(this);
      connectedCallback?.call(this);
    },
    disconnectedCallback() {
      if (started.has(this)) disconnectedCallback?.call(this);
    },
    formDisabledCallback(disabled) {
      if (!isWaiting(this)) formDisabledCallback?.call(this, disabled);
    },
    attributeChangedCallback(name, oldValue, newValue) {
      if (isWaiting(this)) return;
      if (name !== DEFER) {
        attributeChangedCallback?.call(this, name, oldValue, newValue);
        return;
      }
      if (started.has(this)) return;
      // A espera acabou: o elemento recebe o que perdeu, na ordem em que o navegador avisa quem acaba de ser registrado.
      for (const { name: attribute, value } of [...this.attributes]) {
        if (observed.includes(attribute)) attributeChangedCallback?.call(this, attribute, null, value);
      }
      if (!this.isConnected) return;
      started.add(this);
      connectedCallback?.call(this);
      if (this.matches(":disabled")) formDisabledCallback?.call(this, true);
    }
  };
}

/** Chave, em cada classe registrada, da versão do pacote que a registrou. */
const VERSION_KEY = Symbol.for("tooark.version");

let warned = false;

/**
 * A tag já é de `owner`. Sendo de outra versão do pacote, avisa no console, uma vez: o elemento é o dela, sem o que
 * esta traz de novo, e a folha de estilo pode ser a de uma das duas. Duas cópias da mesma versão (a ESM e a CJS)
 * convivem, e uma subclasse do app é escolha dele.
 */
function checkOwner(element: ArkElementClass, owner: CustomElementConstructor): void {
  if (warned || owner === element || owner.prototype instanceof element) return;
  const version = (owner as { [VERSION_KEY]?: string })[VERSION_KEY];
  if (version === VERSION) return;
  warned = true;
  const other = version ? `version ${version}` : "a version before 1.15.0, or a class of your app,";
  console.warn(
    `[${element.tagName}] the page also has @tooark/web-components ${VERSION}, but ${other} defined this tag first. ` +
      "Keep a single version of the @tooark packages."
  );
}

/** Define a tag da classe, se ela ainda não existe, com o suporte a `defer-hydration`. */
export function defineElement(element: ArkElementClass): void {
  const owner = customElements.get(element.tagName);
  if (owner) {
    checkOwner(element, owner);
    return;
  }
  const prototype = element.prototype as Lifecycle;
  const { observedAttributes = [] } = element as { observedAttributes?: string[] };
  // O navegador lê os callbacks e a lista de atributos uma vez só, no `define`. A classe volta em seguida ao que era: a
  // lista continua só com os atributos dela, e uma subclasse que chama `super` não passa pela espera.
  const restore = [
    override(prototype, waitFirst(prototype, observedAttributes)),
    override(element, { observedAttributes: [...observedAttributes, DEFER] })
  ];
  try {
    customElements.define(element.tagName, element);
    Object.defineProperty(element, VERSION_KEY, { configurable: true, value: VERSION });
  } finally {
    for (const undo of restore) undo();
  }
}

/** Troca propriedades de um objeto e devolve a função que desfaz a troca. */
function override(target: object, values: object): () => void {
  const before = Object.keys(values).map((name) => [name, Object.getOwnPropertyDescriptor(target, name)] as const);
  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(target, name, { configurable: true, writable: true, value });
  }
  return () => {
    for (const [name, descriptor] of before) {
      if (descriptor) Object.defineProperty(target, name, descriptor);
      else delete (target as Record<string, unknown>)[name];
    }
  };
}
