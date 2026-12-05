/**
 * `/voices` — the voice landing page.
 *
 * Built like `/music`: a short hero with one large picture, then things to
 * hear, then short prose. The difference is that voices are easier to judge
 * with a speaker attached, so the examples are read by a small cast of agents
 * (`content/voices/clips.ts`), each with a portrait, a job and a voice. Every
 * row shows the exact words it reads, so a visitor can copy a script and try
 * it on the same voice.
 *
 * A player bar is pinned to the bottom. Like the `/music` and `/sfx` pages it
 * renders outside the app shell and must work with no backend: no query
 * hooks, only static files from `site/public/voices/`.
 *
 * The licence numbers are derived from the catalog, not written down, so they
 * cannot go stale when a model is added.
 */

import { createContext, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  AudioLinesIcon,
  BookOpenIcon,
  BotIcon,
  Gamepad2Icon,
  MessagesSquareIcon,
  MicVocalIcon,
  PauseIcon,
  PlayIcon,
  PlugIcon,
  ScaleIcon,
  ScrollTextIcon,
  SparklesIcon,
  UsersRoundIcon,
} from "@/lib/icons";

import { SitePanel } from "@/components/site/site-frame";
import { Button } from "@/components/ui/button";
import { CopyBlock, CopyButton } from "@/components/docs-primitives";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead, breadcrumbJsonLd, faqJsonLd } from "@/components/seo-head";
import {
  SiteDock,
  SiteRail,
  SiteRailCard,
  SiteRailLayout,
  SiteTrackList,
  SiteTrackRow,
  useSiteAudio,
} from "@/components/site/site-tracks";
import type { SiteAudio, SiteTrack } from "@/components/site/site-tracks";
import {
  VOICE_AGENTS,
  VOICE_CLIPS,
  VOICE_MODEL_NAMES,
  agentBySlug,
  clipAgents,
  clipModels,
  clipScript,
  clipsIn,
} from "@/content/voices/clips";
import type { ClipSection, VoiceAgent, VoiceClip } from "@/content/voices/clips";
import { MODELS } from "@/content/models/models";
import { SQUIRCLE_BOX } from "@/lib/squircle";
import { assetUrl } from "@/lib/asset-url";
import { formatDuration } from "@/lib/format";
import { GENERATOR_HREF, MODELS_HUB_HREF, REPO_URL } from "@/lib/marketing-links";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------- derived */

const VOICE_MODELS = MODELS.filter((m) => m.category === "voice");
const VOICE_STATS = {
  count: VOICE_MODELS.length,
  nonCommercial: VOICE_MODELS.filter((m) => m.license.commercial === "no").length,
  conditional: VOICE_MODELS.filter((m) => m.license.commercial === "conditional").length,
  unknown: VOICE_MODELS.filter((m) => m.license.commercial === "unknown").length,
};

const FEATURED_AGENT = "juno";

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
      "With the model's delivery controls, not with words in the text. Writing (whispering) into a line makes most models say the word out loud. Chatterbox has an exaggeration setting, which is how the arena announcer on this page gets louder, and each model shows only the controls it accepts.",
  },
  {
    question: "Do I need an account or an API key?",
    answer:
      "No. Mirli is free and open source. The voice models run on your own machine, so your scripts stay with you and it keeps working offline once a model is downloaded.",
  },
];

const RAIL = [
  {
    heading: "Listen",
    links: [
      { href: "#cast", label: "Meet the cast", icon: UsersRoundIcon },
      { href: "#narration", label: "Narration", icon: BookOpenIcon },
      { href: "#assistants", label: "Assistants", icon: BotIcon },
      { href: "#characters", label: "Characters", icon: Gamepad2Icon },
      { href: "#conversations", label: "Conversations", icon: MessagesSquareIcon },
      { href: "#languages", label: "Languages", icon: AudioLinesIcon },
    ],
  },
  {
    heading: "Learn",
    links: [
      { href: "#openai", label: "OpenAI-compatible API", icon: PlugIcon },
      { href: "#scripts", label: "Scripts and casts", icon: ScrollTextIcon },
      { href: "#delivery", label: "Delivery", icon: SparklesIcon },
      { href: "#mcp", label: "For agents", icon: MicVocalIcon },
      { href: "#licences", label: "Licences", icon: ScaleIcon },
      { href: "#faq", label: "Questions", icon: BookOpenIcon },
    ],
  },
];

const OPENAI_SNIPPET = `from openai import OpenAI

client = OpenAI(base_url="http://127.0.0.1:17494/v1", api_key="mirli")

with client.audio.speech.with_streaming_response.create(
    model="audiocpp-kokoro",
    voice="af_heart",
    input="Hi, I'm Juno. I found your order.",
    response_format="wav",
) as response:
    response.stream_to_file("juno.wav")`;

/* ---------------------------------------------------------------- audio */

interface ClipMeta {
  durationS: number;
}

/** `site/public/voices/manifest.json`, written by `scripts/gen-voice-clips.ts`. */
function useVoiceManifest(): Record<string, ClipMeta> | null {
  const [manifest, setManifest] = useState<Record<string, ClipMeta> | null>(null);
  useEffect(() => {
    let live = true;
    fetch(assetUrl("/voices/manifest.json"))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((m: Record<string, ClipMeta>) => live && setManifest(m))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return manifest;
}

const clipId = (slug: string) => `voice-${slug}`;
const helloSlug = (agent: VoiceAgent) => `${agent.slug}-hello`;
const portraitUrl = (agent: VoiceAgent, thumb = false) =>
  assetUrl(`/voices/cast/${thumb ? agent.portrait.replace(".webp", "-thumb.webp") : agent.portrait}`);

const PlayerContext = createContext<SiteAudio | null>(null);

function usePlayer(): SiteAudio {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer outside the voices page");
  return player;
}

/* ------------------------------------------------------------ primitives */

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
      <Icon className={cn("fill-current", size === "lg" ? "size-6" : "size-4", !active && "ml-0.5")} aria-hidden="true" />
    </button>
  );
}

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
      <h2 id={id} className="font-display text-2xl leading-none font-extrabold text-balance uppercase sm:text-3xl">
        {title}
      </h2>
      {lede && <p className="text-muted-foreground mt-3 max-w-2xl text-base leading-relaxed">{lede}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Portrait({ agent, thumb, eager }: { agent: VoiceAgent; thumb?: boolean; eager?: boolean }) {
  return (
    <img
      src={portraitUrl(agent, thumb)}
      alt={thumb ? "" : agent.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="bg-muted size-full object-cover"
    />
  );
}

/** A clip's tile: the portrait of whoever speaks first, or the language's
 *  short code for a clip read by a voice outside the cast. */
function ClipTile({ clip }: { clip: VoiceClip }) {
  const agent = clipAgents(clip)[0];
  if (agent) return <Portrait agent={agent} thumb />;
  return (
    <span aria-hidden="true" className="bg-muted text-muted-foreground flex size-full items-center justify-center font-mono text-sm">
      {clip.language?.code ?? ""}
    </span>
  );
}

/* ----------------------------------------------------------------- cast */

function AgentCard({ agent }: { agent: VoiceAgent }) {
  const { current } = usePlayer();
  const id = clipId(helloSlug(agent));
  const isCurrent = current?.id === id;
  const voice = agent.kind === "clone" ? "Cloned voice" : agent.voice === "default" ? "Built-in voice" : agent.voice;
  return (
    <li id={`agent-${agent.slug}`} className="group/card min-w-0 scroll-mt-24">
      <div className="relative">
        <div className={cn("bg-muted aspect-square overflow-hidden", SQUIRCLE_BOX.cover)}>
          <Portrait agent={agent} />
        </div>
        <PlayButton
          id={id}
          title={`${agent.name} saying hello`}
          className={cn(
            "absolute right-4 bottom-4 transition-[opacity,transform] duration-200 group-hover/card:translate-y-0 group-hover/card:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100",
            isCurrent ? "opacity-100" : "translate-y-1.5 opacity-0",
          )}
        />
      </div>
      <p className="mt-3 truncate px-1 text-sm font-semibold">{agent.name}</p>
      <p className="readout text-muted-foreground mt-0.5 truncate px-1">{agent.role}</p>
      <p className="text-muted-foreground mt-2 px-1 text-sm leading-snug">{agent.about}</p>
      <p className="text-muted-foreground/80 mt-2 truncate px-1 font-mono text-[11px]">
        {voice} · {VOICE_MODEL_NAMES[agent.model]}
      </p>
    </li>
  );
}

/* ----------------------------------------------------------------- rows */

function clipLog(clip: VoiceClip): string {
  const agents = clipAgents(clip);
  if (clip.language) return agents[0] ? `${clip.language.name} · ${agents[0].name}` : clip.language.name;
  if (clip.lines.length === 1 && agents[0]) return `${agents[0].name} · ${agents[0].role}`;
  // A dialogue: the parts as the script names them ("Caller", "Juno").
  return [...new Set(clip.lines.map((l) => l.speaker ?? ""))].filter(Boolean).join(", ");
}

const clipModelNames = (clip: VoiceClip) => clipModels(clip).map((m) => VOICE_MODEL_NAMES[m]).join(" + ");

function ClipRow({ clip, meta }: { clip: VoiceClip; meta?: ClipMeta }) {
  const { current, playing, toggle } = usePlayer();
  const id = clipId(clip.slug);
  const script = clipScript(clip);
  const first = clipAgents(clip)[0];
  return (
    <SiteTrackRow
      id={`clip-${clip.slug}`}
      tile={<ClipTile clip={clip} />}
      title={clip.title}
      href={first ? `/voices#agent-${first.slug}` : `/voices#clip-${clip.slug}`}
      log={clipLog(clip)}
      detail={
        clip.lines.length > 1 ? (
          <div className="text-muted-foreground/80 mt-1 space-y-0.5 text-[13px] leading-snug">
            {clip.lines.map((line, i) => (
              <p key={i} className="line-clamp-1">
                <span className="text-foreground/80 font-medium">{line.speaker}:</span> {line.text}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground/80 mt-0.5 line-clamp-2 text-[13px] leading-snug" title={script}>
            {script}
          </p>
        )
      }
      model={clipModelNames(clip)}
      length={meta ? formatDuration(meta.durationS) : ""}
      isCurrent={current?.id === id}
      playing={playing}
      onPlay={() => toggle(id)}
      actions={<CopyButton value={script} label="Copy the script" className="shrink-0" />}
    />
  );
}

function ClipTable({
  id,
  title,
  lede,
  section,
  manifest,
}: {
  id: string;
  title: string;
  lede: string;
  section: ClipSection;
  manifest: Record<string, ClipMeta> | null;
}) {
  return (
    <Section id={id} title={title} lede={lede} className="min-w-0">
      <SiteTrackList>
        {clipsIn(section).map((clip) => (
          <ClipRow key={clip.slug} clip={clip} meta={manifest?.[clip.slug]} />
        ))}
      </SiteTrackList>
    </Section>
  );
}

type Playable = SiteTrack & { script: string };

/** The words of whatever is playing, beside the dock's timeline. */
function DockScript({ queue }: { queue: Playable[] }) {
  const { current } = usePlayer();
  const script = queue.find((q) => q.id === current?.id)?.script;
  if (!script) return null;
  return (
    <>
      <p className="text-muted-foreground line-clamp-2 min-w-0 text-right text-[12px] leading-snug" title={script}>
        {script}
      </p>
      <CopyButton value={script} label="Copy the script" className="shrink-0" />
    </>
  );
}

/* ------------------------------------------------------------------ page */

export function VoicesPage() {
  const manifest = useVoiceManifest();
  const featured = agentBySlug(FEATURED_AGENT)!;

  // Everything the bar can play, in the order the page lists it.
  const queue: Playable[] = VOICE_CLIPS.map((clip) => {
    const agents = clipAgents(clip);
    return {
      id: clipId(clip.slug),
      title: clip.section === "intro" && agents[0] ? agents[0].name : clip.title,
      sub: `${clipLog(clip)} · ${clipModelNames(clip)}`,
      tile: <ClipTile clip={clip} />,
      url: assetUrl(`/voices/${clip.slug}.mp3`),
      href: agents[0] ? `/voices#agent-${agents[0].slug}` : undefined,
      durationS: manifest?.[clip.slug]?.durationS,
      script: clipScript(clip),
    };
  });
  const player = useSiteAudio(queue, clipId(helloSlug(featured)));

  return (
    <PlayerContext.Provider value={player}>
      <div className="text-foreground">
        <SeoHead
          title="Free AI voice generator: text to speech and voice cloning | Mirli"
          description={`Turn text into natural speech, clone a voice from a short clip and write scenes with several speakers. Mirli is a free, open-source AI voice generator with an OpenAI-compatible API. Hear ${VOICE_CLIPS.length} examples and copy the script behind each one.`}
          path="/voices"
          jsonLd={[faqJsonLd(FAQS), breadcrumbJsonLd([{ name: "Voices", path: "/voices" }])]}
        />
        {player.element}

        <SiteRailLayout>
          <SiteRail
            groups={RAIL}
            cta={
              <SiteRailCard
                title="Make your own"
                body="Every script here is yours to copy and read in any voice."
                action={
                  <Button size="sm" className="w-full" asChild>
                    <MarketingLink href={GENERATOR_HREF}>Download Mirli</MarketingLink>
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
                    Free · Open source · {VOICE_CLIPS.length} examples to hear
                  </p>
                  <h1 className="mt-3 max-w-xl text-4xl leading-none text-balance sm:text-5xl">
                    Free AI voice generator
                  </h1>
                  <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
                    Type a line and Mirli reads it aloud: narration, assistants, game characters and
                    whole scenes with several speakers. Pick one of more than 50 built-in voices or
                    clone one from a short clip. It is a free, open-source alternative to ElevenLabs,
                    with no account and no per-character billing.
                  </p>
                  <p className="text-muted-foreground mt-4 max-w-xl text-base leading-relaxed">
                    It also speaks OpenAI&rsquo;s speech API, so apps and agents built for OpenAI can
                    use every voice model you have by changing one URL.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Button size="lg" asChild>
                      <MarketingLink href={GENERATOR_HREF}>Download Mirli</MarketingLink>
                    </Button>
                    <Button size="lg" variant="ghost" asChild>
                      <a href="#cast">Meet the cast</a>
                    </Button>
                  </div>
                </div>
                <div className="grid max-w-sm gap-3 md:max-w-none">
                  <div className="relative">
                    <div className={cn("bg-muted aspect-square overflow-hidden", SQUIRCLE_BOX.hero)}>
                      <Portrait agent={featured} eager />
                    </div>
                    <PlayButton
                      id={clipId(helloSlug(featured))}
                      title={`${featured.name} saying hello`}
                      size="lg"
                      className="absolute right-7 bottom-7"
                    />
                  </div>
                  <p className="px-2 text-sm">
                    <span className="label-caps text-muted-foreground mr-2">Say hello to</span>
                    <a href={`#agent-${featured.slug}`} className="font-semibold underline-offset-4 hover:underline">
                      {featured.name}, {featured.role.toLowerCase()}
                    </a>
                  </p>
                </div>
              </section>

              <Section
                id="cast"
                title="Meet the cast"
                lede="Eight characters we made for this page. Each one is a voice and a model you can pick in Mirli. Press play to hear them say hello, then hear them at work below."
              >
                <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
                  {VOICE_AGENTS.map((agent) => (
                    <AgentCard key={agent.slug} agent={agent} />
                  ))}
                </ul>
              </Section>

              <ClipTable
                id="narration"
                title="Narration"
                lede="Audiobooks, documentaries, podcast intros and sleep stories. Every row shows the exact words, so you can copy a script and hear it in a voice of your own."
                section="narration"
                manifest={manifest}
              />
              <ClipTable
                id="assistants"
                title="Assistants and agents"
                lede="Phone lines, reminders and an agent that reports on its own work. Short, plain lines where being clear matters more than drama."
                section="assistants"
                manifest={manifest}
              />
              <ClipTable
                id="characters"
                title="Characters and games"
                lede="A quest giver, a ship's computer, an announcer and a bedtime story. The announcer is the radio host's voice with Chatterbox's exaggeration turned up."
                section="characters"
                manifest={manifest}
              />
              <ClipTable
                id="conversations"
                title="Conversations"
                lede="Several speakers in one script. Each line is read in its own voice and then the lines are joined, so voices from different models can talk to each other."
                section="conversations"
                manifest={manifest}
              />
              <ClipTable
                id="languages"
                title="Other languages"
                lede="The same small model speaks Spanish, French, Italian, Portuguese, Mandarin and Hindi, each with built-in voices of its own."
                section="languages"
                manifest={manifest}
              />

              <Section id="openai" title="One API for every voice model">
                <div className="grid gap-8 xl:grid-cols-2 xl:items-start">
                  <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                    <p>
                      Mirli answers the same requests as OpenAI&rsquo;s speech API, at{" "}
                      <code className="text-foreground font-mono text-sm">/v1/audio/speech</code>. Point
                      anything with an OpenAI base URL setting at Mirli and it works without code
                      changes: OpenAI&rsquo;s own SDK, chat apps, voice agent frameworks and workflow
                      tools.
                    </p>
                    <p>
                      The difference is what sits behind it. Change the model name and the same request
                      is read by Kokoro, Chatterbox, VibeVoice or any other voice model you have
                      installed, and the voice field takes a cloned voice by name. Transcription works
                      the same way at{" "}
                      <code className="text-foreground font-mono text-sm">/v1/audio/transcriptions</code>.
                    </p>
                    <p>
                      Most of the clips on this page were made with exactly this call.{" "}
                      <Link to="/docs/reference" className="text-foreground underline underline-offset-4">
                        Read the API reference
                      </Link>
                      .
                    </p>
                  </div>
                  <CopyBlock code={OPENAI_SNIPPET} language="python" label="Copy the Python example" />
                </div>
              </Section>

              <Section id="scripts" title="Scripts and casts">
                <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                  <p>
                    For anything longer than a line, write a script. Give each line a speaker and Mirli
                    reads them one at a time onto a timeline, one lane per voice. If one read comes out
                    wrong, read that line again and leave the rest alone. Move, split or mute clips,
                    then export the scene as one WAV.
                  </p>
                  <p>
                    Voices you like go in your cast. Save one of a model&rsquo;s built-in voices under a
                    name of your own, or clone one from a clip you upload or a sound you already made,
                    and use it in every script. The Voice Lab lets you hear a test line first.
                  </p>
                </div>
              </Section>

              <Section id="delivery" title="How a line is said">
                <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                  <p>
                    Delivery is set apart from the words. If you type{" "}
                    <code className="text-foreground font-mono text-sm">(whispering)</code> into a line,
                    most models say the word out loud. Instead, each model shows the controls it
                    really accepts, such as Chatterbox&rsquo;s exaggeration, and hides the ones it would
                    ignore.
                  </p>
                  <p>
                    You can set delivery for a whole script and change it for a single line, which is
                    how the arena announcer gets loud without changing the rest of the scene.
                  </p>
                </div>
              </Section>

              <Section id="mcp" title="Let an agent write and voice it">
                <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                  <p>
                    Mirli runs an MCP server, so a coding agent can do all of this too. It can read a
                    line aloud, write a script with speakers and delivery, revise single lines and
                    export the scene, and it gets back a file path it can drop into a game, a video or
                    an app.
                  </p>
                  <p>The script page updates live while an agent writes, so you can listen as it works.</p>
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

              <Section id="licences" title="Check the licence before you ship">
                <div className="text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed">
                  <p>
                    Voice models vary more in their terms than any other kind. Of the{" "}
                    {VOICE_STATS.count} in the catalog, {VOICE_STATS.nonCommercial} are non-commercial,{" "}
                    {VOICE_STATS.conditional} allow commercial use only under conditions, and{" "}
                    {VOICE_STATS.unknown} have no confirmed licence, so treat those as non-commercial.
                    Every voice on this page comes from Kokoro (Apache 2.0) or Chatterbox (MIT).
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
                    <div key={faq.question} className="py-5 first:pt-0 last:pb-0">
                      <dt className="text-base font-semibold tracking-tight">{faq.question}</dt>
                      <dd className="text-muted-foreground mt-2 text-base leading-relaxed">{faq.answer}</dd>
                    </div>
                  ))}
                </dl>
              </Section>

              <Section id="related" title="Keep going">
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { to: "/music", label: "Music, with or without lyrics" },
                    { to: "/sfx", label: "Sound effects" },
                    { to: "/studio", label: "The studio" },
                    { to: MODELS_HUB_HREF, label: "The models Mirli runs" },
                  ].map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="bg-card hover:bg-accent group flex items-center justify-between gap-2 rounded-md px-4 py-3 text-sm transition-colors"
                    >
                      <span className="underline-offset-4 group-hover:underline">{link.label}</span>
                      <ArrowRightIcon className="text-muted-foreground size-4 shrink-0" />
                    </Link>
                  ))}
                </div>
              </Section>

              <footer className="border-border/60 text-muted-foreground mt-14 border-t pt-6 text-xs">
                <p className="max-w-3xl">
                  The cast on this page is made up. The two cloned voices come from public-domain
                  recordings (GLOBE_V2, CC0), so no real person&rsquo;s voice is copied. The audio was
                  made by the models named on each row and encoded to MP3 for the web.{" "}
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

        <SiteDock audio={player} trailing={<DockScript queue={queue} />} />
      </div>
    </PlayerContext.Provider>
  );
}
