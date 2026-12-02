/**
 * Singing voices: train a model of one singer's voice from their recordings,
 * then sing in it on the Convert vocals page.
 *
 * A trained voice is a saved Voice of kind "trained" (an RVC model, not a
 * reference clip), so it never appears where a script is read. The flow is
 * the one Audimee's custom voices follow: give it a name and confirm consent,
 * add 1-30 minutes of dry singing, train (about 20 minutes on a fast GPU for
 * 7 minutes of audio), and convert. Measurements and sources:
 * docs/singing-voice-training.md.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  AudioLinesIcon,
  DownloadIcon,
  FolderOpenIcon,
  MicIcon,
  PlusIcon,
  SquareIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "@/lib/icons";
import { toast } from "sonner";

import { EmptyState } from "@/components/empty-state";
import { FolderPickerDialog } from "@/components/folder-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel, formatClock, isReady } from "@/components/voice-shared";
import { useJobStream } from "@/hooks/use-job-stream";
import { useRecorder } from "@/hooks/use-recorder";
import { api, errorMessage, type Voice } from "@/lib/api";
import { AUDIO_ACCEPT, toWav } from "@/lib/audio-file";
import { useConvertPrefs } from "@/lib/convert-store";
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

/** The model a trained voice converts through. */
const RVC_MODEL = "audiocpp-rvc";
const MIN_S = 60;
const GOOD_S = 10 * 60;

const EPOCH_CHOICES = [
  { value: "100", label: "Quick (100 epochs)" },
  { value: "200", label: "Standard (200 epochs)" },
  { value: "400", label: "Thorough (400 epochs)" },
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

function StatusBadge({ voice }: { voice: Voice }) {
  const status = voice.trained?.status ?? "draft";
  if (status === "ready") return <Badge variant="secondary">Ready</Badge>;
  if (status === "training") return <Badge>Training</Badge>;
  return <Badge variant="outline">Draft</Badge>;
}

export function SingingVoicesPage() {
  const voices = useTrainedVoices();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const list = voices.data ?? [];
  const selected = list.find((v) => v.id === selectedId) ?? null;

  return (
    <div className="@container space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Singing voices</h1>
          <p className="text-muted-foreground max-w-2xl text-sm">
            Train a model of one singer&apos;s voice from their recordings, then sing in it: pick it
            on the Convert vocals page and any vocal comes back in that voice.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" asChild>
            <Link to="/voice/lab">Voice Lab</Link>
          </Button>
          <Button onClick={() => setCreating(true)} disabled={creating}>
            <PlusIcon />
            Train a new voice
          </Button>
        </div>
      </div>

      <TrainerPanel />
      <ConversionModelPanel />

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
      {voices.isLoading && <Skeleton className="h-24 w-full" />}
      {voices.data && list.length === 0 && !creating && (
        <EmptyState title="No singing voices yet">
          Record 10 minutes or so of dry singing, then train a voice from it.
        </EmptyState>
      )}

      <div className="grid gap-5 @3xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        {list.length > 0 && (
          <ul className="space-y-2" aria-label="Singing voices">
            {list.map((voice) => (
              <li key={voice.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(voice.id)}
                  aria-current={voice.id === selectedId}
                  className="border-border hover:bg-muted/60 aria-[current=true]:border-primary aria-[current=true]:bg-muted/60 w-full rounded-xl border p-3 text-left transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{voice.name}</span>
                    <StatusBadge voice={voice} />
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {minutes(clipSeconds(voice))} of clips
                    {voice.trained?.epochs ? ` · ${voice.trained.epochs} epochs` : ""}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
        {selected && <VoiceEditor key={selected.id} voice={selected} onDeleted={() => setSelectedId(null)} />}
      </div>
    </div>
  );
}

/** The trainer's Python environment: installed, installing, or offered. */
function TrainerPanel() {
  const qc = useQueryClient();
  const status = useTrainerStatus();
  const install = useInstallTrainer();
  const caps = useCapabilities();
  const [jobId, setJobId] = useState<string | null>(null);
  const watching = jobId ?? status.data?.install_job_id ?? null;
  const { job } = useJobStream(watching);
  const done = job?.status === "done";
  useEffect(() => {
    // When the install lands, the panel goes and training unlocks.
    if (done) void qc.invalidateQueries({ queryKey: qk.trainer });
  }, [done, qc]);

  if (!status.data || status.data.installed || done) return null;
  const running = job && (job.status === "queued" || job.status === "running");
  return (
    <div className="border-border space-y-3 rounded-xl border p-4">
      <div>
        <h2 className="font-heading text-sm font-semibold tracking-tight">Set up the voice trainer</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Training runs on this computer&apos;s NVIDIA GPU in its own Python environment, about 7 GB
          with PyTorch and the pretrained weights. Your recordings stay on this computer.
          Converting with a trained voice does not need it.
        </p>
      </div>
      {status.data.problem ? (
        <p className="text-sm">{status.data.problem}</p>
      ) : running ? (
        <div className="space-y-1.5">
          <Progress value={Math.round(job.progress * 100)} />
          <p className="text-muted-foreground text-xs">{job.message || "Starting"}</p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => install.mutate(undefined, { onSuccess: (ref) => setJobId(ref.job_id) })}
            disabled={install.isPending || caps.data?.downloads === false}
          >
            <DownloadIcon />
            Install the trainer (about 7 GB)
          </Button>
          {job?.status === "error" && <p className="text-destructive text-sm">{job.error}</p>}
          {caps.data?.downloads === false && (
            <p className="text-muted-foreground text-sm">Downloads are turned off on this server.</p>
          )}
        </div>
      )}
    </div>
  );
}

/** A trained voice converts through the RVC model, which holds the shared
 *  content and pitch networks: offer it if it is missing. */
function ConversionModelPanel() {
  const models = useModels();
  const action = useModelAction();
  const rvc = models.data?.find((m) => m.id === RVC_MODEL);
  if (!models.data || (rvc && isReady(rvc))) return null;
  return (
    <div className="border-border flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
      <p className="text-muted-foreground max-w-2xl text-sm">
        Converting with a trained voice uses the <span className="text-foreground">RVC voice conversion</span>{" "}
        model (1.3 GB).{" "}
        {rvc?.status === "downloading" ? "It is downloading." : "Download it before you convert."}
      </p>
      {rvc && rvc.status === "not_installed" ? (
        <Button variant="outline" onClick={() => action.download.mutate(rvc.id)} disabled={action.download.isPending}>
          <DownloadIcon />
          Download
        </Button>
      ) : !rvc ? (
        <Button variant="outline" asChild>
          <Link to="/models">Open Models</Link>
        </Button>
      ) : null}
    </div>
  );
}

function NewVoiceForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: (v: Voice) => void }) {
  const create = useCreateTrainedVoice();
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const can = name.trim().length > 0 && consent && !create.isPending;
  return (
    <div className="border-border grid gap-4 rounded-xl border p-4 md:grid-cols-2">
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
            Training uses a lot of someone&apos;s singing, and the licences behind it do not ask
            for consent, so getting it is on you.{" "}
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
          onClick={() =>
            create.mutate({ name: name.trim(), notes: notes.trim() || null, consent: true }, { onSuccess: onCreated })
          }
        >
          {create.isPending ? "Creating…" : "Create voice"}
        </Button>
      </div>
    </div>
  );
}

function VoiceEditor({ voice, onDeleted }: { voice: Voice; onDeleted: () => void }) {
  const qc = useQueryClient();
  const caps = useCapabilities();
  const trainer = useTrainerStatus();
  const train = useTrainVoice();
  const cancel = useCancelJob();
  const recorder = useRecorder();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [folderOpen, setFolderOpen] = useState(false);
  const [epochs, setEpochs] = useState("200");
  const [jobId, setJobId] = useState<string | null>(null);
  const { job } = useJobStream(jobId);
  const navigate = useNavigate();
  const setVoiceKey = useConvertPrefs((s) => s.setVoiceKey);
  const setAutoOctave = useConvertPrefs((s) => s.setAutoOctave);
  // The key is convert-voices.ts's own (`trained:<id>`), so the page opens
  // with this voice picked and its octave matched.
  const useInConvert = () => {
    setVoiceKey(`trained:${voice.id}`);
    setAutoOctave(true);
    void navigate("/voice/convert");
  };

  const info = voice.trained;
  const total = clipSeconds(voice);
  const training = info?.status === "training" || (job !== null && (job.status === "queued" || job.status === "running"));
  const refresh = () => void qc.invalidateQueries({ queryKey: qk.trainedVoices });
  const finishedAs = job && ["done", "error", "cancelled"].includes(job.status) ? job.status : null;
  useEffect(() => {
    if (!finishedAs) return;
    void qc.invalidateQueries({ queryKey: qk.trainedVoices });
    if (finishedAs === "done") toast.success(`“${voice.name}” is trained`);
    // Once per run: keyed on the job, not on the voice's name changing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedAs, jobId]);

  const withBusy = async (label: string, work: () => Promise<void>) => {
    setBusy(label);
    try {
      await work();
    } catch (err) {
      toast.error("Could not add the clip", { description: errorMessage(err) });
    } finally {
      setBusy(null);
      refresh();
    }
  };

  const addFiles = (files: FileList) =>
    withBusy("Adding clips", async () => {
      for (const file of Array.from(files)) {
        await api.addTrainingClip(voice.id, { file: await toWav(file, file.name) });
      }
    });

  const addTake = () =>
    recorder.blob &&
    withBusy("Adding the take", async () => {
      await api.addTrainingClip(voice.id, { file: await toWav(recorder.blob!, "take.webm") });
      recorder.reset();
    });

  const addFolder = (path: string) =>
    withBusy("Adding the folder", async () => {
      const result = await api.addTrainingFolder(voice.id, path);
      toast.success(`Added ${result.added.length} take${result.added.length === 1 ? "" : "s"}`, {
        description: result.skipped.length
          ? `Skipped ${result.skipped.map((s) => s.file).join(", ")}`
          : undefined,
      });
    });

  const removeClip = (sampleId: string) =>
    withBusy("Removing", async () => {
      await api.deleteVoiceSample(voice.id, sampleId);
    });

  const del = () =>
    withBusy("Deleting", async () => {
      await api.deleteVoice(voice.id);
      onDeleted();
    });

  const meter = useMemo(() => Math.min(100, Math.round((total / GOOD_S) * 100)), [total]);
  const canTrain = !training && total >= MIN_S && trainer.data?.installed === true && caps.data?.local_models !== false;

  return (
    <section className="border-border space-y-5 rounded-xl border p-4" aria-label={`${voice.name} editor`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading flex items-center gap-2 text-lg font-semibold tracking-tight">
            {voice.name}
            <StatusBadge voice={voice} />
          </h2>
          {voice.notes && <p className="text-muted-foreground text-sm">{voice.notes}</p>}
        </div>
        <Button variant="ghost" size="sm" onClick={() => void del()} disabled={training || busy !== null}>
          <Trash2Icon />
          Delete
        </Button>
      </div>

      {info?.last_error && !training && <p className="text-destructive text-sm">{info.last_error}</p>}
      {info?.status === "ready" && !training && (
        <div className="bg-muted/50 flex flex-wrap items-center justify-between gap-3 rounded-lg p-3">
          <p className="min-w-0 flex-1 text-sm">
            Trained on {minutes(info.dataset_s ?? 0)} for {info.epochs} epochs
            {info.train_s ? ` in ${minutes(info.train_s)}` : ""}.
            {info.f0_median_hz ? ` Sings around ${Math.round(info.f0_median_hz)} Hz.` : ""} Any
            vocal can be sung in it now; Convert vocals can match its octave for you.
          </p>
          <Button size="sm" onClick={useInConvert}>
            Sing a vocal in it
            <ArrowRightIcon />
          </Button>
        </div>
      )}

      {/* Clips */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-medium">Training clips</h3>
            <p className="text-muted-foreground text-xs">
              Dry, solo singing: no backing track, reverb or harmonies. Sing across the range you
              want back out. About 10 minutes is plenty; 1 minute is the least that trains.
            </p>
          </div>
          <span className="text-muted-foreground text-xs tabular-nums">
            {minutes(total)} of about 10 min
          </span>
        </div>
        <Progress value={meter} aria-label="Minutes of clips" />

        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInput}
            type="file"
            multiple
            accept={AUDIO_ACCEPT}
            className="hidden"
            onChange={(e) => {
              const files = e.target.files;
              if (files?.length) void addFiles(files);
              e.target.value = "";
            }}
          />
          <Button variant="outline" size="sm" disabled={training || busy !== null} onClick={() => fileInput.current?.click()}>
            <UploadIcon />
            Upload takes
          </Button>
          {recorder.state === "recording" ? (
            <Button variant="outline" size="sm" onClick={recorder.stop}>
              <SquareIcon />
              Stop · {formatClock(recorder.seconds)}
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={training || busy !== null} onClick={() => void recorder.start()}>
              <MicIcon />
              Record a take
            </Button>
          )}
          {caps.data?.filesystem !== false && (
            <Button variant="outline" size="sm" disabled={training || busy !== null} onClick={() => setFolderOpen(true)}>
              <FolderOpenIcon />
              Add a folder
            </Button>
          )}
          {busy && <span className="text-muted-foreground self-center text-xs">{busy}…</span>}
        </div>
        {recorder.error && <p className="text-destructive text-xs">{recorder.error}</p>}
        {recorder.state === "recorded" && recorder.url && (
          <div className="flex flex-wrap items-center gap-2">
            <audio controls src={recorder.url} className="h-8" />
            <Button size="sm" onClick={() => void addTake()} disabled={busy !== null}>
              Add this take
            </Button>
            <Button size="sm" variant="ghost" onClick={recorder.reset}>
              Discard
            </Button>
          </div>
        )}

        {(voice.samples ?? []).length > 0 && (
          <ul className="divide-border border-border divide-y rounded-lg border text-sm">
            {(voice.samples ?? []).map((clip, i) => (
              <li key={clip.id} className="flex items-center justify-between gap-2 px-3 py-1.5">
                <span className="flex items-center gap-2">
                  <AudioLinesIcon className="text-muted-foreground size-4" />
                  Take {i + 1}
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {clip.duration_s === null ? "?" : formatClock(Math.round(clip.duration_s))}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label={`Remove take ${i + 1}`}
                    disabled={training || busy !== null}
                    onClick={() => void removeClip(clip.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Train */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">{info?.status === "ready" ? "Retrain" : "Train"}</h3>
        {training ? (
          <div className="space-y-2">
            <Progress value={Math.round((job?.progress ?? 0) * 100)} aria-label="Training progress" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-muted-foreground text-xs">
                {job?.message || "Training"}. Other generations wait until it finishes.
              </p>
              {job && (
                <Button variant="outline" size="sm" onClick={() => cancel.mutate(job.id)} disabled={cancel.isPending}>
                  <XIcon />
                  Cancel
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-56 space-y-1.5">
              <Label htmlFor="singing-epochs">Length</Label>
              <Select value={epochs} onValueChange={setEpochs}>
                <SelectTrigger id="singing-epochs" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EPOCH_CHOICES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              disabled={!canTrain || train.isPending}
              onClick={() =>
                train.mutate(
                  { voiceId: voice.id, epochs: Number(epochs) },
                  { onSuccess: (ref) => setJobId(ref.job_id) },
                )
              }
            >
              {info?.status === "ready" ? "Retrain voice" : "Train voice"}
            </Button>
            <p className="text-muted-foreground text-xs">
              {total < MIN_S
                ? `Add at least ${minutes(MIN_S - total)} more to train.`
                : trainer.data?.installed === false
                  ? "Install the trainer above first."
                  : `About ${estimateMinutes(total, Number(epochs))} minutes on a fast GPU. Mirli's other generations wait while it trains.`}
            </p>
          </div>
        )}
      </div>

      <FolderPickerDialog
        open={folderOpen}
        onOpenChange={setFolderOpen}
        initialPath=""
        title="Add a folder of takes"
        description="Every .wav in the folder is added as a training clip, in name order."
        onSelect={(path) => {
          setFolderOpen(false);
          void addFolder(path);
        }}
      />
    </section>
  );
}
