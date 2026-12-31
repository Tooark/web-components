import type { ArkFileInputStyleOptions, ArkFileRejectDetail } from "@tooark/core";
import { ArkFileInput as ArkFileInputElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkFileInputProps = ArkDomProps<
  ArkFileInputStyleOptions & {
    /** Tipos aceitos pelo seletor nativo (accept). */
    accept?: string;
    /** O celular abre a câmera direto, a da frente ("user") ou a de trás ("environment"), no lugar do seletor. */
    capture?: "user" | "environment";
    /** Aceita vários arquivos; sem ele o drop fica com o primeiro. */
    multiple?: boolean;
    /** Escolhe uma pasta inteira: o seletor abre em modo pasta e a zona lê as pastas soltas. Padrão: desligado. */
    directory?: boolean;
    /** Rótulo do campo (label for o input oculto; nomeia o botão junto do texto dele). */
    label?: string;
    helper?: string;
    /** Mensagem de erro; liga aria-invalid e a borda de erro. */
    errorMessage?: string;
    /** Estado de erro sem mensagem (borda danger e aria-invalid), como no ArkInput. */
    error?: boolean;
    disabled?: boolean;
    required?: boolean;
    /** Nome no formulário (input nativo oculto). */
    name?: string;
    className?: string;
    /** Arquivos escolhidos ou soltos em detail.files (array de File); com `directory`, detail.paths traz os caminhos. */
    onChange?: (event: CustomEvent<{ files: File[]; paths?: string[] }>) => void;
    /** Arquivos recusados por `strict-accept` ou `max-size`, com o motivo, em detail. */
    onReject?: (event: CustomEvent<ArkFileRejectDetail>) => void;
  }
>;

export const ArkFileInput = forwardRef<ArkFileInputElement, ArkFileInputProps>(
  function ArkFileInput(props, forwardedRef): React.JSX.Element {
    const {
      className,
      multiple,
      directory,
      errorMessage,
      error,
      disabled,
      required,
      localeJson,
      strictAccept,
      maxSize,
      transient,
      onChange,
      onReject,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkFileInputElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkFileInputElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onChange) return;

      const handler = (event: Event) => onChange(event as CustomEvent<{ files: File[]; paths?: string[] }>);
      el.addEventListener("change", handler);
      return () => el.removeEventListener("change", handler);
    }, [ref, onChange]);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onReject) return;

      const handler = (event: Event) => onReject(event as CustomEvent<ArkFileRejectDetail>);
      el.addEventListener("ark-reject", handler);
      return () => el.removeEventListener("ark-reject", handler);
    }, [ref, onReject]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      multiple: multiple ? "" : undefined,
      directory: directory ? "" : undefined,
      "error-message": errorMessage,
      error: error ? "" : undefined,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      "locale-json": localeJson,
      "strict-accept": strictAccept ? "" : undefined,
      "max-size": maxSize === undefined ? undefined : String(maxSize),
      transient: transient ? "" : undefined
    };

    return useArkHost("ark-file-input", attrs);
  }
);
