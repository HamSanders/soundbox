/**
 * One singing voice's page, laid out like an artist's on the music pages: a
 * big cover with play, the songs it has sung as track rows, and the tools
 * that make more. It is an ordinary app page; the full-screen booth
 * (routes/singing-voices.tsx) is only for making or retraining a voice, and a
 * voice that is not trained yet goes straight there.
 *
 * Singing new words is `POST /api/sing` (server/src/sing.ts): ACE-Step sings
 * them in the voice's own style, the best of two takes by how clearly the
 * words come through, then the vocal is moved into this voice. What it sings
 * lands in the library as "<voice>: <first words> (mix|vocal|backing)", which
 * is how the page finds a voice's songs.
 */

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { SiteCollectionHeader, SitePlayButton, SiteTrackList, SiteTrackRow } from "@/components/site/site-tracks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatClock } from "@/components/voice-shared";
import { useJobStream } from "@/hooks/use-job-stream";
import { errorMessage, type Sound, type Voice } from "@/lib/api";
import { useConvertPrefs } from "@/lib/convert-store";
import { formatDuration } from "@/lib/format";
import { useDetailStore } from "@/lib/detail-store";
import { ArrowRightIcon, MicVocalIcon, PanelRightOpenIcon } from "@/lib/icons";
import { hzToMidi } from "@/lib/pitch";
import { usePlayerStore } from "@/lib/player-store";
import { useSounds, useTrainedVoices } from "@/lib/queries";
import { SQUIRCLE_BOX } from "@/lib/squircle";
import { cn } from "@/lib/utils";
import { noteName } from "@/lib/vocal-coach";

/**
 * How long a song the words need: about two bars a line (4.5 s near 100 BPM)
 * after an 8 s intro, to the nearest 5 s, between 15 s and the model's 60 s.
 * Section tags like [chorus] are not sung.
 */
export function lengthFor(lyrics: string): { seconds: number; lines: number } {
  const lines = lyrics
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^\[.*\]$/.test(l)).length;
  return { lines, seconds: Math.min(60, Math.max(15, Math.round((8 + lines * 4.5) / 5) * 5)) };
}

/** "Dec 2, 2026": US order, the month in words so it never reads as 2 December. */
export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** The voice's style prompt: its notes' "Style:" line. */
export function voiceStyle(voice: Voice): string {
  const line = (voice.notes ?? "").split("\n").find((l) => l.startsWith("Style:"));
  return line ? line.slice("Style:".length).trim() : "";
}

/** Its notes without the style line, as one paragraph. */
export function voiceAbout(voice: Voice): string {
  return (voice.notes ?? "")
    .split("\n")
    .filter((l) => !l.startsWith("Style:"))
    .join(" ")
    .trim();
}

/** The genre half of the style prompt, for a log line: "retro soul pop". */
export function voiceGenre(voice: Voice): string | null {
  return voiceStyle(voice).split(",")[0]?.trim() || null;
}

export function voiceCentre(voice: Voice): string | null {
  const hz = voice.trained?.f0_median_hz;
  return hz ? noteName(Math.round(hzToMidi(hz))) : null;
}

/** The voice's portrait, or its initial on the muted ground. */
export function VoiceArt({ voice, className, letter = "text-6xl" }: { voice: Voice; className?: string; letter?: string }) {
  const [ok, setOk] = useState(true);
  return ok ? (
    <img src={`/api/voices/${voice.id}/portrait`} alt="" onError={() => setOk(false)} className={cn("size-full object-cover", className)} />
  ) : (
    <span className={cn("font-display text-foreground/75 flex size-full items-center justify-center font-extrabold uppercase", letter, className)}>
      {voice.name.slice(0, 1)}
    </span>
  );
}

/** The demo as something the app's bottom player can play. */
export function demoSound(voice: Voice): Sound {
  return {
    id: `demo-${voice.id}`,
    name: `${voice.name}: demo`,
    file: `/api/voices/${voice.id}/demo`,
    duration_s: 0,
    peaks: [],
    created_at: voice.created_at,
    model: "demo",
    prompt: "",
    sample_rate: 48000,
    channels: 2,
    favorite: false,
    tags: [],
    size_bytes: 0,
    source: "app",
  } as Sound;
}

export function useHasDemo(voiceId: string): boolean {
  const [has, setHas] = useState(false);
  useEffect(() => {
    let live = true;
    void fetch(`/api/voices/${voiceId}/demo`, { method: "HEAD" }).then((r) => live && setHas(r.ok));
    return () => {
      live = false;
    };
  }, [voiceId]);
  return has;
}

/** The app's bottom player, for one list of sounds. */
export function usePlay(queue: Sound[]) {
  const current = usePlayerStore((s) => s.sound);
  const playingId = usePlayerStore((s) => s.playingId);
  const setSound = usePlayerStore((s) => s.setSound);
  const setQueue = usePlayerStore((s) => s.setQueue);
  const claim = usePlayerStore((s) => s.play);
  const stop = usePlayerStore((s) => s.stop);
  return {
    isCurrent: (id: string) => current?.id === id,
    isPlaying: (id: string) => current?.id === id && playingId === id,
    toggle: (sound: Sound) => {
      if (current?.id === sound.id && playingId === sound.id) {
        stop(sound.id);
        return;
      }
      setQueue(queue);
      claim(sound.id);
      setSound(sound);
    },
  };
}

export function SingingVoicePage() {
  const { voiceId } = useParams<{ voiceId: string }>();
  const voices = useTrainedVoices();
  const voice = voices.data?.find((v) => v.id === voiceId) ?? null;
  if (voices.isLoading) return <Skeleton className="mx-auto mt-10 h-72 w-full max-w-3xl rounded-2xl" />;
  if (!voice) return <Navigate to="/voice/singing" replace />;
  // Not trained yet: making it is the only thing to do, in the booth.
  if (voice.trained?.status !== "ready") return <Navigate to={`/voice/singing/${voice.id}/booth`} replace />;
  return <ArtistPage key={voice.id} voice={voice} />;
}

function ArtistPage({ voice }: { voice: Voice }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const setVoiceKey = useConvertPrefs((s) => s.setVoiceKey);
  const setAutoOctave = useConvertPrefs((s) => s.setAutoOctave);
  const hasDemo = useHasDemo(voice.id);
  const centre = voiceCentre(voice);
  const genre = voiceGenre(voice);

  const sounds = useSounds({ limit: 200, offset: 0 }, true);
  const prefix = `${voice.name}: `;
  const songs = useMemo(
    () => (sounds.data?.items ?? []).filter((s) => s.name.startsWith(prefix) && s.name.endsWith("(mix)")),
    [sounds.data, prefix],
  );
  const queue = useMemo(() => [...(hasDemo ? [demoSound(voice)] : []), ...songs], [hasDemo, voice, songs]);
  const player = usePlay(queue);
  const first = queue[0];

  // Singing new words.
  const [lyrics, setLyrics] = useState("");
  const [style, setStyle] = useState(() => voiceStyle(voice));
  const { seconds: length, lines } = lengthFor(lyrics);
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
  useEffect(() => {
    if (job?.status === "error") toast.error("Singing failed", { description: job.error ?? undefined });
    if (job?.status !== "done") return;
    void qc.invalidateQueries({ queryKey: ["sounds"] }).then(() => {
      const id = job.result?.["mix_sound_id"] as string | undefined;
      const fresh = (qc.getQueriesData<{ items: Sound[] }>({ queryKey: ["sounds"] }) ?? [])
        .flatMap(([, d]) => d?.items ?? [])
        .find((s) => s.id === id);
      if (fresh) player.toggle(fresh);
    });
    // Once per finished job.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.status]);

  const openDetails = useDetailStore((st) => st.open);
  const firstLine = lyrics
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l && !/^\[.*\]$/.test(l));
  const pendingTitle = `${firstLine ?? "New song"}…`;

  const reSing = () => {
    setVoiceKey(`trained:${voice.id}`);
    setAutoOctave(true);
    void navigate("/voice/convert");
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-36">
      <p className="pt-2">
        <Link to="/voice/singing" className="readout text-muted-foreground hover:text-foreground">
          ← Singing voices
        </Link>
      </p>
      <SiteCollectionHeader
        tile={<VoiceArt voice={voice} letter="text-8xl" />}
        kicker={
          <span className="inline-flex items-center gap-1.5">
            <MicVocalIcon className="size-3" aria-hidden="true" />
            Singing voice
          </span>
        }
        title={voice.name}
        log={[
          genre,
          centre ? `sings around ${centre}` : null,
          voice.trained?.dataset_s ? `learned from ${formatClock(Math.round(voice.trained.dataset_s))} of singing` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        lede={voiceAbout(voice) || undefined}
      >
        {first && (
          <SitePlayButton
            playing={player.isPlaying(first.id)}
            onClick={() => player.toggle(first)}
            label={voice.name}
            size="icon-lg"
          />
        )}
        <Button size="sm" onClick={() => document.getElementById("sing-words")?.focus()}>
          Sing something new
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link to={`/voice/singing/${voice.id}/booth`}>Retrain</Link>
        </Button>
      </SiteCollectionHeader>

      {/* Words in, singing out. */}
      <section aria-labelledby="sing" className="pt-6">
        <h2 id="sing" className="font-display text-2xl leading-none font-extrabold uppercase">
          Sing something new
        </h2>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          Type words and {voice.name} sings them as a new song, backing track and all, in the style below. Two takes
          are sung and the one whose words come through clearest is kept. A few minutes.
        </p>
        <div className="mt-5 grid gap-3">
          <Textarea
            id="sing-words"
            value={lyrics}
            onChange={(e) => setLyrics(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void sing();
            }}
            rows={5}
            placeholder={"[verse]\nWrite a few lines…\n\n[chorus]\n…and a chorus if you like"}
            className="text-base leading-relaxed"
            aria-label="Words to sing"
          />
          <Input value={style} onChange={(e) => setStyle(e.target.value)} aria-label="Style" className="readout" />
          <div className="flex flex-wrap items-center gap-2">
            <span className="readout text-muted-foreground">
              {lines > 0 ? `About ${length} s, from your ${lines} line${lines === 1 ? "" : "s"}` : "The length follows your words"}
            </span>
            <Button className="ml-auto" onClick={() => void sing()} disabled={!canSing} title="Sing (Ctrl+Enter)">
              {running ? "Singing…" : starting ? "Starting…" : "Sing it"}
            </Button>
          </div>
        </div>
      </section>

      {/* What it has sung. */}
      <section aria-labelledby="songs" className="pt-14">
        <h2 id="songs" className="font-display text-2xl leading-none font-extrabold uppercase">
          Songs
        </h2>
        {queue.length === 0 && !running ? (
          <p className="text-muted-foreground mt-3 text-base">Nothing yet. What {voice.name} sings lands here and in your library.</p>
        ) : (
          <SiteTrackList className="mt-4">
            {running && job && (
              // A row that is arriving: the beak's dot and a thin line, as the
              // palette says (index.css, "dusk log").
              <li className="animate-in fade-in-0 slide-in-from-top-2 relative grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-5 rounded-lg px-2 py-2.5 duration-(--duration-base)">
                <span className={cn("bg-muted relative flex size-20 items-center justify-center overflow-hidden", SQUIRCLE_BOX.row)}>
                  <span className="bg-signal size-2.5 animate-pulse rounded-full" />
                </span>
                <div className="min-w-0 space-y-1.5">
                  <p className="truncate text-[15px] font-semibold">{pendingTitle}</p>
                  <p className="readout text-muted-foreground truncate">{job.message || "Starting"}…</p>
                  <div className="bg-border h-px w-full overflow-hidden">
                    <div className="bg-signal h-px transition-[width] duration-(--duration-slow)" style={{ width: `${Math.round(job.progress * 100)}%` }} />
                  </div>
                </div>
              </li>
            )}
            {queue.map((s) => (
              <SiteTrackRow
                key={s.id}
                tile={
                  <span className={cn("bg-muted block size-full overflow-hidden", SQUIRCLE_BOX.row)}>
                    <VoiceArt voice={voice} letter="text-3xl" />
                  </span>
                }
                title={s.id.startsWith("demo-") ? "Demo" : s.name.slice(prefix.length).replace(/ \(mix\)$/, "…")}
                log={s.id.startsWith("demo-") ? `The song ${voice.name} came with` : shortDate(s.created_at)}
                model={s.id.startsWith("demo-") ? "" : "ACE-Step + RVC"}
                length={s.duration_s ? formatDuration(s.duration_s) : ""}
                isCurrent={player.isCurrent(s.id)}
                playing={player.isPlaying(s.id)}
                onPlay={() => player.toggle(s)}
                actions={
                  s.id.startsWith("demo-") ? undefined : (
                    <Button variant="ghost" size="icon-sm" aria-label={`Details for ${s.name}`} title="Details" onClick={() => openDetails(s)}>
                      <PanelRightOpenIcon />
                    </Button>
                  )
                }
              />
            ))}
          </SiteTrackList>
        )}
      </section>

      {/* The other way to use a voice. */}
      <section className="border-border/60 mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-8">
        <div className="min-w-0">
          <p className="text-base font-semibold">Already have a recording of someone singing?</p>
          <p className="text-muted-foreground text-sm">It comes back sung by {voice.name}: same melody, same words.</p>
        </div>
        <Button variant="outline" onClick={reSing}>
          Re-sing it in this voice
          <ArrowRightIcon />
        </Button>
      </section>
    </div>
  );
}
