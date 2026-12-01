/**
 * Mirli Cloud sign-up, in the app. Opened from the sidebar's footer and the
 * "You" sheet: an email field and a Join button, instead of sending the person
 * out to the waitlist page in a browser.
 *
 * The address goes to the app's own server (`POST /api/cloud/waitlist`), which
 * posts it to the waitlist at cloud.mirli.app (server/src/cloudWaitlist.ts).
 * Nothing is sent until Join is pressed.
 *
 * Once someone has joined, this browser remembers it (`localStorage`), so the
 * dialog opens on "You're on the list" next time rather than asking again.
 */

import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, errorMessage } from "@/lib/api";
import { CircleCheckIcon, Loader2Icon } from "@/lib/icons";

const JOINED_KEY = "mirli.cloud-waitlist-joined";

function readJoined(): string | null {
  try {
    return localStorage.getItem(JOINED_KEY);
  } catch {
    return null;
  }
}

function saveJoined(email: string) {
  try {
    localStorage.setItem(JOINED_KEY, email);
  } catch {
    /* private window: the dialog just asks again next time */
  }
}

export function CloudSignupDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState<string | null>(readJoined);
  const join = useMutation({
    mutationFn: (address: string) => api.joinCloudWaitlist(address),
    onSuccess: (_res, address) => {
      saveJoined(address);
      setJoined(address);
    },
  });

  // A fresh start each time it opens: no error left over from last time.
  useEffect(() => {
    if (open) join.reset();
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (address && !join.isPending) join.mutate(address);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Mirli Cloud</DialogTitle>
          <DialogDescription>
            All of Mirli, no graphics card needed. Make sound effects, music and voices on our GPUs and pay only for
            what you make. It isn't open yet.
          </DialogDescription>
        </DialogHeader>

        {joined ? (
          <div className="grid gap-4">
            <p className="flex items-start gap-2.5 text-sm" role="status">
              <CircleCheckIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                <strong className="font-medium">You're on the list.</strong> We'll email {joined} once, when Mirli
                Cloud opens.
              </span>
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setJoined(null);
                  setEmail("");
                }}
              >
                Use another address
              </Button>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form className="grid gap-3" onSubmit={submit} noValidate>
            <Label htmlFor="cloud-email">Email</Label>
            <div className="flex gap-2">
              <Input
                id="cloud-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={join.isError || undefined}
                aria-describedby="cloud-email-note"
                autoFocus
                required
              />
              <Button type="submit" disabled={!email.trim() || join.isPending}>
                {join.isPending && <Loader2Icon className="size-4 animate-spin" aria-hidden />}
                Join the waitlist
              </Button>
            </div>
            {join.isError ? (
              <p id="cloud-email-note" className="text-destructive text-sm" role="alert">
                {errorMessage(join.error)}
              </p>
            ) : (
              <p id="cloud-email-note" className="text-muted-foreground text-sm">
                One email when it opens, nothing else. The link in it takes you off the list.
              </p>
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
