/**
 * `/press` — the press kit.
 *
 * One link to hand a YouTuber, a journalist or a newsletter writer: what
 * Mirli is in words they can quote, the facts they would otherwise have to
 * dig out of the README, and every video, screenshot and mark with a direct
 * download. It argues for nothing; the other pages do that.
 *
 * Every number here is sourced, because a number in someone else's article is
 * one we cannot correct:
 *
 *   - model counts: `server/src/models/audiocpp_models_catalog.json`
 *     (`models` is the verified, on-by-default list; `catalog_extra` the
 *     opt-in rest);
 *   - the MCP tool count: `@/content/mcp/tools.ts`, the list `/mcp` renders;
 *   - timings: `docs/new-models-2026-10.md`, measured on an RTX 5080 with
 *     audio.cpp 0.9.2;
 *   - colours and type: `app/src/index.css` (the `.dark` palette is the one the
 *     films are cut on).
 *
 * The videos are the "-x" copies of the launch renders (under 10 MB each, so
 * they fit an X upload and a GitHub Pages deploy), in `site/public/media/`.
 * Posters, the mark and the GIFs are in `site/public/press/`.
 *
 * Site-only, so no `AppTopNav` — the site's own `SiteHeader` wraps it.
 */

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { DownloadIcon, ExternalLinkIcon } from "@/lib/icons";

import { Button } from "@/components/ui/button";
import { SeoHead } from "@/components/seo-head";
import { C, CopyButton, Note } from "@/components/docs-primitives";
import { assetUrl } from "@/lib/asset-url";
import { REPO_URL } from "@/lib/marketing-links";
import { MCP_TOOLS } from "@/content/mcp/tools";
import { useMessages } from "@/i18n/context";
import { fmt, rich } from "@/i18n/format";
import type { Messages } from "@/i18n/en";

/**
 * The address press enquiries go to, and the one for investors. If
 * CONTACT_EMAIL is ever set back to a `{placeholder}`, the contact section
 * points at GitHub instead of printing a `mailto:` to nowhere.
 */
const CONTACT_EMAIL = "anthony@mirli.app";
const INVESTOR_EMAIL = "investors@mirli.app";
const HAS_CONTACT_EMAIL = !CONTACT_EMAIL.startsWith("{");

/* Counted from audiocpp_models_catalog.json: 4 under `models`, 63 under
   `catalog_extra`. Not imported, because the file is 119 KB and would ship in
   this page's bundle to print two integers. The one-paragraph description
   (`press.describe.paragraph` in app/src/i18n) spells the 4 out as "Four",
   since it opens a sentence; change both together. */
const VERIFIED_MODELS = 4;
const OPT_IN_MODELS = 63;

const RELEASES_URL = `${REPO_URL}/releases/latest`;

/* ------------------------------------------------------------------ words */

/* The words themselves are in app/src/i18n/en/press.ts; these lists hold the
   facts and the order, keyed to the messages by id. */

/** The fact sheet's rows, in order. */
const FACTS = [
  "price",
  "licence",
  "runsOn",
  "runtime",
  "models",
  "makes",
  "install",
  "agents",
  "data",
] as const;

const AUDIOCPP_URL = "https://github.com/0xShug0/audio.cpp";

/* Measured, not quoted: docs/new-models-2026-10.md, RTX 5080 16 GB, CUDA,
   audio.cpp 0.9.2. "Warm" is with the model already in VRAM. */
const TIMINGS: { id: TimingId; model: string }[] = [
  { id: "sfx", model: "Stable Audio 3.0 SFX" },
  { id: "instrumental", model: "Stable Audio 3.0 Small Music" },
  { id: "song", model: "ACE-Step 1.5 Turbo" },
  { id: "orchestral", model: "MiniMax Music 3" },
];

type PressMessages = Messages["press"];
type TimingId = keyof PressMessages["timings"]["rows"];
type VideoId = keyof PressMessages["videos"]["items"];
type StillId = keyof PressMessages["stills"]["items"];
type MarkId = keyof PressMessages["brand"]["marks"];
type ColourId = keyof PressMessages["brand"]["colourUses"];
type LinkId = keyof PressMessages["links"]["items"];

/* ----------------------------------------------------------------- videos */

interface Video {
  id: VideoId;
  src: string;
  poster: string;
  /** Seconds, from ffprobe. */
  seconds: number;
  bytes: number;
  vertical?: boolean;
}

const VIDEOS: Video[] = [
  {
    id: "vibe",
    src: "/media/soundbox-vibe.mp4",
    poster: "/press/poster-vibe.jpg",
    seconds: 29.6,
    bytes: 4_131_653,
  },
  {
    id: "tech",
    src: "/media/soundbox-tech.mp4",
    poster: "/press/poster-tech.jpg",
    seconds: 43.0,
    bytes: 8_293_156,
  },
  {
    id: "agents",
    src: "/media/soundbox-agents.mp4",
    poster: "/press/poster-agents.jpg",
    seconds: 20.8,
    bytes: 5_124_673,
  },
  {
    id: "games",
    src: "/media/soundbox-games.mp4",
    poster: "/press/poster-games.jpg",
    seconds: 33.1,
    bytes: 9_168_595,
  },
  {
    id: "models3d",
    src: "/media/soundbox-3d-models.mp4",
    poster: "/press/poster-3d-models.jpg",
    seconds: 28.6,
    bytes: 8_675_009,
  },
  {
    id: "playlist",
    src: "/media/soundbox-playlist.mp4",
    poster: "/press/poster-playlist.jpg",
    seconds: 32.2,
    bytes: 6_318_268,
  },
  {
    id: "hauntedHouse",
    src: "/media/soundbox-haunted-house.mp4",
    poster: "/press/poster-haunted-house.jpg",
    seconds: 30.5,
    bytes: 8_994_534,
  },
  {
    id: "gamesVertical",
    src: "/media/soundbox-games-vertical.mp4",
    poster: "/press/poster-games-vertical.jpg",
    seconds: 33.1,
    bytes: 9_076_270,
    vertical: true,
  },
  {
    id: "playlistVertical",
    src: "/media/soundbox-playlist-vertical.mp4",
    poster: "/press/poster-playlist-vertical.jpg",
    seconds: 32.2,
    bytes: 6_456_301,
    vertical: true,
  },
];

/* ------------------------------------------------------------------ stills */

interface Still {
  id: StillId;
  src: string;
  /** Pixel size, printed beside the download. */
  size: string;
}

const SCREENSHOTS: Still[] = [
  { id: "studio", src: "/product/app-studio.webp", size: "2400 × 1500" },
  { id: "sfx", src: "/product/app-sfx.webp", size: "2400 × 1500" },
  { id: "music", src: "/product/app-music.webp", size: "2400 × 1500" },
  { id: "models", src: "/product/app-models.webp", size: "2400 × 1500" },
  { id: "agents", src: "/product/app-agents.webp", size: "2400 × 1500" },
  { id: "library", src: "/product/app-library.webp", size: "2400 × 1500" },
  { id: "voiceLab", src: "/product/app-voice-lab.webp", size: "2400 × 1500" },
];

const GIFS: Still[] = [
  { id: "threeModels", src: "/product/same-prompt-three-models.gif", size: "640 × 360" },
  { id: "timings", src: "/press/tech-timings.gif", size: "640 × 360" },
  { id: "swapModels", src: "/press/tech-swap-models.gif", size: "640 × 360" },
  { id: "noPython", src: "/press/tech-no-python.gif", size: "640 × 360" },
];

const MARKS: { id: MarkId; svg: string; png: string; tile: string }[] = [
  {
    id: "dusk",
    svg: "/press/mirli-mark.svg",
    png: "/press/mirli-mark.png",
    tile: "bg-[#f1ece0]",
  },
  {
    id: "paper",
    svg: "/press/mirli-mark-light.svg",
    png: "/press/mirli-mark-light.png",
    tile: "bg-[#181817]",
  },
];

/** The brand's colour tokens. The names are the tokens' own and stay English. */
const COLOURS: { id: ColourId; name: string; hex: string; light?: boolean }[] = [
  { id: "dusk", name: "Dusk", hex: "#181817" },
  { id: "paper", name: "Paper", hex: "#F1ECE0", light: true },
  { id: "ink", name: "Ink", hex: "#14130F" },
  { id: "chalk", name: "Chalk", hex: "#A9A797" },
  { id: "beak", name: "Beak", hex: "#F2A40C", light: true },
];

const LINKS: { id: LinkId; href: string; internal?: boolean }[] = [
  { id: "source", href: REPO_URL },
  { id: "release", href: RELEASES_URL },
  { id: "docs", href: "/docs", internal: true },
  { id: "sfx", href: "/sfx", internal: true },
  { id: "music", href: "/music", internal: true },
  { id: "models", href: "/models", internal: true },
  { id: "mcp", href: "/mcp", internal: true },
];

/** The addresses and version the films' end cards carry (see the note). */
const OLD_ADDRESS = "github.com/Gadurp1/soundbox";
const NEW_ADDRESS = "github.com/HamSanders/soundbox";
const TECH_FILM_VERSION = "v0.2.0";

/* ------------------------------------------------------------------ parts */

function formatLength(seconds: number): string {
  const s = Math.round(seconds);
  return `0:${String(s).padStart(2, "0")}`;
}

function formatSize(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function fileName(src: string): string {
  return src.slice(src.lastIndexOf("/") + 1);
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-16 scroll-mt-20 border-t pt-12">
      <h2 className="font-heading text-2xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Quotable({
  label,
  copyLabel,
  text,
}: {
  label: string;
  copyLabel: string;
  text: string;
}) {
  const t = useMessages().press.describe;
  return (
    <figure className="border-border/70 bg-card/40 rounded-xl border p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <figcaption className="label-caps text-muted-foreground">
          {label}
        </figcaption>
        <CopyButton value={text} label={copyLabel}>
          {t.copy}
        </CopyButton>
      </div>
      <blockquote className="mt-3 leading-relaxed text-pretty">{text}</blockquote>
    </figure>
  );
}

function DownloadLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={assetUrl(href)}
      download={fileName(href)}
      className="text-primary focus-visible:ring-ring/50 inline-flex items-center gap-1.5 rounded text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3"
    >
      <DownloadIcon className="size-3.5" aria-hidden="true" />
      {children}
    </a>
  );
}

function VideoCard({ video }: { video: Video }) {
  const t = useMessages().press.videos;
  const words = t.items[video.id];
  return (
    <li className="border-border/60 flex min-w-0 flex-col overflow-hidden rounded-xl border">
      {/* Click to play, never autoplay: every one of these is about what it
          sounds like, and a muted loop shows the wrong half. `preload="none"`
          keeps the page at the weight of its posters. */}
      <video
        controls
        preload="none"
        playsInline
        poster={assetUrl(video.poster)}
        className={
          video.vertical
            ? "aspect-[9/16] w-full bg-dusk object-contain"
            : "aspect-video w-full bg-dusk object-contain"
        }
        aria-label={words.title}
      >
        <source src={assetUrl(video.src)} type="video/mp4" />
      </video>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading text-sm font-semibold tracking-tight">{words.title}</h3>
        <p className="text-muted-foreground mt-1 font-mono text-xs">
          {formatLength(video.seconds)} · {video.vertical ? "9:16" : "16:9"} ·{" "}
          {video.vertical ? "1080 × 1920" : "1920 × 1080"} · {formatSize(video.bytes)}
        </p>
        <p className="text-muted-foreground mt-2 flex-1 text-sm leading-relaxed">
          {words.goodFor}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          <DownloadLink href={video.src}>MP4</DownloadLink>
          <DownloadLink href={video.poster}>{t.poster}</DownloadLink>
        </div>
      </div>
    </li>
  );
}

function StillCard({ still }: { still: Still }) {
  const words = useMessages().press.stills.items[still.id];
  return (
    <li className="border-border/60 min-w-0 overflow-hidden rounded-xl border">
      <a href={assetUrl(still.src)} target="_blank" rel="noreferrer noopener" className="block">
        <img
          src={assetUrl(still.src)}
          alt={words.alt}
          loading="lazy"
          className="bg-muted/40 aspect-video w-full object-cover object-top"
        />
      </a>
      <div className="p-3">
        <p className="text-sm leading-relaxed">{words.caption}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-muted-foreground font-mono text-xs">{still.size}</span>
          <DownloadLink href={still.src}>{fileName(still.src).split(".").pop()?.toUpperCase()}</DownloadLink>
        </div>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------- page */

export function PressPage() {
  const t = useMessages().press;
  const landscape = VIDEOS.filter((v) => !v.vertical);
  const vertical = VIDEOS.filter((v) => v.vertical);
  return (
    <div className="text-foreground overflow-x-clip">
      <SeoHead
        title={t.seo.title}
        description={t.seo.description}
        path="/press"
        imageAlt={t.seo.imageAlt}
      />

      <div className="mx-auto w-full max-w-4xl px-4">
        {/* ------------------------------------------------------------ hero */}
        <header className="py-12">
          <p className="label-caps text-primary">
            {t.hero.eyebrow}
          </p>
          <h1 className="font-heading mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {t.hero.title}
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed text-pretty sm:text-lg">
            {t.hero.lede}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button asChild>
              <a href="#videos">{t.hero.videos}</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#contact">{t.hero.contact}</a>
            </Button>
          </div>
        </header>

        {/* ----------------------------------------------------------- words */}
        <section id="describe" className="scroll-mt-20 border-t pt-12">
          <h2 className="font-heading text-2xl font-semibold tracking-tight">{t.describe.title}</h2>
          <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">
            {t.describe.body}
          </p>
          <div className="mt-6 space-y-4">
            <Quotable
              label={t.describe.line.label}
              copyLabel={t.describe.line.copyLabel}
              text={t.describe.line.text}
            />
            <Quotable
              label={t.describe.paragraph.label}
              copyLabel={t.describe.paragraph.copyLabel}
              text={fmt(t.describe.paragraph.text, { optIn: OPT_IN_MODELS })}
            />
          </div>
        </section>

        {/* ----------------------------------------------------------- facts */}
        <Section id="facts" title={t.facts.title}>
          <dl className="mt-6 divide-y rounded-xl border">
            {FACTS.map((id) => (
              <div key={id} className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="text-sm font-semibold">{t.facts.items[id].term}</dt>
                <dd className="text-muted-foreground text-sm leading-relaxed">
                  {rich(
                    t.facts.items[id].detail,
                    {
                      link: (text) => (
                        <a href={AUDIOCPP_URL} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{text}</a>
                      ),
                    },
                    {
                      verified: VERIFIED_MODELS,
                      optIn: OPT_IN_MODELS,
                      tools: MCP_TOOLS.length,
                    },
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="font-heading mt-10 text-lg font-semibold tracking-tight">
            {t.timings.title}
          </h3>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
            {t.timings.body}
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[32rem] text-sm">
              <thead className="text-muted-foreground text-left text-xs">
                <tr className="border-b">
                  <th className="px-4 py-2 font-medium">{t.timings.request}</th>
                  <th className="px-4 py-2 font-medium">{t.timings.model}</th>
                  <th className="px-4 py-2 font-medium">{t.timings.time}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {TIMINGS.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-2">{t.timings.rows[row.id].what}</td>
                    <td className="text-muted-foreground px-4 py-2">{row.model}</td>
                    <td className="px-4 py-2 font-mono text-xs">{t.timings.rows[row.id].time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* ---------------------------------------------------------- videos */}
        <Section id="videos" title={t.videos.title}>
          <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">
            {t.videos.body}
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {landscape.map((video) => (
              <VideoCard key={video.src} video={video} />
            ))}
          </ul>

          <h3 className="font-heading mt-10 text-lg font-semibold tracking-tight">{t.videos.vertical}</h3>
          <ul className="mt-4 grid max-w-xl grid-cols-2 gap-5">
            {vertical.map((video) => (
              <VideoCard key={video.src} video={video} />
            ))}
          </ul>

          <div className="mt-8">
            <Note>
              {rich(
                t.videos.note,
                {
                  old: (text) => <C>{text}</C>,
                  new: (text) => <C>{text}</C>,
                },
                { old: OLD_ADDRESS, new: NEW_ADDRESS, version: TECH_FILM_VERSION },
              )}
            </Note>
          </div>
        </Section>

        {/* ---------------------------------------------------------- stills */}
        <Section id="screenshots" title={t.stills.title}>
          <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">
            {t.stills.body}
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SCREENSHOTS.map((still) => (
              <StillCard key={still.src} still={still} />
            ))}
          </ul>
          <h3 className="font-heading mt-10 text-lg font-semibold tracking-tight">{t.stills.gifs}</h3>
          <ul className="mt-4 grid gap-5 sm:grid-cols-2">
            {GIFS.map((still) => (
              <StillCard key={still.src} still={still} />
            ))}
          </ul>
        </Section>

        {/* ----------------------------------------------------------- brand */}
        <Section id="brand" title={t.brand.title}>
          <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">
            {t.brand.body}
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {MARKS.map((mark) => (
              <li key={mark.svg} className="border-border/60 overflow-hidden rounded-xl border">
                <div className={`flex items-center justify-center py-8 ${mark.tile}`}>
                  <img
                    src={assetUrl(mark.svg)}
                    alt={t.brand.marks[mark.id].alt}
                    width={96}
                    height={96}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3">
                  <span className="text-sm">{t.brand.marks[mark.id].label}</span>
                  <DownloadLink href={mark.svg}>SVG</DownloadLink>
                  <DownloadLink href={mark.png}>{t.brand.png}</DownloadLink>
                </div>
              </li>
            ))}
          </ul>

          <h3 className="font-heading mt-10 text-lg font-semibold tracking-tight">{t.brand.colours}</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COLOURS.map((colour) => (
              <li key={colour.hex} className="flex items-center gap-3">
                <span
                  className="border-border size-10 shrink-0 rounded-lg border"
                  style={{ background: colour.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {colour.name} <span className="text-muted-foreground font-mono text-xs">{colour.hex}</span>
                  </p>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {t.brand.colourUses[colour.id]}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <h3 className="font-heading mt-10 text-lg font-semibold tracking-tight">{t.brand.type}</h3>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
            {rich(t.brand.typeBody, {
              display: (text) => (
                <span className="text-foreground font-display text-base font-extrabold">{text}</span>
              ),
              inter: (text) => <span className="text-foreground font-medium">{text}</span>,
              courier: (text) => (
                <span className="text-foreground font-(family-name:--font-log)">{text}</span>
              ),
            })}
          </p>
        </Section>

        {/* ----------------------------------------------------------- links */}
        <Section id="links" title={t.links.title}>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {LINKS.map((link) => (
              <li key={link.href}>
                {link.internal ? (
                  <Link
                    to={link.href}
                    className="text-primary text-sm underline-offset-4 hover:underline"
                  >
                    {t.links.items[link.id]}
                  </Link>
                ) : (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-primary inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline"
                  >
                    {t.links.items[link.id]}
                    <ExternalLinkIcon className="size-3" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>

        {/* --------------------------------------------------------- contact */}
        <Section id="contact" title={t.contact.title}>
          <div className="pb-20">
            <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">
              {HAS_CONTACT_EMAIL
                ? rich(
                    t.contact.email,
                    {
                      mail: (text) => (
                        <a
                          href={`mailto:${CONTACT_EMAIL}`}
                          className="text-primary underline underline-offset-4"
                        >
                          {text}
                        </a>
                      ),
                      invest: (text) => (
                        <a
                          href={`mailto:${INVESTOR_EMAIL}`}
                          className="text-primary underline underline-offset-4"
                        >
                          {text}
                        </a>
                      ),
                    },
                    { email: CONTACT_EMAIL, investorEmail: INVESTOR_EMAIL },
                  )
                : rich(t.contact.issue, {
                    issue: (text) => (
                      <a
                        href={`${REPO_URL}/issues`}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-primary underline underline-offset-4"
                      >
                        {text}
                      </a>
                    ),
                  })}
            </p>
          </div>
        </Section>
      </div>
    </div>
  );
}
