import type { Route } from "next";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { decodeDesign, describeDesign, nearestColourName } from "../domain/design";
import { NailRow } from "./hand";

/** The design that came with an appointment (REQ-023): manage page and panel detail. */
export function DesignSummary({
  code,
  title,
  colours,
  className,
}: {
  code: string | null;
  title: string;
  colours: readonly { name: string; hex: string }[];
  className?: string;
}) {
  const design = decodeDesign(code);
  if (!design || !code) return null;
  return (
    <div className={cn("flex items-center gap-4 rounded-lg bg-surface-muted p-3", className)}>
      <NailRow design={design} id="randevu-cizim" className="h-auto w-28 shrink-0" />
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-brand">{title}</p>
        <p>{describeDesign(design, (hex) => nearestColourName(hex, colours))}</p>
        <Link
          href={`/tasarla?t=${code}` as Route}
          className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
        >
          Tasarımı aç
        </Link>
      </div>
    </div>
  );
}
