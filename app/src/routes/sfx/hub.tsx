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
import {
  BotIcon,
  Gamepad2Icon,
  GaugeIcon,
  PlayIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  SearchIcon,
  SunIcon,
  UserIcon,
  WifiOffIcon,
  WrenchIcon,
  XIcon,
} from "@/lib/icons";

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
import {
  SiteRail,
  SiteRailCard,
  SiteRailLayout,
  SiteShelf,
  SiteShelfTile,
  type SiteRailGroup,
} from "@/components/site/site-tracks";
import { DuskTile } from "@/components/site/dusk-tile";
import { SiteArt } from "@/components/site-art";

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

/** A collection family as an anchor: `Film & video` -> `group-film-video`. */
function groupId(group: SfxGroup): string {
  return `group-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

const GROUP_ICONS: Record<SfxGroup, SiteRailGroup["links"][number]["icon"]> = {
  Games: Gamepad2Icon,
  "Film & video": PlayIcon,
  "World & nature": SunIcon,
  "Foley & materials": WrenchIcon,
  "Vehicles & transport": GaugeIcon,
  "Human & voice": UserIcon,
  "Interface & motion": SlidersHorizontalIcon,
};

/**
 * The rail beside the hub, in the /music page's shape: one jump link per
 * collection family, then the reading sections. It turns the long run of
 * shelves into something you can skip around in.
 */
const RAIL: SiteRailGroup[] = [
  {
    heading: "Browse",
    links: GROUP_ORDER.map((group) => ({ href: `#${groupId(group)}`, label: group, icon: GROUP_ICONS[group] })),
  },
  {
    heading: "Learn",
    links: [
      { href: "#prompting", label: "How to prompt", icon: SparklesIcon },
      { href: "#agents", label: "For agents", icon: BotIcon },
      { href: "#free", label: "Free and open", icon: WifiOffIcon },
    ],
  },
];

// Counted, not written down, so the title cannot drift from the catalogue.
const PUBLISHED = SFX_CATEGORIES.filter(isPublished);
const TOTAL_SAMPLES = PUBLISHED.reduce((n, c) => n + sampleCount(c), 0);

function CategoryTile({ category }: { category: SfxCategory }) {
  const count = sampleCount(category);
  return (
    <SiteShelfTile
      name={category.name}
      sub={`${count} sample${count === 1 ? "" : "s"}`}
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
          <DuskTile name={category.name} className="size-full" />
        )
      }
    />
  );
}

/** A section of plain reading text under the shelves. */
function Prose({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-20 pt-14 md:scroll-mt-0">
      <h2 id={id} className="font-display text-2xl leading-none font-extrabold text-balance uppercase sm:text-3xl">
        {title}
      </h2>
      <div className="text-muted-foreground mt-5 max-w-2xl space-y-4 text-base leading-relaxed">{children}</div>
    </section>
  );
}

export function SfxHubPage() {
  const [query, setQuery] = useState("");

  // Indexed once. The taxonomy is a module constant, so there is nothing here
  // that can change between renders — recomputing the haystack on every
  // keystroke would be pure waste.
  const indexed = useMemo(
    () =>
      SFX_CATEGORIES.filter(isPublished).map((category) => ({
        category,
        text: haystack(category),
      })),
    [],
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
        title={`Free AI sound effects generator: ${TOTAL_SAMPLES} samples with prompts | Mirli`}
        description={`Make sound effects from a text prompt with Mirli, a free, open-source AI sound effects generator. Hear ${TOTAL_SAMPLES} samples across ${PUBLISHED.length} collections, each with the exact prompt that made it, and download the MP3.`}
        path="/sfx"
      />


      <SiteRailLayout>
      <SiteRail
        groups={RAIL}
        cta={
          <SiteRailCard
            title="Make your own"
            body="Every prompt here is yours to copy, edit and generate again."
            action={
              <Button size="sm" className="w-full" asChild>
                <MarketingLink href={GENERATOR_HREF}>Open the generator</MarketingLink>
              </Button>
            }
          />
        }
      />
      <SitePanel>
      <main className="min-w-0 px-4 pb-28 md:pb-12 lg:px-8">
        <header className="pt-8 pb-10 lg:pt-14">
          <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
            <div className="min-w-0">
              <span className="label-caps text-muted-foreground">
                Free · Open source · {TOTAL_SAMPLES} samples to hear
              </span>
              <h1 className="mt-3 max-w-xl text-4xl leading-none text-balance sm:text-5xl">
                Free AI sound effects generator
              </h1>
              <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
                Describe a sound and Mirli makes it: a heavy door slamming in
                a stone corridor, rain on a window, a laser, a level-up
                chime. It is a free, open-source alternative to ElevenLabs
                sound effects, with no account and no per-sound cost.
              </p>
              <p className="text-muted-foreground mt-4 max-w-xl text-base leading-relaxed">
                Browse {PUBLISHED.length} collections below. Each one plays
                its samples, shows the exact prompt behind every sound and
                says what tends to go wrong, so you can copy a prompt and
                make your own.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button size="lg" asChild>
                  <MarketingLink href={GENERATOR_HREF}>Generate your own</MarketingLink>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <a href="#collections">Browse collections</a>
                </Button>
              </div>
            </div>
            <SiteArt slot="sfx" shape="side" className="max-md:hidden" />
          </div>

          <div id="collections" className="relative mt-12 scroll-mt-20 md:scroll-mt-4">
            <SearchIcon
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search collections and samples, e.g. “slam”, “riser”, “rain”"
              aria-label="Search sound effect collections"
              className="pr-9 pl-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1"
              >
                <XIcon className="size-4" />
              </button>
            )}
          </div>

          <p className="readout text-muted-foreground mt-3" aria-live="polite">
            {needle
              ? `${matches.length} of ${indexed.length} collections match “${query.trim()}”.`
              : `${indexed.length} collections, ${totalSamples} samples.`}
          </p>
        </header>

        {matches.length === 0 && (
          <p className="border-border/60 text-muted-foreground border-t py-12 text-sm">
            Nothing matches. Collections cover families of sounds, so try a broader word,
            or{" "}
            <MarketingLink href={GENERATOR_HREF} className="text-foreground underline">
              generate it directly
            </MarketingLink>
            .
          </p>
        )}

        {GROUP_ORDER.map((group) => {
          const items = byGroup.get(group) ?? [];
          if (items.length === 0) return null;
          return (
            <div key={group} className="scroll-mt-20 py-6 md:scroll-mt-0">
              <SiteShelf
                id={groupId(group)}
                title={group}
                more={
                  <span className="readout text-muted-foreground">
                    {items.length} collection{items.length === 1 ? "" : "s"}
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
                        {c.name}
                        <span className="ml-1.5 text-xs">(planned)</span>
                      </li>
                    ))}
              </SiteShelf>
            </div>
          );
        })}

        <Prose id="prompting" title="How to prompt for a sound effect">
          <p>
            Name the material, the action and the space. &ldquo;Scary
            sound&rdquo; gives a model nothing to work with. &ldquo;Heavy
            wooden door slamming in a stone corridor&rdquo; tells it what is
            hit, how hard, and what the room does to the sound afterwards.
          </p>
          <p>
            Every collection on this page is built on that idea. Open one to
            hear its samples next to the prompts that made them, then change
            a word and listen to what moves.
          </p>
        </Prose>

        <Prose id="agents" title="Let an agent do the sound pass">
          <p>
            Mirli runs an MCP server, so a coding agent can make sound
            effects the same way you do. It calls{" "}
            <code className="text-foreground font-mono text-sm">soundbox.generate</code>{" "}
            with a prompt and gets back the path to a WAV it can drop straight
            into a game, a video or an app.
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
            <Link to="/mcp" className="text-foreground underline underline-offset-4">
              Connect an agent
            </Link>
            <Link to="/docs/reference" className="text-foreground underline underline-offset-4">
              API and MCP reference
            </Link>
          </p>
        </Prose>

        <Prose id="free" title="Free, open source and yours to keep">
          <p>
            Mirli is MIT-licensed and free. There is no account, no API key
            and no per-sound cost, and it puts no terms of its own on what
            you generate.
          </p>
          <p>
            The models are open-weight and run on your own machine, so your
            prompts and your sounds stay with you. Each sample names the
            model that made it, because the terms for commercial use come
            from the model.{" "}
            <Link to={MODELS_HUB_HREF} className="text-foreground underline underline-offset-4">
              Read every model&rsquo;s terms
            </Link>
            .
          </p>
        </Prose>
      </main>
      </SitePanel>
      </SiteRailLayout>
    </div>
  );
}
