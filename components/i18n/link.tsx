"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";
import { useI18n } from "@/components/providers/lang-provider";
import { localePath } from "@/lib/i18n/paths";

/**
 * next/link that keeps the reader in their language: on Bangla pages internal
 * paths get the /bn prefix ("/games" → "/bn/games"). Use it instead of next/link.
 *
 * Prefetches only when the reader shows intent (hover, touch, focus). Next's
 * default prefetches every link that scrolls into view, which on our card-heavy
 * pages means dozens of CDN requests per visit for pages nobody opens.
 */
export default function Link({ href, onPointerEnter, onTouchStart, onFocus, prefetch, ...rest }: ComponentProps<typeof NextLink>) {
  const { lang } = useI18n();
  const [intent, setIntent] = useState(false);
  const localized =
    typeof href === "string"
      ? localePath(href, lang)
      : href.pathname
        ? { ...href, pathname: localePath(href.pathname, lang) }
        : href;
  return (
    <NextLink
      href={localized}
      prefetch={prefetch ?? (intent ? null : false)}
      onPointerEnter={(e) => {
        setIntent(true);
        onPointerEnter?.(e);
      }}
      onTouchStart={(e) => {
        setIntent(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setIntent(true);
        onFocus?.(e);
      }}
      {...rest}
    />
  );
}
