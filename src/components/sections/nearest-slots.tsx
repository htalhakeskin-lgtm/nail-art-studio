import { ArrowRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { connection } from "next/server";

import {
  addDays,
  getAvailabilityContext,
  getBookableStaff,
  istanbulClock,
  istanbulDate,
  istanbulDateTime,
  nextSlots,
} from "@/features/booking";
import type { Service } from "@/features/services";
import type { SiteSettings } from "@/features/site";
import { formatDate, formatDuration } from "@/lib/format";

const SLOT_COUNT = 3;

function dayLabel(date: string, today: string, start: Date): string {
  if (date === today) return "Bugün";
  if (date === addDays(today, 1)) return "Yarın";
  return formatDate(start, "withWeekday");
}

/**
 * Home §2 (plan §6, REQ-001): the first free start times from the availability engine for the
 * first bookable service; each opens the booking flow with the time already chosen. Rendered
 * per request inside Suspense, so the rest of the home page stays a static shell.
 */
export async function NearestSlots({
  service,
  settings,
}: {
  service: Service | undefined;
  settings: SiteSettings;
}) {
  await connection(); // "now" is the request time, never the build time
  const expert = await getBookableStaff();
  if (!service || !expert) return null;

  const now = new Date();
  const today = istanbulDate(now);
  const context = await getAvailabilityContext(
    expert.id,
    now,
    istanbulDateTime(addDays(today, settings.booking.horizonDays + 1), "00:00"),
    now,
  );
  const slots = nextSlots(context, service.durationMinutes, SLOT_COUNT).map((start) => ({
    start,
    date: istanbulDate(start),
    clock: istanbulClock(start),
  }));

  return (
    <NearestSlotsFrame service={service}>
      {slots.length === 0 ? (
        <p className="rounded-md border border-dashed p-5">
          Önümüzdeki günlerde boş saat görünmüyor. Başka bir hizmet için randevu sayfasına bakın ya
          da WhatsApp&apos;tan yazın.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-3">
          {slots.map((slot) => (
            <li key={slot.start.toISOString()}>
              <Link
                href={
                  `/randevu?hizmet=${service.slug}&tarih=${slot.date}&saat=${slot.clock}#adim-bilgi` as Route
                }
                className="btn-fill flex min-h-20 items-center justify-between gap-3 rounded-md border px-5 py-4 [--fill:var(--primary)] [--tap:var(--primary-foreground)]"
              >
                <span>
                  <span className="mb-1 block text-sm">
                    {dayLabel(slot.date, today, slot.start)}
                  </span>
                  <span className="font-display text-3xl leading-none font-bold tabular-nums">
                    {slot.clock}
                  </span>
                </span>
                <ArrowRight aria-hidden="true" className="size-5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </NearestSlotsFrame>
  );
}

function NearestSlotsFrame({
  service,
  children,
}: {
  service: Pick<Service, "name" | "durationMinutes">;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby="en-yakin-saatler" className="on-ink">
      <div className="container-page grid gap-6 py-9 lg:grid-cols-[1fr_1.9fr] lg:items-center lg:gap-16 lg:py-12">
        <div>
          <h2 id="en-yakin-saatler" className="text-2xl font-bold md:text-3xl">
            En yakın boş saatler
          </h2>
          <p className="mt-2 text-muted-foreground">
            {service.name}, {formatDuration(service.durationMinutes)}.
          </p>
          <Link
            href="/randevu"
            className="inline-flex min-h-11 items-center font-semibold text-foreground"
          >
            <span className="link-line">Başka hizmet ya da gün seçin</span>
          </Link>
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}

/** Suspense fallback: the same frame with three quiet placeholders (no layout shift). */
export function NearestSlotsSkeleton({
  service,
}: {
  service: Pick<Service, "name" | "durationMinutes"> | undefined;
}) {
  if (!service) return null;
  return (
    <NearestSlotsFrame service={service}>
      <ul aria-hidden="true" className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: SLOT_COUNT }, (_, index) => (
          <li key={index} className="h-20 rounded-md bg-surface" />
        ))}
      </ul>
      <p className="sr-only">Boş saatler yükleniyor…</p>
    </NearestSlotsFrame>
  );
}
