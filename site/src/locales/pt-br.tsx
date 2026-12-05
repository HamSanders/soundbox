import { messages } from "@/i18n/pt-br";

import { LocaleLayout } from "../layout";

/** The route module for /pt-br/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="pt-br" messages={messages} />;
}
