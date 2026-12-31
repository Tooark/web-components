import {
  type AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  EventEmitter,
  Input,
  inject,
  NgZone,
  type OnChanges,
  type OnDestroy,
  Output,
  type SimpleChanges,
  ViewChild
} from "@angular/core";
import type {
  ArkAutocapitalize,
  ArkKvBulkFormat,
  ArkKvRow,
  ArkKvValueField,
  ArkLang,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import { ArkKvEditor as ArkKvEditorElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-kv-editor-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-kv-editor
    #editor
    [attr.testid]="testid"
    [attr.bulk]="bulk ? '' : null"
    [attr.bulk-format]="bulkFormat"
    [attr.types]="typesAttr"
    [attr.description]="description ? '' : null"
    [attr.secret]="secret ? '' : null"
    [attr.key-placeholder]="keyPlaceholder"
    [attr.value-placeholder]="valuePlaceholder"
    [attr.description-placeholder]="descriptionPlaceholder"
    [attr.autocapitalize]="autocapitalize"
    [attr.autocorrect]="autocorrect"
    [attr.stack-rows]="stackRows ? '' : null"
    [attr.readonly]="readonly ? '' : null"
    [attr.size]="size"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (change)="onChange($event)">
  </ark-kv-editor>`
})
export class ArkKvEditorComponent implements AfterViewInit, OnChanges, OnDestroy {
  constructor() {
    ensureTooarkElementsRegistered(ArkKvEditorElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);

  /** O `ark-kv-editor` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkKvEditorElement | null {
    return this.host.nativeElement.querySelector<ArkKvEditorElement>(":scope > ark-kv-editor");
  }

  @Input() testid: string | undefined;
  /** Linhas { id, key, value, enabled }; atribuir substitui tudo e renderiza de novo (propriedade, não atributo). */
  @Input() rows: ArkKvRow[] | undefined;
  /** Modo de edição em massa (textarea). */
  @Input() bulk = false;
  /** Formato do modo em massa: "lines" (chave:valor por linha) ou "json". Padrão: "lines". */
  @Input() bulkFormat: ArkKvBulkFormat | undefined;
  /** Tipos de valor da coluna de tipo (string, number, date, time, datetime, email, url); vazio esconde a coluna. */
  @Input() types: string[] | undefined;
  /** Mostra a coluna de descrição. */
  @Input() description = false;
  /** Mostra o cadeado por linha: fechado mascara o valor como senha, com o olho para revelar. */
  @Input() secret = false;
  @Input() keyPlaceholder: string | undefined;
  @Input() valuePlaceholder: string | undefined;
  @Input() descriptionPlaceholder: string | undefined;
  /** Maiúscula e correção automáticas do teclado nos campos de chave e valor. */
  @Input() autocapitalize: ArkAutocapitalize | undefined;
  @Input() autocorrect: "on" | "off" | undefined;
  /** Numa lista estreita os campos de cada linha se empilham, em vez de encolher. */
  @Input() stackRows = false;
  @Input() readonly = false;
  /** Cria a célula de valor de cada linha no lugar do ark-input; linhas secretas mantêm o campo de senha. */
  @Input() valueField: ArkKvValueField | undefined;
  @Input() size: ArkSize = "md";
  @Input() theme: ArkTheme = "auto";
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  /** Qualquer edição, inclusive ao sair do modo em massa: detail.rows são as linhas. */
  @Output() changed = new EventEmitter<CustomEvent<{ rows: ArkKvRow[] }>>();
  @Output() arkAdd = new EventEmitter<CustomEvent<{ id: string }>>();
  @Output() arkDelete = new EventEmitter<CustomEvent<{ id: string }>>();

  @ViewChild("editor", { static: false }) editorRef!: ElementRef<
    HTMLElement & { rows: ArkKvRow[]; valueField: ArkKvValueField | null }
  >;

  get typesAttr(): string | null {
    return this.types && this.types.length > 0 ? this.types.join(",") : null;
  }

  private addHandler = (event: Event) => this.arkAdd.emit(event as CustomEvent<{ id: string }>);
  private deleteHandler = (event: Event) => this.arkDelete.emit(event as CustomEvent<{ id: string }>);

  ngAfterViewInit(): void {
    this.syncRows();
    this.syncValueField();
    this.editorRef?.nativeElement?.addEventListener("ark-add", this.addHandler);
    this.editorRef?.nativeElement?.addEventListener("ark-delete", this.deleteHandler);
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Só um `rows` novo substitui o modelo: bulk, readonly ou theme mudando não podem apagar o que o usuário editou.
    if (changes.rows) this.syncRows();
    if (changes.valueField) this.syncValueField();
  }

  ngOnDestroy(): void {
    this.editorRef?.nativeElement?.removeEventListener("ark-add", this.addHandler);
    this.editorRef?.nativeElement?.removeEventListener("ark-delete", this.deleteHandler);
  }

  onChange(event: Event): void {
    // `change` borbulha: só o do editor chega ao app, não o de um campo de `valueField`.
    if (event.target === event.currentTarget) this.changed.emit(event as CustomEvent<{ rows: ArkKvRow[] }>);
  }

  private syncRows(): void {
    const el = this.editorRef?.nativeElement;
    if (el && this.rows) el.rows = this.rows;
  }

  // Função, então propriedade; só é gravada quando o app dá uma, para o editor sem ela não recriar as linhas. É código do
  // app: roda na zona do Angular também quando o editor a chama sozinho (uma linha nova), porque ele está fora da zona.
  private syncValueField(): void {
    const el = this.editorRef?.nativeElement;
    const { valueField } = this;
    if (!el || !(valueField || el.valueField)) return;
    el.valueField = valueField
      ? (context) => (NgZone.isInAngularZone() ? valueField(context) : this.zone.run(() => valueField(context)))
      : null;
  }
}
