/**
 * SPIKE (text to vocals), the real one: type lyrics and a style, pick a
 * trained voice, and hear it sung. Talks to `POST /api/sing` (server flag
 * `MIRLI_SING=1`), and is registered only in a build with `VITE_SING=1`. The
 * mock version, with the lyric roll and the other two paths, is
 * `sing-spike.tsx`; the design is docs/text-to-vocals-spike.md.
 *
 * One column, in the order the decisions are made: the words, the voice and
 * its style, then the takes.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trackBySlug } from "@/content/music/tracks";
import { useJobStream } from "@/hooks/use-job-stream";
import { api, errorMessage, type Sound } from "@/lib/api";
import { cn } from "@/lib/utils";

interface SingVoice {
  id: string;
  name: string;
  slug: string | null;
  median_hz: number;
}

interface SingResult {
  mix_sound_id: string;
  vocal_sound_id: string;
  backing_sound_id: string;
  voice: { id: string; name: string };
  semitone_shift: number;
  chosen_take: number;
  takes: { n: number; heard: string; wer: number }[];
  words: { word: string; start_s: number; end_s: number }[];
}

interface Take {
  jobId: string;
  n: number;
  voice: string;
  lyrics: string;
}

const DEFAULT_LYRICS = `[verse]
Lights on the harbour, I'm walking home
No one is waiting, the night is my own

[chorus]
Hold on, hold on, the morning is near
Hold on, hold on, I'm still right here`;

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function hzName(hz: number): string {
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "X-Soundbox": "1", ...(init?.body ? { "Content-Type": "application/json" } : {}) },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.detail ?? body?.message ?? `${res.status}`);
  return body as T;
}

export function SingPage() {
  const [voices, setVoices] = useState<SingVoice[] | null>(null);
  const [voiceId, setVoiceId] = useState("");
  const [lyrics, setLyrics] = useState(DEFAULT_LYRICS);
  const [styleText, setStyleText] = useState("");
  const [styleEdited, setStyleEdited] = useState(false);
  const [length, setLength] = useState("30");
  const [takeCount, setTakeCount] = useState("2");
  const [takes, setTakes] = useState<Take[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    call<{ voices: SingVoice[] }>("/api/sing/voices")
      .then((r) => {
        setVoices(r.voices);
        const first = r.voices.find((v) => v.slug === "sunday-coat") ?? r.voices[0];
        if (first) setVoiceId(first.id);
      })
      .catch((e) => {
        setVoices([]);
        toast.error(`Singing is off on this server: ${errorMessage(e)}`);
      });
  }, []);

  const voice = voices?.find((v) => v.id === voiceId) ?? null;
  // A voice trained from a site track sings best in that track's style, so
  // its prompt is the starting point until the user writes their own.
  const style = styleEdited
    ? styleText
    : (voice?.slug && trackBySlug(voice.slug)?.prompt) ||
      "warm acoustic pop, fingerpicked guitar, soft drums, clear lead vocal, 96 BPM";

  const sing = async () => {
    if (!voice) return;
    setSending(true);
    try {
      const job = await call<{ id: string }>("/api/sing", {
        method: "POST",
        body: JSON.stringify({
          lyrics,
          style,
          voice_id: voice.id,
          duration_s: Number(length),
          takes: Number(takeCount),
        }),
      });
      setTakes((prev) => [{ jobId: job.id, n: prev.length + 1, voice: voice.name, lyrics }, ...prev]);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-16">
      <header className="space-y-1">
        <p className="label-caps text-muted-foreground">spike · real pipeline</p>
        <h1 className="text-xl font-semibold">Sing it</h1>
        <p className="text-muted-foreground text-sm">
          Words and a style go to ACE-Step, the best-sung take is kept, and its vocal is sung again in
          the voice you pick.
        </p>
      </header>

      <section className="space-y-1.5">
        <Label htmlFor="sing-words">Words</Label>
        <Textarea
          id="sing-words"
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
          rows={8}
          className="font-mono text-sm"
        />
        <p className="label-caps text-muted-foreground">[verse] and [chorus] lines shape the song; they are not sung.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
        <div className="space-y-1.5">
          <Label htmlFor="sing-voice">Voice</Label>
          <Select value={voiceId} onValueChange={setVoiceId} disabled={!voices?.length}>
            <SelectTrigger id="sing-voice" className="w-full">
              <SelectValue placeholder={voices === null ? "Loading voices…" : "No trained voices"} />
            </SelectTrigger>
            <SelectContent>
              {voices?.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.name} <span className="text-muted-foreground">· sings around {hzName(v.median_hz)}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sing-length">Length</Label>
          <Select value={length} onValueChange={setLength}>
            <SelectTrigger id="sing-length" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["20", "30", "45", "60"].map((s) => (
                <SelectItem key={s} value={s}>
                  {s} seconds
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sing-takes">Tries</Label>
          <Select value={takeCount} onValueChange={setTakeCount}>
            <SelectTrigger id="sing-takes" className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["1", "2", "3"].map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      <section className="space-y-1.5">
        <Label htmlFor="sing-style">Style</Label>
        <Input
          id="sing-style"
          value={style}
          onChange={(e) => {
            setStyleText(e.target.value);
            setStyleEdited(true);
          }}
        />
        <p className="label-caps text-muted-foreground">
          {voice?.slug && !styleEdited
            ? `${voice.name}'s own style, from the track it was trained on.`
            : "Genre, instruments and tempo."}{" "}
          More tries take longer; the one whose words come through clearest is kept.
        </p>
      </section>

      <div className="flex items-center gap-3">
        <Button onClick={sing} disabled={!voice || sending || !lyrics.trim() || !style.trim()}>
          Sing it{voice ? ` as ${voice.name}` : ""}
        </Button>
        <span className="text-muted-foreground text-sm">
          About {Math.round((Number(takeCount) * 40 + 40) / 10) * 10} seconds on a fast GPU.
        </span>
      </div>

      {takes.length > 0 && (
        <section className="space-y-3">
          <h2 className="label-caps text-muted-foreground">Takes</h2>
          {takes.map((t) => (
            <TakeRow key={t.jobId} take={t} />
          ))}
        </section>
      )}
    </div>
  );
}

function TakeRow({ take }: { take: Take }) {
  const { job, error } = useJobStream(take.jobId);
  const [sounds, setSounds] = useState<Record<string, Sound>>({});
  const result = job?.status === "done" ? (job.result as unknown as SingResult) : null;

  useEffect(() => {
    if (!result) return;
    Promise.all(
      [result.mix_sound_id, result.vocal_sound_id, result.backing_sound_id].map((id) => api.getSound(id)),
    )
      .then((list) => setSounds(Object.fromEntries(list.map((s) => [s.id, s]))))
      .catch((e) => toast.error(errorMessage(e)));
  }, [result]);

  const failed = job?.status === "error" ? (job.error ?? "Failed") : error;
  return (
    <div className="border-border space-y-3 rounded-md border p-3">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-medium">Take {take.n}</span>
        <span className="text-muted-foreground text-sm">{take.voice}</span>
        {result && (
          <span className="label-caps text-muted-foreground">
            {result.semitone_shift === 0
              ? "sung at pitch"
              : `moved ${result.semitone_shift > 0 ? "up" : "down"} ${Math.abs(result.semitone_shift / 12)} octave`}
            {" · "}try {result.chosen_take} of {result.takes.length} kept
          </span>
        )}
      </div>

      {!result && !failed && (
        <div className="space-y-1">
          <p className="text-muted-foreground text-sm">{job?.message || "Queued"}</p>
          <div className="bg-muted h-1 overflow-hidden rounded-full">
            <div
              className="bg-primary h-full transition-[width] duration-500"
              style={{ width: `${Math.max(2, (job?.progress ?? 0) * 100)}%` }}
            />
          </div>
        </div>
      )}
      {failed && <p className="text-warn text-sm whitespace-pre-wrap">{failed}</p>}

      {result && sounds[result.mix_sound_id] && (
        <Player
          mix={sounds[result.mix_sound_id]!}
          vocal={sounds[result.vocal_sound_id]}
          backing={sounds[result.backing_sound_id]}
          words={result.words}
        />
      )}
      {result && (
        <details className="text-sm">
          <summary className="text-muted-foreground cursor-pointer">What each try sang</summary>
          <ul className="mt-1 space-y-1">
            {result.takes.map((t) => (
              <li key={t.n} className={cn(t.n === result.chosen_take && "text-foreground", "text-muted-foreground")}>
                <span className="readout">
                  try {t.n} · {Math.round((1 - t.wer) * 100)}% of words heard
                </span>{" "}
                “{t.heard}”
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** The mix with its words lighting up as they are sung, and the parts on their own. */
function Player({
  mix,
  vocal,
  backing,
  words,
}: {
  mix: Sound;
  vocal?: Sound;
  backing?: Sound;
  words: SingResult["words"];
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [t, setT] = useState(-1);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setT(audio.current && !audio.current.paused ? audio.current.currentTime : -1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const current = useMemo(() => words.findIndex((w) => t >= w.start_s && t < w.end_s + 0.15), [t, words]);

  return (
    <div className="space-y-2">
      <audio ref={audio} controls src={mix.file} className="w-full" />
      {words.length > 0 && (
        <p className="text-base leading-relaxed">
          {words.map((w, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                if (!audio.current) return;
                audio.current.currentTime = w.start_s;
                void audio.current.play();
              }}
              className={cn(
                "mr-1 rounded-[3px] px-0.5",
                i === current ? "decoration-signal underline decoration-2 underline-offset-4" : "",
                t >= 0 && i < current ? "text-foreground" : t >= 0 ? "text-muted-foreground" : "",
              )}
            >
              {w.word}
            </button>
          ))}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {vocal && (
          <a className="text-sm underline" href={vocal.file} download={`${vocal.name}.wav`}>
            Vocal only
          </a>
        )}
        {backing && (
          <a className="text-sm underline" href={backing.file} download={`${backing.name}.wav`}>
            Backing only
          </a>
        )}
        <a className="text-sm underline" href={mix.file} download={`${mix.name}.wav`}>
          Mix
        </a>
      </div>
    </div>
  );
}
