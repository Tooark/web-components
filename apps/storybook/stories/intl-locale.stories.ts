import { setArkLocale } from "@tooark/core";
import { expect, waitFor } from "storybook/test";
import { controlClock } from "./clock";

// Três componentes escrevem número, data ou tempo pelo `Intl`, que lança com o sublinhado de `pt_BR`, a forma em que muito
// servidor manda o idioma. A tabela de strings aceita essa tag, e eles também: o texto sai no idioma dela, ou em inglês
// quando a tag é desconhecida ou malformada, sem erro nenhum.
const meta = {
  title: "Core/Intl Locale",
  // Só teste: roda na suíte, mas fica fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"],
  // Tags que não são BCP 47, de propósito.
  parameters: { layout: "padded", a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } }
};

export default meta;

const PT = "Faltam 1 minuto e 30 segundos";
const EN = "1 minute and 30 seconds left";

/** Tag dada, as que o `Intl` deve usar no número (`undefined` é o navegador) e na data, e o aviso do temporizador. */
const TAGS: Array<[tag: string, number: string | undefined, date: string, left: string]> = [
  ["pt-BR", "pt-BR", "pt-BR", PT],
  ["pt_BR", "pt-BR", "pt-BR", PT],
  ["pt_BR.UTF-8", "pt", "pt", PT],
  ["en_US", "en-US", "en-US", EN],
  ["xx", "en", "en", EN],
  ["português", "en", "en", EN],
  // Sem as frases do app, `custom` põe o número no idioma do navegador, e a data e a frase em inglês.
  ["custom", undefined, "en", EN]
];

const SCENE: Array<[tag: string, attrs: Record<string, string>]> = [
  ["ark-slider", { label: "Valor", max: "2000", step: "0.5", value: "1234.5" }],
  ["ark-time", { datetime: "2026-09-15", format: "date" }],
  ["ark-timer", { duration: "91", "announce-at": "90", running: "" }]
];

export const TagsFromServers = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scene = canvasElement.firstElementChild as HTMLElement;
    const announced = (): Element | null => document.querySelector('[data-ark="announcer-polite"]');
    const errors: string[] = [];
    const onError = (event: ErrorEvent): void => {
      errors.push(event.message);
    };
    window.addEventListener("error", onError);
    const clock = controlClock();
    try {
      for (const [tag, number, date, left] of TAGS) {
        for (const where of [`lang="${tag}"`, `setArkLocale("${tag}")`]) {
          const own = where.startsWith("lang");
          setArkLocale(own ? null : tag);
          announced()?.replaceChildren();
          scene.replaceChildren(
            ...SCENE.map(([name, attrs]) => {
              const el = document.createElement(name);
              for (const [attr, value] of Object.entries(own ? { ...attrs, lang: tag } : attrs))
                el.setAttribute(attr, value);
              return el;
            })
          );
          await expect(scene.querySelector('[role="slider"]')?.getAttribute("aria-valuetext"), where).toBe(
            new Intl.NumberFormat(number).format(1234.5)
          );
          await expect(scene.querySelector("time")?.textContent, where).toBe(
            new Intl.DateTimeFormat(date, { dateStyle: "medium" }).format(new Date(2026, 8, 15))
          );
          clock.advance(1000);
          await waitFor(() => expect(announced()?.textContent, where).toBe(left));
        }
      }
      await expect(errors).toEqual([]);
    } finally {
      clock.restore();
      setArkLocale(null);
      window.removeEventListener("error", onError);
    }
  }
};
