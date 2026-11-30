import { createContext, useContext, type ReactNode } from "react";

import { en, type Messages } from "./en";
import { plural, type Plural } from "./format";
import { DEFAULT_LOCALE, localeInfo, localePath, type Locale } from "./locales";

interface I18n {
  locale: Locale;
  messages: Messages;
}

/**
 * English unless a locale route says otherwise. The English pages render with
 * no provider above them at all, which is also what the app build sees.
 */
const I18nContext = createContext<I18n>({ locale: DEFAULT_LOCALE, messages: en });

export function I18nProvider({
  locale,
  messages,
  children,
}: I18n & { children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, messages }}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}

/** Every string on the translated pages, in the page's language. */
export function useMessages(): Messages {
  return useContext(I18nContext).messages;
}

/** `localePath` bound to the page's language. */
export function useLocalePath(): (path: string) => string {
  const locale = useLocale();
  return (path) => localePath(path, locale);
}

/** `plural` bound to the page's language: `plural(t.sampleCount, 12)`. */
export function usePlural(): (forms: Plural, count: number, values?: Record<string, string | number>) => string {
  const tag = localeInfo(useLocale()).tag;
  return (forms, count, values) => plural(forms, count, tag, values);
}
