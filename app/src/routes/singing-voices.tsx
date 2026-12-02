/**
 * Singing voices: record, train and sing in a model of your own voice.
 *
 * A trained voice is a saved Voice of kind "trained" (an RVC model, not a
 * reference clip), so it never appears where a script is read. The page is a
 * workspace for one voice at a time:
 *
 * - the **coach** (components/coach/take-coach.tsx): a guided recording
 *   session with a live pitch roll that checks every take and shows which
 *   notes still need singing;
 * - the **train** panel: length, the run as a grid of epochs, cancel;
 * - the **takes**: every clip the voice trains on, coached or uploaded.
 *
 * Then "Sing a vocal in it" hands the voice to Convert vocals. Measurements
 * and sources: docs/singing-voice-training.md.
 */

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { DatasetStrip, EpochGrid, Panel } from "@/components/coach/coach-visuals";
import { TakeCoach } from "@/components/coach/take-coach";
import { FolderPickerDialog } from "@/components/folder-picker";
import { PeakGlyph } from "@/components/peak-glyph";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel, formatClock, isReady } from "@/components/voice-shared";
import { useJobStream } from "@/hooks/use-job-stream";
import { api, errorMessage, type Voice } from "@/lib/api";
import { AUDIO_ACCEPT, toWav } from "@/lib/audio-file";
import { useVoiceCoach } from "@/lib/coach-store";
import { useConvertPrefs } from "@/lib/convert-store";
import {
  ArrowRightIcon,
  AudioLinesIcon,
  CheckIcon,
  CpuIcon,
  DownloadIcon,
  FolderOpenIcon,
  ListMusicIcon,
  MicIcon,
  PlayIcon,
  PlusIcon,
  SparklesIcon,
  SquareIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "@/lib/icons";
import {
  qk,
  useCancelJob,
  useCapabilities,
  useCreateTrainedVoice,
  useInstallTrainer,
  useModelAction,
  useModels,
  useTrainedVoices,
  useTrainerStatus,
  useTrainVoice,
} from "@/lib/queries";
import { cn } from "@/lib/utils";
import { buildSteps, noteName } from "@/lib/vocal-coach";
import { hzToMidi } from "@/lib/pitch";

/** The model a trained voice converts through. */
const RVC_MODEL = "audiocpp-rvc";
const MIN_S = 60;
const GOOD_S = 10 * 60;

const LENGTHS = [
  { epochs: 100, label: "Quick" },
  { epochs: 200, label: "Standard" },
  { epochs: 400, label: "Thorough" },
];

function minutes(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const m = seconds / 60;
  return `${m < 10 ? m.toFixed(1) : Math.round(m)} min`;
}

function clipSeconds(voice: Voice): number {
  return (voice.samples ?? []).reduce((n, s) => n + (s.duration_s ?? 0), 0);
}

/** About 20 minutes for 7 minutes of audio at 200 epochs on an RTX 5080,
 *  plus the trainer's start-up (docs/singing-voice-training.md). */
function estimateMinutes(seconds: number, epochs: number): number {
  return Math.max(2, Math.round((seconds / 420) * (epochs / 200) * 20 + 2));
}

function StatusDot({ voice }: { voice: Voice }) {
  const status = voice.trained?.status ?? "draft";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-2 shrink-0 rounded-full",
        status === "ready" ? "bg-ok" : status === "training" ? "bg-signal animate-pulse" : "bg-muted-foreground/40",
      )}
    />
  );
}

const STATUS_LABEL = { ready: "Ready", training: "Training", draft: "Draft", failed: "Draft" } as const;

export function SingingVoicesPage() {
  const voices = useTrainedVoices();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const list = voices.data ?? [];
  const selected = list.find((v) => v.id === selectedId) ?? list[0] ?? null;

  return (
    <div className="@container space-y-3 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Singing voices</h1>
          <p className="text-muted-foreground text-sm">
            Record with the coach, train on your GPU, then sing any vocal in your own voice.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SetupChips />
          <Button onClick={() => setCreating(true)} disabled={creating}>
            <PlusIcon />
            New voice
          </Button>
        </div>
      </div>

      {creating && (
        <NewVoiceForm
          onCancel={() => setCreating(false)}
          onCreated={(voice) => {
            setCreating(false);
            setSelectedId(voice.id);
          }}
        />
      )}

      {voices.isError && <ErrorPanel title="Could not load your singing voices" error={voices.error} />}
      {voices.isLoading && <Skeleton className="h-96 w-full" />}
      {voices.data && list.length === 0 && !creating && <Intro onStart={() => setCreating(true)} />}

      {selected && (
        <VoiceWorkspace
          key={selected.id}
          voice={selected}
          tabs={<VoiceTabs voices={list} selectedId={selected.id} onSelect={setSelectedId} />}
        />
      )}
    </div>
  );
}

/** The voices, as compact tabs in the workspace's header strip. */
function VoiceTabs({
  voices,
  selectedId,
  onSelect,
}: {
  voices: Voice[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex min-w-0 gap-1.5 overflow-x-auto" role="tablist" aria-label="Singing voices">
      {voices.map((voice) => {
        const on = voice.id === selectedId;
        return (
          <button
            key={voice.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onSelect(voice.id)}
            className={cn(
              "hover:bg-muted/60 flex shrink-0 items-center gap-2 rounded-lg py-1 pr-2.5 pl-1 text-left transition-colors",
              on && "bg-muted",
            )}
          >
            <span
              className={cn(
                "font-display flex size-8 items-center justify-center rounded-md text-sm font-extrabold uppercase",
                on ? "bg-foreground text-background" : "bg-muted",
              )}
            >
              {voice.name.slice(0, 1)}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium whitespace-nowrap">
                {voice.name}
                <StatusDot voice={voice} />
              </span>
              <span className="readout text-muted-foreground block whitespace-nowrap">
                {STATUS_LABEL[voice.trained?.status ?? "draft"]} · {minutes(clipSeconds(voice))}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- setup */

/** What has to be on this computer, as two chips: a green dot when it is
 *  there, the install itself when it is not. */
function SetupChips() {
  return (
    <>
      <TrainerChip />
      <ConversionChip />
    </>
  );
}

function Chip({ ok, children, title }: { ok: boolean; children: React.ReactNode; title?: string }) {
  return (
    <span title={title} className="border-border bg-card readout flex h-8 items-center gap-1.5 rounded-md border px-2.5 whitespace-nowrap">
      <span className={cn("size-1.5 shrink-0 rounded-full", ok ? "bg-ok" : "bg-warn")} aria-hidden="true" />
      {children}
    </span>
  );
}

/** The trainer's Python environment, about 7 GB: ready, installing, or offered. */
function TrainerChip() {
  const qc = useQueryClient();
  const status = useTrainerStatus();
  const install = useInstallTrainer();
  const caps = useCapabilities();
  const [jobId, setJobId] = useState<string | null>(null);
  const watching = jobId ?? status.data?.install_job_id ?? null;
  const { job } = useJobStream(watching);
  const done = job?.status === "done";
  useEffect(() => {
    if (done) void qc.invalidateQueries({ queryKey: qk.trainer });
  }, [done, qc]);
  const failed = job?.status === "error" ? (job.error ?? "") : null;
  useEffect(() => {
    if (failed !== null) toast.error("The trainer did not install", { description: failed || undefined });
  }, [failed]);

  if (!status.data) return null;
  if (status.data.installed || done) return <Chip ok>Trainer ready</Chip>;
  if (status.data.problem) {
    return (
      <Chip ok={false} title={status.data.problem}>
        Trainer unavailable
      </Chip>
    );
  }
  const running = job && (job.status === "queued" || job.status === "running");
  if (running) {
    return (
      <Chip ok={false} title={job.message ?? undefined}>
        Installing trainer
        <span className="bg-muted relative h-1 w-16 overflow-hidden rounded-full">
          <span className="bg-signal absolute inset-y-0 left-0" style={{ width: `${Math.round(job.progress * 100)}%` }} />
        </span>
      </Chip>
    );
  }
  return (
    <Button
      variant="outline"
      onClick={() => install.mutate(undefined, { onSuccess: (ref) => setJobId(ref.job_id) })}
      disabled={install.isPending || caps.data?.downloads === false}
      title="Training runs on this computer's NVIDIA GPU in its own Python environment, with PyTorch and the pretrained weights. You can record while it installs."
    >
      <DownloadIcon />
      Install the trainer · 7 GB
    </Button>
  );
}

/** A trained voice converts through the RVC model (1.3 GB), which holds the
 *  shared content and pitch networks. */
function ConversionChip() {
  const models = useModels();
  const action = useModelAction();
  const rvc = models.data?.find((m) => m.id === RVC_MODEL);
  if (!models.data) return null;
  if (rvc && isReady(rvc)) return <Chip ok>RVC ready</Chip>;
  if (rvc?.status === "downloading") return <Chip ok={false}>RVC downloading</Chip>;
  if (rvc?.status === "not_installed") {
    return (
      <Button variant="outline" onClick={() => action.download.mutate(rvc.id)} disabled={action.download.isPending}>
        <DownloadIcon />
        Get RVC · 1.3 GB
      </Button>
    );
  }
  return (
    <Button variant="outline" asChild>
      <Link to="/models">RVC in Models</Link>
    </Button>
  );
}

/* ---------------------------------------------------------------- intro */

/** Before there is a voice: what the three steps are, and the way in. */
function Intro({ onStart }: { onStart: () => void }) {
  const steps = [
    { icon: MicIcon, title: "Record", body: "The coach runs slides, scales, held notes and songs on a live pitch roll, and checks every take." },
    { icon: CpuIcon, title: "Train", body: "About 20 minutes on your NVIDIA GPU for 7 minutes of singing. Nothing leaves this computer." },
    { icon: SparklesIcon, title: "Sing", body: "Pick the voice in Convert vocals and any vocal comes back in it, moved into your range." },
  ];
  return (
    <section className="border-border bg-card relative overflow-hidden rounded-xl border p-6">
      <div className="grid gap-4 @3xl:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="readout text-muted-foreground">0{i + 1}</span>
              <s.icon className="text-signal size-4" />
              <h2 className="font-heading font-semibold">{s.title}</h2>
            </div>
            <p className="text-muted-foreground text-sm">{s.body}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button onClick={onStart}>
          <PlusIcon />
          Make your first singing voice
        </Button>
        <span className="text-muted-foreground text-xs">Plan on 20–30 minutes of singing, with headphones and a quiet room.</span>
      </div>
    </section>
  );
}

function NewVoiceForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: (v: Voice) => void }) {
  const create = useCreateTrainedVoice();
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const can = name.trim().length > 0 && consent && !create.isPending;
  return (
    <Panel icon={PlusIcon} title="New singing voice" bodyClassName="grid gap-4 p-4 md:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="singing-name">Name</Label>
        <Input id="singing-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. My voice" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="singing-notes">Notes</Label>
        <Input
          id="singing-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="optional: range, style, where it was recorded"
        />
      </div>
      <label className="flex items-start gap-2.5 text-sm md:col-span-2">
        <input
          type="checkbox"
          className="accent-primary mt-0.5 size-4 shrink-0"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <span>
          This is my own voice, or the singer has agreed to me training a model of it.{" "}
          <span className="text-muted-foreground">
            Training uses a lot of someone&apos;s singing, and the licences behind it do not ask for consent,
            so getting it is on you.{" "}
            <a className="underline underline-offset-2" href="https://mirli.app/docs/voice-lab-consent/" target="_blank" rel="noreferrer">
              About consent
            </a>
          </span>
        </span>
      </label>
      <div className="flex justify-end gap-2 md:col-span-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          disabled={!can}
          onClick={() => create.mutate({ name: name.trim(), notes: notes.trim() || null, consent: true }, { onSuccess: onCreated })}
        >
          {create.isPending ? "Creating…" : "Create voice"}
        </Button>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------ workspace */

function VoiceWorkspace({ voice, tabs }: { voice: Voice; tabs: React.ReactNode }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const setVoiceKey = useConvertPrefs((s) => s.setVoiceKey);
  const setAutoOctave = useConvertPrefs((s) => s.setAutoOctave);
  const coach = useVoiceCoach(voice.id);
  const [jobId, setJobId] = useState<string | null>(null);
  const { job } = useJobStream(jobId);
  const info = voice.trained;
  const training =
    info?.status === "training" || (job !== null && (job.status === "queued" || job.status === "running"));
  const total = clipSeconds(voice);
  const voiced = Object.values(coach.kept).reduce((n, t) => n + t.voiced, 0);
  const ready = info?.status === "ready" && !training;

  const finishedAs = job && ["done", "error", "cancelled"].includes(job.status) ? job.status : null;
  useEffect(() => {
    if (!finishedAs) return;
    void qc.invalidateQueries({ queryKey: qk.trainedVoices });
    if (finishedAs === "done") toast.success(`“${voice.name}” is trained`);
    // Once per run: keyed on the job, not on the voice's name changing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedAs, jobId]);

  // The key is convert-voices.ts's own (`trained:<id>`), so the page opens
  // with this voice picked and its octave matched.
  const singInIt = () => {
    setVoiceKey(`trained:${voice.id}`);
    setAutoOctave(true);
    void navigate("/voice/convert");
  };

  const byClip = new Map(Object.entries(coach.kept).map(([stepId, t]) => [t.sampleId, { stepId, ...t }]));
  const strip = (voice.samples ?? []).map((s) => ({
    id: s.id,
    seconds: s.duration_s ?? 0,
    voiced: byClip.get(s.id)?.voiced ?? null,
  }));

  return (
    <div className="space-y-3">
      {/* The voice at a glance: its data, its state, the one thing to do next. */}
      <section className="border-border bg-card grid items-center gap-x-5 gap-y-3 rounded-xl border p-2 @3xl:grid-cols-[auto_minmax(0,1fr)_auto]">
        {tabs}
        <div className="min-w-0 space-y-0.5 px-1">
          <DatasetStrip takes={strip} goalS={GOOD_S} minS={MIN_S} />
          <p className="readout text-muted-foreground">
            {(voice.samples ?? []).length} takes · {minutes(total)}
            {voiced > 0 ? ` · ${minutes(voiced)} sung` : ""}
            {info?.f0_median_hz ? ` · centre ${noteName(hzToMidi(info.f0_median_hz))}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2 px-1">
          {ready ? (
            <Button onClick={singInIt}>
              Sing a vocal in it
              <ArrowRightIcon />
            </Button>
          ) : training ? (
            <TrainingBadge message={job?.message ?? null} progress={job?.progress ?? 0} />
          ) : (
            <span className="readout text-muted-foreground">
              {total < MIN_S ? `${minutes(MIN_S - total)} to go` : "Ready to train"}
            </span>
          )}
        </div>
      </section>
      {info?.last_error && !training && <p className="text-destructive text-sm">{info.last_error}</p>}

      <TakeCoach
        voice={voice}
        disabled={training}
        side={<TrainPanel voice={voice} jobId={jobId} training={training} onStarted={setJobId} />}
      />

      <TakesPanel voice={voice} training={training} />
    </div>
  );
}

/** Training, in the header strip: where it is, so it shows from anywhere on
 *  the page. */
function TrainingBadge({ message, progress }: { message: string | null; progress: number }) {
  const epoch = /epoch (\d+) of (\d+)/.exec(message ?? "");
  return (
    <div className="w-44 space-y-1" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <span className="readout text-signal">{epoch ? `Epoch ${epoch[1]}/${epoch[2]}` : STAGES[stageOf(message)]}</span>
        <span className="readout text-muted-foreground tabular-nums">{Math.round(progress * 100)}%</span>
      </div>
      <div className="bg-muted h-1.5 overflow-hidden rounded-full">
        <div className="bg-signal h-full rounded-full transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
    </div>
  );
}

/** Which of the trainer's four stages a progress message is in. */
const STAGES = ["Slice", "Features", "Train", "Save"];
function stageOf(message: string | null | undefined): number {
  if (!message) return 0;
  if (/epoch/i.test(message)) return 2;
  if (/pitch|feature/i.test(message)) return 1;
  if (/sav|index|done/i.test(message)) return 3;
  return 0;
}

function TrainPanel({
  voice,
  jobId,
  training,
  onStarted,
}: {
  voice: Voice;
  jobId: string | null;
  training: boolean;
  onStarted: (id: string) => void;
}) {
  const caps = useCapabilities();
  const trainer = useTrainerStatus();
  const train = useTrainVoice();
  const cancel = useCancelJob();
  const { job } = useJobStream(jobId);
  const [epochs, setEpochs] = useState(200);
  const total = clipSeconds(voice);
  const info = voice.trained;
  const canTrain = !training && total >= MIN_S && trainer.data?.installed === true && caps.data?.local_models !== false;
  const epochMatch = /epoch (\d+) of (\d+)/.exec(job?.message ?? "");
  const runEpochs = epochMatch ? Number(epochMatch[2]) : epochs;
  const doneEpochs = epochMatch ? Number(epochMatch[1]) : 0;
  const stage = stageOf(job?.message);

  return (
    <Panel
      icon={CpuIcon}
      title={info?.status === "ready" ? "Retrain" : "Train"}
      trailing={
        training && job ? (
          <Button variant="ghost" size="sm" onClick={() => cancel.mutate(job.id)} disabled={cancel.isPending}>
            <XIcon />
            Cancel
          </Button>
        ) : null
      }
      bodyClassName="space-y-3 p-3"
    >
      {training ? (
        <>
          <ol className="grid grid-cols-4 gap-1">
            {STAGES.map((s, i) => (
              <li key={s} className="space-y-1">
                <div className={cn("h-1 rounded-full", i < stage ? "bg-signal" : i === stage ? "bg-signal/60 animate-pulse" : "bg-muted")} />
                <span className={cn("readout", i <= stage ? "text-foreground" : "text-muted-foreground")}>{s}</span>
              </li>
            ))}
          </ol>
          <EpochGrid epochs={runEpochs} done={doneEpochs} />
          <p className="text-muted-foreground text-xs">
            {job?.message || "Starting"}. Mirli&apos;s other generations wait until it finishes.
          </p>
        </>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Training length">
            {LENGTHS.map((l) => (
              <button
                key={l.epochs}
                type="button"
                role="radio"
                aria-checked={epochs === l.epochs}
                onClick={() => setEpochs(l.epochs)}
                className={cn(
                  "border-border hover:border-border-strong rounded-md border px-2 py-1.5 text-left transition-colors",
                  epochs === l.epochs && "border-foreground bg-muted/60",
                )}
              >
                <span className="block text-sm font-medium">{l.label}</span>
                <span className="readout text-muted-foreground">{l.epochs} epochs</span>
              </button>
            ))}
          </div>
          <Button
            className="w-full"
            disabled={!canTrain || train.isPending}
            onClick={() => train.mutate({ voiceId: voice.id, epochs }, { onSuccess: (ref) => onStarted(ref.job_id) })}
          >
            {info?.status === "ready" ? "Retrain voice" : "Train voice"}
          </Button>
          <p className="text-muted-foreground text-xs">
            {total < MIN_S
              ? `Record at least ${minutes(MIN_S - total)} more to train. About 10 minutes sounds much better.`
              : trainer.data?.installed === false
                ? "Install the trainer first (top right)."
                : `About ${estimateMinutes(total, epochs)} minutes on a fast GPU.`}
          </p>
        </>
      )}
    </Panel>
  );
}

/** Every clip the voice trains on: coached takes with their envelope and
 *  exercise, uploads and folders as they came. */
function TakesPanel({ voice, training }: { voice: Voice; training: boolean }) {
  const qc = useQueryClient();
  const caps = useCapabilities();
  const coach = useVoiceCoach(voice.id);
  const [busy, setBusy] = useState<string | null>(null);
  const [folderOpen, setFolderOpen] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const steps = buildSteps(coach.low, coach.high);
  const byClip = new Map(Object.entries(coach.kept).map(([stepId, t]) => [t.sampleId, { stepId, ...t }]));
  const samples = voice.samples ?? [];

  const withBusy = async (label: string, work: () => Promise<void>) => {
    setBusy(label);
    try {
      await work();
    } catch (err) {
      toast.error(`${label} failed`, { description: errorMessage(err) });
    } finally {
      setBusy(null);
      void qc.invalidateQueries({ queryKey: qk.trainedVoices });
    }
  };

  return (
    <Panel
      icon={ListMusicIcon}
      title={`Takes · ${samples.length} · ${minutes(clipSeconds(voice))}`}
      trailing={
        <div className="flex items-center gap-1">
          {busy && <span className="readout text-muted-foreground mr-1">{busy}…</span>}
          <input
            ref={fileInput}
            type="file"
            multiple
            accept={AUDIO_ACCEPT}
            className="hidden"
            onChange={(e) => {
              const files = e.target.files;
              if (files?.length) {
                const list = Array.from(files);
                void withBusy("Adding clips", async () => {
                  for (const file of list) await api.addTrainingClip(voice.id, { file: await toWav(file, file.name) });
                });
              }
              e.target.value = "";
            }}
          />
          <Button variant="ghost" size="sm" disabled={training || busy !== null} onClick={() => fileInput.current?.click()}>
            <UploadIcon />
            Upload
          </Button>
          {caps.data?.filesystem !== false && (
            <Button variant="ghost" size="sm" disabled={training || busy !== null} onClick={() => setFolderOpen(true)}>
              <FolderOpenIcon />
              Folder
            </Button>
          )}
        </div>
      }
    >
      {samples.length === 0 ? (
        <p className="text-muted-foreground p-4 text-sm">
          No takes yet. Record with the coach above, or upload takes you already have: dry, solo singing, no
          backing track, reverb or harmonies.
        </p>
      ) : (
        <ul className="divide-border/60 grid divide-y @3xl:grid-cols-2 @3xl:divide-y-0">
          {samples.map((clip, i) => {
            const coached = byClip.get(clip.id);
            const step = coached ? steps.find((s) => s.id === coached.stepId) : null;
            const pct = coached ? Math.round((coached.voiced / Math.max(0.1, coached.seconds)) * 100) : null;
            return (
              <li key={clip.id} className="hover:bg-muted/40 flex min-w-0 items-center gap-3 px-3 py-2">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={playing === clip.id ? "Stop" : `Play take ${i + 1}`}
                  disabled={!clip.file}
                  onClick={() => setPlaying(playing === clip.id ? null : clip.id)}
                >
                  {playing === clip.id ? <SquareIcon /> : <PlayIcon />}
                </Button>
                {playing === clip.id && clip.file && (
                  <audio src={clip.file} autoPlay onEnded={() => setPlaying(null)} className="hidden" />
                )}
                <span className="text-muted-foreground flex w-24 shrink-0 justify-center">
                  {coached?.peaks ? <PeakGlyph peaks={coached.peaks} bars={20} className="h-6" /> : <AudioLinesIcon className="size-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{step?.title ?? `Take ${i + 1}`}</span>
                  <span className="readout text-muted-foreground">
                    {clip.duration_s === null ? "?" : formatClock(Math.round(clip.duration_s))}
                    {pct !== null ? ` · ${pct}% sung` : " · uploaded"}
                  </span>
                </span>
                {coached && <CheckIcon className="text-ok size-4 shrink-0" aria-label="Coached take" />}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove take ${i + 1}`}
                  disabled={training || busy !== null}
                  onClick={() => void withBusy("Removing", () => api.deleteVoiceSample(voice.id, clip.id).then(() => {}))}
                >
                  <Trash2Icon />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <FolderPickerDialog
        open={folderOpen}
        onOpenChange={setFolderOpen}
        initialPath=""
        title="Add a folder of takes"
        description="Every .wav in the folder is added as a training clip, in name order."
        onSelect={(path) => {
          setFolderOpen(false);
          void withBusy("Adding the folder", async () => {
            const result = await api.addTrainingFolder(voice.id, path);
            toast.success(`Added ${result.added.length} take${result.added.length === 1 ? "" : "s"}`, {
              description: result.skipped.length ? `Skipped ${result.skipped.map((s) => s.file).join(", ")}` : undefined,
            });
          });
        }}
      />
    </Panel>
  );
}
