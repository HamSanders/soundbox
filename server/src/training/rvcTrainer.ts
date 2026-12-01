/**
 * Training a singing voice: Applio's RVC v2 trainer, run as a Python sidecar.
 *
 * Only training needs Python. A trained voice is an ordinary RVC checkpoint
 * that audio.cpp's `rvc` family loads itself (`voice_model_path`), so the
 * inference path stays as it is everywhere else in Mirli. The spike behind
 * every choice here, with its measurements and sources, is
 * docs/singing-voice-training.md.
 *
 * The environment is found one of two ways:
 *
 *   - `MIRLI_RVC_PYTHON` and `MIRLI_RVC_APPLIO_DIR` name an existing Python
 *     and Applio checkout (an install made by hand, or the spike's).
 *   - Otherwise Mirli's own, under `<data dir>/runtimes/rvc-train`, set up on
 *     request by `installTrainer` with `uv`. Nothing is downloaded until the
 *     user asks: it is about 7 GB with PyTorch and the pretrained weights.
 *
 * Every subprocess goes through a `Spawner`, so the tests drive the whole
 * pipeline against scripted output without Python, a GPU or the network.
 */

import { spawn as nodeSpawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

/** The Applio commit the spike was measured on. Pinned: the project is in
 *  maintenance mode, and its CLI has changed shape before. */
export const APPLIO_COMMIT = "b04a24baec709cbfac1e4bb9e960dde730906b62";
export const APPLIO_TARBALL = `https://codeload.github.com/IAHispano/Applio/tar.gz/${APPLIO_COMMIT}`;

/** The model rate. 40 kHz matches the HiFi-GAN pretrains Applio ships. */
export const TRAIN_SAMPLE_RATE = 40_000;

/**
 * What the trainer needs from Applio's requirements, pinned to the versions
 * the spike ran. Its web UI, TTS and realtime packages are left out.
 */
export const TRAINER_REQUIREMENTS = [
  "click==8.1.8",
  "numpy==2.4.6",
  "requests==2.34.2",
  "tqdm==4.68.4",
  "faiss-cpu==1.14.3",
  "librosa==0.11.0",
  "scipy==1.17.1",
  "soundfile==0.14.0",
  "stftpitchshift==2.0",
  "soxr==1.1.0",
  "torch==2.11.0",
  "torchaudio==2.11.0",
  "torchcrepe==0.0.24",
  "torchfcpe==0.0.4",
  "einops==0.8.2",
  "transformers==5.13.1",
  "tensorboard==2.21.0",
  "matplotlib==3.11.0",
];

/** CUDA 12.8 wheels: the first that run on Blackwell (RTX 50-series). */
export const TORCH_INDEX = "https://download.pytorch.org/whl/cu128";

/* ------------------------------------------------------------- subprocesses */

export interface SpawnOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
}

/** The slice of a child process the trainer uses. */
export interface ChildLike {
  readonly pid?: number | undefined;
  stdout: NodeJS.ReadableStream | null;
  stderr: NodeJS.ReadableStream | null;
  on(event: "close", listener: (code: number | null) => void): unknown;
  on(event: "error", listener: (err: Error) => void): unknown;
  kill(signal?: NodeJS.Signals): boolean;
}

export type Spawner = (command: string, args: string[], options: SpawnOptions) => ChildLike;

export const defaultSpawner: Spawner = (command, args, options) =>
  nodeSpawn(command, args, {
    cwd: options.cwd,
    env: options.env,
    windowsHide: true,
    // Its own process group on POSIX, so a cancel can take the data-loader
    // workers with it (see killTree).
    detached: process.platform !== "win32",
  }) as ChildProcess;

/** Stop a process and everything it started. Training forks data-loader
 *  workers, and killing only the parent leaves them holding the GPU. */
export function killTree(child: ChildLike): void {
  const pid = child.pid;
  if (pid === undefined) {
    child.kill();
    return;
  }
  if (process.platform === "win32") {
    nodeSpawn("taskkill", ["/pid", String(pid), "/T", "/F"], { windowsHide: true }).on("error", () => {});
    return;
  }
  try {
    process.kill(-pid, "SIGKILL");
  } catch {
    child.kill("SIGKILL");
  }
}

export class TrainingCancelled extends Error {
  constructor() {
    super("Training was cancelled.");
    this.name = "TrainingCancelled";
  }
}

export class TrainingFailed extends Error {
  constructor(message: string, readonly tail: string) {
    super(tail ? `${message}\n\n${tail}` : message);
    this.name = "TrainingFailed";
  }
}

export interface RunControl {
  spawn?: Spawner;
  /** Asked every half second; true stops the run. */
  isCancelled?: () => boolean;
  /** Each line of output, stdout and stderr together. Progress bars that
   *  redraw with `\r` arrive as separate lines. */
  onLine?: (line: string) => void;
}

/**
 * Run one command to the end and return its last lines of output.
 *
 * Resolves with the output tail whatever the exit code: Applio's CLI prints
 * "… failed" and still exits 0, so callers judge success by the files a step
 * leaves behind, not by the code. Rejects only on cancel or a spawn error.
 */
export function runCommand(
  command: string,
  args: string[],
  options: SpawnOptions,
  control: RunControl = {},
): Promise<{ code: number | null; tail: string }> {
  const spawn = control.spawn ?? defaultSpawner;
  return new Promise((resolve, reject) => {
    let child: ChildLike;
    try {
      child = spawn(command, args, options);
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
      return;
    }
    const tail: string[] = [];
    let partial = "";
    const take = (chunk: Buffer | string) => {
      partial += chunk.toString();
      const parts = partial.split(/\r\n|\r|\n/);
      partial = parts.pop() ?? "";
      for (const line of parts) {
        if (!line.trim()) continue;
        tail.push(line);
        if (tail.length > 40) tail.shift();
        control.onLine?.(line);
      }
    };
    child.stdout?.on("data", take);
    child.stderr?.on("data", take);

    let cancelled = false;
    const timer = setInterval(() => {
      if (!cancelled && control.isCancelled?.()) {
        cancelled = true;
        killTree(child);
      }
    }, 500);

    child.on("error", (err) => {
      clearInterval(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearInterval(timer);
      if (partial.trim()) {
        tail.push(partial);
        control.onLine?.(partial);
      }
      if (cancelled) reject(new TrainingCancelled());
      else resolve({ code, tail: tail.join("\n") });
    });
  });
}

/* -------------------------------------------------------------- environment */

export interface TrainerRuntime {
  source: "env" | "managed";
  python: string;
  applioDir: string;
  /** The managed environment's root, where install writes. Null for "env". */
  root: string | null;
}

function venvPython(venv: string): string {
  return process.platform === "win32" ? join(venv, "Scripts", "python.exe") : join(venv, "bin", "python");
}

/** Where the trainer lives: the env override, else Mirli's own. */
export function resolveRuntime(runtimesDir: string, env: NodeJS.ProcessEnv = process.env): TrainerRuntime {
  const python = env["MIRLI_RVC_PYTHON"]?.trim();
  const applio = env["MIRLI_RVC_APPLIO_DIR"]?.trim();
  if (python && applio) return { source: "env", python, applioDir: applio, root: null };
  const root = join(runtimesDir, "rvc-train");
  return { source: "managed", python: venvPython(join(root, "venv")), applioDir: join(root, "applio"), root };
}

const MARKER = "installed.json";

/** True when the trainer can run: Python and Applio are there, and, for the
 *  managed environment, the install finished (it writes a marker last). */
export function isInstalled(runtime: TrainerRuntime): boolean {
  if (!existsSync(runtime.python) || !existsSync(join(runtime.applioDir, "core.py"))) return false;
  return runtime.root === null || existsSync(join(runtime.root, MARKER));
}

/** Why this machine cannot train, or null. Checked before offering install. */
export function platformProblem(platform: NodeJS.Platform = process.platform): string | null {
  if (platform === "darwin") {
    return "Training a voice needs an NVIDIA GPU, so it is not available on a Mac yet.";
  }
  return null;
}

export type InstallProgress = (fraction: number, message: string) => void;

/**
 * Set up Mirli's own trainer environment, about 7 GB.
 *
 * Applio at the pinned commit, a Python 3.11 venv made by `uv`, PyTorch from
 * the CUDA 12.8 index, then Applio's own downloader for the pretrained
 * weights. Written to a staging folder and moved into place, with a marker
 * last, so a cancelled or failed install never looks installed.
 */
export async function installTrainer(
  runtime: TrainerRuntime,
  options: RunControl & {
    progress?: InstallProgress;
    uv?: string;
    fetchImpl?: typeof fetch;
  } = {},
): Promise<void> {
  if (runtime.root === null) {
    throw new TrainingFailed(
      "The trainer comes from MIRLI_RVC_PYTHON and MIRLI_RVC_APPLIO_DIR, so Mirli does not install it.",
      "",
    );
  }
  const problem = platformProblem();
  if (problem) throw new TrainingFailed(problem, "");
  const progress = options.progress ?? (() => {});
  const uv = options.uv ?? process.env["MIRLI_UV"] ?? "uv";
  const root = runtime.root;
  const control: RunControl = { ...options };
  const check = () => {
    if (options.isCancelled?.()) throw new TrainingCancelled();
  };

  progress(0.01, "Checking for uv");
  try {
    await runCommand(uv, ["--version"], {}, control);
  } catch (err) {
    if (err instanceof TrainingCancelled) throw err;
    throw new TrainingFailed(
      "Setting up the trainer needs uv, the Python installer. Install it from " +
        "https://docs.astral.sh/uv/getting-started/installation/ and try again.",
      "",
    );
  }

  await mkdir(root, { recursive: true });
  const staging = join(root, "applio-staging");
  await rm(staging, { recursive: true, force: true });
  await mkdir(staging, { recursive: true });

  progress(0.03, "Downloading Applio");
  const fetchImpl = options.fetchImpl ?? fetch;
  const resp = await fetchImpl(APPLIO_TARBALL);
  if (!resp.ok) throw new TrainingFailed(`Could not download Applio (HTTP ${resp.status}).`, "");
  const tarball = join(root, "applio.tar.gz");
  await writeFile(tarball, Buffer.from(await resp.arrayBuffer()));
  check();
  // bsdtar on Windows 10+ and tar everywhere else read a .tar.gz.
  const untar = await runCommand("tar", ["-xzf", tarball, "-C", staging, "--strip-components=1"], {}, control);
  if (!existsSync(join(staging, "core.py"))) {
    throw new TrainingFailed("Could not unpack Applio.", untar.tail);
  }
  await rm(runtime.applioDir, { recursive: true, force: true });
  await rename(staging, runtime.applioDir);
  await rm(tarball, { force: true });

  progress(0.08, "Creating the Python environment");
  const venv = join(root, "venv");
  const made = await runCommand(uv, ["venv", "--python", "3.11", venv], {}, control);
  if (!existsSync(runtime.python)) throw new TrainingFailed("uv could not create the environment.", made.tail);
  check();

  progress(0.12, "Installing PyTorch and the trainer (several GB)");
  const requirements = join(root, "requirements.txt");
  await writeFile(requirements, TRAINER_REQUIREMENTS.join("\n") + "\n");
  const pip = await runCommand(
    uv,
    [
      "pip", "install", "--python", runtime.python, "-r", requirements,
      "--extra-index-url", TORCH_INDEX, "--index-strategy", "unsafe-best-match",
    ],
    {},
    control,
  );
  if (pip.code !== 0) throw new TrainingFailed("Installing the trainer's packages failed.", pip.tail);
  check();

  progress(0.6, "Downloading the pretrained weights (about 2 GB)");
  const pre = await runCommand(
    runtime.python,
    ["core.py", "prerequisites", "--pretraineds-hifigan", "--models", "--no-exe"],
    { cwd: runtime.applioDir, env: pythonEnv() },
    control,
  );
  if (!existsSync(join(runtime.applioDir, "rvc", "models", "predictors", "rmvpe.pt"))) {
    throw new TrainingFailed("Downloading the pretrained weights failed.", pre.tail);
  }

  await writeFile(
    join(root, MARKER),
    JSON.stringify({ applio_commit: APPLIO_COMMIT, installed_at: new Date().toISOString() }, null, 2),
  );
  progress(1, "Trainer installed");
}

function pythonEnv(): NodeJS.ProcessEnv {
  // Unbuffered so epoch lines arrive as they happen; UTF-8 so a non-ASCII
  // path in a Windows user name does not crash the logger.
  return { ...process.env, PYTHONUNBUFFERED: "1", PYTHONUTF8: "1" };
}

/* ----------------------------------------------------------------- training */

export type TrainPhase = "preprocess" | "extract" | "train" | "package";

export interface TrainOptions extends RunControl {
  runtime: TrainerRuntime;
  /** A folder of WAV clips: the training set, whole takes or short clips. */
  datasetDir: string;
  /** Where model.pth and model.index are written. */
  outDir: string;
  /** Applio's experiment name, also its folder under `<applio>/logs`. */
  workName: string;
  epochs: number;
  batchSize: number;
  cpuCores?: number;
  progress?: (phase: TrainPhase, fraction: number, message: string) => void;
}

export interface TrainResult {
  modelPath: string;
  indexPath: string | null;
  f0MedianHz: number | null;
}

/** Overall progress given to each phase. Training is nearly all of it. */
const PHASE_SPAN: Record<TrainPhase, [number, number]> = {
  preprocess: [0, 0.03],
  extract: [0.03, 0.1],
  train: [0.1, 0.96],
  package: [0.96, 1],
};

/** `epoch=12 |` in Applio's training log. */
const EPOCH_LINE = /\bepoch=(\d+)\s*\|/;

/**
 * Re-save Applio's checkpoint in the original RVC layout audio.cpp expects
 * (it refuses Applio's bool `f0` with "missing integer metadata: f0"), and
 * work out the median pitch of the training audio from the f0 files the
 * extract step left. Prints one JSON line.
 */
export const PACKAGE_SCRIPT = `
import json, os, sys, glob
from collections import OrderedDict
import numpy as np
import torch
src, dst, f0dir = sys.argv[1], sys.argv[2], sys.argv[3]
d = torch.load(src, map_location="cpu", weights_only=False)
sr = d.get("sr", 40000)
tags = {32000: "32k", 40000: "40k", 48000: "48k"}
sr_tag = tags.get(sr, sr) if isinstance(sr, int) else sr
out = OrderedDict(weight=d["weight"], config=d["config"], info="%sepoch" % d.get("epoch", 0),
                  sr=sr_tag, f0=int(bool(d.get("f0", 1))), version=d.get("version", "v2"))
torch.save(out, dst)
vals = []
for p in glob.glob(os.path.join(f0dir, "*.npy")):
    a = np.load(p).astype("float64").ravel()
    vals.append(a[a > 40])
v = np.concatenate(vals) if vals else np.array([])
median = float(np.median(v)) if v.size else None
print("MIRLI_PACKAGE " + json.dumps({"f0_median_hz": median, "sr": sr_tag}))
`;

async function nonEmptyDir(dir: string): Promise<boolean> {
  try {
    return (await readdir(dir)).length > 0;
  } catch {
    return false;
  }
}

/** The newest `<name>_<E>e_<S>s.pth` Applio wrote: the inference model. */
async function finalWeights(logDir: string, workName: string): Promise<string | null> {
  const pattern = new RegExp(`^${workName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}_(\\d+)e_(\\d+)s\\.pth$`);
  let best: { path: string; epoch: number } | null = null;
  for (const name of await readdir(logDir).catch(() => [] as string[])) {
    const m = pattern.exec(name);
    if (!m) continue;
    const epoch = Number(m[1]);
    if (!best || epoch > best.epoch) best = { path: join(logDir, name), epoch };
  }
  return best?.path ?? null;
}

async function findIndex(logDir: string): Promise<string | null> {
  for (const name of await readdir(logDir).catch(() => [] as string[])) {
    if (name.endsWith(".index")) return join(logDir, name);
  }
  return null;
}

/**
 * Train one voice from a folder of clips.
 *
 * preprocess (slice on silence, resample) → extract (RMVPE pitch, ContentVec
 * features) → train (and build the FAISS index) → package. Applio's working
 * folder, with its 1.3 GB of resumable checkpoints, is deleted at the end
 * whatever happens; only model.pth and model.index are kept.
 */
export async function trainVoice(options: TrainOptions): Promise<TrainResult> {
  const { runtime, workName, epochs } = options;
  const report = (phase: TrainPhase, within: number, message: string) => {
    const [a, b] = PHASE_SPAN[phase];
    options.progress?.(phase, a + (b - a) * Math.max(0, Math.min(1, within)), message);
  };
  const cores = String(options.cpuCores ?? 4);
  const cwd = runtime.applioDir;
  const env = pythonEnv();
  const logDir = join(runtime.applioDir, "logs", workName);
  const control: RunControl = { spawn: options.spawn, isCancelled: options.isCancelled };
  const core = (args: string[], onLine?: (line: string) => void) =>
    runCommand(runtime.python, ["core.py", ...args], { cwd, env }, { ...control, onLine: (l) => {
      options.onLine?.(l);
      onLine?.(l);
    } });

  await rm(logDir, { recursive: true, force: true });
  try {
    report("preprocess", 0, "Slicing the clips");
    const pre = await core([
      "preprocess", "--model-name", workName, "--dataset-path", options.datasetDir,
      "--sample-rate", String(TRAIN_SAMPLE_RATE), "--cpu-cores", cores,
      "--cut-preprocess", "Automatic", "--normalization-mode", "post",
    ]);
    if (!(await nonEmptyDir(join(logDir, "sliced_audios")))) {
      throw new TrainingFailed("Preparing the clips failed. Are they readable WAV files with singing in them?", pre.tail);
    }

    report("extract", 0, "Reading pitch and features");
    const ext = await core([
      "extract", "--model-name", workName, "--f0-method", "rmvpe", "--cpu-cores", cores,
      "--gpu", "0", "--sample-rate", String(TRAIN_SAMPLE_RATE), "--embedder-model", "contentvec",
    ]);
    if (!(await nonEmptyDir(join(logDir, "extracted")))) {
      throw new TrainingFailed("Reading pitch and features failed.", ext.tail);
    }

    report("train", 0, `Training, epoch 0 of ${epochs}`);
    const train = await core(
      [
        "train", "--model-name", workName, "--save-every-epoch", String(Math.min(50, epochs)),
        "--save-only-latest", "--total-epoch", String(epochs), "--sample-rate", String(TRAIN_SAMPLE_RATE),
        "--batch-size", String(options.batchSize), "--gpu", "0", "--pretrained",
        "--index-algorithm", "Auto", "--vocoder", "HiFi-GAN",
      ],
      (line) => {
        const m = EPOCH_LINE.exec(line);
        if (!m) return;
        const epoch = Number(m[1]);
        report("train", epoch / epochs, `Training, epoch ${epoch} of ${epochs}`);
      },
    );
    const weights = await finalWeights(logDir, workName);
    if (weights === null) {
      throw new TrainingFailed(
        /out of memory/i.test(train.tail)
          ? "The GPU ran out of memory. Close other GPU apps, or train with a smaller batch size."
          : "Training failed.",
        train.tail,
      );
    }

    report("package", 0, "Saving the voice");
    await mkdir(options.outDir, { recursive: true });
    const modelPath = join(options.outDir, "model.pth");
    const script = join(logDir, "mirli_package.py");
    await writeFile(script, PACKAGE_SCRIPT);
    let packaged: { f0_median_hz: number | null } | null = null;
    const pkg = await runCommand(
      runtime.python,
      ["-I", script, weights, modelPath, join(logDir, "f0_voiced")],
      { cwd, env },
      {
        ...control,
        onLine: (line) => {
          if (line.startsWith("MIRLI_PACKAGE ")) packaged = JSON.parse(line.slice(14)) as { f0_median_hz: number | null };
        },
      },
    );
    if (!existsSync(modelPath) || packaged === null) {
      throw new TrainingFailed("Saving the trained voice failed.", pkg.tail);
    }
    const index = await findIndex(logDir);
    let indexPath: string | null = null;
    if (index !== null) {
      indexPath = join(options.outDir, "model.index");
      await copyFile(index, indexPath);
    }
    report("package", 1, "Done");
    return { modelPath, indexPath, f0MedianHz: (packaged as { f0_median_hz: number | null }).f0_median_hz };
  } finally {
    await rm(logDir, { recursive: true, force: true }).catch(() => {});
  }
}

/** Size of a file, or null when it is not there. */
export async function fileSize(path: string): Promise<number | null> {
  try {
    return (await stat(path)).size;
  } catch {
    return null;
  }
}
