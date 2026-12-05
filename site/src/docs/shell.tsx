/**
 * The frame every documentation page is drawn in: contents on the left, the
 * page in the middle, its own headings on the right.
 *
 * The three-column shape is what a docs site is for — you arrive from a search
 * result knowing one heading's name and need to see where it sits in the whole
 * before you trust the answer. Both side columns collapse away under `lg`,
 * where there is no room to sit beside anything: the sidebar becomes a
 * disclosure above the page, and the on-page contents simply go, because a
 * phone screen scrolls faster than it navigates.
 *
 * The API reference (`/docs`) uses this too, with no headings of its own to
 * offer — it is generated, and its own body renders its own navigation.
 */

import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRightIcon } from "@/lib/icons";

import { cn } from "@/lib/utils";
import { OnThisPage } from "../components/on-this-page";
import {
  AUDIENCES,
  DOC_SECTIONS,
  audienceOf,
  childrenOf,
  docBySlug,
  pagesInOrder,
  rootOf,
  type Audience,
  type DocPage,
} from "./pages";
import { DocSearch } from "./search";

/** One row of the sidebar. */
function NavLink({ to, active, nested, children }: { to: string; active: boolean; nested?: boolean; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        // An ink rule down the active item rather than a filled pill: a block
        // of grey competes with the code blocks.
        "block border-l-2 py-1 transition-colors",
        nested ? "pl-6 text-[0.8125rem]" : "pl-3",
        active
          ? "border-foreground text-foreground font-medium"
          : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
      )}
    >
      {children}
    </Link>
  );
}

/**
 * The tab a page belongs to. The index and the generated reference are not
 * markdown pages: the index opens on the guides, the reference sits with the
 * developer docs.
 */
function currentAudience(current: string): Audience {
  if (current === "api-reference") return "developers";
  const page = docBySlug(current);
  return page ? audienceOf(page) : "guides";
}

/**
 * The docs are three tabs, one per reader (see `AUDIENCES`). The sidebar
 * shows the current tab's sections only; the three tab names at its top are
 * links to each tab's first page, so they work before any script runs.
 */
function Sidebar({ current }: { current: string }) {
  const audience = currentAudience(current);
  const currentPage = docBySlug(current);
  const family = currentPage ? rootOf(currentPage).slug : null;

  return (
    <nav aria-label="Documentation" className="space-y-6 text-sm">
      <div className="border-border flex gap-4 border-b" role="list" aria-label="Documentation tabs">
        {AUDIENCES.map((tab) => {
          const first = pagesInOrder(tab.id)[0];
          if (!first) return null;
          const on = tab.id === audience;
          return (
            <Link
              key={tab.id}
              role="listitem"
              to={`/docs/${first.slug}`}
              aria-current={on ? "true" : undefined}
              className={cn(
                "-mb-px border-b-2 pb-2 transition-colors",
                on
                  ? "border-foreground text-foreground font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <NavLink to="/docs" active={current === "index"}>
        All docs
      </NavLink>

      {DOC_SECTIONS.filter((section) => section.audience === audience).map((section) => (
        <div key={section.name}>
          <p className="label-caps text-muted-foreground mb-2">{section.name}</p>
          <ul className="space-y-0.5">
            {section.pages.map((page) => {
              const children = childrenOf(page.slug);
              const open = family === page.slug;
              return (
                <li key={page.slug}>
                  <NavLink to={`/docs/${page.slug}`} active={page.slug === current}>
                    {page.label}
                  </NavLink>
                  {children.length > 0 && open && (
                    <ul className="mt-0.5 space-y-0.5">
                      {children.map((child) => (
                        <li key={child.slug}>
                          <NavLink to={`/docs/${child.slug}`} active={child.slug === current} nested>
                            {child.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {audience === "developers" && (
        <div>
          <p className="label-caps text-muted-foreground mb-2">Generated</p>
          <NavLink to="/docs/reference" active={current === "api-reference"}>
            API &amp; MCP reference
          </NavLink>
        </div>
      )}
    </nav>
  );
}

/**
 * The headings of the page you are on, tracking where you have scrolled to.
 *
 * An `IntersectionObserver` rather than a scroll handler: the question is
 * "which heading is on screen", which is the one thing that API answers
 * directly and a scroll position only approximates.
 */
export function DocsShell({
  current,
  page,
  children,
}: {
  /** Slug of the page being shown, or "api-reference" for the API & MCP page. */
  current: string;
  /** Present for a markdown page: drives the right-hand contents. */
  page?: DocPage;
  children: React.ReactNode;
}) {
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  // A link inside the sidebar has been followed: on a narrow screen the
  // sidebar is covering the page it just navigated to.
  useEffect(() => setNavOpen(false), [pathname]);

  return (
    <div className="mx-auto flex w-full max-w-[96rem] gap-12 px-4 py-10 lg:py-16">
      {/* ------------------------------------------------------- contents */}
      <div className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-24 md:top-16 space-y-7">
          <DocSearch />
          <Sidebar current={current} />
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-6 lg:hidden">
          <DocSearch />
          <button
            type="button"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((open) => !open)}
            className="text-muted-foreground hover:text-foreground mt-3 flex items-center gap-1 text-sm"
          >
            <ChevronRightIcon
              className={cn("size-4 transition-transform", navOpen && "rotate-90")}
            />
            All documentation
          </button>
          {navOpen && (
            <div className="border-border/60 mt-3 rounded-xl border p-3">
              <Sidebar current={current} />
            </div>
          )}
        </div>

        {children}
      </div>

      {/* --------------------------------------------------- on this page */}
      {page && page.headings.length > 0 && (
        <div className="hidden w-56 shrink-0 xl:block">
          <div className="sticky top-24 md:top-16">
            <OnThisPage headings={page.headings} />
          </div>
        </div>
      )}
    </div>
  );
}
