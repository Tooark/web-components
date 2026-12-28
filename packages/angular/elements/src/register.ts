import { ApplicationRef, afterEveryRender, ElementRef, inject, NgZone } from "@angular/core";
import { type ArkElementClass, registerTooarkElements } from "@tooark/web-components";

// Registro dos wrappers desta entrada: cada um define só o próprio elemento (e o que ele cria por dentro). A entrada
// principal (`@tooark/angular`) injeta aqui o registro de todos, que os wrappers fazem desde sempre: com ela importada,
// o primeiro wrapper registra todos os elementos, e uma tag crua na mesma página continua funcionando.

let registerAll: (() => void) | null = null;
let allRegistered = false;

/** A espera pela hidratação da página: uma só, começada pelo primeiro wrapper que veio do servidor. */
let hydration: Promise<void> | null = null;
let isHydrated = false;

/** Teto da espera em ms: uma rota que demora não deixa parado o que já está na tela. */
const HYDRATION_LIMIT = 1000;

/** Uso interno da entrada principal: com ele, os wrappers registram todos os elementos. */
export function setTooarkRegisterAll(register: () => void): void {
  registerAll = register;
}

/** Os elementos com conteúdo do app que ainda falta hidratar: o Angular tira o `ngh` de cada componente ao assumi-lo. */
function contentToHydrate(): Element[] {
  return [...document.querySelectorAll("[ngh] *")].filter(
    (element) => /^ark-(?!.*-wrapper$)/.test(element.localName) && element.firstChild
  );
}

// A página do servidor hidrata em partes: primeiro o componente raiz, depois a rota. O registro espera as duas, até o app
// ficar estável ou o teto acabar. Um `@defer` que hidrata mais tarde e uma rota lenta ficam de fora: lá o Angular vai
// encontrar os elementos montados, com nós que ele não espera, e pararia com o NG0500 ou, em produção, deixaria o conteúdo
// sem clique. O componente de cada um é refeito no cliente se chega como o servidor o mandaria com `ngSkipHydration`: com
// esse atributo e sem o `ngh`.
function waitForHydration(app: ApplicationRef): Promise<void> {
  return new Promise((resolve) => {
    const finish = (): void => {
      if (isHydrated) return;
      isHydrated = true;
      clearTimeout(limit);
      rendered.destroy();
      for (const element of contentToHydrate()) {
        const component = element.closest("[ngh], [ngSkipHydration]");
        component?.setAttribute("ngSkipHydration", "");
        component?.removeAttribute("ngh");
      }
      resolve();
    };
    const limit = setTimeout(finish, HYDRATION_LIMIT);
    const check = (): void => {
      if (contentToHydrate().length === 0) finish();
    };
    const rendered = afterEveryRender({ read: check }, { injector: app.injector });
    app.whenStable().then(finish);
  });
}

/**
 * Registra os elementos de um wrapper. Chamado no construtor (e não no top-level do módulo), para importar o pacote
 * não ter efeito colateral e para funcionar em SSR, onde não há `customElements`. Numa página que veio do servidor o
 * registro espera a hidratação: antes dela, os nós que o elemento cria apareceriam no meio do HTML que o Angular ainda
 * está conferindo.
 */
export function ensureTooarkElementsRegistered(...elements: ArkElementClass[]): void {
  if (typeof window === "undefined" || typeof customElements === "undefined") return;
  const isDone = (): boolean =>
    registerAll ? allRegistered : elements.every((element) => customElements.get(element.tagName));
  if (isDone()) return;
  const register = (): void => {
    if (isDone()) return;
    if (registerAll) registerAll();
    else registerTooarkElements(...elements);
    allRegistered = registerAll !== null;
  };
  const app = inject(ApplicationRef);
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  // Fora da zona do Angular: com o zone.js, os temporizadores e os ouvintes internos dos elementos disparariam detecções
  // de mudança, e uma agenda na tela não deixaria o app estabilizar.
  inject(NgZone).runOutsideAngular(() => {
    // Um wrapper criado no cliente nasce vazio; o que veio do servidor já traz o elemento dentro.
    if (!isHydrated && (host.firstChild || contentToHydrate().length > 0)) hydration ??= waitForHydration(app);
    if (hydration && !isHydrated) hydration.then(register);
    else register();
  });
}
