import { decodeDesign, defaultDesign, NailRow } from "@/features/designer";
import { cn } from "@/lib/utils";

/** The guide's picture: five drawn nails on plaster, never a stock photo. */
export function GuideCover({
  code,
  id,
  className,
}: {
  code: string;
  id: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex aspect-[16/10] items-center justify-center rounded-md bg-surface-muted p-[9%]",
        className,
      )}
    >
      <NailRow design={decodeDesign(code) ?? defaultDesign} id={id} className="h-auto w-full" />
    </span>
  );
}
