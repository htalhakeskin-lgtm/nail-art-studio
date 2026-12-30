import { type ReactNode, ViewTransition } from "react";

/** The photo flies from its card to the work's own page and back (21-hareket §3, ".morph"). */
export function WorkImageTransition({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`eser-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
