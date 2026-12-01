/**
 * SPIKE: text to vocals. A clickable mock, not a feature.
 *
 * Registered only in mock mode (`npm run dev:mock`, then `#/voice/sing`) and
 * linked from nowhere. Nothing here calls the server: a take walks through
 * the stages the real job would report and then plays its notes on the plain
 * synth guide from lib/midi, so the flow can be felt without a model. The
 * design and what each part would need is docs/text-to-vocals-spike.md.
 *
 * One column, top to bottom in the order the decisions are made: the words,
 * the tune (three ways to get one), the voice, then the takes.
 */

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowUpRightIcon,
  DownloadIcon,
  Loader2Icon,
  MicIcon,
  PlayIcon,
  SquareIcon,
  StarIcon,
  UploadIcon,
} from "@/lib/icons";
import { isBlackKey, liveVoice, noteLabel, nowS, unmuteAudio, type Voice } from "@/lib/midi";
import { cn } from "@/lib/utils";

/* ---------- data ---------- */

type Mode = "song" | "notes" | "sung";

interface LyricNote {
  id: string;
  /** MIDI note number. */
  note: number;
  /** In beats from the start. */
  start: number;
  len: number;
  /** One syllable, or "-" to hold the one before. */
  lyric: string;
}

interface MockVoice {
  id: string;
  name: string;
  kind: string;
  /** Comfortable range, MIDI notes, inclusive. */
  low: number;
  high: number;
}

/** The trained voice is the user's: strong lows, weak highs (from the training
 *  session's notes). The other three stand in for RVC's packaged voices. */
const VOICES: MockVoice[] = [
  { id: "mine", name: "My voice", kind: "trained", low: 43, high: 60 },
  { id: "manthos", name: "Manthos", kind: "RVC", low: 47, high: 67 },
  { id: "chocola", name: "Chocola", kind: "RVC", low: 55, high: 76 },
  { id: "fraise", name: "Fraise", kind: "RVC", low: 57, high: 79 },
];

const DEFAULT_LYRICS = "[verse]\nLights on the harbour, I'm walking home\nNo one is waiting, the night is my own";

/** A tune sitting a little high for the trained voice, so the range band and
 *  auto octave have something to do. */
const DEMO_TUNE: [number, number, number][] = [
  [64, 0, 1], [62, 1, 0.5], [62, 1.5, 0.5], [64, 2, 1], [60, 3, 1],
  [57, 4, 0.5], [60, 4.5, 0.5], [62, 5, 1], [64, 6, 2],
  [67, 8, 1], [65, 9, 0.5], [64, 9.5, 0.5], [62, 10, 1], [64, 11, 1],
  [60, 12, 0.5], [62, 12.5, 0.5], [60, 13, 1], [57, 14, 2],
];

let nextId = 0;
const uid = () => `n${++nextId}`;

/** Words out of the lyrics box: section tags dropped, punctuation stripped. */
function wordsOf(lyrics: string): string[] {
  return lyrics
    .split("\n")
    .filter((line) => !/^\s*\[.*\]\s*$/.test(line))
    .join(" ")
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}'-]/gu, ""))
    .filter(Boolean);
}

/** Naive English syllables, for the mock only: a hyphen the user typed wins,
 *  otherwise split before a consonant that sits between vowel groups. The real
 *  splitter is an open item in the doc. */
function syllables(word: string): string[] {
  if (word.includes("-")) return word.split("-").filter(Boolean);
  const parts = word.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]*$|[^aeiouy](?=[^aeiouy]))?/gi);
  if (!parts || parts.join("") !== word) return [word];
  // A silent final e ("home", "one") is not a syllable of its own.
  const last = parts[parts.length - 1];
  if (parts.length > 1 && /^[^aeiouy]*e$/i.test(last)) parts.splice(-2, 2, parts[parts.length - 2] + last);
  return parts;
}

function syllablesOf(lyrics: string): string[] {
  return wordsOf(lyrics).flatMap(syllables);
}

/** Octaves to move a tune so the most notes land in a range; ties go to the
 *  smaller move. */
function autoOctave(notes: LyricNote[], v: MockVoice): number {
  let best = 0;
  let bestFit = -1;
  for (const k of [0, -1, 1, -2, 2]) {
    const fit = notes.filter((n) => n.note + 12 * k >= v.low && n.note + 12 * k <= v.high).length;
    if (fit > bestFit) {
      best = k;
      bestFit = fit;
    }
  }
  return best * 12;
}

/* ---------- the lyric roll ---------- */

const ROW_H = 13;
const BEAT_W = 44;
const GUTTER = 40;
const BEATS = 16;
const SNAP = 0.5;

function LyricRoll({
  notes,
  setNotes,
  voice,
  shift,
  playheadBeat,
  nextSyllable,
}: {
  notes: LyricNote[];
  setNotes: (fn: (prev: LyricNote[]) => LyricNote[]) => void;
  voice: MockVoice;
  shift: number;
  playheadBeat: number | null;
  nextSyllable: string | null;
}) {
  // The rows follow the tune as it will be sung: written pitch plus the shift.
  const sung = notes.map((n) => n.note + shift);
  const top = Math.max(voice.high + 4, ...sung) + 2;
  const bottom = Math.min(voice.low - 4, ...sung) - 1;
  const rows = Array.from({ length: top - bottom + 1 }, (_, i) => top - i);
  const gridRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; origin: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const at = (e: { clientX: number; clientY: number }) => {
    const r = gridRef.current!.getBoundingClientRect();
    const beat = Math.max(0, Math.floor((e.clientX - r.left) / BEAT_W / SNAP) * SNAP);
    const row = Math.floor((e.clientY - r.top) / ROW_H);
    return { beat, note: top - row - shift };
  };

  const onGridDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.button !== 0) return;
    const { beat, note } = at(e);
    const id = uid();
    setNotes((prev) => [...prev, { id, note, start: beat, len: SNAP, lyric: "" }]);
    setSelected(id);
    drag.current = { id, origin: beat };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onGridMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const { beat } = at(e);
    const { id, origin } = drag.current;
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, len: Math.max(SNAP, beat - origin + SNAP) } : n)));
  };
  const onGridUp = () => {
    drag.current = null;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected || editing) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        setNotes((prev) => prev.filter((n) => n.id !== selected));
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, editing, setNotes]);

  return (
    <div className="border-border overflow-x-auto rounded-md border">
      <div className="relative flex" style={{ width: GUTTER + BEATS * BEAT_W }}>
        {/* Keyboard gutter */}
        <div className="border-border shrink-0 border-r" style={{ width: GUTTER }}>
          {rows.map((n) => (
            <div
              key={n}
              className={cn(
                "text-muted-foreground flex items-center justify-end pr-1 font-mono text-[9px] leading-none",
                isBlackKey(n) ? "bg-muted" : "bg-background",
              )}
              style={{ height: ROW_H }}
            >
              {n % 12 === 0 ? noteLabel(n) : ""}
            </div>
          ))}
        </div>
        {/* Grid */}
        <div
          ref={gridRef}
          className="relative cursor-crosshair touch-none select-none"
          style={{ width: BEATS * BEAT_W, height: rows.length * ROW_H }}
          onPointerDown={onGridDown}
          onPointerMove={onGridMove}
          onPointerUp={onGridUp}
        >
          {rows.map((n, i) => {
            const out = n < voice.low || n > voice.high;
            return (
              <div
                key={n}
                className={cn(
                  "pointer-events-none absolute inset-x-0",
                  out ? "bg-muted/70" : isBlackKey(n) ? "bg-muted/25" : "",
                  n % 12 === 0 && "border-border border-b",
                )}
                style={{ top: i * ROW_H, height: ROW_H }}
              />
            );
          })}
          {Array.from({ length: BEATS + 1 }, (_, b) => (
            <div
              key={b}
              className={cn("pointer-events-none absolute inset-y-0 w-px", b % 4 === 0 ? "bg-border-strong" : "bg-border")}
              style={{ left: b * BEAT_W }}
            />
          ))}
          {/* The voice's range edges, labelled where they sit. */}
          <div
            className="border-warn/60 text-warn pointer-events-none absolute inset-x-0 border-b border-dashed pl-1 font-[family-name:var(--font-log)] text-[10px]"
            style={{ top: (top - voice.high - 1) * ROW_H, height: ROW_H }}
          >
            above {voice.name.toLowerCase()}'s range
          </div>
          <div
            className="border-warn/60 text-warn pointer-events-none absolute inset-x-0 border-t border-dashed pl-1 font-[family-name:var(--font-log)] text-[10px]"
            style={{ top: (top - voice.low + 1) * ROW_H, height: ROW_H }}
          >
            below
          </div>
          {notes.map((n) => {
            const s = n.note + shift;
            const out = s < voice.low || s > voice.high;
            return (
              <div
                key={n.id}
                className={cn(
                  "text-primary-foreground absolute flex cursor-pointer items-center overflow-visible rounded-[3px] px-1 text-[10px] leading-none",
                  out ? "bg-warn" : "bg-primary",
                  selected === n.id && "outline-foreground outline-2 outline-offset-1",
                )}
                style={{ left: n.start * BEAT_W + 1, top: (top - s) * ROW_H + 1, width: n.len * BEAT_W - 2, height: ROW_H - 2 }}
                title={`${noteLabel(s)}${out ? " — outside the voice's range" : ""}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelected(n.id);
                }}
                onDoubleClick={() => setEditing(n.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setNotes((prev) => prev.filter((x) => x.id !== n.id));
                }}
              >
                {editing === n.id ? (
                  <input
                    autoFocus
                    defaultValue={n.lyric}
                    className="bg-background text-foreground absolute -top-5 left-0 h-5 w-20 rounded-sm border px-1 text-xs"
                    onBlur={(e) => {
                      const v = e.target.value.trim();
                      setNotes((prev) => prev.map((x) => (x.id === n.id ? { ...x, lyric: v } : x)));
                      setEditing(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape") (e.target as HTMLInputElement).blur();
                    }}
                  />
                ) : (
                  // The syllable sits above the note so a short note still shows it.
                  <span className="text-foreground absolute -top-[13px] left-0 whitespace-nowrap text-[10px]">
                    {n.lyric || "·"}
                  </span>
                )}
              </div>
            );
          })}
          {playheadBeat !== null && (
            <div className="bg-signal pointer-events-none absolute inset-y-0 w-0.5" style={{ left: playheadBeat * BEAT_W }} />
          )}
        </div>
      </div>
      <p className="text-muted-foreground border-border border-t px-2 py-1 font-[family-name:var(--font-log)] text-[11px]">
        drag to draw · double-click a note to change its word · right-click or Delete to remove
        {nextSyllable && <> · next word: <span className="text-foreground underline">{nextSyllable}</span></>}
      </p>
    </div>
  );
}

/* ---------- the page ---------- */

interface Take {
  id: string;
  n: number;
  mode: Mode;
  voice: MockVoice;
  shift: number;
  notes: LyricNote[];
  bpm: number;
  stages: string[];
  stage: number;
  starred: boolean;
  /** A take check, as the ASR pass would report it. */
  check: string | null;
}

const STAGES: Record<Mode, (v: string) => string[]> = {
  song: (v) => ["Writing the song", "Separating the vocal", `Converting to ${v}`, "Mixing"],
  notes: (v) => ["Building the guide", `Singing in ${v}`, "Levelling"],
  sung: (v) => [`Converting to ${v}`, "Levelling"],
};

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "song", label: "Write one for me", hint: "ACE-Step writes the tune and a backing track; your voice sings it." },
  { id: "notes", label: "My notes", hint: "Draw the tune or import a .mid. Each note sings one syllable." },
  { id: "sung", label: "I'll sing it", hint: "Record it however you can. Your trained voice sings it back." },
];

function demoNotes(): LyricNote[] {
  return DEMO_TUNE.map(([note, start, len]) => ({ id: uid(), note, start, len, lyric: "" }));
}

function fitWords(notes: LyricNote[], lyrics: string): LyricNote[] {
  const syl = syllablesOf(lyrics);
  return [...notes]
    .sort((a, b) => a.start - b.start)
    .map((n, i) => ({ ...n, lyric: syl[i] ?? "-" }));
}

export function SingSpikePage() {
  const [lyrics, setLyrics] = useState(DEFAULT_LYRICS);
  const [mode, setMode] = useState<Mode>("notes");
  const [style, setStyle] = useState("warm indie folk, acoustic guitar, brushed drums, 92 bpm");
  const [notes, setNotesState] = useState<LyricNote[]>(() => demoNotes());
  const setNotes = (fn: (prev: LyricNote[]) => LyricNote[]) => setNotesState(fn);
  const [bpm, setBpm] = useState(92);
  const [voiceId, setVoiceId] = useState("mine");
  const voice = VOICES.find((v) => v.id === voiceId)!;
  const [auto, setAuto] = useState(true);
  const [manualShift, setManualShift] = useState(0);
  const shift = auto ? autoOctave(notes, voice) : manualShift;
  const [takes, setTakes] = useState<Take[]>([]);
  const [recording, setRecording] = useState(false);
  const [fromTake, setFromTake] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [playhead, setPlayhead] = useState<number | null>(null);
  const voiceRef = useRef<Voice | null>(null);
  const raf = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const syl = useMemo(() => syllablesOf(lyrics), [lyrics]);
  const placed = notes.filter((n) => n.lyric && n.lyric !== "-").length;
  const outOfRange = notes.filter((n) => n.note + shift < voice.low || n.note + shift > voice.high).length;
  const lengthBeats = notes.reduce((e, n) => Math.max(e, n.start + n.len), 0);
  const secs = (lengthBeats * 60) / bpm;

  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    voiceRef.current?.dispose();
  }, []);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    voiceRef.current?.dispose();
    voiceRef.current = null;
    setPlaying(null);
    setPlayhead(null);
  };

  /** Play notes on the synth guide and walk the playhead across the roll. */
  const play = async (key: string, ns: LyricNote[], sh: number, tempo: number) => {
    if (playing === key) return stop();
    stop();
    await unmuteAudio();
    const v = liveVoice("reed");
    voiceRef.current = v;
    const spb = 60 / tempo;
    const t0 = nowS() + 0.05;
    for (const n of ns) v.play(n.note + sh, n.len * spb * 0.95, t0 + n.start * spb, 0.8);
    const end = ns.reduce((e, n) => Math.max(e, n.start + n.len), 0);
    setPlaying(key);
    const tick = () => {
      const beat = (nowS() - t0) / spb;
      if (beat > end + 0.5) return stop();
      setPlayhead(Math.max(0, beat));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const sing = () => {
    const n = takes.length + 1;
    const take: Take = {
      id: uid(),
      n,
      mode,
      voice,
      shift,
      notes: mode === "song" ? fitWords(demoNotes(), lyrics) : notes,
      bpm,
      stages: STAGES[mode](voice.name),
      stage: 0,
      starred: false,
      check: mode === "song" && !takes.some((x) => x.mode === "song") ? "1 line not heard in the take" : null,
    };
    setTakes((prev) => [take, ...prev]);
    const advance = (i: number) => {
      window.setTimeout(() => {
        setTakes((prev) => prev.map((t) => (t.id === take.id ? { ...t, stage: i } : t)));
        if (i < take.stages.length) advance(i + 1);
      }, 900);
    };
    advance(1);
  };

  const record = () => {
    if (recording) return;
    setRecording(true);
    window.setTimeout(() => {
      // As if YIN frames from the take were cut into notes: the demo tune, a
      // little off, an octave low as a sung take might be.
      const sung = demoNotes().map((n) => ({ ...n, note: n.note - 12 + (Math.random() < 0.2 ? 1 : 0) }));
      setNotesState(fitWords(sung, lyrics));
      setRecording(false);
      setFromTake(true);
      toast("Take 0:10 turned into 18 notes", { description: "Fix a wrong note in the roll, or sing it as it is." });
    }, 1800);
  };

  const toStudio = (t: Take) => {
    const lanes =
      t.mode === "song"
        ? `"Vocal · ${t.voice.name}" with Take ${t.n} at 0:00, and "Instrumental" under it`
        : `"Vocal · ${t.voice.name}" with Take ${t.n} at the playhead`;
    toast(`Would open Studio and add ${lanes}.`, {
      description: "The clip keeps its words, notes, voice and shift. The seeded song shows what that looks like.",
      action: {
        label: "Open the seeded song",
        onClick: () => {
          window.location.hash = "#/studio/music/story-spike-vocal";
        },
      },
    });
  };

  const busy = takes.some((t) => t.stage < t.stages.length);
  const canSing = syl.length > 0 && (mode !== "notes" || notes.length > 0) && (mode !== "sung" || fromTake);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-16">
      <header className="space-y-1">
        <p className="text-muted-foreground font-[family-name:var(--font-log)] text-xs">spike · mock mode only</p>
        <h1 className="font-heading text-3xl">Sing</h1>
        <p className="text-muted-foreground text-sm">Type words, give them a tune, and hear them in your voice.</p>
      </header>

      <section className="border-border space-y-2 border-t pt-5" aria-labelledby="sing-words">
        <div className="flex items-baseline justify-between">
          <h2 id="sing-words" className="font-heading text-base font-semibold tracking-tight">Words</h2>
          <span className="text-muted-foreground font-[family-name:var(--font-log)] text-xs">
            {wordsOf(lyrics).length} words · {syl.length} syllables
          </span>
        </div>
        <Textarea value={lyrics} onChange={(e) => setLyrics(e.target.value)} rows={4} className="font-mono text-sm" />
        <p className="text-muted-foreground text-xs">Write <span className="font-mono">walk-ing</span> to choose where a word splits across notes.</p>
      </section>

      <section className="border-border space-y-3 border-t pt-5" aria-labelledby="sing-tune">
        <h2 id="sing-tune" className="font-heading text-base font-semibold tracking-tight">Tune</h2>
        <div role="tablist" className="border-border inline-flex rounded-md border p-0.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                "rounded-[4px] px-3 py-1 text-sm",
                mode === m.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">{MODES.find((m) => m.id === mode)!.hint}</p>

        {mode === "song" && (
          <div className="space-y-2">
            <Label htmlFor="sing-style">Style</Label>
            <Input id="sing-style" value={style} onChange={(e) => setStyle(e.target.value)} />
            <p className="text-muted-foreground text-xs">
              Each take is a new tune. Once it is sung, its vocal is turned into notes, so a wrong note can be fixed
              in the roll without losing the rest.
            </p>
          </div>
        )}

        {mode === "sung" && (
          <div className="border-border flex items-center justify-between gap-3 rounded-md border px-3 py-3">
            <div className="text-sm">
              {recording ? (
                <span className="flex items-center gap-2">
                  <span className="bg-signal inline-block size-2 animate-pulse rounded-full" /> Listening… sing the
                  words to the tune you hear in your head.
                </span>
              ) : fromTake ? (
                "Your take is in the roll below as notes. Sing again to replace it."
              ) : (
                "The recording coach goes here: live pitch, a count-in, then take checks."
              )}
            </div>
            <Button variant="outline" size="sm" onClick={record} disabled={recording}>
              <MicIcon /> {fromTake ? "Sing again" : "Record"}
            </Button>
          </div>
        )}

        {(mode === "notes" || (mode === "sung" && fromTake)) && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Label htmlFor="sing-bpm" className="text-xs">BPM</Label>
              <Input
                id="sing-bpm"
                type="number"
                value={bpm}
                min={40}
                max={220}
                onChange={(e) => setBpm(Number(e.target.value) || 92)}
                className="h-8 w-16"
              />
              <div className="flex-1" />
              <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <UploadIcon /> Import .mid
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept=".mid,.midi"
                className="hidden"
                onChange={() => {
                  setNotesState(demoNotes());
                  toast("Imported 18 notes", { description: "Spike: any file loads the demo tune." });
                }}
              />
              <Button variant="outline" size="sm" onClick={() => setNotesState((prev) => fitWords(prev, lyrics))}>
                Fit words to notes
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void play("roll", notes, shift, bpm)}
                disabled={!notes.length}
              >
                {playing === "roll" ? <SquareIcon /> : <PlayIcon />} Guide
              </Button>
            </div>
            <LyricRoll
              notes={notes}
              setNotes={setNotes}
              voice={voice}
              shift={shift}
              playheadBeat={playing === "roll" ? playhead : null}
              nextSyllable={placed < syl.length ? syl[placed] : null}
            />
            <p className="text-muted-foreground font-[family-name:var(--font-log)] text-xs">
              {placed} of {syl.length} syllables placed on {notes.length} notes
              {notes.length > syl.length && " · extra notes hold the syllable before"}
            </p>
          </div>
        )}
      </section>

      <section className="border-border space-y-3 border-t pt-5" aria-labelledby="sing-voice">
        <h2 id="sing-voice" className="font-heading text-base font-semibold tracking-tight">Voice</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Select value={voiceId} onValueChange={setVoiceId}>
            <SelectTrigger className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VOICES.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.name} <span className="text-muted-foreground">· {v.kind}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={auto} onCheckedChange={setAuto} /> Auto octave
          </label>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Shift</span>
            <Input
              type="number"
              step={1}
              value={mode === "song" && auto ? "" : shift}
              placeholder="auto"
              disabled={auto}
              onChange={(e) => setManualShift(Number(e.target.value) || 0)}
              className="h-8 w-20"
            />
            <span className="text-muted-foreground">st</span>
          </div>
        </div>
        <p className="text-muted-foreground text-sm">
          {voice.name}'s range is {noteLabel(voice.low)} to {noteLabel(voice.high)}.{" "}
          {mode === "song" ? (
            "The written tune is moved by whole octaves to sit in it, so it stays in key with the backing."
          ) : outOfRange ? (
            <span className="text-warn">
              {outOfRange} note{outOfRange === 1 ? "" : "s"} outside it will sound thin.
            </span>
          ) : (
            "Every note is inside it."
          )}
        </p>
      </section>

      <div className="border-border flex items-center justify-between gap-3 border-t pt-5">
        <p className="text-muted-foreground min-w-0 text-sm">
          {mode === "song"
            ? `${syl.length} syllables · about 0:30 · ACE-Step, then RVC`
            : `${notes.length} notes · ${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, "0")} · guide vocal, then RVC`}
        </p>
        <Button onClick={sing} disabled={!canSing}>
          {busy ? <Loader2Icon className="animate-spin" /> : null} Sing
        </Button>
      </div>

      {takes.length > 0 && (
        <section className="border-border space-y-1 border-t pt-5" aria-labelledby="sing-takes">
          <h2 id="sing-takes" className="font-heading text-base font-semibold tracking-tight">Takes</h2>
          <ul className="divide-border divide-y">
            {takes.map((t) => {
              const done = t.stage >= t.stages.length;
              return (
                <li key={t.id} className="flex items-center gap-3 py-2.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={!done}
                    aria-label={playing === t.id ? "Stop" : `Play take ${t.n}`}
                    onClick={() => void play(t.id, t.notes, t.shift, t.bpm)}
                  >
                    {!done ? <Loader2Icon className="animate-spin" /> : playing === t.id ? <SquareIcon /> : <PlayIcon />}
                  </Button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">Take {t.n}</span>
                      <span className="text-muted-foreground">
                        {t.voice.name} · {MODES.find((m) => m.id === t.mode)!.label.toLowerCase()}
                        {t.shift ? ` · ${t.shift > 0 ? "+" : ""}${t.shift} st` : ""}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "font-[family-name:var(--font-log)] text-xs",
                        done && t.check ? "text-warn" : "text-muted-foreground",
                      )}
                    >
                      {done ? (t.check ?? "Dry vocal and MIDI ready") : `${t.stages[t.stage]}…`}
                    </p>
                  </div>
                  {done && (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Keep"
                        onClick={() => setTakes((prev) => prev.map((x) => (x.id === t.id ? { ...x, starred: !x.starred } : x)))}
                      >
                        <StarIcon className={cn(t.starred && "fill-current")} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Download"
                        onClick={() => toast("Would save the dry vocal, the mix and the MIDI.")}
                      >
                        <DownloadIcon />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => toStudio(t)}>
                        Studio <ArrowUpRightIcon />
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
