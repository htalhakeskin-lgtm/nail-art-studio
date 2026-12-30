import "server-only";

import { asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/server/db/client";
import { polishColors } from "@/server/db/schema";
import { logger } from "@/server/logger";

import type { ShelfColor } from "./labels";

/** Every colour mutation calls updateTag(COLORS_TAG). */
export const COLORS_TAG = "polish-colors";

export type PolishColor = typeof polishColors.$inferSelect;

/** The shelf as visitors see it (SCR-019, SCR-018), in the owner's order. */
export async function listActiveColors(): Promise<ShelfColor[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(COLORS_TAG);

  try {
    const rows = await db
      .select()
      .from(polishColors)
      .where(eq(polishColors.isActive, true))
      .orderBy(asc(polishColors.sortOrder));
    return rows.map(({ slug, name, hex, family, finish }) => ({
      slug,
      name,
      hex: hex as ShelfColor["hex"],
      family,
      finish,
    }));
  } catch (error) {
    // The page still renders (empty state) if the database is unreachable at build time.
    logger.error("colors.read_failed", { error: String(error) });
    return [];
  }
}

/** Panel list: hidden colours too, never cached. */
export async function listColorsForPanel(): Promise<PolishColor[]> {
  return db.select().from(polishColors).orderBy(asc(polishColors.sortOrder));
}

export async function getColorForPanel(id: string): Promise<PolishColor | null> {
  const [row] = await db.select().from(polishColors).where(eq(polishColors.id, id)).limit(1);
  return row ?? null;
}
