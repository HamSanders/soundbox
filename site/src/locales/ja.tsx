import { messages } from "@/i18n/ja";

import { LocaleLayout } from "../layout";

/** The route module for /ja/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="ja" messages={messages} />;
}
