/**
 * `/docs` — the way in.
 *
 * A title and three doors, one per reader, each with the few pages people
 * start from. The full contents are one click away in the sidebar, so the
 * front page does not repeat them.
 */

import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@/lib/icons";

import { SeoHead } from "@/components/seo-head";
import { DocsShell } from "../docs/shell";
import { AUDIENCES, docBySlug, type Audience } from "../docs/pages";

/** Where each reader usually starts. */
const START: Record<Audience, { slug: string; label?: string }[]> = {
  guides: [
    { slug: "get-started" },
    { slug: "requirements", label: "Will it run on my computer?" },
    { slug: "studio", label: "The studio" },
    { slug: "troubleshooting" },
  ],
  developers: [
    { slug: "install" },
    { slug: "api-quickstart", label: "API quickstart" },
    { slug: "api", label: "HTTP API reference" },
  ],
  agents: [
    { slug: "connect-agent" },
    { slug: "mcp", label: "MCP tool reference" },
    { slug: "agents-sound-pass" },
  ],
};

/** One line under each door. */
const LEDE: Record<Audience, string> = {
  guides: "Make sounds, music and speech in the app.",
  developers: "Run Mirli from source and call its HTTP API.",
  agents: "Let Claude Code, Cursor or Codex use Mirli.",
};

export function DocsIndexPage() {
  return (
    <div className="text-foreground">
      <SeoHead
        title="Documentation | Mirli"
        description="Guides for the Mirli app, developer docs for the HTTP API, and how to connect AI agents over MCP."
        path="/docs"
      />
      <DocsShell current="index">
        <h1 className="font-heading mb-10 text-3xl font-semibold tracking-tight sm:text-4xl">Documentation</h1>

        <div className="grid gap-6 lg:grid-cols-3">
          {AUDIENCES.map((tab) => {
            const links = START[tab.id]
              .map((start) => ({ page: docBySlug(start.slug), label: start.label }))
              .filter((link) => link.page !== null);
            const first = links[0]?.page;
            if (!first) return null;
            return (
              <section key={tab.id} className="border-border bg-card rounded-md border p-5">
                <h2 className="font-heading text-lg font-semibold tracking-tight">
                  <Link to={`/docs/${first.slug}`} className="group inline-flex items-center gap-1.5">
                    {tab.label}
                    <ArrowRightIcon className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </h2>
                <p className="text-muted-foreground mt-1.5 text-sm">{LEDE[tab.id]}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {links.map(({ page, label }) => (
                    <li key={page!.slug}>
                      <Link
                        to={`/docs/${page!.slug}`}
                        className="hover:decoration-foreground underline decoration-transparent underline-offset-4 transition-colors"
                      >
                        {label ?? page!.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </DocsShell>
    </div>
  );
}
