/**
 * The star count on its own: GET /api/stars → `{ "stars": 279 }`
 *
 * The app's star button reads this every few minutes, so the number keeps up
 * with GitHub. Unlike /api/update it counts nothing and takes no query, so
 * asking often costs nobody anything; the update check stays once a day.
 *
 * The CDN keeps an answer for a minute, so however many installs ask, GitHub
 * sees a handful of requests an hour (see `starCount` in update.ts).
 */

import { starCount, type Deps } from "./update.js";

export async function handleStars(deps: Deps): Promise<Response> {
  const stars = await starCount(deps);
  return new Response(JSON.stringify({ stars }), {
    status: 200,
    headers: {
      "content-type": "application/json",
      "cache-control": "public, max-age=60, s-maxage=60, stale-while-revalidate=600",
    },
  });
}

export function GET(): Promise<Response> {
  return handleStars({ fetch, now: Date.now, env: process.env });
}
