/**
 * `/docs` — the way in.
 *
 * It says first which part of the docs is for whom, the way the docs people
 * praise open (Django names its four kinds of page on its front page;
 * Next.js and Ollama split by reader). Three columns, one per tab, each with
 * its sections and their pages, so a reader picks a door and is one click
 * from the page they came for.
 */

import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@/lib/icons";

import { SeoHead } from "@/components/seo-head";
import { DocsShell } from "../docs/shell";
import { AUDIENCES, DOC_SECTIONS, pagesInOrder } from "../docs/pages";

export function DocsIndexPage() {
  return (
    <div className="text-foreground">
      <SeoHead
        title="Documentation: guides, developer docs and AI agents | Mirli"
        description="How to use Mirli: your first sound, music, voices, the studio and models; running it from source and the HTTP API; and connecting AI agents over MCP."
        path="/docs"
      />
      <DocsShell current="index">
        <header className="mb-10">
          <p className="label-caps text-muted-foreground">Documentation</p>
          <h1 className="font-heading mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Mirli documentation
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed text-pretty sm:text-lg">
            Mirli makes sound effects, music and speech with open models on your own computer. The docs are in
            three parts. Pick the one that fits what you are doing.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          {AUDIENCES.map((tab) => {
            const first = pagesInOrder(tab.id)[0];
            const sections = DOC_SECTIONS.filter((section) => section.audience === tab.id);
            if (!first) return null;
            return (
              <section key={tab.id} className="border-border bg-card rounded-md border p-5">
                <h2 className="font-heading text-lg font-semibold tracking-tight">
                  <Link to={`/docs/${first.slug}`} className="group inline-flex items-center gap-1.5">
                    {tab.label}
                    <ArrowRightIcon className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </h2>
                <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">{tab.blurb}</p>
                <div className="mt-5 space-y-4">
                  {sections.map((section) => (
                    <div key={section.name}>
                      <p className="label-caps text-muted-foreground">{section.name}</p>
                      <ul className="mt-1.5 space-y-1 text-sm">
                        {section.pages.map((page) => (
                          <li key={page.slug}>
                            <Link
                              to={`/docs/${page.slug}`}
                              className="hover:decoration-foreground underline decoration-transparent underline-offset-4 transition-colors"
                            >
                              {page.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {tab.id === "developers" && (
                    <div>
                      <p className="label-caps text-muted-foreground">Generated</p>
                      <ul className="mt-1.5 text-sm">
                        <li>
                          <Link
                            to="/docs/reference"
                            className="hover:decoration-foreground underline decoration-transparent underline-offset-4"
                          >
                            API &amp; MCP reference
                          </Link>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </DocsShell>
    </div>
  );
}
