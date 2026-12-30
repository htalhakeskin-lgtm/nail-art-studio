import { ArrowRight, Clock, Hourglass } from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { formatDuration } from "@/lib/format";

import { CONTACT_FOR_PRICE, type PriceDisplay, visiblePrice } from "../domain/price";
import type { Service } from "../queries";

/** Service card (SCR-002): photo, what it is, how long, how long it lasts, price line (K-05). */
export function ServiceCard({
  service,
  priceDisplay,
}: {
  service: Service;
  priceDisplay: PriceDisplay;
}) {
  const price = visiblePrice(service, priceDisplay);
  return (
    <Link
      href={`/hizmetler/${service.slug}` as Route}
      className="lift group flex h-full gap-4 overflow-hidden rounded-md border bg-surface p-3"
    >
      {service.coverImagePath && (
        <Image
          src={service.coverImagePath}
          width={1600}
          height={2000}
          alt=""
          sizes="7rem"
          className="h-36 w-28 shrink-0 rounded-sm object-cover"
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col pr-1">
        <span className="font-display text-lg leading-tight font-bold tracking-tight break-words sm:text-xl">
          {service.name}
        </span>
        <span className="mt-1 line-clamp-3 text-sm text-muted-foreground">{service.summary}</span>
        <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="size-3.5 text-brand" />
            {formatDuration(service.durationMinutes)}
          </span>
          {service.durabilityText && (
            <span className="inline-flex items-center gap-1">
              <Hourglass aria-hidden="true" className="size-3.5 text-brand" />
              {service.durabilityText}
            </span>
          )}
        </span>
        <span className="mt-auto flex items-center justify-between gap-2 pt-3 text-sm">
          <span className={price ? "font-semibold" : "text-muted-foreground"}>
            {price ?? CONTACT_FOR_PRICE}
          </span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-brand" />
        </span>
      </span>
    </Link>
  );
}
