import { type ArkLocaleSetting, getArkLocale, observeArkLocale, resolveLocale, setArkLocale } from "@tooark/core";
import * as components from "@tooark/web-components";
import { resolveWysiwygLabels } from "@tooark/wysiwyg";
import { expect, waitFor } from "storybook/test";

const meta = {
  title: "Core/I18n",
  // Verificação entre componentes, não um componente: roda na suíte, mas fica fora da barra lateral e das docs
  // (o comportamento está nos READMEs).
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Idioma das strings dos componentes. `lang` aceita `en`, `pt`, `es` e `custom` (com `locale-json`), e também a tag com região que o app já tem (`pt-BR`, `es-419`, `en-US`, com hífen ou sublinhado, em qualquer caixa): a tabela é a do idioma base. Um idioma sem tabela cai no inglês. Vale para os elementos de `@tooark/web-components` e para os do `@tooark/wysiwyg`.\n\n`setArkLocale(lang, localeJson?)` (core, reexportado pelos wrappers) define o idioma de todo componente sem `lang` próprio, e os já montados se redesenham; o `lang` do componente continua valendo sobre ele, `setArkLocale(null)` volta ao inglês e o `lang` do `<html>` nunca é lido. Sem a chamada nada muda."
      }
    }
  }
};

export default meta;

export const RegionTags = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "16px";

    for (const lang of ["pt-BR", "es-419", "en-US"]) {
      const pagination = document.createElement("ark-pagination");
      pagination.setAttribute("lang", lang);
      pagination.setAttribute("total", "120");
      pagination.setAttribute("page", "2");
      pagination.dataset.lang = lang;
      wrap.appendChild(pagination);
    }

    const editor = document.createElement("ark-wysiwyg-editor");
    editor.setAttribute("lang", "pt-BR");
    editor.setAttribute("toolbar", "marks");
    editor.setAttribute("aria-label", "Texto");
    wrap.appendChild(editor);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // A tabela é a do idioma base, com hífen ou sublinhado, em qualquer caixa.
    await expect(resolveLocale("pt-BR").close).toBe("Fechar");
    await expect(resolveLocale("pt_br").close).toBe("Fechar");
    await expect(resolveLocale("PT").close).toBe("Fechar");
    await expect(resolveLocale("es-419").close).toBe("Cerrar");
    await expect(resolveLocale("en-US").close).toBe("Close");
    // Sem tabela para o idioma, ou sem idioma, fica o inglês; um nome de membro do Object também.
    await expect(resolveLocale("fr-FR").close).toBe("Close");
    await expect(resolveLocale(undefined).close).toBe("Close");
    await expect(resolveLocale("").close).toBe("Close");
    await expect(resolveLocale("constructor").close).toBe("Close");
    // custom continua mesclando o JSON sobre o inglês.
    await expect(resolveLocale("custom", { close: "Sair" }).close).toBe("Sair");
    await expect(resolveLocale("custom", { close: "Sair" }).copy).toBe("Copy");

    await expect(resolveWysiwygLabels("pt-BR").bold).toBe("Negrito");
    await expect(resolveWysiwygLabels("es_MX").bold).toBe("Negrita");
    await expect(resolveWysiwygLabels("de").bold).toBe("Bold");
    await expect(resolveWysiwygLabels("pt-BR", { bold: "N" }).bold).toBe("N");

    const previous = (lang: string) =>
      canvasElement.querySelector(`ark-pagination[data-lang="${lang}"] [data-ark="pagination-previous"]`);
    await expect(previous("pt-BR")).toHaveAttribute("aria-label", "Página anterior");
    await expect(previous("es-419")).toHaveAttribute("aria-label", resolveLocale("es").previousPage);
    await expect(previous("en-US")).toHaveAttribute("aria-label", "Previous page");

    await waitFor(() =>
      expect(canvasElement.querySelector('ark-wysiwyg-editor button[aria-label="Negrito"]')).not.toBeNull()
    );
  }
};

/** Atributos e filhos que fazem cada elemento mostrar strings do idioma (sem eles alguns não mostram nenhuma). */
const SETUP: Record<string, { attrs?: Record<string, string>; children?: () => Node[] }> = {
  "ark-alert": { attrs: { dismissible: "", heading: "Aviso" } },
  "ark-badge": { attrs: { removable: "" }, children: () => [document.createTextNode("Tag")] },
  // O nome do botão de copiar do cabeçalho.
  "ark-code-block": { attrs: { copy: "", code: "a" } },
  "ark-combobox": { attrs: { clearable: "", value: "a", options: '[{"value":"a","label":"A"}]' } },
  "ark-datepicker": { attrs: { input: "", value: "2026-09-15" } },
  // Os nomes das alças de um intervalo e os números (1,500 / 1.500) mudam de idioma.
  "ark-slider": { attrs: { range: "", label: "Preço", min: "0", max: "5000", value: "1500,3000", "show-value": "" } },
  // O item não tem strings: a data relativa do ark-time dele é que muda de idioma.
  "ark-timeline-item": { attrs: { heading: "Evento", datetime: "2026-01-15", "time-format": "relative" } },
  "ark-dialog": { attrs: { label: "Título" } },
  "ark-drawer": { attrs: { label: "Título" } },
  "ark-input": { attrs: { type: "password", reveal: "", label: "Senha" } },
  "ark-nav": { attrs: { collapsible: "rail" } },
  "ark-pagination": { attrs: { total: "50", page: "2" } },
  "ark-scheduler": { attrs: { date: "2026-09-15" } },
  "ark-calendar": { attrs: { value: "2026-09-15" } },
  "ark-split-pane": { children: () => [document.createElement("div"), document.createElement("div")] },
  "ark-tab": { attrs: { closable: "", dirty: "", value: "a" } },
  "ark-time": { attrs: { datetime: new Date(Date.now() - 2 * 3600000).toISOString() } },
  "ark-tabs": {
    attrs: { variant: "editor" },
    children: () => {
      const tab = document.createElement("ark-tab");
      tab.setAttribute("value", "a");
      tab.setAttribute("closable", "");
      tab.textContent = "a.json";
      return [tab];
    }
  }
};

/** Textos que o usuário ou um leitor de tela recebem; ids gerados e o próprio `lang` ficam de fora. */
function signature(root: Element): string {
  const parts = [root.textContent?.replace(/\s+/g, " ").trim() ?? ""];
  for (const el of [root, ...Array.from(root.querySelectorAll("*"))]) {
    for (const name of ["aria-label", "placeholder", "title", "aria-roledescription", "aria-valuetext"]) {
      const value = el.getAttribute(name);
      if (value) parts.push(`${name}=${value}`);
    }
  }
  return parts.join(" | ");
}

/** Toda tag de `@tooark/web-components` que observa `lang`: a lista sai do pacote, não de uma cópia à mão. */
function langTags(): string[] {
  return (Object.values(components) as unknown[])
    .filter(
      (value): value is typeof HTMLElement & { tagName: string; observedAttributes: string[] } =>
        typeof value === "function" &&
        typeof (value as { tagName?: unknown }).tagName === "string" &&
        Array.isArray((value as { observedAttributes?: unknown }).observedAttributes) &&
        (value as unknown as { observedAttributes: string[] }).observedAttributes.includes("lang")
    )
    .map((value) => value.tagName)
    .sort();
}

function createWithSetup(tag: string, lang: string | null): HTMLElement {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(SETUP[tag]?.attrs ?? {})) el.setAttribute(name, value);
  if (lang) el.setAttribute("lang", lang);
  for (const child of SETUP[tag]?.children?.() ?? []) el.appendChild(child);
  return el;
}

function addToast(toaster: Element): void {
  (toaster as HTMLElement & { toast(options: { title: string; duration: number }): string }).toast({
    title: "Salvo",
    duration: 600000
  });
}

export const DefaultLocale = {
  parameters: {
    docs: {
      description: {
        story:
          '`setArkLocale("pt")` muda as strings de todo componente sem `lang`, já montado ou não, para as mesmas de `lang="pt"`; `setArkLocale(null)` devolve o inglês. A story percorre cada tag que observa `lang`.'
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "12px";
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tags = langTags();
    // As 21 tags com strings; uma nova que observe `lang` entra aqui sozinha.
    await expect(tags.length).toBeGreaterThanOrEqual(21);
    const problems: string[] = [];
    // Erro lançado num callback do elemento (redesenho na troca ou na volta ao DOM) não chega ao try: vem por aqui.
    const onError = (event: ErrorEvent): void => {
      problems.push(`erro: ${event.message}`);
    };
    window.addEventListener("error", onError);
    try {
      for (const tag of tags) {
        const follower = createWithSetup(tag, null);
        const own = createWithSetup(tag, "pt");
        canvasElement.append(follower, own);
        if (tag === "ark-toaster") {
          follower.setAttribute("close-button", "");
          own.setAttribute("close-button", "");
          addToast(follower);
          addToast(own);
        }
        const english = signature(follower);
        setArkLocale("pt");
        const following = signature(follower);
        if (following !== signature(own)) problems.push(`${tag}: com setArkLocale("pt") difere de lang="pt"`);
        if (following === english) problems.push(`${tag}: nenhuma string mudou`);
        setArkLocale(null);
        if (signature(follower) !== english) problems.push(`${tag}: setArkLocale(null) não devolveu o inglês`);

        // Fora do DOM durante a troca (KeepAlive, nó movido): ao voltar redesenha com o idioma novo, antes de o
        // connectedCallback recriar os próprios observers, sem erro.
        follower.remove();
        setArkLocale("pt");
        try {
          canvasElement.insertBefore(follower, own);
          if (signature(follower) !== signature(own)) problems.push(`${tag}: voltou ao DOM sem o idioma novo`);
        } catch (error) {
          problems.push(`${tag}: erro ao voltar ao DOM (${String(error)})`);
        }
        setArkLocale(null);
        follower.remove();
        own.remove();
      }
    } finally {
      setArkLocale(null);
      window.removeEventListener("error", onError);
    }
    await expect(problems).toEqual([]);
  }
};

// `locale-json` vale por cima de qualquer idioma, não só de `custom`: com um `lang` real (o host fica com uma tag BCP 47
// válida) as strings do JSON trocam as da tabela chave a chave; sem `lang`, por cima do padrão de `setArkLocale()`.
// Chave desconhecida, texto vazio e JSON inválido são ignorados (antes o JSON inválido com `custom` lançava).
export const LocaleJsonOverAnyLanguage = {
  // Um dos casos usa `lang="custom"`, que não é um idioma.
  parameters: { a11y: { config: { rules: [{ id: "valid-lang", enabled: false }] } } },
  render: () => {
    const wrap = document.createElement("div");
    const make = (role: string, attrs: Record<string, string>) => {
      const el = document.createElement("ark-spinner");
      el.dataset.role = role;
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      wrap.append(el);
    };
    make("pt", { lang: "pt", "locale-json": '{"loading":"Aguarde, por favor"}' });
    make("region", { lang: "pt-BR", "locale-json": '{"bogus":1,"loading":"","close":42}' });
    make("own", { "locale-json": '{"loading":"Já vai"}' });
    make("plain", {});
    make("broken", { lang: "custom", "locale-json": "{nope" });
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const label = (role: string) =>
      (canvasElement.querySelector(`ark-spinner[data-role="${role}"]`) as HTMLElement).getAttribute("aria-label");
    try {
      await expect(label("pt")).toBe("Aguarde, por favor");
      await expect(label("region")).toBe(resolveLocale("pt").loading);
      await expect(label("own")).toBe("Já vai");
      await expect(label("broken")).toBe("Loading");
      // Sem `lang`: o JSON do elemento fica por cima do padrão, e o do padrão por cima da tabela.
      setArkLocale("es", { loading: "Un momento" });
      await expect(label("plain")).toBe("Un momento");
      await expect(label("own")).toBe("Já vai");
      await expect(label("pt")).toBe("Aguarde, por favor");

      // Direto na função: chave a chave, só as chaves e os formatos que o inglês conhece.
      const pt = resolveLocale("pt");
      const mixed = resolveLocale("pt", { close: "Sair" });
      await expect(mixed.close).toBe("Sair");
      await expect(mixed.loading).toBe(pt.loading);
      await expect(resolveLocale("es", '{"months":["a","b","c","d","e","f","g","h","i","j","k","l"]}').months[0]).toBe(
        "a"
      );
      await expect(resolveLocale("en", { months: "x" } as never).months).toEqual(resolveLocale("en").months);
      await expect(resolveLocale("pt", "[1,2]").close).toBe(pt.close);
    } finally {
      setArkLocale(null);
    }
  }
};

export const DefaultLocaleRules = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "12px";
    const plain = document.createElement("ark-spinner");
    plain.dataset.role = "plain";
    const spanish = document.createElement("ark-spinner");
    spanish.setAttribute("lang", "es");
    spanish.dataset.role = "spanish";
    const picker = document.createElement("ark-datepicker");
    picker.setAttribute("input", "");
    picker.setAttribute("mode", "date");
    const editor = document.createElement("ark-wysiwyg-editor");
    editor.setAttribute("toolbar", "marks");
    editor.setAttribute("aria-label", "Texto");
    const own = document.createElement("ark-wysiwyg-editor");
    own.setAttribute("toolbar", "marks");
    own.setAttribute("aria-label", "Notas");
    own.setAttribute("locale-json", '{"bold":"N"}');
    wrap.append(plain, spanish, picker, editor, own);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const spinner = (role: string): HTMLElement =>
      canvasElement.querySelector(`ark-spinner[data-role="${role}"]`) as HTMLElement;
    const label = (role: string): string | null => spinner(role)?.getAttribute("aria-label") ?? null;
    const [editor, own] = Array.from(canvasElement.querySelectorAll("ark-wysiwyg-editor"));
    const button = (host: Element, name: string): Element | null => host.querySelector(`button[aria-label="${name}"]`);
    const field = canvasElement.querySelector("ark-datepicker ark-input") as HTMLElement;
    const seen: ArkLocaleSetting[] = [];
    const stop = observeArkLocale((setting) => seen.push(setting));

    try {
      await expect(getArkLocale()).toEqual({ lang: "en" });
      await waitFor(() => expect(button(editor, "Bold")).not.toBeNull());
      await expect(label("plain")).toBe("Loading");
      await expect(field).toHaveAttribute("placeholder", "mm/dd/yyyy");

      // A tag fica como foi dada (`pt-BR`, para quem formata com Intl); as tabelas usam o idioma base.
      setArkLocale("pt-BR");
      await expect(getArkLocale()).toEqual({ lang: "pt-BR" });
      await expect(seen).toEqual([{ lang: "pt-BR" }]);
      await expect(resolveLocale(undefined).loading).toBe(resolveLocale("pt").loading);
      await expect(label("plain")).toBe(resolveLocale("pt").loading);
      // O `lang` próprio vence o padrão.
      await expect(label("spanish")).toBe(resolveLocale("es").loading);
      await expect(field).toHaveAttribute("placeholder", "dd/mm/yyyy");
      // O wysiwyg (que não depende do core) segue o mesmo padrão; o locale-json do elemento fica por cima.
      await waitFor(() => expect(button(editor, "Negrito")).not.toBeNull());
      await waitFor(() => expect(button(own, "N")).not.toBeNull());
      await expect(button(own, "Itálico")).not.toBeNull();

      // A mesma chamada de novo não avisa ninguém.
      setArkLocale("pt-BR");
      await expect(seen.length).toBe(1);

      // `navigator.language` num navegador dos Estados Unidos: o campo segue em mês/dia, também com sublinhado na tag.
      for (const [lang, order] of [
        ["en-US", "mm/dd/yyyy"],
        ["en_US", "mm/dd/yyyy"],
        ["en-GB", "dd/mm/yyyy"]
      ]) {
        setArkLocale(lang);
        await expect({ lang, order: field.getAttribute("placeholder") }).toEqual({ lang, order });
      }

      // Fora do DOM durante a troca: redesenha ao voltar.
      const plain = canvasElement.querySelector('ark-spinner[data-role="plain"]') as HTMLElement;
      const parent = plain.parentElement as HTMLElement;
      plain.remove();
      setArkLocale("es");
      await expect(label("plain")).toBeNull();
      parent.prepend(plain);
      await expect(label("plain")).toBe(resolveLocale("es").loading);

      // custom com as strings do app; trocar só as strings também redesenha.
      setArkLocale("custom", { loading: "Aguarde" });
      await expect(label("plain")).toBe("Aguarde");
      setArkLocale("custom", '{"loading":"Espere"}');
      await expect(label("plain")).toBe("Espere");
      await expect(label("spanish")).toBe(resolveLocale("es").loading);
      // JSON inválido falha na chamada, sem mudar o padrão.
      await expect(() => setArkLocale("custom", "{nope")).toThrow();
      await expect(() => setArkLocale("custom", "[1]")).toThrow("setArkLocale: localeJson must be a JSON object");
      await expect(getArkLocale()).toEqual({ lang: "custom", localeJson: { loading: "Espere" } });

      setArkLocale(null);
      await expect(getArkLocale()).toEqual({ lang: "en" });
      await expect(label("plain")).toBe("Loading");
      await expect(field).toHaveAttribute("placeholder", "mm/dd/yyyy");
      await waitFor(() => expect(button(editor, "Bold")).not.toBeNull());

      // Depois de parar de observar, nada mais chega.
      const before = seen.length;
      stop();
      setArkLocale("pt");
      await expect(seen.length).toBe(before);
    } finally {
      stop();
      setArkLocale(null);
    }
  }
};

// `firstDayOfWeek` no `locale-json`, em número (a forma do tipo) ou em texto: a semana começa no dia pedido, e cada data
// fica sob o próprio dia da semana. O número era descartado, e o texto deslocava os nomes. Um valor que não é um dia da
// semana e uma lista de tamanho errado ficam de fora, e vale o do idioma.
export const FirstDayOfWeek = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-start gap-4";
    const make = (tag: string, attrs: Record<string, string>): void => {
      const el = document.createElement(tag);
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      wrap.append(el);
    };
    for (const [lang, json] of [
      ["pt", '{"firstDayOfWeek":1}'],
      ["en", '{"firstDayOfWeek":"1"}'],
      ["es", '{"firstDayOfWeek":0}'],
      ["pt", '{"firstDayOfWeek":"-700"}'],
      ["pt", '{"firstDayOfWeek":"14","months":["Jan"]}']
    ]) {
      make("ark-calendar", { lang, "locale-json": json, value: "2026-12-15" });
      make("ark-scheduler", { lang, "locale-json": json, view: "month", date: "2026-12-15" });
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const firstDays = [1, 1, 0, 0, 0];
    for (const tag of ["ark-calendar", "ark-scheduler"]) {
      for (const [index, host] of Array.from(canvasElement.querySelectorAll<HTMLElement>(tag)).entries()) {
        const names = resolveLocale(host.getAttribute("lang")).weekdays;
        const header = Array.from(host.querySelectorAll<HTMLElement>("[title]"))
          .map((cell) => cell.title)
          .filter((title) => names.includes(title));
        const label = `${host.localName} ${host.getAttribute("locale-json")}`;
        await expect(header, label).toEqual(names.map((_, day) => names[(firstDays[index] + day) % 7]));
        // Os 31 dias, cada um na coluna do nome dele.
        const days = Array.from(host.querySelectorAll<HTMLElement>('[data-date^="2026-12-"]'));
        await expect(days, label).toHaveLength(31);
        for (const day of days) {
          const column = Array.from((day.parentElement as HTMLElement).children).indexOf(day) % 7;
          const [year, month, date] = (day.dataset.date ?? "").split("-").map(Number);
          await expect(header[column], `${label} ${day.dataset.date}`).toBe(
            names[new Date(year, month - 1, date).getDay()]
          );
        }
      }
    }

    const first = (value: unknown): number =>
      resolveLocale("es", { firstDayOfWeek: value } as unknown as Parameters<typeof resolveLocale>[1]).firstDayOfWeek;
    for (const [value, expected] of [
      [0, 0],
      [6, 6],
      ["6", 6],
      [" 3 ", 3],
      [7, 1],
      [-1, 1],
      [1.5, 1],
      ["abc", 1],
      ["", 1],
      [true, 1],
      [null, 1]
    ]) {
      await expect(first(value), JSON.stringify(value)).toBe(expected);
    }
    await expect(resolveLocale("pt", '{"weekdays":["Dom"]}').weekdays).toHaveLength(7);
    try {
      setArkLocale("pt", { firstDayOfWeek: 1 });
      await expect(resolveLocale(undefined).firstDayOfWeek).toBe(1);
    } finally {
      setArkLocale(null);
    }
  }
};
