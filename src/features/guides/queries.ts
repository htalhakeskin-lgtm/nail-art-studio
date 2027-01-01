import "server-only";

import { asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import type { GuideCategory } from "@/config/guides";
import { db } from "@/server/db/client";
import { guides, services } from "@/server/db/schema";
import { logger } from "@/server/logger";

import { readingMinutes } from "./domain/reading-time";

/** Every guide mutation calls updateTag(GUIDES_TAG). */
export const GUIDES_TAG = "guides";

export type Guide = typeof guides.$inferSelect;
export type PublicGuide = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: GuideCategory;
  coverDesign: string;
  minutes: number;
  publishedAt: Date;
  updatedAt: Date;
  service: { slug: string; name: string } | null;
};

/** BR-RHB-001: only published guides ever leave this function (list, page, sitemap). */
export async function listPublishedGuides(): Promise<PublicGuide[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(GUIDES_TAG);

  try {
    const rows = await db
      .select({
        guide: guides,
        serviceSlug: services.slug,
        serviceName: services.name,
        serviceActive: services.isActive,
      })
      .from(guides)
      .leftJoin(services, eq(services.id, guides.serviceId))
      .where(eq(guides.isPublished, true))
      .orderBy(asc(guides.sortOrder));
    return rows.map(({ guide, serviceSlug, serviceName, serviceActive }) => ({
      slug: guide.slug,
      title: guide.title,
      excerpt: guide.excerpt,
      body: guide.body,
      category: guide.category,
      coverDesign: guide.coverDesign,
      minutes: readingMinutes(guide.body),
      publishedAt: guide.publishedAt ?? guide.createdAt,
      updatedAt: guide.updatedAt,
      service:
        serviceSlug && serviceName && serviceActive
          ? { slug: serviceSlug, name: serviceName }
          : null,
    }));
  } catch (error) {
    // The pages still render (empty state) if the database is unreachable at build time.
    logger.error("guides.read_failed", { error: String(error) });
    return [];
  }
}

/** Panel list: drafts too, never cached. */
export async function listGuidesForPanel(): Promise<Guide[]> {
  return db.select().from(guides).orderBy(asc(guides.sortOrder));
}

export async function getGuideForPanel(id: string): Promise<Guide | null> {
  const [row] = await db.select().from(guides).where(eq(guides.id, id)).limit(1);
  return row ?? null;
}
