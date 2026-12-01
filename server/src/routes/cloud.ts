/**
 * The Mirli Cloud waitlist, joined from the app's sign-up dialog. See
 * cloudWaitlist.ts for where the address goes.
 */

import type { FastifyInstance } from "fastify";
import { z } from "zod";

import { joinCloudWaitlist, WaitlistUnreachable } from "../cloudWaitlist.js";
import { HttpError } from "./helpers.js";

const bodySchema = z.object({ email: z.string().trim().min(3).max(254) });

export function registerCloud(app: FastifyInstance, join: typeof joinCloudWaitlist = joinCloudWaitlist): void {
  app.post("/api/cloud/waitlist", async (request) => {
    const { email } = bodySchema.parse(request.body ?? {});
    let result;
    try {
      result = await join(email);
    } catch (e) {
      if (e instanceof WaitlistUnreachable) throw new HttpError(502, e.message);
      throw e;
    }
    if (result === "invalid") throw new HttpError(400, "That doesn't look like an email address.");
    if (result === "busy") throw new HttpError(429, "Too many sign-ups from here just now. Try again in an hour.");
    return { status: "joined" as const };
  });
}
