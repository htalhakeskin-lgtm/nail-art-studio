import { asc } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { sessionFor } from "./helpers";

// D-14: the polish shelf (REQ-024, BR-RNK-001). Session, IP and cache tags are stubbed; the
// database is real (14-test §2).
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
const { auditLogs, polishColors } = await import("@/server/db/schema");
const { listActiveColors, moveColor, saveColor, toggleColor } = await import("@/features/colors");

const color = (overrides: Record<string, unknown> = {}) => ({
  name: "Kobalt",
  hex: "#1F45D8",
  family: "mavi" as const,
  finish: "parlak" as const,
  isActive: true,
  ...overrides,
});
const shelf = () => db.select().from(polishColors).orderBy(asc(polishColors.sortOrder));

beforeEach(async () => {
  await db.delete(polishColors);
  await db.delete(auditLogs);
  mocks.getSession.mockResolvedValue(sessionFor("owner"));
  mocks.updateTag.mockClear();
});

describe("polish shelf (SCR-113)", () => {
  it("rejects anonymous visitors and roles without the permission", async () => {
    mocks.getSession.mockResolvedValue(null);
    expect(await saveColor(color())).toMatchObject({ code: "unauthorized" });
    mocks.getSession.mockResolvedValue(sessionFor("staff"));
    expect(await saveColor(color())).toMatchObject({ code: "forbidden" });
    expect(await shelf()).toHaveLength(0);
  });

  it("adds colours at the end with a short name, logs them and refreshes the site", async () => {
    expect((await saveColor(color())).ok).toBe(true);
    expect((await saveColor(color({ name: "Çelik Grisi", hex: "#6f7683" }))).ok).toBe(true);
    expect((await shelf()).map(({ slug, hex, sortOrder }) => [slug, hex, sortOrder])).toEqual([
      ["kobalt", "#1f45d8", 10],
      ["celik-grisi", "#6f7683", 20],
    ]);
    expect(await db.select().from(auditLogs)).toHaveLength(2);
    expect(mocks.updateTag).toHaveBeenCalledWith("polish-colors");
  });

  it("BR-RNK-001: refuses a broken code and a name that is already on the shelf", async () => {
    expect(await saveColor(color({ hex: "1f45d8" }))).toMatchObject({ code: "validation" });
    expect(await saveColor(color({ hex: "#12345g" }))).toMatchObject({ code: "validation" });
    await saveColor(color());
    expect(await saveColor(color({ name: "KOBALT" }))).toMatchObject({ code: "BR-RNK-001" });
    // The table refuses it too, whatever the code above it does.
    await expect(
      db.insert(polishColors).values({ ...color(), hex: "mavi", slug: "x", sortOrder: 1 }),
    ).rejects.toThrow();
  });

  it("a renamed colour keeps its link; hidden and moved colours change the site", async () => {
    await saveColor(color());
    await saveColor(color({ name: "Beton", hex: "#8d9096", family: "notr" }));
    const [first, second] = await shelf();
    await saveColor(color({ id: first?.id, name: "Kobalt mavisi" }));
    await moveColor({ id: second?.id ?? "", direction: "up" });
    expect((await listActiveColors()).map(({ slug, name }) => [slug, name])).toEqual([
      ["beton", "Beton"],
      ["kobalt", "Kobalt mavisi"],
    ]);
    await toggleColor({ id: second?.id ?? "" });
    expect((await listActiveColors()).map(({ slug }) => slug)).toEqual(["kobalt"]);
  });
});
