import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

import { CallSession, type CallHandlers, type CallState } from "./call-session";
import { CallApiError, calls, type CallCharacter, type CallMode } from "./live-client";
import { bookCallNo, nextCallNo } from "./prefs";
import { callKeys } from "./queries";

export interface EndedInfo { seconds: number; replies: number; last: string; reason: string }

/**
 * Starting, running and ending one call from a React screen. `begin` must be
 * called from a click: it makes the AudioContext before asking the Call API
 * for a call, because Chrome won't let audio start after an await otherwise.
 */
export function useCall(mode: CallMode, handlers: CallHandlers & { persona?: () => string | undefined; voiceId?: () => string | undefined }) {
  const live = calls;
  const qc = useQueryClient();
  const [session, setSession] = useState<CallSession | null>(null);
  const [state, setState] = useState<CallState | "off">("off");
  const [error, setError] = useState<string | null>(null);
  const [ended, setEnded] = useState<EndedInfo | null>(null);
  const [callNo, setCallNo] = useState(nextCallNo);
  /** Set while the line is still starting up (a cloud worker booting): the screen keeps ringing and we retry. */
  const [waiting, setWaiting] = useState<"warming" | "busy" | null>(null);
  /** Bumped on cancel or unmount, so a begin() still waiting for the line gives up quietly. */
  const gen = useRef(0);
  const pendingCtx = useRef<AudioContext | null>(null);
  const h = useRef(handlers);
  h.current = handlers;
  const sRef = useRef<CallSession | null>(null);

  const begin = useCallback(async (character?: string | null): Promise<boolean> => {
    setError(null);
    setEnded(null);
    setState("starting");
    let ctx: AudioContext;
    try {
      ctx = CallSession.audioContext();
    } catch (e) {
      setState("error");
      setError(String((e as Error).message ?? e));
      return false;
    }
    // A cold line (a cloud worker that has to boot, a few minutes) or a busy one isn't an error to the caller:
    // keep ringing and ask again until it answers, the caller hangs up, or 15 minutes pass.
    const my = ++gen.current;
    pendingCtx.current = ctx;
    const t0 = Date.now();
    let grant;
    for (;;) {
      try {
        grant = await live.startCall(mode, character);
        break;
      } catch (e) {
        const retry = e instanceof CallApiError && e.status === 503 && (e.code === "warming_up" || e.code === "no_capacity") && Date.now() - t0 < 15 * 60_000;
        if (gen.current !== my) return false;
        if (retry) {
          setWaiting((e as CallApiError).code === "warming_up" ? "warming" : "busy");
          await new Promise((r) => setTimeout(r, 5000));
          if (gen.current !== my) return false;
          continue;
        }
        setWaiting(null);
        void ctx.close();
        setState("error");
        setError(e instanceof CallApiError ? e.message : String(e));
        return false;
      }
    }
    setWaiting(null);
    pendingCtx.current = null;
    if (gen.current !== my) {
      void ctx.close();
      void live.endCall?.(grant.call_id).catch(() => {});
      return false;
    }
    const voiceId = h.current.voiceId?.() || grant.voice_id || undefined;
    // A voice from your library has to reach a cloud worker before the call asks for it.
    if (voiceId) await live.useVoice(grant.call_id, voiceId).catch((e) => h.current.note?.(`Couldn't use that voice: ${e instanceof Error ? e.message : e}`, true));
    if (gen.current !== my) {
      void ctx.close();
      void live.endCall?.(grant.call_id).catch(() => {});
      return false;
    }
    const s: CallSession = new CallSession(live, grant, { persona: h.current.persona?.() ?? grant.persona, voiceId }, {
      ...h.current,
      state: (st) => { setState(st); h.current.state?.(st); },
      note: (t, err) => { if (err && !s.startedAt) setError(t); h.current.note?.(t, err); },
      ended: (reason) => {
        setEnded({ seconds: s.seconds, replies: s.replies, last: s.lastReply, reason });
        // The hang-up reaches the server just after this; refresh the history once it has.
        setTimeout(() => void qc.invalidateQueries({ queryKey: callKeys.history }), 300);
        h.current.ended?.(reason);
      },
    });
    // Forward every handler at call time, so screens can change them between renders.
    for (const k of ["partial", "final", "replyDelta", "flush", "turn", "video", "info", "character"] as const) {
      s.on[k] = ((...a: unknown[]) => (h.current[k] as ((...x: unknown[]) => void) | undefined)?.(...a)) as never;
    }
    sRef.current = s;
    setSession(s);
    bookCallNo(callNo);
    s.start(ctx);
    return true;
  }, [live, mode, callNo, qc]);

  const hangUp = useCallback((reason?: string) => {
    if (sRef.current) return void sRef.current.hangUp(reason);
    // Still waiting for the line: stop asking.
    gen.current++;
    setWaiting(null);
    setState("off");
    void pendingCtx.current?.close();
    pendingCtx.current = null;
  }, []);

  /** Mid-call: put another character on. Resolves to who is on now, or rejects with the API's message. */
  const switchCharacter = useCallback(async (character: string): Promise<CallCharacter | null> => {
    const s = sRef.current;
    if (!s) return null;
    return s.switchCharacter(character);
  }, []);

  /** After "call again": a fresh call number for the next one. */
  const reset = useCallback(() => { setEnded(null); setError(null); setState("off"); setSession(null); sRef.current = null; setCallNo(nextCallNo()); }, []);

  // Opening the screen starts the line warming (a cloud worker can take a minute or two from cold).
  useEffect(() => { void live.warm(mode).catch(() => {}); }, [live, mode]);
  // Leaving the screen ends the call.
  useEffect(() => () => { gen.current++; void sRef.current?.hangUp("left"); }, []);
  // Closing the tab: tell the API (keepalive survives the unload).
  useEffect(() => {
    const bye = () => {
      const s = sRef.current;
      if (s && s.startedAt) fetch(`${live.baseUrl}/calls/${s.callId}`, { method: "DELETE", keepalive: true, headers: { "X-Soundbox": "1" } }).catch(() => {});
    };
    addEventListener("pagehide", bye);
    return () => removeEventListener("pagehide", bye);
  }, [live]);

  return { session, state, error, ended, begin, hangUp, switchCharacter, reset, callNo, waiting };
}
