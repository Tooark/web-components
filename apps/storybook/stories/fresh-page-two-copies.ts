import { ArkCommandPalette, type ArkElementClass, registerTooarkElements } from "@tooark/web-components";

// Executado dentro da página nova (fresh-page.ts), que não tem elemento registrado: os itens da paleta são da segunda
// cópia do módulo (o `?second` no endereço faz o navegador avaliá-lo de novo), e a paleta é da primeira.
const [SecondItem] = Object.values(
  import.meta.glob<ArkElementClass>("../../../packages/web-components/src/components/ark-command-item.ts", {
    query: "?second",
    import: "ArkCommandItem",
    eager: true
  })
);

registerTooarkElements(SecondItem);
registerTooarkElements(ArkCommandPalette);
