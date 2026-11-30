/**
 * `/music` — the music landing page.
 *
 * A lander first: a short hero with the featured cover, shelves of large
 * squircle covers, lists of tracks, then prose on prompting, agents and what
 * it costs. A player bar is pinned to the bottom, so anything on the page
 * plays without leaving it, while every title still links to `/music/:slug`,
 * the page that carries the script and the render spec and the one a search
 * result should land on.
 *
 * What stays on the rows is the prompt. It is the only thing on this page a
 * competitor's grid of clips does not have, and it belongs in the markup of
 * the page that lists them all, not only on the pages behind them.
 *
 * Content lives in `@/content/music/tracks.ts`; this file decides only how it
 * is rendered. Like the `/sfx` pages it renders outside the app shell and must
 * keep working with no backend behind it — the static site build has none.
 */

import { createContext, useContext } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BookOpenIcon,
  BotIcon,
  Disc3Icon,
  FlameIcon,
  Gamepad2Icon,
  ListMusicIcon,
  MicVocalIcon,
  MusicIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
  WifiOffIcon,
} from "@/lib/icons";

import { SitePanel } from "@/components/site/site-frame";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/docs-primitives";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead, breadcrumbJsonLd, faqJsonLd } from "@/components/seo-head";
import { MusicCover } from "@/components/music-cover";
import { SQUIRCLE_BOX } from "@/lib/squircle";
import { RevealMusicFlow } from "@/components/reveal-music-flow";
import {
  SiteDock,
  SiteRail,
  SiteRailCard,
  SiteRailLayout,
  SiteShelf,
  SiteShelfTile,
  SiteTrackList,
  SiteTrackRow,
  WaveTile,
  useSiteAudio,
} from "@/components/site/site-tracks";
import type { SiteAudio, SiteTrack } from "@/components/site/site-tracks";
import { gameMusic } from "@/content/sfx/game-music";
import type { GameMusicEntry } from "@/content/sfx/game-music";
import { coverThumb } from "@/content/sfx/types";
import { modelName, sampleFact } from "@/components/sfx/sample-list";
import { sampleAudioUrl } from "@/lib/sfx-sample";
import {
  FEATURED_SLUG,
  MUSIC_TRACKS,
  RECOMMENDED_SLUGS,
  trackBySlug,
  tracksIn,
  trendingTracks,
} from "@/content/music/tracks";
import { MUSIC_ARTISTS } from "@/content/music/artists";
import type { MusicArtist } from "@/content/music/artists";
import { MUSIC_MODEL_NAMES } from "@/content/music/types";
import type { MusicTrack } from "@/content/music/types";
import {
  artistAudioUrl,
  trackAudioUrl,
  useArtistManifest,
  useMusicManifest,
} from "@/lib/music-track";
import type { MusicManifest, MusicTrackMeta } from "@/lib/music-track";
import { formatDuration } from "@/lib/format";
import {
  GENERATOR_HREF,
  MODELS_HUB_HREF,
  REPO_URL,
} from "@/lib/marketing-links";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/asset-url";
import { useMessages } from "@/i18n/context";
import { fmt, rich } from "@/i18n/format";

/** The questions the page answers, in order; the text is in messages. */
const FAQ_IDS = ["commercial", "length", "vocals", "cloud", "durations", "agents"] as const;

function useFaqs() {
  const items = useMessages().music.faq.items;
  return FAQ_IDS.map((id) => items[id]);
}

const CRAFT = ["instruments", "tempo", "lyrics"] as const;

/** The left rail: where a listener goes, then where a reader goes. The labels
 *  are in messages, by the id of the section each link jumps to. */
const RAIL = [
  {
    heading: "listen",
    links: [
      { id: "featured", icon: Disc3Icon },
      { id: "trending", icon: FlameIcon },
      { id: "instrumental", icon: MusicIcon },
      { id: "vocal", icon: MicVocalIcon },
      { id: "game-music", icon: Gamepad2Icon },
      { id: "artists", icon: ListMusicIcon },
    ],
  },
  {
    heading: "learn",
    links: [
      { id: "music-flow", icon: MusicIcon },
      { id: "craft", icon: SparklesIcon },
      { id: "agents", icon: BotIcon },
      { id: "why", icon: WifiOffIcon },
      { id: "faq", icon: BookOpenIcon },
    ],
  },
] as const;

const RELATED = [
  { to: "/sfx/8bit-music", id: "8bit" },
  { to: "/sfx/chiptune-music", id: "chiptune" },
  { to: "/sfx", id: "sfx" },
  { to: MODELS_HUB_HREF, id: "models" },
] as const;

const STYLES = `
@keyframes mh-eq { 0%,100% { transform: scaleY(.3) } 50% { transform: scaleY(1) } }
.mh-eq > span { transform-origin: bottom; transform: scaleY(.6) }
@media (prefers-reduced-motion: no-preference) {
  .mh-eq > span { animation: mh-eq .9s ease-in-out infinite }
  .mh-eq > span:nth-child(2) { animation-delay: -.3s }
  .mh-eq > span:nth-child(3) { animation-delay: -.6s }
}
.mh-shelf { scrollbar-width: none }
.mh-shelf::-webkit-scrollbar { display: none }
`;

/* ---------------------------------------------------------------- player */

/** Anything the dock can play: a catalogue track or a roster act's signature. */
interface Playable extends SiteTrack {
  prompt: string;
}

const PlayerContext = createContext<SiteAudio | null>(null);

function usePlayer(): SiteAudio {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer outside the music page");
  return player;
}
/** The round play button. The one round thing on a square-cut page. */
function PlayButton({
  id,
  title,
  className,
  size = "md",
}: {
  id: string;
  title: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const { current, playing, toggle } = usePlayer();
  const t = useMessages().music.player;
  const active = current?.id === id && playing;
  const Icon = active ? PauseIcon : PlayIcon;
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-label={fmt(active ? t.pause : t.play, { title })}
      className={cn(
        "bg-foreground text-background focus-visible:ring-ring/50 inline-flex shrink-0 items-center justify-center rounded-full outline-none transition-transform hover:scale-105 focus-visible:ring-3 active:scale-95",
        size === "sm" && "size-8",
        size === "md" && "size-11",
        size === "lg" && "size-14",
        className,
      )}
    >
      <Icon
        className={cn(
          "fill-current",
          size === "lg" ? "size-6" : "size-4",
          !active && "ml-0.5",
        )}
        aria-hidden="true"
      />
    </button>
  );
}

/* ------------------------------------------------------------ primitives */

function Section({
  id,
  title,
  lede,
  className,
  children,
}: {
  id: string;
  title: string;
  lede?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      data-section={id}
      className={cn("scroll-mt-20 pt-14", className)}
    >
      <h2
        id={id}
        className="font-display text-2xl leading-none font-extrabold text-balance uppercase sm:text-3xl"
      >
        {title}
      </h2>
      {lede && (
        <p className="text-muted-foreground mt-3 max-w-2xl text-base leading-relaxed">
          {lede}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}
/** A cover on a shelf, its title set on the tile: press play to hear it, the
 *  tile to read about it. */
function CoverCard({ track }: { track: MusicTrack }) {
  const { current } = usePlayer();
  const id = `music-${track.slug}`;
  const isCurrent = current?.id === id;
  return (
    <SiteShelfTile
      name={track.title}
      // Scene beats genre on a cover: "Corridos tumbados" is what someone
      // would search for. Falls back for tracks written before `scene`.
      sub={track.scene ?? track.genre}
      to={`/music/${track.slug}`}
      art={
        <MusicCover track={track} className="size-full object-cover" fallbackTextClassName="text-3xl" />
      }
      overlay={
        <PlayButton
          id={id}
          title={track.title}
          size="sm"
          className={cn(
            "transition-opacity group-hover/tile:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
            isCurrent ? "opacity-100" : "opacity-0",
          )}
        />
      }
    />
  );
}

/** A row of square tiles that scrolls sideways, as the app's shelves. */
function Shelf({ tracks }: { tracks: MusicTrack[] }) {
  return (
    <SiteShelf>
      {tracks.map((track) => (
        <CoverCard key={track.slug} track={track} />
      ))}
    </SiteShelf>
  );
}

/**
 * One signed act on the label roster.
 *
 * Not a link — an act has no page of its own, and a card that navigated to an
 * empty template would be the doorway-page failure the /sfx plan exists to
 * avoid. What it has instead is audio: a signature track rendered from the
 * act's persona string, played in the bar, plus the persona itself to copy.
 *
 * The cover falls back to an initial tile if the image is missing, so an art
 * pipeline hiccup can never ship a broken picture.
 */
function ArtistCard({ artist, playable }: { artist: MusicArtist; playable: boolean }) {
  const { current } = usePlayer();
  const t = useMessages().music.artists;
  const id = `artist-${artist.slug}`;
  const isCurrent = current?.id === id;
  return (
    <li className="group/card min-w-0">
      <div className="relative">
        <div className={cn("bg-muted aspect-square overflow-hidden", SQUIRCLE_BOX.cover)}>
          <MusicCover
            track={{ title: artist.name, cover: artist.cover }}
            className="size-full object-cover"
            fallbackTextClassName="text-4xl"
          />
        </div>
        {playable ? (
          <PlayButton
            id={id}
            title={fmt(t.play, { name: artist.name })}
            className={cn(
              "absolute right-4 bottom-4 transition-[opacity,transform] duration-200 group-hover/card:translate-y-0 group-hover/card:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100",
              isCurrent ? "opacity-100" : "translate-y-1.5 opacity-0",
            )}
          />
        ) : null}
      </div>
      <p className="mt-3 truncate px-1 text-sm font-semibold">{artist.name}</p>
      <p className="readout text-muted-foreground mt-0.5 truncate px-1">{artist.genre}</p>
      <div className="mt-2 flex items-start justify-between gap-1 px-1">
        <p className="text-muted-foreground/80 line-clamp-2 min-w-0 font-mono text-[11px] leading-relaxed">
          {artist.sound}
        </p>
        <CopyButton
          value={artist.sound}
          label={fmt(t.copy, { name: artist.name })}
          className="-mt-0.5 shrink-0"
        />
      </div>
    </li>
  );
}

/**
 * One row in a track list.
 *
 * The tile plays the row in the dock; the title is a link to `/music/:slug`,
 * the page that carries the script and the render spec. The prompt stays on
 * the row, in the markup: it is the one thing here a competitor's grid of
 * clips does not have.
 */
function TrackRow({ track, meta }: { track: MusicTrack; meta?: MusicTrackMeta }) {
  const { current, playing, toggle } = usePlayer();
  const m = useMessages().music;
  const id = `music-${track.slug}`;
  const log = [track.genre, track.lyrics ? m.kind.sung : m.kind.instrumental].join(" · ");
  return (
    <SiteTrackRow
      id={`track-${track.slug}`}
      tile={<MusicCover track={track} className="bg-muted size-full object-cover" fallbackTextClassName="text-sm" />}
      title={track.title}
      href={`/music/${track.slug}`}
      log={log}
      detail={
        <p className="text-muted-foreground/80 truncate font-mono text-[11px] leading-relaxed" title={track.prompt}>
          {track.prompt}
        </p>
      }
      model={MUSIC_MODEL_NAMES[track.model]}
      length={meta ? formatDuration(meta.durationS) : `${track.durationS}s`}
      isCurrent={current?.id === id}
      playing={playing}
      onPlay={() => toggle(id)}
      actions={<CopyButton value={track.prompt} label={m.player.copyPrompt} className="shrink-0" />}
    />
  );
}

/** The id a game-music piece plays under in the dock. */
function gameMusicId({ category, sample }: GameMusicEntry): string {
  return `game-${category.slug}-${sample.slug}`;
}

/** The category's cover thumbnail, or the plain wave tile. */
function GameMusicTile({ entry }: { entry: GameMusicEntry }) {
  const cover = entry.category.coverImage;
  return cover ? (
    <img src={assetUrl(coverThumb(cover))} alt="" loading="lazy" className="bg-muted size-full object-cover" />
  ) : (
    <WaveTile />
  );
}

/**
 * A piece of game music from the /sfx pages, on the same row as a catalogue
 * track. Its title links to the sample's own page, where the prompt and the
 * rest of its category live; the model comes from the sample.
 */
function GameMusicRow({ entry }: { entry: GameMusicEntry }) {
  const { current, playing, toggle } = usePlayer();
  const t = useMessages().music.player;
  const { category, sample } = entry;
  const id = gameMusicId(entry);
  const length = sampleFact(category.slug, sample.slug)?.[0];
  return (
    <SiteTrackRow
      id={`game-${sample.slug}`}
      tile={<GameMusicTile entry={entry} />}
      title={sample.title}
      href={`/sfx/${category.slug}/${sample.slug}`}
      log={category.name}
      detail={
        <p className="text-muted-foreground/80 truncate font-mono text-[11px] leading-relaxed" title={sample.prompt}>
          {sample.prompt}
        </p>
      }
      model={modelName(sample.model)}
      length={length ? formatDuration(length) : sample.durationS ? `${sample.durationS}s` : ""}
      isCurrent={current?.id === id}
      playing={playing}
      onPlay={() => toggle(id)}
      actions={<CopyButton value={sample.prompt} label={t.copyPrompt} className="shrink-0" />}
    />
  );
}

function TrackTable({
  id,
  title,
  lede,
  tracks,
  manifest,
}: {
  id: string;
  title: string;
  lede: string;
  tracks: MusicTrack[];
  manifest: MusicManifest | null;
}) {
  return (
    <Section id={id} title={title} lede={lede} className="min-w-0">
      <SiteTrackList>
        {tracks.map((track) => (
          <TrackRow key={track.slug} track={track} meta={manifest?.[track.slug]} />
        ))}
      </SiteTrackList>
    </Section>
  );
}

/** The prompt of whatever is playing, beside the dock's timeline. */
function DockPrompt({ queue }: { queue: Playable[] }) {
  const { current } = usePlayer();
  const t = useMessages().music.player;
  const prompt = queue.find((q) => q.id === current?.id)?.prompt;
  if (!prompt) return null;
  return (
    <>
      <p className="text-muted-foreground line-clamp-2 min-w-0 text-right font-mono text-[11px] leading-snug" title={prompt}>
        {prompt}
      </p>
      <CopyButton value={prompt} label={t.copyCurrent} className="shrink-0" />
    </>
  );
}
/* ---------------------------------------------------------------- page */

export function MusicHubPage() {
  const t = useMessages().music;
  const faqs = useFaqs();
  const rail = RAIL.map((group) => ({
    heading: t.rail[group.heading],
    links: group.links.map(({ id, icon }) => ({ href: `#${id}`, label: t.rail.links[id], icon })),
  }));
  const { manifest } = useMusicManifest();
  const { manifest: artistManifest, failed: artistsFailed } =
    useArtistManifest();
  const featured = trackBySlug(FEATURED_SLUG);
  const recommended = RECOMMENDED_SLUGS.map(trackBySlug).filter(
    (t): t is MusicTrack => Boolean(t),
  );
  const trending = trendingTracks();
  const instrumental = tracksIn("instrumental");
  const vocal = tracksIn("vocal");
  const games = gameMusic();

  // Everything the bar can play, in the order the page lists it.
  const queue: Playable[] = [
    ...[...instrumental, ...vocal].map((track) => ({
      id: `music-${track.slug}`,
      title: track.title,
      sub: `${track.scene ?? track.genre} · ${MUSIC_MODEL_NAMES[track.model]}`,
      tile: <MusicCover track={track} className="bg-muted size-full object-cover" fallbackTextClassName="text-base" />,
      url: trackAudioUrl(track.slug),
      prompt: track.prompt,
      href: `/music/${track.slug}`,
      durationS: manifest?.[track.slug]?.durationS,
    })),
    ...games.map((entry) => ({
      id: gameMusicId(entry),
      title: entry.sample.title,
      sub: `${entry.category.name} · ${modelName(entry.sample.model)}`,
      tile: <GameMusicTile entry={entry} />,
      url: sampleAudioUrl(entry.category.slug, entry.sample.slug),
      prompt: entry.sample.prompt,
      href: `/sfx/${entry.category.slug}/${entry.sample.slug}`,
      durationS: sampleFact(entry.category.slug, entry.sample.slug)?.[0],
    })),
    ...(artistsFailed
      ? []
      : MUSIC_ARTISTS.map((artist) => ({
          id: `artist-${artist.slug}`,
          title: artist.name,
          sub: fmt(t.artists.sub, { genre: artist.genre }),
          tile: (
            <MusicCover
              track={{ title: artist.name, cover: artist.cover }}
              className="bg-muted size-full object-cover"
              fallbackTextClassName="text-base"
            />
          ),
          url: artistAudioUrl(artist.slug),
          prompt: artist.sound,
          durationS: artistManifest?.[artist.slug]?.durationS,
        }))),
  ];
  const player = useSiteAudio(queue, featured && `music-${featured.slug}`);

  return (
    <PlayerContext.Provider value={player}>
      <div className="text-foreground">
        <SeoHead
          title={t.seo.title}
          description={fmt(t.seo.description, { count: MUSIC_TRACKS.length })}
          path="/music"
          jsonLd={[
            faqJsonLd(faqs),
            breadcrumbJsonLd([{ name: t.seo.breadcrumb, path: "/music" }]),
            {
              "@context": "https://schema.org",
              "@type": "MusicPlaylist",
              name: t.seo.playlist,
              numTracks: MUSIC_TRACKS.length,
              track: MUSIC_TRACKS.map((t) => ({
                "@type": "MusicRecording",
                name: t.title,
                genre: t.genre,
                audio: { "@type": "AudioObject", encodingFormat: "audio/mpeg" },
              })),
            },
          ]}
        />
        <style>{STYLES}</style>
        {player.element}

        <SiteRailLayout>
          {/* ------------------------------------------------------ rail */}
          <SiteRail
            groups={rail}
            cta={
              <SiteRailCard
                title={t.rail.cta.title}
                body={t.rail.cta.body}
                action={
                  <Button size="sm" className="w-full" asChild>
                    <MarketingLink href={GENERATOR_HREF}>{t.rail.cta.action}</MarketingLink>
                  </Button>
                }
              />
            }
          />

          <SitePanel>
          <main className="min-w-0 px-4 pt-4 pb-28 md:pb-12 lg:px-8">
            {/* ---------------------------------------------------- hero */}
            <section className="grid items-center gap-10 pt-8 pb-2 md:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16 lg:pt-14 xl:grid-cols-[minmax(0,1fr)_26rem]">
              <div className="min-w-0">
                <p className="label-caps text-muted-foreground">
                  {fmt(t.hero.eyebrow, { count: MUSIC_TRACKS.length })}
                </p>
                <h1 className="mt-3 max-w-xl text-4xl leading-none text-balance sm:text-5xl">
                  {t.hero.title}
                </h1>
                <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
                  {t.hero.lede}
                </p>
                <p className="text-muted-foreground mt-4 max-w-xl text-base leading-relaxed">
                  {t.hero.body}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button size="lg" asChild>
                    <MarketingLink href={GENERATOR_HREF}>{t.hero.generate}</MarketingLink>
                  </Button>
                  <Button size="lg" variant="ghost" asChild>
                    <a href="#featured">{t.hero.listen}</a>
                  </Button>
                </div>
              </div>
              {featured ? (
                <div className="grid max-w-sm gap-3 md:max-w-none">
                  <div className="relative">
                    <div className={cn("bg-muted aspect-square overflow-hidden", SQUIRCLE_BOX.hero)}>
                      <MusicCover
                        track={featured}
                        className="size-full object-cover"
                        fallbackTextClassName="text-6xl"
                      />
                    </div>
                    <PlayButton
                      id={`music-${featured.slug}`}
                      title={featured.title}
                      size="lg"
                      className="absolute right-7 bottom-7"
                    />
                  </div>
                  <p className="px-2 text-sm">
                    <span className="label-caps text-muted-foreground mr-2">{t.hero.featured}</span>
                    <Link
                      to={`/music/${featured.slug}`}
                      className="font-semibold underline-offset-4 hover:underline"
                    >
                      {featured.title}
                    </Link>
                  </p>
                </div>
              ) : null}
            </section>

            <Section
              id="featured"
              title={t.featured.title}
              lede={t.featured.lede}
            >
              <Shelf tracks={recommended} />
            </Section>

            {/* Popular now. The rest of the page argues the two models against
                each other; this section argues something narrower — that a
                twenty-second local render can hold a genre a listener already
                recognises. Which is why it is a shelf of covers rather than a
                track table: the point is breadth, and the prompt that made
                each one is one click away on the track page. */}
            <Section
              id="trending"
              title={t.trending.title}
              lede={fmt(t.trending.lede, { count: trending.length })}
            >
              <Shelf tracks={trending} />
              <p className="text-muted-foreground mt-6 max-w-2xl text-base leading-relaxed">
                {t.trending.note}
              </p>
            </Section>

            <TrackTable
              id="instrumental"
              title={t.instrumental.title}
              lede={fmt(t.instrumental.lede, { count: instrumental.length })}
              tracks={instrumental}
              manifest={manifest}
            />
            <TrackTable
              id="vocal"
              title={t.vocal.title}
              lede={fmt(t.vocal.lede, { count: vocal.length })}
              tracks={vocal}
              manifest={manifest}
            />
            <Section
              id="game-music"
              title={t.gameMusic.title}
              lede={fmt(t.gameMusic.lede, { count: games.length })}
              className="min-w-0"
            >
              <SiteTrackList>
                {games.map((entry) => (
                  <GameMusicRow key={gameMusicId(entry)} entry={entry} />
                ))}
              </SiteTrackList>
            </Section>

            {/* More samples: each is a style prompt held constant, with a
                signature track rendered from exactly that string. */}
            <Section
              id="artists"
              title={t.artists.title}
              lede={t.artists.lede}
            >
              <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
                {MUSIC_ARTISTS.map((artist) => (
                  <ArtistCard key={artist.slug} artist={artist} playable={!artistsFailed} />
                ))}
              </ul>
            </Section>

            {/* How a track is made: the division the catalogue above is built
                on — one model that cannot sing, one that is conditioned on
                lyrics — shown after the listener has heard both. */}
            <RevealMusicFlow />

            <Section
              id="craft"
              title={t.craft.title}
              lede={t.craft.lede}
            >
              <div className="max-w-2xl space-y-7">
                {CRAFT.map((key) => (
                  <div key={key}>
                    <h3 className="text-base font-semibold tracking-tight">{t.craft.items[key].heading}</h3>
                    <p className="text-muted-foreground mt-2 text-base leading-relaxed">{t.craft.items[key].body}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="agents" title={t.agents.title}>
              <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                <p>
                  {rich(t.agents.mcp, {
                    code: (text) => (
                      <code className="text-foreground font-mono text-sm">{text}</code>
                    ),
                  })}
                </p>
                <p>{t.agents.api}</p>
                <p className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
                  <Link to="/mcp" className="text-foreground underline underline-offset-4">
                    {t.agents.connect}
                  </Link>
                  <Link to="/docs/reference" className="text-foreground underline underline-offset-4">
                    {t.agents.reference}
                  </Link>
                </p>
              </div>
            </Section>

            <Section id="why" title={t.why.title}>
              <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                <p>{t.why.free}</p>
                <p>{t.why.local}</p>
                <p>
                  {rich(t.why.terms, {
                    terms: (text) => (
                      <Link to={MODELS_HUB_HREF} className="text-foreground underline underline-offset-4">
                        {text}
                      </Link>
                    ),
                  })}
                </p>
              </div>
            </Section>

            <Section id="faq" title={t.faq.title}>
              <dl className="divide-border/60 max-w-2xl divide-y">
                {faqs.map((faq) => (
                  <div key={faq.question} className="py-5 first:pt-0 last:pb-0">
                    <dt className="text-base font-semibold tracking-tight">
                      {faq.question}
                    </dt>
                    <dd className="text-muted-foreground mt-2 text-base leading-relaxed">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section
              id="related"
              title={t.related.title}
              lede={t.related.lede}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {RELATED.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="bg-card hover:bg-accent group flex items-center justify-between gap-2 rounded-md px-4 py-3 text-sm transition-colors"
                  >
                    <span className="underline-offset-4 group-hover:underline">
                      {t.related.links[link.id]}
                    </span>
                    <ArrowRightIcon className="text-muted-foreground size-4 shrink-0" />
                  </Link>
                ))}
              </div>
            </Section>

            <footer className="border-border/60 text-muted-foreground mt-14 border-t pt-6 text-xs">
              <p className="max-w-3xl">
                {rich(t.footer, {
                  github: (text) => (
                    <a
                      href={REPO_URL}
                      className="hover:text-foreground underline underline-offset-4"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {text}
                    </a>
                  ),
                })}
              </p>
            </footer>
          </main>
          </SitePanel>
        </SiteRailLayout>

        <SiteDock audio={player} trailing={<DockPrompt queue={queue} />} />
      </div>
    </PlayerContext.Provider>
  );
}
