import "server-only";

import { and, asc, count, desc, eq, gte, lt, ne, or } from "drizzle-orm";

import type { WaitlistStatus } from "@/config/waitlist";
import {
  addDays,
  getAvailabilityContext,
  getBookableStaff,
  istanbulClock,
  istanbulDate,
  istanbulDateTime,
  slotsForDay,
} from "@/features/booking";
import { db } from "@/server/db/client";
import { services, waitlistEntries } from "@/server/db/schema";

/** Panel reads are never cached: a cancelled appointment must show its free time at once. */

export type WaitlistEntry = typeof waitlistEntries.$inferSelect;
export type WaitlistItem = WaitlistEntry & {
  serviceName: string;
  /** Free start times ("HH:MM") on the wanted day right now; only for entries still waiting. */
  freeSlots: string[];
};

/** An entry whose day has passed no longer waits, whatever its status says. */
const viewWhere = (view: WaitlistStatus, today: string) =>
  view === "closed"
    ? or(eq(waitlistEntries.status, "closed"), lt(waitlistEntries.date, today))
    : and(eq(waitlistEntries.status, view), gte(waitlistEntries.date, today));

export async function listWaitlistForPanel(
  view: WaitlistStatus,
  now: Date,
): Promise<WaitlistItem[]> {
  const today = istanbulDate(now);
  const rows = await db
    .select({
      entry: waitlistEntries,
      serviceName: services.name,
      durationMinutes: services.durationMinutes,
    })
    .from(waitlistEntries)
    .innerJoin(services, eq(services.id, waitlistEntries.serviceId))
    .where(viewWhere(view, today))
    .orderBy(
      view === "closed" ? desc(waitlistEntries.date) : asc(waitlistEntries.date),
      asc(waitlistEntries.createdAt),
    )
    .limit(200);

  const last = rows.reduce((max, row) => (row.entry.date > max ? row.entry.date : max), today);
  const expert = view === "closed" || rows.length === 0 ? null : await getBookableStaff();
  const context = expert
    ? await getAvailabilityContext(expert.id, now, istanbulDateTime(addDays(last, 1), "00:00"), now)
    : null;
  return rows.map(({ entry, serviceName, durationMinutes }) => ({
    ...entry,
    serviceName,
    // The owner may still take someone today: the online lead time (P-03) does not apply.
    freeSlots: context
      ? slotsForDay(
          { ...context, rules: { ...context.rules, minLeadHours: 0 } },
          entry.date,
          durationMinutes,
        ).map(istanbulClock)
      : [],
  }));
}

export async function countWaitlist(now: Date): Promise<Record<WaitlistStatus, number>> {
  const today = istanbulDate(now);
  const number = async (view: WaitlistStatus) => {
    const [row] = await db
      .select({ value: count() })
      .from(waitlistEntries)
      .where(viewWhere(view, today));
    return row?.value ?? 0;
  };
  const [open, notified, closed] = await Promise.all([
    number("open"),
    number("notified"),
    number("closed"),
  ]);
  return { open, notified, closed };
}

/** For "Randevuya çevir": the person's details fill the manual booking form. */
export async function getWaitlistEntry(id: string): Promise<WaitlistEntry | null> {
  const [row] = await db
    .select()
    .from(waitlistEntries)
    .where(and(eq(waitlistEntries.id, id), ne(waitlistEntries.status, "closed")))
    .limit(1);
  return row ?? null;
}
