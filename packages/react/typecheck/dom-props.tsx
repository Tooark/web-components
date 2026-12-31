// Verificação só de tipos: o build roda `tsc -p tsconfig.typecheck.json` (noEmit) sobre este arquivo, e nada daqui
// vai para o dist. Fixa que os wrappers aceitam os atributos e handlers DOM do React, tipados, e que o que o wrapper
// define continua valendo sobre o homônimo do React. Um `@ts-expect-error` que deixa de ser erro falha o build.
import type { ReactNode } from "react";
import {
  ArkAccordion,
  ArkAccordionItem,
  ArkAvatar,
  ArkBadge,
  ArkBreadcrumb,
  ArkBreadcrumbItem,
  ArkCheckbox,
  ArkCombobox,
  ArkCommandItem,
  ArkFileInput,
  ArkInput,
  ArkMenu,
  ArkMenuGroup,
  ArkMenuItem,
  ArkOtpInput,
  ArkPopover,
  ArkProgress,
  ArkRadio,
  ArkSelect,
  ArkSlider,
  ArkStep,
  ArkStepper,
  ArkSwitch,
  ArkTab,
  ArkTabPanel,
  ArkTabs,
  ArkTimeline,
  ArkTimelineItem,
  ArkTimer,
  ArkToggle
} from "../src/index.js";

/** Atributos e handlers DOM em wrappers com e sem filhos, com e sem eventos próprios. */
export const accepted: ReactNode[] = [
  <ArkCheckbox
    key="checkbox"
    id="aceite"
    title="Aceite"
    style={{ margin: 4 }}
    tabIndex={-1}
    aria-label="Aceite"
    data-linha="1"
    onClick={(event) => event.stopPropagation()}
    onKeyDown={(event) => event.key}
    onChange={(event) => event.detail.checked}
  />,
  <ArkRadio key="radio" name="plano" value="pro" onClick={(event) => event.currentTarget} onFocus={() => {}} />,
  <ArkSwitch key="switch" label="Notificar" onClick={(event) => event.clientX} onChange={(event) => event.detail} />,
  <ArkToggle key="toggle" role="switch" onPointerDown={(event) => event.pointerId}>
    Negrito
  </ArkToggle>,
  <ArkAvatar key="avatar" name="Ana" onClick={() => {}} hidden />,
  <ArkAvatar key="avatar-icon" name="Time Web">
    <span slot="icon">★</span>
  </ArkAvatar>,
  <ArkBadge key="badge" id="novo" onMouseEnter={() => {}}>
    Novo
  </ArkBadge>,
  <ArkProgress key="progress" value={3} aria-describedby="dica" onClick={() => {}} />,
  <ArkInput key="input" label="E-mail" id="email" onBlur={(event) => event.relatedTarget} onInput={(event) => event} />,
  <ArkSelect key="select" label="Método" onKeyDown={() => {}} onChange={(event) => event.detail.value} />,
  <ArkFileInput key="file" directory onDragOver={() => {}} onChange={(event) => event.detail.paths} />,
  <ArkMenu key="menu" htmlFor="gatilho" onContextMenu={() => {}} onSelect={(event) => event.detail.value}>
    <ArkMenuItem value="copiar" onClick={() => {}}>
      Copiar
    </ArkMenuItem>
    <ArkMenuGroup label="Exportar" id="exportar" onClick={() => {}}>
      <ArkMenuItem value="pdf">PDF</ArkMenuItem>
    </ArkMenuGroup>
  </ArkMenu>,
  <ArkTabs key="tabs" onAuxClick={() => {}} onChange={(event) => event.detail.value}>
    <ArkTab value="a" onDoubleClick={() => {}}>
      A
    </ArkTab>
  </ArkTabs>,
  <ArkOtpInput
    key="otp"
    label="Código"
    length={6}
    name="codigo"
    onKeyDown={() => {}}
    onComplete={(event) => event.detail.value}
  />,
  <ArkPopover key="popover" htmlFor="termo" side="top" onKeyDown={() => {}} onOpen={(event) => event.type}>
    Verbete
  </ArkPopover>,
  <ArkTimer key="timer" duration="5:00" running warnAt={60} onClick={() => {}} onExpire={(event) => event.type} />,
  <ArkTimeline key="timeline" id="historico" onClick={() => {}}>
    <ArkTimelineItem heading="Concluiu" datetime="2026-11-20" timeFormat="relative" onMouseEnter={() => {}}>
      Seis lições
    </ArkTimelineItem>
  </ArkTimeline>,
  <ArkSlider
    key="slider"
    label="Volume"
    value={30}
    marks={[0, 50, { value: 100, label: "máx." }]}
    format={(value) => `${value}%`}
    onBlur={() => {}}
    onChange={(event) => event.detail.value}
  />,
  <ArkStepper key="stepper" value={1} controls onFocus={() => {}} onChange={(event) => event.detail.previous}>
    <ArkStep label="Região" status="complete" onMouseEnter={() => {}} />
    <ArkStep label="AZs" />
  </ArkStepper>,
  <ArkTabPanel key="tab-panel" value="a" htmlFor="tabs" id="panel-a" onFocus={() => {}}>
    Painel
  </ArkTabPanel>,
  <ArkCommandItem key="item" value="abrir" onMouseDown={() => {}}>
    Abrir
  </ArkCommandItem>,
  <ArkAccordion key="accordion" id="faq" onClick={() => {}} onToggle={(event) => event.detail.open}>
    <ArkAccordionItem heading="Pergunta" value="q1" onMouseEnter={() => {}} onToggle={(event) => event.detail.value}>
      <p>Resposta</p>
    </ArkAccordionItem>
  </ArkAccordion>,
  <ArkCombobox
    key="combobox"
    label="Pessoa"
    options={[{ value: "ana", label: "Ana", description: "ana@exemplo.com" }]}
    onBlur={() => {}}
    onChange={(event) => event.detail.option?.label}
    onQuery={(event) => event.detail.query}
  />,
  <ArkBreadcrumb key="breadcrumb" id="trilha" onNavigate={(event) => event.detail.href}>
    <ArkBreadcrumbItem href="/" onMouseEnter={() => {}}>
      Início
    </ArkBreadcrumbItem>
  </ArkBreadcrumb>
];

/** O que continua sendo erro. */
export const rejected: ReactNode[] = [
  // O onChange do wrapper recebe o CustomEvent do elemento, não o FormEvent do React.
  // @ts-expect-error
  <ArkCheckbox key="evento" onChange={(event: React.FormEvent<HTMLElement>) => event.currentTarget} />,
  // Wrapper de elemento sem conteúdo não aceita filhos.
  // @ts-expect-error
  <ArkProgress key="filhos">Ana</ArkProgress>,
  // Prop que não existe.
  // @ts-expect-error
  <ArkProgress key="prop" valeu={3} />,
  // Handler com o tipo errado.
  // @ts-expect-error
  <ArkRadio key="handler" name="plano" value="pro" onClick="clique" />
];
