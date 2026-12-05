import { Fragment, type ReactNode } from "react";

/**
 * Fill `{name}` placeholders: `fmt("Download for {os}", { os: "Windows" })`.
 * A placeholder with no value is left as written, so a missing argument shows
 * up on the page rather than as an empty gap.
 */
export function fmt(message: string, values: Record<string, string | number>): string {
  return message.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}

/**
 * A count-dependent message. English needs `one` and `other`; Polish needs
 * `few` and `many` as well, Arabic all six. `other` is the fallback for any
 * form a language leaves out. Write it in a message file as
 * `{ one: "{count} sample", other: "{count} samples" } as Plural` so each
 * translation may add the forms its language uses.
 */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

/** Pick the form `count` takes in `locale` (a BCP 47 tag) and fill `{count}` and `values`. */
export function plural(
  forms: Plural,
  count: number,
  locale: string,
  values: Record<string, string | number> = {},
): string {
  const category = new Intl.PluralRules(locale).select(count) as keyof Plural;
  const message = forms[category] ?? forms.other;
  return fmt(message, { count: count.toLocaleString(locale), ...values });
}

/**
 * A message with markup in it: `<docs>the docs</docs>` is handed to
 * `tags.docs`, which wraps it (in a link, a `<strong>`). Placeholders work as
 * in `fmt`. Tags do not nest; a message that needs two links has two tags.
 *
 * This keeps a sentence and its links in one string, so a translator can move
 * the link to wherever the grammar puts it.
 */
export function rich(
  message: string,
  tags: Record<string, (children: string) => ReactNode>,
  values: Record<string, string | number> = {},
): ReactNode {
  const text = fmt(message, values);
  const parts: ReactNode[] = [];
  const pattern = /<(\w+)>(.*?)<\/\1>/gs;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const render = tags[match[1]];
    parts.push(
      <Fragment key={match.index}>{render ? render(match[2]) : match[2]}</Fragment>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
