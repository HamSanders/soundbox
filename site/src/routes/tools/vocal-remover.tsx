/**
 * /tools/vocal-remover: drop a song, get the vocals and the instrumental back
 * as two MP3s. One centred column (src/tools/ui.tsx), nothing else.
 *
 * The browser checks the file (type, size, length) and works out its tempo
 * and key locally. The song then goes to Mirli Cloud's free-tools API
 * (src/tools/free-api.ts), which splits it with Mel-Band RoFormer. Uploads are
 * deleted once split; results after 24 hours. The service decides how many
 * splits a visitor gets; this page only shows what it says.
 */

import { XIcon } from "@/lib/icons";
import { useEffect, useRef, useState } from "react";

import { SeoHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { type Analysis, analyze, mixDown } from "../../tools/analyze";
import { decodeFile, FreeError, freeStatus, guessMime, mountTurnstile, separate, type Stems, UPLOAD_HINTS } from "../../tools/free-api";
import { DropZone, formatDuration, MirliLine, ResultRow, ToolPage, usePlayer } from "../../tools/ui";

type Phase =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "working"; stage: "uploading" | "queued" | "running"; fraction?: number }
  | { kind: "done"; stems: Stems }
  | { kind: "error"; message: string };

interface Song {
  file: File;
  seconds: number;
}

const STEMS = [
  { key: "vocals", title: "Vocals", note: "Acapella · MP3" },
  { key: "instrumental", title: "Instrumental", note: "Karaoke · MP3" },
] as const;

export function VocalRemoverPage() {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [open, setOpen] = useState<{ open: boolean; reason?: string } | null>(null);
  const [rights, setRights] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [song, setSong] = useState<Song | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const captcha = useRef<HTMLDivElement>(null);
  const resetCaptcha = useRef<() => void>(() => {});
  const player = usePlayer();

  useEffect(() => {
    freeStatus()
      .then(setOpen)
      .catch(() => setOpen({ open: false, reason: "unreachable" }));
    if (captcha.current) {
      void mountTurnstile(captcha.current, setToken)
        .then((r) => (resetCaptcha.current = r))
        .catch(() => setToken(null));
    }
  }, []);

  async function onFile(file: File) {
    const mime = file.type || guessMime(file.name);
    if (!mime.startsWith("audio/")) {
      setPhase({ kind: "error", message: "That isn't an audio file. Use an MP3, WAV, FLAC, M4A or OGG." });
      return;
    }
    if (file.size > UPLOAD_HINTS.maxBytes) {
      setPhase({ kind: "error", message: "That file is too big. Try an MP3 of the same song." });
      return;
    }
    setPhase({ kind: "checking" });
    setAnalysis(null);
    let buffer: AudioBuffer;
    try {
      buffer = await decodeFile(file);
    } catch {
      setPhase({ kind: "error", message: "We couldn't read that file. Try an MP3 or WAV." });
      return;
    }
    if (buffer.duration > UPLOAD_HINTS.maxSeconds + 0.5) {
      setPhase({ kind: "error", message: `That song is ${formatDuration(buffer.duration)}. The free tool takes up to 6 minutes.` });
      return;
    }
    setSong({ file, seconds: buffer.duration });
    setPhase({ kind: "idle" });
    // Tempo and key from up to a minute in the middle, off the main path.
    setTimeout(() => {
      const chans = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      const mono = mixDown(chans);
      const len = Math.min(mono.length, buffer.sampleRate * 60);
      const from = Math.max(0, Math.floor((mono.length - len) / 2));
      setAnalysis(analyze(mono.subarray(from, from + len), buffer.sampleRate));
    }, 0);
  }

  async function split() {
    if (!song || !token) return;
    if (!rights) {
      setPhase({ kind: "error", message: "Tick the box first to confirm you have the rights to this recording." });
      return;
    }
    setPhase({ kind: "working", stage: "uploading", fraction: 0 });
    try {
      const stems = await separate(song.file, song.seconds, token, (stage, fraction) => setPhase({ kind: "working", stage, fraction }));
      setPhase({ kind: "done", stems });
    } catch (e) {
      setPhase({ kind: "error", message: e instanceof FreeError ? e.message : "Something went wrong. Try again." });
      if (e instanceof FreeError && e.code === "closed") setOpen({ open: false, reason: "daily_limit" });
    } finally {
      // A Turnstile token is single use.
      setToken(null);
      resetCaptcha.current();
    }
  }

  function reset() {
    player.stop();
    setSong(null);
    setAnalysis(null);
    setPhase({ kind: "idle" });
  }

  const busy = phase.kind === "checking" || phase.kind === "working";
  const closed = open !== null && !open.open;
  const base = song ? song.file.name.replace(/\.[^.]+$/, "") : "";
  const working =
    phase.kind === "working"
      ? phase.stage === "uploading"
        ? `Uploading ${Math.round((phase.fraction ?? 0) * 100)}%`
        : phase.stage === "queued"
          ? "Waiting for a GPU"
          : "Separating"
      : "";

  return (
    <ToolPage title="Remove the vocals from any song" lede="Get the vocals and the instrumental back as two MP3s. Free, no account.">
      <SeoHead
        title="Free AI vocal remover: split vocals and instrumental online | Mirli"
        description="Remove vocals from any song for free, in your browser. Get the acapella and the instrumental as MP3s in seconds, plus the tempo and key. No account, no watermark."
        path="/tools/vocal-remover"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Mirli vocal remover",
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Any (browser)",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
        ]}
      />

      {closed ? (
        <p className="text-muted-foreground mb-6 text-center text-sm">
          {open?.reason === "paused"
            ? "The free vocal remover is paused right now."
            : open?.reason === "unreachable"
              ? "We can't reach the vocal remover right now."
              : "Today's free splits are used up. Try again tomorrow."}
        </p>
      ) : null}

      {song ? (
        <ul className="border-border rounded-md border px-4">
          <li className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{base}</p>
              <p className="readout text-muted-foreground truncate">
                {formatDuration(song.seconds)}
                {analysis ? ` · ${Math.round(analysis.bpm)} BPM · ${analysis.key} ${analysis.mode}` : ""}
              </p>
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Choose a different song" onClick={reset} disabled={busy}>
              <XIcon />
            </Button>
          </li>
          {phase.kind === "done" || phase.kind === "working"
            ? STEMS.map((s) => (
                <ResultRow
                  key={s.key}
                  title={s.title}
                  note={phase.kind === "done" ? s.note : working}
                  url={phase.kind === "done" ? phase.stems.stems[s.key]?.url : undefined}
                  download={`${base} - ${s.key}.mp3`}
                  player={player}
                />
              ))
            : null}
        </ul>
      ) : (
        <DropZone onFile={onFile} disabled={busy || closed} hint="MP3, WAV, FLAC, M4A or OGG, up to 6 minutes" />
      )}

      {phase.kind !== "done" ? (
        <>
          <label className="text-muted-foreground mt-5 flex items-start gap-2.5 text-sm">
            <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="accent-foreground mt-0.5 size-4 shrink-0" />
            <span>I have the rights to this recording. It's deleted once it's split, the results after 24 hours.</span>
          </label>
          <div ref={captcha} className="mt-4 flex justify-center empty:hidden" />
          <div className="mt-6 flex justify-center">
            <Button size="lg" onClick={() => void split()} disabled={closed || !song || busy || !token}>
              {phase.kind === "working" ? "Splitting…" : song && !token ? "Checking you're human…" : "Split into stems"}
            </Button>
          </div>
        </>
      ) : (
        <div className="mt-6 flex justify-center">
          <Button size="lg" variant="outline" onClick={reset}>
            Split another song
          </Button>
        </div>
      )}

      <div aria-live="polite">
        {phase.kind === "error" ? (
          <p role="alert" className="text-danger mt-4 text-center text-sm">
            {phase.message}
          </p>
        ) : null}
        {phase.kind === "done" ? <MirliLine>Want drums, bass and the rest too? Mirli splits any song into four stems on your own computer.</MirliLine> : null}
      </div>
    </ToolPage>
  );
}
