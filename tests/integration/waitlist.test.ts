import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { sessionFor } from "./helpers";

// D-15: waiting for a full day (REQ-027, BR-BKL-001/002). Session, IP and cache tags are
// stubbed; the database is real (14-test §2).
const mocks = vi.hoisted(() => ({ getSession: vi.fn(), ip: "198.51.100.1" }));
vi.mock("@/server/auth", () => ({ getSession: mocks.getSession }));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("@/server/request", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/request")>()),
  clientIp: () => Promise.resolve(mocks.ip),
}));

const { db } = await import("@/server/db/client");
const {
  actionRateLimits,
  appointments,
  auditLogs,
  consentRecords,
  demoOutbox,
  services,
  siteSettings,
  staff,
  timeOff,
  waitlistEntries,
} = await import("@/server/db/schema");
const { addDays, createManualAppointment, istanbulDate, istanbulDateTime } =
  await import("@/features/booking");
const { getWaitlistEntry, joinWaitlist, listWaitlistForPanel, setWaitlistStatus } =
  await import("@/features/waitlist");

let serviceId = "";
let ipCounter = 0;

/** The `count`-th open day (Tue–Sat) from tomorrow; see booking-manage.test.ts. */
function openDate(count: number): string {
  let date = istanbulDate(new Date());
  for (let found = 0; found < count;) {
    date = addDays(date, 1);
    if (new Date(`${date}T12:00:00Z`).getUTCDay() >= 2) found += 1;
  }
  return date;
}

const visitor = (overrides: Record<string, unknown> = {}) => ({
  serviceId,
  date: openDate(1),
  dayPart: "any" as const,
  name: "Can Örnek",
  phone: "0532 000 12 34",
  note: "",
  website: "",
  formStartedAt: Date.now() - 10_000,
  ...overrides,
});
const entries = () => db.select().from(waitlistEntries);

beforeEach(async () => {
  await db.delete(waitlistEntries);
  await db.delete(appointments);
  await db.delete(timeOff);
  await db.delete(staff);
  await db.delete(services);
  await db.delete(siteSettings);
  for (const table of [consentRecords, demoOutbox, auditLogs, actionRateLimits])
    await db.delete(table);
  ipCounter += 1;
  mocks.ip = `198.51.100.${String(ipCounter)}`;
  mocks.getSession.mockResolvedValue(sessionFor("owner"));
  const [service] = await db
    .insert(services)
    .values({
      slug: "kalici-oje",
      name: "Kalıcı oje",
      category: "kalici-oje",
      summary: "Örnek",
      body: "Örnek",
      durationMinutes: 60,
      priceMinor: 0,
    })
    .returning({ id: services.id });
  await db.insert(staff).values({ name: "Bahadır Karasu", slug: "bahadir-karasu" });
  serviceId = service?.id ?? "";
});

// Entries point at a service: left behind, they would stop other files from clearing services.
afterAll(async () => {
  await db.delete(waitlistEntries);
});

describe("joinWaitlist (SCR-022)", () => {
  it("stores the wish with the notice version and tells the studio", async () => {
    const result = await joinWaitlist(visitor({ dayPart: "evening", note: "18.00 sonrası" }));
    expect(result).toMatchObject({ ok: true, data: { dayPart: "evening" } });
    const [entry] = await entries();
    expect(entry).toMatchObject({
      customerPhone: "+905320001234",
      date: openDate(1),
      status: "open",
      note: "18.00 sonrası",
    });
    expect((await db.select().from(consentRecords))[0]).toMatchObject({
      kind: "information_notice",
      source: "waitlistForm",
      subjectRef: entry?.id,
    });
    expect((await db.select().from(demoOutbox)).map((row) => row.template)).toEqual([
      "waitlistJoinedBusiness",
    ]);
  });

  it("BR-BKL-001: one open entry per phone, service and day; three per phone at most", async () => {
    expect((await joinWaitlist(visitor())).ok).toBe(true);
    expect(await joinWaitlist(visitor())).toMatchObject({ ok: false, code: "BR-BKL-001" });
    expect((await joinWaitlist(visitor({ date: openDate(2) }))).ok).toBe(true);
    expect((await joinWaitlist(visitor({ date: openDate(3) }))).ok).toBe(true);
    mocks.ip = `203.0.113.${String(ipCounter)}`;
    expect(await joinWaitlist(visitor({ date: openDate(4) }))).toMatchObject({
      code: "BR-BKL-001",
    });
    expect((await joinWaitlist(visitor({ date: openDate(4), phone: "05320009999" }))).ok).toBe(
      true,
    );
  });

  it("BR-BKL-001: two requests at the same moment leave one entry", async () => {
    const results = await Promise.all([joinWaitlist(visitor()), joinWaitlist(visitor())]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(await entries()).toHaveLength(1);
  });

  it("BR-BKL-002: not in the past, not beyond the window, not on a closed day", async () => {
    const today = istanbulDate(new Date());
    let monday = addDays(today, 1);
    while (new Date(`${monday}T12:00:00Z`).getUTCDay() !== 1) monday = addDays(monday, 1);
    for (const date of [addDays(today, -1), addDays(today, 200), monday]) {
      const result = await joinWaitlist(visitor({ date }));
      expect(result).toMatchObject({ ok: false, code: "BR-BKL-002" });
      if (!result.ok) expect(result.fieldErrors?.date).toHaveLength(1);
    }
    expect(await entries()).toHaveLength(0);
  });

  it("refuses a service that cannot be booked online, and a bot", async () => {
    await db.update(services).set({ isBookable: false });
    expect(await joinWaitlist(visitor())).toMatchObject({ code: "BR-RND-014" });
    expect(await joinWaitlist(visitor({ website: "https://spam.example" }))).toMatchObject({
      code: "spam",
    });
  });
});

describe("panel waiting list (SCR-114)", () => {
  async function waiting() {
    await joinWaitlist(visitor());
    const [entry] = await entries();
    if (!entry) throw new Error("setup failed");
    return entry;
  }

  it("needs a session with the permission", async () => {
    const { id } = await waiting();
    mocks.getSession.mockResolvedValue(null);
    expect(await setWaitlistStatus({ id, status: "closed" })).toMatchObject({
      code: "unauthorized",
    });
    expect((await entries())[0]?.status).toBe("open");
  });

  it("shows free starts and moves through the states with a log", async () => {
    const entry = await waiting();
    const [item] = await listWaitlistForPanel("open", new Date());
    expect(item?.freeSlots.length).toBeGreaterThan(0);
    expect((await setWaitlistStatus({ id: entry.id, status: "notified" })).ok).toBe(true);
    const [after] = await entries();
    expect(after?.status).toBe("notified");
    expect(after?.notifiedAt).not.toBeNull();
    expect(await db.select().from(auditLogs)).toHaveLength(1);
  });

  it("cannot reopen an entry while the same person waits again for that day", async () => {
    const entry = await waiting();
    await setWaitlistStatus({ id: entry.id, status: "closed" });
    await joinWaitlist(visitor());
    expect(await setWaitlistStatus({ id: entry.id, status: "open" })).toMatchObject({
      code: "conflict",
    });
  });

  it("closes the entry when it becomes an appointment", async () => {
    const entry = await waiting();
    const result = await createManualAppointment({
      serviceId,
      startsAt: istanbulDateTime(entry.date, "12:00").toISOString(),
      name: entry.customerName,
      phone: entry.customerPhone,
      email: "",
      note: "",
      waitlistEntryId: entry.id,
    });
    expect(result).toMatchObject({ ok: true });
    const [after] = await db.select().from(waitlistEntries).where(eq(waitlistEntries.id, entry.id));
    expect(after?.status).toBe("closed");
    expect(await getWaitlistEntry(entry.id)).toBeNull();
  });
});
