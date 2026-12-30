import type { EditorView } from "@codemirror/view";
import type { ArkKvBulkFormat, ArkKvRow, ArkKvValueField, ArkSize, ArkTheme } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

const meta = {
  title: "Core/ArkKvEditor",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Editor de pares chave/valor: linhas { id, key, value, enabled } com ativar, editar, remover e adicionar. Colunas opcionais: `types` (select do tipo do valor por linha: string, number, date, time, datetime, email, url; o campo de valor segue o tipo), `secret` (cadeado por linha: fechado, o valor vira campo de senha com o olho para revelar) e `description`. Modo em massa em `bulk-format` lines (`chave:valor` por linha, `#` desativa) ou json (array com todos os campos); `mask-secrets` esconde nele os valores secretos. Compõe ark-checkbox, ark-input, ark-select, ark-textarea e ark-button porque renderiza tudo a partir de `rows`. `change` publica as linhas a cada edição; adicionar e remover anunciam a contagem. A célula de valor é um ark-input; a propriedade `valueField` troca pelo campo que o app criar (um ark-code-editor de uma linha com `{{variavel}}`, por exemplo), exceto nas linhas secretas."
      }
    }
  },
  argTypes: withDocs("ark-kv-editor", {
    keyPlaceholder: { control: "text" },
    valuePlaceholder: { control: "text" },
    descriptionPlaceholder: { control: "text" },
    description: { control: "boolean", description: "Coluna de descrição" },
    types: { control: "text", description: "Tipos de valor da coluna de tipo, separados por vírgula; vazio esconde" },
    secret: { control: "boolean", description: "Cadeado por linha (valor mascarado quando fechado)" },
    readonly: { control: "boolean" },
    bulk: { control: "boolean" },
    bulkFormat: { control: "inline-radio", options: ["lines", "json"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    lang: { control: "inline-radio", options: ["en", "pt", "es"] },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    keyPlaceholder: "Chave",
    valuePlaceholder: "Valor",
    descriptionPlaceholder: "Descrição",
    description: false,
    types: "",
    secret: false,
    readonly: false,
    bulk: false,
    bulkFormat: "lines",
    size: "sm",
    lang: "pt",
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  keyPlaceholder: string;
  valuePlaceholder: string;
  descriptionPlaceholder: string;
  description: boolean;
  types: string;
  secret: boolean;
  readonly: boolean;
  bulk: boolean;
  bulkFormat: ArkKvBulkFormat;
  size: ArkSize;
  lang: "en" | "pt" | "es";
  theme: ArkTheme;
  testid?: string;
};

type EditorEl = HTMLElement & {
  rows: ArkKvRow[];
  bulk: boolean;
  bulkFormat: ArkKvBulkFormat;
  bulkText: string;
  types: string[];
  description: boolean;
  secret: boolean;
  add: (row?: Partial<ArkKvRow>) => ArkKvRow;
  delete: (id: string) => void;
  valueField: ArkKvValueField | null;
};

const HEADERS: ArkKvRow[] = [
  { id: "h1", key: "Content-Type", value: "application/json", enabled: true },
  { id: "h2", key: "Authorization", value: "Bearer {{token}}", enabled: true },
  { id: "h3", key: "X-Debug", value: "1", enabled: false }
];

function createEditor(args: Partial<StoryArgs>, rows: ArkKvRow[] = HEADERS): EditorEl {
  const el = document.createElement("ark-kv-editor") as EditorEl;
  if (args.keyPlaceholder) el.setAttribute("key-placeholder", args.keyPlaceholder);
  if (args.valuePlaceholder) el.setAttribute("value-placeholder", args.valuePlaceholder);
  if (args.descriptionPlaceholder) el.setAttribute("description-placeholder", args.descriptionPlaceholder);
  if (args.description) el.setAttribute("description", "");
  if (args.types) el.setAttribute("types", args.types);
  if (args.secret) el.setAttribute("secret", "");
  if (args.readonly) el.setAttribute("readonly", "");
  if (args.bulk) el.setAttribute("bulk", "");
  if (args.bulkFormat) el.setAttribute("bulk-format", args.bulkFormat);
  if (args.size) el.setAttribute("size", args.size);
  if (args.lang) el.setAttribute("lang", args.lang);
  if (args.theme) el.setAttribute("theme", args.theme);
  if (args.testid) el.setAttribute("testid", args.testid);
  el.style.width = "40rem";
  el.rows = rows.map((row) => ({ ...row }));
  return el;
}

export const Playground = {
  render: (args: StoryArgs) => createEditor(args)
};

export const Empty = {
  render: () => createEditor({ lang: "pt", size: "sm", keyPlaceholder: "Chave", valuePlaceholder: "Valor" }, [])
};

export const Readonly = {
  render: () => createEditor({ lang: "pt", size: "sm", readonly: true })
};

export const BulkMode = {
  render: () => createEditor({ lang: "pt", size: "sm", bulk: true, keyPlaceholder: "Chave", valuePlaceholder: "Valor" })
};

export const Sizes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-6";
    for (const size of ["xs", "sm", "md", "lg"] as ArkSize[])
      wrap.appendChild(createEditor({ lang: "pt", size }, HEADERS.slice(0, 2)));
    return wrap;
  }
};

const ENV_ARGS: Partial<StoryArgs> = {
  lang: "pt",
  size: "sm",
  keyPlaceholder: "Variável",
  valuePlaceholder: "Valor",
  descriptionPlaceholder: "Descrição",
  description: true,
  secret: true,
  types: "string,number,date,url"
};

const ENV_ROWS: ArkKvRow[] = [
  { id: "v1", key: "baseUrl", value: "https://api.local", enabled: true, type: "url", description: "Raiz da API" },
  { id: "v2", key: "token", value: "sk-live-9f2a", enabled: true, secret: true, description: "Não commitar" },
  { id: "v3", key: "retries", value: "3", enabled: true, type: "number" },
  { id: "v4", key: "expiresAt", value: "2026-12-31", enabled: false, type: "date" }
];

// Cabeçalhos com descrição (Postman-like): a coluna entra pelo atributo `description`.
export const WithDescription = {
  render: () =>
    createEditor(
      {
        lang: "pt",
        size: "sm",
        keyPlaceholder: "Chave",
        valuePlaceholder: "Valor",
        descriptionPlaceholder: "Descrição",
        description: true
      },
      [
        { id: "d1", key: "Content-Type", value: "application/json", enabled: true, description: "Corpo em JSON" },
        { id: "d2", key: "X-Request-Id", value: "{{uuid}}", enabled: true, description: "Correlação no log" }
      ]
    )
};

// Variáveis de ambiente: `types` dá o tipo do valor (o campo vira number, date, url...), o cadeado de `secret`
// mascara o token com o olho para revelar, e a descrição explica o uso.
export const WithTypesAndSecret = {
  render: () => {
    const el = createEditor(ENV_ARGS, ENV_ROWS);
    el.style.width = "56rem";
    return el;
  }
};

// Só o cadeado, sem tipos nem descrição: o caso de uma lista de credenciais.
export const SecretOnly = {
  render: () =>
    createEditor({ lang: "pt", size: "sm", keyPlaceholder: "Chave", valuePlaceholder: "Valor", secret: true }, [
      { id: "s1", key: "apiKey", value: "AKIA-9f2a-77c1", enabled: true, secret: true },
      { id: "s2", key: "region", value: "sa-east-1", enabled: true }
    ])
};

// Modo em massa em JSON: todos os campos viajam; JSON inválido marca o campo e não mexe nas linhas.
export const JsonBulk = {
  render: () => createEditor({ ...ENV_ARGS, bulk: true, bulkFormat: "json" }, ENV_ROWS.slice(0, 2))
};

// O app escuta change e mantém o próprio estado; aqui espelha as linhas num <pre>.
export const ControlledByApp = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    const editor = createEditor({ lang: "pt", size: "sm", keyPlaceholder: "Chave", valuePlaceholder: "Valor" });
    const pre = document.createElement("pre");
    pre.className = "rounded-lg p-3 text-xs";
    pre.style.background = "var(--ark-color-surface-muted)";
    const show = () => {
      pre.textContent = JSON.stringify(editor.rows, null, 2);
    };
    editor.addEventListener("change", show);
    show();
    wrap.append(editor, pre);
    return wrap;
  }
};

// O app devolve em `rows` as linhas de cada `change` (campo controlado): o campo em edição é o mesmo nó, com o foco, e o
// texto do modo em massa não é reescrito no meio ("a" voltava como "a:" e os dois-pontos digitados iam para o valor).
export const RowsReturnedByTheApp = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const editor = createEditor({ lang: "pt", size: "sm", keyPlaceholder: "Chave", valuePlaceholder: "Valor" });
    let transform = (rows: ArkKvRow[]): ArkKvRow[] => rows;
    editor.addEventListener("change", (event) => {
      editor.rows = transform((event as CustomEvent<{ rows: ArkKvRow[] }>).detail.rows);
    });
    editor.addEventListener("app-uppercase", () => {
      transform = (rows) => rows.map((row) => ({ ...row, key: row.key.toUpperCase() }));
    });
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-kv-editor") as EditorEl;
    const inputs = (part: string): HTMLInputElement[] =>
      Array.from(editor.querySelectorAll(`[data-ark="${part}"] input`));

    const value = inputs("kv-editor-value")[0];
    await userEvent.clear(value);
    await userEvent.type(value, "abc");
    await expect(value).toHaveFocus();
    await expect(inputs("kv-editor-value")[0]).toBe(value);
    await expect(editor.rows[0].value).toBe("abc");

    // Um app que transforma o texto também mantém o nó e o foco.
    editor.dispatchEvent(new CustomEvent("app-uppercase"));
    const key = inputs("kv-editor-key")[1];
    await userEvent.clear(key);
    await userEvent.type(key, "xy");
    await expect(key).toHaveFocus();
    await expect(key.value).toBe("XY");

    // Ordem trocada e linha removida pelo app: os nós se movem, e o da que saiu some.
    const [first, second, third] = editor.rows;
    editor.rows = [third, first];
    await expect(inputs("kv-editor-value")).toHaveLength(2);
    await expect(inputs("kv-editor-value")[1]).toBe(value);
    await expect(editor.rows.map((row) => row.id)).toEqual([third.id, first.id]);
    editor.rows = [first, second, third];
    await expect(inputs("kv-editor-key").map((el) => el.value)).toEqual([first.key, second.key, third.key]);

    // Uma linha que sai, acima ou abaixo da que a pessoa edita, não tira o foco do campo.
    const editing = inputs("kv-editor-key")[1];
    editing.focus();
    editor.rows = [first, second];
    await expect(editing).toHaveFocus();
    editor.rows = [second];
    await expect(editing).toHaveFocus();
    await expect(inputs("kv-editor-key")).toEqual([editing]);
  }
};

export const BulkTextReturnedByTheApp = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () => {
    const editor = createEditor({ lang: "pt", size: "sm" });
    editor.rows = [];
    editor.setAttribute("bulk", "");
    editor.addEventListener("change", (event) => {
      editor.rows = (event as CustomEvent<{ rows: ArkKvRow[] }>).detail.rows;
    });
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-kv-editor") as EditorEl;
    const text = editor.querySelector("textarea") as HTMLTextAreaElement;
    await userEvent.type(text, "a:1{Enter}#b:2");
    await expect(text.value).toBe("a:1\n#b:2");
    await expect(editor.rows).toMatchObject([
      { key: "a", value: "1", enabled: true },
      { key: "b", value: "2", enabled: false }
    ]);
  }
};

// O modo em massa mostra em claro os valores secretos. Ao sair dele, o texto não fica guardado no campo escondido, onde
// uma ferramenta que grava a sessão ainda o leria. O app que não quer o modo na tela esconde o botão pela marca dele.
export const BulkTextLeavesNothingBehind = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    for (const id of ["com-botao", "sem-botao"]) {
      const editor = createEditor({ lang: "pt", secret: true }, [
        { id: "s1", key: "apiKey", value: "AKIA-9f2a", enabled: true, secret: true }
      ]);
      editor.id = id;
      wrap.append(editor);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [editor, locked] = canvasElement.querySelectorAll("ark-kv-editor") as unknown as EditorEl[];
    const text = editor.querySelector("textarea") as HTMLTextAreaElement;
    const toggle = (name: string) => userEvent.click(within(editor).getByRole("button", { name }));

    await toggle("Editar em massa");
    await expect(text.value).toBe("apiKey:AKIA-9f2a");
    await userEvent.type(text, "-b");
    await toggle("Editar em tabela");
    await expect(text.value).toBe("");
    await expect(editor.rows[0]).toMatchObject({ key: "apiKey", value: "AKIA-9f2a-b", secret: true });

    // Pela propriedade também; e na volta ao modo o texto é o das linhas, sem o erro de um JSON que ficou pela metade.
    editor.bulkFormat = "json";
    editor.bulk = true;
    await userEvent.type(text, "x");
    await expect(text).toHaveAttribute("aria-invalid", "true");
    editor.bulk = false;
    await expect(text.value).toBe("");
    editor.rows = [];
    editor.bulk = true;
    await expect(text.value).toBe("[]");
    await expect(text).not.toHaveAttribute("aria-invalid", "true");

    const button = locked.querySelector('[data-ark="kv-editor-bulk-toggle"]') as HTMLElement;
    button.hidden = true;
    locked.rows = [...locked.rows, { id: "s2", key: "region", value: "sa-east-1", enabled: true }];
    locked.setAttribute("size", "sm");
    await expect(button).not.toBeVisible();
    await expect(within(locked).queryByRole("button", { name: "Editar em massa" })).toBeNull();
  }
};

/** Troca o texto inteiro de uma vez, como uma colagem ou o desfazer. */
function rewrite(field: HTMLTextAreaElement, text: string): void {
  field.value = text;
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

const SECRET_ROWS: ArkKvRow[] = [
  { id: "s1", key: "apiKey", value: "chave-9f2a", enabled: true, secret: true },
  { id: "s2", key: "region", value: "sa-east-1", enabled: true },
  { id: "s3", key: "password", value: "frase-longa", enabled: false, secret: true }
];

// `mask-secrets`: o modo em massa mostra pontos no lugar do valor secreto, e o valor segue a chave dele no que a pessoa
// fizer com o texto. Só um texto novo no lugar dos pontos o troca.
export const MaskSecrets = {
  parameters: {
    docs: {
      description: {
        story:
          "Com `mask-secrets`, o modo em massa mostra pontos no lugar dos valores secretos, no texto e em `bulkText`. Quem troca a ordem, renomeia, apaga ou desfaz não perde o segredo: ele segue a linha dele. Para mudar um, a pessoa escreve o valor novo no lugar dos pontos. `rows` e o `change` levam sempre os valores de verdade."
      }
    }
  },
  render: () => {
    const editor = createEditor({ lang: "pt", size: "sm", secret: true, bulk: true }, SECRET_ROWS);
    editor.setAttribute("mask-secrets", "");
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-kv-editor") as EditorEl & { maskSecrets: unknown };
    const text = editor.querySelector("textarea") as HTMLTextAreaElement;
    const canvas = within(editor);
    const hint = "Os valores ocultos são mantidos. Troque os pontos para mudar um.";
    const values = (): Record<string, string> =>
      Object.fromEntries(editor.rows.map((row) => [row.key, `${row.id}=${row.value}`]));
    const published: ArkKvRow[][] = [];
    editor.addEventListener("change", (event) =>
      published.push((event as CustomEvent<{ rows: ArkKvRow[] }>).detail.rows)
    );
    const start = "apiKey:••••••\nregion:sa-east-1\n#password:••••••";

    await expect(text.value).toBe(start);
    await expect(editor.bulkText).toBe(start);
    await expect(text).toHaveAccessibleDescription(hint);
    await expect(values()).toEqual({ apiKey: "s1=chave-9f2a", region: "s2=sa-east-1", password: "s3=frase-longa" });

    // Outra linha editada: os segredos ficam, e o app os recebe inteiros.
    rewrite(text, start.replace("sa-east-1", "us-east-1"));
    await expect(published.at(-1)?.map((row) => row.value)).toEqual(["chave-9f2a", "us-east-1", "frase-longa"]);

    // Apagada a primeira linha, cada chave continua com o próprio valor, e o desfazer traz o da que saiu.
    rewrite(text, "region:us-east-1\n#password:••••••");
    await expect(values()).toEqual({ region: "s2=us-east-1", password: "s3=frase-longa" });
    rewrite(text, start);
    await expect(values()).toEqual({ apiKey: "s1=chave-9f2a", region: "s2=sa-east-1", password: "s3=frase-longa" });

    // Outra ordem, uma linha nova no meio e uma chave renomeada.
    rewrite(text, "#password:••••••\nregion:sa-east-1\napiKey:••••••");
    await expect(values()).toEqual({ apiKey: "s1=chave-9f2a", region: "s2=sa-east-1", password: "s3=frase-longa" });
    rewrite(text, "#password:••••••\nzona:a\nregion:sa-east-1\napiKey:••••••");
    await expect(values()).toMatchObject({ apiKey: "s1=chave-9f2a", password: "s3=frase-longa" });
    rewrite(text, "#password:••••••\nzona:a\nregion:sa-east-1\nchave_da_api:••••••");
    await expect(values()).toMatchObject({ chave_da_api: "s1=chave-9f2a", password: "s3=frase-longa" });

    // A cópia de uma linha leva o valor, com um id próprio.
    rewrite(text, "#password:••••••\n#password:••••••\nzona:a\nregion:sa-east-1\nchave_da_api:••••••");
    const copies = editor.rows.filter((row) => row.key === "password");
    await expect(copies.map((row) => row.value)).toEqual(["frase-longa", "frase-longa"]);
    await expect(new Set(editor.rows.map((row) => row.id)).size).toBe(5);

    // Um texto no lugar dos pontos é o valor novo, que também fica escondido na volta ao modo.
    rewrite(text, "apiKey:nova-chave\npassword:");
    await expect(editor.rows.map((row) => row.value)).toEqual(["nova-chave", ""]);
    await userEvent.click(canvas.getByRole("button", { name: "Editar em tabela" }));
    await expect(text.value).toBe("");
    await expect(published.at(-1)?.map((row) => row.value)).toEqual(["nova-chave", ""]);
    await userEvent.click(canvas.getByRole("button", { name: "Editar em massa" }));
    await expect(text.value).toBe("apiKey:••••••\npassword:");

    // As linhas novas do app levam os segredos novos, com o modo aberto.
    editor.rows = [
      { id: "n1", key: "apiKey", value: "chave-do-app", enabled: true, secret: true },
      { id: "n2", key: "region", value: "eu-west-1", enabled: true }
    ];
    await expect(text.value).toBe("apiKey:••••••\nregion:eu-west-1");
    rewrite(text, "token:••••••\nregion:eu-west-1");
    await expect(values()).toEqual({ token: "n1=chave-do-app", region: "n2=eu-west-1" });

    // Em json, com os outros campos à vista.
    editor.bulkFormat = "json";
    await expect(JSON.parse(text.value)).toEqual([
      { key: "token", value: "••••••", enabled: true, secret: true },
      { key: "region", value: "eu-west-1", enabled: true }
    ]);
    rewrite(text, '[{ "key": "region", "value": "x" }, { "key": "token", "value": "••••••", "secret": true }]');
    await expect(values()).toEqual({ region: "n2=x", token: "n1=chave-do-app" });

    // Sem o que esconder não há aviso; sem o atributo, o texto mostra os valores, como sempre mostrou.
    editor.maskSecrets = false;
    await expect(editor).not.toHaveAttribute("mask-secrets");
    editor.bulkFormat = "lines";
    await expect(text.value).toBe("region:x\ntoken:chave-do-app");
    await expect(text).not.toHaveAccessibleDescription(hint);
    editor.maskSecrets = "";
    await expect(text.value).toBe("region:x\ntoken:••••••");
    await expect(text).toHaveAccessibleDescription(hint);
    editor.rows = [{ id: "n2", key: "region", value: "x", enabled: true }];
    await expect(text).not.toHaveAccessibleDescription(hint);
    editor.rows = SECRET_ROWS;
  }
};

// Linhas renderizadas do modelo; editar chave/valor, ativar, remover e adicionar emitem change com as linhas
// e anunciam a contagem; Enter no último valor adiciona; o modo em massa reflete o texto e, ao sair,
// reconstrói as linhas (ids por posição, # desativa); readonly bloqueia.
export const Editing = {
  render: () => createEditor({ lang: "pt", size: "sm", keyPlaceholder: "Chave", valuePlaceholder: "Valor" }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-kv-editor") as EditorEl;
    const events: string[] = [];
    editor.addEventListener("change", () => events.push("change"));
    editor.addEventListener("ark-add", (event) =>
      events.push(`add:${(event as CustomEvent<{ id: string }>).detail.id}`)
    );
    editor.addEventListener("ark-delete", (event) =>
      events.push(`delete:${(event as CustomEvent<{ id: string }>).detail.id}`)
    );
    const rows = () => Array.from(editor.querySelectorAll('[data-ark="kv-editor-row"]')) as HTMLElement[];
    const keyInputOf = (row: HTMLElement) => row.querySelector('[data-ark="kv-editor-key"] input') as HTMLInputElement;
    const valueInputOf = (row: HTMLElement) =>
      row.querySelector('[data-ark="kv-editor-value"] input') as HTMLInputElement;
    const announcer = () => document.querySelector('[data-ark="announcer"]')?.textContent ?? "";

    await expect(rows()).toHaveLength(3);
    await expect(canvas.getByText("3 entradas")).toBeVisible();
    await expect(keyInputOf(rows()[0]).value).toBe("Content-Type");
    await expect(valueInputOf(rows()[1]).value).toBe("Bearer {{token}}");
    await expect(canvas.getAllByRole("checkbox")[2]).toHaveAttribute("aria-checked", "false");
    await expect(rows()[2].classList.contains("ark:opacity-60")).toBe(true);

    // Editar o valor e desativar a linha.
    await userEvent.clear(valueInputOf(rows()[0]));
    await userEvent.type(valueInputOf(rows()[0]), "text/plain");
    await expect(editor.rows[0].value).toBe("text/plain");
    await userEvent.click(canvas.getAllByRole("checkbox")[0]);
    await expect(editor.rows[0].enabled).toBe(false);
    await expect(events.filter((e) => e === "change").length).toBeGreaterThan(10);

    // Remover: evento, contagem, anúncio, foco na linha seguinte.
    await userEvent.click(canvas.getAllByRole("button", { name: "Excluir linha" })[1]);
    await expect(editor.rows.map((row) => row.id)).toEqual(["h1", "h3"]);
    await expect(events).toContain("delete:h2");
    await expect(canvas.getByText("2 entradas")).toBeVisible();
    await waitFor(() => expect(announcer()).toContain("2 entradas"));
    await expect(keyInputOf(rows()[1])).toHaveFocus();

    // Adicionar pelo botão: linha vazia focada, ark-add, contagem.
    await userEvent.click(canvas.getByRole("button", { name: "Adicionar" }));
    await expect(rows()).toHaveLength(3);
    await expect(keyInputOf(rows()[2])).toHaveFocus();
    // ark-add antes do change.
    await expect(events.at(-2)).toMatch(/^add:kv-/);
    await expect(events.at(-1)).toBe("change");
    await userEvent.type(keyInputOf(rows()[2]), "Accept");
    await userEvent.type(valueInputOf(rows()[2]), "*/*{Enter}");
    await expect(rows()).toHaveLength(4);
    await expect(keyInputOf(rows()[3])).toHaveFocus();
    await expect(editor.rows[2]).toMatchObject({ key: "Accept", value: "*/*", enabled: true });

    // Modo em massa: texto com # nas desativadas; editar e sair reconstrói as linhas.
    await userEvent.click(canvas.getByRole("button", { name: "Editar em massa" }));
    await expect(editor.bulk).toBe(true);
    const textarea = canvas.getByRole("textbox", { name: "Editar em massa" }) as HTMLTextAreaElement;
    await expect(textarea).toHaveFocus();
    await expect(textarea.value).toBe("#Content-Type:text/plain\n#X-Debug:1\nAccept:*/*\n:");
    await userEvent.clear(textarea);
    await userEvent.type(textarea, "Host: api.local{Enter}# Trace:on{Enter}Semvalor");
    await expect(editor.rows).toEqual([
      { id: "h1", key: "Host", value: "api.local", enabled: true },
      { id: "h3", key: "Trace", value: "on", enabled: false },
      { id: editor.rows[2].id, key: "Semvalor", value: "", enabled: true }
    ]);
    await userEvent.click(canvas.getByRole("button", { name: "Editar em tabela" }));
    await expect(editor.bulk).toBe(false);
    await expect(rows()).toHaveLength(3);
    await expect(keyInputOf(rows()[0]).value).toBe("Host");
    await expect(canvas.getAllByRole("checkbox")[1]).toHaveAttribute("aria-checked", "false");
    await expect(events.at(-1)).toBe("change");

    // Readonly: nada editável.
    editor.setAttribute("readonly", "");
    await expect(keyInputOf(rows()[0])).toHaveAttribute("readonly");
    await expect(canvas.getAllByRole("checkbox")[0]).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Adicionar" })).toHaveAttribute("aria-disabled", "true");

    // Substituir as linhas pela propriedade renderiza de novo; vazio mostra a mensagem.
    editor.removeAttribute("readonly");
    editor.rows = [];
    await expect(rows()).toHaveLength(0);
    await expect(canvas.getAllByText("Nenhuma entrada")).toHaveLength(2);
  }
};

const JSON_ROW = '[{ "key": "k", "value": "v", "enabled": true, "type": "string", "description": "d" }]';

// Cada linha é um grupo com nome, a chave dela ou a posição: sem isso, "Excluir linha", "Segredo" e "Tipo" se repetem sem
// dizer de qual linha são. Sem placeholders do app, os campos têm nome no idioma do editor.
export const RowsHaveNames = {
  // Cena de teste: fica fora da Docs, continua na suíte e na sidebar.
  tags: ["!autodocs"],
  render: () =>
    createEditor({ lang: "pt", size: "sm", description: true, secret: true }, [
      { id: "h1", key: "Accept", value: "*/*", enabled: true },
      { id: "h2", key: "", value: "", enabled: true }
    ]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("group", { name: "Accept" });
    const second = canvas.getByRole("group", { name: "Linha 2" });
    await expect(within(first).getByRole("checkbox")).toHaveAccessibleName("Accept");
    await expect(within(second).getByRole("checkbox")).toHaveAccessibleName("Linha 2");
    await expect(within(second).getByRole("button", { name: "Excluir linha" })).toBeVisible();
    await expect(
      within(second)
        .getAllByRole("textbox")
        .map((el) => el.getAttribute("aria-label"))
    ).toEqual(["chave", "valor", "descrição"]);

    // O nome acompanha a digitação, também sem o app devolver as linhas.
    await userEvent.type(within(second).getByRole("textbox", { name: "chave" }), "Host");
    await expect(second).toHaveAccessibleName("Host");
    await expect(within(second).getByRole("checkbox")).toHaveAccessibleName("Host");

    // O botão do modo em massa diz a ação pelo nome; um estado "pressionado" junto diria o contrário dele.
    const toggle = canvas.getByRole("button", { name: "Editar em massa" });
    await expect(toggle).not.toHaveAttribute("aria-pressed");
    await userEvent.click(toggle);
    await expect(canvas.getByRole("button", { name: "Editar em tabela" })).not.toHaveAttribute("aria-pressed");
    await expect(canvas.getByRole("textbox", { name: "Editar em massa" })).toHaveAttribute(
      "placeholder",
      "chave:valor"
    );
  }
};

// Colunas opcionais: description e types entram por atributo, com os campos no modelo; o modo em massa em
// lines preserva tipo e descrição por posição, e em json edita tudo, sinalizando JSON inválido sem mexer.
// Linha sem type com a coluna de tipos: o select mostra o primeiro tipo e o campo de valor segue esse mesmo tipo.
export const UntypedRowFollowsSelect = {
  render: () =>
    createEditor({ ...ENV_ARGS, types: "number,string" }, [{ id: "p1", key: "porta", value: "8080", enabled: true }]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const row = canvasElement.querySelector('[data-ark="kv-editor-row"]') as HTMLElement;
    const select = row.querySelector('[data-ark="kv-editor-type"] select') as HTMLSelectElement;
    const value = row.querySelector('[data-ark="kv-editor-value"] input') as HTMLInputElement;
    await expect(select.value).toBe("number");
    await expect(value.type).toBe("number");
  }
};

export const ColumnsAndJsonBulk = {
  render: () =>
    createEditor({ ...ENV_ARGS, keyPlaceholder: "Chave", types: "string,number,date" }, [
      { id: "v1", key: "baseUrl", value: "https://api.local", enabled: true, type: "string", description: "Raiz" },
      { id: "v2", key: "token", value: "abc", enabled: true, type: "number" }
    ]),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-kv-editor") as EditorEl;
    const rows = () => Array.from(editor.querySelectorAll('[data-ark="kv-editor-row"]')) as HTMLElement[];
    const changes: ArkKvRow[][] = [];
    editor.addEventListener("change", (event) =>
      changes.push((event as CustomEvent<{ rows: ArkKvRow[] }>).detail.rows)
    );

    // Colunas presentes, com valor do modelo; o campo de valor segue o tipo da linha.
    const descriptions = canvas.getAllByRole("textbox", { name: "Descrição" }) as HTMLInputElement[];
    await expect(descriptions).toHaveLength(2);
    await expect(descriptions[0].value).toBe("Raiz");
    const types = canvas.getAllByRole("combobox", { name: "Tipo" }) as HTMLSelectElement[];
    await expect(types.map((select) => select.value)).toEqual(["string", "number"]);
    const valueInputs = () =>
      rows().map((row) => row.querySelector('[data-ark="kv-editor-value"] input') as HTMLInputElement);
    await expect(valueInputs().map((input) => input.type)).toEqual(["text", "number"]);
    await expect(rows()[0].querySelector('[data-ark="kv-editor-type"]')).not.toBeNull();
    await expect(rows()[0].querySelector('[data-ark="kv-editor-description"]')).not.toBeNull();

    await userEvent.type(descriptions[1], "Bearer");
    await expect(editor.rows[1].description).toBe("Bearer");
    await userEvent.selectOptions(types[0], "date");
    await expect(editor.rows[0].type).toBe("date");
    await expect(valueInputs()[0].type).toBe("date");
    await expect(changes.at(-1)?.[0].type).toBe("date");

    // Cadeado: fechado, o valor vira senha com o olho; o olho revela; aberto de novo, volta ao tipo.
    const locks = canvas.getAllByRole("button", { name: "Segredo" });
    await expect(locks).toHaveLength(2);
    await expect(locks[1]).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(locks[1]);
    await expect(editor.rows[1].secret).toBe(true);
    await expect(locks[1]).toHaveAttribute("aria-pressed", "true");
    await expect(valueInputs()[1].type).toBe("password");
    const eye = rows()[1].querySelector('[data-ark="input-reveal"]') as HTMLButtonElement;
    await expect(eye).not.toBeNull();
    await userEvent.click(eye);
    await expect(valueInputs()[1].type).toBe("text");
    await userEvent.click(locks[1]);
    await expect(editor.rows[1].secret).toBeUndefined();
    await expect(valueInputs()[1].type).toBe("number");
    await expect(rows()[1].querySelector('[data-ark="input-reveal"]')).toBeNull();
    await userEvent.click(locks[1]);

    // Linha nova ganha o primeiro tipo.
    editor.add({ key: "novo" });
    await expect(editor.rows[2].type).toBe("string");

    // Lines preserva tipo, segredo e descrição por posição.
    editor.bulk = true;
    const textarea = canvas.getByRole("textbox", { name: "Editar em massa" }) as HTMLTextAreaElement;
    await expect(textarea.value).toBe("baseUrl:https://api.local\ntoken:abc\nnovo:");
    await userEvent.clear(textarea);
    await userEvent.type(textarea, "base:x{Enter}#tok:y");
    await expect(editor.rows).toEqual([
      { id: "v1", key: "base", value: "x", enabled: true, type: "date", description: "Raiz" },
      { id: "v2", key: "tok", value: "y", enabled: false, type: "number", description: "Bearer", secret: true }
    ]);
    editor.bulk = false;

    // JSON: todos os campos; inválido marca erro e não mexe.
    editor.bulkFormat = "json";
    editor.bulk = true;
    await expect(JSON.parse(textarea.value)).toEqual([
      { key: "base", value: "x", enabled: true, description: "Raiz", type: "date" },
      { key: "tok", value: "y", enabled: false, description: "Bearer", type: "number", secret: true }
    ]);
    await userEvent.clear(textarea);
    await userEvent.type(textarea, "[[");
    await expect(textarea.closest("ark-textarea")).toHaveAttribute("error");
    await expect(editor.rows).toHaveLength(2);
    await userEvent.clear(textarea);
    await userEvent.paste(JSON_ROW);
    await expect(textarea.closest("ark-textarea")).not.toHaveAttribute("error");
    await expect(editor.rows).toEqual([
      { id: "v1", key: "k", value: "v", enabled: true, description: "d", type: "string" }
    ]);
    editor.bulk = false;
    await expect(rows()).toHaveLength(1);
    await expect((canvas.getByRole("textbox", { name: "Descrição" }) as HTMLInputElement).value).toBe("d");

    // Sem os atributos as colunas somem e os campos ficam no modelo.
    editor.removeAttribute("types");
    editor.removeAttribute("description");
    editor.removeAttribute("secret");
    await expect(canvas.queryByRole("combobox", { name: "Tipo" })).toBeNull();
    await expect(canvas.queryByRole("textbox", { name: "Descrição" })).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Segredo" })).toBeNull();
    await expect(editor.rows[0].description).toBe("d");
  }
};

export const TestHooks = {
  render: () =>
    createEditor(
      { lang: "pt", testid: "cabecalhos", description: true, secret: true, types: "string,number" },
      HEADERS.slice(0, 1)
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(canvasElement.querySelector('[data-ark="kv-editor"]')).toHaveAttribute("data-testid", "cabecalhos");
    const parts = [
      "row",
      "enabled",
      "key",
      "value",
      "secret",
      "type",
      "description",
      "delete",
      "add",
      "bulk",
      "bulk-toggle",
      "list",
      "empty"
    ];
    for (const part of parts) {
      await expect(canvasElement.querySelector(`[data-ark="kv-editor-${part}"]`)).toHaveAttribute(
        "data-testid",
        `cabecalhos-${part}`
      );
    }
  }
};

type CodeFieldEl = HTMLElement & { value: string; view: EditorView | null; variables: unknown[] };

// O caso que a costura resolve: um ark-code-editor de uma linha, com as variáveis pintadas e completadas depois de
// `{{`, no lugar do ark-input de cada valor. Linhas de tipo number ficam com o ark-input (a fábrica devolve null).
function variableField({ size, type }: Parameters<ArkKvValueField>[0]): HTMLElement | null {
  if (type === "number") return null;
  const field = document.createElement("ark-code-editor") as CodeFieldEl;
  field.setAttribute("single-line", "");
  field.setAttribute("size", size);
  field.variables = [
    { key: "token", scope: "Ambiente", intent: "success", value: "abc123" },
    { key: "baseUrl", scope: "Global", intent: "info", value: "https://api.exemplo.dev" }
  ];
  return field;
}

export const ValueField = {
  render: () => {
    const args = { lang: "pt", keyPlaceholder: "Chave", valuePlaceholder: "Valor", testid: "cabecalhos" } as const;
    const editor = createEditor({ ...args, secret: true, types: "string,number" }, [
      ...HEADERS.slice(0, 2),
      { id: "h4", key: "X-Api-Key", value: "segredo", enabled: true, secret: true }
    ]);
    editor.valueField = variableField;
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-kv-editor") as EditorEl;
    const published: ArkKvRow[][] = [];
    editor.addEventListener("change", (event) =>
      published.push((event as CustomEvent<{ rows: ArkKvRow[] }>).detail.rows)
    );
    const valueCell = (index: number) =>
      editor.querySelectorAll('[data-ark-chrome="row"]')[index].querySelector(':scope > [data-ark-field="value"]') as
        | CodeFieldEl
        | HTMLElement;

    // As linhas comuns ganham o campo do app, com o valor, os hooks e o nome acessível no conteúdo editável.
    const first = valueCell(0) as CodeFieldEl;
    await expect(first.localName).toBe("ark-code-editor");
    await waitFor(() => expect(first.view).not.toBeNull());
    await expect(first.value).toBe("application/json");
    await expect((valueCell(1) as CodeFieldEl).value).toBe("Bearer {{token}}");
    await expect(first).toHaveAttribute("data-ark", "kv-editor-value");
    await expect(first).toHaveAttribute("data-testid", "cabecalhos-value");
    await expect(first.querySelector(".cm-content")).toHaveAttribute("aria-label", "Valor");
    // A linha secreta fica no campo de senha do componente.
    await expect(valueCell(2).localName).toBe("ark-input");
    await expect(valueCell(2)).toHaveAttribute("type", "password");

    // Edição no campo do app chega ao modelo e ao `change` do editor.
    const view = first.view as EditorView;
    view.dispatch({ changes: { from: view.state.doc.length, insert: "; charset={{enc}}" } });
    await waitFor(() => expect(editor.rows[0].value).toBe("application/json; charset={{enc}}"));
    await expect(published[published.length - 1]?.[0].value).toBe("application/json; charset={{enc}}");

    // Enter no campo de uma linha vira `ark-submit`; na última linha acrescenta uma só linha nova.
    editor.delete("h4");
    const last = valueCell(1) as CodeFieldEl;
    await waitFor(() => expect(last.view).not.toBeNull());
    (last.view as EditorView).contentDOM.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })
    );
    await expect(editor.rows).toHaveLength(3);
    await expect(document.activeElement?.closest('[data-ark-field="key"]')).not.toBeNull();

    // Tipo e segredo trocados recriam a célula: number volta ao ark-input (null da fábrica), o cadeado também.
    await userEvent.selectOptions(
      within(editor.querySelectorAll('[data-ark-chrome="row"]')[0] as HTMLElement).getByRole("combobox"),
      "number"
    );
    await expect(valueCell(0).localName).toBe("ark-input");
    await expect(valueCell(0)).toHaveAttribute("type", "number");
    await userEvent.selectOptions(
      within(editor.querySelectorAll('[data-ark-chrome="row"]')[0] as HTMLElement).getByRole("combobox"),
      "string"
    );
    await expect(valueCell(0).localName).toBe("ark-code-editor");
    await userEvent.click(canvas.getAllByRole("button", { name: "Segredo" })[1]);
    await expect(valueCell(1).localName).toBe("ark-input");
    await expect(valueCell(1)).toHaveAttribute("type", "password");

    // readonly chega à célula do app; sem a fábrica, tudo volta ao ark-input.
    editor.setAttribute("readonly", "");
    await expect(valueCell(0)).toHaveAttribute("readonly");
    editor.removeAttribute("readonly");
    editor.valueField = null;
    await expect(valueCell(0).localName).toBe("ark-input");
    await expect(editor.rows[0].value).toBe("application/json; charset={{enc}}");
  }
};
