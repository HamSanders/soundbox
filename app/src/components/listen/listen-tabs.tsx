/**
 * The audiobook pages' own tabs: the books you are making, the shelf you
 * listen from, and Explore. The sidebar has one Audiobooks entry for all
 * three, so this is where you move between them.
 */

import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

const TABS = [
  { to: "/audiobooks", label: "Make", end: true }, // [audiobooks:core]
  { to: "/listen", label: "Listen", end: true },
  { to: "/listen/explore", label: "Explore", end: false },
];

export function ListenTabs() {
  return (
    <nav data-tour="ln-tabs" aria-label="Audiobooks" className="bg-muted inline-flex rounded-lg p-0.5">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors",
              isActive ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
