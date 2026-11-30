/**
 * Voices — the marketing page for the speech side of Mirli, at `/voices`.
 *
 * The site covered sound effects, music and the studio and said nothing about
 * voices, even though most of the catalog is voice models and the app has a
 * whole workflow for them: a one-off read (`speak`), scripts that persist as
 * stories with per-speaker lines on a timeline, and a Voice Lab where a cast
 * is built. This page closes that gap.
 *
 * The same two rules as `studio.tsx` apply:
 *
 * 1. **No query hooks.** Prerendered by vite-react-ssg, no backend, no
 *    `QueryClientProvider` above it — a hook from `@/lib/queries` would throw
 *    at render.
 * 2. **No overselling.** Every claim here traces to a source: the voice
 *    routes in `server/src/routes/voices.ts` (builtin vs clone, WAV upload),
 *    the story routes in `server/src/routes/stories.ts` (per-line generate,
 *    reorder, export, the SSE live view), the page docstrings in
 *    `routes/voice.tsx` / `routes/voice-lab.tsx` / `routes/story.tsx`, the
 *    delivery table in `docs/MCP.md`, and the catalog in
 *    `content/models/models.ts`. The model numbers below are *derived* from
 *    that file rather than written down, for the same reason `MODEL_STATS`
 *    is: a hand-maintained count is a lie waiting to happen.
 *
 * The licence section deliberately does not reproduce the licence table —
 * `/models` owns that, entry by entry with sources, and two copies would
 * drift. This page states the shape of the problem and links there.
 */

import { Link } from "react-router-dom";
import { ExternalLinkIcon, MicIcon } from "@/lib/icons";

import { Button } from "@/components/ui/button";
import { WindowChrome } from "@/components/window-chrome";
import { ModelParamsDemo } from "@/components/model-params-demo";
import { SeoHead } from "@/components/seo-head";
import { ambientPeaks } from "@/lib/studio-scene";
import { GENERATOR_HREF, MODELS_HUB_HREF } from "@/lib/marketing-links";
import { SamplePlay } from "@/components/sample-play";
import { MODELS } from "@/content/models/models";
import { cn } from "@/lib/utils";
import { useMessages, usePlural } from "@/i18n/context";
import { fmt, rich } from "@/i18n/format";

/* ------------------------------------------------------------- derived */

/**
 * Counted from the catalog, not asserted. `verified` means someone here ran
 * the model end-to-end through the adapter — see `ModelContent.verified` —
 * and for voice models that is currently almost none of them, which the copy
 * below says out loud instead of hiding.
 */
const VOICE_MODELS = MODELS.filter((m) => m.category === "voice");
const VOICE_STATS = {
  count: VOICE_MODELS.length,
  total: MODELS.length,
  optIn: VOICE_MODELS.filter((m) => m.tier === "extra").length,
  verified: VOICE_MODELS.filter((m) => m.verified).length,
  nonCommercial: VOICE_MODELS.filter((m) => m.license.commercial === "no").length,
  conditional: VOICE_MODELS.filter((m) => m.license.commercial === "conditional").length,
  unknown: VOICE_MODELS.filter((m) => m.license.commercial === "unknown").length,
};

/* ---------------------------------------------------------- primitives */

/** Same shape as the `Section` in `music/hub.tsx` — copied rather than
 *  extracted because two call sites do not justify a shared component, and
 *  the hubs are allowed to diverge in layout if they need to. */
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
    <section aria-labelledby={id} data-section={id} className={cn("scroll-mt-20 pt-14", className)}>
      <h2
        id={id}
        className="font-heading text-xl font-semibold tracking-tight text-balance sm:text-2xl"
      >
        {title}
      </h2>
      {lede && (
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">{lede}</p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/* -------------------------------------------------------------- visual */

/**
 * One spoken line as the timeline draws it: a labelled clip with a waveform.
 *
 * The bars come from `ambientPeaks`, which is seeded and quantised — the
 * server-rendered markup and the hydrated client must agree bar for bar, so
 * nothing here may touch Math.random or the clock. Purely decorative; the
 * text beside it carries the information.
 */
function LineClip({
  speaker,
  text,
  seed,
  widthPct,
  offsetPct,
  tone,
}: {
  speaker: string;
  text: string;
  seed: string;
  widthPct: number;
  offsetPct: number;
  tone: string;
}) {
  const peaks = ambientPeaks(seed, 26);
  return (
    <div className="flex items-center gap-3">
      <span className="text-muted-foreground w-16 shrink-0 text-right font-mono text-[10px] tracking-tight">
        {speaker}
      </span>
      <div className="relative h-11 min-w-0 flex-1">
        <div
          className={cn("absolute inset-y-0 overflow-hidden rounded-md border", tone)}
          style={{ left: `${offsetPct}%`, width: `${widthPct}%` }}
        >
          <svg
            viewBox="0 0 104 24"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-x-1 top-1/2 h-6 w-[calc(100%-0.5rem)] -translate-y-1/2 opacity-70"
          >
            {peaks.map((p, i) => {
              const h = 3 + p * 18;
              return (
                <rect
                  key={i}
                  x={i * 4}
                  y={12 - h / 2}
                  width={2.4}
                  height={h}
                  rx={1}
                  className="fill-current"
                />
              );
            })}
          </svg>
          <span className="absolute bottom-0.5 left-1.5 max-w-[calc(100%-0.75rem)] truncate text-[9px] leading-tight opacity-90">
            {text}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * The script-to-lanes picture: three lines, two speakers, each line a clip on
 * its speaker's lane. This is the story page's actual arrangement — the
 * script on the left of that page and the timeline on the right are the same
 * lines seen two ways — compressed into one frame.
 */
function StoryFigure() {
  const t = useMessages().voices;
  return (
    <figure className="border-border/60 bg-card/80 overflow-hidden rounded-xl border shadow-sm">
      <WindowChrome label="Story: Night shift, scene 2" />
      <div className="space-y-2 p-4">
        <LineClip
          speaker="NARRATOR"
          text="The depot is empty by nine."
          seed="voices-narrator-1"
          widthPct={44}
          offsetPct={0}
          tone="border-primary/40 bg-primary/10 text-primary"
        />
        <LineClip
          speaker="MARA"
          text="Not tonight it isn't."
          seed="voices-mara-1"
          widthPct={26}
          offsetPct={40}
          tone="border-chart-2/40 bg-chart-2/10 text-chart-2"
        />
        <LineClip
          speaker="NARRATOR"
          text="She was right about that, too."
          seed="voices-narrator-2"
          widthPct={32}
          offsetPct={62}
          tone="border-primary/40 bg-primary/10 text-primary"
        />
      </div>
      <figcaption className="border-border/60 text-muted-foreground border-t px-4 py-2 text-[11px] leading-relaxed">
        {t.storyCaption}
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero() {
  const t = useMessages().voices.hero;
  return (
    <section aria-labelledby="voices-hero-heading" className="relative overflow-hidden px-4">
      {/* Same decorative wash as the studio and landing heroes, same token —
          this is a fourth page of one site, not a microsite. */}
      <div
        aria-hidden="true"
        className="bg-primary/12 pointer-events-none absolute -top-48 left-1/2 size-[34rem] -translate-x-1/2 rounded-full blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-3xl py-16 text-center sm:py-24">
        <span className="text-muted-foreground ring-border bg-card inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1">
          <MicIcon className="size-3.5" aria-hidden="true" />
          {t.badge}
        </span>

        <h1
          id="voices-hero-heading"
          className="font-heading mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
        >
          {t.title}
        </h1>

        <p className="text-muted-foreground mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg">
          {t.lede}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <Button size="lg" variant="outline" asChild>
            <a href={GENERATOR_HREF} target="_blank" rel="noreferrer noopener">
              {t.install}
              <ExternalLinkIcon aria-hidden="true" />
            </a>
          </Button>
          <Button size="lg" variant="ghost" asChild>
            <Link to={MODELS_HUB_HREF}>{t.models}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- close */

function Close() {
  const t = useMessages().voices.close;
  return (
    <section
      aria-labelledby="voices-close-heading"
      className="border-border/60 bg-muted/20 border-t px-4 py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="max-w-2xl">
          <p className="label-caps text-primary">
            {t.eyebrow}
          </p>
          <h2
            id="voices-close-heading"
            className="font-heading mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
          >
            {t.title}
          </h2>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            {rich(
              t.body,
              { code: (text) => <code className="font-mono text-xs">{text}</code> },
              { address: "127.0.0.1:17494" },
            )}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <Button asChild>
            <a href={GENERATOR_HREF} target="_blank" rel="noreferrer noopener">
              {t.install}
              <ExternalLinkIcon aria-hidden="true" />
            </a>
          </Button>
          <Button variant="outline" asChild>
            <Link to={MODELS_HUB_HREF}>{t.models}</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/studio">{t.studio}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

export function VoicesPage() {
  const m = useMessages();
  const t = m.voices;
  const plural = usePlural();
  const num =(text: string) => <span className="text-foreground font-medium">{text}</span>;
  return (
    <div className="text-foreground overflow-x-clip">
      <SeoHead
        title={t.seo.title}
        description={fmt(t.seo.description, { count: VOICE_STATS.count })}
        path="/voices"
      />
      <a
        href="#main"
        className="bg-card ring-ring sr-only rounded-lg px-3 py-2 text-sm font-medium focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:ring-2"
      >
        {m.common.skipToContent}
      </a>
      <main id="main">
        <Hero />

        <div className="mx-auto w-full max-w-5xl px-4 pb-4">
          {/* The order is the order the workflow grows: one read, then a
              script that keeps its reads, then the cast behind them, then the
              agent surface, then the honest part about models and licences. */}

          <Section
            id="one-line"
            title={t.oneLine.title}
            lede={t.oneLine.lede}
          >
            <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
              <div className="text-muted-foreground space-y-4 text-sm leading-relaxed">
                <p>{t.oneLine.library}</p>
                <p>
                  {rich(
                    t.oneLine.delivery,
                    { code: (text) => <code className="font-mono text-xs">{text}</code> },
                    { cue: "(whispering)", word: "whispering" },
                  )}
                </p>
              </div>
              <div className="border-border/60 bg-card/80 overflow-hidden rounded-xl border shadow-sm">
                <WindowChrome label="Voice Studio: Speak" />
                <div className="space-y-3 p-4 text-sm">
                  <p className="border-border/60 bg-background/60 rounded-md border px-3 py-2 leading-relaxed">
                    The depot is empty by nine. Most nights, anyway.
                  </p>
                  <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                    <span className="border-border/60 rounded-full border px-2.5 py-1">
                      Voice: Narrator
                    </span>
                    <span className="border-border/60 rounded-full border px-2.5 py-1">
                      Pace: unhurried
                    </span>
                    <span className="bg-primary text-primary-foreground ml-auto rounded-full px-3 py-1 font-medium">
                      Speak
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          <Section
            id="hear"
            title={t.hear.title}
            lede={t.hear.lede}
          >
            <div className="border-border max-w-xl rounded-md border p-4">
              <SamplePlay id="voice-intro" />
            </div>
          </Section>

          <Section
            id="stories"
            title={t.stories.title}
            lede={t.stories.lede}
          >
            <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
              <StoryFigure />
              <div className="text-muted-foreground space-y-4 text-sm leading-relaxed">
                <p>{t.stories.perLine}</p>
                <p>{t.stories.timeline}</p>
                <p>{t.stories.fromAudio}</p>
              </div>
            </div>
          </Section>

          <Section
            id="cast"
            title={t.cast.title}
            lede={t.cast.lede}
          >
            <div className="text-muted-foreground grid gap-6 text-sm leading-relaxed sm:grid-cols-2">
              <div className="border-border/60 bg-card/80 rounded-xl border p-5">
                <h3 className="font-heading text-foreground text-sm font-semibold">
                  {t.cast.builtIn.title}
                </h3>
                <p className="mt-2">{t.cast.builtIn.body}</p>
              </div>
              <div className="border-border/60 bg-card/80 rounded-xl border p-5">
                <h3 className="font-heading text-foreground text-sm font-semibold">
                  {t.cast.cloned.title}
                </h3>
                <p className="mt-2">{t.cast.cloned.body}</p>
              </div>
            </div>
            <p className="text-muted-foreground mt-5 max-w-3xl text-sm leading-relaxed">
              {t.cast.consent}
            </p>
          </Section>

          <Section
            id="tuning"
            title={t.tuning.title}
            lede={t.tuning.lede}
          >
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-8">
              <div className="text-muted-foreground space-y-4 text-sm leading-relaxed">
                <p>{rich(t.tuning.definitions, { num })}</p>
                <p>{t.tuning.unknownKeys}</p>
                <p>{t.tuning.demo}</p>
                <p className="text-muted-foreground/80">{t.tuning.shared}</p>
              </div>

              <ModelParamsDemo />
            </div>
          </Section>

          <Section
            id="agents"
            title={t.agents.title}
            lede={t.agents.lede}
          >
            <div className="text-muted-foreground max-w-3xl space-y-4 text-sm leading-relaxed">
              <p>{t.agents.tools}</p>
              <p>{t.agents.live}</p>
            </div>
          </Section>

          <Section
            id="models"
            title={fmt(t.models.title, { count: VOICE_STATS.count })}
            lede={fmt(t.models.lede, { count: VOICE_STATS.count, total: VOICE_STATS.total })}
          >
            <div className="text-muted-foreground max-w-3xl space-y-4 text-sm leading-relaxed">
              <p>
                {plural(t.models.verified, VOICE_STATS.verified, { total: VOICE_STATS.count })}
              </p>
              <p>
                {fmt(t.models.licences, {
                  count: VOICE_STATS.count,
                  nonCommercial: VOICE_STATS.nonCommercial,
                  conditional: VOICE_STATS.conditional,
                  unknown: VOICE_STATS.unknown,
                })}
              </p>
            </div>
            <div className="mt-6">
              <Button variant="outline" asChild>
                <Link to={MODELS_HUB_HREF}>{t.models.cta}</Link>
              </Button>
            </div>
          </Section>
        </div>

        <div className="mt-14">
          <Close />
        </div>
      </main>
    </div>
  );
}
