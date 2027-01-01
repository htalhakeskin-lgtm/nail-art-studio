import { randomBytes } from "node:crypto";

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

// D-16: customers put together from appointments and the statistics page (REQ-033, BR-MST-001).
// Session and cache tags are stubbed; the database is real (14-test §2).
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn() }));

const { db } = await import("@/server/db/client");
const { appointments, services, siteSettings, staff } = await import("@/server/db/schema");
const { generateAppointmentCode } = await import("@/features/booking");
const { getCustomer, getStats, listCustomers } = await import("@/features/insights");

const NOW = new Date("2027-01-01T09:00:00Z"); // Friday; the period is 2 Nov – 27 Dec
let staffId = "";
let serviceId = "";

type Row = typeof appointments.$inferInsert;
async function book(startsAt: string, values: Partial<Row> = {}): Promise<string> {
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + 3_600_000);
  const [row] = await db
    .insert(appointments)
    .values({
      code: generateAppointmentCode((size) => randomBytes(size)),
      staffId,
      serviceId,
      startsAt: start,
      endsAt: end,
      blockedUntil: end,
      status: "completed",
      customerName: "Şükrü I.",
      customerPhone: "+905320001001",
      source: "online",
      ...values,
    })
    .returning({ id: appointments.id });
  return row?.id ?? "";
}

beforeEach(async () => {
  for (const table of [appointments, staff, services, siteSettings]) await db.delete(table);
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
  const [expert] = await db
    .insert(staff)
    .values({ name: "Bahadır Karasu", slug: "bahadir-karasu" })
    .returning({ id: staff.id });
  serviceId = service?.id ?? "";
  staffId = expert?.id ?? "";
});
afterAll(async () => {
  await db.delete(appointments);
});

describe("customers (SCR-116, BR-MST-001)", () => {
  it("joins appointments by phone under the latest name", async () => {
    await book("2026-11-10T09:00:00Z", { customerName: "Sukru" });
    await book("2026-12-10T09:00:00Z", { status: "no_show" });
    const last = await book("2027-01-05T09:00:00Z", { status: "confirmed" });
    await book("2026-12-12T09:00:00Z", { customerPhone: "+905320001002", customerName: "Ece Y." });

    const { items, total } = await listCustomers(NOW, "", 1);
    expect(total).toBe(2);
    expect(items[0]).toMatchObject({
      id: last,
      name: "Şükrü I.",
      total: 3,
      completed: 1,
      noShow: 1,
      upcoming: 1,
    });
    expect(items[0]?.lastVisit).toEqual(new Date("2026-11-10T09:00:00Z"));
  });

  it("finds by name without accents and by the phone as people write it", async () => {
    await book("2026-11-10T09:00:00Z");
    await book("2026-12-12T09:00:00Z", { customerPhone: "+905320001002", customerName: "Ece Y." });
    const names = async (query: string) =>
      (await listCustomers(NOW, query, 1)).items.map((item) => item.name);
    expect(await names("sukru")).toEqual(["Şükrü I."]);
    expect(await names("0532 000 10 02")).toEqual(["Ece Y."]);
    expect(await names("10 02")).toEqual(["Ece Y."]);
    expect(await names("yok")).toEqual([]);
  });

  it("opens the same person from any of their appointments, and nobody else's", async () => {
    const first = await book("2026-11-10T09:00:00Z", { customerEmail: "a@example.com" });
    await book("2026-12-10T09:00:00Z");
    await book("2026-12-12T09:00:00Z", { customerPhone: "+905320001002" });
    const customer = await getCustomer(first, NOW);
    expect(customer?.history).toHaveLength(2);
    expect(customer).toMatchObject({ email: "a@example.com", favourite: "Kalıcı oje" });
    expect(await getCustomer(crypto.randomUUID(), NOW)).toBeNull();
  });
});

describe("statistics (SCR-117)", () => {
  it("counts whole Istanbul weeks only", async () => {
    await book("2026-11-01T20:30:00Z"); // Sunday 23:30 in Istanbul: the week before
    await book("2026-11-01T21:30:00Z"); // Monday 00:30 in Istanbul: the first week
    await book("2026-12-27T15:00:00Z"); // the last day
    await book("2026-12-28T09:00:00Z"); // this week
    const stats = await getStats(NOW);
    expect(stats).toMatchObject({ from: "2026-11-02", to: "2026-12-27", total: 2, customers: 1 });
    expect(stats.perWeek[0]?.completed).toBe(1);
    expect(stats.perWeek.at(-1)?.completed).toBe(1);
  });
});
