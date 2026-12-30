import { type ReactNode, ViewTransition } from "react";

/**
 * A page hands over to the next one: the old one lifts away, the new one rises. Used by
 * template.tsx files, which Next.js mounts anew for every page.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
