import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clapperboard, Cloud, Cpu, Mic, Pencil, Phone, Plus, Video } from "@/lib/icons";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { WORKER_DOWN } from "@/calls/components/call-bits";
import { CharacterGrid } from "@/calls/components/character-grid";
import { calls } from "@/calls/live-client";
import { clock } from "@/calls/prefs";
import { useCallHistory, useCallStatus, useCharacters } from "@/calls/queries";

/** The Calls area's landing: who you can call and how, where calls run, the workers' state, and what you've talked. */
export function CallsHomePage() {
  const status = useCallStatus();
  const chars = useCharacters();
  const history = useCallHistory();
  const nav = useNavigate();
  const s = status.data;
  const cloud = s?.mode === "cloud";
  const voiceUp = !!s?.voice, faceUp = !!s?.face;
  const byId = new Map((chars.data ?? []).map((c) => [c.id, c]));

  return (
    <div className="grid gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1">
          <span className="font-log text-xs text-muted-foreground">calls</span>
          <h1 className="font-display text-5xl font-extrabold uppercase tracking-wide">Calls</h1>
          <p className="max-w-[60ch] text-muted-foreground">
            Real-time voice and video calls with characters, on your own GPU or Mirli Cloud. You talk, they answer out loud in their own voice, with a talking face on a video call, and you can talk over them any time.
          </p>
        </div>
        <div className="grid justify-items-end gap-3">
          <BackendPicker />
          <ServiceLine loading={status.isLoading} unreachable={status.isError} cloud={cloud} voice={voiceUp} face={faceUp ? s!.face!.engine : null} />
        </div>
      </header>

      {!status.isLoading && !voiceUp && !cloud ? (
        <p className="rounded-lg border border-border bg-card px-4 py-3 font-log text-sm text-muted-foreground" role="status" data-testid="worker-down">
          {status.isError ? `Can't reach the Mirli server: ${(status.error as Error).message}` : WORKER_DOWN}
        </p>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2">
        <Link to="/calls/voice" className="grid gap-2 rounded-xl border border-border bg-card p-5 hover:border-border-strong" data-testid="voice-call-card">
          <span className="flex items-center gap-2 font-log text-xs text-muted-foreground"><Mic className="size-3.5" /> voice</span>
          <b className="font-display text-3xl font-extrabold uppercase tracking-wide">Talk to Mirli</b>
          <span className="text-sm text-muted-foreground">A voice call with Mirli herself, with live captions.</span>
        </Link>
        <Link to="/calls/new" className="grid gap-2 rounded-xl border border-dashed border-border-strong/60 bg-card p-5 hover:border-foreground" data-testid="new-character-card">
          <span className="flex items-center gap-2 font-log text-xs text-muted-foreground"><Plus className="size-3.5" /> character</span>
          <b className="font-display text-3xl font-extrabold uppercase tracking-wide">New character</b>
          <span className="text-sm text-muted-foreground">Write who they are and pick a voice. A portrait is optional: upload one or have Mirli draw it.</span>
        </Link>
      </section>

      <section className="grid gap-4">
        <h2 className="font-medium">Characters</h2>
        {chars.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : chars.isError ? (
          <p className="text-sm text-danger">Couldn't load characters: {(chars.error as Error).message}</p>
        ) : (
          <CharacterGrid
            characters={chars.data ?? []}
            // A character with a face is called by video; one without, by voice.
            onPick={(c) => nav(c.portrait_url ? `/calls/video/${c.id}` : `/calls/voice/${c.id}`)}
            newTo="/calls/new"
            badge={(c) => c.pack.status === "ready" ? (
              <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-dusk/70 px-2 py-0.5 font-log text-2xs text-[#f1ece0]"><Clapperboard className="size-3" /> {c.pack.clips} clips</span>
            ) : c.pack.status === "rendering" ? (
              <span className="absolute top-2 left-2 rounded-full bg-dusk/70 px-2 py-0.5 font-log text-2xs text-[#f1ece0]">rendering…</span>
            ) : null}
            actions={(c) => (
              <>
                <Button asChild variant="ghost" size="icon-sm" aria-label={`Voice call ${c.name}`}><Link to={`/calls/voice/${c.id}`}><Phone /></Link></Button>
                {faceUp && c.portrait_url ? <Button asChild variant="ghost" size="icon-sm" aria-label={`Video call ${c.name}`}><Link to={`/calls/video/${c.id}`}><Video /></Link></Button> : null}
                <Button asChild variant="ghost" size="icon-sm" aria-label={`Edit ${c.name}`}><Link to={`/calls/characters/${c.id}`}><Pencil /></Link></Button>
              </>
            )}
          />
        )}
      </section>

      <section className="grid gap-3">
        <h2 className="font-medium">Recent calls</h2>
        <p className="text-sm text-muted-foreground">
          {cloud ? "Calls on Mirli Cloud bill per minute." : "Calls on this machine are free and unlimited."}{history.data ? ` ${clock(history.data.used_seconds)} talked since Mirli started.` : ""}
        </p>
        {history.data?.recent_calls.length ? (
          <table className="w-full text-sm">
            <thead className="font-log text-xs text-muted-foreground"><tr><th className="py-2 text-left font-normal">when</th><th className="text-left font-normal">with</th><th className="text-left font-normal">kind</th><th className="text-right font-normal">length</th></tr></thead>
            <tbody>
              {history.data.recent_calls.map((r) => (
                <tr key={r.call} className="border-t border-border" data-testid="recent-call">
                  <td className="py-2">{new Date(r.started * 1000).toLocaleString()}</td>
                  <td>{r.character ? byId.get(r.character)?.name ?? r.character : "Mirli"}</td>
                  <td>{r.mode}</td>
                  <td className="text-right font-log">{clock(r.seconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
    </div>
  );
}

/**
 * Where calls run. Same screens, same client either way: the Mirli server forwards to Mirli Cloud when it's
 * picked (server/src/calls/cloud.ts). The device token is written to the server and never read back.
 */
function BackendPicker() {
  const qc = useQueryClient();
  const b = useQuery({ queryKey: ["calls", "backend"], queryFn: calls.backend, retry: false });
  const [url, setUrl] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const save = async (patch: Parameters<typeof calls.setBackend>[0]) => {
    setErr(null);
    try {
      await calls.setBackend(patch);
      setToken("");
      await qc.invalidateQueries({ queryKey: ["calls"] });
    } catch (e) { setErr((e as Error).message); }
  };
  const mode = b.data?.mode ?? "local";
  return (
    <div className="grid justify-items-end gap-2" data-testid="call-backend">
      <div className="inline-flex rounded-full border border-border p-0.5 text-sm" role="radiogroup" aria-label="Where calls run">
        {([["local", "This computer", Cpu], ["cloud", "Mirli Cloud", Cloud]] as const).map(([m, label, Icon]) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => void save({ mode: m })}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 aria-checked:bg-foreground aria-checked:text-background">
            <Icon className="size-3.5" /> {label}
          </button>
        ))}
      </div>
      {mode === "cloud" ? (
        <form className="flex flex-wrap items-center justify-end gap-2" onSubmit={(e) => { e.preventDefault(); void save({ url: url ?? b.data?.url, ...(token ? { token } : {}) }); }}>
          <Input aria-label="Mirli Cloud address" className="h-8 w-56" value={url ?? b.data?.url ?? ""} onChange={(e) => setUrl(e.target.value)} />
          <Input aria-label="Mirli Cloud device token" type="password" autoComplete="off" className="h-8 w-48"
            placeholder={b.data?.signed_in ? "signed in · replace token" : "device token"} value={token} onChange={(e) => setToken(e.target.value)} />
          <Button type="submit" size="sm" variant="outline">Save</Button>
        </form>
      ) : null}
      {err ? <span className="text-xs text-danger">{err}</span> : null}
    </div>
  );
}

function ServiceLine({ loading, unreachable, cloud, voice, face }: { loading: boolean; unreachable: boolean; cloud: boolean; voice: boolean; face: string | null }) {
  const dot = (on: boolean) => <span className={cn("size-2 rounded-full", loading ? "bg-muted-foreground/40" : on ? "bg-ok" : "bg-danger")} />;
  if (cloud) {
    return (
      <div className="grid gap-1 font-log text-xs text-muted-foreground" data-testid="call-service">
        <span className="flex items-center gap-2">{dot(voice)} Mirli Cloud {loading ? "…" : voice ? "reachable, signed in" : "not reachable or not signed in"}</span>
        <span>calls bill per minute on your Mirli Cloud credits</span>
      </div>
    );
  }
  return (
    <div className="grid gap-1 font-log text-xs text-muted-foreground" data-testid="call-service">
      <span className="flex items-center gap-2">{dot(voice)} voice worker {loading ? "…" : unreachable ? "unknown" : voice ? "running" : "not running"}</span>
      <span className="flex items-center gap-2">{dot(!!face)} face worker {loading ? "…" : unreachable ? "unknown" : face ? `running (${face})` : "not running"}</span>
    </div>
  );
}
