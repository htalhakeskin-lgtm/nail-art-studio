import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { sessionFor } from "./helpers";

// D-15: guides and the announcement (REQ-030, REQ-031). Session, IP and cache tags are stubbed;
// the database is real (14-test §2).
const mocks = vi.hoisted(() => ({ getSession: vi.fn(), updateTag: vi.fn() }));
vi.mock("@/server/auth", () => ({ getSession: mocks.getSession }));
vi.mock("next/cache", () => ({
  updateTag: mocks.updateTag,
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));
vi.mock("@/server/request", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/request")>()),
  clientIp: () => Promise.resolve("127.0.0.1"),
}));

const { db } = await import("@/server/db/client");
const { auditLogs, guides, siteSettings } = await import("@/server/db/schema");
const { listPublishedGuides, moveGuide, saveGuide, toggleGuide } =
  await import("@/features/guides");
const { getSiteSettings, saveAnnouncement } = await import("@/features/site");

const CODE = "1ko3p-1f45d8dffffff-1f45d8dffffff-1f45d8dffffff-1f45d8dffffff-1f45d8dffffff";
const guide = (overrides: Record<string, unknown> = {}) => ({
  title: "Şık ve kısa tırnak",
  excerpt: "Kısa tırnağın düzgün durması için evde yapabileceğiniz üç küçük alışkanlık.",
  body: "Kelime ".repeat(60),
  category: "bakim" as const,
  coverDesign: CODE,
  serviceId: "",
  isPublished: true,
  ...overrides,
});
const rows = () => db.select().from(guides).orderBy(guides.sortOrder);

beforeEach(async () => {
  await db.delete(guides);
  await db.delete(auditLogs);
  await db.delete(siteSettings);
  mocks.getSession.mockResolvedValue(sessionFor("owner"));
  mocks.updateTag.mockClear();
});

describe("guides (SCR-115)", () => {
  it("rejects anonymous visitors and roles without the permission", async () => {
    mocks.getSession.mockResolvedValue(null);
    expect(await saveGuide(guide())).toMatchObject({ code: "unauthorized" });
    mocks.getSession.mockResolvedValue(sessionFor("staff"));
    expect(await saveGuide(guide())).toMatchObject({ code: "forbidden" });
    expect(await rows()).toHaveLength(0);
  });

  it("takes the pasted designer link as the cover and builds the short name", async () => {
    const result = await saveGuide(
      guide({ coverDesign: `https://ornek.example.com/tasarla?t=${CODE}&x=1` }),
    );
    expect(result.ok).toBe(true);
    const [row] = await rows();
    expect(row).toMatchObject({ slug: "sik-ve-kisa-tirnak", coverDesign: CODE });
    expect(row?.publishedAt).not.toBeNull();
    expect(mocks.updateTag).toHaveBeenCalledWith("guides");
    expect(await saveGuide(guide({ coverDesign: "https://ornek.example.com" }))).toMatchObject({
      code: "validation",
    });
  });

  it("BR-RHB-001: a draft never reaches the site, and a title is used once", async () => {
    await saveGuide(guide({ isPublished: false }));
    expect(await listPublishedGuides()).toHaveLength(0);
    expect(await saveGuide(guide())).toMatchObject({ code: "BR-RHB-001" });
    const [row] = await rows();
    await toggleGuide({ id: row?.id ?? "" });
    expect(await listPublishedGuides()).toMatchObject([{ slug: "sik-ve-kisa-tirnak", minutes: 1 }]);
  });

  it("keeps the address and the first date when the title changes", async () => {
    await saveGuide(guide());
    const [before] = await rows();
    await saveGuide(guide({ id: before?.id, title: "Bambaşka bir başlık" }));
    const [after] = await rows();
    expect(after).toMatchObject({ title: "Bambaşka bir başlık", slug: before?.slug });
    expect(after?.publishedAt).toEqual(before?.publishedAt);
  });

  it("moves a guide up and refuses an unknown one", async () => {
    await saveGuide(guide());
    await saveGuide(guide({ title: "İkinci yazı burada" }));
    const [, second] = await rows();
    await moveGuide({ id: second?.id ?? "", direction: "up" });
    expect((await rows())[0]?.id).toBe(second?.id);
    expect(await toggleGuide({ id: crypto.randomUUID() })).toMatchObject({ code: "notFound" });
    expect(await db.select().from(guides).where(eq(guides.isPublished, true))).toHaveLength(2);
  });
});

describe("announcement (REQ-030)", () => {
  const notice = (overrides: Record<string, unknown> = {}) => ({
    enabled: true,
    text: "Cumartesi geç saate kadar açığız.",
    href: "/randevu",
    linkLabel: "Randevu al",
    startsOn: "2027-01-01",
    endsOn: "2027-01-31",
    ...overrides,
  });

  it("is saved by the owner only and refreshes the site", async () => {
    mocks.getSession.mockResolvedValue(sessionFor("staff"));
    expect(await saveAnnouncement(notice())).toMatchObject({ code: "forbidden" });
    mocks.getSession.mockResolvedValue(sessionFor("owner"));
    expect((await saveAnnouncement(notice())).ok).toBe(true);
    expect((await getSiteSettings()).announcement).toMatchObject({ enabled: true });
    expect(mocks.updateTag).toHaveBeenCalledWith("site-settings");
  });

  it("refuses an address outside the site and an end before the start", async () => {
    for (const bad of [
      { href: "https://baska.example.com" },
      { href: "//baska.example.com" },
      { href: "javascript:alert(1)" },
      { endsOn: "2026-12-01" },
      { text: "" },
    ]) {
      expect(await saveAnnouncement(notice(bad))).toMatchObject({ code: "validation" });
    }
  });
});
