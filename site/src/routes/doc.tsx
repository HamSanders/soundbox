/**
 * `/docs/:slug` — one documentation page, rendered from the markdown in
 * `docs/`.
 *
 * The HTML arrives as a string that the build already produced (see
 * `plugins/markdown.ts`), so this component's whole job is the furniture
 * around it: the title, the shell, and the way out at the bottom. Nothing here
 * runs on the client except the contents column's scroll spy — the page itself
 * is in the static file, which is what a crawler and a reader with a slow
 * connection both want.
 *
 * Islands — a real timeline, a real device — are placed by slug rather than
 * written into the markdown, so the docs stay readable as plain files on
 * GitHub. See `ISLANDS` below.
 */

import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRightIcon, PencilIcon } from "@/lib/icons";

import { SeoHead } from "@/components/seo-head";
import { DocsShell } from "../docs/shell";
import { AUDIENCES, audienceOf, docBySlug, pagesInOrder, type DocPage } from "../docs/pages";
import { DocHtml } from "../docs/doc-html";
import { SignalChain } from "../docs/islands/signal-chain";

const GITHUB_EDIT = "https://github.com/HamSanders/soundbox/blob/main/docs";
const GITHUB_RAW = "https://github.com/HamSanders/soundbox/raw/main/docs";
/** plugins/crawlers.ts writes each doc's `index.md` only on a root build, so
 *  the dev server and a sub-path build (GitHub Pages) have none to link to. */
const HAS_MARKDOWN_MIRRORS = !import.meta.env.DEV && import.meta.env.BASE_URL === "/";

/** Which live component sits under which page, and the file it is spliced
 *  into. Keyed by slug so the markdown never has to know it is on a website. */
const ISLANDS: Record<string, { after: string; node: React.ReactNode }> = {
  audiocpp: { after: "top", node: <SignalChain /> },
};

function DocBody({ page }: { page: DocPage }) {
  const audience = audienceOf(page);
  const ordered = pagesInOrder(audience);
  const index = ordered.findIndex((p) => p.slug === page.slug);
  const previous = index > 0 ? ordered[index - 1] : undefined;
  const next = index >= 0 ? ordered[index + 1] : undefined;
  const tab = AUDIENCES.find((a) => a.id === audience);
  const file = `${page.slug.toUpperCase()}.md`;
  const island = ISLANDS[page.slug];

  return (
    <>
      <SeoHead
        title={`${page.metaTitle ?? page.title} | Mirli docs`}
        description={page.description ?? page.blurb}
        path={`/docs/${page.slug}`}
      />

      <article>
        {/* The same three-part header the marketing pages open with — teal
            eyebrow, display title, one line of lede — so crossing from
            /welcome into /docs does not feel like leaving the site. */}
        <header className="mb-10">
          <p className="label-caps text-muted-foreground">
            {tab?.label} · {page.section}
          </p>
          <h1 className="font-heading mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {page.title}
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed text-pretty sm:text-lg">
            {page.blurb}
          </p>
        </header>

        {island?.after === "top" && <div className="mb-10">{island.node}</div>}

        <DocHtml html={page.html} wide />
      </article>

      <footer className="border-border/60 mt-12 border-t pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {previous ? (
            <Link
              to={`/docs/${previous.slug}`}
              className="text-muted-foreground hover:text-foreground text-sm"
            >
              ← {previous.label}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              to={`/docs/${next.slug}`}
              className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm"
            >
              {next.label} <ArrowRightIcon className="size-3.5" />
            </Link>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <a
            href={`${GITHUB_EDIT}/${file}`}
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
          >
            <PencilIcon className="size-3" />
            Edit {file} on GitHub
          </a>
          {/* The page's Markdown, written by plugins/crawlers.ts on a root
              build: what an agent or a reader with a script wants. Elsewhere,
              the raw source on GitHub. */}
          <a
            href={HAS_MARKDOWN_MIRRORS ? `/docs/${page.slug}/index.md` : `${GITHUB_RAW}/${file}`}
            className="text-muted-foreground hover:text-foreground"
          >
            View as Markdown
          </a>
        </div>
      </footer>
    </>
  );
}

export function DocPageRoute() {
  const { slug } = useParams();
  const page = docBySlug(slug ?? "");
  if (!page) return <Navigate to="/docs" replace />;
  return (
    <div className="text-foreground">
      <DocsShell current={page.slug} page={page}>
        <DocBody page={page} />
      </DocsShell>
    </div>
  );
}
