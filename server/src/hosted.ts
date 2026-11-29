/**
 * Hosted mode: Mirli running for one person on a server, behind a proxy that
 * signs them in (`MIRLI_HOSTED=1`).
 *
 * The proxy authenticates the browser and adds this server's access token
 * (`MIRLI_API_TOKEN`), so the existing token guard is the lock on the door.
 * The machine underneath is not the user's, so a hosted server is a sandboxed
 * one: `capabilitiesFromEnv` treats `MIRLI_HOSTED=1` as `MIRLI_SANDBOXED=1`,
 * and everything that follows from that (routes refused, host settings
 * locked, the simple setup, no local models) is in capabilities.ts. With
 * `MIRLI_IDLE_EXIT_MINUTES` the process exits when idle (idle.ts).
 *
 * What hosted mode adds on top: generation and calls go through Mirli Cloud,
 * signed in with the token the host provides (`MIRLI_CLOUD_TOKEN`), and there
 * is no first-run setup.
 */

import { envVar } from "./env.js";

export function hostedMode(env: NodeJS.ProcessEnv = process.env): boolean {
  return envVar("MIRLI_HOSTED", env) === "1";
}
