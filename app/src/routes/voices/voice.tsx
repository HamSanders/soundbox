/**
 * `/voices/cast/:slug` — one voice's own page.
 *
 * Laid out like a music track's page (`/music/:slug`): one column, the shared
 * collection header with the portrait as its tile, then what the voice says,
 * every clip it is heard in, how it was made and the rest of the cast. The
 * dock plays the hello first, then the clips, then the others' hellos.
 */

import { Link, Navigate, useParams } from "react-router-dom";
import { DownloadIcon } from "@/lib/icons";

import { Button } from "@/components/ui/button";
import { SitePanel } from "@/components/site/site-frame";
import { CopyButton } from "@/components/docs-primitives";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead, breadcrumbJsonLd } from "@/components/seo-head";
import {
  SiteCollectionHeader,
  SiteDock,
  SiteFactLog,
  SitePlayButton,
  SiteTrackList,
  SiteTrackRow,
  useSiteAudio,
} from "@/components/site/site-tracks";
import {
  VOICE_AGENTS,
  VOICE_CLIPS,
  VOICE_MODEL_LICENCE,
  VOICE_MODEL_NAMES,
  agentBySlug,
  clipAgents,
  clipScript,
} from "@/content/voices/clips";
import type { VoiceAgent } from "@/content/voices/clips";
import { formatDuration } from "@/lib/format";
import { siteUrl } from "@/lib/asset-url";
import { GENERATOR_HREF } from "@/lib/marketing-links";
import {
  ClipList,
  DockScript,
  Portrait,
  VoicesPlayerProvider,
  agentHref,
  clipAudioUrl,
  clipId,
  clipQueue,
  helloSlug,
  sectionHref,
  useVoiceManifest,
  voiceLabel,
} from "./shared";

function VoiceBody({ agent }: { agent: VoiceAgent }) {
  const manifest = useVoiceManifest();
  const hello = VOICE_CLIPS.find((c) => c.slug === helloSlug(agent));
  const heardIn = VOICE_CLIPS.filter((c) => c.section !== "intro" && clipAgents(c).includes(agent));
  const others = VOICE_AGENTS.filter((a) => a.slug !== agent.slug);
  const otherHellos = others.flatMap((a) => VOICE_CLIPS.filter((c) => c.slug === helloSlug(a)));
  const queue = clipQueue([...(hello ? [hello] : []), ...heardIn, ...otherHellos], manifest);
  const id = clipId(helloSlug(agent));
  const audio = useSiteAudio(queue, id);
  const isPlaying = audio.current?.id === id && audio.playing;
  const helloMeta = manifest?.[helloSlug(agent)];
  const model = VOICE_MODEL_NAMES[agent.model];
  const delivery = Object.entries(agent.delivery ?? {});

  return (
    <VoicesPlayerProvider value={audio}>
      <SeoHead
        title={`${agent.name}: AI ${agent.role.toLowerCase()} voice | Mirli`}
        description={`Hear ${agent.name}, a ${agent.kind === "clone" ? "cloned" : "built-in"} ${model} voice cast as a ${agent.role.toLowerCase()}. ${agent.about} Copy the script behind every clip and read it in Mirli, a free AI voice generator.`}
        path={agentHref(agent)}
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Voices", path: "/voices" },
            { name: "The cast", path: "/voices/cast" },
            { name: agent.name, path: agentHref(agent) },
          ]),
          ...(hello
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "AudioObject",
                  name: hello.title,
                  encodingFormat: "audio/mpeg",
                  transcript: clipScript(hello),
                  ...(helloMeta ? { duration: `PT${Math.round(helloMeta.durationS)}S` } : {}),
                  contentUrl: siteUrl(`/voices/${hello.slug}.mp3`) || clipAudioUrl(hello.slug),
                },
              ]
            : []),
        ]}
      />

      {/* Bottom padding clears the fixed dock. */}
      <div className="mx-auto w-full max-w-3xl px-4 pb-36">
        <SiteCollectionHeader
          tile={<Portrait agent={agent} eager />}
          kicker={agent.role}
          title={agent.name}
          log={[voiceLabel(agent), model, helloMeta ? formatDuration(helloMeta.durationS) : null]
            .filter(Boolean)
            .join(" · ")}
          lede={agent.about}
        >
          <SitePlayButton playing={isPlaying} onClick={() => audio.toggle(id)} label={`${agent.name} saying hello`} size="icon-lg" />
          {hello && (
            <Button variant="outline" size="sm" asChild>
              <a href={clipAudioUrl(hello.slug)} download>
                <DownloadIcon />
                Download MP3
              </a>
            </Button>
          )}
          <Button size="sm" asChild>
            <MarketingLink href={GENERATOR_HREF}>Use this voice</MarketingLink>
          </Button>
        </SiteCollectionHeader>

        {hello && (
          <section aria-labelledby="line" className="pt-14">
            <h2 id="line" className="font-display text-2xl leading-none font-extrabold uppercase">
              The line
            </h2>
            <div className="bg-muted/50 ring-border mt-4 min-w-0 overflow-hidden rounded-xl ring-1 ring-inset">
              <div className="flex items-start justify-between gap-2 px-4 py-4">
                <p className="min-w-0 text-base leading-relaxed">{clipScript(hello)}</p>
                <CopyButton value={clipScript(hello)} label="Copy the script" className="shrink-0" />
              </div>
            </div>
          </section>
        )}

        {heardIn.length > 0 && (
          <section aria-labelledby="heard-in" className="pt-14">
            <h2 id="heard-in" className="font-display text-2xl leading-none font-extrabold uppercase">
              Heard in
            </h2>
            <div className="mt-4">
              <ClipList clips={heardIn} manifest={manifest} />
            </div>
            <p className="text-muted-foreground mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {[...new Set(heardIn.map((c) => c.section))].map((s) =>
                s === "intro" ? null : (
                  <Link key={s} to={sectionHref(s)} className="hover:text-foreground underline-offset-4 hover:underline">
                    More {s}
                  </Link>
                ),
              )}
            </p>
          </section>
        )}

        <section aria-labelledby="spec" className="pt-14">
          <h2 id="spec" className="font-display text-2xl leading-none font-extrabold uppercase">
            How it was made
          </h2>
          <div className="mt-4">
            <SiteFactLog
              facts={[
                { label: "Model", value: `${model} (${agent.model})` },
                { label: "Licence", value: VOICE_MODEL_LICENCE[agent.model] },
                { label: "Voice", value: agent.voice === "default" ? "The model's default" : agent.voice },
                { label: "Kind", value: agent.kind === "clone" ? "Cloned from a CC0 clip (GLOBE_V2)" : "Built into the model" },
                ...(delivery.length
                  ? [{ label: "Delivery", value: delivery.map(([k, v]) => `${k} ${v}`).join(", ") }]
                  : []),
              ]}
            />
          </div>
          <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed">
            {agent.name} is made up for these pages. Pick the same voice and model in Mirli and paste any script
            above to hear it read the same way.
          </p>
        </section>

        <section aria-labelledby="more" className="pt-14">
          <h2 id="more" className="font-display text-2xl leading-none font-extrabold uppercase">
            The rest of the cast
          </h2>
          <SiteTrackList className="mt-4">
            {others.map((a) => {
              const sid = clipId(helloSlug(a));
              const meta = manifest?.[helloSlug(a)];
              return (
                <SiteTrackRow
                  key={a.slug}
                  tile={<Portrait agent={a} thumb />}
                  title={a.name}
                  href={agentHref(a)}
                  log={a.role}
                  model={VOICE_MODEL_NAMES[a.model]}
                  length={meta ? formatDuration(meta.durationS) : ""}
                  isCurrent={audio.current?.id === sid}
                  playing={audio.playing}
                  onPlay={() => audio.toggle(sid)}
                />
              );
            })}
          </SiteTrackList>
          <Link
            to="/voices/cast"
            className="text-muted-foreground hover:text-foreground mt-4 inline-block text-sm underline-offset-4 hover:underline"
          >
            Back to the cast
          </Link>
        </section>
      </div>

      <SiteDock audio={audio} trailing={<DockScript queue={queue} />} />
      {audio.element}
    </VoicesPlayerProvider>
  );
}

export function VoicesVoicePage() {
  const { slug } = useParams();
  const agent = agentBySlug(slug ?? "");
  // The build writes a page per cast member only; an unknown slug goes to the cast.
  if (!agent) return <Navigate to="/voices/cast" replace />;
  return (
    <SitePanel>
      {/* Keyed so moving between voices remounts the player on the new queue. */}
      <VoiceBody key={agent.slug} agent={agent} />
    </SitePanel>
  );
}
