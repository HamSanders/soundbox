/**
 * The two ways into a tour.
 *
 * `WhatsNew` is the sidebar footer's entry: a list of every tour, with a dot
 * on the ones this browser has not seen. Start runs it here if this page has
 * its targets; otherwise it takes you to where it starts and says what to do.
 *
 * `TourOffer` points a new tour out once, as a toast with a Start button, the
 * first time someone lands on a page it can run on. It never starts a tour by
 * itself and never asks twice.
 */

import { SparklesIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

import { TOURS, type Tour } from "./index";
import { runTour } from "./run";
import { useTourStore } from "./store";

function useStartTour() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (tour: Tour) => {
    if (tour.at(pathname)) {
      void runTour(tour);
      return;
    }
    navigate(tour.from.to);
    toast(tour.title, { description: tour.from.hint });
  };
}

export function WhatsNew() {
  const seen = useTourStore((s) => s.seen);
  const start = useStartTour();
  const [open, setOpen] = useState(false);
  const fresh = TOURS.filter((t) => !seen.includes(t.id)).length;
  if (TOURS.length === 0) return null;

  return (
    <SidebarMenuItem>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <SidebarMenuButton tooltip={fresh ? `What's new · ${fresh}` : "What's new"}>
            <span className="relative">
              <SparklesIcon />
              {fresh ? <span aria-hidden="true" className="bg-signal absolute -top-0.5 -right-0.5 size-1.5 rounded-full" /> : null}
            </span>
            <span>What&apos;s new</span>
          </SidebarMenuButton>
        </PopoverTrigger>
        <PopoverContent side="right" align="end" className="w-80 gap-0 p-0">
          <p className="label-caps text-muted-foreground px-4 pt-3 pb-1">Walkthroughs</p>
          <ul className="divide-border/60 divide-y px-4">
            {TOURS.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {t.title}
                    {!seen.includes(t.id) ? (
                      <span className="bg-signal size-1.5 shrink-0 rounded-full" role="img" aria-label="New" />
                    ) : null}
                  </p>
                  <p className="text-muted-foreground text-xs leading-relaxed">{t.summary}</p>
                </div>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    start(t);
                  }}
                >
                  {seen.includes(t.id) ? "Replay" : "Start"}
                </Button>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </SidebarMenuItem>
  );
}

/** Mount once in the app shell. */
export function TourOffer() {
  const { pathname } = useLocation();
  useEffect(() => {
    const { seen, offered, markOffered } = useTourStore.getState();
    const tour = TOURS.find((t) => t.at(pathname) && !seen.includes(t.id) && !offered.includes(t.id));
    if (!tour) return;
    // After the page has drawn, so the toast does not race the first paint.
    const timer = window.setTimeout(() => {
      markOffered(tour.id);
      toast(`New: ${tour.title.replace(/^The /, "the ")}`, {
        description: `${tour.steps.length} short steps. You can also find it later under What's new.`,
        duration: 12000,
        action: { label: "Take the tour", onClick: () => void runTour(tour) },
      });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [pathname]);
  return null;
}
