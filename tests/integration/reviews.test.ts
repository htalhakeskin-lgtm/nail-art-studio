import { randomBytes } from "node:crypto";

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { sessionFor } from "./helpers";

// D-15: reviews from completed appointments only (REQ-028, BR-YRM-001). Session, IP and cache
// tags are stubbed; the database is real (14-test §2).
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
  testimonials,
} = await import("@/server/db/schema");
const { createManageToken, generateAppointmentCode, shareManageLink } =
  await import("@/features/booking");
const { getVisibleTestimonials, saveTestimonial, submitReview } =
  await import("@/features/testimonials");

const BODY = "Kısa ve mat istedim, tam istediğim gibi oldu. Saatinde başladık.";
let staffId = "";
let serviceId = "";
let ipCounter = 0;

async function appointment(status: "confirmed" | "completed", daysAgo = 2, expired = false) {
  const { token, hash } = createManageToken();
  const startsAt = new Date(Date.now() - daysAgo * 86_400_000);
  const endsAt = new Date(startsAt.getTime() + 3_600_000);
  const [row] = await db
    .insert(appointments)
    .values({
      code: generateAppointmentCode((size) => randomBytes(size)),
      staffId,
      serviceId,
      startsAt,
      endsAt,
      blockedUntil: endsAt,
      status,
      customerName: "Emre Can Örnekoğlu",
      customerPhone: "+905320001234",
      source: "online",
      manageTokenHash: hash,
      manageTokenExpiresAt: new Date(Date.now() + (expired ? -1000 : 86_400_000)),
    })
    .returning({ id: appointments.id });
  return { token, id: row?.id ?? "" };
}
const review = (token: string, overrides: Record<string, unknown> = {}) => ({
  token,
  body: BODY,
  consent: true,
  website: "",
  formStartedAt: Date.now() - 10_000,
  ...overrides,
});
const stored = () => db.select().from(testimonials);

beforeEach(async () => {
  for (const table of [testimonials, appointments, staff, services, siteSettings])
    await db.delete(table);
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
  const [expert] = await db
    .insert(staff)
    .values({ name: "Bahadır Karasu", slug: "bahadir-karasu" })
    .returning({ id: staff.id });
  serviceId = service?.id ?? "";
  staffId = expert?.id ?? "";
});

afterAll(async () => {
  await db.delete(testimonials); // they point at appointments and services
});

describe("submitReview (BR-YRM-001)", () => {
  it("stores a hidden, verified review with a short name and the consent", async () => {
    const { token, id } = await appointment("completed");
    expect((await submitReview(review(token))).ok).toBe(true);
    const [row] = await stored();
    expect(row).toMatchObject({
      appointmentId: id,
      body: BODY,
      isSample: false,
      isVisible: false,
      serviceId,
    });
    expect(row?.displayName).not.toContain("Örnekoğlu"); // never the full surname
    expect(await getVisibleTestimonials()).toHaveLength(0);
    expect((await db.select().from(consentRecords))[0]).toMatchObject({
      kind: "review_publication",
      source: "reviewForm",
      subjectRef: row?.id,
    });
  });

  it("refuses an unknown or expired link and an appointment that has not happened", async () => {
    const unknown = createManageToken().token;
    expect(await submitReview(review(unknown))).toMatchObject({ code: "BR-RND-009" });
    const old = await appointment("completed", 2, true);
    expect(await submitReview(review(old.token))).toMatchObject({ code: "BR-RND-009" });
    const active = await appointment("confirmed", 4);
    expect(await submitReview(review(active.token))).toMatchObject({ code: "BR-YRM-001" });
    expect(await stored()).toHaveLength(0);
  });

  it("takes one review per appointment, also for two requests at once", async () => {
    const { token } = await appointment("completed");
    const results = await Promise.all([submitReview(review(token)), submitReview(review(token))]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(await stored()).toHaveLength(1);
  });

  it("needs the consent box and a real sentence", async () => {
    const { token } = await appointment("completed");
    expect(await submitReview(review(token, { consent: false }))).toMatchObject({
      code: "validation",
    });
    expect(await submitReview(review(token, { body: "Güzel" }))).toMatchObject({
      code: "validation",
    });
  });
});

describe("the studio's side", () => {
  it("can show a verified review but never change its words", async () => {
    const { token } = await appointment("completed");
    await submitReview(review(token));
    const [row] = await stored();
    await saveTestimonial({
      id: row?.id ?? "",
      displayName: "Başka biri",
      body: "Hayatımda gittiğim en iyi yer, herkese öneririm.",
      serviceId: "",
      isSample: false,
      isVisible: true,
    });
    const [after] = await stored();
    expect(after).toMatchObject({ body: BODY, displayName: row?.displayName, isVisible: true });
    expect(await getVisibleTestimonials()).toMatchObject([{ isVerified: true }]);
  });

  it("opens a fresh link for a completed appointment", async () => {
    const { id, token } = await appointment("completed");
    const result = await shareManageLink({ id });
    expect(result.ok).toBe(true);
    // The old link stops working with the new one.
    expect(await submitReview(review(token))).toMatchObject({ code: "BR-RND-009" });
  });
});
