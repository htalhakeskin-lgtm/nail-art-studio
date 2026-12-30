import type { ReactNode } from "react";

import { Breadcrumbs, type Crumb } from "@/components/common/breadcrumbs";
import { SplitText } from "@/components/motion/split-text";

/**
 * Head of every inner page (plan §11, K-45): the title is the picture, one line of help beside
 * it. `children` holds the page's own controls (jump links, an image).
 */
export function PageHeader({
  title,
  lead,
  crumbs,
  children,
}: {
  title: string;
  lead?: ReactNode;
  crumbs: readonly Crumb[];
  children?: ReactNode;
}) {
  return (
    <header className="container-page pt-6 pb-10 md:pt-8 md:pb-16">
      <Breadcrumbs items={crumbs} />
      <div className="mt-8 grid gap-x-16 gap-y-5 md:mt-14 lg:grid-cols-[1.35fr_1fr] lg:items-end">
        <SplitText as="h1" now text={title} className="display-page break-words" />
        {lead && <div className="enter-lead max-w-prose text-lg text-muted-foreground">{lead}</div>}
      </div>
      {children}
    </header>
  );
}
