/**
 * Join the Mirli Cloud waitlist from inside the app.
 *
 * The waitlist lives at cloud.mirli.app: a plain HTML form that posts an email
 * and answers with a redirect to `/?s=joined`, `/?s=invalid` or `/?s=busy`. The
 * app's sign-up dialog posts the email here, and this server posts that same
 * form on its behalf and reads the redirect. Done server-side because the form
 * only accepts posts from its own origin, which a page in the app is not.
 *
 * Nothing is sent until the person types an address and presses Join. Only the
 * email goes, nothing about the install.
 */

import { envVar } from "./env.js";
import { getLogger } from "./logging.js";

const _logger = getLogger("mirli.cloud");

/** The waitlist form's action. `MIRLI_CLOUD_WAITLIST_URL` points a fork or a
 *  test at another one. */
export const DEFAULT_WAITLIST_URL = "https://cloud.mirli.app/waitlist";
const TIMEOUT_MS = 10_000;

export type WaitlistResult = "joined" | "invalid" | "busy";

export class WaitlistUnreachable extends Error {
  constructor() {
    super("Could not reach Mirli Cloud. Check your connection and try again.");
    this.name = "WaitlistUnreachable";
  }
}

export function waitlistUrl(): string {
  return envVar("MIRLI_CLOUD_WAITLIST_URL") || DEFAULT_WAITLIST_URL;
}

/**
 * Post `email` to the waitlist form and say how it went. Throws
 * {@link WaitlistUnreachable} when there is no answer, or one this does not
 * understand.
 */
export async function joinCloudWaitlist(
  email: string,
  opts: { url?: string; fetch?: typeof fetch } = {},
): Promise<WaitlistResult> {
  const url = opts.url ?? waitlistUrl();
  const fetchFn = opts.fetch ?? fetch;
  // `website` is the form's honeypot; a person leaves it empty.
  const body = new URLSearchParams({ email, website: "" });
  let res: Response;
  try {
    res = await fetchFn(url, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: new URL(url).origin },
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    _logger.warning(`waitlist: ${e instanceof Error ? e.message : String(e)}`);
    throw new WaitlistUnreachable();
  }
  const location = res.headers.get("location");
  const state = location ? new URL(location, url).searchParams.get("s") : null;
  if (state === "joined" || state === "invalid" || state === "busy") return state;
  _logger.warning(`waitlist: unexpected answer ${res.status} ${location ?? ""}`);
  throw new WaitlistUnreachable();
}
