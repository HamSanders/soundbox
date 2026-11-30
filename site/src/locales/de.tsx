import { messages } from "@/i18n/de";

import { LocaleLayout } from "../layout";

/** The route module for /de/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="de" messages={messages} />;
}
