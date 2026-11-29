/**
 * /tools/bpm-key-finder: tempo, key and Camelot code of a song, worked out in
 * the browser. One centred column (src/tools/ui.tsx), nothing else.
 *
 * Nothing is uploaded: a dropped file, or a few seconds recorded from the
 * microphone, is decoded with the Web Audio API and analysed by
 * src/tools/analyze.ts on this machine.
 */

import { MicIcon, SquareIcon, XIcon } from "@/lib/icons";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { type Analysis, analyze, camelotNeighbours, mixDown } from "../../tools/analyze";
import { decodeFile } from "../../tools/free-api";
import { listen, MicError, type MicSession } from "../../tools/mic";
import { DropZone, formatDuration, MirliLine, ToolPage } from "../../tools/ui";

type Phase =
  | { kind: "idle" }
  | { kind: "listening"; elapsed: number }
  | { kind: "working" }
  | { kind: "done"; result: Analysis }
  | { kind: "error"; message: string };

interface Heard {
  name: string;
  seconds: number;
  fromMic: boolean;
}

const MAX_ANALYSE_S = 180;
/** How long the microphone listens. Tempo needs a few bars; key settles in about ten seconds. */
const LISTEN_S = 15;
/** Shorter than this and the tempo reading is mostly noise. */
const MIN_LISTEN_S = 6;

export function BpmKeyFinderPage() {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [heard, setHeard] = useState<Heard | null>(null);
  const mic = useRef<MicSession | null>(null);

  // Close the microphone if the page is left mid-recording.
  useEffect(() => () => mic.current?.stop(), []);

  async function analyseBlob(blob: Blob, name: string, fromMic: boolean) {
    setPhase({ kind: "working" });
    let buffer: AudioBuffer;
    try {
      buffer = await decodeFile(blob);
    } catch {
      // A recording only fails to decode when the input sent no audio at all (a muted or virtual device).
      setPhase({
        kind: "error",
        message: fromMic
          ? "The microphone sent no sound. Check it's the right input and not muted, then try again."
          : "We couldn't read that file. Try an MP3, WAV, FLAC, M4A or OGG.",
      });
      return;
    }
    if (fromMic && buffer.duration < MIN_LISTEN_S - 0.5) {
      setPhase({ kind: "error", message: `That was too short to read. Let it listen for at least ${MIN_LISTEN_S} seconds.` });
      return;
    }
    // Yield so the "Reading" state paints before the work starts.
    await new Promise((r) => setTimeout(r, 30));
    const chans = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
    const mono = mixDown(chans);
    if (fromMic && rms(mono) < 0.003) {
      setPhase({ kind: "error", message: "The microphone heard almost nothing. Turn the music up or move closer, then try again." });
      return;
    }
    const len = Math.min(mono.length, buffer.sampleRate * MAX_ANALYSE_S);
    const from = Math.max(0, Math.floor((mono.length - len) / 2));
    const result = analyze(mono.subarray(from, from + len), buffer.sampleRate);
    setHeard({ name, seconds: buffer.duration, fromMic });
    setPhase({ kind: "done", result });
  }

  async function startListening() {
    setHeard(null);
    setPhase({ kind: "listening", elapsed: 0 });
    let session: MicSession;
    try {
      session = await listen(LISTEN_S, (elapsed) => setPhase({ kind: "listening", elapsed }));
    } catch (e) {
      setPhase({ kind: "error", message: e instanceof MicError ? e.message : "Couldn't start the microphone." });
      return;
    }
    mic.current = session;
    let blob: Blob;
    try {
      blob = await session.done;
    } catch {
      setPhase({ kind: "error", message: "The recording failed. Try again." });
      return;
    } finally {
      mic.current = null;
    }
    await analyseBlob(blob, "Microphone", true);
  }

  function reset() {
    setHeard(null);
    setPhase({ kind: "idle" });
  }

  const busy = phase.kind === "working" || phase.kind === "listening";
  const result = phase.kind === "done" ? phase.result : null;
  const sure = (c: number) => (c > 0.66 ? "sure" : c > 0.33 ? "fairly sure" : "a guess");

  return (
    <ToolPage title="Find the tempo and key of any song" lede="Drop in a track or play it to your microphone. It runs in your browser, so nothing is uploaded.">
      <SeoHead
        title="Free BPM and key finder: tempo and key of any song | Mirli"
        description="Find the BPM and musical key of a song in your browser, from a file or through your microphone. Nothing is uploaded. Shows the Camelot code for DJs, plus half- and double-time tempos."
        path="/tools/bpm-key-finder"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Mirli BPM and key finder",
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Any (browser)",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
        ]}
      />

      {result && heard ? (
        <div className="border-border rounded-md border">
          <div className="border-border flex items-center gap-3 border-b px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{heard.fromMic ? "Heard through the microphone" : heard.name.replace(/\.[^.]+$/, "")}</p>
              <p className="readout text-muted-foreground">{formatDuration(heard.seconds)} · read on this computer</p>
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Start again" onClick={reset}>
              <XIcon />
            </Button>
          </div>
          <dl className="divide-border grid grid-cols-3 divide-x text-center">
            <Reading label="Tempo" value={String(Math.round(result.bpm))} note={`BPM · ${sure(result.bpmConfidence)}`} />
            <Reading label="Key" value={`${result.key}${result.mode === "minor" ? "m" : ""}`} note={`${result.mode} · ${sure(result.keyConfidence)}`} />
            <Reading label="Camelot" value={result.camelot} note="for mixing" />
          </dl>
          <p className="readout text-muted-foreground border-border border-t px-4 py-3 text-center">
            {result.bpmAlt ? `Or ${Math.round(result.bpmAlt)} BPM at half or double time · ` : ""}Mixes with {camelotNeighbours(result.camelot).join(", ")}
          </p>
        </div>
      ) : phase.kind === "listening" ? (
        <div className="border-border flex flex-col items-center gap-3 rounded-md border px-6 py-14 text-center">
          <p className="inline-flex items-center gap-2 font-medium">
            <span className="bg-signal size-1.5 rounded-full" aria-hidden="true" />
            Listening… {Math.floor(phase.elapsed)} / {LISTEN_S} s
          </p>
          <div className="bg-muted h-px w-48 overflow-hidden" role="progressbar" aria-label="Listening" aria-valuemin={0} aria-valuemax={LISTEN_S} aria-valuenow={Math.round(phase.elapsed)}>
            <div className="bg-foreground h-full" style={{ width: `${(phase.elapsed / LISTEN_S) * 100}%` }} />
          </div>
          <p className="readout text-muted-foreground">Play the song out loud nearby</p>
        </div>
      ) : (
        <DropZone onFile={(f) => void analyseBlob(f, f.name, false)} disabled={busy} hint={phase.kind === "working" ? "Reading…" : "MP3, WAV, FLAC, M4A or OGG. Stays on your computer."} />
      )}

      <div className="mt-6 flex justify-center">
        {phase.kind === "listening" ? (
          <Button size="lg" variant="outline" onClick={() => mic.current?.stop()} disabled={phase.elapsed < MIN_LISTEN_S}>
            <SquareIcon />
            {phase.elapsed < MIN_LISTEN_S ? "Listening…" : "Stop and read"}
          </Button>
        ) : (
          <Button size="lg" variant="outline" onClick={() => void startListening()} disabled={busy}>
            <MicIcon />
            {heard?.fromMic ? "Listen again" : "Use the microphone instead"}
          </Button>
        )}
      </div>

      <div aria-live="polite">
        {phase.kind === "error" ? (
          <p role="alert" className="text-danger mt-4 text-center text-sm">
            {phase.message}
          </p>
        ) : null}
        {result ? (
          <MirliLine>
            {heard?.fromMic ? (
              "Mirli makes the loop or bassline to match, in that key, on your own computer."
            ) : (
              <>
                Want the vocals out?{" "}
                <Link to="/tools/vocal-remover" className="text-foreground underline underline-offset-4">
                  Try the vocal remover
                </Link>
                . Or make a loop in that key with Mirli.
              </>
            )}
          </MirliLine>
        ) : null}
      </div>
    </ToolPage>
  );
}

function Reading({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="px-2 py-6">
      <dt className="label-caps text-muted-foreground">{label}</dt>
      {/* Not uppercase: "Am" is A minor, "AM" reads as a time of day. */}
      <dd className="font-heading mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{value}</dd>
      <dd className="readout text-muted-foreground mt-1">{note}</dd>
    </div>
  );
}

function rms(x: Float32Array): number {
  let s = 0;
  for (let i = 0; i < x.length; i++) s += x[i] * x[i];
  return Math.sqrt(s / Math.max(1, x.length));
}
