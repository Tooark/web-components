import type { ArkAvatarStyleOptions } from "@tooark/core";
import { ArkAvatar as ArkAvatarElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

export type ArkAvatarProps = ArkDomProps<
  ArkAvatarStyleOptions & {
    /** Nome da pessoa: vira aria-label e as iniciais (primeira letra, ou primeira + última com sobrenome). */
    name?: string;
    /** Imagem; em erro de carga caem as iniciais. */
    src?: string;
    className?: string;
  }
>;

export const ArkAvatar = forwardRef<ArkAvatarElement, ArkAvatarProps>(
  function ArkAvatar(props, forwardedRef): React.JSX.Element {
    const { className, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkAvatarElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className
    };

    return useArkHost("ark-avatar", attrs);
  }
);
