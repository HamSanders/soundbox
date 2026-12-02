/**
 * The recording booth: a guided session that gets the takes a good singing
 * voice needs, one exercise at a time.
 *
 * One surface carries the session: the pitch roll, with the line to sing,
 * your voice through it, and a keyboard edge lit by what you have sung so
 * far. The mic and your range are small controls on that surface rather
 * than panels beside it. Under it, the exercise in plain type, one round
 * record button, and the whole session as a thin timeline.
 *
 * Every take gets a report before you keep it (level, notes, how much was
 * singing), and kept takes go straight into the voice's training clips. The
 * per-note coverage is what the first real training run lacked
 * (mirli-voice-training/NOTES.md): 5.5 minutes of files, 142 s of singing,
 * almost none of it words up high.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { LevelMeter } from "@/components/coach/coach-visuals";
import { PitchRoll } from "@/components/coach/pitch-roll";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { api, errorMessage, type Voice } from "@/lib/api";
import { CoachEngine, clock, type RecordedTake } from "@/lib/coach-engine";
import { useCoachStore, useVoiceCoach } from "@/lib/coach-store";
import { formatDuration } from "@/lib/format";
import {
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
  type CoachStep,
  type TakeFlag,
} from "@/lib/vocal-coach";

type Mode = "idle" | "running" | "review" | "saving";

/** E1 to C7, for the range pickers. */
const RANGE_NOTES = Array.from({ length: 61 }, (_, j) => 28 + j);

export function TakeCoach({ voice, disabled }: { voice: Voice; disabled: boolean }) {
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

  const turnOnMic = async (deviceId?: string) => {
    try {
      await engine.startMic(deviceId);
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices(all.filter((d) => d.kind === "audioinput"));
      setStatus(null);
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
    if (disabled || mode === "running" || mode === "saving") return;
    if (!micOn) {
      await turnOnMic();
      return;
    }
    if (step.along && !backing) {
      setStatus("Pick a track to sing along with first.");
      return;
    }
    engine.stopListening();
    setMode("running");
    setFlags([]);
    setStatus(null);
    const rec = await engine.record(step, { phones, backingUrl: backing?.file ?? null });
    if (!rec) {
      setMode("idle");
      return;
    }
    setTake(rec);
    setFlags(reviewTake(rec.stats, step));
    setMode("review");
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
      setStatus(`Hold your ${which === "low" ? "lowest" : "highest"} comfortable note… ${n}`),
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
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, button, [role=combobox], [role=listbox]")) return;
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
  const lyrics = backing?.lyrics ?? step.lyrics;

  return (
    <div className="space-y-6">
      {/* The booth: the one surface. */}
      <div className="border-border bg-field relative overflow-hidden rounded-2xl border">
        <PitchRoll engine={engine} low={coach.low} high={coach.high} coverage={cov} className="h-[clamp(16rem,44vh,30rem)]" />

        {!micOn && !disabled && (
          <div className="bg-field/70 absolute inset-0 flex flex-col items-center justify-center gap-3 backdrop-blur-[2px]">
            <Button size="lg" onClick={() => void turnOnMic()}>
              <MicIcon />
              Turn on the mic
            </Button>
            <p className="text-muted-foreground max-w-xs text-center text-xs">
              Headphones help: the guide plays in your ears and never lands in the take.
            </p>
          </div>
        )}

        <div className="from-field via-field/80 absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-4 gap-y-2 bg-gradient-to-t to-transparent px-4 pt-8 pb-3 pl-14">
          <MicControl
            engine={engine}
            micOn={micOn}
            devices={devices}
            phones={phones}
            onPhones={setPhones}
            onDevice={(id) => void turnOnMic(id)}
          />
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className="readout text-muted-foreground hover:text-foreground flex items-center gap-1.5">
                <PianoIcon className="size-3.5" />
                {noteName(coach.low)}–{noteName(coach.high)}
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 space-y-3 p-3">
              <p className="text-sm font-medium">Your comfortable range</p>
              <div className="grid grid-cols-2 gap-2">
                {(["low", "high"] as const).map((which) => (
                  <div key={which} className="space-y-1">
                    <Label className="text-xs">{which === "low" ? "Lowest" : "Highest"}</Label>
                    <Select
                      value={String(coach[which])}
                      onValueChange={(v) => {
                        const m = Number(v);
                        if (which === "low") setRange(voice.id, m, Math.max(coach.high, m + MIN_RANGE));
                        else setRange(voice.id, Math.min(coach.low, m - MIN_RANGE), m);
                      }}
                    >
                      <SelectTrigger size="sm" className="w-full" aria-label={which === "low" ? "Lowest note" : "Highest note"}>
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
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      disabled={!micOn || mode === "running"}
                      onClick={() => void find(which)}
                    >
                      Sing to find it
                    </Button>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground text-xs">
                Hold your lowest or highest comfortable note for 3 seconds. Every exercise is built from this range.
              </p>
            </PopoverContent>
          </Popover>
          <span className="readout text-muted-foreground ml-auto text-right">
            <span className="text-foreground tabular-nums">{clock(voiced)}</span> of {clock(VOICED_GOAL_S)} sung
            {voiced > 0 && thin.length > 0 && <span className="hidden @3xl:inline"> · thin: {thin.join(", ")}</span>}
          </span>
        </div>
      </div>

      {/* The exercise, and what to do about it. */}
      <div className="grid items-start gap-x-10 gap-y-5 @3xl:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0 space-y-3">
          <p className="label-caps text-muted-foreground">
            {step.sectionName} · {idx + 1} of {steps.length}
            {kept && <span className="text-ok"> · kept {clock(kept.seconds)}</span>}
          </p>
          <h2 className="font-heading text-3xl leading-tight font-semibold tracking-tight">{step.title}</h2>
          <p className="text-muted-foreground max-w-prose">{step.how}</p>
          {step.along && (
            <div className="max-w-md space-y-1.5">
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
              {!phones && <p className="text-warn text-xs">Without headphones the track bleeds into the take.</p>}
            </div>
          )}
          {lyrics && (
            <p className="border-signal/60 max-h-44 max-w-prose overflow-y-auto border-l-2 py-1 pl-4 text-[15px] leading-relaxed whitespace-pre-line">
              {lyrics}
            </p>
          )}
          {flags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5 pt-1">
              {flags.map((f) => (
                <li
                  key={f.text}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs",
                    f.kind === "ok" ? "bg-ok/10" : f.kind === "warn" ? "bg-warn/15" : "bg-danger/15",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      f.kind === "ok" ? "bg-ok" : f.kind === "warn" ? "bg-warn" : "bg-danger",
                    )}
                  />
                  {f.text}
                </li>
              ))}
            </ul>
          )}
          {!usable && flags.length > 0 && (
            <p className="text-danger text-xs">Redo this one: a clipped or empty take would teach the model the wrong thing.</p>
          )}
        </div>

        <Transport
          mode={mode}
          kept={Boolean(kept)}
          free={!step.path}
          disabled={disabled}
          usable={usable}
          status={disabled ? "Paused while the voice trains." : status}
          onStart={() => void start()}
          onStop={() => engine.stop()}
          onKeep={() => void keep()}
          onRedo={redo}
          onListen={() => take && engine.listen(take)}
          onSkip={skip}
          onPrev={() => select(idx - 1)}
          onNext={() => select(idx + 1)}
          atStart={idx === 0}
          atEnd={idx >= steps.length - 1}
        />
      </div>

      <SessionLine steps={steps} current={idx} kept={coach.kept} skipped={coach.skipped} onSelect={select} />
    </div>
  );
}

/** The record button, and what changes around it as a take goes. */
function Transport(p: {
  mode: Mode;
  kept: boolean;
  free: boolean;
  disabled: boolean;
  usable: boolean;
  status: string | null;
  onStart: () => void;
  onStop: () => void;
  onKeep: () => void;
  onRedo: () => void;
  onListen: () => void;
  onSkip: () => void;
  onPrev: () => void;
  onNext: () => void;
  atStart: boolean;
  atEnd: boolean;
}) {
  const reviewing = p.mode === "review" || p.mode === "saving";
  return (
    <div className="flex flex-col items-center gap-3 @3xl:min-w-64">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" aria-label="Previous exercise" onClick={p.onPrev} disabled={p.atStart || p.mode === "running"}>
          <ChevronLeftIcon />
        </Button>
        {reviewing ? (
          <Button size="icon" className="size-11 rounded-full" variant="outline" aria-label="Redo" onClick={p.onRedo} disabled={p.mode === "saving"}>
            <RotateCcwIcon />
          </Button>
        ) : null}
        <button
          type="button"
          onClick={p.mode === "running" ? p.onStop : reviewing ? p.onKeep : p.onStart}
          disabled={p.disabled || (reviewing && (!p.usable || p.mode === "saving"))}
          aria-label={p.mode === "running" ? "Stop" : reviewing ? "Keep this take" : p.kept ? "Record again" : "Record"}
          className={cn(
            "focus-visible:ring-ring flex size-20 items-center justify-center rounded-full shadow-sm transition-[transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-95 disabled:opacity-40",
            p.mode === "running" ? "bg-foreground text-background" : reviewing ? "bg-ok text-background" : "bg-signal text-black",
          )}
        >
          {p.mode === "running" ? (
            <SquareIcon className="size-7" />
          ) : reviewing ? (
            <CheckIcon className="size-8" />
          ) : (
            <span className="size-7 rounded-full bg-current" />
          )}
        </button>
        {reviewing ? (
          <Button size="icon" className="size-11 rounded-full" variant="outline" aria-label="Listen back" onClick={p.onListen} disabled={p.mode === "saving"}>
            <PlayIcon />
          </Button>
        ) : null}
        <Button variant="ghost" size="icon" aria-label="Next exercise" onClick={p.onNext} disabled={p.atEnd || p.mode === "running"}>
          <ChevronRightIcon />
        </Button>
      </div>
      <p className="text-muted-foreground min-h-5 text-center text-xs" aria-live="polite">
        {p.status ??
          (p.mode === "running"
            ? p.free
              ? "Recording. Space to stop."
              : "Follow the line."
            : reviewing
              ? p.mode === "saving"
                ? "Keeping…"
                : "Keep it, redo it, or listen back."
              : p.kept
                ? "Kept. Record again to replace it."
                : "Ready when you are.")}
      </p>
      <div className="text-muted-foreground flex items-center gap-3 text-xs">
        {reviewing ? (
          <>
            <span className="flex items-center gap-1">
              <Kbd>Enter</Kbd> keep
            </span>
            <span className="flex items-center gap-1">
              <Kbd>R</Kbd> redo
            </span>
          </>
        ) : (
          <span className="flex items-center gap-1">
            <Kbd>Space</Kbd> {p.mode === "running" ? "stop" : "record"}
          </span>
        )}
        <button
          type="button"
          onClick={p.onSkip}
          disabled={p.mode === "running" || p.mode === "saving"}
          className="hover:text-foreground flex items-center gap-1 disabled:opacity-40"
        >
          <SkipForwardIcon className="size-3.5" />
          Skip
        </button>
      </div>
    </div>
  );
}

/** The mic as one line on the booth: its level, and a menu for the rest. */
function MicControl({
  engine,
  micOn,
  devices,
  phones,
  onPhones,
  onDevice,
}: {
  engine: CoachEngine;
  micOn: boolean;
  devices: MediaDeviceInfo[];
  phones: boolean;
  onPhones: (on: boolean) => void;
  onDevice: (id: string) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="text-muted-foreground hover:text-foreground flex w-56 items-center gap-2" aria-label="Microphone settings">
          {phones ? <HeadphonesIcon className="size-3.5 shrink-0" /> : <MicIcon className="size-3.5 shrink-0" />}
          <LevelMeter engine={engine} className="flex-1" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 space-y-3 p-3">
        {micOn && devices.length > 1 && (
          <Select value={engine.deviceId ?? undefined} onValueChange={onDevice}>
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
            <Label htmlFor="coach-phones">Headphones on</Label>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {phones
                ? "The guide plays quietly while you sing along."
                : "The guide plays first, then you sing it back, so it never lands in the take."}
            </p>
          </div>
          <Switch id="coach-phones" checked={phones} onCheckedChange={onPhones} />
        </div>
        <p className="text-muted-foreground text-xs">
          A dry room, 15–20 cm from the mic. Peaks around −12 dB, never in the red. Echo cancelling, noise
          suppression and auto gain are off: the model would learn them as your voice.
        </p>
      </PopoverContent>
    </Popover>
  );
}

/** The whole session as one thin line: a tick per exercise, grouped by
 *  section, lit when kept. Click to jump. */
function SessionLine({
  steps,
  current,
  kept,
  skipped,
  onSelect,
}: {
  steps: CoachStep[];
  current: number;
  kept: Record<string, unknown>;
  skipped: string[];
  onSelect: (i: number) => void;
}) {
  const groups: { name: string; items: { s: CoachStep; i: number }[] }[] = [];
  steps.forEach((s, i) => {
    const last = groups[groups.length - 1];
    if (last && last.name === s.sectionName) last.items.push({ s, i });
    else groups.push({ name: s.sectionName, items: [{ s, i }] });
  });
  return (
    <nav aria-label="Session" className="flex gap-3 overflow-x-auto pb-1">
      {groups.map((g) => {
        const done = g.items.filter(({ s }) => kept[s.id]).length;
        return (
          <div key={g.name} className="min-w-20 space-y-1.5" style={{ flex: `${g.items.length} 1 0` }}>
            <div className="flex h-5 items-end gap-0.5">
              {g.items.map(({ s, i }) => (
                <button
                  key={s.id}
                  type="button"
                  title={s.title}
                  aria-label={s.title}
                  aria-current={i === current ? "step" : undefined}
                  onClick={() => onSelect(i)}
                  className={cn(
                    "h-2 min-w-1.5 flex-1 rounded-full transition-all hover:h-3",
                    kept[s.id] ? "bg-signal" : skipped.includes(s.id) ? "bg-muted/50" : "bg-muted-foreground/30",
                    i === current && (kept[s.id] ? "h-4" : "bg-foreground h-4"),
                  )}
                />
              ))}
            </div>
            <p className="label-caps text-muted-foreground truncate">
              {g.name} <span className="tabular-nums">{done}/{g.items.length}</span>
            </p>
          </div>
        );
      })}
    </nav>
  );
}
