import { messages } from "@/i18n/fr";

import { LocaleLayout } from "../layout";

/** The route module for /fr/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="fr" messages={messages} />;
}
