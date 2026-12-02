/**
 * `/music/library`: every piece of music on the site in one list, filterable
 * by kind and by model.
 *
 * Filters live in the query string (`?kind=song&model=audiocpp-ace-step`) so a
 * filtered view can be linked, but only the unfiltered page is prerendered:
 * the genre pages are the cuts meant for search.
 */

import { Link, useSearchParams } from "react-router-dom";

import { SeoHead, breadcrumbJsonLd } from "@/components/seo-head";
import { useSiteAudio } from "@/components/site/site-tracks";
import { cn } from "@/lib/utils";
import {
  MUSIC_KIND_LABELS,
  MusicFrame,
  MusicItemList,
  publishedFamilies,
  useMusicItems,
} from "./shared";
import type { MusicKind } from "./shared";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "focus-visible:ring-ring/50 rounded-full px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-3",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground ring-border ring-1 ring-inset hover:bg-(--nav-glass-hover)",
      )}
    >
      {children}
    </button>
  );
}

export function MusicLibraryPage() {
  const items = useMusicItems();
  const [params, setParams] = useSearchParams();
  const kind = params.get("kind") as MusicKind | null;
  const model = params.get("model");

  const kinds = (Object.keys(MUSIC_KIND_LABELS) as MusicKind[]).filter((k) => items.some((i) => i.kind === k));
  const models = [...new Map(items.map((i) => [i.modelId, i.modelLabel])).entries()];
  const shown = items.filter((i) => (!kind || i.kind === kind) && (!model || i.modelId === model));
  const player = useSiteAudio(shown);

  const set = (key: "kind" | "model", value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <MusicFrame player={player} items={items}>
      <SeoHead
        title={`AI music library: ${items.length} tracks with prompts | Mirli`}
        description={`Every track made with Mirli in one list: songs, instrumentals, style samples and game music from ${models.length} open models, each with the exact prompt behind it.`}
        path="/music/library"
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Music", path: "/music" },
            { name: "Library", path: "/music/library" },
          ]),
        ]}
      />

      <header className="pt-8 lg:pt-14">
        <p className="label-caps text-muted-foreground">
          {items.length} tracks · {models.length} models
        </p>
        <h1 className="mt-3 text-4xl leading-none sm:text-5xl">Music library</h1>
        <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed">
          Every track on the site, with the prompt that made it. Filter by model to hear what each one does with a
          genre, or browse by{" "}
          {publishedFamilies().map((f, i, all) => (
            <span key={f.slug}>
              {i === 0 ? "" : i === all.length - 1 ? " or " : ", "}
              <Link to={`/music/genre/${f.slug}`} className="text-foreground underline underline-offset-4">
                {f.name.toLowerCase()}
              </Link>
            </span>
          ))}
          .
        </p>
      </header>

      <div className="mt-8 grid gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by kind">
          <Chip active={!kind} onClick={() => set("kind", null)}>
            Everything
          </Chip>
          {kinds.map((k) => (
            <Chip key={k} active={kind === k} onClick={() => set("kind", kind === k ? null : k)}>
              {MUSIC_KIND_LABELS[k]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by model">
          <Chip active={!model} onClick={() => set("model", null)}>
            Any model
          </Chip>
          {models.map(([id, label]) => (
            <Chip key={id} active={model === id} onClick={() => set("model", model === id ? null : id)}>
              {label}
            </Chip>
          ))}
        </div>
        <p className="readout text-muted-foreground" aria-live="polite">
          {shown.length === items.length ? `${items.length} tracks` : `${shown.length} of ${items.length} tracks`}
        </p>
      </div>

      <div className="mt-4">
        {shown.length ? (
          <MusicItemList items={shown} />
        ) : (
          <p className="text-muted-foreground border-border/60 border-t py-10 text-sm">
            Nothing matches both filters.{" "}
            <button type="button" className="text-foreground underline underline-offset-4" onClick={() => setParams({})}>
              Clear them
            </button>
            .
          </p>
        )}
      </div>
    </MusicFrame>
  );
}
