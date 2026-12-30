/**
 * Istanbul wall-clock ↔ UTC instants (BR-RND-015). Opening hours and day boundaries are
 * Istanbul times; instants are stored in UTC. The offset is read from the time zone database
 * for each date, so a future rule change needs no code change.
 */
export const BOOKING_TIME_ZONE = "Europe/Istanbul";

// Built once: creating a formatter costs far more than using it.
const offsetFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: BOOKING_TIME_ZONE,
  timeZoneName: "longOffset",
});

const HOUR = 3_600_000;
/**
 * Offset per hour of the instant (rule changes fall on whole hours). One availability request
 * asks for thousands of conversions inside the same few weeks; without this it took over a second.
 */
const offsets = new Map<number, number>();

function readOffset(at: Date): number {
  const name =
    offsetFormat.formatToParts(at).find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}

function offsetMinutes(at: Date): number {
  const hour = Math.floor(at.getTime() / HOUR);
  const known = offsets.get(hour);
  if (known !== undefined) return known;
  const minutes = readOffset(at);
  if (offsets.size > 5000) offsets.clear();
  offsets.set(hour, minutes);
  return minutes;
}

/** The instant shifted so that its UTC fields read as Istanbul wall-clock time. */
const asWallClock = (at: Date) => new Date(at.getTime() + offsetMinutes(at) * 60_000).toISOString();

/** "2026-10-27" + "10:30" in Istanbul → the UTC instant. */
export function istanbulDateTime(date: string, clock: string): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  const [hours = 0, minutes = 0] = clock.split(":").map(Number);
  const asIfUtc = Date.UTC(year, month - 1, day, hours, minutes);
  return new Date(asIfUtc - offsetMinutes(new Date(asIfUtc)) * 60_000);
}

/** Istanbul calendar date (YYYY-MM-DD) of an instant. */
export function istanbulDate(at: Date): string {
  return asWallClock(at).slice(0, 10);
}

/** Istanbul wall-clock "HH:MM" of an instant. */
export function istanbulClock(at: Date): string {
  return asWallClock(at).slice(11, 16);
}

/** ISO weekday (1 = Monday … 7 = Sunday) of a calendar date. */
export function isoWeekday(date: string): number {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

/** The calendar date `days` after `date`. */
export function addDays(date: string, days: number): string {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function addMinutes(at: Date, minutes: number): Date {
  return new Date(at.getTime() + minutes * 60_000);
}

export function toMinutes(clock: string): number {
  const [hours = 0, minutes = 0] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}
