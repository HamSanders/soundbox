/**
 * A page of rendered markdown: the HTML the build produced, in the prose
 * styles, with the Copy buttons and code tabs wired up. Docs pages and blog
 * posts both draw their body through this.
 */

import { useRef } from "react";

import { cn } from "@/lib/utils";
import { useDocInteractions } from "./interactions";

export function DocHtml({ html, wide = false }: { html: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useDocInteractions(ref, html);
  // `soundbox-doc` carries the prose styling (see prose.css), because the HTML
  // comes from markdown and cannot carry classes of its own.
  return (
    <div
      ref={ref}
      className={cn("soundbox-doc", wide && "soundbox-doc-wide")}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
