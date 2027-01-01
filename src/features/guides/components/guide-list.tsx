import type { Route } from "next";
import Link from "next/link";

import { guideCategoryLabels } from "@/config/guides";
import { cn } from "@/lib/utils";

import type { PublicGuide } from "../queries";
import { GuideCover } from "./guide-cover";

/** Guides as pictures with a title under them (SCR-025); `lead` gives the first one the row. */
export function GuideList({
  items,
  heading = "h2",
  lead = false,
  className,
}: {
  items: readonly PublicGuide[];
  heading?: "h2" | "h3";
  lead?: boolean;
  className?: string;
}) {
  const Heading = heading;
  return (
    <ul
      data-stagger
      className={cn("grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {items.map((guide, index) => {
        const first = lead && index === 0;
        return (
          <li key={guide.slug} className={cn(first && "sm:col-span-2 lg:col-span-3")}>
            <Link
              href={`/rehber/${guide.slug}` as Route}
              className={cn(
                "press group block",
                first && "lg:grid lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-12",
              )}
            >
              <GuideCover
                code={guide.coverDesign}
                id={`rehber-${guide.slug}`}
                className={cn(first && "on-cobalt")}
              />
              <span className="mt-4 block">
                <span className="block text-sm text-muted-foreground tabular-nums">
                  {guideCategoryLabels[guide.category]} · {guide.minutes} dk okuma
                </span>
                <Heading
                  className={cn(
                    "mt-1.5 font-display leading-tight font-bold tracking-tight break-words underline-offset-4 group-hover:underline",
                    first ? "text-3xl md:text-5xl" : "text-2xl",
                  )}
                >
                  {guide.title}
                </Heading>
                <span className="mt-2 block text-muted-foreground">{guide.excerpt}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
