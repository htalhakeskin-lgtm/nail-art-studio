import type { ReactNode } from "react";

import { PageTransition } from "@/components/motion/page-transition";

/** Mounted anew for every page of this level: the old page lifts away, the new one rises. */
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
