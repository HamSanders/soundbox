/**
 * What the free tool pages share: one centred column (headline, one line,
 * the tool), the drop zone, a single audio player for result rows, and the
 * line that points at Mirli. Plain on purpose: the page sits inside the
 * site's own frame, so nothing here draws a second one.
 */

import { DownloadIcon, PauseIcon, PlayIcon, UploadIcon } from "@/lib/icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

export const ACCEPT = "audio/*,.mp3,.wav,.flac,.m4a,.aac,.ogg";

/** Headline, one muted sentence, then the tool, all centred like the home page. */
export function ToolPage({ title, lede, children }: { title: string; lede: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-16 pb-24 sm:pt-24">
      <h1 className="font-heading text-center text-5xl leading-[0.98] font-semibold tracking-tight text-balance xl:text-6xl">{title}</h1>
      <p className="text-muted-foreground mx-auto mt-5 max-w-md text-center text-base leading-relaxed text-pretty sm:text-lg">{lede}</p>
      <div className="mt-10">{children}</div>
    </div>
  );
}

export function DropZone({ onFile, disabled, hint }: { onFile: (f: File) => void; disabled?: boolean; hint: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={() => !disabled && input.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          input.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f && !disabled) onFile(f);
      }}
      className={cn(
        "border-border flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed px-6 py-14 text-center transition-colors",
        over && "border-foreground",
        !disabled && "hover:border-border-strong",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <UploadIcon className="text-muted-foreground size-6" aria-hidden="true" />
      <p className="mt-1 font-medium">Drop a song here, or click to choose one</p>
      <p className="readout text-muted-foreground">{hint}</p>
      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** One `<audio>` for the whole page: rows ask it to play their url. */
export function usePlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const a = new Audio();
    a.preload = "none";
    a.onplay = () => setPlaying(true);
    a.onpause = () => setPlaying(false);
    a.onended = () => setPlaying(false);
    a.ontimeupdate = () => setProgress(a.duration ? a.currentTime / a.duration : 0);
    audio.current = a;
    return () => {
      a.pause();
      audio.current = null;
    };
  }, []);

  function toggle(url: string) {
    const a = audio.current;
    if (!a) return;
    if (current === url) {
      if (a.paused) void a.play();
      else a.pause();
      return;
    }
    a.src = url;
    setCurrent(url);
    setProgress(0);
    void a.play();
  }

  function stop() {
    audio.current?.pause();
    setCurrent(null);
    setProgress(0);
  }

  return { current, playing, progress, toggle, stop };
}

export type Player = ReturnType<typeof usePlayer>;

/** A result: play, name, a note, and a download when there is one. */
export function ResultRow({
  title,
  note,
  url,
  download,
  player,
}: {
  title: string;
  note: string;
  url?: string;
  download?: string;
  player: Player;
}) {
  const on = url !== undefined && player.current === url;
  return (
    <li className="border-border relative flex items-center gap-3 border-t py-3 first:border-t-0">
      <button
        type="button"
        disabled={!url}
        onClick={() => url && player.toggle(url)}
        aria-label={on && player.playing ? `Pause ${title}` : `Play ${title}`}
        className="border-border hover:border-border-strong flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-40"
      >
        {on && player.playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        <p className="readout text-muted-foreground truncate">{note}</p>
      </div>
      {url && download ? (
        <a href={url} download={download} className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
          <DownloadIcon className="size-4" aria-hidden="true" />
          MP3
        </a>
      ) : null}
      {on ? <span className="bg-signal absolute bottom-0 left-0 h-px" style={{ width: `${player.progress * 100}%` }} aria-hidden="true" /> : null}
    </li>
  );
}

/** The one line under a result that says where to go next. */
export function MirliLine({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground mt-8 text-center text-sm leading-relaxed">
      {children}{" "}
      <Link to="/download" className="text-foreground underline underline-offset-4">
        Download Mirli
      </Link>
    </p>
  );
}

export function formatDuration(s: number): string {
  const total = Math.round(s);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
