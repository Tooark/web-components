/** Strings de interface e convenções de calendário de um idioma, compartilhadas por todos os componentes. */
export interface ArkLocale {
  /** Nomes dos 12 meses por extenso, de janeiro a dezembro. */
  months: string[];
  /** Abreviações dos 12 meses, na mesma ordem. */
  monthsShort: string[];
  /** Formas mínimas dos 12 meses, na mesma ordem. */
  monthsMin: string[];
  /** Nomes dos 7 dias da semana por extenso, começando no domingo. */
  weekdays: string[];
  /** Abreviações dos 7 dias da semana, na mesma ordem. */
  weekdaysShort: string[];
  /** Formas mínimas dos 7 dias, usadas no cabeçalho da grade. */
  weekdaysMin: string[];
  /** Rótulo do botão que volta para a data de hoje. */
  today: string;
  /** Rótulo do botão que limpa o valor. */
  clear: string;
  /** Rótulo acessível dos botões de fechar (toaster, dialog, drawer). */
  close: string;
  /** Primeiro dia da semana, de 0 (domingo) a 6 (sábado). */
  firstDayOfWeek: number;
  /** Rótulo acessível da seta que volta um mês. */
  previousMonth: string;
  /** Rótulo acessível da seta que avança um mês. */
  nextMonth: string;
  /** Rótulo acessível da seta que volta um ano, na lista de meses do calendário. */
  previousYear: string;
  /** Rótulo acessível da seta que avança um ano, na lista de meses do calendário. */
  nextYear: string;
  /** Rótulo acessível da seta que volta doze anos, na lista de anos do calendário. */
  previousYears: string;
  /** Rótulo acessível da seta que avança doze anos, na lista de anos do calendário. */
  nextYears: string;
  /** Rótulo acessível do botão que abre o calendário do datepicker. */
  openCalendar: string;
  /** Rótulo acessível do mesmo botão num datepicker só de hora. */
  openClock: string;
  /** Nome do popup do datepicker só de data. */
  chooseDate: string;
  /** Nome do popup do datepicker só de hora. */
  chooseTime: string;
  /** Nome do popup do datepicker de data e hora. */
  chooseDateTime: string;
  /** Descrição do campo do datepicker sem dica própria; `{format}` dá lugar ao formato esperado. */
  expectedFormat: string;
  /** O texto digitado no datepicker não é uma data; `{format}` dá lugar ao formato esperado. */
  invalidDate: string;
  /** O mesmo num datepicker só de hora. */
  invalidTime: string;
  /** A data digitada vem antes do `min`, sem `max`; `{min}` dá lugar à primeira data aceita. */
  dateFrom: string;
  /** A data digitada passa do `max`, sem `min`; `{max}` dá lugar à última data aceita. */
  dateUntil: string;
  /** A data digitada fica fora de `min` e `max`, que dão lugar a `{min}` e `{max}`. */
  dateBetween: string;
  /** Título da coluna de horas. */
  hours: string;
  /** Título da coluna que escolhe entre antes e depois do meio-dia, no formato de 12 horas. */
  dayPeriod: string;
  /** Antes do meio-dia, no formato de 12 horas. */
  am: string;
  /** Depois do meio-dia, no formato de 12 horas. */
  pm: string;
  /** Título da coluna de minutos. */
  minutes: string;
  /** Título da coluna de segundos. */
  seconds: string;
  /** Palavra "eventos", usada antes da contagem no rótulo acessível do dia ("eventos: 2"). */
  events: string;
  /** Rótulo da view de semana da agenda. */
  week: string;
  /** Rótulo da view de dia da agenda. */
  day: string;
  /** Rótulo da view de mês da agenda. */
  month: string;
  /** Rótulo da view de lista da agenda. */
  agenda: string;
  /** Rótulo da faixa de eventos de feriado. */
  holiday: string;
  /** Rótulo da faixa de eventos de dia inteiro. */
  allDay: string;
  /** Texto exibido quando o período não tem nenhum evento. */
  noEvents: string;
  /** Rótulo acessível do botão que dispensa um alerta. */
  dismiss: string;
  /** Rótulo do botão de copiar. */
  copy: string;
  /** Texto de confirmação depois de copiar. */
  copied: string;
  /** Nome da área que rola de um ark-code-block sem `aria-label` nem `filename`. */
  codeBlock: string;
  /** Texto exibido quando uma busca não encontra nada. */
  noResults: string;
  /** Quantas opções a busca deixou (anunciado pelo ark-combobox); `{count}` dá lugar ao número. */
  resultCount: string;
  /** Rótulo do botão que abre a lista de opções (ark-combobox). */
  showOptions: string;
  /** Nome do landmark do ark-breadcrumb quando ele não tem `label`. */
  breadcrumb: string;
  /** Rótulo do botão de remover de um ark-badge com `removable`; `{label}` é o texto do badge. */
  removeItem: string;
  /** Nome padrão do grupo do ark-stepper. */
  steps: string;
  /** Nome de um passo do ark-stepper; `{current}`, `{total}` e `{label}`. */
  stepOf: string;
  /** Estado de um passo concluído, depois do nome. */
  stepCompleted: string;
  /** Estado de um passo com erro, depois do nome. */
  stepError: string;
  /** Botão de voltar um passo (ark-stepper com `controls`). */
  previousStep: string;
  /** Botão de avançar um passo (ark-stepper com `controls`). */
  nextStep: string;
  /** Botão de reproduzir a sequência (ark-stepper com `autoplay-ms`). */
  play: string;
  /** Botão de pausar a sequência (ark-stepper com `autoplay-ms`). */
  pause: string;
  /** Nome da alça de baixo de um ark-slider com `range`; `{label}` é o rótulo do slider. */
  rangeMinimum: string;
  /** Nome da alça de cima de um ark-slider com `range`; `{label}` é o rótulo do slider. */
  rangeMaximum: string;
  /** Nome padrão do ark-timer. */
  timer: string;
  /** Anúncio de um marco da contagem regressiva; `{time}` é o tempo que falta, por extenso. */
  timeRemaining: string;
  /** Anúncio do fim da contagem regressiva. */
  timeUp: string;
  /** Tipo de um toast de sucesso, em palavras, para o leitor de tela. */
  toastSuccess: string;
  /** Tipo de um toast de informação. */
  toastInfo: string;
  /** Tipo de um toast de alerta; abre também o anúncio dele. */
  toastWarning: string;
  /** Tipo de um toast de erro; abre também o anúncio dele. */
  toastError: string;
  /** Placeholder e rótulo do campo de busca. */
  search: string;
  /** Texto exibido enquanto uma busca assíncrona está em andamento. */
  searching: string;
  /** Rótulo do botão que abre o seletor de arquivos. */
  chooseFile: string;
  /** Dica da área de soltar arquivos. */
  dropHint: string;
  /** Texto exibido quando nenhum arquivo foi escolhido. */
  noFile: string;
  /** Aviso exibido quando uma pasta é solta num campo de arquivo que não aceita pastas. */
  foldersNotAccepted: string;
  /** Aviso dos arquivos recusados pelo `accept` (com `strict-accept`); `{files}` dá lugar aos nomes. */
  typeNotAccepted: string;
  /** Aviso dos arquivos acima do `max-size`; `{size}` dá lugar ao limite e `{files}` aos nomes. */
  sizeExceeded: string;
  /** Rótulo do botão que abre o seletor de pastas. */
  chooseFolder: string;
  /** Dica da área de soltar quando o campo escolhe uma pasta. */
  dropFolderHint: string;
  /** Texto exibido quando nenhuma pasta foi escolhida. */
  noFolder: string;
  /** Contagem dos arquivos de uma pasta escolhida; `{count}` dá lugar ao número. */
  fileCount: string;
  /** Texto da lista enquanto uma pasta solta é lida. */
  readingFolder: string;
  /** Texto, só para o leitor de tela, que diz que um campo é obrigatório. */
  required: string;
  /** Rótulo acessível do botão que revela a senha. */
  showPassword: string;
  /** Rótulo acessível do botão que oculta a senha. */
  hidePassword: string;
  /** Rótulo acessível do spinner e de estados de carregamento. */
  loading: string;
  /** Nome acessível de uma barra de progresso sem outro nome. */
  progress: string;
  /** Rótulo do botão de adicionar. */
  add: string;
  /** Rótulo do modo de edição em massa do editor chave/valor. */
  bulkEdit: string;
  /** Rótulo do modo de edição em tabela do editor chave/valor. */
  tableEdit: string;
  /** Palavra "entradas", usada depois da contagem. */
  entries: string;
  /** Texto exibido quando o editor chave/valor está vazio. */
  noEntries: string;
  /** Rótulo acessível do botão que remove uma linha. */
  deleteRow: string;
  /** Nome de uma linha sem chave no editor chave/valor; `{row}` dá lugar à posição dela. */
  rowNumber: string;
  /** Nome do campo de chave sem `key-placeholder`, e o exemplo do modo em massa. */
  entryKey: string;
  /** Nome do campo de valor sem `value-placeholder`, e o exemplo do modo em massa. */
  entryValue: string;
  /** Nome do campo de descrição sem `description-placeholder`. */
  entryDescription: string;
  /** Rótulo acessível do indicador de alterações não salvas. */
  unsaved: string;
  /** Dica do "x" que fecha uma aba. */
  closeTab: string;
  /** Descrição de uma aba que fecha, para o leitor de tela: a tecla que a fecha. */
  closeTabHint: string;
  /** Nome da forma círculo (ark-shape-picker). */
  shapeCircle: string;
  /** Nome da forma quadrado. */
  shapeSquare: string;
  /** Nome da forma triângulo. */
  shapeTriangle: string;
  /** Nome da forma losango. */
  shapeDiamond: string;
  /** Nome da forma estrela. */
  shapeStar: string;
  /** Nome da forma hexágono. */
  shapeHexagon: string;
  /** Nome da forma cruz. */
  shapeCross: string;
  /** Nome da forma pentágono. */
  shapePentagon: string;
  /** Nome da forma lua. */
  shapeMoon: string;
  /** Nome da forma asterisco. */
  shapeAsterisk: string;
  /** Rótulo acessível da alça que redimensiona painéis. */
  resize: string;
  /** O mesmo com o nome do painel (`data-label`); `{label}` dá lugar a ele. */
  resizePanel: string;
  /** Botão que diminui um painel (ark-split-pane com `step-buttons`); `{label}` dá lugar ao nome dele. */
  shrinkPanel: string;
  /** Botão que aumenta um painel; `{label}` dá lugar ao nome dele. */
  growPanel: string;
  /** Um painel sem nome, nos dois botões; `{panel}` dá lugar à posição dele. */
  panelNumber: string;
  /** Rótulo acessível da coluna de tipo do editor chave/valor. */
  type: string;
  /** Rótulo acessível do cadeado que marca uma linha do editor chave/valor como segredo. */
  secret: string;
  /** Rótulo acessível da navegação de páginas (ark-pagination). */
  pagination: string;
  /** Rótulo acessível do botão que volta uma página. */
  previousPage: string;
  /** Rótulo acessível do botão que avança uma página. */
  nextPage: string;
  /** Rótulo acessível do botão de uma página; `{page}` dá lugar ao número. */
  pageNumber: string;
  /** Anúncio da página atual; `{page}` e `{count}` dão lugar à página e ao total de páginas. */
  pageOf: string;
  /** Rótulo do seletor de itens por página. */
  perPage: string;
  /** Resumo do intervalo exibido; `{from}`, `{to}` e `{total}` dão lugar aos números. */
  rangeOf: string;
  /** Rótulo acessível do seletor de visualização do ark-data-view. */
  viewMode: string;
  /** Rótulo da visualização em tabela. */
  viewTable: string;
  /** Rótulo da visualização em cards. */
  viewCards: string;
  /** Rótulo do seletor de ordenação e da opção sem ordenação. */
  sortBy: string;
  /** Palavra "crescente", usada no anúncio e nas opções de ordenação. */
  sortAscending: string;
  /** Palavra "decrescente", usada no anúncio e nas opções de ordenação. */
  sortDescending: string;
  /** Anúncio de uma ordenação aplicada; `{column}` e `{direction}` dão lugar à coluna e ao sentido. */
  sortedBy: string;
  /** Anúncio de uma ordenação removida. */
  sortCleared: string;
  /** Rótulo acessível da caixa que seleciona todos os itens visíveis. */
  selectAll: string;
  /** Rótulo acessível da caixa que seleciona um item; o texto principal do item vem depois. */
  selectRow: string;
  /** Contagem dos itens selecionados; `{count}` dá lugar ao número. */
  selectedCount: string;
  /** Rótulo do botão que limpa a seleção. */
  clearSelection: string;
  /** Rótulo acessível da alça que reordena um item; o texto principal do item vem depois. */
  reorder: string;
  /** Anúncio de um item reordenado; `{position}` e `{count}` dão lugar à posição nova e ao total. */
  movedTo: string;
  /** Item do menu da alça de reordenar que sobe o registro uma posição. */
  moveUp: string;
  /** Item do menu da alça de reordenar que desce o registro uma posição. */
  moveDown: string;
  /** Item do menu da alça de reordenar que leva o registro ao início da lista. */
  moveToStart: string;
  /** Item do menu da alça de reordenar que leva o registro ao fim da lista. */
  moveToEnd: string;
  /** Rótulo do botão que recolhe a navegação lateral. */
  collapse: string;
  /** Rótulo do botão que expande a navegação lateral recolhida. */
  expand: string;
}

/** Nome anterior de ArkLocale, mantido por compatibilidade. */
export type ArkDatepickerLocale = ArkLocale;
