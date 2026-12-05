import { messages } from "@/i18n/ar";

import { LocaleLayout } from "../layout";

/** The route module for /ar/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="ar" messages={messages} />;
}
