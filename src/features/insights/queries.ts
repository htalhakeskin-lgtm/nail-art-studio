import "server-only";

import { and, asc, count, desc, eq, gte, lt, sql } from "drizzle-orm";

import { addDays, istanbulDate, istanbulDateTime, type PanelAppointment } from "@/features/booking";
import { toSearchKey } from "@/lib/text";
import { db } from "@/server/db/client";
import { appointments, services } from "@/server/db/schema";

import { buildStats, type Stats, statsPeriod } from "./domain/stats";

/** Panel reads are never cached: an appointment closed a minute ago counts at once. */

/**
 * BR-MST-001: a customer is not a table. Appointments with the same phone are one person; the
 * address of their page carries an appointment id, never the phone.
 */
export type Customer = {
  /** Their latest appointment's id, used in the address. */
  id: string;
  name: string;
  phone: string;
  total: number;
  completed: number;
  noShow: number;
  cancelled: number;
  upcoming: number;
  lastVisit: Date | null;
};

const latest = <T>(column: unknown) =>
  sql<T>`(array_agg(${column} order by ${appointments.startsAt} desc, ${appointments.id} desc))[1]`;
const countOf = (status: string) =>
  sql<number>`count(*) filter (where ${appointments.status} = ${status})`.mapWith(Number);

function customerRows(now: Date) {
  return {
    id: latest<string>(appointments.id),
    name: latest<string>(appointments.customerName),
    phone: appointments.customerPhone,
    total: count(),
    completed: countOf("completed"),
    noShow: countOf("no_show"),
    cancelled: countOf("cancelled"),
    upcoming:
      sql<number>`count(*) filter (where ${appointments.startsAt} > ${now.toISOString()} and ${appointments.status} in ('pending', 'confirmed'))`.mapWith(
        Number,
      ),
    lastVisit:
      sql<Date | null>`max(${appointments.startsAt}) filter (where ${appointments.status} = 'completed')`.mapWith(
        (value: string | Date | null) => (value === null ? null : new Date(value)),
      ),
  };
}

export const CUSTOMERS_PAGE_SIZE = 24;

/** SCR-116 list: most recent first; `query` matches the name (any accents) or phone digits. */
export async function listCustomers(
  now: Date,
  query: string,
  page: number,
): Promise<{ items: Customer[]; total: number }> {
  const rows: Customer[] = await db
    .select(customerRows(now))
    .from(appointments)
    .groupBy(appointments.customerPhone)
    .orderBy(desc(sql`max(${appointments.startsAt})`));
  const key = toSearchKey(query);
  const digits = query.replace(/\D/g, "").replace(/^(?:90|0)/, "");
  const found = key
    ? rows.filter(
        (row) =>
          toSearchKey(row.name).includes(key) ||
          (digits.length >= 3 && row.phone.slice(3).includes(digits)),
      )
    : rows;
  const start = (page - 1) * CUSTOMERS_PAGE_SIZE;
  return { items: found.slice(start, start + CUSTOMERS_PAGE_SIZE), total: found.length };
}

export type CustomerDetail = Customer & {
  email: string | null;
  firstVisit: Date;
  favourite: string | null;
  history: PanelAppointment[];
};

/** SCR-116 detail. `id` is any appointment of the person; null when there is none. */
export async function getCustomer(id: string, now: Date): Promise<CustomerDetail | null> {
  const [key] = await db
    .select({ phone: appointments.customerPhone })
    .from(appointments)
    .where(eq(appointments.id, id))
    .limit(1);
  if (!key) return null;
  const [[summary], rows] = await Promise.all([
    db
      .select(customerRows(now))
      .from(appointments)
      .where(eq(appointments.customerPhone, key.phone))
      .groupBy(appointments.customerPhone),
    db
      .select({ appointment: appointments, serviceName: services.name })
      .from(appointments)
      .innerJoin(services, eq(services.id, appointments.serviceId))
      .where(eq(appointments.customerPhone, key.phone))
      .orderBy(desc(appointments.startsAt)),
  ]);
  const first = rows.at(-1);
  if (!summary || !first) return null;

  const counts = new Map<string, number>();
  for (const { appointment, serviceName } of rows)
    if (appointment.status === "completed")
      counts.set(serviceName, (counts.get(serviceName) ?? 0) + 1);
  const favourite = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return {
    ...summary,
    email: rows.find((row) => row.appointment.customerEmail)?.appointment.customerEmail ?? null,
    firstVisit: first.appointment.startsAt,
    favourite,
    history: rows.map(({ appointment, serviceName }) => ({
      id: appointment.id,
      code: appointment.code,
      status: appointment.status,
      startsAt: appointment.startsAt,
      endsAt: appointment.endsAt,
      customerName: appointment.customerName,
      customerPhone: appointment.customerPhone,
      source: appointment.source,
      serviceName,
      hasReference: appointment.referenceGalleryItemId !== null || appointment.design !== null,
      note: appointment.note,
    })),
  };
}

/** SCR-117: the last eight whole weeks. */
export async function getStats(now: Date): Promise<Stats & { from: string; to: string }> {
  const { from, to, weeks } = statsPeriod(istanbulDate(now));
  const rows = await db
    .select({
      startsAt: appointments.startsAt,
      status: appointments.status,
      serviceName: services.name,
      customerPhone: appointments.customerPhone,
      source: appointments.source,
    })
    .from(appointments)
    .innerJoin(services, eq(services.id, appointments.serviceId))
    .where(
      and(
        gte(appointments.startsAt, istanbulDateTime(from, "00:00")),
        lt(appointments.startsAt, istanbulDateTime(addDays(to, 1), "00:00")),
      ),
    )
    .orderBy(asc(appointments.startsAt));
  return {
    from,
    to,
    ...buildStats(
      rows.map(({ startsAt, ...row }) => ({ ...row, date: istanbulDate(startsAt) })),
      weeks,
    ),
  };
}
