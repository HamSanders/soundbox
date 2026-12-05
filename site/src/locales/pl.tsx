import { messages } from "@/i18n/pl";

import { LocaleLayout } from "../layout";

/** The route module for /pl/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="pl" messages={messages} />;
}
