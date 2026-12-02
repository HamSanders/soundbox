/**
 * Singing voices: every voice you can sing in, as a card.
 *
 * The index sits in the app like any other page; opening a voice takes you
 * into its full-screen booth (routes/singing-voices.tsx), on the step it is
 * at: a new voice on Record, a trained one on Sing. A card shows who the
 * voice is (portrait, name, the note it sits on), where it is in the flow,
 * and, when it has one, a demo song to hear before you open it.
 */

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { NewVoiceDialog } from "@/routes/singing-voices";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel, formatClock } from "@/components/voice-shared";
import type { Voice } from "@/lib/api";
import { PauseIcon, PlayIcon, PlusIcon } from "@/lib/icons";
import { hzToMidi } from "@/lib/pitch";
import { useTrainedVoices } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { noteName } from "@/lib/vocal-coach";

export function SingingVoicesIndexPage() {
  const voices = useTrainedVoices();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  // Voices you can sing in first, then the ones still being made.
  const list = [...(voices.data ?? [])].sort(
    (a, b) => Number(b.trained?.status === "ready") - Number(a.trained?.status === "ready") || a.name.localeCompare(b.name),
  );
  // One demo plays at a time.
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Singing voices</h1>
          <p className="text-muted-foreground">
            Record or bring in a voice, train it, then sing anything in it.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <PlusIcon />
          New singing voice
        </Button>
      </header>

      {voices.isError && <ErrorPanel title="Could not load your singing voices" error={voices.error} />}
      {voices.isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="aspect-[4/3] rounded-xl" />
          ))}
        </div>
      )}
      {voices.data && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((v) => (
            <VoiceCard
              key={v.id}
              voice={v}
              playing={playing === v.id}
              onPlay={(on) => setPlaying(on ? v.id : null)}
              onOpen={() => void navigate(`/voice/singing/${v.id}`)}
            />
          ))}
          <li>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="border-border text-muted-foreground hover:text-foreground hover:border-foreground/40 flex h-full min-h-48 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed transition-colors"
            >
              <PlusIcon className="size-6" />
              <span className="font-medium">New singing voice</span>
              <span className="max-w-56 text-center text-xs">Record with the coach, or bring takes or a model you already have.</span>
            </button>
          </li>
        </ul>
      )}

      <NewVoiceDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={(voice) => {
          setCreating(false);
          void navigate(`/voice/singing/${voice.id}`);
        }}
      />
    </div>
  );
}

function VoiceCard({
  voice,
  playing,
  onPlay,
  onOpen,
}: {
  voice: Voice;
  playing: boolean;
  onPlay: (on: boolean) => void;
  onOpen: () => void;
}) {
  const info = voice.trained;
  const [portrait, setPortrait] = useState(true);
  const audio = useRef<HTMLAudioElement>(null);
  const demo = useQuery({
    queryKey: ["voice-demo", voice.id],
    queryFn: async () => (await fetch(`/api/voices/${voice.id}/demo`, { method: "HEAD" })).ok,
    staleTime: Infinity,
  });
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    if (playing) void el.play().catch(() => onPlay(false));
    else el.pause();
  }, [playing, onPlay]);

  const centre = info?.f0_median_hz ? noteName(Math.round(hzToMidi(info.f0_median_hz))) : null;
  const sung = (voice.samples ?? []).reduce((n, s) => n + (s.duration_s ?? 0), 0);
  const status =
    info?.status === "ready"
      ? `Ready${centre ? ` · sings around ${centre}` : ""}`
      : info?.status === "training"
        ? "Training"
        : sung > 0
          ? `Recording · ${formatClock(Math.round(sung))} of takes`
          : "New · no takes yet";
  const about = voice.notes?.split(/(?<=\.)\s/)[0] ?? null;

  return (
    <li className="border-border bg-card group relative overflow-hidden rounded-xl border">
      <button type="button" onClick={onOpen} className="block w-full text-left" aria-label={`Open ${voice.name}`}>
        <div className="bg-muted relative aspect-[4/3] overflow-hidden">
          {portrait ? (
            <img
              src={`/api/voices/${voice.id}/portrait`}
              alt=""
              onError={() => setPortrait(false)}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <span className="font-display text-foreground/80 absolute inset-0 flex items-center justify-center text-8xl font-extrabold uppercase">
              {voice.name.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="space-y-1 p-4 pr-16">
          <p className="font-heading truncate text-lg font-semibold">{voice.name}</p>
          <p className="readout text-muted-foreground flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                info?.status === "ready" ? "bg-ok" : info?.status === "training" ? "bg-signal animate-pulse" : "bg-muted-foreground/40",
              )}
            />
            {status}
          </p>
          {about && <p className="text-muted-foreground line-clamp-2 text-sm">{about}</p>}
        </div>
      </button>
      {demo.data && (
        <>
          <audio ref={audio} src={`/api/voices/${voice.id}/demo`} preload="none" onEnded={() => onPlay(false)} />
          <Button
            size="icon"
            className="absolute right-4 bottom-4 rounded-full"
            aria-label={playing ? `Pause ${voice.name}'s demo` : `Play ${voice.name}'s demo`}
            onClick={() => onPlay(!playing)}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </Button>
        </>
      )}
    </li>
  );
}
