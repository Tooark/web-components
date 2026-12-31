import {
  type ArkFileRejectDetail,
  type ArkIntent,
  type ArkLocale,
  type ArkRounded,
  type ArkSize,
  announce,
  coerceBooleanAttr,
  resolveLocale
} from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeRounded, normalizeSize } from "./valid-values";

let arkFileInputIdCounter = 0;

/** Arquivos recusados por motivo, para os avisos da lista. */
type Rejected = { accept: File[]; size: File[] };

/** Um arquivo de uma pasta solta e o caminho dele a partir do nome da pasta. */
type FoundFile = { file: File; path: string };

/** Quantos arquivos de uma pasta são pedidos juntos ao navegador: o tamanho do lote do `readEntries` no Chromium. */
const READ_TOGETHER = 100;

/** Tempo, em ms, que uma fatia de trabalho segura a aba antes de devolver a vez à página. */
const SLICE_MS = 8;

/** Tempo, em ms, que a leitura dos tamanhos pode levar antes de mostrar a lista; o resto deles vem em fatias. */
const FIRST_SIZES_MS = 50;

/**
 * Passa `work` por todos os itens, em fatias: esgotado o tempo da fatia, a página responde antes da próxima. A
 * primeira roda na hora, sem esperar nada. Para, e devolve `false`, quando `valid` diz que o trabalho não serve mais.
 */
async function inSlices<T>(
  items: readonly T[],
  work: (item: T, index: number) => void,
  valid: () => boolean,
  first = SLICE_MS
): Promise<boolean> {
  let end = performance.now() + first;
  for (let index = 0; index < items.length; index += 1) {
    if (performance.now() >= end) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (!valid()) return false;
      end = performance.now() + SLICE_MS;
    }
    work(items[index], index);
  }
  return true;
}

/** Ícone de enviar (seta para cima numa bandeja), chrome do botão de escolher. */
const UPLOAD_SVG = `
  <svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 13V4M6 8l4-4 4 4"></path>
    <path d="M3 13v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"></path>
  </svg>`;

type ArkFileInputSizing = {
  button: string;
  zone: string;
  label: string;
  text: string;
};

type ArkFileInputPalette = {
  button: string;
  ring: string;
  dragover: string;
};

/**
 * Campo de arquivo: a grid do ark-input (label, campo, mensagem) em volta de
 * uma zona de soltar com o botão de escolher, a dica de arrastar e a lista
 * dos nomes escolhidos. Um <input type="file"> nativo oculto leva name,
 * accept, multiple, required e disabled ao formulário; o botão abre o
 * seletor nativo e soltar arquivos na zona alimenta o mesmo input. Toda
 * mudança emite `change` com os arquivos e anuncia os nomes ao leitor de
 * tela. O rótulo aponta para o input (associação nativa) e nomeia o botão
 * junto do próprio texto dele. Com `required`, um envio sem arquivo para
 * neste campo: a mensagem do navegador aparece embaixo da zona e o botão
 * recebe o foco. Com `directory` o campo escolhe uma pasta: o seletor abre em
 * modo pasta, uma pasta solta é lida até o fim, a lista vira um resumo e
 * `change` leva também o caminho de cada arquivo. Sem ele, uma pasta solta é
 * recusada com aviso.
 */
export class ArkFileInput extends HTMLElementBase {
  static readonly tagName = "ark-file-input";
  /** Propriedades booleanas que o registro cria ou completa (boolean-props.ts). */
  static readonly booleanProps: readonly (keyof ArkFileInput & string)[] = [
    "error",
    "required",
    "strictAccept",
    "transient"
  ];

  /** Estado de erro, sem mensagem. */
  declare error: boolean;
  /** Sem arquivo, o envio do formulário para no campo. */
  declare required: boolean;
  /** Aplica `accept` também aos arquivos soltos na zona; os recusados saem em `ark-reject`. */
  declare strictAccept: boolean;
  /** Entrega os arquivos em `change` e esvazia, sem lista própria. */
  declare transient: boolean;

  private inputEl: HTMLInputElement | null = null;
  private labelEl: HTMLLabelElement | null = null;
  private zoneEl: HTMLDivElement | null = null;
  private buttonEl: HTMLButtonElement | null = null;
  private hintEl: HTMLSpanElement | null = null;
  private listEl: HTMLUListElement | null = null;
  private requiredEl: HTMLSpanElement | null = null;
  private messageEl: HTMLParagraphElement | null = null;
  /** Profundidade de dragenter/dragleave, porque eles disparam também nos filhos da zona. */
  private dragDepth = 0;
  /** O último drop trouxe uma pasta que o campo não aceita: a lista mostra o aviso até a próxima seleção. */
  private folderRejected = false;
  /** Caminho de cada arquivo vindo de um drop em modo pasta, na ordem de `files`; nulo quando veio do seletor. */
  private droppedPaths: string[] | null = null;
  /** Conta as seleções: a leitura assíncrona de uma pasta solta só é publicada se nada veio depois dela. */
  private selectionSeq = 0;
  /** Uma pasta solta está sendo lida: a lista diz isso, e a seleção anterior continua valendo até o fim. */
  private reading = false;
  /** Conta as montagens da lista: os tamanhos que faltam só são lidos enquanto ela for a que está na tela. */
  private listSeq = 0;
  /** Arquivos recusados na última seleção (`strict-accept`, `max-size`): a lista mostra o aviso até a próxima. */
  private rejected: Rejected = { accept: [], size: [] };
  /** Seleção publicada por último, para voltar a ela quando o seletor trouxe só arquivos recusados. */
  private lastFiles: File[] = [];
  /** A seleção onde não existe `DataTransfer` (um DOM simulado de teste): sem ele o input não recebe uma lista pronta. */
  private ownFiles: File[] | null = null;
  /** Formulário do input oculto enquanto o host está conectado: o `reset` dele esvazia a lista. */
  private resetForm: HTMLFormElement | null = null;
  /** O navegador acabou de recusar o campo; vale até o fim da tarefa, em que ele escolhe quem recebe o foco. */
  private refused = false;
  /** O envio parou neste campo: a mensagem do navegador fica na tela até a próxima seleção. */
  private missing = false;

  static get observedAttributes(): string[] {
    return [
      "accept",
      "strict-accept",
      "max-size",
      "transient",
      "multiple",
      "directory",
      "label",
      "helper",
      "error",
      "error-message",
      "disabled",
      "required",
      "name",
      "intent",
      "size",
      "rounded",
      "lang",
      "locale-json",
      "theme",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.inputEl) this.render();
    this.updateAppearance();
    // O dono do input só muda quando o host sai e volta, então o formulário é lido na conexão.
    this.resetForm = this.inputEl?.form ?? null;
    this.resetForm?.addEventListener("reset", this.handleFormReset);
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.resetForm?.removeEventListener("reset", this.handleFormReset);
    this.resetForm = null;
  }

  attributeChangedCallback(): void {
    if (!this.inputEl || !this.isConnected) return;
    this.updateAppearance();
  }

  /** O <input type="file"> nativo oculto, para composição e para `setInputFiles` em testes. */
  get inputElement(): HTMLInputElement | null {
    return this.inputEl;
  }

  /** Arquivos escolhidos. */
  get files(): File[] {
    return this.ownFiles?.slice() ?? Array.from(this.inputEl?.files ?? []);
  }

  /**
   * Caminho de cada arquivo de `files`, na mesma ordem, a partir da pasta escolhida ou solta (`pasta/sub/a.txt`);
   * o nome do arquivo quando ele não veio de uma pasta.
   */
  get paths(): string[] {
    const dropped = this.droppedPaths;
    return this.files.map((file, index) => dropped?.[index] ?? (file.webkitRelativePath || file.name));
  }

  /** Escolhe uma pasta inteira: o seletor abre em modo pasta e a zona lê as pastas soltas. Padrão: desligado. */
  get directory(): boolean {
    return this.hasAttribute("directory");
  }

  set directory(value: boolean | string | null | undefined) {
    this.toggleAttribute("directory", coerceBooleanAttr(value));
  }

  get multiple(): boolean {
    return this.hasAttribute("multiple");
  }

  set multiple(value: boolean | string | null | undefined) {
    this.toggleAttribute("multiple", coerceBooleanAttr(value));
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  /** Limpa a seleção sem emitir `change`. */
  clear(): void {
    if (!this.inputEl) return;
    this.empty();
    // Sem isso, um seletor que trouxesse só recusados devolveria a seleção que acabou de ser limpa.
    this.lastFiles = [];
    this.resetSelection();
    this.updateAppearance();
  }

  focus(options?: FocusOptions): void {
    this.buttonEl?.focus(options);
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  // Cobre o atributo e o <fieldset disabled>, que desabilita o botão e o input nativamente.
  private isDisabled(): boolean {
    return this.buttonEl ? this.buttonEl.matches(":disabled") : this.disabled;
  }

  // --- Interação ---

  // O change nativo do input oculto não sobe ao host: quem escuta no host recebe só o CustomEvent com detail.
  private readonly handleChange = (event: Event): void => {
    event.stopPropagation();
    this.ownFiles = null;
    // O seletor já filtra pelo `accept` (a menos que a pessoa escolha "todos os arquivos"), mas não pelo tamanho.
    const picked = this.files;
    const { kept, rejected } = this.screen(picked);
    if (kept.length < picked.length && this.inputEl) {
      if (kept.length === 0) {
        // Só arquivos recusados: a seleção volta à anterior e não há `change`, como num drop sem nada aproveitável.
        this.fill(this.lastFiles);
        this.rejected = rejected;
        this.updateAppearance();
        announce(this.notices(this.getLocale()).join(". "));
        return;
      }
      this.fill(kept);
    }
    this.resetSelection();
    this.rejected = rejected;
    this.publish();
  };

  // O formulário esvazia o input oculto depois do evento `reset`, sem evento próprio, e só se ninguém o cancelou. A
  // conferência espera a volta ao laço de eventos: num reset vindo de um botão, um microtask rodaria entre o evento e a
  // limpeza e ainda veria a seleção antiga. Como no input nativo e no `clear()`, não há `change`.
  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (event.defaultPrevented || !this.inputEl || this.inputEl.files?.length) return;
      this.ownFiles = null;
      this.lastFiles = [];
      this.resetSelection();
      this.updateAppearance();
    }, 0);
  };

  // Uma seleção nova (seletor, drop ou clear) descarta os avisos, os caminhos do drop anterior e a leitura em curso. A
  // mensagem de campo obrigatório também sai, mesmo no clear(): só um envio novo a traz de volta.
  private resetSelection(): void {
    this.folderRejected = false;
    this.droppedPaths = null;
    this.rejected = { accept: [], size: [] };
    this.selectionSeq += 1;
    this.missing = false;
    this.setReading(false);
  }

  private setReading(reading: boolean): void {
    this.reading = reading;
    if (reading) this.zoneEl?.setAttribute("aria-busy", "true");
    else this.zoneEl?.removeAttribute("aria-busy");
  }

  // O navegador recusa o campo no envio, no `reportValidity()` e também no `checkValidity()`, que um app pode chamar a
  // cada tecla de outro campo para ligar o botão de enviar. O evento é o mesmo; o que muda é que só nos dois primeiros
  // ele leva o foco ao input, na mesma tarefa, e é esse foco que pede a mensagem (ver `handleInputFocus`). O foco passa
  // ao botão na tarefa seguinte: aí o balão do navegador já existe e fecha ao perder o campo. Na mesma, ele ficaria por
  // cima da zona, e o Firefox, que não veria a saída, não voltaria a dar o foco no próximo envio.
  private readonly handleInvalid = (): void => {
    this.refused = true;
    setTimeout(() => {
      this.refused = false;
      if (this.inputEl?.matches(":focus")) this.buttonEl?.focus();
    }, 0);
  };

  // O input nativo, que ninguém vê, recebe o foco do navegador num envio recusado, quando a mensagem dele passa a fazer
  // parte da página (o leitor de tela a lê na descrição do botão), e no clique do rótulo, que só vai ao botão.
  private readonly handleInputFocus = (): void => {
    if (!this.refused) {
      this.buttonEl?.focus();
      return;
    }
    this.missing = true;
    this.updateAppearance();
  };

  // Põe uma lista no input, que só aceita a de um `DataTransfer`.
  private fill(files: File[], transfer = ArkFileInput.transferOf(files)): void {
    this.ownFiles = transfer ? null : files.slice();
    if (transfer && this.inputEl) this.inputEl.files = transfer.files;
  }

  private static transferOf(files: File[]): DataTransfer | null {
    if (typeof DataTransfer === "undefined") return null;
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    return transfer;
  }

  private empty(): void {
    this.ownFiles = null;
    if (this.inputEl) this.inputEl.value = "";
  }

  // Tamanho máximo em bytes (`max-size`); 0 sem limite.
  private maxSize(): number {
    const max = Number(this.getAttribute("max-size"));
    return Number.isFinite(max) && max > 0 ? max : 0;
  }

  // O arquivo casa com o `accept` (extensão, tipo ou tipo/*), a mesma conferência do seletor nativo. Um arquivo sem
  // tipo (alguns sistemas entregam `type` vazio) só passa por uma regra de extensão.
  private accepts(file: File): boolean {
    const rules = (this.getAttribute("accept") || "")
      .split(",")
      .map((rule) => rule.trim().toLowerCase())
      .filter(Boolean);
    if (rules.length === 0) return true;
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    return rules.some((rule) => {
      if (rule === "*" || rule === "*/*") return true;
      if (rule.startsWith(".")) return name.endsWith(rule);
      return rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule;
    });
  }

  // Separa os arquivos aceitos dos recusados pelo `accept` (só com `strict-accept`) e pelo `max-size`, e avisa o app
  // com um `ark-reject` por motivo. Sem os dois atributos, e em modo pasta, tudo passa, como sempre foi.
  private screen(files: File[]): { kept: File[]; rejected: Rejected } {
    const rejected: Rejected = { accept: [], size: [] };
    if (this.directory) return { kept: files, rejected };
    const strict = this.hasAttribute("strict-accept");
    const max = this.maxSize();
    const kept: File[] = [];
    for (const file of files) {
      if (strict && !this.accepts(file)) {
        rejected.accept.push(file);
      } else if (max > 0 && file.size > max) {
        rejected.size.push(file);
      } else {
        kept.push(file);
      }
    }
    for (const reason of ["accept", "size"] as const) {
      if (rejected[reason].length === 0) continue;
      // Uma cópia: esta lista ainda vai virar o aviso na tela, e o app pode alterar a que recebe.
      const detail: ArkFileRejectDetail = { files: rejected[reason].slice(), reason };
      this.dispatchEvent(new CustomEvent("ark-reject", { detail, bubbles: true, composed: true }));
    }
    return { kept, rejected };
  }

  // Avisos da última seleção, na ordem da lista: pasta recusada, tipo recusado, tamanho excedido. Os nomes entram por
  // uma função porque, num texto, o `replace` daria sentido próprio a um `$&` ou `$$` do nome do arquivo.
  private notices(locale: ArkLocale): string[] {
    const names = (files: File[]): string => files.map((file) => file.name).join(", ");
    const notes: string[] = [];
    if (this.folderRejected) notes.push(locale.foldersNotAccepted);
    if (this.rejected.accept.length) {
      notes.push(locale.typeNotAccepted.replace("{files}", () => names(this.rejected.accept)));
    }
    if (this.rejected.size.length) {
      notes.push(
        locale.sizeExceeded
          .replace("{size}", ArkFileInput.formatSize(this.maxSize()))
          .replace("{files}", () => names(this.rejected.size))
      );
    }
    return notes;
  }

  // Lista, anúncio e `change` da seleção atual do input. Em modo pasta o anúncio é o resumo e `detail` leva os
  // caminhos; fora dele o detail é só `{ files }`, como sempre foi.
  private publish(): void {
    this.updateAppearance();
    const files = this.files;
    const locale = this.getLocale();
    if (this.directory) {
      const summary = this.summarize(locale);
      announce(files.length ? [summary.folder, summary.count].filter(Boolean).join(", ") : locale.noFolder);
      const detail = { files, paths: this.paths };
      this.dispatchEvent(new CustomEvent("change", { detail, bubbles: true, composed: true }));
      return;
    }
    const selection = files.length ? files.map((file) => file.name).join(", ") : locale.noFile;
    announce([selection, ...this.notices(locale)].join(". "));
    // Uma cópia: a lista do evento é do app, que pode alterá-la, e esta volta ao campo se a próxima escolha for recusada.
    this.lastFiles = files.slice();
    this.dispatchEvent(new CustomEvent("change", { detail: { files }, bubbles: true, composed: true }));
    // `transient`: o app cuida da lista (envio ao escolher); o campo entrega os arquivos e volta vazio, mantendo o
    // aviso dos recusados até a próxima seleção.
    if (this.hasAttribute("transient") && this.inputEl) {
      this.empty();
      this.lastFiles = [];
    }
  }

  // Resumo da seleção em modo pasta: o nome da pasta, quando todos os caminhos saem da mesma, e a contagem.
  private summarize(locale: ArkLocale): { folder: string; count: string } {
    const paths = this.paths;
    const roots = new Set(paths.map((path) => (path.includes("/") ? path.slice(0, path.indexOf("/")) : "")));
    const [root = ""] = roots;
    return {
      folder: roots.size === 1 ? root : "",
      count: locale.fileCount.replace("{count}", String(paths.length))
    };
  }

  // Separa arquivos e pastas de um drop. A pasta só se distingue pela entrada (webkitGetAsEntry), que existe só
  // durante o evento; sem a API, ou num DataTransfer montado por código, tudo é arquivo.
  private static readDrop(transfer: DataTransfer): { files: File[]; folders: FileSystemDirectoryEntry[] } {
    const files: File[] = [];
    const folders: FileSystemDirectoryEntry[] = [];
    const items = Array.from(transfer.items ?? []);
    if (items.length === 0) return { files: Array.from(transfer.files ?? []), folders };
    for (const item of items) {
      if (item.kind !== "file") continue;
      const entry = typeof item.webkitGetAsEntry === "function" ? item.webkitGetAsEntry() : null;
      if (entry?.isDirectory) {
        folders.push(entry as FileSystemDirectoryEntry);
        continue;
      }
      const file = item.getAsFile();
      if (file) files.push(file);
    }
    return { files, folders };
  }

  // Lê uma pasta solta até o fim, descendo nas subpastas. readEntries devolve lotes (100 no Chromium, a pasta inteira
  // em outros), então é chamado até vir vazio; uma entrada que falha ao ler fica de fora sem derrubar o resto. Os
  // arquivos de um lote são pedidos juntos: um por vez, a leitura seria a soma das esperas. Para no meio, sem terminar
  // de ler, quando `valid` diz que a seleção não serve mais.
  private static async readFolder(
    folder: FileSystemDirectoryEntry,
    prefix: string,
    found: FoundFile[],
    valid: () => boolean
  ): Promise<void> {
    const reader = folder.createReader();
    const entries: FileSystemEntry[] = [];
    while (valid()) {
      const batch = await new Promise<FileSystemEntry[]>((resolve) => {
        reader.readEntries(resolve, () => resolve([]));
      });
      if (batch.length === 0) break;
      for (const entry of batch) entries.push(entry);
    }
    const files = entries.filter((entry): entry is FileSystemFileEntry => entry.isFile);
    for (let start = 0; start < files.length && valid(); start += READ_TOGETHER) {
      const together = files.slice(start, start + READ_TOGETHER);
      const read = await Promise.all(
        together.map((entry) => new Promise<File | null>((resolve) => entry.file(resolve, () => resolve(null))))
      );
      read.forEach((file, index) => {
        if (file) found.push({ file, path: `${prefix}${together[index].name}` });
      });
    }
    for (const entry of entries) {
      if (!valid()) return;
      if (!entry.isDirectory) continue;
      await ArkFileInput.readFolder(entry as FileSystemDirectoryEntry, `${prefix}${entry.name}/`, found, valid);
    }
  }

  // Drop em modo pasta: as pastas são lidas até o fim e tudo vai para o input, cada arquivo de pasta com o caminho a
  // partir do nome dela (como o webkitRelativePath do seletor) e os arquivos soltos junto com o próprio nome. A seleção
  // anterior vale inteira, com os caminhos, até a nova entrar no lugar.
  private async selectDropped(files: File[], folders: FileSystemDirectoryEntry[]): Promise<void> {
    this.selectionSeq += 1;
    const seq = this.selectionSeq;
    // Outra seleção que chega, ou o campo que sai da página, encerra a leitura. Mudar de lugar na página não: as
    // conferências rodam depois, com o campo já no lugar novo.
    const valid = (): boolean => seq === this.selectionSeq && this.isConnected;
    this.setReading(true);
    this.updateAppearance();
    const found: FoundFile[] = files.map((file) => ({ file, path: file.name }));
    for (const folder of folders) await ArkFileInput.readFolder(folder, `${folder.name}/`, found, valid);
    found.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    // Encher o DataTransfer encarece a cada arquivo no Chromium: com milhares, numa tarefa só a aba travaria.
    const transfer = ArkFileInput.transferOf([]);
    const complete = valid() && (await inSlices(found, (entry) => transfer?.items.add(entry.file), valid));
    if (!complete || !this.inputEl) {
      // Só a saída da página deixa o aviso de leitura para trás; uma seleção mais nova já cuidou dele.
      if (seq === this.selectionSeq) this.setReading(false);
      return;
    }
    this.resetSelection();
    this.fill(
      found.map((entry) => entry.file),
      transfer
    );
    this.droppedPaths = found.map((entry) => entry.path);
    this.publish();
  }

  private readonly handleDragEnter = (event: DragEvent): void => {
    if (this.isDisabled()) return;
    event.preventDefault();
    this.dragDepth += 1;
    this.setDragover(true);
  };

  private readonly handleDragOver = (event: DragEvent): void => {
    if (this.isDisabled()) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  };

  private readonly handleDragLeave = (): void => {
    if (this.isDisabled()) return;
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (this.dragDepth === 0) this.setDragover(false);
  };

  // Soltar alimenta o mesmo input (FileList é atribuível): só o primeiro arquivo sem `multiple`. Uma pasta não é um
  // arquivo (o navegador a entrega como um File vazio, que não dá para ler): sem `directory` fica de fora, com aviso
  // na lista e anúncio; com ele é lida até o fim.
  private readonly handleDrop = (event: DragEvent): void => {
    if (this.isDisabled()) return;
    event.preventDefault();
    this.dragDepth = 0;
    this.setDragover(false);
    if (!event.dataTransfer || !this.inputEl) return;
    const { files: dropped, folders } = ArkFileInput.readDrop(event.dataTransfer);
    if (dropped.length === 0 && folders.length === 0) return;
    if (this.directory) {
      void this.selectDropped(dropped, folders);
      return;
    }
    const { kept: files, rejected } = this.screen(dropped);
    if (files.length === 0) {
      // Só pastas ou só arquivos recusados: a seleção fica como estava e não há `change`.
      this.folderRejected = folders.length > 0;
      this.rejected = rejected;
      this.updateAppearance();
      announce(this.notices(this.getLocale()).join(". "));
      return;
    }
    this.resetSelection();
    this.folderRejected = folders.length > 0;
    this.rejected = rejected;
    this.fill(this.multiple ? files : files.slice(0, 1));
    this.publish();
  };

  private setDragover(active: boolean): void {
    if (this.hasAttribute("data-ark-dragover") === active) return;
    this.toggleAttribute("data-ark-dragover", active);
    this.updateAppearance();
  }

  // --- Aparência ---

  private getSizing(): ArkFileInputSizing {
    const size = normalizeSize(this.getAttribute("size"));
    const sizes: Record<ArkSize, ArkFileInputSizing> = {
      xs: {
        button: "ark:min-h-(--ark-size-xs) ark:px-2 ark:text-xs",
        zone: "ark:gap-1.5 ark:p-3",
        label: "ark:text-2xs",
        text: "ark:text-xs"
      },
      sm: {
        button: "ark:min-h-(--ark-size-sm) ark:px-3 ark:text-xs",
        zone: "ark:gap-1.5 ark:p-3",
        label: "ark:text-2xs",
        text: "ark:text-xs"
      },
      md: {
        button: "ark:min-h-(--ark-size-md) ark:px-4 ark:text-sm",
        zone: "ark:gap-2 ark:p-4",
        label: "ark:text-xs",
        text: "ark:text-sm"
      },
      lg: {
        button: "ark:min-h-(--ark-size-lg) ark:px-5 ark:text-base",
        zone: "ark:gap-2 ark:p-5",
        label: "ark:text-sm",
        text: "ark:text-sm"
      },
      xl: {
        button: "ark:min-h-(--ark-size-xl) ark:px-6 ark:text-lg",
        zone: "ark:gap-3 ark:p-6",
        label: "ark:text-base",
        text: "ark:text-base"
      }
    };
    return sizes[size];
  }

  private getPalette(intent: ArkIntent): ArkFileInputPalette {
    const palettes: Record<ArkIntent, ArkFileInputPalette> = {
      primary: {
        button: "ark:border-primary-border ark:text-primary-soft-fg ark:hover:bg-primary-soft",
        ring: "ark:focus-visible:ring-primary-ring",
        dragover: "ark:border-primary ark:bg-primary-soft"
      },
      secondary: {
        button: "ark:border-secondary-border ark:text-secondary-soft-fg ark:hover:bg-secondary-soft",
        ring: "ark:focus-visible:ring-secondary-ring",
        dragover: "ark:border-secondary ark:bg-secondary-soft"
      },
      success: {
        button: "ark:border-success-border ark:text-success-soft-fg ark:hover:bg-success-soft",
        ring: "ark:focus-visible:ring-success-ring",
        dragover: "ark:border-success ark:bg-success-soft"
      },
      warning: {
        button: "ark:border-warning-border ark:text-warning-soft-fg ark:hover:bg-warning-soft",
        ring: "ark:focus-visible:ring-warning-ring",
        dragover: "ark:border-warning ark:bg-warning-soft"
      },
      danger: {
        button: "ark:border-danger-border ark:text-danger-soft-fg ark:hover:bg-danger-soft",
        ring: "ark:focus-visible:ring-danger-ring",
        dragover: "ark:border-danger ark:bg-danger-soft"
      },
      info: {
        button: "ark:border-info-border ark:text-info-soft-fg ark:hover:bg-info-soft",
        ring: "ark:focus-visible:ring-info-ring",
        dragover: "ark:border-info ark:bg-info-soft"
      },
      neutral: {
        button: "ark:border-neutral-border ark:text-neutral-soft-fg ark:hover:bg-neutral-soft",
        ring: "ark:focus-visible:ring-neutral-ring",
        dragover: "ark:border-neutral ark:bg-neutral-soft"
      }
    };
    return palettes[intent];
  }

  private render(): void {
    const id = this.getAttribute("id")
      ? `${this.getAttribute("id")}-file`
      : `ark-file-input-${++arkFileInputIdCounter}`;

    const label = document.createElement("label");
    label.id = `${id}-label`;
    label.htmlFor = id;

    // Input nativo oculto: leva name/accept/multiple/required ao formulário e recebe o seletor e o drop.
    const input = document.createElement("input");
    input.type = "file";
    input.id = id;
    input.hidden = true;
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");
    input.addEventListener("change", this.handleChange);
    input.addEventListener("invalid", this.handleInvalid);
    input.addEventListener("focus", this.handleInputFocus);

    const zone = document.createElement("div");
    zone.setAttribute("data-ark-chrome", "zone");
    zone.addEventListener("dragenter", this.handleDragEnter);
    zone.addEventListener("dragover", this.handleDragOver);
    zone.addEventListener("dragleave", this.handleDragLeave);
    zone.addEventListener("drop", this.handleDrop);

    const button = document.createElement("button");
    button.type = "button";
    button.id = `${id}-button`;
    button.addEventListener("click", () => this.inputEl?.click());

    const hint = document.createElement("span");
    const list = document.createElement("ul");
    list.id = `${id}-list`;
    // Só a descrição do botão lê este texto: `aria-required` não é permitido num botão.
    const required = document.createElement("span");
    required.id = `${id}-required`;
    required.hidden = true;
    zone.append(button, hint, list, required);

    const message = document.createElement("p");
    message.id = `${id}-message`;

    // Ordem visual (label, zona, mensagem) vem das grid-areas em components.css.
    this.append(label, input, zone, message);

    this.inputEl = input;
    this.labelEl = label;
    this.zoneEl = zone;
    this.buttonEl = button;
    this.hintEl = hint;
    this.listEl = list;
    this.requiredEl = required;
    this.messageEl = message;
  }

  // A primeira leitura do `size` de um arquivo do disco prende a aba até o navegador consultá-lo (Chromium e WebKit).
  // Com muitos arquivos a lista aparece sem esperar por isso: os tamanhos que cabem no primeiro prazo saem na hora, e
  // os outros em fatias, enquanto a lista for a mesma.
  private readSizes(files: File[], show: (size: number, index: number) => void): void {
    const seq = this.listSeq;
    const valid = (): boolean => seq === this.listSeq && this.isConnected;
    void inSlices(files, (file, index) => show(file.size, index), valid, FIRST_SIZES_MS);
  }

  private static formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  // Lista dos nomes (com o tamanho) ou a string noFile; por último, os avisos (pasta, tipo e tamanho recusados). Em
  // modo pasta a seleção pode ter centenas de arquivos, então a lista é uma linha só: a pasta, a contagem e o tamanho
  // total. Com `transient` a lista é do app: só os avisos aparecem, e sem eles a lista some.
  private syncList(): void {
    if (!this.listEl) return;
    const locale = this.getLocale();
    const directory = this.directory;
    const text = this.getSizing().text;
    const transient = this.hasAttribute("transient") && !this.reading;
    const files = transient ? [] : this.files;
    const notices = this.notices(locale);
    this.listSeq += 1;
    this.listEl.textContent = "";
    // max-w-full: centrada na zona, a lista teria a largura do nome mais longo e o truncate dos itens nunca cortaria.
    this.listEl.className = [
      "ark:m-0 ark:flex ark:max-w-full ark:list-none ark:flex-col ark:items-center ark:gap-0.5 ark:p-0",
      text
    ].join(" ");
    this.listEl.hidden = transient && notices.length === 0;
    if (transient) {
      // Só os avisos (a lista de arquivos é do app).
    } else if (this.reading || files.length === 0) {
      const item = document.createElement("li");
      item.className = "ark:text-fg-muted";
      item.textContent = this.reading ? locale.readingFolder : directory ? locale.noFolder : locale.noFile;
      this.listEl.appendChild(item);
      if (this.reading) return;
    } else if (directory) {
      const summary = this.summarize(locale);
      const item = document.createElement("li");
      item.setAttribute("data-ark-chrome", "summary");
      item.className = "ark:inline-flex ark:max-w-full ark:items-baseline ark:gap-1.5 ark:text-fg";
      if (summary.folder) {
        const name = document.createElement("span");
        name.className = "ark:truncate";
        name.textContent = summary.folder;
        item.appendChild(name);
      }
      const total = document.createElement("span");
      total.className = summary.folder ? "ark:shrink-0 ark:text-xs ark:text-fg-muted" : "ark:shrink-0";
      total.textContent = summary.count;
      item.appendChild(total);
      applyTestHooks(this, "file-input", item, "summary");
      this.listEl.appendChild(item);
      let bytes = 0;
      this.readSizes(files, (size, index) => {
        bytes += size;
        if (index === files.length - 1) {
          total.textContent = `${summary.count} · ${ArkFileInput.formatSize(bytes)}`;
        }
      });
      return;
    }
    const sizes: HTMLSpanElement[] = [];
    for (const file of files) {
      const item = document.createElement("li");
      item.setAttribute("data-ark-chrome", "item");
      item.className = "ark:inline-flex ark:max-w-full ark:items-baseline ark:gap-1.5 ark:text-fg";
      const name = document.createElement("span");
      name.className = "ark:truncate";
      name.textContent = file.name;
      const size = document.createElement("span");
      size.className = "ark:shrink-0 ark:text-xs ark:text-fg-muted";
      sizes.push(size);
      item.append(name, size);
      applyTestHooks(this, "file-input", item, "item");
      this.listEl.appendChild(item);
    }
    this.readSizes(files, (size, index) => {
      sizes[index].textContent = ArkFileInput.formatSize(size);
    });
    for (const notice of notices) {
      const item = document.createElement("li");
      // O nome de um arquivo recusado não tem onde quebrar, e o aviso, centralizado, saía pelos dois lados da tela.
      item.className = "ark:max-w-full ark:wrap-anywhere ark:text-danger-soft-fg";
      item.textContent = notice;
      applyTestHooks(this, "file-input", item, "rejected");
      this.listEl.appendChild(item);
    }
  }

  private updateAppearance(): void {
    if (
      !this.inputEl ||
      !this.labelEl ||
      !this.zoneEl ||
      !this.buttonEl ||
      !this.hintEl ||
      !this.listEl ||
      !this.requiredEl ||
      !this.messageEl
    ) {
      return;
    }

    const locale = this.getLocale();
    const intent = normalizeIntent(this.getAttribute("intent"), "primary");
    const palette = this.getPalette(intent);
    const sizing = this.getSizing();
    const disabled = this.disabled;
    const directory = this.directory;
    const required = this.hasAttribute("required");
    if (!required || disabled) this.missing = false;
    const error = this.hasAttribute("error") || Boolean(this.getAttribute("error-message")) || this.missing;
    const dragover = this.hasAttribute("data-ark-dragover");

    this.inputEl.name = this.getAttribute("name") || "";
    // Com `directory` o seletor abre em modo pasta. Onde o navegador não tem esse modo (mobile mais antigo) o atributo
    // não faz nada e sobra o seletor de arquivos: `multiple` deixa escolher os arquivos da pasta de uma vez.
    this.inputEl.multiple = this.multiple || directory;
    this.inputEl.toggleAttribute("webkitdirectory", directory);
    this.inputEl.required = required;
    // Com `hidden` o navegador barra o envio sem arquivo e não tem onde dizer o motivo. Com `required` o input entra no
    // layout, fora da vista (components.css), para receber o foco dele e o balão.
    if (this.inputEl.hidden === required) this.inputEl.hidden = !required;
    this.inputEl.disabled = disabled;
    const accept = this.getAttribute("accept");
    if (accept) {
      this.inputEl.setAttribute("accept", accept);
    } else {
      this.inputEl.removeAttribute("accept");
    }

    const roundedMap: Record<ArkRounded, string> = {
      none: "ark:rounded-none",
      xs: "ark:rounded-xs",
      sm: "ark:rounded-sm",
      md: "ark:rounded-md",
      lg: "ark:rounded-lg",
      xl: "ark:rounded-xl",
      full: "ark:rounded-full"
    };
    const rounded = roundedMap[normalizeRounded(this.getAttribute("rounded"), "lg")];

    this.zoneEl.className = [
      "ark:flex ark:flex-col ark:items-center ark:justify-center ark:border ark:border-dashed ark:text-center ark:transition-colors ark:duration-(--ark-duration-quick) ark:ease-(--ark-ease-out)",
      rounded,
      sizing.zone,
      dragover
        ? palette.dragover
        : error
          ? "ark:border-danger ark:bg-surface"
          : "ark:border-border-strong ark:bg-surface",
      disabled ? "ark:cursor-not-allowed ark:opacity-50" : ""
    ]
      .join(" ")
      .trim();

    this.buttonEl.className = [
      "ark:inline-flex ark:cursor-pointer ark:items-center ark:justify-center ark:gap-2 ark:rounded-md ark:border ark:bg-transparent ark:font-semibold ark:transition ark:outline-none ark:focus-visible:ring-2 ark:disabled:cursor-not-allowed ark:disabled:opacity-50",
      sizing.button,
      palette.button,
      palette.ring
    ].join(" ");
    this.buttonEl.disabled = disabled;
    const choose = directory ? locale.chooseFolder : locale.chooseFile;
    if (this.buttonEl.getAttribute("data-ark-label") !== choose) {
      this.buttonEl.innerHTML = `${UPLOAD_SVG}<span></span>`;
      (this.buttonEl.lastElementChild as HTMLSpanElement).textContent = choose;
      this.buttonEl.setAttribute("data-ark-label", choose);
    }

    this.hintEl.className = ["ark:text-fg-muted", sizing.text].join(" ");
    this.hintEl.textContent = directory ? locale.dropFolderHint : locale.dropHint;
    this.syncList();

    // Label: associação nativa com o input; o botão é nomeado pelo rótulo mais o próprio texto.
    const labelText = this.getAttribute("label") || "";
    this.labelEl.textContent = labelText;
    this.labelEl.hidden = !labelText;
    this.labelEl.className = ["ark:mb-1 ark:block ark:font-medium ark:break-words ark:text-fg-soft", sizing.label].join(
      " "
    );
    if (labelText) {
      this.buttonEl.setAttribute("aria-labelledby", `${this.labelEl.id} ${this.buttonEl.id}`);
    } else {
      this.buttonEl.removeAttribute("aria-labelledby");
    }

    // Mensagem (erro tem precedência sobre helper), descrevendo o botão, que é o controle focável. O texto do envio sem
    // arquivo é o do navegador, no idioma dele, igual ao do balão.
    const errorMessage = this.getAttribute("error-message") || (this.missing ? this.inputEl.validationMessage : "");
    const helper = this.getAttribute("helper") || "";
    const message = errorMessage || helper;
    this.messageEl.textContent = message;
    this.messageEl.hidden = !message;
    this.messageEl.className = [
      "ark:mt-1 ark:text-xs ark:break-words",
      errorMessage ? "ark:text-danger-soft-fg" : "ark:text-fg-muted"
    ].join(" ");
    // A descrição diz também que o campo é obrigatório e, quando há seleção ou aviso, o que está na lista: quem volta ao
    // campo pelo teclado não a lê de outro jeito.
    this.requiredEl.textContent = required ? locale.required : "";
    const listed = this.files.length > 0 || this.reading || this.notices(locale).length > 0;
    const description = [
      required ? this.requiredEl.id : "",
      listed && !this.listEl.hidden ? this.listEl.id : "",
      message ? this.messageEl.id : ""
    ]
      .filter(Boolean)
      .join(" ");
    if (description) {
      this.buttonEl.setAttribute("aria-describedby", description);
    } else {
      this.buttonEl.removeAttribute("aria-describedby");
    }
    this.buttonEl.setAttribute("aria-invalid", error ? "true" : "false");

    applyTestHooks(this, "file-input", this.inputEl);
    applyTestHooks(this, "file-input", this.labelEl, "label");
    applyTestHooks(this, "file-input", this.zoneEl, "zone");
    applyTestHooks(this, "file-input", this.buttonEl, "button");
    applyTestHooks(this, "file-input", this.hintEl, "hint");
    applyTestHooks(this, "file-input", this.listEl, "list");
    applyTestHooks(this, "file-input", this.messageEl, errorMessage ? "error" : "helper");
  }
}

export default ArkFileInput;
