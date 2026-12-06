/**
 * The two short guides under `/voices`, which used to be the bottom half of
 * the one-page layout:
 *
 * - `/voices/scripts`: scripts and casts, then delivery, with the clips that
 *   show each (the conversations, the arena announcer).
 * - `/voices/api`: the OpenAI-compatible speech API, then the MCP server.
 *
 * Both sit in VoicesFrame and keep their old section ids (`#delivery`,
 * `#mcp`), which the hub's legacy-anchor redirect points at.
 */

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { CopyBlock } from "@/components/docs-primitives";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead, breadcrumbJsonLd } from "@/components/seo-head";
import { useSiteAudio } from "@/components/site/site-tracks";
import { VOICE_CLIPS, clipsIn } from "@/content/voices/clips";
import { GENERATOR_HREF } from "@/lib/marketing-links";
import { ClipList, LinkGrid, Section, VoicesFrame, clipQueue, useVoiceManifest } from "./shared";

const OPENAI_SNIPPET = `from openai import OpenAI

client = OpenAI(base_url="http://127.0.0.1:17494/v1", api_key="mirli")

with client.audio.speech.with_streaming_response.create(
    model="audiocpp-kokoro",
    voice="af_heart",
    input="Hi, I'm Juno. I found your order.",
    response_format="wav",
) as response:
    response.stream_to_file("juno.wav")`;

const prose = "text-muted-foreground max-w-2xl space-y-4 text-base leading-relaxed";
const code = "text-foreground font-mono text-sm";
const link = "text-foreground underline underline-offset-4";

function GuideHeader({ eyebrow, title, lede }: { eyebrow: string; title: string; lede: string }) {
  return (
    <header className="pt-8 lg:pt-14">
      <p className="label-caps text-muted-foreground">{eyebrow}</p>
      <h1 className="mt-3 text-4xl leading-none text-balance sm:text-5xl">{title}</h1>
      <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed sm:text-lg">{lede}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button asChild>
          <MarketingLink href={GENERATOR_HREF}>Download Mirli</MarketingLink>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/docs/reference">API reference</Link>
        </Button>
      </div>
    </header>
  );
}

/* --------------------------------------------------------------- scripts */

const SCRIPT_CLIPS = [...clipsIn("conversations"), ...VOICE_CLIPS.filter((c) => c.slug === "arena-announcer")];

export function VoicesScriptsPage() {
  const manifest = useVoiceManifest();
  const queue = clipQueue(SCRIPT_CLIPS, manifest);
  const player = useSiteAudio(queue);
  const [conversations, announcer] = [
    SCRIPT_CLIPS.filter((c) => c.section === "conversations"),
    SCRIPT_CLIPS.filter((c) => c.section !== "conversations"),
  ];

  return (
    <VoicesFrame player={player} queue={queue}>
      <SeoHead
        title="Scripts, casts and delivery: write scenes with AI voices | Mirli"
        description="Write a script with a speaker on every line, cast saved and cloned voices, re-read single lines and set how each line is said. Free, open-source and local."
        path="/voices/scripts"
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Voices", path: "/voices" },
            { name: "Scripts", path: "/voices/scripts" },
          ]),
        ]}
      />

      <GuideHeader
        eyebrow="Guide · Scripts"
        title="Scripts and casts"
        lede="For anything longer than a line, write a script: a speaker on every line, a voice for every speaker."
      />

      <Section id="scripts" title="Write a script">
        <div className={prose}>
          <p>
            Give each line a speaker and Mirli reads them one at a time onto a timeline, one lane per voice. If one
            read comes out wrong, read that line again and leave the rest alone. Move, split or mute clips, then
            export the scene as one WAV.
          </p>
          <p>
            Voices you like go in your cast. Save one of a model&rsquo;s built-in voices under a name of your own,
            or clone one from a clip you upload or a sound you already made, and use it in every script. The Voice
            Lab lets you hear a test line first.
          </p>
        </div>
        <div className="mt-8">
          <ClipList clips={conversations} manifest={manifest} />
        </div>
      </Section>

      <Section id="delivery" title="How a line is said">
        <div className={prose}>
          <p>
            Delivery is set apart from the words. If you type <code className={code}>(whispering)</code> into a
            line, most models say the word out loud. Instead, each model shows the controls it really accepts, such
            as Chatterbox&rsquo;s exaggeration, and hides the ones it would ignore.
          </p>
          <p>
            You can set delivery for a whole script and change it for a single line, which is how the arena
            announcer gets loud without changing the rest of the scene.
          </p>
        </div>
        <div className="mt-8">
          <ClipList clips={announcer} manifest={manifest} />
        </div>
      </Section>

      <Section id="more" title="More voices">
        <LinkGrid
          links={[
            { to: "/voices/cast", label: "The cast" },
            { to: "/voices/conversations", label: "Conversations" },
            { to: "/voices/api", label: "API and agents" },
            { to: "/studio", label: "The studio" },
          ]}
        />
      </Section>
    </VoicesFrame>
  );
}

/* ------------------------------------------------------------------- api */

const API_CLIPS = VOICE_CLIPS.filter((c) => c.slug === "juno-hello" || c.slug === "build-report");

export function VoicesApiPage() {
  const manifest = useVoiceManifest();
  const queue = clipQueue(API_CLIPS, manifest);
  const player = useSiteAudio(queue);

  return (
    <VoicesFrame player={player} queue={queue}>
      <SeoHead
        title="OpenAI-compatible text to speech API, local and free | Mirli"
        description="Mirli answers OpenAI's speech and transcription routes at /v1, so apps and agents built for OpenAI can use every local voice model by changing one URL. Plus an MCP server for coding agents."
        path="/voices/api"
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Voices", path: "/voices" },
            { name: "API", path: "/voices/api" },
          ]),
        ]}
      />

      <GuideHeader
        eyebrow="Guide · API"
        title="One API for every voice model"
        lede="Mirli speaks OpenAI's speech API, so apps and agents built for OpenAI can use every voice model you have by changing one URL."
      />

      <Section id="openai" title="OpenAI-compatible">
        <div className="grid gap-8 xl:grid-cols-2 xl:items-start">
          <div className={prose}>
            <p>
              Mirli answers the same requests as OpenAI&rsquo;s speech API, at{" "}
              <code className={code}>/v1/audio/speech</code>. Point anything with an OpenAI base URL setting at
              Mirli and it works without code changes: OpenAI&rsquo;s own SDK, chat apps, voice agent frameworks
              and workflow tools.
            </p>
            <p>
              Change the model name and the same request is read by Kokoro, Chatterbox, VibeVoice or any other
              voice model you have installed, and the voice field takes a cloned voice by name. Transcription works
              the same way at <code className={code}>/v1/audio/transcriptions</code>.
            </p>
            <p>Most of the clips on these pages were made with exactly this call.</p>
          </div>
          <CopyBlock code={OPENAI_SNIPPET} language="python" label="Copy the Python example" />
        </div>
        <div className="mt-8">
          <ClipList clips={API_CLIPS.filter((c) => c.slug === "juno-hello")} manifest={manifest} />
        </div>
      </Section>

      <Section id="mcp" title="Let an agent write and voice it">
        <div className={prose}>
          <p>
            Mirli runs an MCP server, so a coding agent can do all of this too. It can read a line aloud, write a
            script with speakers and delivery, revise single lines and export the scene, and it gets back a file
            path it can drop into a game, a video or an app.
          </p>
          <p>The script page updates live while an agent writes, so you can listen as it works.</p>
          <p className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
            <Link to="/mcp" className={link}>
              Connect an agent
            </Link>
            <Link to="/docs/reference" className={link}>
              API and MCP reference
            </Link>
          </p>
        </div>
        <div className="mt-8">
          <ClipList clips={API_CLIPS.filter((c) => c.slug === "build-report")} manifest={manifest} />
        </div>
      </Section>

      <Section id="more" title="More voices">
        <LinkGrid
          links={[
            { to: "/voices/cast", label: "The cast" },
            { to: "/voices/scripts", label: "Scripts and delivery" },
            { to: "/voices/assistants", label: "Assistants" },
            { to: "/developers", label: "For developers" },
          ]}
        />
      </Section>
    </VoicesFrame>
  );
}
