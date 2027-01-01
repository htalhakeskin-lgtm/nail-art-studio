import { LogoMark } from "@/components/common/logo-mark";
import { cn } from "@/lib/utils";

import type { GiftStyle } from "../request-fields";

const looks: Record<GiftStyle, string> = {
  kobalt: "on-cobalt",
  gece: "on-ink",
  kagit: "border bg-surface",
};

/** The card as it will be prepared (REQ-029): names and words only, never an amount (K-05). */
export function GiftCard({
  look,
  recipient,
  sender,
  message,
  service,
  companyName,
  className,
}: {
  look: GiftStyle;
  recipient: string;
  sender: string;
  message: string;
  service: string;
  companyName: string;
  className?: string;
}) {
  return (
    <figure
      aria-label="Kart önizlemesi"
      className={cn(
        "relative isolate flex aspect-[8/5] w-full flex-col justify-between overflow-hidden rounded-lg p-5 sm:p-7",
        looks[look],
        className,
      )}
    >
      {/* One stroke of the brush across the card, drawn in its own quiet tone. */}
      <svg
        viewBox="0 0 320 200"
        aria-hidden="true"
        preserveAspectRatio="none"
        className="absolute inset-0 -z-10 size-full text-foreground opacity-[0.09]"
      >
        <path
          d="M-20 150C70 150 92 46 168 46s74 78 172 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="46"
          strokeLinecap="round"
        />
      </svg>
      <p className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span lang="en">{companyName}</span>
        {look === "kagit" ? <LogoMark className="h-8 w-6" /> : <span>Hediye kartı</span>}
      </p>
      <div>
        <p className="font-display text-[clamp(1.75rem,7vw,3rem)] leading-none font-extrabold tracking-tight break-words">
          {recipient || "Kime"}
        </p>
        <p className="mt-2 line-clamp-3 text-sm leading-snug break-words sm:text-base">
          {message || "Ellerin iyi günler görsün."}
        </p>
      </div>
      <p className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 text-sm">
        <span className="font-semibold break-words">{service}</span>
        <span className="break-words">Sevgiyle, {sender || "siz"}</span>
      </p>
    </figure>
  );
}
