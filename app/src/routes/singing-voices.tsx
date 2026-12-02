/**
 * Singing voices: record, train and sing in a model of your own voice.
 *
 * A trained voice is a saved Voice of kind "trained" (an RVC model, not a
 * reference clip), so it never appears where a script is read.
 *
 * The page runs full screen, like a recorder app on a studio monitor or a
 * tablet: the app's sidebar, title bar and breadcrumb step aside, and the
 * page draws one bar on top (leave, the voice, the mic) and one dock at the
 * bottom. The dock holds the three steps as a stepper on the left, the
 * current step's main control in the middle, and the way forward on the
 * right, so the record button and the steps never move.
 *
 * 1. **Record**: the booth (components/coach/take-coach.tsx), a guided
 *    session on a live pitch roll that checks every take.
 * 2. **Train**: one decision and a background run. Training takes about 20
 *    minutes, so it is a step you start, not one you sit through: the
 *    stepper shows its progress wherever you are, and Sing opens when it is done.
 * 3. **Sing**: where the voice sits, and the hand-off to Convert vocals.
 *
 * Measurements and sources: docs/singing-voice-training.md.
 */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { CoverageKeys, DatasetStrip, EpochGrid } from "@/components/coach/coach-visuals";
import { AmbientBackground } from "@/components/ambient-background";
import { GLASS, resetBoothLayout } from "@/components/coach/booth-layout";
import { TakeCoach, type BoothSlots } from "@/components/coach/take-coach";
import { VoiceProfile } from "@/components/coach/voice-profile";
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
import { WindowButtons, startWindowDrag } from "@/components/window-title-bar";
import { useJobStream } from "@/hooks/use-job-stream";
import { api, errorMessage, type Job, type Voice } from "@/lib/api";
import { AUDIO_ACCEPT, toWav } from "@/lib/audio-file";
import { useVoiceCoach } from "@/lib/coach-store";
import { useConvertPrefs } from "@/lib/convert-store";
import { desktopPlatform, isDesktop } from "@/lib/desktop";
import {
  ArrowRightIcon,
  AudioLinesIcon,
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  FolderOpenIcon,
  LayoutGridIcon,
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
import { readTake, type TakeReading } from "@/lib/take-analysis";
import { buildSteps, coverage as sumCoverage, noteName, thinBands } from "@/lib/vocal-coach";

/** The model a trained voice converts through. */
const RVC_MODEL = "audiocpp-rvc";
const MIN_S = 60;
const GOOD_S = 10 * 60;

/** 100 epochs is the default: the voices trained from 71 s of singing at 100
 *  scored 0.93-0.95 against their source, and a same-data retrain moved that
 *  by only 0.01 (mirli-voice-training/NOTES.md). */
const LENGTHS = [
  { epochs: 100, label: "Standard" },
  { epochs: 200, label: "Longer" },
  { epochs: 400, label: "Longest" },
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

/** Puts a page part into one of the shell's slots once the slot exists. */
function InSlot({ to, children }: { to: HTMLElement | null; children: React.ReactNode }) {
  return to ? createPortal(children, to) : null;
}

export function SingingVoicesPage() {
  const voices = useTrainedVoices();
  const navigate = useNavigate();
  const { voiceId } = useParams<{ voiceId: string }>();
  const [creating, setCreating] = useState(false);
  const list = voices.data ?? [];
  const selected = list.find((v) => v.id === voiceId) ?? null;
  const setSelectedId = (id: string) => void navigate(`/voice/singing/${id}`);
  // An address for a voice that is gone: back to the index.
  useEffect(() => {
    if (voices.data && !selected) void navigate("/voice/singing", { replace: true });
  }, [voices.data, selected, navigate]);

  return (
    <Shell
      switcher={
        selected ? (
          <VoiceSwitcher voices={list} selected={selected} onSelect={setSelectedId} onNew={() => setCreating(true)} />
        ) : (
          <span className="font-heading text-lg font-semibold">Singing voices</span>
        )
      }
    >
      {(slots) => (
        <>
          {voices.isError && (
            <div className="p-6">
              <ErrorPanel title="Could not load your singing voices" error={voices.error} />
            </div>
          )}
          {voices.isLoading && <Skeleton className="m-6 h-[60vh] rounded-2xl" />}
          {voices.data && list.length === 0 && <Intro onStart={() => setCreating(true)} />}
          {selected && <VoiceFlow key={selected.id} voice={selected} slots={slots} />}
          <NewVoiceDialog
            open={creating}
            onOpenChange={setCreating}
            onCreated={(voice) => {
              setCreating(false);
              setSelectedId(voice.id);
            }}
          />
        </>
      )}
    </Shell>
  );
}

type ShellSlots = BoothSlots & { steps: HTMLElement | null; next: HTMLElement | null; mode: HTMLElement | null };

/**
 * The full-screen frame: a bar on top, the step in between, a dock below.
 * It covers the app's sidebar and player, and the app's own title bar is
 * hidden while it is open (index.css, `body[data-booth]`), so the window's
 * drag area and buttons move into this bar.
 */
function Shell({
  switcher,
  children,
}: {
  switcher: React.ReactNode;
  children: (slots: ShellSlots) => React.ReactNode;
}) {
  const navigate = useNavigate();
  const desktop = isDesktop();
  const mac = desktop && desktopPlatform() === "macos";
  const [top, setTop] = useState<HTMLElement | null>(null);
  const [steps, setSteps] = useState<HTMLElement | null>(null);
  const [dock, setDock] = useState<HTMLElement | null>(null);
  const [next, setNext] = useState<HTMLElement | null>(null);
  const [nav, setNav] = useState<HTMLElement | null>(null);
  const [mode, setMode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    document.body.dataset.booth = "";
    return () => {
      delete document.body.dataset.booth;
    };
  }, []);

  // On <body>, not inside the app's page panel: the panel is its own stacking
  // context, so nothing in it can cover the sidebar. Menus and dialogs portal
  // to <body> after this, so they still open above it.
  return createPortal(
    <div className="bg-background text-foreground fixed inset-0 z-50 flex flex-col">
      {/* The app's moving ground, under glass bars and panels. */}
      <AmbientBackground />
      <header
        onMouseDown={desktop ? startWindowDrag : undefined}
        className={cn(
          // On the ground itself, like the app's player: no bar, no frame,
          // just the controls in the space above the panels.
          "relative flex h-12 shrink-0 items-center gap-3 pl-3 select-none",
          desktop && !mac ? "pr-0" : "pr-2",
        )}
        style={mac ? { paddingLeft: 84 } : undefined}
      >
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back to your singing voices"
          title="All voices (Esc)"
          onClick={() => void navigate("/voice/singing")}
        >
          <XIcon />
        </Button>
        <div className="min-w-0">{switcher}</div>
        <div ref={setMode} className="flex items-center" />
        <div ref={setSteps} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div ref={setTop} className="ml-auto flex min-w-0 items-center justify-end pr-2" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Panels" title="Panels">
              <LayoutGridIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuItem onSelect={resetBoothLayout}>Put the panels back</DropdownMenuItem>
            <p className="text-muted-foreground px-2 py-1.5 text-xs">
              Drag a panel by its header to the left, right or bottom. Drag the gaps between panels to resize them.
            </p>
          </DropdownMenuContent>
        </DropdownMenu>
        {desktop && !mac && (
          <div className="flex h-full self-stretch">
            <WindowButtons />
          </div>
        )}
      </header>

      <main className="@container min-h-0 flex-1 overflow-hidden">{children({ top, dock, steps, next, nav, mode })}</main>

      {/* The transport gets a panel of its own, in line with the ones above. */}
      <footer className="booth-panel squircle mx-2 mb-2 grid h-18 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 px-4">
        <div ref={setNav} className="flex min-w-0 items-center" />
        <div ref={setDock} className="flex justify-center" />
        <div ref={setNext} className="flex min-w-0 justify-end" />
      </footer>
    </div>,
    document.body,
  );
}

/** The voice in the top bar: click it to switch, or to start another. */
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
        <button type="button" className="group hover:bg-muted flex min-w-0 items-center gap-2.5 rounded-md py-1 pr-2 pl-1 text-left">
          <span className="bg-foreground text-background font-display flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-extrabold uppercase">
            {selected.name.slice(0, 1)}
          </span>
          <span className="font-heading truncate text-base font-semibold">{selected.name}</span>
          <ChevronDownIcon className="text-muted-foreground group-hover:text-foreground size-4 shrink-0" />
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

function VoiceFlow({ voice, slots }: { voice: Voice; slots: ShellSlots }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const coach = useVoiceCoach(voice.id);
  const [jobId, setJobId] = useState<string | null>(null);
  const { job } = useJobStream(jobId);
  const info = voice.trained;
  const running = job !== null && (job.status === "queued" || job.status === "running");
  const training = info?.status === "training" || running;
  const ready = info?.status === "ready" && !training;
  const [step, setStep] = useState<Step>(ready ? "sing" : training ? "train" : "record");
  const total = clipSeconds(voice);
  const voiced = Object.values(coach.kept).reduce((n, t) => n + t.voiced, 0);
  const enough = total >= MIN_S;
  // Step 1 is where the singing comes from: sung here, or brought in. A voice
  // that already has takes from elsewhere (and none from the coach) opens on
  // Import.
  const [source, setSource] = useState<"record" | "import">(
    (voice.samples ?? []).length > 0 && Object.keys(coach.kept).length === 0 ? "import" : "record",
  );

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

  // Esc leaves, unless something open (a menu, a dialog) wants it first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("[role=dialog], [role=menu], [role=listbox]")) return;
      void navigate("/voice/singing");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  const progress = job?.progress ?? 0;
  const items: StepperItem[] = [
    {
      id: "record",
      title: "Record or import",
      note: voiced > 0 ? `${formatClock(Math.round(voiced))} sung` : `${minutes(total)} of takes`,
      state: enough ? "done" : "open",
    },
    {
      id: "train",
      title: "Check & train",
      note: training ? `${Math.round(progress * 100)}%` : ready ? `${info?.epochs ?? ""} epochs` : enough ? "Ready to start" : "Or upload takes",
      state: training ? "running" : ready ? "done" : "open",
      progress,
    },
    { id: "sing", title: "Sing", note: ready ? "Ready" : "After training", state: ready ? "open" : "locked" },
  ];

  // A trained voice is a profile, not a flow: no steps until you retrain.
  const [retraining, setRetraining] = useState(false);
  if (ready && !retraining) {
    return (
      <div className="h-full px-2 pb-2">
        <div className={cn(GLASS, "h-full overflow-hidden")}>
          <VoiceProfile
            voice={voice}
            dock={slots.dock}
            next={slots.next}
            onRetrain={() => {
              setRetraining(true);
              setStep("record");
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <InSlot to={slots.steps}>
        <Stepper items={items} current={step} onSelect={setStep} />
      </InSlot>

      {step === "record" && (
        <InSlot to={slots.mode}>
          <div className="bg-foreground/8 ml-2 flex rounded-full p-0.5 text-xs font-medium" role="radiogroup" aria-label="Where the singing comes from">
            {(["record", "import"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={source === m}
                onClick={() => setSource(m)}
                className={cn(
                  "rounded-full px-3 py-1 transition-colors",
                  source === m ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {m === "record" ? "Record" : "Import"}
              </button>
            ))}
          </div>
        </InSlot>
      )}
      {step === "record" && source === "import" && (
        <div className="h-full px-2 pb-2">
          <div className={cn(GLASS, "h-full overflow-hidden")}>
            <ImportStep
              voice={voice}
              training={training}
              slots={slots}
              onCheck={() => setStep("train")}
              onImported={() => setStep("sing")}
              onRecord={() => setSource("record")}
            />
          </div>
        </div>
      )}
      {step === "record" && source === "record" && (
        <>
          <TakeCoach voice={voice} disabled={training} slots={slots} />
          <InSlot to={slots.next}>
            {training ? (
              <Button variant="ghost" onClick={() => setStep("train")}>
                Training {Math.round(progress * 100)}%
              </Button>
            ) : ready ? (
              <Button variant="outline" onClick={() => setStep("sing")}>
                Sing
                <ArrowRightIcon />
              </Button>
            ) : (
              <Button variant={enough ? "default" : "outline"} onClick={() => setStep("train")}>
                Train
                <ArrowRightIcon />
              </Button>
            )}
          </InSlot>
        </>
      )}
      {step !== "record" && (
        <div className="h-full px-2">
          <div className={cn(GLASS, "h-full overflow-hidden")}>
            {step === "train" ? (
              <TrainStep voice={voice} job={job} training={training} slots={slots} onStarted={setJobId} onRecord={() => setStep("record")} />
            ) : (
              <SingStep voice={voice} ready={ready} slots={slots} onTrain={() => setStep("train")} />
            )}
          </div>
        </div>
      )}
    </>
  );
}

type StepperItem = {
  id: Step;
  title: string;
  note: string;
  state: "done" | "open" | "running" | "locked";
  progress?: number;
};

/** Record, Train, Sing: small, in the middle of the top bar. Training shows
 *  its progress as a ring round its number. */
function Stepper({ items, current, onSelect }: { items: StepperItem[]; current: Step; onSelect: (s: Step) => void }) {
  return (
    <nav aria-label="Steps">
      <ol className="flex items-center gap-1">
        {items.map((s, i) => {
          const on = s.id === current;
          const R = 9;
          const C = 2 * Math.PI * R;
          return (
            <li key={s.id} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden="true" className="bg-foreground/15 h-px w-4" />}
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                disabled={s.state === "locked" && !on}
                aria-current={on ? "step" : undefined}
                title={s.note}
                className={cn(
                  "flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-1 text-xs font-medium transition-colors disabled:opacity-40",
                  on ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="relative flex size-5 items-center justify-center">
                  {s.state === "running" ? (
                    <svg viewBox="0 0 22 22" className="absolute inset-0 -rotate-90" aria-hidden="true">
                      <circle cx="11" cy="11" r={R} fill="none" strokeWidth="2" className="stroke-foreground/15" />
                      <circle cx="11" cy="11" r={R} fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-signal" strokeDasharray={C} strokeDashoffset={C * (1 - (s.progress ?? 0))} />
                    </svg>
                  ) : (
                    <span
                      aria-hidden="true"
                      className={cn("absolute inset-0 rounded-full", on ? "bg-foreground" : "border-foreground/25 border")}
                    />
                  )}
                  <span className={cn("readout relative text-[10px]", on && s.state !== "running" && "text-background")}>
                    {s.state === "done" && !on ? <CheckIcon className="size-3" /> : i + 1}
                  </span>
                </span>
                <span className="hidden sm:inline">{s.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* -------------------------------------------------------------- import */

/**
 * Step 1 when the singing already exists: takes recorded somewhere else
 * (files, or a folder of them), or a voice model already trained elsewhere.
 * Takes go on to step 2 to be checked and trained like coached ones; a model
 * is ready to sing at once.
 */
function ImportStep({
  voice,
  training,
  slots,
  onCheck,
  onImported,
  onRecord,
}: {
  voice: Voice;
  training: boolean;
  slots: ShellSlots;
  onCheck: () => void;
  onImported: () => void;
  onRecord: () => void;
}) {
  const qc = useQueryClient();
  const caps = useCapabilities();
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [modelFolder, setModelFolder] = useState(false);
  const takes = (voice.samples ?? []).length;

  const addFiles = async (files: File[]) => {
    setBusy(`Adding ${files.length} take${files.length === 1 ? "" : "s"}…`);
    try {
      for (const file of files) await api.addTrainingClip(voice.id, { file: await toWav(file, file.name) });
    } catch (err) {
      toast.error("Couldn't add the takes", { description: errorMessage(err) });
    } finally {
      setBusy(null);
      void qc.invalidateQueries({ queryKey: qk.trainedVoices });
    }
  };

  const importModel = async (folder: string) => {
    setBusy("Bringing the model in…");
    try {
      const res = await fetch(`/api/voices/${voice.id}/import-model`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder_path: folder }),
      });
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { detail?: string }).detail ?? res.statusText);
      await qc.invalidateQueries({ queryKey: qk.trainedVoices });
      toast.success(`${voice.name} is ready to sing`);
      onImported();
    } catch (err) {
      toast.error("Couldn't import the model", { description: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className="h-full overflow-y-auto"
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("audio/") || /\.(wav|mp3|flac|ogg|m4a)$/i.test(f.name));
        if (files.length) void addFiles(files);
      }}
    >
      <div className="mx-auto grid max-w-6xl items-start gap-10 p-6 @4xl:grid-cols-[minmax(0,1fr)_22rem] @4xl:p-10">
        <section className="min-w-0 space-y-5">
          <div className="space-y-1">
            <h2 className="font-heading text-2xl font-semibold tracking-tight">Takes you already have</h2>
            <p className="text-muted-foreground text-sm">
              Drop recordings of you singing anywhere here, or add a file or a whole folder. Dry and solo works best: no
              backing track, reverb or harmonies. Step 2 checks how much of it is singing and which notes it covers.
            </p>
          </div>
          <div
            className={cn(
              "squircle flex min-h-32 flex-col items-center justify-center gap-1 border border-dashed p-6 text-center transition-colors",
              over ? "border-signal bg-signal/5" : "border-border",
            )}
          >
            <UploadIcon className="text-muted-foreground size-5" />
            <p className="text-sm">{busy ?? "Drop audio files here"}</p>
            <p className="text-muted-foreground text-xs">WAV, MP3, FLAC, OGG or M4A</p>
          </div>
          <TakesList voice={voice} training={training} onRecord={onRecord} />
        </section>

        <section className="space-y-3">
          <p className="label-caps text-muted-foreground">Already trained it?</p>
          <h3 className="font-heading text-lg font-semibold">Bring in a voice model</h3>
          <p className="text-muted-foreground text-sm">
            A model trained in Applio or RVC: the folder with its .pth file (and its .index, if it has one). It is ready
            to sing straight away, with nothing to train.
          </p>
          <Button
            variant="outline"
            disabled={training || busy !== null || caps.data?.filesystem === false}
            onClick={() => setModelFolder(true)}
          >
            <FolderOpenIcon />
            Choose the model's folder
          </Button>
        </section>
      </div>

      <FolderPickerDialog
        open={modelFolder}
        onOpenChange={setModelFolder}
        initialPath=""
        title="The voice model's folder"
        description="The folder that holds the model's .pth file, and its .index if it has one."
        onSelect={(path) => {
          setModelFolder(false);
          void importModel(path);
        }}
      />

      <InSlot to={slots.dock}>
        <Button size="lg" onClick={onCheck} disabled={takes === 0}>
          Check {takes > 0 ? `these ${takes} take${takes === 1 ? "" : "s"}` : "the takes"}
          <ArrowRightIcon />
        </Button>
      </InSlot>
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
  slots,
  onStarted,
  onRecord,
}: {
  voice: Voice;
  job: Job | null;
  training: boolean;
  slots: ShellSlots;
  onStarted: (id: string) => void;
  onRecord: () => void;
}) {
  const coach = useVoiceCoach(voice.id);
  const byClip = new Map(Object.values(coach.kept).map((t) => [t.sampleId, t]));
  // Takes the coach did not record are read here (lib/take-analysis.ts), so
  // every take, sung or imported, is judged the same way.
  const [readings, setReadings] = useState<Record<string, TakeReading>>({});
  const sampleKey = (voice.samples ?? []).map((s) => s.id).join(",");
  useEffect(() => {
    let live = true;
    for (const s of voice.samples ?? []) {
      if (byClip.has(s.id) || !s.file) continue;
      void readTake(s.file).then((r) => live && setReadings((prev) => ({ ...prev, [s.id]: r })));
    }
    return () => {
      live = false;
    };
    // The takes, not the map rebuilt each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleKey]);
  const strip = (voice.samples ?? []).map((s) => ({
    id: s.id,
    seconds: s.duration_s ?? 0,
    voiced: byClip.get(s.id)?.voiced ?? readings[s.id]?.voiced ?? null,
  }));
  const total = clipSeconds(voice);
  const stats = [...Object.values(coach.kept), ...Object.values(readings)];
  const voiced = stats.reduce((n, t) => n + t.voiced, 0);
  const cov = sumCoverage(stats.map((t) => ({ seconds: t.seconds, voiced: t.voiced, notes: t.notes, peak: 0 })));
  const sungNotes = Object.entries(cov).filter(([, v]) => v > 0.2).map(([m]) => Number(m));
  const low = Math.min(coach.low, ...sungNotes);
  const high = Math.max(coach.high, ...sungNotes);
  const thin = voiced > 0 ? thinBands(cov, coach.low, coach.high) : [];
  const pending = (voice.samples ?? []).filter((s) => !byClip.has(s.id) && !readings[s.id]).length;
  const clipped = (voice.samples ?? []).filter((s) => (readings[s.id]?.clipped ?? 0) > 0.001).length;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto grid max-w-6xl items-start gap-10 p-6 @4xl:grid-cols-[minmax(0,1fr)_24rem] @4xl:p-10">
        <section className="min-w-0 space-y-5">
          <div className="space-y-1">
            <h2 className="font-heading text-2xl font-semibold tracking-tight">What it learns from</h2>
            <p className="text-muted-foreground text-sm">
              {(voice.samples ?? []).length} takes, {minutes(total)} of audio
              {voiced > 0 ? `, ${minutes(voiced)} of it actual singing` : ""}
              {pending > 0 ? ` (checking ${pending} more…)` : ""}. Five minutes of singing across your range makes a good
              voice; one minute is the least that trains.
            </p>
          </div>
          <DatasetStrip takes={strip} goalS={GOOD_S} minS={MIN_S} />
          {voiced > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="label-caps text-muted-foreground">Where the singing is</h3>
                <p className="text-muted-foreground text-xs">
                  {thin.length ? `Thin: ${thin.join(", ")}. A few minutes there would help most.` : "Your range is covered."}
                  {clipped > 0 ? ` ${clipped} take${clipped === 1 ? " is" : "s are"} clipped: re-record ${clipped === 1 ? "it" : "them"} quieter.` : ""}
                </p>
              </div>
              <CoverageKeys coverage={cov} low={low} high={high} className="[&>div:first-child]:h-20" />
            </div>
          )}
          <TakesList voice={voice} training={training} onRecord={onRecord} readings={readings} />
        </section>
        <TrainPanel voice={voice} job={job} training={training} slots={slots} onStarted={onStarted} />
      </div>
    </div>
  );
}

/** The run: what has to be in place, how long, and the run itself. Its
 *  button is in the dock, where the record button is on Record. */
function TrainPanel({
  voice,
  job,
  training,
  slots,
  onStarted,
}: {
  voice: Voice;
  job: Job | null;
  training: boolean;
  slots: ShellSlots;
  onStarted: (id: string) => void;
}) {
  const caps = useCapabilities();
  const trainer = useTrainerStatus();
  const train = useTrainVoice();
  const cancel = useCancelJob();
  const [epochs, setEpochs] = useState(100);
  const total = clipSeconds(voice);
  const info = voice.trained;
  const canTrain = !training && total >= MIN_S && trainer.data?.installed === true && caps.data?.local_models !== false;
  const epochMatch = /epoch (\d+) of (\d+)/.exec(job?.message ?? "");
  const stage = stageOf(job?.message);
  const pct = Math.round((job?.progress ?? 0) * 100);

  return (
    <section className="space-y-6">
      {training ? (
        <>
          <div>
            <p className="label-caps text-signal">Training</p>
            <p className="font-display text-6xl leading-none font-extrabold tabular-nums">{pct}%</p>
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
          <p className="text-muted-foreground text-sm">
            {job?.message || "Starting"}. It runs on its own: leave this screen or close it, and Sing opens when it is
            done. Mirli&apos;s other generations wait until it finishes.
          </p>
        </>
      ) : (
        <>
          <div>
            <p className="label-caps text-muted-foreground">{info?.status === "ready" ? "Retrain" : "Train"}</p>
            <p className="font-heading text-2xl font-semibold tracking-tight">
              {total >= MIN_S ? `About ${estimateMinutes(total, epochs)} minutes` : "Not enough singing yet"}
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              On this computer&apos;s NVIDIA GPU, in the background. Your recordings never leave it.
            </p>
          </div>
          <Checklist total={total} />
          <div className="grid grid-cols-3 gap-1 rounded-md border border-border p-1" role="radiogroup" aria-label="Training length">
            {LENGTHS.map((l) => (
              <button
                key={l.epochs}
                type="button"
                role="radio"
                aria-checked={epochs === l.epochs}
                onClick={() => setEpochs(l.epochs)}
                className={cn(
                  "rounded-[4px] px-2 py-1.5 text-center transition-colors",
                  epochs === l.epochs ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="block text-sm font-medium">{l.label}</span>
                <span className="readout text-muted-foreground">{l.epochs} epochs</span>
              </button>
            ))}
          </div>
        </>
      )}

      <InSlot to={slots.dock}>
        {training ? (
          <div className="flex items-center gap-4">
            <span className="readout text-signal tabular-nums">
              {epochMatch ? `Epoch ${epochMatch[1]} of ${epochMatch[2]}` : job?.message || "Starting"}
            </span>
            {job && (
              <Button variant="outline" onClick={() => cancel.mutate(job.id)} disabled={cancel.isPending}>
                <XIcon />
                Stop training
              </Button>
            )}
          </div>
        ) : (
          <Button
            size="lg"
            disabled={!canTrain || train.isPending}
            onClick={() => train.mutate({ voiceId: voice.id, epochs }, { onSuccess: (ref) => onStarted(ref.job_id) })}
          >
            {info?.status === "ready" ? "Retrain voice" : "Train voice"}
          </Button>
        )}
      </InSlot>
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
function TakesList({
  voice,
  training,
  onRecord,
  readings = {},
}: {
  voice: Voice;
  training: boolean;
  onRecord: () => void;
  readings?: Record<string, TakeReading>;
}) {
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
            const read = readings[clip.id];
            const pct = coached
              ? Math.round((coached.voiced / Math.max(0.1, coached.seconds)) * 100)
              : read
                ? Math.round((read.voiced / Math.max(0.1, read.seconds)) * 100)
                : null;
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

function SingStep({ voice, ready, slots, onTrain }: { voice: Voice; ready: boolean; slots: ShellSlots; onTrain: () => void }) {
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
      <div className="flex h-full items-center justify-center p-6">
        <section className="max-w-md space-y-3 text-center">
          <h2 className="font-heading text-2xl font-semibold tracking-tight">Train it first</h2>
          <p className="text-muted-foreground">
            Once {voice.name} is trained, any vocal can be sung in it: the melody, timing and words stay, and the
            voice becomes yours.
          </p>
          <InSlot to={slots.dock}>
            <Button size="lg" onClick={onTrain}>
              Go to Train
            </Button>
          </InSlot>
        </section>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col justify-center gap-10 overflow-y-auto p-6 @4xl:p-10">
      <section className="mx-auto grid w-full max-w-5xl items-center gap-10 @3xl:grid-cols-[auto_minmax(0,1fr)]">
        <div className="text-center">
          <p className="label-caps text-muted-foreground">Sings around</p>
          <p className="font-display text-8xl leading-none font-extrabold">{centre ?? "–"}</p>
          {info?.f0_median_hz && <p className="readout text-muted-foreground mt-1">{Math.round(info.f0_median_hz)} Hz</p>}
        </div>
        <div className="max-w-xl space-y-3">
          <h2 className="font-heading text-3xl leading-tight font-semibold tracking-tight">{voice.name} is ready to sing.</h2>
          <p className="text-muted-foreground">
            Trained on {minutes(info?.dataset_s ?? 0)} for {info?.epochs} epochs
            {info?.train_s ? ` in ${minutes(info.train_s)}` : ""}. Bring any vocal, or a whole song with its backing
            track: Convert vocals strips the instrumental, moves the melody into this voice&apos;s range, and sings it
            as you.
          </p>
          <DemoSong voiceId={voice.id} name={voice.name} />
        </div>
      </section>
      <section className="mx-auto w-full max-w-5xl space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="label-caps text-muted-foreground">Where it sings</h3>
          <p className="text-muted-foreground text-xs">
            Lit: the notes you recorded with the coach. Marked: the voice&apos;s centre. A vocal far outside the lit
            range is moved by an octave to land in it.
          </p>
        </div>
        <CoverageKeys coverage={cov} low={coach.low} high={coach.high} marker={centreMidi} className="[&>div:first-child]:h-28" />
      </section>

      <InSlot to={slots.dock}>
        <Button size="lg" onClick={singInIt}>
          Sing a vocal in it
          <ArrowRightIcon />
        </Button>
      </InSlot>
      <InSlot to={slots.next}>
        <Button variant="ghost" onClick={onTrain}>
          Retrain
        </Button>
      </InSlot>
    </div>
  );
}

/** The voice's demo song, when it came with one (imported voices do). */
function DemoSong({ voiceId, name }: { voiceId: string; name: string }) {
  const [has, setHas] = useState(false);
  useEffect(() => {
    let live = true;
    void fetch(`/api/voices/${voiceId}/demo`, { method: "HEAD" }).then((r) => live && setHas(r.ok));
    return () => {
      live = false;
    };
  }, [voiceId]);
  if (!has) return null;
  return (
    <div className="space-y-1.5 pt-2">
      <p className="label-caps text-muted-foreground">Hear {name}</p>
      <audio controls preload="none" src={`/api/voices/${voiceId}/demo`} className="h-9 w-full max-w-md" />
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

export function NewVoiceDialog({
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
