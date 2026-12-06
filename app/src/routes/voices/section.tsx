/**
 * `/voices/:section`: one use (narration, assistants, characters,
 * conversations, languages), a short intro and its clips.
 *
 * Built like `/music/genre/:slug`: these are the pages meant to be found by
 * search ("AI narration voice"), so each has its own title, description and
 * intro, written per use in VOICE_SECTIONS. An unknown slug goes back to
 * /voices; the build only writes the five.
 */

import { Link, Navigate, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { MarketingLink } from "@/components/marketing-link";
import { SeoHead, breadcrumbJsonLd } from "@/components/seo-head";
import { useSiteAudio } from "@/components/site/site-tracks";
import { clipModels } from "@/content/voices/clips";
import { GENERATOR_HREF } from "@/lib/marketing-links";
import {
  ClipList,
  LinkGrid,
  Section,
  VOICE_SECTIONS,
  VoicesFrame,
  clipQueue,
  sectionBySlug,
  sectionClips,
  sectionHref,
  useVoiceManifest,
} from "./shared";

export function VoicesSectionPage() {
  const { section: slug } = useParams();
  const section = sectionBySlug(slug);
  const manifest = useVoiceManifest();
  const clips = section ? sectionClips(section.slug) : [];
  const queue = clipQueue(clips, manifest);
  const player = useSiteAudio(queue);

  if (!section) return <Navigate to="/voices" replace />;

  const models = new Set(clips.flatMap(clipModels));
  const others = VOICE_SECTIONS.filter((s) => s.slug !== section.slug);

  return (
    <VoicesFrame player={player} queue={queue}>
      <SeoHead
        title={section.metaTitle}
        description={section.metaDescription}
        path={sectionHref(section.slug)}
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Voices", path: "/voices" },
            { name: section.name, path: sectionHref(section.slug) },
          ]),
        ]}
      />

      <header className="pt-8 lg:pt-14">
        <p className="label-caps text-muted-foreground">
          {clips.length} clips · {models.size === 1 ? "1 model" : `${models.size} models`}
        </p>
        <h1 className="mt-3 text-4xl leading-none text-balance sm:text-5xl">{section.heading}</h1>
        <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed sm:text-lg">{section.lede}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild>
            <MarketingLink href={GENERATOR_HREF}>Make your own</MarketingLink>
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/voices/cast">Meet the cast</Link>
          </Button>
        </div>
      </header>

      <div className="mt-10">
        <ClipList clips={clips} manifest={manifest} />
      </div>

      <Section id="more" title="More voices">
        <LinkGrid
          links={[
            ...others.map((s) => ({ to: sectionHref(s.slug), label: s.name })),
            { to: "/voices/cast", label: "The cast" },
          ]}
        />
      </Section>
    </VoicesFrame>
  );
}
