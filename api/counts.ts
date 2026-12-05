/**
 * The update-check counts, read back: GET /api/counts
 *
 * Answers with every row the update endpoint (api/update.ts) has counted:
 * `{ "rows": [{ "day": "2026-12-03", "version": "0.7.3", "platform": "win32-x64", "count": 41 }] }`.
 * The rows hold no more than a day, a version, a platform and a number.
 *
 * It needs `Authorization: Bearer <COUNTS_TOKEN>`. With no `COUNTS_TOKEN` set on
 * the project, the endpoint answers 404, so it does not exist until someone
 * turns it on. `?since=2026-12-01` limits the answer to that day and later.
 */

import { timingSafeEqual } from "node:crypto";

import { setup, sql, type Deps } from "./update.js";

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

function sameToken(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function handleCounts(request: Request, deps: Deps): Promise<Response> {
  const expected = deps.env.COUNTS_TOKEN;
  if (!expected) return json({ error: "not found" }, 404);
  const auth = request.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ") || !sameToken(auth.slice(7), expected)) {
    return json({ error: "unauthorized" }, 401);
  }
  const since = new URL(request.url).searchParams.get("since") ?? "2000-01-01";
  if (!DAY_RE.test(since)) return json({ error: "expected ?since=YYYY-MM-DD" }, 400);
  const read = [{
    query: `select to_char(day, 'YYYY-MM-DD') as day, version, platform, count
            from metrics.update_checks where day >= $1 order by day, version, platform`,
    params: [since],
  }];
  try {
    let rows: Record<string, unknown>[];
    try {
      [rows] = (await sql(deps, read)) as [Record<string, unknown>[]];
    } catch {
      await setup(deps);
      [rows] = (await sql(deps, read)) as [Record<string, unknown>[]];
    }
    return json({ rows: rows.map((r) => ({ ...r, count: Number(r.count) })) });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message.replace(/postgres(ql)?:\/\/\S+/g, "…") : "failed" }, 502);
  }
}

export function GET(request: Request): Promise<Response> {
  return handleCounts(request, { fetch, now: Date.now, env: process.env });
}
