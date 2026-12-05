/**
 * The people a post's `author:` can name.
 *
 * A name listed here is a person: the byline gets their role after it and the
 * JSON-LD credits a `Person` with a `jobTitle`. Any other value, `Mirli`
 * included, is credited to the organization, as every post was before.
 */

export interface BlogAuthor {
  /** Shown after the name in the byline, sentence case. */
  role: string;
  /** schema.org `Person.jobTitle`. */
  jobTitle: string;
}

const AUTHORS: Record<string, BlogAuthor> = {
  "Anthony Saviano": { role: "founder", jobTitle: "Founder" },
};

export const PUBLISHER = "Mirli";

export function authorByName(name: string): BlogAuthor | undefined {
  return AUTHORS[name];
}

/** The byline text: `Anthony Saviano, founder`, or the bare name. */
export function byline(name: string): string {
  const person = authorByName(name);
  return person ? `${name}, ${person.role}` : name;
}

/** The `author` and `publisher` fields of a `BlogPosting`. */
export function authorJsonLd(name: string, origin: string): object {
  const person = authorByName(name);
  const publisher = {
    "@type": "Organization",
    name: PUBLISHER,
    ...(origin ? { url: `${origin}/` } : {}),
  };
  return {
    author: person
      ? { "@type": "Person", name, jobTitle: person.jobTitle, worksFor: { "@type": "Organization", name: PUBLISHER } }
      : { "@type": "Organization", name },
    publisher,
  };
}
