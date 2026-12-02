/**
 * The recording coach, inside a trained voice: a guided session that gets
 * the takes a good singing voice needs, one exercise at a time.
 *
 * You see the line to sing on the roll, sing it, and get a report on the
 * take before you keep it: its level, the notes you hit, and how much of it
 * was actual singing. Kept takes go straight into the voice's training
 * clips. Beside it, the keyboard of what you have sung so far shows where the
 * range is thin. That per-note coverage is the thing the first real training
 * run lacked (mirli-voice-training/NOTES.md): 5.5 minutes of files, 142 s of
 * singing, almost none of it words up high.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { CoverageKeys, LevelMeter, Panel } from "@/components/coach/coach-visuals";
import { PitchRoll } from "@/components/coach/pitch-roll";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { api, errorMessage, type Voice } from "@/lib/api";
import { CoachEngine, clock, type RecordedTake } from "@/lib/coach-engine";
import { useCoachStore, useVoiceCoach } from "@/lib/coach-store";
import { formatDuration } from "@/lib/format";
import {
  AudioWaveformIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeadphonesIcon,
  MicIcon,
  PianoIcon,
  PlayIcon,
  RotateCcwIcon,
  SkipForwardIcon,
  SquareIcon,
} from "@/lib/icons";
import { qk, useSounds } from "@/lib/queries";
import { cn } from "@/lib/utils";
import {
  MIN_RANGE,
  VOICED_GOAL_S,
  buildSteps,
  coverage as sumCoverage,
  floatsToWav,
  foldSamples,
  noteName,
  reviewTake,
  takeIsUsable,
  thinBands,
  type TakeFlag,
} from "@/lib/vocal-coach";

type Mode = "idle" | "running" | "review" | "saving";

/** A note from E1 to C7, for the range pickers. */
const RANGE_NOTES = Array.from({ length: 61 }, (_, j) => 28 + j);

export function TakeCoach({
  voice,
  disabled,
  side,
}: {
  voice: Voice;
  /** Training is running: no recording until it is done. */
  disabled: boolean;
  /** More panels for the side column, under the coach's own. */
  side?: React.ReactNode;
}) {
  const qc = useQueryClient();
  const engine = useMemo(() => new CoachEngine(), []);
  useEffect(() => () => engine.close(), [engine]);
  const micOn = useSyncExternalStore(
    useCallback((fn) => engine.subscribe(fn), [engine]),
    () => engine.micOn,
  );

  const coach = useVoiceCoach(voice.id);
  const phones = useCoachStore((s) => s.phones);
  const setPhones = useCoachStore((s) => s.setPhones);
  const setRange = useCoachStore((s) => s.setRange);
  const keepTake = useCoachStore((s) => s.keep);
  const skipStep = useCoachStore((s) => s.skip);
  const prune = useCoachStore((s) => s.prune);

  // Forget kept takes whose clip was deleted from the voice.
  const sampleKey = (voice.samples ?? []).map((s) => s.id).join(",");
  useEffect(() => {
    prune(voice.id, new Set(sampleKey ? sampleKey.split(",") : []));
  }, [prune, voice.id, sampleKey]);

  const steps = useMemo(() => buildSteps(coach.low, coach.high), [coach.low, coach.high]);
  const firstOpen = steps.findIndex((s) => !coach.kept[s.id] && !coach.skipped.includes(s.id));
  const [idx, setIdx] = useState(Math.max(0, firstOpen));
  const step = steps[Math.min(idx, steps.length - 1)]!;
  const [mode, setMode] = useState<Mode>("idle");
  const [take, setTake] = useState<RecordedTake | null>(null);
  const [flags, setFlags] = useState<TakeFlag[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [backingId, setBackingId] = useState<string>("");
  const finding = useRef(false);

  const tracks = useSounds({ limit: 100, offset: 0 }, step.along === true);
  const singable = (tracks.data?.items ?? []).filter((s) => s.duration_s >= 20);
  const backing = singable.find((s) => s.id === backingId) ?? null;

  useEffect(() => {
    if (mode === "idle") engine.preview(step);
  }, [engine, step, mode, micOn]);

  const cov = useMemo(() => sumCoverage(Object.values(coach.kept)), [coach.kept]);
  const voiced = Object.values(coach.kept).reduce((n, t) => n + t.voiced, 0);
  const thin = thinBands(cov, coach.low, coach.high);
  const sections = useMemo(() => {
    const by = new Map<number, { name: string; items: { i: number; id: string; title: string }[] }>();
    steps.forEach((s, i) => {
      if (!by.has(s.section)) by.set(s.section, { name: s.sectionName, items: [] });
      by.get(s.section)!.items.push({ i, id: s.id, title: s.title });
    });
    return [...by.entries()];
  }, [steps]);

  const turnOnMic = async (deviceId?: string) => {
    try {
      await engine.startMic(deviceId);
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices(all.filter((d) => d.kind === "audioinput"));
      setStatus("Ready. Press Start, or Space.");
    } catch (err) {
      setStatus(`Couldn't open the mic: ${errorMessage(err)}`);
    }
  };

  const select = (i: number) => {
    if (mode === "running" || mode === "saving") return;
    engine.stopListening();
    setIdx(Math.max(0, Math.min(steps.length - 1, i)));
    setTake(null);
    setFlags([]);
    setMode("idle");
    setStatus(null);
  };

  const advance = () => {
    const next = steps.findIndex((s, i) => i > idx && !coach.kept[s.id] && !coach.skipped.includes(s.id));
    select(next >= 0 ? next : idx + 1);
  };

  const start = async () => {
    if (!micOn || disabled || mode === "running" || mode === "saving") return;
    if (step.along && !backing) {
      setStatus("Pick a track to sing along with first.");
      return;
    }
    engine.stopListening();
    setMode("running");
    setFlags([]);
    setStatus(step.path ? "Follow the line." : "Recording. Press Stop, or Space, when you're done.");
    const rec = await engine.record(step, { phones, backingUrl: backing?.file ?? null });
    if (!rec) {
      setMode("idle");
      return;
    }
    setTake(rec);
    setFlags(reviewTake(rec.stats, step));
    setMode("review");
    setStatus("Listen back if you like, then keep it or redo it.");
  };

  const keep = async () => {
    if (!take || mode !== "review") return;
    engine.stopListening();
    setMode("saving");
    const before = new Set((voice.samples ?? []).map((s) => s.id));
    try {
      const updated = await api.addTrainingClip(voice.id, { file: floatsToWav(take.data, take.sampleRate) });
      const added = (updated.samples ?? []).find((s) => !before.has(s.id));
      const prev = coach.kept[step.id];
      if (prev) await api.deleteVoiceSample(voice.id, prev.sampleId).catch(() => {});
      if (added) keepTake(voice.id, step.id, { ...take.stats, sampleId: added.id, peaks: foldSamples(take.data) });
      void qc.invalidateQueries({ queryKey: qk.trainedVoices });
      setTake(null);
      setStatus(`Kept: ${step.title}.`);
      setMode("idle");
      advance();
    } catch (err) {
      setMode("review");
      toast.error("Couldn't keep the take", { description: errorMessage(err) });
    }
  };

  const redo = () => {
    setTake(null);
    void start();
  };

  const skip = () => {
    if (mode === "running" || mode === "saving") return;
    skipStep(voice.id, step.id);
    advance();
  };

  const find = async (which: "low" | "high") => {
    if (!micOn || finding.current || mode === "running") return;
    finding.current = true;
    const m = await engine.find((n) =>
      setStatus(`Sing your ${which === "low" ? "lowest" : "highest"} comfortable note and hold it… ${n}`),
    );
    finding.current = false;
    if (m === null) {
      setStatus("Couldn't hear a steady note. Try again a little louder.");
      return;
    }
    setStatus(`Got ${noteName(m)}.`);
    if (which === "low") setRange(voice.id, m, Math.max(coach.high, m + MIN_RANGE));
    else setRange(voice.id, Math.min(coach.low, m - MIN_RANGE), m);
  };

  // Space starts or stops, Enter keeps, R redoes: hands stay off the mouse
  // while you sing.
  const keys = useRef({ start, keep, redo, mode, stop: () => engine.stop() });
  useEffect(() => {
    keys.current = { start, keep, redo, mode, stop: () => engine.stop() };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [role=combobox], [role=listbox]")) return;
      const k = keys.current;
      if (e.code === "Space") {
        e.preventDefault();
        if (k.mode === "running") k.stop();
        else if (k.mode === "idle") void k.start();
      } else if (e.key === "Enter" && k.mode === "review") {
        e.preventDefault();
        void k.keep();
      } else if ((e.key === "r" || e.key === "R") && k.mode === "review") {
        k.redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const kept = coach.kept[step.id];
  const usable = takeIsUsable(flags);
  const keptCount = steps.filter((s) => coach.kept[s.id]).length;

  return (
    <div className="grid min-w-0 gap-3 @4xl:grid-cols-[minmax(0,1fr)_19rem]">
      <Panel
        icon={AudioWaveformIcon}
        title={`${step.section}. ${step.sectionName} · ${idx + 1} of ${steps.length}`}
        trailing={
          <div className="flex items-center gap-1">
            <span className="readout text-muted-foreground mr-1">{keptCount} kept</span>
            <Button variant="ghost" size="icon-sm" aria-label="Previous exercise" onClick={() => select(idx - 1)} disabled={idx === 0}>
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Next exercise"
              onClick={() => select(idx + 1)}
              disabled={idx >= steps.length - 1}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        }
      >
        <PitchRoll engine={engine} low={coach.low} high={coach.high} className="h-60 @4xl:h-72" />

        <div className="grid gap-4 p-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
          <div className="min-w-0 space-y-2">
            <h3 className="font-heading flex items-center gap-2 text-xl font-semibold tracking-tight">
              {step.title}
              {kept && <CheckIcon className="text-ok size-5" aria-label="Kept" />}
            </h3>
            <p className="text-muted-foreground text-sm">{step.how}</p>
            {step.along && (
              <Select value={backingId} onValueChange={setBackingId}>
                <SelectTrigger className="w-full" aria-label="Track to sing along with">
                  <SelectValue placeholder={tracks.isLoading ? "Loading your library…" : "Pick a track from your library"} />
                </SelectTrigger>
                <SelectContent>
                  {singable.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                      <span className="text-muted-foreground ml-2 text-xs">{formatDuration(s.duration_s)}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {step.along && !phones && (
              <p className="text-warn text-xs">
                Without headphones the track bleeds into the take. Put them on, or separate the vocal out
                afterwards.
              </p>
            )}
          </div>
          {(step.lyrics || backing?.lyrics) && (
            <div className="bg-muted/50 max-h-40 overflow-y-auto rounded-lg p-3 text-sm leading-relaxed whitespace-pre-line">
              {backing?.lyrics ?? step.lyrics}
            </div>
          )}
        </div>

        <div className="border-border/60 flex flex-wrap items-center gap-2 border-t px-4 py-3">
          {mode === "running" ? (
            <Button onClick={() => engine.stop()}>
              <SquareIcon />
              {step.path ? "Stop" : "Stop recording"}
            </Button>
          ) : mode === "review" || mode === "saving" ? (
            <>
              <Button onClick={() => void keep()} disabled={!usable || mode === "saving"}>
                <CheckIcon />
                {mode === "saving" ? "Keeping…" : "Keep"}
                <Kbd className="ml-1">Enter</Kbd>
              </Button>
              <Button variant="outline" onClick={redo} disabled={mode === "saving"}>
                <RotateCcwIcon />
                Redo
                <Kbd className="ml-1">R</Kbd>
              </Button>
              <Button variant="outline" onClick={() => take && engine.listen(take)} disabled={mode === "saving"}>
                <PlayIcon />
                Listen
              </Button>
            </>
          ) : (
            !micOn ? (
              <Button onClick={() => void turnOnMic()} disabled={disabled}>
                <MicIcon />
                Turn on the mic
              </Button>
            ) : (
              <Button onClick={() => void start()} disabled={disabled}>
                <MicIcon />
                {kept ? "Record again" : "Start"}
                <Kbd className="ml-1">Space</Kbd>
              </Button>
            )
          )}
          <Button variant="ghost" onClick={skip} disabled={mode === "running" || mode === "saving"}>
            <SkipForwardIcon />
            Skip
          </Button>
          <p className="text-muted-foreground ml-auto min-w-0 text-xs" aria-live="polite">
            {disabled
              ? "Recording is paused while the voice trains."
              : !micOn
                ? "Headphones help: the guide never lands in the take."
                : (status ?? (kept ? `Kept ${clock(kept.seconds)}. Recording again replaces it.` : ""))}
          </p>
        </div>

        {flags.length > 0 && (
          <ul className="border-border/60 grid gap-1.5 border-t px-4 py-3 text-sm">
            {flags.map((f) => (
              <li key={f.text} className="flex items-start gap-2">
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    f.kind === "ok" ? "bg-ok" : f.kind === "warn" ? "bg-warn" : "bg-danger",
                  )}
                />
                {f.text}
              </li>
            ))}
            {!usable && <li className="text-danger text-xs">Redo this one: a clipped or empty take would teach the model the wrong thing.</li>}
          </ul>
        )}

        {/* The whole session, so you can see where you are and jump around. */}
        <div className="border-border/60 space-y-2 border-t px-4 py-3">
          {sections.map(([n, sec]) => {
            const done = sec.items.filter((s) => coach.kept[s.id]).length;
            return (
              <div key={n} className="flex min-w-0 items-start gap-3">
                <span className="label-caps text-muted-foreground w-24 shrink-0 pt-1">
                  {sec.name} <span className="tabular-nums">{done}/{sec.items.length}</span>
                </span>
                <div className="flex min-w-0 flex-wrap gap-1">
                  {sec.items.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => select(s.i)}
                      title={s.title}
                      aria-current={s.i === idx}
                      className={cn(
                        "border-border hover:border-border-strong flex h-6 min-w-6 items-center justify-center rounded-md border px-1.5 text-[11px] tabular-nums transition-colors",
                        coach.kept[s.id] && "bg-signal/25 border-signal/50",
                        coach.skipped.includes(s.id) && !coach.kept[s.id] && "opacity-50",
                        s.i === idx && "ring-foreground ring-2 ring-offset-1 ring-offset-card",
                      )}
                    >
                      {coach.kept[s.id] ? <CheckIcon className="size-3" /> : s.i + 1}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="flex min-w-0 flex-col gap-3">
        {disabled && side}
        <Panel
          icon={MicIcon}
          title="Mic"
          trailing={
            !micOn ? (
              <Button size="sm" onClick={() => void turnOnMic()}>
                Turn on
              </Button>
            ) : null
          }
          bodyClassName="space-y-3 p-3"
        >
          <LevelMeter engine={engine} />
          {micOn && devices.length > 1 && (
            <Select value={engine.deviceId ?? undefined} onValueChange={(id) => void turnOnMic(id)}>
              <SelectTrigger className="w-full" size="sm" aria-label="Microphone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {devices.map((d, i) => (
                  <SelectItem key={d.deviceId} value={d.deviceId}>
                    {d.label || `Microphone ${i + 1}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <div className="flex items-start justify-between gap-3">
            <div>
              <Label htmlFor="coach-phones" className="flex items-center gap-1.5">
                <HeadphonesIcon className="size-3.5" />
                Headphones on
              </Label>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {phones
                  ? "The guide plays quietly while you sing along."
                  : "The guide plays first, then you sing it back, so it never lands in the take."}
              </p>
            </div>
            <Switch id="coach-phones" checked={phones} onCheckedChange={setPhones} />
          </div>
          <p className="text-muted-foreground text-xs">
            Dry room, 15–20 cm from the mic. Peaks around −12 dB; never in the red.
          </p>
        </Panel>

        <Panel
          icon={AudioWaveformIcon}
          title="What you've sung"
          trailing={<span className="readout text-muted-foreground tabular-nums">{clock(voiced)} / {clock(VOICED_GOAL_S)}</span>}
          bodyClassName="space-y-2 p-3"
        >
          <CoverageKeys coverage={cov} low={coach.low} high={coach.high} marker={null} />
          <div className="bg-muted h-1.5 overflow-hidden rounded-full" aria-hidden="true">
            <div className="bg-signal h-full rounded-full" style={{ width: `${Math.min(100, (voiced / VOICED_GOAL_S) * 100)}%` }} />
          </div>
          <p className="text-muted-foreground text-xs">
            {voiced === 0
              ? "Seconds of actual singing per note, as the coach hears them. About 5 minutes of singing makes a voice that holds up."
              : thin.length
                ? `Thin so far: ${thin.join(", ")}. Sing more there, with words, at full voice.`
                : "Every part of your range has some singing. More words up high is never wasted."}
          </p>
        </Panel>

        <Panel icon={PianoIcon} title="Your range" bodyClassName="space-y-2 p-3">
          <div className="grid grid-cols-2 gap-2">
            {(["low", "high"] as const).map((which) => (
              <div key={which} className="space-y-1">
                <Label className="text-xs">{which === "low" ? "Lowest" : "Highest"}</Label>
                <div className="flex gap-1">
                  <Select
                    value={String(coach[which])}
                    onValueChange={(v) => {
                      const m = Number(v);
                      if (which === "low") setRange(voice.id, m, Math.max(coach.high, m + MIN_RANGE));
                      else setRange(voice.id, Math.min(coach.low, m - MIN_RANGE), m);
                    }}
                  >
                    <SelectTrigger size="sm" className="w-full" aria-label={`${which === "low" ? "Lowest" : "Highest"} note`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RANGE_NOTES.map((m) => (
                        <SelectItem key={m} value={String(m)}>
                          {noteName(m)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline" disabled={!micOn || mode === "running"} onClick={() => void find(which)}>
                    Find
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-muted-foreground text-xs">
            Find: hold your {"lowest or highest"} comfortable note for 3 seconds. The exercises are built from this range.
          </p>
        </Panel>


        {!disabled && side}
      </div>
    </div>
  );
}
