import { messages } from "@/i18n/es";

import { LocaleLayout } from "../layout";

/** The route module for /es/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="es" messages={messages} />;
}
