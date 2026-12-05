import { messages } from "@/i18n/tr";

import { LocaleLayout } from "../layout";

/** The route module for /tr/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="tr" messages={messages} />;
}
