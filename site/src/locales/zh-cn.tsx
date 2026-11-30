import { messages } from "@/i18n/zh-cn";

import { LocaleLayout } from "../layout";

/** The route module for /zh-cn/: see `LOCALE_LAYOUTS` in ../routes.tsx. */
export function Component() {
  return <LocaleLayout locale="zh-cn" messages={messages} />;
}
