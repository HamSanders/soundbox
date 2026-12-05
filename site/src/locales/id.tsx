import { messages } from "@/i18n/id";

import { LocaleLayout } from "../layout";

/** The route module for /id/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="id" messages={messages} />;
}
