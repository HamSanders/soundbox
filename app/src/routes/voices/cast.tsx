/**
 * `/voices/cast`: every voice on these pages, each with its hello and a link
 * to its own page (`/voices/cast/:slug`). The dock plays the hellos in order.
 */

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead, breadcrumbJsonLd } from "@/components/seo-head";
import { useSiteAudio } from "@/components/site/site-tracks";
import { VOICE_AGENTS, clipsIn } from "@/content/voices/clips";
import { GENERATOR_HREF } from "@/lib/marketing-links";
import { AgentGrid, LinkGrid, Section, VOICE_SECTIONS, VoicesFrame, clipQueue, sectionHref, useVoiceManifest } from "./shared";

export function VoicesCastPage() {
  const manifest = useVoiceManifest();
  const queue = clipQueue(clipsIn("intro"), manifest);
  const player = useSiteAudio(queue);
  const clones = VOICE_AGENTS.filter((a) => a.kind === "clone").length;

  return (
    <VoicesFrame player={player} queue={queue}>
      <SeoHead
        title="Meet the cast: AI voices to hear and copy | Mirli"
        description={`${VOICE_AGENTS.length} example AI voices, built-in and cloned, each with a job, a portrait and a line to hear. Every one is a voice and a model you can pick in Mirli, a free, open-source voice generator.`}
        path="/voices/cast"
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Voices", path: "/voices" },
            { name: "The cast", path: "/voices/cast" },
          ]),
        ]}
      />

      <header className="pt-8 lg:pt-14">
        <p className="label-caps text-muted-foreground">
          {VOICE_AGENTS.length} voices · {VOICE_AGENTS.length - clones} built in · {clones} cloned
        </p>
        <h1 className="mt-3 text-4xl leading-none text-balance sm:text-5xl">Meet the cast</h1>
        <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed sm:text-lg">
          Characters we made for these pages. Each one is a voice and a model you can pick in Mirli. Press play
          to hear them say hello, or open one to hear it at work.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild>
            <MarketingLink href={GENERATOR_HREF}>Make your own</MarketingLink>
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/voices/scripts">Cast a script</Link>
          </Button>
        </div>
      </header>

      <div className="mt-10">
        <AgentGrid agents={VOICE_AGENTS} />
      </div>

      <Section id="listen" title="Hear them at work">
        <LinkGrid links={VOICE_SECTIONS.map((s) => ({ to: sectionHref(s.slug), label: s.name }))} />
      </Section>
    </VoicesFrame>
  );
}
