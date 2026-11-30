/**
 * `/sfx` — the hub every category page links back to.
 *
 * This started as a skeleton whose only job was proving that every category is
 * reachable from one crawlable page. At a couple of dozen collections a flat
 * list of links did that fine. It does not any more: the taxonomy now covers
 * the material, vehicle and trailer-design families as well as the original
 * game and film ones, and a wall of several dozen links is a page you scroll
 * past rather than a page you use.
 *
 * So the hub now has to do two jobs that pull in opposite directions. For a
 * crawler it must render every collection as a real link in the markup, with
 * no interaction required. For a person it must let them find one collection
 * out of many in a couple of seconds. The filter below resolves that by being
 * client-side and additive: the full list is in the HTML, and typing only
 * hides rows that are already there.
 */

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { SearchIcon, XIcon } from "@/lib/icons";

import { Button } from "@/components/ui/button";
import { SitePanel } from "@/components/site/site-frame";
import { Input } from "@/components/ui/input";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead } from "@/components/seo-head";
import { GENERATOR_HREF, MODELS_HUB_HREF } from "@/lib/marketing-links";
import {
  GROUP_ORDER,
  SFX_CATEGORIES,
  groupOf,
  type SfxGroup,
} from "@/content/sfx/categories";
import { coverTile, isPublished, type SfxCategory } from "@/content/sfx/types";
import { assetUrl } from "@/lib/asset-url";
import { SiteShelf, SiteShelfTile } from "@/components/site/site-tracks";
import { ProjectThumb } from "@/components/project-thumb";
import { SiteArt } from "@/components/site-art";
import { useMessages, usePlural } from "@/i18n/context";
import { fmt, rich } from "@/i18n/format";
import type { Messages } from "@/i18n/en";

type SfxMessages = Messages["sfx"];

/** The message key for each hub group heading. */
const GROUP_KEYS: Record<SfxGroup, keyof SfxMessages["groups"]> = {
  Games: "games",
  "Film & video": "film",
  "World & nature": "world",
  "Foley & materials": "foley",
  "Vehicles & transport": "vehicles",
  "Human & voice": "human",
  "Interface & motion": "interface",
};

/** A collection's name in the page's language, or the catalogue's English one. */
function categoryName(t: SfxMessages, category: SfxCategory): string {
  const names: Partial<Record<string, { name: string }>> = t.categories;
  return names[category.slug]?.name ?? category.name;
}

/**
 * What a row is matched against when someone types.
 *
 * Deliberately wider than the visible title: people search for the sound, not
 * for our name for the family that contains it. Someone after a door slam
 * should find the door collection by typing "slam", which means the sample
 * titles and prompts have to be searchable even though they are not rendered
 * here. It is a few hundred kilobytes of strings already in the bundle, so the
 * index costs nothing beyond the concatenation.
 */
function haystack(category: SfxCategory): string {
  const samples = category.content?.samples ?? [];
  return [
    category.name,
    category.slug,
    category.targetQuery,
    groupOf(category.slug),
    ...samples.map((s) => s.title),
    ...samples.map((s) => s.prompt),
  ]
    .join(" ")
    .toLowerCase();
}

function sampleCount(category: SfxCategory): number {
  return category.content?.samples.length ?? 0;
}

// Counted, not written down, so the title cannot drift from the catalogue.
const PUBLISHED = SFX_CATEGORIES.filter(isPublished);
const TOTAL_SAMPLES = PUBLISHED.reduce((n, c) => n + sampleCount(c), 0);

function CategoryTile({ category }: { category: SfxCategory }) {
  const t = useMessages().sfx;
  const plural = usePlural();
  const count = sampleCount(category);
  return (
    <SiteShelfTile
      name={categoryName(t, category)}
      sub={plural(t.sampleCount, count)}
      to={`/sfx/${category.slug}`}
      art={
        category.coverImage ? (
          <img
            src={assetUrl(coverTile(category.coverImage))}
            alt=""
            width={416}
            height={416}
            className="size-full object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <ProjectThumb name={category.name} className="size-full [&>span]:hidden" />
        )
      }
    />
  );
}

/** A section of plain reading text under the shelves. */
function Prose({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-20 pt-14">
      <h2 id={id} className="font-display text-2xl leading-none font-extrabold text-balance uppercase sm:text-3xl">
        {title}
      </h2>
      <div className="text-muted-foreground mt-5 max-w-2xl space-y-4 text-base leading-relaxed">{children}</div>
    </section>
  );
}

export function SfxHubPage() {
  const t = useMessages().sfx;
  const plural = usePlural();
  const [query, setQuery] = useState("");

  // Indexed once. The taxonomy is a module constant, so there is nothing here
  // that can change between renders — recomputing the haystack on every
  // keystroke would be pure waste.
  // The translated name and group join the English haystack, so a reader
  // can search in the page's language too.
  const indexed = useMemo(
    () =>
      SFX_CATEGORIES.filter(isPublished).map((category) => ({
        category,
        text: [
          haystack(category),
          categoryName(t, category).toLowerCase(),
          t.groups[GROUP_KEYS[groupOf(category.slug)]].toLowerCase(),
        ].join(" "),
      })),
    [t],
  );

  // Unwritten categories are listed but never linked, exactly as before: a link
  // to an empty template is the thin page this whole approach exists to avoid.
  // The taxonomy happens to be fully written right now, so this renders
  // nothing — it stays because the next backlog entry should not silently
  // vanish from the hub.
  const planned = useMemo(() => SFX_CATEGORIES.filter((c) => !isPublished(c)), []);

  const totalSamples = useMemo(
    () => indexed.reduce((n, { category }) => n + sampleCount(category), 0),
    [indexed],
  );

  const needle = query.trim().toLowerCase();
  const matches = useMemo(
    () => (needle ? indexed.filter((row) => row.text.includes(needle)) : indexed),
    [indexed, needle],
  );

  const byGroup = useMemo(() => {
    const map = new Map<SfxGroup, SfxCategory[]>();
    for (const { category } of matches) {
      const group = groupOf(category.slug);
      map.set(group, [...(map.get(group) ?? []), category]);
    }
    return map;
  }, [matches]);

  return (
    <div className="text-foreground">
      <SeoHead
        title={fmt(t.seo.title, { samples: TOTAL_SAMPLES })}
        description={fmt(t.seo.description, {
          samples: TOTAL_SAMPLES,
          collections: PUBLISHED.length,
        })}
        path="/sfx"
      />


      <SitePanel>
      <div className="mx-auto w-full max-w-5xl px-4 pb-28 md:pb-16">
        <header className="pt-8 pb-10 lg:pt-14">
          <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
            <div className="min-w-0">
              <span className="label-caps text-muted-foreground">
                {fmt(t.hero.eyebrow, { samples: TOTAL_SAMPLES })}
              </span>
              <h1 className="mt-3 max-w-xl text-4xl leading-none text-balance sm:text-5xl">
                {t.hero.title}
              </h1>
              <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
                {t.hero.lede}
              </p>
              <p className="text-muted-foreground mt-4 max-w-xl text-base leading-relaxed">
                {fmt(t.hero.browseBody, { collections: PUBLISHED.length })}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button size="lg" asChild>
                  <MarketingLink href={GENERATOR_HREF}>{t.hero.generate}</MarketingLink>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <a href="#collections">{t.hero.browse}</a>
                </Button>
              </div>
            </div>
            <SiteArt slot="sfx" shape="side" className="max-md:hidden" />
          </div>

          <div id="collections" className="relative mt-12 scroll-mt-20">
            <SearchIcon
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search.placeholder}
              aria-label={t.search.label}
              className="pr-9 pl-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t.search.clear}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1"
              >
                <XIcon className="size-4" />
              </button>
            )}
          </div>

          <p className="readout text-muted-foreground mt-3" aria-live="polite">
            {needle
              ? fmt(t.search.matches, {
                  matches: matches.length,
                  total: indexed.length,
                  query: query.trim(),
                })
              : fmt(t.search.summary, { collections: indexed.length, samples: totalSamples })}
          </p>
        </header>

        {matches.length === 0 && (
          <p className="border-border/60 text-muted-foreground border-t py-12 text-sm">
            {rich(t.search.none, {
              generate: (text) => (
                <MarketingLink href={GENERATOR_HREF} className="text-foreground underline">
                  {text}
                </MarketingLink>
              ),
            })}
          </p>
        )}

        {GROUP_ORDER.map((group) => {
          const items = byGroup.get(group) ?? [];
          if (items.length === 0) return null;
          return (
            <div key={group} className="py-6">
              <SiteShelf
                id={`group-${group}`}
                title={t.groups[GROUP_KEYS[group]]}
                more={
                  <span className="readout text-muted-foreground">
                    {plural(t.collectionCount, items.length)}
                  </span>
                }
              >
                {items.map((c) => (
                  <CategoryTile key={c.slug} category={c} />
                ))}
                {!needle &&
                  planned
                    .filter((c) => groupOf(c.slug) === group)
                    .map((c) => (
                      <li key={c.slug} className="text-muted-foreground/60 flex items-center px-2 text-sm">
                        {categoryName(t, c)}
                        <span className="ml-1.5 text-xs">{t.planned}</span>
                      </li>
                    ))}
              </SiteShelf>
            </div>
          );
        })}

        <Prose id="prompting" title={t.prompting.title}>
          <p>{t.prompting.body1}</p>
          <p>{t.prompting.body2}</p>
        </Prose>

        <Prose id="agents" title={t.agents.title}>
          <p>
            {rich(
              t.agents.body,
              {
                code: (text) => (
                  <code className="text-foreground font-mono text-sm">{text}</code>
                ),
              },
              { tool: "soundbox.generate" },
            )}
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
            <Link to="/mcp" className="text-foreground underline underline-offset-4">
              {t.agents.connect}
            </Link>
            <Link to="/docs/reference" className="text-foreground underline underline-offset-4">
              {t.agents.reference}
            </Link>
          </p>
        </Prose>

        <Prose id="free" title={t.free.title}>
          <p>{t.free.body1}</p>
          <p>
            {rich(t.free.body2, {
              terms: (text) => (
                <Link to={MODELS_HUB_HREF} className="text-foreground underline underline-offset-4">
                  {text}
                </Link>
              ),
            })}
          </p>
        </Prose>
      </div>
      </SitePanel>
    </div>
  );
}
