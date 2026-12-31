import type { ArkAvatarStyleOptions } from "@tooark/core";
import { ArkAvatar as ArkAvatarElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

/** O filho com `slot="icon"` (o ícone de um time, de um robô) toma o lugar das iniciais quando não há imagem. */
export type ArkAvatarProps = PropsWithChildren<
  ArkDomProps<
    ArkAvatarStyleOptions & {
      /** Nome da pessoa: vira aria-label e as iniciais (primeira letra, ou primeira + última com sobrenome). */
      name?: string;
      /** Imagem; em erro de carga cai o ícone ou, sem ele, as iniciais. */
      src?: string;
      className?: string;
    }
  >
>;

export const ArkAvatar = forwardRef<ArkAvatarElement, ArkAvatarProps>(
  function ArkAvatar(props, forwardedRef): React.JSX.Element {
    const { children, className, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkAvatarElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className
    };

    return useArkHost("ark-avatar", attrs, children);
  }
);
