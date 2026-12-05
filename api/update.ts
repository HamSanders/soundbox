/**
 * The update endpoint: GET /api/update?v=<version>&p=<platform>
 *
 * Mirli asks this once a day (see server/src/updateCheck.ts). It answers
 * with the newest published release and the repository's star count, and
 * adds one to a counter. The star count is what the app's star button shows,
 * so the app learns it without asking GitHub itself: one request a day, made
 * only when the person has update checks on.
 *
 * What it keeps: a count per day, per version, per platform (a row
 * `2026-11-17 | 0.5.1 | win32-x64 | 412` in `metrics.update_checks`). Nothing
 * else is written. The request has no install id, no cookie and no body, and
 * the version and platform are checked against a strict pattern before they
 * are stored, so the counter cannot be filled with junk. The caller's address
 * is visible to Vercel, as for any request, and this code never reads or
 * stores it.
 *
 * Counting is best effort. With no database configured, or when it is down,
 * the caller still gets its answer: an update check must never fail because
 * the counter did.
 *
 * Store: the Postgres database the Vercel project already has (Neon, through
 * `DATABASE_URL`), spoken to over Neon's HTTPS query endpoint so the function
 * needs no driver. The table lives in its own `metrics` schema and is created
 * on first use. Read it back through /api/counts (api/counts.ts).
 *
 * The response is never cached (`no-store`): a cached answer would hide the
 * request from the counter.
 */

const REPO = "HamSanders/soundbox";
const PLATFORMS = new Set(["win32-x64", "darwin-arm64", "darwin-x64", "linux-x64", "linux-arm64"]);
const VERSION_RE = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;
const LATEST_TTL_MS = 5 * 60 * 1000;
/** How long a warm instance reuses a star count. The app's star button
 *  refreshes every few minutes through /api/stars (api/stars.ts), so this
 *  is what "live" means: within ten minutes. Six looks an hour per instance
 *  stays well inside the API's unauthenticated limit of 60 an hour. */
const STARS_TTL_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 4000;

export interface Deps {
  fetch: typeof fetch;
  now: () => number;
  env: Record<string, string | undefined>;
}

let latestCache: { at: number; version: string } | null = null;
let starsCache: { at: number; stars: number } | null = null;

/** The tag of the newest published release, from the redirect GitHub gives
 *  `/releases/latest`. Not the API: its unauthenticated limit is per address,
 *  and a serverless host shares addresses. */
async function latestVersion(deps: Deps): Promise<string | null> {
  if (latestCache && deps.now() - latestCache.at < LATEST_TTL_MS) return latestCache.version;
  try {
    const res = await deps.fetch(`https://github.com/${REPO}/releases/latest`, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const m = /\/releases\/tag\/v?(\d+\.\d+\.\d+)$/.exec(res.headers.get("location") ?? "");
    if (!m) return null;
    latestCache = { at: deps.now(), version: m[1]! };
    return m[1]!;
  } catch {
    return latestCache?.version ?? null;
  }
}

/** The repository's star count, from the API (there is no redirect to read
 *  it from). `GITHUB_TOKEN`, when set, lifts the rate limit. A failure answers
 *  with the last count seen, or null: stars are decoration, never a reason for
 *  the update check to fail. */
export async function starCount(deps: Deps): Promise<number | null> {
  if (starsCache && deps.now() - starsCache.at < STARS_TTL_MS) return starsCache.stars;
  try {
    const headers: Record<string, string> = {
      accept: "application/vnd.github+json",
      "user-agent": "mirli-update-endpoint",
    };
    const token = deps.env.GITHUB_TOKEN;
    if (token) headers.authorization = `Bearer ${token}`;
    const res = await deps.fetch(`https://api.github.com/repos/${REPO}`, {
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return starsCache?.stars ?? null;
    const body = (await res.json()) as { stargazers_count?: unknown };
    const stars = body.stargazers_count;
    if (typeof stars !== "number" || !Number.isInteger(stars) || stars < 0) return starsCache?.stars ?? null;
    starsCache = { at: deps.now(), stars };
    return stars;
  } catch {
    return starsCache?.stars ?? null;
  }
}

const SETUP = [
  "create schema if not exists metrics",
  `create table if not exists metrics.update_checks (
     day date not null,
     version text not null,
     platform text not null,
     count integer not null default 0,
     primary key (day, version, platform))`,
];

/** Run statements in one transaction on Neon's HTTPS endpoint
 *  (`https://api.<host>/sql`, the protocol of @neondatabase/serverless).
 *  Returns the rows of each statement as objects, or throws. */
export async function sql(
  deps: Deps,
  queries: { query: string; params?: unknown[] }[],
): Promise<Record<string, unknown>[][]> {
  const conn = deps.env.DATABASE_URL ?? deps.env.POSTGRES_URL;
  if (!conn) throw new Error("no database configured");
  const host = new URL(conn).hostname.replace(/^[^.]+\./, "api.");
  const res = await deps.fetch(`https://${host}/sql`, {
    method: "POST",
    headers: { "content-type": "application/json", "neon-connection-string": conn },
    body: JSON.stringify({
      queries: queries.map((q) => ({ query: q.query, params: (q.params ?? []).map(String) })),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`database answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const body = (await res.json()) as { results: { rows: Record<string, unknown>[] }[] };
  return body.results.map((r) => r.rows);
}

/** Create the table if it is not there yet. Cheap enough to run whenever a
 *  write fails, which is how the first write of a fresh database sets it up. */
export async function setup(deps: Deps): Promise<void> {
  await sql(deps, SETUP.map((query) => ({ query })));
}

async function count(deps: Deps, version: string, platform: string): Promise<void> {
  if (!deps.env.DATABASE_URL && !deps.env.POSTGRES_URL) return;
  const day = new Date(deps.now()).toISOString().slice(0, 10);
  const add = [{
    query: `insert into metrics.update_checks (day, version, platform, count) values ($1, $2, $3, 1)
            on conflict (day, version, platform) do update set count = metrics.update_checks.count + 1`,
    params: [day, version, platform],
  }];
  try {
    await sql(deps, add);
  } catch {
    try {
      await setup(deps);
      await sql(deps, add);
    } catch {
      // Best effort, by design.
    }
  }
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const v = q.get("v") ?? "";
  const p = q.get("p") ?? "";
  if (!VERSION_RE.test(v) || !PLATFORMS.has(p)) {
    return json({ error: "expected ?v=<major.minor.patch>&p=<os-arch>" }, 400);
  }
  const [latest, stars] = await Promise.all([latestVersion(deps), starCount(deps), count(deps, v, p)]);
  return json({
    latest,
    url: latest ? `https://github.com/${REPO}/releases/tag/v${latest}` : null,
    stars,
  });
}

/** Test hook: forget the cached release and stars between cases. */
export function resetCache(): void {
  latestCache = null;
  starsCache = null;
}

export function GET(request: Request): Promise<Response> {
  return handle(request, { fetch, now: Date.now, env: process.env });
}
