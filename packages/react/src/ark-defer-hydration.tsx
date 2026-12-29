import React, { createContext, type PropsWithChildren } from "react";

/** Os wrappers daqui para baixo esperam o React? Lido por `useArkHost`. */
export const DeferHydration = createContext(false);

/**
 * Faz os wrappers de dentro esperarem a hidratação do React, também num trecho que hidrata depois do resto da página
 * (`<Suspense>`, `lazy`, streaming). Sem ele, um wrapper com conteúdo num trecho desses faz o React refazer o trecho.
 */
export function ArkDeferHydration({ children }: PropsWithChildren): React.JSX.Element {
  return <DeferHydration.Provider value={true}>{children}</DeferHydration.Provider>;
}
