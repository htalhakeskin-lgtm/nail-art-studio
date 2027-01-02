import type { AppointmentStatus } from "@/features/booking";

/**
 * Numbers for the statistics page (REQ-033, SCR-117). Pure: rows in, tables out; the caller
 * reads the database and decides the period.
 */
export type StatRow = {
  /** Istanbul calendar day, YYYY-MM-DD. */
  date: string;
  status: AppointmentStatus;
  serviceName: string;
  customerPhone: string;
  source: "online" | "admin";
};

/** Seven-day step between week starts, without touching time zones. */
function plusDays(date: string, days: number): string {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}
const weekdayOf = (date: string) => (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;

export const STATS_WEEKS = 8;

/** The last eight whole weeks (Monday to Sunday) before the week of `today`. */
export function statsPeriod(today: string): { from: string; to: string; weeks: string[] } {
  const thisMonday = plusDays(today, -weekdayOf(today));
  const from = plusDays(thisMonday, -7 * STATS_WEEKS);
  return {
    from,
    to: plusDays(thisMonday, -1),
    weeks: Array.from({ length: STATS_WEEKS }, (_, index) => plusDays(from, index * 7)),
  };
}

export type WeekStat = { start: string; end: string; completed: number; missed: number };
export type Share = { label: string; value: number };

const SERVICE_ROWS = 6;

export function buildStats(rows: readonly StatRow[], weeks: readonly string[]) {
  const completed = rows.filter((row) => row.status === "completed");
  const count = (status: AppointmentStatus) => rows.filter((row) => row.status === status).length;

  const perWeek: WeekStat[] = weeks.map((start) => {
    const end = plusDays(start, 6);
    const week = rows.filter((row) => row.date >= start && row.date <= end);
    return {
      start,
      end,
      completed: week.filter((row) => row.status === "completed").length,
      missed: week.filter((row) => row.status === "no_show" || row.status === "cancelled").length,
    };
  });

  const weekdays = Array.from(
    { length: 7 },
    (_, day) => completed.filter((row) => weekdayOf(row.date) === day).length,
  );

  const byService = new Map<string, number>();
  for (const row of completed)
    byService.set(row.serviceName, (byService.get(row.serviceName) ?? 0) + 1);
  const ranked = [...byService]
    .map(([label, value]): Share => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  const rest = ranked.slice(SERVICE_ROWS);
  const serviceShares =
    rest.length > 1
      ? [
          ...ranked.slice(0, SERVICE_ROWS),
          {
            label: `Diğer ${String(rest.length)} hizmet`,
            value: rest.reduce((sum, item) => sum + item.value, 0),
          },
        ]
      : ranked;

  const visits = new Map<string, number>();
  for (const row of completed)
    visits.set(row.customerPhone, (visits.get(row.customerPhone) ?? 0) + 1);

  return {
    total: rows.length,
    completed: count("completed"),
    cancelled: count("cancelled"),
    noShow: count("no_show"),
    /** Of the people who should have come, how many did (cancelled ones told us). */
    attendance: percent(count("completed"), count("completed") + count("no_show")),
    online: percent(rows.filter((row) => row.source === "online").length, rows.length),
    customers: visits.size,
    returning: [...visits.values()].filter((value) => value > 1).length,
    perWeek,
    weekdays,
    services: serviceShares,
  };
}

export type Stats = ReturnType<typeof buildStats>;

/** Whole percent, or null when there is nothing to divide by. */
export function percent(part: number, whole: number): number | null {
  return whole === 0 ? null : Math.round((part / whole) * 100);
}

/** A round number at or above the highest value, so the axis reads 0 / half / top. */
export function axisTop(values: readonly number[]): number {
  const max = Math.max(0, ...values);
  const step = max <= 10 ? 2 : max <= 50 ? 10 : 20;
  return Math.max(step, Math.ceil(max / step) * step);
}
