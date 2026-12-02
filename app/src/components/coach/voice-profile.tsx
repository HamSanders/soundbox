/**
 * A trained singing voice's profile: who it is, and what you do with it.
 *
 * No steps here; those are for making a voice. A ready voice is something
 * you use, so the page leads with the one thing it is for, typing words and
 * hearing the voice sing them (`POST /api/sing`, server/src/sing.ts: ACE-Step
 * sings the words in the voice's own style, the best of two takes by how
 * clearly the words come through, then the vocal is moved into this voice).
 * Below that, everything the voice has sung, and the other way to use it:
 * re-singing a recording you already have. Retrain goes back into the steps.
 */

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatClock } from "@/components/voice-shared";
import { useJobStream } from "@/hooks/use-job-stream";
import { errorMessage, type Sound, type Voice } from "@/lib/api";
import { useConvertPrefs } from "@/lib/convert-store";
import { ArrowRightIcon, MicVocalIcon } from "@/lib/icons";
import { hzToMidi } from "@/lib/pitch";
import { useSounds } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { noteName } from "@/lib/vocal-coach";

const LENGTHS = [20, 30, 45, 60];

/** The voice's style prompt: its notes' "Style:" line, if it has one. */
function styleOf(voice: Voice): string {
  const line = (voice.notes ?? "").split("\n").find((l) => l.startsWith("Style:"));
  return line ? line.slice("Style:".length).trim() : "";
}

function aboutOf(voice: Voice): string {
  return (voice.notes ?? "")
    .split("\n")
    .filter((l) => !l.startsWith("Style:"))
    .join(" ")
    .trim();
}

export function VoiceProfile({
  voice,
  dock,
  next,
  onRetrain,
}: {
  voice: Voice;
  dock: HTMLElement | null;
  next: HTMLElement | null;
  onRetrain: () => void;
}) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const setVoiceKey = useConvertPrefs((s) => s.setVoiceKey);
  const setAutoOctave = useConvertPrefs((s) => s.setAutoOctave);
  const info = voice.trained;
  const centre = info?.f0_median_hz ? noteName(Math.round(hzToMidi(info.f0_median_hz))) : null;
  const [portrait, setPortrait] = useState(true);
  const [hasDemo, setHasDemo] = useState(false);
  useEffect(() => {
    let live = true;
    void fetch(`/api/voices/${voice.id}/demo`, { method: "HEAD" }).then((r) => live && setHasDemo(r.ok));
    return () => {
      live = false;
    };
  }, [voice.id]);

  const [lyrics, setLyrics] = useState("");
  const [style, setStyle] = useState(() => styleOf(voice));
  const [length, setLength] = useState(30);
  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const { job } = useJobStream(jobId);
  const running = job !== null && (job.status === "queued" || job.status === "running");
  const canSing = lyrics.trim().length > 0 && style.trim().length > 0 && !running && !starting;

  const sing = async () => {
    if (!canSing) return;
    setStarting(true);
    try {
      const res = await fetch("/api/sing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voice_id: voice.id, lyrics, style, duration_s: length, takes: 2 }),
      });
      const body = (await res.json()) as { id?: string; detail?: string };
      if (!res.ok || !body.id) throw new Error(body.detail ?? res.statusText);
      setJobId(body.id);
    } catch (err) {
      toast.error("Couldn't start singing", { description: errorMessage(err) });
    } finally {
      setStarting(false);
    }
  };

  // When a take lands, the history below picks it up.
  useEffect(() => {
    if (job?.status === "done") void qc.invalidateQueries({ queryKey: ["sounds"] });
    if (job?.status === "error") toast.error("Singing failed", { description: job.error ?? undefined });
  }, [job?.status, job?.error, qc]);

  const sounds = useSounds({ limit: 200, offset: 0 }, true);
  const prefix = `${voice.name}: `;
  const history = useMemo(
    () => (sounds.data?.items ?? []).filter((s) => s.name.startsWith(prefix) && s.name.endsWith("(mix)")),
    [sounds.data, prefix],
  );
  const vocalOf = (mix: Sound) =>
    (sounds.data?.items ?? []).find((s) => s.name === mix.name.replace(/\(mix\)$/, "(vocal)")) ?? null;
  const latest = job?.status === "done" ? history.find((s) => s.id === job.result?.["mix_sound_id"]) : null;
  const words = (job?.status === "done" ? (job.result?.["words"] as { word: string }[] | undefined) : undefined) ?? null;

  const reSing = () => {
    setVoiceKey(`trained:${voice.id}`);
    setAutoOctave(true);
    void navigate("/voice/convert");
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto grid max-w-6xl items-start gap-10 p-6 @4xl:grid-cols-[18rem_minmax(0,1fr)] @4xl:p-10">
        {/* Who it is. */}
        <aside className="space-y-4">
          <div className="bg-muted squircle relative aspect-[4/5] overflow-hidden">
            {portrait ? (
              <img
                src={`/api/voices/${voice.id}/portrait`}
                alt=""
                onError={() => setPortrait(false)}
                className="size-full object-cover"
              />
            ) : (
              <span className="font-display text-foreground/80 absolute inset-0 flex items-center justify-center text-8xl font-extrabold uppercase">
                {voice.name.slice(0, 1)}
              </span>
            )}
          </div>
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">{voice.name}</h1>
            <p className="readout text-muted-foreground">
              {centre ? `Sings around ${centre}` : "Ready"}
              {info?.dataset_s ? ` · learned from ${formatClock(Math.round(info.dataset_s))} of singing` : ""}
            </p>
          </div>
          {aboutOf(voice) && <p className="text-muted-foreground text-sm">{aboutOf(voice)}</p>}
          {hasDemo && (
            <div className="space-y-1.5">
              <p className="label-caps text-muted-foreground">Hear {voice.name}</p>
              <audio controls preload="none" src={`/api/voices/${voice.id}/demo`} className="h-9 w-full" />
            </div>
          )}
        </aside>

        <div className="min-w-0 space-y-10">
          {/* The main thing: words in, singing out. */}
          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-semibold tracking-tight">Type words, hear {voice.name} sing them</h2>
              <p className="text-muted-foreground text-sm">
                {voice.name} sings them as a new song in {voice.name}&apos;s own style, with a backing track. It takes a
                few minutes: two takes are sung and the one whose words come through clearest is kept.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sing-words">Words</Label>
              <Textarea
                id="sing-words"
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void sing();
                }}
                rows={7}
                placeholder={"[verse]\nWrite a few lines here…\n\n[chorus]\n…and a chorus if you like"}
                className="text-base leading-relaxed"
              />
            </div>
            <div className="grid gap-3 @2xl:grid-cols-[minmax(0,1fr)_auto]">
              <div className="space-y-1.5">
                <Label htmlFor="sing-style">Style</Label>
                <Input id="sing-style" value={style} onChange={(e) => setStyle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Length</Label>
                <div className="flex gap-1" role="radiogroup" aria-label="Length">
                  {LENGTHS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={length === s}
                      onClick={() => setLength(s)}
                      className={cn(
                        "readout h-9 rounded-md border px-2.5",
                        length === s ? "border-foreground text-foreground" : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {running && job && (
              <div className="space-y-1.5">
                <div className="bg-muted h-1 overflow-hidden rounded-full">
                  <div className="bg-signal h-full transition-[width]" style={{ width: `${Math.round(job.progress * 100)}%` }} />
                </div>
                <p className="readout text-muted-foreground">{job.message || "Starting"}…</p>
              </div>
            )}
            {latest && (
              <div className="border-border squircle space-y-3 border p-4">
                <p className="font-medium">Just sung</p>
                <audio controls autoPlay src={latest.file} className="h-9 w-full" />
                {vocalOf(latest) && (
                  <div className="space-y-1">
                    <p className="label-caps text-muted-foreground">{voice.name} alone</p>
                    <audio controls preload="none" src={vocalOf(latest)!.file} className="h-9 w-full" />
                  </div>
                )}
                {words && words.length > 0 && (
                  <p className="text-muted-foreground text-xs">Heard: {words.map((w) => w.word).join(" ")}</p>
                )}
              </div>
            )}
          </section>

          {/* What it has sung. */}
          <section className="space-y-3">
            <h3 className="label-caps text-muted-foreground">Sung by {voice.name}</h3>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nothing yet. What you have sung lands here, and in your library.</p>
            ) : (
              <ul className="divide-border divide-y">
                {history.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 py-2">
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {s.name.slice(prefix.length).replace(/ \(mix\)$/, "")}…
                    </span>
                    <span className="readout text-muted-foreground">{new Date(s.created_at).toLocaleDateString()}</span>
                    <audio controls preload="none" src={s.file} className="h-8 w-64 max-w-full" />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* The other way to use a voice. */}
          <section className="border-border squircle flex flex-wrap items-center gap-4 border p-4">
            <MicVocalIcon className="text-muted-foreground size-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">Already have a recording of someone singing?</p>
              <p className="text-muted-foreground text-sm">
                Bring it to Convert vocals and it comes back sung by {voice.name}: same melody, same words, a new voice.
              </p>
            </div>
            <Button variant="outline" onClick={reSing}>
              Re-sing a recording
              <ArrowRightIcon />
            </Button>
          </section>
        </div>
      </div>

      {dock &&
        createPortal(
          <Button size="lg" onClick={() => void sing()} disabled={!canSing} title="Sing it (Ctrl+Enter)">
            {running ? "Singing…" : starting ? "Starting…" : "Sing it"}
          </Button>,
          dock,
        )}
      {next &&
        createPortal(
          <Button variant="ghost" onClick={onRetrain}>
            Retrain
          </Button>,
          next,
        )}
    </div>
  );
}
