/**
 * Singing voices: record, train and sing in a model of your own voice.
 *
 * A trained voice is a saved Voice of kind "trained" (an RVC model, not a
 * reference clip), so it never appears where a script is read. The page is
 * one flow per voice, in three steps that each get the whole width:
 *
 * 1. **Record**: the booth (components/coach/take-coach.tsx), a guided
 *    session on a live pitch roll that checks every take and lights the
 *    notes you have covered.
 * 2. **Train**: what the voice learns from, and the run itself, with what
 *    has to be installed first checked off in place.
 * 3. **Sing**: hand the voice to Convert vocals.
 *
 * Measurements and sources: docs/singing-voice-training.md.
 */

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { CoverageKeys, DatasetStrip, EpochGrid } from "@/components/coach/coach-visuals";
import { TakeCoach } from "@/components/coach/take-coach";
import { FolderPickerDialog } from "@/components/folder-picker";
import { PeakGlyph } from "@/components/peak-glyph";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel, formatClock, isReady } from "@/components/voice-shared";
import { useJobStream } from "@/hooks/use-job-stream";
import { api, errorMessage, type Job, type Voice } from "@/lib/api";
import { AUDIO_ACCEPT, toWav } from "@/lib/audio-file";
import { useVoiceCoach } from "@/lib/coach-store";
import { useConvertPrefs } from "@/lib/convert-store";
import {
  ArrowRightIcon,
  AudioLinesIcon,
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  FolderOpenIcon,
  PlayIcon,
  PlusIcon,
  SquareIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "@/lib/icons";
import { hzToMidi } from "@/lib/pitch";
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
import { buildSteps, coverage as sumCoverage, noteName } from "@/lib/vocal-coach";

/** The model a trained voice converts through. */
const RVC_MODEL = "audiocpp-rvc";
const MIN_S = 60;
const GOOD_S = 10 * 60;

const LENGTHS = [
  { epochs: 100, label: "Quick" },
  { epochs: 200, label: "Standard" },
  { epochs: 400, label: "Thorough" },
];

type Step = "record" | "train" | "sing";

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

function statusOf(voice: Voice): "ready" | "training" | "draft" {
  const s = voice.trained?.status;
  return s === "ready" || s === "training" ? s : "draft";
}

function StatusDot({ voice }: { voice: Voice }) {
  const status = statusOf(voice);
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

export function SingingVoicesPage() {
  const voices = useTrainedVoices();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const list = voices.data ?? [];
  const selected = list.find((v) => v.id === selectedId) ?? list[0] ?? null;

  return (
    <div className="@container mx-auto w-full max-w-6xl pb-16">
      {voices.isError && <ErrorPanel title="Could not load your singing voices" error={voices.error} />}
      {voices.isLoading && <Skeleton className="h-[70vh] w-full rounded-2xl" />}
      {voices.data && list.length === 0 && <Intro onStart={() => setCreating(true)} />}
      {selected && (
        <VoiceFlow
          key={selected.id}
          voice={selected}
          switcher={
            <VoiceSwitcher voices={list} selected={selected} onSelect={setSelectedId} onNew={() => setCreating(true)} />
          }
        />
      )}
      <NewVoiceDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={(voice) => {
          setCreating(false);
          setSelectedId(voice.id);
        }}
      />
    </div>
  );
}

/** The page title is the voice: click it to switch, or to start another. */
function VoiceSwitcher({
  voices,
  selected,
  onSelect,
  onNew,
}: {
  voices: Voice[];
  selected: Voice;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="group flex min-w-0 items-center gap-3 text-left">
          <span className="bg-foreground text-background font-display flex size-11 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold uppercase">
            {selected.name.slice(0, 1)}
          </span>
          <span className="min-w-0">
            <span className="label-caps text-muted-foreground block">Singing voice</span>
            <span className="font-heading flex items-center gap-2 text-2xl leading-tight font-semibold tracking-tight">
              <span className="truncate">{selected.name}</span>
              <ChevronDownIcon className="text-muted-foreground group-hover:text-foreground size-5 shrink-0 transition-colors" />
            </span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        {voices.map((v) => (
          <DropdownMenuItem key={v.id} onSelect={() => onSelect(v.id)} className="gap-2.5 py-2">
            <span className="bg-muted font-display flex size-7 items-center justify-center rounded-md text-xs font-extrabold uppercase">
              {v.name.slice(0, 1)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate">{v.name}</span>
              <span className="readout text-muted-foreground">{minutes(clipSeconds(v))} of takes</span>
            </span>
            <StatusDot voice={v} />
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onNew} className="gap-2.5 py-2">
          <PlusIcon />
          New singing voice
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ---------------------------------------------------------------- flow */

function VoiceFlow({ voice, switcher }: { voice: Voice; switcher: React.ReactNode }) {
  const qc = useQueryClient();
  const coach = useVoiceCoach(voice.id);
  const [jobId, setJobId] = useState<string | null>(null);
  const { job } = useJobStream(jobId);
  const info = voice.trained;
  const running = job !== null && (job.status === "queued" || job.status === "running");
  const training = info?.status === "training" || running;
  const ready = info?.status === "ready" && !training;
  const [step, setStep] = useState<Step>(training ? "train" : "record");
  const total = clipSeconds(voice);
  const voiced = Object.values(coach.kept).reduce((n, t) => n + t.voiced, 0);

  const finishedAs = job && ["done", "error", "cancelled"].includes(job.status) ? job.status : null;
  useEffect(() => {
    if (!finishedAs) return;
    void qc.invalidateQueries({ queryKey: qk.trainedVoices });
    if (finishedAs === "done") {
      toast.success(`“${voice.name}” is trained`);
      setStep("sing");
    }
    // Once per run: keyed on the job, not on the voice's name changing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedAs, jobId]);

  const epoch = /epoch (\d+) of (\d+)/.exec(job?.message ?? "");
  const steps: { id: Step; title: string; note: string; done: boolean }[] = [
    {
      id: "record",
      title: "Record",
      note: voiced > 0 ? `${formatClock(Math.round(voiced))} sung` : `${minutes(total)} of takes`,
      done: total >= MIN_S,
    },
    {
      id: "train",
      title: "Train",
      note: training ? (epoch ? `Epoch ${epoch[1]}/${epoch[2]}` : "Starting") : ready ? `${info?.epochs ?? ""} epochs` : total >= MIN_S ? "Ready to train" : `${minutes(MIN_S - total)} to go`,
      done: ready,
    },
    { id: "sing", title: "Sing", note: ready ? "Ready" : "After training", done: false },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        {switcher}
        <nav aria-label="Steps" className="flex items-end gap-1">
          {steps.map((s, i) => {
            const on = s.id === step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                aria-current={on ? "step" : undefined}
                className={cn(
                  "group relative px-2.5 pt-1 pb-3 text-left transition-colors @xl:px-4",
                  on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "readout flex size-5 items-center justify-center rounded-full",
                      s.done ? "bg-ok text-background" : on ? "bg-foreground text-background" : "bg-muted",
                    )}
                  >
                    {s.done ? <CheckIcon className="size-3" /> : i + 1}
                  </span>
                  <span className="font-heading text-lg font-semibold">{s.title}</span>
                </span>
                <span
                  className={cn(
                    "readout hidden pl-7 @xl:block",
                    s.id === "train" && training ? "text-signal" : "text-muted-foreground",
                  )}
                >
                  {s.note}
                </span>
                <span
                  className={cn(
                    "absolute inset-x-2.5 bottom-0 h-0.5 rounded-full transition-colors @xl:inset-x-4",
                    on ? "bg-foreground" : "group-hover:bg-border bg-transparent",
                  )}
                />
                {s.id === "train" && training && job && (
                  <span className="bg-signal absolute bottom-0 left-4 h-0.5 rounded-full" style={{ width: `calc((100% - 2rem) * ${job.progress})` }} />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {step === "record" && <TakeCoach voice={voice} disabled={training} />}
      {step === "train" && (
        <TrainStep voice={voice} job={job} training={training} onStarted={setJobId} onRecord={() => setStep("record")} />
      )}
      {step === "sing" && <SingStep voice={voice} ready={ready} onTrain={() => setStep("train")} />}
    </div>
  );
}

/* --------------------------------------------------------------- train */

/** Which of the trainer's four stages a progress message is in. */
const STAGES = ["Slice", "Features", "Train", "Save"];
function stageOf(message: string | null | undefined): number {
  if (!message) return 0;
  if (/epoch/i.test(message)) return 2;
  if (/pitch|feature/i.test(message)) return 1;
  if (/sav|index|done/i.test(message)) return 3;
  return 0;
}

function TrainStep({
  voice,
  job,
  training,
  onStarted,
  onRecord,
}: {
  voice: Voice;
  job: Job | null;
  training: boolean;
  onStarted: (id: string) => void;
  onRecord: () => void;
}) {
  const coach = useVoiceCoach(voice.id);
  const byClip = new Map(Object.values(coach.kept).map((t) => [t.sampleId, t]));
  const strip = (voice.samples ?? []).map((s) => ({
    id: s.id,
    seconds: s.duration_s ?? 0,
    voiced: byClip.get(s.id)?.voiced ?? null,
  }));
  const total = clipSeconds(voice);
  const voiced = Object.values(coach.kept).reduce((n, t) => n + t.voiced, 0);

  return (
    <div className="grid items-start gap-10 @4xl:grid-cols-[minmax(0,1fr)_24rem]">
      <section className="min-w-0 space-y-5">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-semibold tracking-tight">What it learns from</h2>
          <p className="text-muted-foreground text-sm">
            {(voice.samples ?? []).length} takes, {minutes(total)}
            {voiced > 0 ? `, ${minutes(voiced)} of it singing the coach heard` : ""}. About 10 minutes of dry,
            solo singing across your range is plenty; 1 minute is the least that trains.
          </p>
        </div>
        <DatasetStrip takes={strip} goalS={GOOD_S} minS={MIN_S} />
        <TakesList voice={voice} training={training} onRecord={onRecord} />
      </section>
      <TrainCard voice={voice} job={job} training={training} onStarted={onStarted} />
    </div>
  );
}

/** The run: what has to be in place, how long, and the run itself. This is
 *  the one card on the step, so it reads as the thing to act on. */
function TrainCard({
  voice,
  job,
  training,
  onStarted,
}: {
  voice: Voice;
  job: Job | null;
  training: boolean;
  onStarted: (id: string) => void;
}) {
  const caps = useCapabilities();
  const trainer = useTrainerStatus();
  const train = useTrainVoice();
  const cancel = useCancelJob();
  const [epochs, setEpochs] = useState(200);
  const total = clipSeconds(voice);
  const info = voice.trained;
  const canTrain = !training && total >= MIN_S && trainer.data?.installed === true && caps.data?.local_models !== false;
  const epochMatch = /epoch (\d+) of (\d+)/.exec(job?.message ?? "");
  const stage = stageOf(job?.message);

  return (
    <section className="border-border bg-card space-y-5 rounded-2xl border p-5 shadow-sm">
      {training ? (
        <>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="label-caps text-signal">Training</p>
              <p className="font-display text-5xl leading-none font-extrabold tabular-nums">
                {Math.round((job?.progress ?? 0) * 100)}%
              </p>
            </div>
            {job && (
              <Button variant="ghost" size="sm" onClick={() => cancel.mutate(job.id)} disabled={cancel.isPending}>
                <XIcon />
                Cancel
              </Button>
            )}
          </div>
          <ol className="grid grid-cols-4 gap-1.5">
            {STAGES.map((s, i) => (
              <li key={s} className="space-y-1">
                <div className={cn("h-1 rounded-full", i < stage ? "bg-signal" : i === stage ? "bg-signal/60 animate-pulse" : "bg-muted")} />
                <span className={cn("readout", i <= stage ? "text-foreground" : "text-muted-foreground")}>{s}</span>
              </li>
            ))}
          </ol>
          <EpochGrid epochs={epochMatch ? Number(epochMatch[2]) : epochs} done={epochMatch ? Number(epochMatch[1]) : 0} />
          <p className="text-muted-foreground text-xs">
            {job?.message || "Starting"}. You can leave this page; Mirli&apos;s other generations wait until it finishes.
          </p>
        </>
      ) : (
        <>
          <div>
            <p className="label-caps text-muted-foreground">{info?.status === "ready" ? "Retrain" : "Train"}</p>
            <p className="font-heading text-xl font-semibold tracking-tight">
              {total >= MIN_S ? `About ${estimateMinutes(total, epochs)} minutes` : "Not enough singing yet"}
            </p>
          </div>
          <Checklist total={total} />
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1" role="radiogroup" aria-label="Training length">
            {LENGTHS.map((l) => (
              <button
                key={l.epochs}
                type="button"
                role="radio"
                aria-checked={epochs === l.epochs}
                onClick={() => setEpochs(l.epochs)}
                className={cn(
                  "rounded-md px-2 py-1.5 text-center transition-colors",
                  epochs === l.epochs ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="block text-sm font-medium">{l.label}</span>
                <span className="readout text-muted-foreground">{l.epochs} epochs</span>
              </button>
            ))}
          </div>
          <Button
            size="lg"
            className="w-full"
            disabled={!canTrain || train.isPending}
            onClick={() => train.mutate({ voiceId: voice.id, epochs }, { onSuccess: (ref) => onStarted(ref.job_id) })}
          >
            {info?.status === "ready" ? "Retrain voice" : "Train voice"}
          </Button>
          <p className="text-muted-foreground text-xs">
            On this computer&apos;s NVIDIA GPU. Your recordings never leave it.
          </p>
        </>
      )}
    </section>
  );
}

/** What has to be true before training, each with its own fix in place. */
function Checklist({ total }: { total: number }) {
  const qc = useQueryClient();
  const trainer = useTrainerStatus();
  const install = useInstallTrainer();
  const caps = useCapabilities();
  const models = useModels();
  const action = useModelAction();
  const rvc = models.data?.find((m) => m.id === RVC_MODEL);
  const [installJob, setInstallJob] = useState<string | null>(null);
  const { job } = useJobStream(installJob ?? trainer.data?.install_job_id ?? null);
  const installed = trainer.data?.installed === true || job?.status === "done";
  useEffect(() => {
    if (job?.status === "done") void qc.invalidateQueries({ queryKey: qk.trainer });
  }, [job?.status, qc]);
  const installing = job && (job.status === "queued" || job.status === "running");

  const row = (ok: boolean, label: string, detail: React.ReactNode, action?: React.ReactNode) => (
    <li className="flex items-start gap-3">
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
          ok ? "bg-ok text-background" : "border-border border",
        )}
      >
        {ok && <CheckIcon className="size-3" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm">{label}</span>
        <span className="text-muted-foreground block text-xs">{detail}</span>
      </span>
      {action}
    </li>
  );

  return (
    <ul className="space-y-3">
      {row(total >= MIN_S, "At least a minute of singing", total >= MIN_S ? `${minutes(total)} recorded` : `${minutes(MIN_S - total)} more to go`)}
      {row(
        installed,
        "The voice trainer",
        trainer.data?.problem ??
          (installing ? (
            <span className="flex items-center gap-2">
              {job.message || "Installing"}
              <span className="bg-muted relative h-1 w-16 overflow-hidden rounded-full">
                <span className="bg-signal absolute inset-y-0 left-0" style={{ width: `${Math.round(job.progress * 100)}%` }} />
              </span>
            </span>
          ) : installed ? (
            "Installed"
          ) : (
            "About 7 GB: PyTorch and the pretrained weights"
          )),
        !installed && !installing && !trainer.data?.problem ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => install.mutate(undefined, { onSuccess: (ref) => setInstallJob(ref.job_id) })}
            disabled={install.isPending || caps.data?.downloads === false}
          >
            <DownloadIcon />
            Install
          </Button>
        ) : null,
      )}
      {row(
        Boolean(rvc && isReady(rvc)),
        "RVC voice conversion",
        rvc && isReady(rvc) ? "Installed, for singing in the voice" : rvc?.status === "downloading" ? "Downloading" : "1.3 GB, needed to sing in the voice",
        rvc?.status === "not_installed" ? (
          <Button size="sm" variant="outline" onClick={() => action.download.mutate(rvc.id)} disabled={action.download.isPending}>
            <DownloadIcon />
            Get
          </Button>
        ) : !rvc && models.data ? (
          <Button size="sm" variant="outline" asChild>
            <Link to="/models">Models</Link>
          </Button>
        ) : null,
      )}
    </ul>
  );
}

/** Every clip the voice trains on: coached takes with their envelope and
 *  exercise, uploads and folders as they came. A list, not a box of boxes. */
function TakesList({ voice, training, onRecord }: { voice: Voice; training: boolean; onRecord: () => void }) {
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
    <div>
      <div className="border-border flex items-center gap-1 border-b pb-2">
        <h3 className="label-caps text-muted-foreground flex-1">Takes</h3>
        {busy && <span className="readout text-muted-foreground mr-2">{busy}…</span>}
        <Button variant="ghost" size="sm" onClick={onRecord}>
          Record more
        </Button>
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
      {samples.length === 0 ? (
        <p className="text-muted-foreground py-6 text-sm">
          No takes yet. Record with the coach, or upload takes you already have: dry, solo singing, no backing
          track, reverb or harmonies.
        </p>
      ) : (
        <ul>
          {samples.map((clip, i) => {
            const coached = byClip.get(clip.id);
            const step = coached ? steps.find((s) => s.id === coached.stepId) : null;
            const pct = coached ? Math.round((coached.voiced / Math.max(0.1, coached.seconds)) * 100) : null;
            return (
              <li key={clip.id} className="group hover:bg-muted/40 -mx-2 flex min-w-0 items-center gap-3 rounded-lg px-2 py-1.5">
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
                <span className="text-muted-foreground flex w-20 shrink-0 justify-center">
                  {coached?.peaks ? <PeakGlyph peaks={coached.peaks} bars={18} className="h-5" /> : <AudioLinesIcon className="size-4" />}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">{step?.title ?? `Take ${i + 1}`}</span>
                <span className="readout text-muted-foreground hidden w-24 text-right @2xl:block">
                  {pct !== null ? `${pct}% sung` : "uploaded"}
                </span>
                <span className="readout text-muted-foreground w-12 text-right tabular-nums">
                  {clip.duration_s === null ? "?" : formatClock(Math.round(clip.duration_s))}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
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
    </div>
  );
}

/* ---------------------------------------------------------------- sing */

function SingStep({ voice, ready, onTrain }: { voice: Voice; ready: boolean; onTrain: () => void }) {
  const navigate = useNavigate();
  const setVoiceKey = useConvertPrefs((s) => s.setVoiceKey);
  const setAutoOctave = useConvertPrefs((s) => s.setAutoOctave);
  const info = voice.trained;
  const coach = useVoiceCoach(voice.id);
  const centreMidi = info?.f0_median_hz ? hzToMidi(info.f0_median_hz) : null;
  const centre = centreMidi !== null ? noteName(centreMidi) : null;
  const cov = sumCoverage(Object.values(coach.kept));
  // The key is convert-voices.ts's own (`trained:<id>`), so the page opens
  // with this voice picked and its octave matched.
  const singInIt = () => {
    setVoiceKey(`trained:${voice.id}`);
    setAutoOctave(true);
    void navigate("/voice/convert");
  };

  if (!ready) {
    return (
      <section className="mx-auto max-w-xl space-y-4 py-16 text-center">
        <h2 className="font-heading text-2xl font-semibold tracking-tight">Train it first</h2>
        <p className="text-muted-foreground">
          Once {voice.name} is trained, any vocal can be sung in it: pick it on Convert vocals and the melody,
          timing and words stay while the voice becomes yours.
        </p>
        <Button onClick={onTrain}>
          Go to Train
          <ArrowRightIcon />
        </Button>
      </section>
    );
  }
  return (
    <div className="space-y-12">
      <section className="grid items-center gap-10 py-6 @3xl:grid-cols-[auto_minmax(0,1fr)]">
        <div className="text-center">
          <p className="label-caps text-muted-foreground">Sings around</p>
          <p className="font-display text-8xl leading-none font-extrabold">{centre ?? "–"}</p>
          {info?.f0_median_hz && <p className="readout text-muted-foreground mt-1">{Math.round(info.f0_median_hz)} Hz</p>}
        </div>
        <div className="max-w-xl space-y-4">
          <h2 className="font-heading text-3xl leading-tight font-semibold tracking-tight">{voice.name} is ready to sing.</h2>
          <p className="text-muted-foreground">
            Trained on {minutes(info?.dataset_s ?? 0)} for {info?.epochs} epochs
            {info?.train_s ? ` in ${minutes(info.train_s)}` : ""}. Bring any vocal, or a whole song with its backing
            track: Convert vocals strips the instrumental, moves the melody into this voice&apos;s range, and sings it
            as you.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" onClick={singInIt}>
              Sing a vocal in it
              <ArrowRightIcon />
            </Button>
            <Button size="lg" variant="ghost" onClick={onTrain}>
              Retrain with new takes
            </Button>
          </div>
        </div>
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="label-caps text-muted-foreground">Where it sings</h3>
          <p className="text-muted-foreground text-xs">
            Lit: the notes you recorded with the coach. Marked: the voice&apos;s centre. A vocal far outside
            the lit range is moved by an octave to land in it.
          </p>
        </div>
        <CoverageKeys coverage={cov} low={coach.low} high={coach.high} marker={centreMidi} className="[&>div:first-child]:h-28" />
      </section>
    </div>
  );
}

/* --------------------------------------------------------------- intro */

/** Before there is a voice: what the three steps are, and the way in. */
function Intro({ onStart }: { onStart: () => void }) {
  const steps = [
    { title: "Record", body: "A coach runs slides, scales, held notes and songs on a live pitch roll, and checks every take." },
    { title: "Train", body: "About 20 minutes on your NVIDIA GPU for 7 minutes of singing. Nothing leaves this computer." },
    { title: "Sing", body: "Pick the voice in Convert vocals, and any vocal comes back in it, moved into your range." },
  ];
  return (
    <section className="mx-auto max-w-3xl space-y-10 py-16">
      <div className="space-y-3">
        <h1 className="font-heading text-4xl leading-tight font-semibold tracking-tight">Sing in your own voice.</h1>
        <p className="text-muted-foreground text-lg">
          Record about ten minutes of singing with the coach, train a model of your voice on this computer, then
          sing any vocal in it.
        </p>
      </div>
      <ol className="grid gap-6 @2xl:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="border-border space-y-1.5 border-t pt-4">
            <span className="readout text-signal">0{i + 1}</span>
            <h2 className="font-heading text-lg font-semibold">{s.title}</h2>
            <p className="text-muted-foreground text-sm">{s.body}</p>
          </li>
        ))}
      </ol>
      <Button size="lg" onClick={onStart}>
        <PlusIcon />
        Make your first singing voice
      </Button>
    </section>
  );
}

function NewVoiceDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (v: Voice) => void;
}) {
  const create = useCreateTrainedVoice();
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const can = name.trim().length > 0 && consent && !create.isPending;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New singing voice</DialogTitle>
          <DialogDescription>Give it a name. You record and train it next.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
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
          <label className="flex items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              className="accent-primary mt-0.5 size-4 shrink-0"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              This is my own voice, or the singer has agreed to me training a model of it.{" "}
              <span className="text-muted-foreground">
                The licences behind training do not ask for consent, so getting it is on you.{" "}
                <a className="underline underline-offset-2" href="https://mirli.app/docs/voice-lab-consent/" target="_blank" rel="noreferrer">
                  About consent
                </a>
              </span>
            </span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={!can}
            onClick={() =>
              create.mutate(
                { name: name.trim(), notes: notes.trim() || null, consent: true },
                {
                  onSuccess: (v) => {
                    setName("");
                    setNotes("");
                    setConsent(false);
                    onCreated(v);
                  },
                },
              )
            }
          >
            {create.isPending ? "Creating…" : "Create voice"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
