import { messages } from "@/i18n/ko";

import { LocaleLayout } from "../layout";

/** The route module for /ko/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="ko" messages={messages} />;
}
