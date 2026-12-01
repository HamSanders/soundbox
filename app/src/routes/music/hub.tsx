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

const FAQS = [
  {
    question: "Can I use this music in a commercial game or video?",
    answer:
      "It depends on which model rendered the track; every track page names it. The catalogue songs and instrumentals come from ACE-Step 1.5 XL, whose LICENSE file is MIT: commercial use with no revenue threshold. The game music is ACE-Step too, and the samples further down use Stable Audio 3.0 Small Music, under the Stability AI Community License (free for commercial use below USD $1M annual revenue). Mirli itself is MIT and imposes no terms on what you generate.",
  },
  {
    question: "How long can a generated track be?",
    answer:
      "The songs here run three to three and a half minutes, the instrumentals two and a half, each in a single pass. ACE-Step 1.5 XL can go to four minutes in one pass given the memory for it; in the desktop app its one-pass limit is 60 seconds, and Extend carries a take past that in windowed passes. The game music runs 8 to 30 seconds, loop or cue length.",
  },
  {
    question: "Which model should I use for music with vocals?",
    answer:
      "ACE-Step 1.5 XL, or MiniMax-Music3 for English. Both take a separate lyrics field and sing it nearly verbatim, and the prompt sets the genre, the instruments and the voice. Tag the sheet with [verse], [chorus] and [bridge] and they arrange to it. ACE-Step also sings Spanish, Portuguese and Korean, as the songs here do. Stable Audio has no vocal path at all.",
  },
  {
    question: "Does this run in the cloud?",
    answer:
      "Mirli runs every model on your own machine through audio.cpp, a native binary, from quantised GGUF weights, with no account, API key or per-track billing, and it works with the network off once the weights are downloaded. The full-length songs on this page were rendered from the same open weights on a rented RTX 4090, because four-minute passes need more graphics memory than a typical desktop card has free. All twenty cost about a dollar of GPU time. Each track page says where it was made.",
  },
  {
    question: "How were the takes on this page chosen?",
    answer:
      "Every track was rendered three times and one take was kept by score, not by ear. Each sung take was transcribed with Qwen3-ASR and compared word for word with its lyrics, and every take was checked for dropouts. The winner was mastered to about -11 LUFS with a true-peak ceiling of -1 dBTP. Its seed is on its track page, so you can render the same song again.",
  },
  {
    question: "Can an agent generate these instead of me?",
    answer:
      "Yes. Mirli exposes an MCP server, so a coding agent can call soundbox.generate with a prompt and a lyrics block and get back an absolute path to a WAV it can drop into a project. Every track on this page was produced through the HTTP API that server is built on.",
  },
];

const CRAFT = [
  {
    heading: "Name the instruments and how they are played",
    body: "“Epic battle music” gives a model nothing to voice. “Staccato low string ostinato, brass ensemble stabs, taiko drum hits on the downbeat” names each part and how it is played, and the render comes back as an arrangement. Naming the parts makes the biggest difference between a first take you keep and one you re-roll.",
  },
  {
    heading: "Set the tempo in BPM",
    body: "A BPM number moves the output further than “fast”, “driving” and “intense” together, because the model has nothing to interpret. Set it whenever rhythm matters (165 for a racing cue, 68 for a slow blues) and use adjectives for timbre.",
  },
  {
    heading: "Write the whole song, then tag its sections",
    body: "The lyrics field is a song sheet. Tag each part [intro], [verse], [pre-chorus], [chorus], [bridge] or [outro] and the model arranges to the tags: it lifts into the chorus, drops for the bridge and lands the ending. Repeat the chorus word for word so it comes back as a hook. Size the sheet to the length: about forty lines fill three and a half minutes. Describe the voice in the prompt, never in the lyrics, because anything in the lyrics gets sung.",
  },
];

/** The left rail: where a listener goes, then where a reader goes. */
const RAIL = [
  {
    heading: "Listen",
    links: [
      { href: "#featured", label: "Featured", icon: Disc3Icon },
      { href: "#trending", label: "Popular now", icon: FlameIcon },
      { href: "#instrumental", label: "Instrumental", icon: MusicIcon },
      { href: "#vocal", label: "Sung with lyrics", icon: MicVocalIcon },
      { href: "#game-music", label: "Game music", icon: Gamepad2Icon },
      { href: "#artists", label: "More samples", icon: ListMusicIcon },
    ],
  },
  {
    heading: "Learn",
    links: [
      { href: "#music-flow", label: "How a track is made", icon: MusicIcon },
      { href: "#craft", label: "How to prompt", icon: SparklesIcon },
      { href: "#agents", label: "For agents", icon: BotIcon },
      { href: "#why", label: "Free and open", icon: WifiOffIcon },
      { href: "#faq", label: "Questions", icon: BookOpenIcon },
    ],
  },
];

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
  const active = current?.id === id && playing;
  const Icon = active ? PauseIcon : PlayIcon;
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-label={`${active ? "Pause" : "Play"} ${title}`}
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
      className={cn("scroll-mt-20 pt-14 md:scroll-mt-0", className)}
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
            title={`${artist.name}, signature track`}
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
          label={`Copy the ${artist.name} persona prompt`}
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
  const id = `music-${track.slug}`;
  const log = [track.genre, track.lyrics ? "sung" : "instrumental"].join(" · ");
  return (
    <SiteTrackRow
      id={`track-${track.slug}`}
      tile={<MusicCover track={track} className="bg-muted size-full object-cover" fallbackTextClassName="text-sm" />}
      title={track.title}
      href={`/music/${track.slug}`}
      log={log}
      detail={
        <p className="text-muted-foreground/80 line-clamp-2 font-mono text-xs leading-relaxed" title={track.prompt}>
          {track.prompt}
        </p>
      }
      model={MUSIC_MODEL_NAMES[track.model]}
      length={meta ? formatDuration(meta.durationS) : `${track.durationS}s`}
      isCurrent={current?.id === id}
      playing={playing}
      onPlay={() => toggle(id)}
      actions={<CopyButton value={track.prompt} label="Copy prompt" className="shrink-0" />}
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
        <p className="text-muted-foreground/80 line-clamp-2 font-mono text-xs leading-relaxed" title={sample.prompt}>
          {sample.prompt}
        </p>
      }
      model={modelName(sample.model)}
      length={length ? formatDuration(length) : sample.durationS ? `${sample.durationS}s` : ""}
      isCurrent={current?.id === id}
      playing={playing}
      onPlay={() => toggle(id)}
      actions={<CopyButton value={sample.prompt} label="Copy prompt" className="shrink-0" />}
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
  const prompt = queue.find((q) => q.id === current?.id)?.prompt;
  if (!prompt) return null;
  return (
    <>
      <p className="text-muted-foreground line-clamp-2 min-w-0 text-right font-mono text-[11px] leading-snug" title={prompt}>
        {prompt}
      </p>
      <CopyButton value={prompt} label="Copy this track's prompt" className="shrink-0" />
    </>
  );
}
/* ---------------------------------------------------------------- page */

export function MusicHubPage() {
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
          sub: `More samples · ${artist.genre}`,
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
          title="Free AI music generator: songs and instrumentals | Mirli"
          description={`Make instrumentals and songs with lyrics from a text prompt. Mirli is a free, open-source AI music generator. Hear ${MUSIC_TRACKS.length} full-length tracks, from country and reggaeton to K-pop and drift phonk, and copy the exact prompt and lyrics behind each one.`}
          path="/music"
          jsonLd={[
            faqJsonLd(FAQS),
            breadcrumbJsonLd([{ name: "Music", path: "/music" }]),
            {
              "@context": "https://schema.org",
              "@type": "MusicPlaylist",
              name: "Music made with Mirli",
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
            groups={RAIL}
            cta={
              <SiteRailCard
                title="Make your own"
                body="Every prompt here is yours to copy, edit and render again."
                action={
                  <Button size="sm" className="w-full" asChild>
                    <MarketingLink href={GENERATOR_HREF}>Open the generator</MarketingLink>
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
                  Free · Open source · {MUSIC_TRACKS.length} tracks to hear
                </p>
                <h1 className="mt-3 max-w-xl text-4xl leading-none text-balance sm:text-5xl">
                  Free AI music generator
                </h1>
                <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
                  Describe a track and Mirli makes it: an instrumental from a
                  style prompt, or a full song that sings the lyrics you
                  wrote. It is a free, open-source alternative to Suno, with
                  no account and no per-track billing.
                </p>
                <p className="text-muted-foreground mt-4 max-w-xl text-base leading-relaxed">
                  Every track on this page comes with the exact prompt that
                  made it. Press play, copy the prompt, change the
                  instruments or the tempo, and make your own.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button size="lg" asChild>
                    <MarketingLink href={GENERATOR_HREF}>Generate your own</MarketingLink>
                  </Button>
                  <Button size="lg" variant="ghost" asChild>
                    <a href="#featured">Listen first</a>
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
                    <span className="label-caps text-muted-foreground mr-2">Featured</span>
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
              title="Featured"
              lede="A cross-section of the catalogue, from dance-pop and country to reggaeton and drift phonk. Press play on a cover to hear it, or open it to read the prompt and the lyrics."
            >
              <Shelf tracks={recommended} />
            </Section>

            {/* Popular now: the scenes listeners are streaming most, as a
                shelf of covers rather than a track table. The point is
                breadth, and the prompt and lyrics behind each one are one
                click away on the track page. */}
            <Section
              id="trending"
              title="Popular now"
              lede={`${trending.length} of the scenes topping the charts right now, from country and melodic trap to reggaeton, corridos tumbados, Brazilian funk and amapiano. Full songs, verse to outro.`}
            >
              <Shelf tracks={trending} />
              <p className="text-muted-foreground mt-6 max-w-2xl text-base leading-relaxed">
                The genre list is a snapshot of current scenes. None of these
                prompts names an artist or a record. They name instruments,
                rhythms and production techniques, and that is what the models
                respond to.
              </p>
            </Section>

            <TrackTable
              id="instrumental"
              title="Instrumental music"
              lede={`${instrumental.length} instrumentals made with ACE-Step 1.5 XL: the beats people stream to drive, study and train to, and one trailer cue. Each row shows the prompt behind it, so you can copy one and change the instruments, the tempo or the mood.`}
              tracks={instrumental}
              manifest={manifest}
            />
            <TrackTable
              id="vocal"
              title="Songs with lyrics"
              lede={`${vocal.length} songs from ACE-Step 1.5 XL, which takes a lyric sheet and sings it, in English, Spanish, Portuguese and Korean. Write the words, describe the style, and it performs them. Every track page shows the exact lyrics behind the take.`}
              tracks={vocal}
              manifest={manifest}
            />
            <Section
              id="game-music"
              title="Game music"
              lede={`${games.length} themes, loops and stings from the sound-effect pages: 8-bit and chiptune scores, boss themes, fanfares and choir cues. Each links to its sample page, where its category's other sounds are.`}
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
              title="More samples"
              lede="Twenty more tracks, each in its own style. Press play to hear one, or copy its prompt and add your own brief to make something like it."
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
              title="How to prompt for music"
              lede="Three habits change the result more than anything else."
            >
              <div className="max-w-2xl space-y-7">
                {CRAFT.map(({ heading, body }) => (
                  <div key={heading}>
                    <h3 className="text-base font-semibold tracking-tight">{heading}</h3>
                    <p className="text-muted-foreground mt-2 text-base leading-relaxed">{body}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="agents" title="Let an agent write the soundtrack">
              <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                <p>
                  Mirli runs an MCP server, so a coding agent can make music
                  the same way you do. It calls{" "}
                  <code className="text-foreground font-mono text-sm">soundbox.generate</code>{" "}
                  with a prompt, and a lyrics block if the track should be
                  sung, and gets back the path to a WAV it can drop straight
                  into a game, a video or an app.
                </p>
                <p>
                  Every track on this page was produced through the HTTP API
                  that server is built on, so what you hear is what an agent
                  can make.
                </p>
                <p className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
                  <Link to="/mcp" className="text-foreground underline underline-offset-4">
                    Connect an agent
                  </Link>
                  <Link to="/docs/reference" className="text-foreground underline underline-offset-4">
                    API and MCP reference
                  </Link>
                </p>
              </div>
            </Section>

            <Section id="why" title="Free, open source and yours to keep">
              <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                <p>
                  Mirli is MIT-licensed and free. There is no account, no API
                  key and no per-track billing, and it puts no terms of its
                  own on what you generate.
                </p>
                <p>
                  The music models are open-weight and run on your own
                  machine, so your prompts and your tracks stay with you, and
                  it keeps working with the network off once the weights are
                  downloaded.
                </p>
                <p>
                  Each track names the model that made it, because the terms
                  for commercial use come from the model. The catalogue uses
                  ACE-Step 1.5 XL, which is MIT. The samples further down use
                  Stable Audio 3.0 Small Music, which is free for commercial
                  use below USD $1M in annual revenue.{" "}
                  <Link to={MODELS_HUB_HREF} className="text-foreground underline underline-offset-4">
                    Read every model&rsquo;s terms
                  </Link>
                  .
                </p>
              </div>
            </Section>

            <Section id="faq" title="Questions">
              <dl className="divide-border/60 max-w-2xl divide-y">
                {FAQS.map((faq) => (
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
              title="Related collections"
              lede="More game soundtracks, and the rest of the catalogue."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { to: "/sfx/8bit-music", label: "8-bit background music" },
                  { to: "/sfx/chiptune-music", label: "Chiptune music" },
                  { to: "/sfx", label: "All sound effect collections" },
                  { to: MODELS_HUB_HREF, label: "The models Mirli runs" },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="bg-card hover:bg-accent group flex items-center justify-between gap-2 rounded-md px-4 py-3 text-sm transition-colors"
                  >
                    <span className="underline-offset-4 group-hover:underline">
                      {link.label}
                    </span>
                    <ArrowRightIcon className="text-muted-foreground size-4 shrink-0" />
                  </Link>
                ))}
              </div>
            </Section>

            <footer className="border-border/60 text-muted-foreground mt-14 border-t pt-6 text-xs">
              <p className="max-w-3xl">
                No real artist, release or record is depicted on this page.
                The audio was made by the models named on each track and
                encoded to MP3 for the web; each file downloads in full.{" "}
                <a
                  href={REPO_URL}
                  className="hover:text-foreground underline underline-offset-4"
                  target="_blank"
                  rel="noreferrer"
                >
                  Mirli on GitHub
                </a>
                .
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
