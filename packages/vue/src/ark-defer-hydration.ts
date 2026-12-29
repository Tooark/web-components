import { defineComponent, provide } from "vue";
import { deferHydrationKey } from "./register-elements.js";

/**
 * Faz os wrappers de dentro esperarem a hidratação do Vue, também num trecho que hidrata depois do resto da página
 * (componente assíncrono, `<Suspense>` interno, `hydrate-on-*`). Sem ele, um wrapper com conteúdo no slot perde partes
 * num trecho desses.
 */
export const ArkDeferHydration = defineComponent({
  name: "ArkDeferHydration",
  setup(_, { slots }) {
    provide(deferHydrationKey, true);
    return () => slots.default?.();
  }
});
