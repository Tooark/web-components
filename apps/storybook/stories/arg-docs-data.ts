// Documentação dos parâmetros para a tabela da Docs (ver arg-docs.ts): descrição, tipo e padrão de cada atributo
// observado, os eventos e as propriedades JS de cada elemento. O texto segue o README; o README continua a referência.
import type { ArgDoc } from "./arg-docs";

type Doc = string | ArgDoc;

const SIZES = "xs | sm | md | lg | xl";
const INTENTS = "primary | secondary | success | warning | danger | info | neutral";
const THEME = "auto | light | dark";
const LANG = "en | pt | es | custom";
const ROUNDED = "none | xs | sm | md | lg | xl | full";

/** Atributos comuns a vários elementos; um elemento pode especializar o texto em ATTRS. */
export const SHARED: Record<string, Doc> = {
  size: { description: "Tamanho: a altura do controle vem do token `--ark-size-*`.", type: SIZES, default: "md" },
  intent: { description: "Intenção semântica de cor (tokens).", type: INTENTS, default: "primary" },
  theme: {
    description:
      "Força o lado claro ou escuro neste elemento e nos descendentes; sem ele segue o `color-scheme` da página.",
    type: THEME,
    default: "auto"
  },
  lang: {
    description:
      "Idioma das strings próprias do componente; uma região (`pt-BR`) usa a tabela da língua. Sem ele vale o padrão de `setArkLocale()`.",
    type: LANG,
    default: "en"
  },
  "locale-json": {
    description:
      "JSON com strings próprias, trocadas chave a chave por cima do idioma do `lang` (do inglês com `custom`; sem `lang`, do padrão de `setArkLocale()`). Chave desconhecida e JSON inválido são ignorados.",
    type: "JSON"
  },
  testid: {
    description: "Vira `data-testid` no elemento principal e, com o sufixo `-<parte>`, em cada parte interna.",
    type: "string"
  },
  disabled: "Desabilita o controle: fora do Tab, sem clique, sem envio no formulário.",
  label: { description: "Rótulo visível, desenhado pelo componente; também o nome acessível.", type: "string" },
  "aria-label": {
    description: "Nome acessível quando não há rótulo visível; espelhado no controle interno.",
    type: "string"
  },
  name: { description: "Nome do campo no formulário (`FormData`).", type: "string" },
  value: {
    description: "Valor do controle; o atributo é o padrão a que um `reset` do formulário volta.",
    type: "string"
  },
  placeholder: { description: "Texto de apoio enquanto o campo está vazio.", type: "string" },
  inputmode: {
    description:
      "O teclado que o celular mostra (`numeric`, `decimal`, `email`...); com `none`, nenhum. Copiado para o campo interno.",
    type: "string"
  },
  enterkeyhint: {
    description: "O que diz a tecla de confirmar do teclado do celular. Copiado para o campo interno.",
    type: "enter | done | go | next | previous | search | send"
  },
  autocapitalize: {
    description:
      "Maiúscula automática do teclado do celular: `none` num nome de usuário ou num código com letras. Copiado para o campo interno.",
    type: "none | off | sentences | on | words | characters"
  },
  autocorrect: {
    description: "Correção automática do teclado do celular. Copiado para o campo interno.",
    type: "on | off"
  },
  helper: { description: "Dica abaixo do campo, ligada a ele por `aria-describedby`.", type: "string" },
  error: "Estado de erro (`aria-invalid`), sem mensagem.",
  "error-message": {
    description: "Mensagem de erro abaixo do campo: marca `aria-invalid` e passa a ser o `aria-describedby`.",
    type: "string"
  },
  required: "Campo obrigatório (validação nativa do formulário).",
  readonly: "Somente leitura: o valor não muda, mas o campo continua focável.",
  rounded: { description: "Raio dos cantos, na escala do Tailwind.", type: ROUNDED, default: "lg" },
  "heading-level": {
    description: "Nível do título próprio do componente (`h1` a `h6`), sem mudar o visual.",
    type: "1 | 2 | 3 | 4 | 5 | 6"
  },
  open: "Aberto. Refletido: a fonte da verdade do estado do overlay.",
  href: { description: "Com ele um `<a>` esticado cobre o host e a navegação é a de um link.", type: "string" },
  target: {
    description:
      '`target` do link; `_blank` recebe `rel="noopener noreferrer"`, e o nome de uma janela não, como no `<a>` nativo.',
    type: "string"
  },
  color: { description: "Qualquer cor CSS no lugar do intent.", type: "color" },
  "accent-color": { description: "Cor CSS do destaque no lugar do intent.", type: "color" },
  events: { description: "Eventos, como JSON (ou a propriedade JS `events`).", type: "JSON" },
  "event-display": {
    description: "Como os eventos do dia aparecem: pontos, contagem ou lista.",
    type: "dots | count | list",
    default: "dots"
  },
  multiple: "Permite mais de um selecionado (ou aberto).",
  orientation: { description: "Eixo do layout.", type: "horizontal | vertical", default: "horizontal" },
  for: { description: "`id` do elemento gatilho (ou da faixa, no painel de abas).", type: "string" },
  heading: { description: "Título próprio do componente, desenhado no início do host.", type: "string" },
  hidden: "Atributo HTML `hidden`, observado para o componente acompanhar o estado.",
  "full-width": "Ocupa a largura toda do contêiner.",
  "soft-disabled": "Desabilitado só para a ação: continua no Tab e sob o ponteiro, com `aria-disabled`.",
  loading: "Em carregamento: spinner, `aria-busy` e cliques bloqueados.",
  "aria-hidden": {
    description: "Esconde da tecnologia assistiva; o componente só tira o que ele mesmo gravou.",
    type: "string"
  },
  "aria-labelledby": { description: "Ids dos elementos que nomeiam o host.", type: "string" },
  "aria-describedby": { description: "Ids dos elementos que descrevem o host.", type: "string" },
  checked: "Marcado.",
  type: { description: "Tipo do controle.", type: "string" },
  step: { description: "Passo entre valores.", type: "number", default: "1" },
  min: { description: "Mínimo.", type: "string" },
  max: { description: "Máximo.", type: "string" },
  variant: { description: "Variante visual.", type: "string" },
  side: { description: "Lado em que o painel abre ou fica.", type: "string" },
  status: { description: "Estado mostrado pelo componente.", type: "string" },
  format: { description: "Formato do texto.", type: "string" },
  position: { description: "Posição na tela.", type: "string" },
  collapsed: "Recolhido.",
  description: { description: "Descrição própria do componente.", type: "string" }
};

/** Atributos do ark-button, que o ark-copy-button herda. */
const BUTTON: Record<string, Doc> = {
  variant: {
    description: "`solid`, `outline`, `ghost`, `soft` ou qualquer intent (`primary`, `danger`...).",
    type: "solid | outline | ghost | soft | <intent>",
    default: "solid"
  },
  type: {
    description:
      "Tipo no formulário, como no `<button>`. Só dispara o envio ou o reset: `formaction`, `formnovalidate`, `name` e `value` não têm efeito.",
    type: "button | submit | reset",
    default: "button"
  },
  "icon-only": "Botão quadrado (`min-width` igual ao token de tamanho), para só um ícone; dê um `aria-label`.",
  href: "Vira link: um `<a>` esticado cobre o host; um clique simples emite `ark-navigate` cancelável.",
  download: {
    description: "Repassado ao `<a>`: vazio mantém o nome do arquivo da URL, um valor nomeia o arquivo.",
    type: "string"
  },
  status: {
    description: "Glifo de resultado no lugar do ícone (check ou alerta); `loading` vence; o app limpa.",
    type: "idle | success | error",
    default: "idle"
  },
  "status-label": {
    description:
      "Texto anunciado ao leitor de tela quando `status` vira `success` ou `error`; sem ele, nada é dito. O `status` com que o botão é montado não é anunciado.",
    type: "string"
  },
  "text-color": { description: "Cor CSS do texto, com `color`.", type: "color" },
  rounded: {
    description: "Raio dos cantos; `full` com `icon-only` é um botão redondo.",
    type: ROUNDED,
    default: "md"
  }
};

/** Por elemento: atributos cujo texto, tipo ou padrão não são os compartilhados. */
export const ATTRS: Record<string, Record<string, Doc>> = {
  "ark-button": BUTTON,
  "ark-copy-button": {
    ...BUTTON,
    value: { description: "Texto a copiar.", type: "string" },
    for: { description: "Id do elemento cujo `value` (ou `textContent`) é copiado.", type: "string" },
    "feedback-ms": { description: 'Tempo do estado "copiado" em ms.', type: "number", default: "1500" }
  },
  "ark-badge": {
    intent: { description: "Intenção de cor.", type: INTENTS, default: "neutral" },
    variant: { description: "Suave, sólido ou contorno.", type: "soft | solid | outline", default: "soft" },
    size: { description: "Tamanho do texto e do padding.", type: "xs | sm | md", default: "md" },
    rounded: { description: "Raio dos cantos.", type: ROUNDED, default: "full" },
    removable: "Botão de remover ao fim, nomeado com o texto do badge; emite `ark-remove` (remover é do app)."
  },
  "ark-alert": {
    intent: { description: "Cor do fundo suave e da borda.", type: INTENTS, default: "info" },
    variant: { description: "Caixa arredondada ou faixa de largura total.", type: "box | banner", default: "box" },
    dismissible: "Botão de fechar ao fim; fechar roda a saída e emite `ark-dismiss`.",
    live: { description: "Região viva: anuncia o conteúdo ao aparecer.", type: "polite | assertive | off" }
  },
  "ark-avatar": {
    name: { description: "Nome: vira as iniciais e o `aria-label`.", type: "string" },
    src: { description: "URL da imagem; sem ela, ou se falhar, as iniciais.", type: "string" },
    shape: { description: "Círculo ou quadrado de cantos arredondados.", type: "circle | square", default: "circle" },
    color:
      "Cor CSS própria: iniciais escurecidas sobre o fundo suave dela, ou fundo sólido com texto preto ou branco, o que se lê sobre ela.",
    variant: { description: "Fundo suave ou sólido.", type: "soft | solid", default: "soft" },
    size: { description: "Diâmetro de 1,5 a 4 rem.", type: SIZES, default: "md" }
  },
  "ark-kbd": { size: { description: "Altura mínima de 1 a 2 rem.", type: SIZES, default: "md" } },
  "ark-mark": {
    shape: {
      description: "Forma do símbolo.",
      type: "circle | square | triangle | diamond | star | hexagon | cross | pentagon | moon | asterisk",
      default: "circle"
    },
    color: { description: "Cor CSS; sem ela a cor do texto em volta.", type: "color" },
    size: {
      description: "Lado do SVG em px (número) ou qualquer comprimento CSS.",
      type: "number | length",
      default: "16"
    },
    label: {
      description:
        'Nome da marca: vira o `aria-label`, vence o que o app pôs nele, e o host passa a `role="img"`. Sem nenhum nome ela é decorativa (`aria-hidden`).',
      type: "string"
    },
    "aria-label": { description: "Nome da marca quando não há `label`.", type: "string" }
  },
  "ark-status-dot": {
    intent: { description: "Cor do ponto.", type: INTENTS, default: "neutral" },
    label: {
      description:
        'Nome do ponto: vira o `aria-label`, vence o que o app pôs nele, e o host passa a `role="img"`. Sem nenhum nome ele é decorativo (`aria-hidden`).',
      type: "string"
    },
    "aria-label": { description: "Nome do ponto quando não há `label`.", type: "string" },
    size: { description: "Diâmetro de 0,375 a 1 rem.", type: SIZES, default: "md" }
  },
  "ark-spinner": {
    size: { description: "Diâmetro de 0,75 a 2 rem.", type: SIZES, default: "md" },
    intent: { description: "Cor; sem ele herda a cor do texto em volta.", type: INTENTS },
    label: {
      description: "Texto só para leitor de tela; vence o `aria-label` do app. Padrão: a string `loading`.",
      type: "string"
    },
    "aria-label": { description: "Texto só para leitor de tela quando não há `label`.", type: "string" }
  },
  "ark-skeleton": {
    rows: {
      description: "Acima de 1, barras empilhadas no lugar do bloco (a última mais curta), até 50.",
      type: "number",
      default: "1"
    },
    animated: "Liga o brilho que varre o bloco; parado sob movimento reduzido.",
    rounded: { description: "Raio dos cantos.", type: ROUNDED, default: "lg" },
    color: { description: "Cor CSS base no lugar de `muted`.", type: "color" },
    ratio: {
      description: "Proporção de um placeholder de imagem (`16/9`, `1/1`, número); ignorado com `rows`.",
      type: "string"
    }
  },
  "ark-card": {
    heading: "Título próprio (`h2`, ou o nível de `heading-level`) no início do host.",
    padding: { description: "Padding do host: 0 / 0,75 / 1 / 1,5 rem.", type: "none | sm | md | lg", default: "md" },
    rounded: { description: "Raio dos cantos.", type: ROUNDED, default: "lg" },
    href: "Link esticado sobre o cartão inteiro, nomeado pelo título; emite `ark-navigate` cancelável.",
    target: "`target` do link do cartão.",
    "wrap-actions": {
      description:
        "As ações que não cabem ao lado do título quebram em linhas, em vez de o esmagar ou de sair do cartão.",
      type: "boolean",
      default: "false"
    }
  },
  "ark-code-block": {
    code: {
      description: "O código, como texto (nunca HTML); a propriedade também aceita a string.",
      type: "string"
    },
    language: { description: "Linguagem passada ao `highlight`.", type: "string" },
    filename: { description: "Nome do arquivo, no cabeçalho.", type: "string" },
    "line-numbers": "Números de linha, fora da seleção e da árvore de acessibilidade.",
    "highlight-lines": { description: "Linhas destacadas em `<mark>`.", type: "1,3-5" },
    wrap: "Quebra as linhas longas em vez de rolar na horizontal.",
    "max-height": { description: "Altura máxima antes de rolar (CSS).", type: "length" },
    copy: "Botão de copiar (`ark-copy-button`) no cabeçalho, com o código inteiro.",
    "aria-label": {
      description:
        'Nome da área que rola, que com rolagem é uma parada do Tab; sem ele, o `filename`, ou "Código" no idioma do bloco.',
      type: "string"
    }
  },
  "ark-empty": {
    heading: "Título próprio (`h3`, ou o nível de `heading-level`) no início do host.",
    description: { description: "Parágrafo próprio abaixo do título.", type: "string" }
  },
  "ark-input": {
    type: {
      description:
        "Tipo do `<input>` nativo. Qualquer outro vira `text`: para faixa use `ark-slider`; para arquivo, `ark-file-input`; para cor de uma paleta, `ark-color-swatches`; para data ou hora com calendário, `ark-datepicker`. `month` e `week` não têm equivalente.",
      type: "text | password | email | number | tel | url | search | date | time | datetime-local",
      default: "text"
    },
    label: "Rótulo: vira um `<label for>` próprio.",
    reveal:
      'Em `type="password"`, botão de mostrar/ocultar a senha. O envio ou o `reset` do formulário a esconde de novo.',
    autocomplete: { description: "Espelhado no `<input>`.", type: "string" },
    autofocus: "Espelhado no `<input>` (só no parse inicial da página).",
    maxlength: { description: "Espelhado no `<input>`.", type: "number" },
    minlength: { description: "Espelhado no `<input>`.", type: "number" },
    pattern: { description: "Espelhado no `<input>`.", type: "string" },
    spellcheck: { description: "Espelhado no `<input>`.", type: "string" },
    list: { description: "Id de um `<datalist>` da página com sugestões.", type: "string" },
    min: { description: "Espelhado no `<input>`.", type: "string" },
    max: { description: "Espelhado no `<input>`.", type: "string" },
    step: { description: "Espelhado no `<input>`.", type: "string" }
  },
  "ark-textarea": {
    rows: { description: "Linhas visíveis; com `autosize`, a altura mínima.", type: "number", default: "3" },
    "max-rows": { description: "Com `autosize`, o máximo de linhas antes de rolar.", type: "number" },
    autosize: "Cresce com o conteúdo (`field-sizing: content`, ou medido por JS).",
    monospace: "Fonte monoespaçada.",
    resize: { description: "Alça de redimensionar do navegador.", type: "vertical | none", default: "vertical" },
    autocomplete: { description: "Espelhado no `<textarea>`.", type: "string" },
    autofocus: "Espelhado no `<textarea>`.",
    maxlength: { description: "Espelhado no `<textarea>`.", type: "number" },
    minlength: { description: "Espelhado no `<textarea>`.", type: "number" },
    spellcheck: { description: "Espelhado no `<textarea>`.", type: "string" },
    wrap: { description: "Espelhado no `<textarea>`.", type: "string" }
  },
  "ark-select": {
    options: {
      description: "Opções como JSON (ou a propriedade JS `options`): `{ value, label, disabled?, group?, lang? }[]`.",
      type: "JSON"
    },
    placeholder: "Opção vazia, desabilitada e oculta, mostrada até algo ser escolhido.",
    value:
      "Valor selecionado; o atributo é o padrão a que um `reset` do formulário volta. Sem opção na lista, espera por ela."
  },
  "ark-checkbox": {
    checked: "Marcado; com `name`, um `reset` do formulário volta ao `checked` do HTML.",
    indeterminate: 'Estado misto (`aria-checked="mixed"`); o próximo clique o limpa.',
    value: { description: "Valor enviado quando marcado.", type: "string", default: "on" },
    label: "Rótulo próprio (`<label for>`); sem ele, `aria-label` ou os filhos nomeiam a caixa.",
    helper: "Dica abaixo do rótulo, que descreve a caixa.",
    variant: {
      description: "`card` transforma o host num cartão clicável com borda.",
      type: "default | card",
      default: "default"
    },
    size: { description: "Tamanho da caixa, na escala de espaçamento.", type: SIZES, default: "md" }
  },
  "ark-radio": {
    checked: "Marcado; marcar um desmarca os outros do grupo.",
    value: { description: "Valor enviado e publicado em `change` quando marcado.", type: "string", default: "on" },
    name: "Agrupa os rádios no mesmo formulário (ou raiz); dentro de um `ark-radio-group` o grupo é o host.",
    label: "Rótulo próprio; sem ele, `aria-label` ou os filhos nomeiam a opção.",
    helper: "Dica abaixo do rótulo, que descreve a opção.",
    variant: {
      description: "`card` transforma o host num cartão clicável.",
      type: "default | card",
      default: "default"
    }
  },
  "ark-radio-group": {
    value: "Valor do rádio marcado; atribuído marca o desse valor, removido desmarca todos (sem `change`).",
    name: "Gravado em cada rádio, para o formulário.",
    label: "Legenda própria do grupo, que o nomeia.",
    helper: "Mensagem abaixo dos rádios.",
    orientation: { description: "Coluna ou linha que quebra.", type: "vertical | horizontal", default: "vertical" },
    required: "`aria-required`; a validação é do app.",
    variant: { description: "Gravado em cada rádio (`card` faz cartões).", type: "default | card" }
  },
  "ark-switch": {
    checked: "Ligado; com `name`, um `reset` do formulário volta ao `checked` do HTML.",
    labels: "Mostra ON/OFF dentro do trilho.",
    "label-on": { description: "Texto do trilho ligado.", type: "string", default: "ON" },
    "label-off": { description: "Texto do trilho desligado.", type: "string", default: "OFF" },
    icons: "Ícones ✓/✕ no botão do trilho.",
    label: "Nome acessível (`aria-label` do trilho); os filhos são o rótulo visível.",
    "label-position": { description: "Texto antes ou depois do trilho.", type: "start | end", default: "end" },
    helper: "Dica abaixo do rótulo; o host vira uma grade de duas colunas.",
    value: { description: "Valor enviado quando ligado.", type: "string", default: "on" },
    color: "Cor CSS do trilho ligado no lugar do intent."
  },
  "ark-slider": {
    value: {
      description:
        'Número, ou "baixo,alto" com `range`; sem ele, o mínimo (ou o intervalo inteiro). O atributo é o padrão do `reset`.',
      type: "string"
    },
    min: { description: "Mínimo.", type: "number", default: "0" },
    max: { description: "Máximo.", type: "number", default: "100" },
    range: "Duas alças (intervalo).",
    marks: { description: "Marcas sob a faixa: JSON de números ou `{ value, label }`.", type: "JSON" },
    "show-value": "Mostra o valor na linha do rótulo.",
    label: "Rótulo próprio, que nomeia a alça.",
    size: { description: "Altura da faixa e da alça.", type: SIZES, default: "md" },
    intent: { description: "Cor do preenchimento e da borda da alça.", type: INTENTS, default: "primary" }
  },
  "ark-otp-input": {
    length: { description: "Quantidade de caixas (até 24).", type: "number", default: "6" },
    rows: {
      description:
        "Máximo de linhas em que as caixas se distribuem, para um código longo; com `auto`, uma linha, que só quebra onde elas não cabem.",
      type: "number | auto",
      default: "1"
    },
    type: {
      description: "O que entra: só dígitos ou letras e dígitos.",
      type: "numeric | alphanumeric",
      default: "numeric"
    },
    value: {
      description:
        "Código digitado, gravado aqui a cada tecla: numa ferramenta que grava a sessão, mascare o elemento.",
      type: "string"
    },
    label: "Nome do campo único (leitor de tela).",
    size: { description: "Tamanho da caixa pelo token `--ark-size-*`.", type: SIZES, default: "md" },
    intent: { description: "Cor da caixa ativa.", type: INTENTS, default: "primary" }
  },
  "ark-file-input": {
    accept: { description: "Tipos aceitos pelo seletor nativo (e pelo drop, com `strict-accept`).", type: "string" },
    capture: {
      description:
        "O celular abre a câmera no lugar do seletor: a da frente (`user`) ou a de trás (`environment`). Pede um `accept` de imagem ou vídeo; no computador nada muda.",
      type: "user | environment"
    },
    "strict-accept": "Aplica `accept` também aos arquivos soltos na zona; os recusados saem em `ark-reject`.",
    "max-size": {
      description: "Tamanho máximo em bytes; acima dele o arquivo é recusado (`ark-reject`).",
      type: "number"
    },
    transient: "Entrega os arquivos em `change` e esvazia (envio ao escolher), sem lista própria.",
    multiple: "Vários arquivos.",
    directory: "Seleção de uma pasta inteira.",
    required: "Sem arquivo, o envio para no campo, com a mensagem do navegador embaixo da zona e o foco no botão.",
    rounded: { description: "Cantos da zona.", type: ROUNDED, default: "lg" }
  },
  "ark-combobox": {
    options: {
      description:
        "Opções como JSON (ou a propriedade JS `options`): `{ value, label, description?, disabled?, lang? }[]`.",
      type: "JSON"
    },
    value:
      "Valor da opção escolhida, que guarda o rótulo mesmo depois de sair de `options`; um `reset` do formulário volta ao do HTML.",
    mode: {
      description: "`client` filtra as opções aqui; `server` só emite `ark-query` e deixa o filtro com o app.",
      type: "client | server",
      default: "client"
    },
    loading: "Em `server`, mostra e anuncia a string `searching` enquanto o app busca.",
    clearable: "Botão de limpar a escolha (só ponteiro).",
    placeholder: "Texto do campo vazio."
  },
  "ark-datepicker": {
    mode: { description: "Que parte do valor existe.", type: "datetime | date | time", default: "datetime" },
    input: "Campo com popup em vez dos painéis inline.",
    value: {
      description: "`YYYY-MM-DD[THH:mm:ss]` ou `HH:mm:ss`, em hora local; o padrão do `reset`.",
      type: "string"
    },
    format: {
      description:
        "Formato de exibição com `YYYY`/`MM`/`DD`/`HH`/`mm`/`ss`; o padrão segue `mode` e `lang` (mês/dia em `en` e `en-US`).",
      type: "string"
    },
    min: { description: "Primeiro dia aceito (`YYYY-MM-DD`), no calendário e na digitação.", type: "string" },
    max: { description: "Último dia aceito (`YYYY-MM-DD`), no calendário e na digitação.", type: "string" },
    seconds: "Coluna de segundos no relógio e no formato padrão.",
    "step-minutes": { description: "Passo dos minutos no relógio.", type: "number", default: "1" },
    "hours-format": { description: "24 h, ou 12 h com coluna AM/PM.", type: "24 | 12", default: "24" },
    "full-width": "Com `input`, o campo ocupa a largura do contêiner.",
    "keep-invalid": {
      description:
        "Com `input`, um texto recusado fica no campo, em erro e com a mensagem, até ser corrigido; o envio do formulário espera.",
      type: "boolean",
      default: "false"
    },
    "done-button": {
      description:
        'Com `input`, um botão no fim do popup com hora, que o fecha: nele escolher não fecha. Com `mode="date"` não aparece.',
      type: "boolean",
      default: "false"
    },
    inputmode: {
      description:
        "Com `input`, o teclado que o celular mostra no campo de texto; com `none`, nenhum: a data sai só do popup.",
      type: "string"
    },
    name: "Nome do input oculto com o valor ISO.",
    autocomplete: { description: "Com `input`, espelhado no campo de texto.", type: "string" },
    placeholder: "Texto do campo vazio; padrão o formato em minúsculas."
  },
  "ark-calendar": {
    value: { description: "`YYYY-MM-DD`, lido na hora local.", type: "string" },
    min: { description: "Primeiro dia selecionável (`YYYY-MM-DD`).", type: "string" },
    max: { description: "Último dia selecionável (`YYYY-MM-DD`).", type: "string" },
    events: {
      description:
        "`{ date, label?, color?, intent? }[]` como JSON ou propriedade JS. Um item sem `date` em texto é pulado.",
      type: "JSON"
    }
  },
  "ark-clock": {
    value: { description: "`HH:mm[:ss]`, sempre 24 h; o componente grava `HH:mm:ss`.", type: "string" },
    seconds: "Coluna de segundos.",
    "step-minutes": {
      description: "Passo dos minutos. Um valor fora dele fica como está, sem minuto marcado.",
      type: "number",
      default: "1"
    },
    "hours-format": {
      description: "24 h, ou 12 h com coluna AM/PM (textos `dayPeriod`, `am` e `pm` do idioma).",
      type: "24 | 12",
      default: "24"
    }
  },
  "ark-scheduler": {
    view: { description: "Vista.", type: "week | day | month | agenda", default: "week" },
    date: { description: "Data de referência (`YYYY-MM-DD`), acompanhada ao navegar.", type: "string" },
    events: { description: "`{ id?, title, start, end?, allDay?, location?, color?, intent? }[]`.", type: "JSON" },
    views: { description: "Limita o seletor de vista, separado por vírgula.", type: "string" },
    "hour-start": { description: "Primeira hora da grade.", type: "number", default: "0" },
    "hour-end": { description: "Última hora da grade.", type: "number", default: "24" },
    "slot-minutes": { description: "Minutos por faixa (15 a 60).", type: "number", default: "60" },
    "hours-format": { description: "24 h ou 12 h.", type: "24 | 12", default: "24" },
    intent: { description: "Cor dos eventos sem cor própria.", type: INTENTS, default: "primary" }
  },
  "ark-time": {
    datetime: {
      description: "ISO com fuso, hora local sem fuso ou só a data; a propriedade aceita `Date` ou ms.",
      type: "string"
    },
    format: {
      description: "Relativo, data, hora ou os dois.",
      type: "relative | date | time | datetime",
      default: "relative"
    }
  },
  "ark-timer": {
    duration: { description: "Segundos, `mm:ss` ou `hh:mm:ss`: conta para trás até zero.", type: "string" },
    deadline: {
      description: "Hora absoluta (ISO) em que expira; vence `duration`. Vazia ou inválida, vale como ausente.",
      type: "string"
    },
    running: "Rodando (refletido; `start()`/`pause()`).",
    "warn-at": { description: "Segundos restantes em que o tempo fica na cor de aviso.", type: "number" },
    "announce-at": {
      description: "Segundos restantes anunciados ao leitor de tela, ao passar por eles, separados por vírgula.",
      type: "string"
    },
    label: { description: 'Nome do `role="timer"`; padrão a string `timer`.', type: "string" },
    size: { description: "Tamanho do texto.", type: SIZES, default: "md" }
  },
  "ark-progress": {
    value: { description: "De 0 a `max`.", type: "number", default: "0" },
    max: { description: "Máximo.", type: "number", default: "100" },
    indeterminate: "Sem valor: um segmento varre a faixa em laço.",
    label: {
      description:
        "Nome acessível, que não aparece na tela: vira o `aria-label` e vence o que o app pôs nele. Sem nenhum nome, a string `progress` do idioma.",
      type: "string"
    },
    title: { description: "Dica do navegador; também o nome acessível quando não há outro.", type: "string" },
    "show-value": "Mostra a porcentagem.",
    variant: {
      description: 'Barra ou anel com o valor (ou `slot="center"`) no centro.',
      type: "bar | ring",
      default: "bar"
    },
    segments: { description: "Divide a faixa em blocos (N de M passos).", type: "number" },
    size: { description: "Altura da faixa de 0,25 a 1 rem.", type: SIZES, default: "md" },
    intent: { description: "Cor da barra.", type: INTENTS, default: "primary" }
  },
  "ark-pagination": {
    page: { description: "Página atual, a partir de 1.", type: "number", default: "1" },
    "page-size": { description: "Itens por página.", type: "number", default: "10" },
    total: { description: "Total de itens.", type: "number", default: "0" },
    "page-sizes": { description: "Opções do seletor de itens por página, separadas por vírgula.", type: "string" },
    siblings: { description: "Páginas de cada lado da atual, até 5.", type: "number", default: "1" }
  },
  "ark-tabs": {
    value: {
      description:
        "Aba ativa; sem ele a primeira habilitada. Gravado depois com um valor que não é de nenhuma aba, a faixa fica sem aba ativa até a dele chegar.",
      type: "string"
    },
    variant: { description: "Estilo da faixa.", type: "underline | chips | editor", default: "underline" },
    rounded: { description: "Cantos das abas; o padrão depende da variante.", type: ROUNDED },
    fill: { description: "Pintura da aba ativa.", type: "none | soft | solid" },
    label: "Nome da faixa: vira o `aria-label` e vence o que o app pôs nele.",
    "aria-label": { description: "Nome da faixa quando não há `label`.", type: "string" }
  },
  "ark-tab": {
    value: { description: "Identificador da aba.", type: "string" },
    selected: "Ativa (gravado pela faixa).",
    controls: { description: "Id do painel (`aria-controls`).", type: "string" },
    closable:
      'Na variante `editor`, "x" de fechar para o ponteiro (fora do Tab e da árvore de acessibilidade); Delete também fecha, e a aba diz isso ao leitor de tela.',
    dirty: 'Ponto de "não salvo" nomeado para o leitor de tela.',
    variant: { description: "Propagado pela faixa.", type: "underline | chips | editor" },
    rounded: { description: "Propagado pela faixa.", type: ROUNDED },
    fill: { description: "Propagado pela faixa.", type: "none | soft | solid" }
  },
  "ark-tab-panel": {
    value: { description: "`value` da aba a que pertence.", type: "string" },
    for: "Id da faixa, quando o painel fica noutro lugar."
  },
  "ark-accordion": {
    multiple: "Várias seções abertas ao mesmo tempo.",
    animated: "Anima a altura das seções ao abrir e fechar (gravado em cada uma).",
    variant: { description: "Moldura com borda ou só os divisores.", type: "outline | ghost", default: "outline" },
    rounded: { description: "Cantos da moldura.", type: ROUNDED, default: "lg" }
  },
  "ark-accordion-item": {
    heading: "Texto do botão do cabeçalho.",
    open: "Seção aberta (refletido).",
    animated: "Anima a altura ao abrir e fechar; dentro de um accordion vem dele.",
    value: { description: "Identificador publicado em `ark-toggle`.", type: "string" },
    disabled: "Desabilita o botão da seção."
  },
  "ark-breadcrumb": {
    label: "Nome do landmark; padrão a string `breadcrumb`.",
    separator: { description: "Glifo entre os itens.", type: "chevron | slash | dot", default: "chevron" },
    size: { description: "Tamanho do texto.", type: SIZES, default: "md" },
    intent: { description: "Anel de foco dos links.", type: INTENTS, default: "primary" }
  },
  "ark-breadcrumb-item": {
    href: "Link esticado sobre o item; um clique simples emite `ark-navigate` cancelável.",
    current: 'Página atual (`aria-current="page"`, sem link); sem ele vale o último item.',
    separator: { description: "Gravado pela trilha.", type: "chevron | slash | dot" }
  },
  "ark-stepper": {
    value: { description: "Índice do passo atual, a partir de 0.", type: "number", default: "0" },
    variant: { description: "Número e rótulo, ou só um ponto.", type: "numbers | dots", default: "numbers" },
    orientation: {
      description: "Linha ou coluna (os filhos do passo viram descrição).",
      type: "horizontal | vertical",
      default: "horizontal"
    },
    linear: "Só os passos concluídos e o seguinte ao atual respondem.",
    controls: "Botões próprios de anterior e próximo; na ponta, com `aria-disabled`.",
    "autoplay-ms": {
      description:
        "Avança sozinho nesse intervalo, pulando os passos desabilitados; pausa com foco ou ponteiro dentro e para sob movimento reduzido.",
      type: "number"
    },
    label: "Nome do grupo; padrão a string `steps`."
  },
  "ark-step": {
    label: "Texto do passo.",
    status: { description: "Estado do passo.", type: "incomplete | complete | error", default: "incomplete" },
    disabled: "Fora da navegação; em todos os passos, um indicador só de leitura."
  },
  "ark-timeline": {
    orientation: {
      description: "`horizontal` põe os itens lado a lado, com a linha entre os marcadores.",
      type: "vertical | horizontal",
      default: "vertical"
    }
  },
  "ark-timeline-item": {
    heading: "Título do evento.",
    datetime: {
      description: "`YYYY-MM-DD[THH:mm]` em hora local ou ISO com fuso, mostrado por um `ark-time`.",
      type: "string"
    },
    "time-format": {
      description: "Formato do `ark-time` da data.",
      type: "relative | date | time | datetime",
      default: "date"
    },
    intent: {
      description: "Cor do marcador. Só cor: escreva o estado também no texto, ou num ícone com nome.",
      type: INTENTS,
      default: "neutral"
    }
  },
  "ark-nav": {
    variant: {
      description: "Coluna lateral, barra horizontal ou abas de rodapé.",
      type: "sidebar | navbar | tabbar",
      default: "sidebar"
    },
    side: { description: "Lado da borda e do chevron (sidebar).", type: "left | right", default: "left" },
    value: { description: "`value` (ou `href`) do item atual; o componente grava `current` nele.", type: "string" },
    collapsed: "Recolhido: a sidebar vira um trilho de ícones; a navbar fica só com ícones.",
    collapsible: {
      description:
        "Botão próprio de recolher: trilho de ícones, ou tudo escondido menos o cabeçalho. Sem o atributo, ou com `false`, não há botão.",
      type: "rail | hidden | false"
    },
    label: "Nome do landmark: vira o `aria-label` e vence o que o app pôs nele.",
    "aria-label": { description: "Nome do landmark quando não há `label`.", type: "string" },
    size: { description: "Tamanho dos itens; vence o de cada um.", type: SIZES, default: "md" },
    intent: { description: "Cor do item atual e do foco; vence a de cada item.", type: INTENTS, default: "primary" }
  },
  "ark-nav-item": {
    label: "Texto do item, desenhado pelo componente.",
    value: { description: "Identificador no evento e no `value` do nav; padrão o `href`.", type: "string" },
    href: 'Link real esticado sobre o item; sem ele o host é `role="button"`.',
    current: 'Item atual (`aria-current="page"`).',
    divider: 'Vira um separador (`role="separator"`).',
    intent: { description: "Cor do item; a do nav vence enquanto ele a tem.", type: INTENTS, default: "primary" },
    variant: { description: "Propagado pelo nav.", type: "sidebar | navbar | tabbar" }
  },
  "ark-nav-group": {
    label: "Título do grupo.",
    expandable: "O título vira um botão que mostra e esconde os itens.",
    open: "Grupo expandido (refletido).",
    variant: { description: "Propagado pelo nav.", type: "sidebar | navbar | tabbar" }
  },
  "ark-menu": {
    for: "Id do gatilho: ganha `aria-haspopup`, `aria-expanded` e `aria-controls`; o clique alterna o menu.",
    open: "Aberto (refletido do estado do popover).",
    align: { description: "Alinhamento com o gatilho.", type: "start | end", default: "start" },
    direction: {
      description: "Abre para baixo ou para cima; vira quando não há espaço.",
      type: "down | up",
      default: "down"
    },
    size: { description: "Propagado aos itens.", type: SIZES, default: "md" }
  },
  "ark-menu-item": {
    value: { description: "Publicado em `ark-select`.", type: "string" },
    intent: { description: "`danger` para ações destrutivas; qualquer intent colore texto e hover.", type: INTENTS },
    checked: { description: 'Vira `menuitemcheckbox`; `"false"` é um desmarcado.', type: "true | false" },
    divider: "Vira um separador.",
    static: "Conteúdo não interativo (nome e e-mail do usuário).",
    size: { description: "Propagado pelo menu.", type: SIZES }
  },
  "ark-menu-group": {
    label: "Cabeçalho próprio do grupo, que o nomeia.",
    size: { description: "Propagado pelo menu.", type: SIZES }
  },
  "ark-popover": {
    for: 'Id do gatilho: ganha `aria-haspopup="dialog"`, `aria-expanded` e `aria-controls`.',
    open: "Aberto (refletido).",
    side: {
      description: "Lado do gatilho; vira quando não há espaço.",
      type: "bottom | top | left | right",
      default: "bottom"
    },
    trigger: {
      description: "Também abre com o ponteiro parado sobre o gatilho.",
      type: "click | hover",
      default: "click"
    },
    label:
      'Nome do painel (`role="dialog"`): vira o `aria-label` e vence o que o app pôs nele. Sem nenhum dos dois, o gatilho.'
  },
  "ark-tooltip": {
    content: { description: 'Texto da dica; conteúdo rico vai num filho `slot="content"`.', type: "string" },
    side: {
      description: "Lado do gatilho; vira quando não há espaço.",
      type: "top | bottom | left | right",
      default: "top"
    },
    delay: { description: "Ms antes de abrir no hover (o foco abre na hora).", type: "number", default: "200" },
    open: "Aberta (refletido)."
  },
  "ark-dialog": {
    size: {
      description: "Largura predefinida; `full` ocupa a janela.",
      type: "sm | md | lg | xl | full",
      default: "md"
    },
    width: { description: "Largura CSS (número = px), acima do `size`.", type: "length" },
    height: { description: "Altura CSS; sem ela a do conteúdo.", type: "length" },
    label: "Título próprio e nome acessível; sem ele dê um `aria-label` ao host.",
    "no-close-button": "Sem o botão de fechar do cabeçalho.",
    persistent: "Esc e o clique no fundo não fecham.",
    "no-scroll-lock": "A página continua rolando com o diálogo aberto."
  },
  "ark-drawer": {
    side: { description: "Borda de onde o painel entra.", type: "left | right | top | bottom", default: "right" },
    mode: {
      description: "Sobreposto (top layer) ou no fluxo da página.",
      type: "overlay | inline",
      default: "overlay"
    },
    size: { description: "Largura (ou altura) do painel.", type: "sm | md | lg | comprimento CSS", default: "md" },
    label: "Título do cabeçalho e nome acessível.",
    "no-close-button": "Sem o botão de fechar.",
    persistent: "Esc e o clique no fundo não fecham.",
    "no-scroll-lock": "A página continua rolando com o painel aberto."
  },
  "ark-command-palette": {
    placeholder: "Texto do campo de busca; padrão a string `search`.",
    hotkey: {
      description:
        "Atalho que abre e fecha de qualquer lugar (`mod+k`, `/`). Sem Ctrl, Cmd nem Alt ele é digitado num campo de texto, e o app precisa deixar a pessoa desligá-lo.",
      type: "string"
    },
    filter: "Filtra os itens aqui pelo `label` (sem ele só emite `ark-query`).",
    "query-delay": { description: "Debounce de `ark-query` em ms.", type: "number", default: "150" },
    label: 'Nome do painel (`role="dialog"`): vira o `aria-label` e vence o que o app pôs nele.',
    hint: { description: "Mensagem com o campo vazio, no lugar de `noResults`.", type: "string" },
    busy: "Busca em andamento: mostra `searching` e `aria-busy`.",
    "no-scroll-lock": "A página continua rolando com a paleta aberta."
  },
  "ark-command-item": {
    value: { description: "Publicado em `ark-select`.", type: "string" },
    group: { description: "Seção em que o item aparece.", type: "string" },
    label: "Texto usado no filtro e como nome; padrão o conteúdo.",
    disabled: "Visível mas não selecionável."
  },
  "ark-toaster": {
    position: {
      description: "Canto da pilha.",
      type: "top-left | top-center | top-right | bottom-left | bottom-center | bottom-right",
      default: "bottom-right"
    },
    "rich-colors": "Borda e fundo na cor do tipo do toast; sem ele, só o ícone tem a cor.",
    "close-button": {
      description: 'Botão de fechar em cada toast (`"false"` esconde).',
      type: "boolean",
      default: "true"
    },
    "max-visible": {
      description: "Toasts visíveis ao mesmo tempo; o resto espera na fila.",
      type: "number",
      default: "4"
    },
    duration: {
      description:
        "Ms até dispensar sozinho; `0` ou `Infinity` mantêm até fechar. O prazo para com o ponteiro ou o foco num toast e com a aba oculta.",
      type: "number",
      default: "4000"
    }
  },
  "ark-data-view": {
    columns: {
      description: "Colunas como JSON (sem funções); a propriedade JS aceita `render`/`compare`.",
      type: "JSON"
    },
    rows: { description: "Registros como JSON; a propriedade JS mantém os objetos por referência.", type: "JSON" },
    "row-key": { description: "Campo que identifica o registro.", type: "string", default: "id" },
    total: { description: 'Em `mode="server"`, o total de registros para contar as páginas.', type: "number" },
    view: { description: "Tabela, cartões ou automático pela largura.", type: "auto | table | cards", default: "auto" },
    "no-view-selector": "Esconde o seletor de vista (a `view` continua decidindo).",
    breakpoint: {
      description: "Largura do host (px) abaixo da qual `auto` vira cartões.",
      type: "number",
      default: "640"
    },
    mode: { description: "Quem filtra, ordena e pagina.", type: "client | server", default: "client" },
    page: { description: "Página atual.", type: "number", default: "1" },
    "page-size": { description: "Liga a paginação com esse tamanho.", type: "number" },
    "page-sizes": { description: "Opções do seletor de tamanho de página.", type: "string" },
    sort: { description: "`chave:asc` ou `chave:desc`.", type: "string" },
    search: { description: "Texto da busca.", type: "string" },
    searchable: "Campo de busca próprio.",
    "search-placeholder": { description: "Placeholder da busca.", type: "string" },
    "search-debounce": { description: "Debounce da busca em ms.", type: "number", default: "300" },
    selectable: "Caixa de seleção por registro e selecionar tudo.",
    reorderable: "Alça de reordenar por registro (arraste, setas, menu).",
    clickable: "Linhas e cartões focáveis que emitem `ark-row-click`.",
    loading: "Em `server`, esqueletos ou linhas esmaecidas enquanto carrega.",
    "card-columns": { description: "Colunas da grade de cada cartão (1 a 4).", type: "number", default: "2" },
    label: "Nome da tabela/lista.",
    size: { description: "Densidade.", type: SIZES, default: "md" }
  },
  "ark-kv-editor": {
    rows: {
      description:
        "Linhas iniciais como JSON (`{ id, key, value, enabled, type?, secret?, description? }[]`); a propriedade JS é a fonte.",
      type: "JSON"
    },
    bulk: "Modo em massa: uma textarea no lugar da tabela, com os valores secretos em claro.",
    "bulk-format": { description: "Formato do modo em massa.", type: "lines | json", default: "lines" },
    types: { description: "Tipos de valor oferecidos por linha, separados por vírgula.", type: "string" },
    secret: "Coluna de cadeado por linha (valor como senha).",
    description: { description: "Coluna de descrição por linha.", type: "boolean", default: "false" },
    "key-placeholder": { description: "Placeholder do campo de chave.", type: "string" },
    "value-placeholder": { description: "Placeholder do campo de valor.", type: "string" },
    "description-placeholder": { description: "Placeholder do campo de descrição.", type: "string" },
    "stack-rows": {
      description: "Numa lista estreita os campos de cada linha ficam um embaixo do outro, em vez de encolher.",
      type: "boolean",
      default: "false"
    },
    autocapitalize: {
      description:
        "Maiúscula automática do teclado do celular nos campos de chave e de valor e no modo em massa: `none` para o nome de uma variável.",
      type: "none | off | sentences | on | words | characters"
    },
    autocorrect: {
      description: "Correção automática do teclado do celular nos campos de chave e de valor e no modo em massa.",
      type: "on | off"
    },
    readonly: "Só leitura: sem editar, adicionar ou apagar."
  },
  "ark-split-pane": {
    direction: { description: "Lado a lado ou empilhado.", type: "horizontal | vertical", default: "horizontal" },
    sizes: { description: "Porcentagens dos painéis, separadas por vírgula; reescrito a cada arraste.", type: "string" }
  },
  "ark-carousel": {
    "slides-per-view": { description: "Slides visíveis por vez.", type: "number", default: "1" },
    gap: { description: "Espaço entre slides em px.", type: "number", default: "12" },
    "start-index": { description: "Slide inicial.", type: "number", default: "0" },
    loop: "Volta ao início depois do último.",
    autoplay: "Avança sozinho; pausa com hover ou foco e desliga sob movimento reduzido.",
    "autoplay-delay": { description: "Intervalo do autoplay em ms.", type: "number", default: "4200" },
    "show-dots": { description: 'Pontos de navegação (`"false"` esconde).', type: "boolean", default: "true" },
    "show-arrows": { description: 'Setas (`"false"` esconde).', type: "boolean", default: "true" },
    "drag-free": "Arraste livre, sem encaixar.",
    snap: { description: "Encaixe da rolagem.", type: "mandatory | proximity", default: "mandatory" }
  },
  "ark-color-swatches": {
    colors: { description: "`{ name, value }[]` como JSON ou propriedade JS.", type: "JSON" },
    value: { description: "Cor selecionada (o `value` da amostra).", type: "string" },
    name: { description: "Nome com que a cor vai ao `FormData`; sem ele, fora do formulário.", type: "string" },
    label: "Nome do grupo de rádios: vira o `aria-label` e vence o que o app pôs nele.",
    size: { description: "Lado das amostras de 1 a 2,5 rem.", type: SIZES, default: "md" }
  },
  "ark-shape-picker": {
    value: { description: "Forma selecionada.", type: "string" },
    name: { description: "Nome com que a forma vai ao `FormData`; sem ele, fora do formulário.", type: "string" },
    shapes: { description: "Formas oferecidas, separadas por vírgula, nessa ordem.", type: "string" },
    color: "Cor CSS em que as formas são desenhadas.",
    label: "Nome do grupo de rádios: vira o `aria-label` e vence o que o app pôs nele.",
    size: { description: "Tamanho das opções.", type: SIZES, default: "md" }
  },
  "ark-toggle": {
    pressed: "Pressionado (`aria-pressed`).",
    variant: {
      description: "`chip`: uma pílula que ganha a cor do `intent` quando pressionada.",
      type: "default | chip",
      default: "default"
    },
    value: { description: "Publicado em `change` e usado pelo `ark-toggle-group`.", type: "string" }
  },
  "ark-toggle-group": {
    value: { description: "Valor(es) selecionado(s); separados por vírgula com `multiple`.", type: "string" },
    name: {
      description: "Nome com que os valores vão ao `FormData` (uma entrada por valor); sem ele, fora do formulário.",
      type: "string"
    },
    multiple: "Vários itens pressionados ao mesmo tempo.",
    orientation: { description: "Faixa ou coluna.", type: "horizontal | vertical", default: "horizontal" },
    variant: {
      description: "`chip`: pílulas soltas em vez da faixa de segmentos, gravado nos itens.",
      type: "default | chip",
      default: "default"
    },
    intent: {
      description: 'Cor dos itens pressionados com `variant="chip"`; na faixa de segmentos não muda nada.',
      type: INTENTS,
      default: "primary"
    }
  },
  "ark-button-group": {
    spaced: "Botões separados pelo gap do `size`, em vez de colados.",
    "full-width":
      "O grupo ocupa a largura toda e reparte entre os botões; na vertical, cada um tem a altura do próprio rótulo.",
    label: "Nome do grupo (`aria-label`).",
    variant: { description: "Gravado em cada botão.", type: "solid | outline | ghost | soft | <intent>" },
    rounded: { description: "Cantos externos do grupo.", type: ROUNDED, default: "md" }
  },
  "ark-tree": {
    selection: { description: "Como as linhas se selecionam.", type: "none | single | multiple", default: "none" },
    checkboxes: "Com `multiple`, uma caixa por nó que marca em vez de selecionar.",
    propagate: "Marcar um pai marca os descendentes e o pai fica `mixed` quando só parte está marcada.",
    value: { description: "Valores selecionados ou marcados (um em `single`, JSON em `multiple`).", type: "string" },
    label: "Nome da árvore: vira o `aria-label` e vence o que o app pôs nele.",
    icons: { description: "Ícones embutidos de pasta e arquivo, ou nenhum.", type: "files | none" },
    "icon-color": { description: "Cor CSS dos ícones embutidos.", type: "color" },
    size: { description: "Altura das linhas.", type: SIZES, default: "md" }
  },
  "ark-tree-item": {
    value: { description: "Identidade do nó nos eventos e no `value` da árvore.", type: "string" },
    label: "Texto do nó (também usado pela busca por letras).",
    icon: { description: "Ícone embutido deste nó.", type: "folder | file | none" },
    expanded: "Ramo aberto (refletido).",
    lazy: "Mostra o chevron sem filhos ainda (carregamento sob demanda).",
    loading: "Spinner no lugar do chevron e `aria-busy`.",
    selected: "Selecionado (gravado pela árvore).",
    checked: { description: "Marcado, desmarcado ou misto (gravado pela árvore).", type: "true | false | mixed" },
    disabled: "Fora da seleção e da ativação.",
    size: { description: "Propagado pela árvore.", type: SIZES }
  },
  "ark-diagram": {
    selected: {
      description:
        "Id do nó selecionado, com o anel nos dois modos; com `interactive`, o clique, Enter e Espaço reescrevem e Esc limpa. Aqui é um id, não um booleano.",
      type: "string"
    },
    interactive: {
      description:
        'Nós focáveis (uma parada de Tab, setas, Home e End) e selecionáveis; o host vira `role="group"` e cada nó um botão com `aria-pressed`.',
      type: "boolean",
      default: "false"
    },
    "selected-edge": {
      description:
        "Id da aresta selecionada, com a faixa nos dois modos. A seleção é uma só: gravar este atributo tira o `selected`, e o contrário também.",
      type: "string"
    },
    "selectable-edges": {
      description:
        "Com `interactive`, as arestas também são botões: clique na linha ou no rótulo, setas, Enter e Espaço. Uma aresta do `spec` com `selectable` vence o atributo.",
      type: "boolean",
      default: "false"
    },
    "edge-routing": {
      description:
        "Traçado das arestas: `straight` (direto, ou em linha reta entre os pontos da rota) ou `orthogonal` (só trechos horizontais e verticais, de quina em ângulo reto). Uma aresta do `spec` com `routing` vence o atributo.",
      type: "straight | orthogonal",
      default: "straight"
    },
    "no-flow": { description: "Desliga o ponto animado das arestas acesas.", type: "boolean", default: "false" },
    "aria-label": 'Nome do diagrama; sem ele, "Diagram" no idioma do elemento.'
  },
  "ark-chart": {
    palette: {
      description: "Cores das séries: as do ECharts ou os tokens da biblioteca.",
      type: "default | tokens",
      default: "default"
    },
    renderer: { description: "Renderizador do ECharts.", type: "canvas | svg", default: "canvas" },
    height: { description: "Altura do gráfico (CSS).", type: "length", default: "320px" },
    "auto-resize": {
      description: 'Acompanha o tamanho do contêiner (`"false"` desliga).',
      type: "boolean",
      default: "true"
    },
    table: {
      description:
        'Tabela de dados lida da `option` (barras e linhas num eixo de categorias ou num `dataset`, uma pizza): `sr-only` só para leitores de tela, `visible` embaixo do gráfico, numa área que rola e recebe o Tab quando não cabe. Com ela o canvas fica `aria-hidden` e o host nomeado vira `role="figure"`. Fica sem tabela a `option` que ela não sabe ler e a que muda o desenho sozinha (`timeline`, `options`, `media` que troca dados).',
      type: "sr-only | visible"
    },
    "aria-label":
      'Nome do gráfico (`role="img"`, ou `role="figure"` com `table`); com `option.aria` e sem tabela, o texto gerado vira a descrição.'
  },
  "ark-code-editor": {
    language: {
      description: "Gramática embutida; `text` para uma do app via `extensions`.",
      type: "json | javascript | yaml | text",
      default: "text"
    },
    "min-height": { description: "Altura mínima (CSS).", type: "length" },
    "max-height": { description: "Altura máxima antes de rolar (CSS).", type: "length" },
    "line-numbers": { description: "Numeração das linhas.", type: "boolean", default: "true" },
    fold: { description: "Dobradura de blocos.", type: "boolean", default: "true" },
    wrap: "Quebra de linha.",
    "indent-style": { description: "Espaços ou tabulação.", type: "space | tab", default: "space" },
    "indent-size": { description: "Largura da indentação.", type: "number", default: "2" },
    "line-ending": {
      description: "Fim de linha no `value` (o documento é sempre LF por dentro).",
      type: "auto | lf | crlf",
      default: "auto"
    },
    "tab-indent": { description: "Tab indenta (Esc e Tab saem do editor).", type: "boolean", default: "true" },
    "tab-hint": "Mostra embaixo do editor como sair dele enquanto o Tab recua; o leitor de tela lê a frase sempre.",
    autocomplete: { description: "Autocompletar.", type: "boolean", default: "true" },
    "mark-unknown-variables": "Marca `{{variavel}}` fora de `variableKeys`.",
    "single-line": "Uma linha só: quebras de linha são tiradas.",
    value: { description: "Conteúdo.", type: "string" },
    size: { description: "Tamanho do texto.", type: SIZES, default: "md" }
  },
  "ark-wysiwyg-editor": {
    toolbar: {
      description: "Grupos e itens da barra, separados por vírgula; `all`; `none`.",
      type: "string",
      default: "style,marks,lists,link,blocks,clear,history"
    },
    editable: {
      description:
        '`"false"` deixa só leitura: o Tab chega ao texto e o leitor de tela diz que ele não pode ser mudado.',
      type: "boolean",
      default: "true"
    },
    colors: { description: "JSON de cores CSS para o texto.", type: "JSON" },
    highlights: { description: "JSON de cores CSS para o realce.", type: "JSON" },
    "max-file-size": {
      description: "Tamanho máximo de um arquivo enviado, em bytes.",
      type: "number",
      default: "10 MiB"
    },
    "aria-label": 'Nome do conteúdo editável (`role="textbox"`).'
  }
};

/** Eventos emitidos por cada elemento (`CustomEvent` com `bubbles` e `composed`, salvo os nativos). */
export const EVENTS: Record<string, Record<string, Doc>> = {
  "ark-button": {
    "ark-navigate":
      "Com `href`, antes de o navegador seguir o link: cancelável (`detail: { href, value }`, os dois com o `href`)."
  },
  "ark-copy-button": {
    "ark-copy": "Depois de copiar (`detail: { value }`).",
    "ark-navigate":
      "Com `href` (herdado do `ark-button`), antes de seguir o link: cancelável (`detail: { href, value }`); o clique também copia."
  },
  "ark-badge": { "ark-remove": "Clique no botão de remover (com `removable`)." },
  "ark-alert": { "ark-dismiss": "Depois da saída, ao fechar." },
  "ark-card": {
    "ark-navigate":
      "Com `href`, um clique simples no cartão: cancelável (`detail: { href, value }`, os dois com o `href`)."
  },
  "ark-input": {
    input: "Nativo, do `<input>` interno; sobe pelo host.",
    change: "Nativo, do `<input>` interno; sobe pelo host."
  },
  "ark-textarea": { input: "Nativo, do `<textarea>` interno.", change: "Nativo, do `<textarea>` interno." },
  "ark-select": { change: "Escolha nova (`detail: { value }`); o `input` nativo também sobe." },
  "ark-checkbox": { change: "Alternou (`detail: { checked }`)." },
  "ark-radio": { change: "Só no rádio que ganhou a marca (`detail: { value }`)." },
  "ark-radio-group": { change: "Um só, consolidado (`detail: { value }`)." },
  "ark-switch": { change: "Alternou (`detail: { checked }`)." },
  "ark-slider": {
    input: "Enquanto a alça se move (`detail: { value }` ou `{ values }`).",
    change: "Ao soltar, ou a cada tecla."
  },
  "ark-otp-input": {
    "ark-complete": "O código chegou a `length` (`detail: { value }`).",
    input: "Nativo, do campo.",
    change: "Nativo, do campo."
  },
  "ark-file-input": {
    change: "Seleção nova (`detail: { files }`).",
    "ark-reject": "Arquivos recusados (`detail: { files, reason }`)."
  },
  "ark-combobox": {
    change: "Escolha nova (`detail: { value, option }`).",
    "ark-query": "A cada tecla (`detail: { query }`)."
  },
  "ark-datepicker": {
    "ark-change": "Valor novo (`detail: { value, date }`).",
    "ark-invalid": "Texto digitado que não virou valor (`detail: { text, reason, message }`)."
  },
  "ark-calendar": { "ark-change": "Dia escolhido ou limpo (`detail: { value, date, events }`)." },
  "ark-clock": { "ark-change": "Hora escolhida (`detail: { value }`, `HH:mm:ss`)." },
  "ark-scheduler": {
    "ark-event-click": "Clique num evento (`detail: { event, id }`).",
    "ark-slot-click":
      "Clique numa faixa vazia (`detail: { start, end, allDay }`); na semana e no dia, só pelo ponteiro.",
    "ark-view-change": "Vista trocada (`detail: { view }`).",
    "ark-range-change": "Intervalo visível mudou (`detail: { start, end, view }`)."
  },
  "ark-timer": {
    "ark-tick": "A cada segundo mostrado enquanto roda (`detail: { seconds }`); um salto do relógio pula segundos.",
    "ark-expire": "Chegou a zero, ou já começou nele."
  },
  "ark-pagination": {
    "ark-page-change": "Página ou tamanho de página novos (`detail: { page, pageSize, pageCount }`)."
  },
  "ark-tabs": { change: "Aba ativa nova (`detail: { value }`)." },
  "ark-tab": {
    change:
      "Pedido de seleção no clique ou no `select()` (`detail: { value }`); o `ark-tabs` o consome e emite o próprio `change`.",
    "ark-close": "Pedido de fechar (`detail: { value }`); remover a aba é do app."
  },
  "ark-accordion": { "ark-toggle": "Dos itens (`detail: { open, value }`)." },
  "ark-accordion-item": { "ark-toggle": "Abriu ou fechou (`detail: { open, value }`)." },
  "ark-breadcrumb": {
    "ark-navigate": "Dos itens com `href`, cancelável (`detail: { href, value }`, os dois com o `href`)."
  },
  "ark-breadcrumb-item": {
    "ark-navigate": "Clique simples no link, cancelável (`detail: { href, value }`, os dois com o `href`)."
  },
  "ark-stepper": {
    change: "Passo atual novo (`detail: { value, previous }`).",
    "ark-play": "Avanço automático retomado.",
    "ark-pause": "Avanço automático pausado."
  },
  "ark-nav": {
    "ark-navigate":
      "Dos itens e dos links postos entre eles (`ark-button`, `ark-card`...), cancelável (`detail: { href, value }`).",
    "ark-collapse": "Recolheu ou expandiu (`detail: { collapsed }`)."
  },
  "ark-nav-item": { "ark-navigate": "Clique simples, cancelável (`detail: { href, value }`)." },
  "ark-nav-group": { "ark-toggle": "Com `expandable` (`detail: { open }`)." },
  "ark-menu": { "ark-select": "Item escolhido (`detail: { value }`).", "ark-open": "Abriu.", "ark-close": "Fechou." },
  "ark-menu-item": {
    "ark-select": "Este item foi escolhido (`detail: { value }`); o `ark-menu` consolida, publica o próprio e fecha."
  },
  "ark-command-item": {
    "ark-select": "Este item foi escolhido (`detail: { value }`); a paleta consolida, publica o próprio e fecha."
  },
  "ark-popover": { "ark-open": "Abriu.", "ark-close": "Fechou." },
  "ark-dialog": { "ark-open": "Abriu (um microtask depois de `open`).", "ark-close": "Fechou (`detail: { reason }`)." },
  "ark-drawer": { "ark-open": "Abriu.", "ark-close": "Fechou (`detail: { reason }`)." },
  "ark-command-palette": {
    "ark-select": "Item escolhido (`detail: { value }`).",
    "ark-query": "Texto da busca, com debounce (`detail: { query }`).",
    "ark-open": "Abriu.",
    "ark-close": "Fechou."
  },
  "ark-toaster": { "ark-toast-action": "Botão de ação de um toast (`detail: { id, actionId }`)." },
  "ark-data-view": {
    "ark-query-change":
      "Página, tamanho, ordem ou busca mudaram pelo usuário (`detail: { page, pageSize, sort, search, reason }`).",
    "ark-selection-change": "Seleção mudou (`detail: { selected, rows }`).",
    "ark-row-click": "Com `clickable` (`detail: { row, key, index }`).",
    "ark-reorder": "Com `reorderable` (`detail: { key, from, to, rows }`).",
    "ark-view-change": "Vista trocada pelo seletor (`detail: { view }`).",
    "ark-render": "Depois de cada redesenho do conteúdo (não borbulha)."
  },
  "ark-kv-editor": {
    change: "Qualquer edição (`detail: { rows }`, uma cópia).",
    "ark-add": "Linha nova (`detail: { id }`).",
    "ark-delete": "Linha apagada (`detail: { id }`)."
  },
  "ark-split-pane": { "ark-resize": "Tamanhos novos (`detail: { sizes }`)." },
  "ark-carousel": { "ark-slide-change": "Slide atual novo (`detail: { index }`)." },
  "ark-color-swatches": { change: "Cor nova (`detail: { value }`)." },
  "ark-shape-picker": { change: "Forma nova (`detail: { value }`)." },
  "ark-toggle": { change: "Alternou (`detail: { pressed, value }`)." },
  "ark-toggle-group": { change: "Seleção nova (`detail: { value }` ou `{ values }`)." },
  "ark-tree": {
    "ark-toggle": "Ramo abriu ou fechou (`detail: { value, expanded }`).",
    "ark-selection-change": "Seleção ou marcação mudou (`detail: { values }`).",
    "ark-activate": "Enter ou clique num nó (`detail: { value }`)."
  },
  "ark-diagram": {
    "ark-select":
      "O usuário selecionou um nó ou uma aresta, ou limpou com Esc (`detail: { id, kind }`, `kind` `node` ou `edge`; `id: null` ao limpar). Só com `interactive`.",
    "ark-hover":
      "O item sob o ponteiro ou com o foco mudou (`detail: { id, kind }`, nulos quando nenhum): nós nos dois modos, arestas quando clicáveis."
  },
  "ark-chart": { "ark-chart-click": "Clique numa série (o `params` do ECharts)." },
  "ark-code-editor": {
    change: "Conteúdo mudou (`detail: { value }`).",
    "ark-submit": "Ctrl/Cmd+Enter.",
    "ark-format-error": "Formatar falhou (`detail: { error }`)."
  },
  "ark-wysiwyg-editor": {
    "ark-wysiwyg-change": "Conteúdo mudou (`detail` = JSON do Tiptap).",
    "ark-wysiwyg-upload-error": "Envio de arquivo recusado ou falhou (`detail: { reason, file, error? }`)."
  }
};

/** Propriedades que só existem em JS (sem atributo), além dos reflexos dos atributos acima. */
export const PROPS: Record<string, Record<string, Doc>> = {
  "ark-button": {
    form: "O formulário a que o botão pertence. Gravar um id liga o botão a um formulário de fora, como o atributo `form` do `<button>`."
  },
  "ark-copy-button": { "copy()": "Copia sem clique e emite `ark-copy`; promessa que diz se deu certo." },
  "ark-code-block": {
    highlight:
      "Realçador `(code, language) => [{ from, to, type }]`; `createCodeHighlighter` de `@tooark/code/highlight` monta um. Se a função lança, o texto sai sem cor; uma função nova redesenha."
  },
  "ark-input": { inputElement: "O `<input>` nativo interno.", "focus()": "Foca o campo." },
  "ark-textarea": { textareaElement: "O `<textarea>` nativo interno.", "focus()": "Foca o campo." },
  "ark-select": {
    selectElement: "O `<select>` nativo interno.",
    options: "As opções como array (vence o atributo).",
    "focus()": "Foca o campo."
  },
  "ark-checkbox": {
    defaultChecked:
      "Estado que um `reset` do formulário devolve; sem ele, o `checked` do primeiro connect. `null` volta a esse.",
    "toggle()": "Alterna como um clique.",
    "focus()": "Foca a caixa."
  },
  "ark-radio": {
    defaultChecked:
      "Estado que um `reset` do formulário devolve; sem ele, o `checked` do primeiro connect. `null` volta a esse.",
    "select()": "Marca como um clique.",
    "focus()": "Foca o botão."
  },
  "ark-radio-group": {
    defaultValue:
      "Valor que um `reset` do formulário devolve; sem ele, o `value` do primeiro connect. `null` volta a esse.",
    radios: "Os `ark-radio` do grupo.",
    "focus()": "Foca o rádio marcado, senão o primeiro habilitado."
  },
  "ark-slider": {
    defaultValue:
      "Valor que um `reset` do formulário devolve; sem ele, o `value` do primeiro connect. `null` volta a esse.",
    values: "Os valores como números.",
    format: "`(value) => string` para o valor mostrado e lido.",
    "focus()": "Foca a primeira alça."
  },
  "ark-file-input": {
    files: "Os arquivos escolhidos.",
    paths: "O caminho de cada arquivo (com `directory`).",
    "clear()": "Esvazia a seleção.",
    inputElement: 'O `<input type="file">` oculto.',
    "focus()": "Foca o botão de escolher arquivos."
  },
  "ark-combobox": {
    options: "As opções como array (vence o atributo).",
    selectedOption: "A opção escolhida, ou `null`.",
    inputElement: "O campo de texto.",
    "focus()": "Foca o campo."
  },
  "ark-otp-input": { "focus()": "Foca o campo." },
  "ark-calendar": { events: "Os eventos como array.", "focus()": "Foca o dia em que o Tab para." },
  "ark-clock": { "focus()": "Foca a hora escolhida, senão a primeira." },
  "ark-datepicker": { "focus()": "Foca o campo, com `input`; sem ele, o dia ou a hora em que o Tab para." },
  "ark-scheduler": { events: "Os eventos como array." },
  "ark-timer": {
    seconds: "Segundos restantes (ou decorridos).",
    "start()": "Começa.",
    "pause()": "Pausa.",
    "reset()": "Volta ao início."
  },
  "ark-stepper": {
    steps: "Os passos (só leitura).",
    isPlaying: "Avanço automático em curso (só leitura).",
    "previous()": "Vai para o passo anterior.",
    "next()": "Vai para o próximo passo.",
    "play()": "Retoma o avanço automático; no último passo, recomeça do primeiro.",
    "pause()": "Pausa o avanço automático."
  },
  "ark-step": { "focus()": "Foca o botão do passo." },
  "ark-tabs": { tabs: "As abas." },
  "ark-tab": { "select()": "Seleciona.", "close()": "Pede para fechar (`ark-close`)." },
  "ark-accordion": { items: "As seções (só leitura)." },
  "ark-accordion-item": { "toggle()": "Abre ou fecha.", "focus()": "Foca o botão do cabeçalho." },
  "ark-alert": { "dismiss()": "Dispensa como o botão de fechar: emite `ark-dismiss` e esconde o alerta." },
  "ark-avatar": { initials: "As iniciais tiradas do `name` (só leitura)." },
  "ark-breadcrumb": { items: "Os itens (só leitura)." },
  "ark-button-group": { buttons: "Os `ark-button` do grupo (só leitura)." },
  "ark-nav": { "toggle()": "Recolhe ou expande, como o botão." },
  "ark-nav-group": { "toggle()": "Abre ou fecha." },
  "ark-menu": { "show()": "Abre.", "hide()": "Fecha.", "openAt(x, y)": "Abre num ponto (menu de contexto)." },
  "ark-menu-item": {
    interactive: "Pode ser escolhido: não é divisor nem conteúdo estático (só leitura).",
    "select()": "Escolhe como um clique."
  },
  "ark-popover": { "show()": "Abre.", "hide()": "Fecha.", "toggle()": "Abre ou fecha." },
  "ark-tooltip": { "show()": "Abre na hora, sem o atraso do ponteiro.", "hide()": "Fecha na hora, sem animação." },
  "ark-dialog": { "show()": "Abre.", "close(reason)": "Fecha." },
  "ark-drawer": { "show()": "Abre.", "close(reason)": "Fecha." },
  "ark-command-palette": { "show()": "Abre.", "close()": "Fecha.", query: "Texto da busca." },
  "ark-command-item": { "select()": "Escolhe como um clique." },
  "ark-toaster": { "toast(options)": "Mostra um toast.", "dismiss(id?)": "Dispensa um toast (ou todos)." },
  "ark-data-view": {
    rows: "Os registros (por referência).",
    columns: "As colunas, com `render` e `compare`.",
    selected: "As chaves selecionadas.",
    cardRender: "Desenha o corpo inteiro do cartão.",
    rowIntent: "Intent de destaque de cada registro (fundo `-soft` e faixa no início), ou `null`.",
    rowIntentLabel: "Texto do destaque para o leitor de tela, antes do cabeçalho da linha.",
    query: "O estado da consulta.",
    resolvedView: "A vista em uso.",
    "clearSelection()": "Limpa a seleção."
  },
  "ark-pagination": { pageCount: "Total de páginas, no mínimo 1 (só leitura)." },
  "ark-kv-editor": {
    rows: "As linhas (a fonte da verdade).",
    valueField: "Célula de valor própria do app.",
    bulkText: "O texto do modo em massa, no formato de `bulk-format`, com os valores secretos em claro (só leitura).",
    "add(row?)": "Acrescenta uma linha, vazia ou com os campos dados, e foca a chave dela.",
    "delete(id)": "Remove a linha.",
    "focus()": "Foca a chave da primeira linha; sem linhas, o botão de adicionar; no modo em massa, o texto."
  },
  "ark-split-pane": { sizes: "Os tamanhos como array de números." },
  "ark-carousel": { index: "Slide atual.", slides: "Os slides.", "next()": "Próximo.", "prev()": "Anterior." },
  "ark-color-swatches": {
    defaultValue:
      "Valor que um `reset` do formulário devolve; sem ele, o `value` do primeiro connect. `null` volta a esse.",
    colors: "As amostras como array.",
    "select(value)": "Seleciona como o usuário faria.",
    "focus()": "Foca a amostra escolhida, senão a primeira."
  },
  "ark-toggle": { "toggle()": "Alterna." },
  "ark-toggle-group": {
    defaultValue:
      "Valor que um `reset` do formulário devolve; sem ele, o `value` do primeiro connect. `null` volta a esse.",
    values: "Os valores selecionados (só leitura).",
    "focus()": "Foca o item pressionado, senão o primeiro habilitado."
  },
  "ark-tree": {
    values: "Os valores selecionados ou marcados.",
    items: "Todos os nós, na ordem do documento (só leitura).",
    visibleItems: "Os nós à vista: nenhum ancestral recolhido (só leitura).",
    "toggleItem(item, expanded?)": "Expande ou recolhe o nó e emite `ark-toggle`.",
    "focusItem(item)": "Foca a linha do nó."
  },
  "ark-tree-item": {
    parentItem: "O nó pai.",
    childItems: "Os subnós.",
    isBranch: "Tem filhos (ou `lazy`).",
    rowElement: "A linha do nó (só leitura).",
    iconElement: "O ícone de pasta ou de arquivo, ou `null` (só leitura)."
  },
  "ark-time": {
    datetime: "Aceita `Date` ou milissegundos e grava o ISO.",
    date: "O instante como `Date`, ou `null` sem um `datetime` válido (só leitura)."
  },
  "ark-timeline": { items: "Os itens (só leitura)." },
  "ark-diagram": {
    spec: {
      description: "O desenho: `{ width, height, zones, nodes, edges }`, coordenadas absolutas no `viewBox`.",
      type: "ArkDiagramSpec"
    },
    highlight: {
      description: "Ids acesos e com falha: `{ nodes, edges, zones, failedNodes, failedEdges }`; o resto esmaece.",
      type: "ArkDiagramHighlight"
    },
    resolvedTheme: "O tema resolvido (só leitura).",
    "focusNode(id)": "Foca o nó (só com `interactive`); `false` se ele não existe.",
    "focusEdge(id)": "Foca a aresta (só se ela é clicável); `false` se ela não existe ou não é."
  },
  "ark-chart": {
    option:
      "A `option` do ECharts, uma configuração de confiança: o que uma pessoa digitou só entra nela como nome, valor ou rótulo. Com movimento reduzido no sistema, a animação que ela não define vai desligada; o valor do app vence.",
    table: "Reflete o atributo `table`; `null` o tira.",
    chart:
      "A instância do ECharts (só leitura). Troca quando o gráfico é refeito (`theme`, `palette`, `renderer`, tema da página em `auto`): leia na hora de usar.",
    resolvedTheme: "O tema resolvido.",
    resolvedPalette: "A paleta em uso: `default`, ou `tokens` com o CSS dos tokens na página (só leitura)."
  },
  "ark-code-editor": {
    value: "O texto. Atribuir troca tudo sem emitir `change`.",
    variables: "Variáveis com escopo e cor: completam depois de `{{` e pintam o `{{chave}}` no texto.",
    completionSource: "Fonte de autocompletar própria, somada à da linguagem.",
    formatter: "Formatador do app; sem ele só `json` formata.",
    canFormat: "A linguagem atual tem como ser formatada (só leitura).",
    resolvedLineEnding: "O fim de linha em vigor, `lf` ou `crlf` (só leitura).",
    resolvedTheme: "O tema resolvido (só leitura).",
    "focus()": "Foca o editor.",
    variableKeys: "Chaves para o autocompletar de `{{`.",
    completions: "Itens de autocompletar.",
    extensions: "Extensões do CodeMirror do app.",
    "format()": "Formata o conteúdo.",
    view: "A `EditorView`."
  },
  "ark-wysiwyg-editor": {
    content: "JSON do Tiptap, sanitizado.",
    resolvedTheme: "O tema resolvido (só leitura).",
    uploadFile: "Hook de envio de arquivos; pode ser uma função nova a cada render.",
    editor: "A instância do Tiptap.",
    "insertFile(file)": "Insere um arquivo.",
    "focus()": "Foca o texto, com o cursor onde estava."
  },
  "ark-wysiwyg-viewer": { content: "JSON do Tiptap, sanitizado.", resolvedTheme: "O tema resolvido (só leitura)." },
  "ark-switch": {
    "toggle()": "Alterna como um clique.",
    defaultChecked:
      "Estado que um `reset` do formulário devolve; sem ele, o `checked` do primeiro connect. `null` volta a esse.",
    "focus()": "Foca o trilho."
  },
  "ark-shape-picker": {
    "select(value)": "Seleciona uma das formas oferecidas, como o usuário faria.",
    "focus()": "Foca a forma escolhida, senão a primeira.",
    defaultValue:
      "Valor que um `reset` do formulário devolve; sem ele, o `value` do primeiro connect. `null` volta a esse."
  }
};
