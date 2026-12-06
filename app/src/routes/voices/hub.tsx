/**
 * `/voices` — the voice landing page.
 *
 * Short on purpose, like `/music`: a hero, the cast, the uses, where to learn
 * more, the licence note and the questions. Everything else has its own page:
 * the cast is `/voices/cast` with a page per voice at `/voices/cast/:slug`,
 * each use is `/voices/:section`, and the two guides are `/voices/scripts` and
 * `/voices/api`.
 *
 * This page used to hold all of that as one long scroll, and links to its
 * anchors are out there (`/voices#scripts`). A fragment never reaches the
 * host, so the redirect is here: an old anchor sends the reader to the page
 * that section moved to (see LEGACY_ANCHORS).
 *
 * The licence numbers are derived from the catalog, not written down, so they
 * cannot go stale when a model is added.
 */

import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MicVocalIcon, SparklesIcon } from "@/lib/icons";

import { Button } from "@/components/ui/button";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead, breadcrumbJsonLd, faqJsonLd } from "@/components/seo-head";
import { useSiteAudio } from "@/components/site/site-tracks";
import { VOICE_AGENTS, VOICE_CLIPS, agentBySlug } from "@/content/voices/clips";
import { MODELS } from "@/content/models/models";
import { SQUIRCLE_BOX } from "@/lib/squircle";
import { GENERATOR_HREF, MODELS_HUB_HREF, REPO_URL } from "@/lib/marketing-links";
import { cn } from "@/lib/utils";
import {
  AgentGrid,
  ClipTile,
  LinkGrid,
  MoreLink,
  PlayButton,
  Portrait,
  Section,
  VOICE_SECTIONS,
  VoicesFrame,
  agentHref,
  clipId,
  clipQueue,
  helloSlug,
  sectionClips,
  sectionHref,
  useVoiceManifest,
} from "./shared";

/* ------------------------------------------------------------- derived */

const VOICE_MODELS = MODELS.filter((m) => m.category === "voice");
const VOICE_STATS = {
  count: VOICE_MODELS.length,
  nonCommercial: VOICE_MODELS.filter((m) => m.license.commercial === "no").length,
  conditional: VOICE_MODELS.filter((m) => m.license.commercial === "conditional").length,
  unknown: VOICE_MODELS.filter((m) => m.license.commercial === "unknown").length,
};

const FEATURED_AGENT = "juno";

/** The one-page layout's anchors, and where each section lives now. */
const LEGACY_ANCHORS: Record<string, string> = {
  cast: "/voices/cast",
  narration: "/voices/narration",
  assistants: "/voices/assistants",
  characters: "/voices/characters",
  conversations: "/voices/conversations",
  languages: "/voices/languages",
  scripts: "/voices/scripts",
  delivery: "/voices/scripts#delivery",
  openai: "/voices/api",
  mcp: "/voices/api#mcp",
};

function legacyTarget(hash: string): string | undefined {
  const anchor = decodeURIComponent(hash.replace(/^#/, ""));
  if (!anchor) return undefined;
  if (LEGACY_ANCHORS[anchor]) return LEGACY_ANCHORS[anchor];
  if (anchor.startsWith("agent-")) {
    const agent = agentBySlug(anchor.slice("agent-".length));
    return agent ? agentHref(agent) : undefined;
  }
  if (anchor.startsWith("clip-")) {
    const clip = VOICE_CLIPS.find((c) => `clip-${c.slug}` === anchor);
    if (clip && clip.section !== "intro") return `${sectionHref(clip.section)}#${anchor}`;
  }
  return undefined;
}

/* ----------------------------------------------------------------- copy */

const FAQS = [
  {
    question: "Can I use these voices in a commercial project?",
    answer:
      "It depends on the model, and every row names it. Kokoro is Apache 2.0 and Chatterbox is MIT, so both allow commercial use. Chatterbox Turbo is MIT too, and its output carries Resemble's Perth watermark. Other voice models in the catalog are non-commercial or come with conditions, and /models lists the terms for each one. Mirli itself is MIT and puts no terms on what you make.",
  },
  {
    question: "Can I clone a voice?",
    answer:
      "Yes, with a model that clones. Give it a reference clip, either a WAV you upload or a sound already in your library, and it reads new text in that voice. The Voice Lab lets you try a test line before you use the voice in a script. Only clone a voice you have permission to use.",
  },
  {
    question: "Which languages does it speak?",
    answer:
      "Kokoro has more than 50 built-in voices across English, Spanish, French, Italian, Portuguese, Hindi and Mandarin. Cloning models cover more: FireRedTTS3 clones in 24 languages and CosyVoice 3 in ten. Each model page lists its languages.",
  },
  {
    question: "Does it work with apps built for OpenAI's speech API?",
    answer:
      "Yes. Mirli answers OpenAI's audio routes at /v1, so anything with an OpenAI base URL setting can use it: OpenAI's own SDK, chat apps and voice agent frameworks. The model field picks which Mirli model reads the line, and the voice field takes a saved voice or one of the model's own voices by name.",
  },
  {
    question: "How do I make a line sound excited, calm or quiet?",
    answer:
      "With the model's delivery controls, not with words in the text. Writing (whispering) into a line makes most models say the word out loud. Chatterbox has an exaggeration setting, which is how the arena announcer gets louder, and each model shows only the controls it accepts.",
  },
  {
    question: "Do I need an account or an API key?",
    answer:
      "No. Mirli is free and open source. The voice models run on your own machine, so your scripts stay with you and it keeps working offline once a model is downloaded.",
  },
];

/* ------------------------------------------------------------------ page */

export function VoicesPage() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const target = legacyTarget(hash);
    if (target) navigate(target, { replace: true });
  }, [hash, navigate]);

  const manifest = useVoiceManifest();
  const featured = agentBySlug(FEATURED_AGENT)!;
  // Every clip on the site, so the dock plays on from the hellos into the uses.
  const queue = clipQueue(VOICE_CLIPS, manifest);
  const player = useSiteAudio(queue, clipId(helloSlug(featured)));

  return (
    <VoicesFrame player={player} queue={queue}>
      <SeoHead
        title="Free AI voice generator: text to speech and voice cloning | Mirli"
        description={`Turn text into natural speech, clone a voice from a short clip and write scenes with several speakers. Mirli is a free, open-source AI voice generator with an OpenAI-compatible API. Hear ${VOICE_CLIPS.length} examples and copy the script behind each one.`}
        path="/voices"
        jsonLd={[faqJsonLd(FAQS), breadcrumbJsonLd([{ name: "Voices", path: "/voices" }])]}
      />

      <section className="grid items-center gap-10 pt-8 md:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16 lg:pt-14 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <p className="label-caps text-muted-foreground">
            Free · Open source · {VOICE_CLIPS.length} examples to hear
          </p>
          <h1 className="mt-3 max-w-xl text-4xl leading-none text-balance sm:text-5xl">Free AI voice generator</h1>
          <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
            Type a line and Mirli reads it aloud: narration, assistants, game characters and whole scenes with
            several speakers. Pick one of more than 50 built-in voices or clone one from a short clip. It is a
            free, open-source alternative to ElevenLabs, with no account and no per-character billing.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <MarketingLink href={GENERATOR_HREF}>Download Mirli</MarketingLink>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <Link to="/voices/cast">Meet the cast</Link>
            </Button>
          </div>
        </div>
        <div className="grid max-w-sm gap-3 md:max-w-none">
          <div className="relative">
            <Link
              to={agentHref(featured)}
              className={cn("bg-muted block aspect-square overflow-hidden", SQUIRCLE_BOX.hero)}
            >
              <Portrait agent={featured} eager />
            </Link>
            <PlayButton
              id={clipId(helloSlug(featured))}
              title={`${featured.name} saying hello`}
              size="lg"
              className="absolute right-6 bottom-6"
            />
          </div>
          <p className="px-2 text-sm">
            <span className="label-caps text-muted-foreground mr-2">Say hello to</span>
            <Link to={agentHref(featured)} className="font-semibold underline-offset-4 hover:underline">
              {featured.name}, {featured.role.toLowerCase()}
            </Link>
          </p>
        </div>
      </section>

      <Section
        id="cast"
        title="Meet the cast"
        more={<MoreLink to="/voices/cast">{VOICE_AGENTS.length} voices</MoreLink>}
      >
        <AgentGrid agents={VOICE_AGENTS} />
      </Section>

      <Section id="listen" title="Listen">
        <ul className="divide-border/60 border-border/60 grid grid-cols-1 divide-y border-y sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 sm:border-y-0">
          {VOICE_SECTIONS.map((section) => {
            const clips = sectionClips(section.slug);
            return (
              <li key={section.slug} className="sm:border-border/60 min-w-0 sm:border-b">
                <Link to={sectionHref(section.slug)} className="group flex min-w-0 items-center gap-4 py-4">
                  <span className="flex shrink-0 -space-x-3">
                    {clips.slice(0, 3).map((clip) => (
                      <span
                        key={clip.slug}
                        className={cn("bg-muted ring-background block size-11 overflow-hidden ring-2", SQUIRCLE_BOX.row)}
                      >
                        <ClipTile clip={clip} />
                      </span>
                    ))}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold underline-offset-4 group-hover:underline">
                      {section.name}
                    </span>
                    <span className="text-muted-foreground block truncate text-sm">
                      {clips.map((c) => c.title).join(", ")}
                    </span>
                  </span>
                  <span className="readout text-muted-foreground shrink-0 tabular-nums">{clips.length}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="learn" title="How it works">
        <LinkGrid
          links={[
            { to: "/voices/scripts", label: "Scripts, casts and delivery" },
            { to: "/voices/api", label: "OpenAI-compatible API and agents" },
            { to: MODELS_HUB_HREF, label: "The models Mirli runs" },
            { to: "/docs/reference", label: "API and MCP reference" },
          ]}
        />
      </Section>

      <Section id="licences" title="Check the licence before you ship">
        <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
          <p>
            Voice models vary more in their terms than any other kind. Of the {VOICE_STATS.count} in the catalog,{" "}
            {VOICE_STATS.nonCommercial} are non-commercial, {VOICE_STATS.conditional} allow commercial use only
            under conditions, and {VOICE_STATS.unknown} have no confirmed licence, so treat those as
            non-commercial. Every voice on these pages comes from Kokoro (Apache 2.0) or Chatterbox (MIT).
          </p>
          <p>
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
            <div key={faq.question} className="py-4 first:pt-0">
              <dt className="text-base font-semibold tracking-tight">{faq.question}</dt>
              <dd className="text-muted-foreground mt-1.5 text-base leading-relaxed">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="border-border/60 mt-16 flex flex-wrap items-center justify-between gap-4 border-t pt-8">
        <p className="flex items-center gap-3 text-base">
          <MicVocalIcon className="text-muted-foreground size-5" aria-hidden="true" />
          Every script here is yours to copy.
        </p>
        <Button asChild>
          <Link to="/download">
            <SparklesIcon aria-hidden="true" />
            Download Mirli
          </Link>
        </Button>
      </section>

      <footer className="text-muted-foreground mt-10 text-xs">
        <p className="max-w-3xl">
          The cast is made up. The two cloned voices come from public-domain recordings (GLOBE_V2, CC0), so no
          real person&rsquo;s voice is copied. The audio was made by the models named on each row and encoded to
          MP3 for the web.{" "}
          <a href={REPO_URL} className="hover:text-foreground underline underline-offset-4" target="_blank" rel="noreferrer">
            Mirli on GitHub
          </a>
          .
        </p>
      </footer>
    </VoicesFrame>
  );
}
