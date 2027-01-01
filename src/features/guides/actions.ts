"use server";

import { eq, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { nextSortOrder, planMove } from "@/features/faq";
import { SERVICES_TAG } from "@/features/services";
import { type Fail, fail, ok } from "@/lib/result";
import { slugify } from "@/lib/text";
import { adminAction } from "@/server/action";
import { diffFields, recordAudit } from "@/server/audit";
import { db } from "@/server/db/client";
import { pgErrorCode, UNIQUE_VIOLATION } from "@/server/db/errors";
import { guides } from "@/server/db/schema";

import { GUIDES_TAG } from "./queries";
import {
  guideFormSchema,
  type GuideFormValues,
  guideFormValues,
  guideIdSchema,
  guideMoveSchema,
} from "./schemas";

/** One order for the whole list (the shared helpers order per category). */
async function ordered() {
  const rows = await db.select({ id: guides.id, sortOrder: guides.sortOrder }).from(guides);
  return rows.map((row) => ({ ...row, category: "all" }));
}

/** Service pages link to their guide, so both caches are refreshed. */
function refreshSite() {
  updateTag(GUIDES_TAG);
  updateTag(SERVICES_TAG);
}

const audited = (guide: {
  title: string;
  category: string;
  isPublished: boolean;
  serviceId: string | null;
}) => {
  const { title, category, isPublished, serviceId } = guide;
  return { title, category, isPublished, serviceId };
};

/**
 * Create or update a guide (SCR-115, BR-RHB-001). The first time it is published its date is
 * set; the short name comes from the first title and stays, so shared links keep working.
 */
export const saveGuide = adminAction({
  schema: guideFormSchema,
  permission: "content.edit",
  handler: async ({ id, serviceId, ...input }, ctx) => {
    const values = { ...input, serviceId: serviceId || null };
    if (id) {
      const [before] = await db.select().from(guides).where(eq(guides.id, id)).limit(1);
      if (!before) return fail("notFound");
      const publishedAt = before.publishedAt ?? (values.isPublished ? ctx.now : null);
      await db
        .update(guides)
        .set({ ...values, publishedAt })
        .where(eq(guides.id, id));
      await recordAudit({
        actorId: ctx.session.user.id,
        action: "guide.update",
        entity: "guides",
        entityId: id,
        changes: diffFields(audited(before), audited(values)),
        ip: ctx.ip,
      });
      refreshSite();
      return ok({ id });
    }

    let created: { id: string } | undefined;
    try {
      [created] = await db
        .insert(guides)
        .values({
          ...values,
          slug: slugify(values.title),
          publishedAt: values.isPublished ? ctx.now : null,
          sortOrder: nextSortOrder(await ordered(), "all"),
        })
        .returning({ id: guides.id });
    } catch (error) {
      if (pgErrorCode(error) !== UNIQUE_VIOLATION) throw error;
      return fail("BR-RHB-001", { fieldErrors: { title: ["Bu başlıkta bir yazı zaten var."] } });
    }
    if (!created) return fail("unexpected");
    await recordAudit({
      actorId: ctx.session.user.id,
      action: "guide.create",
      entity: "guides",
      entityId: created.id,
      ip: ctx.ip,
    });
    refreshSite();
    return ok({ id: created.id });
  },
});

export const toggleGuide = adminAction({
  schema: guideIdSchema,
  permission: "content.edit",
  handler: async ({ id }, ctx) => {
    const [row] = await db
      .update(guides)
      // Flipped in SQL: two quick clicks can never both read the same old value.
      .set({
        isPublished: sql`not ${guides.isPublished}`,
        publishedAt: sql`coalesce(${guides.publishedAt}, now())`,
      })
      .where(eq(guides.id, id))
      .returning({ isPublished: guides.isPublished });
    if (!row) return fail("notFound");
    await recordAudit({
      actorId: ctx.session.user.id,
      action: row.isPublished ? "guide.publish" : "guide.unpublish",
      entity: "guides",
      entityId: id,
      changes: { isPublished: { from: !row.isPublished, to: row.isPublished } },
      ip: ctx.ip,
    });
    refreshSite();
    return ok({ isPublished: row.isPublished });
  },
});

export const moveGuide = adminAction({
  schema: guideMoveSchema,
  permission: "content.edit",
  handler: async ({ id, direction }) => {
    const updates = planMove(await ordered(), id, direction);
    if (!updates) return ok({ moved: false }); // already first / last: nothing to do
    await db.transaction(async (tx) => {
      for (const update of updates) {
        await tx
          .update(guides)
          .set({ sortOrder: update.sortOrder })
          .where(eq(guides.id, update.id));
      }
    });
    refreshSite();
    return ok({ moved: true });
  },
});

// ── Form adapters ──────────────────────────────────────────────────────────────────────────

export type GuideFormState = { error?: Fail; values?: GuideFormValues };

export async function submitGuideForm(
  _previous: GuideFormState,
  formData: FormData,
): Promise<GuideFormState> {
  const values = guideFormValues(formData);
  const result = await saveGuide(values);
  if (!result.ok) return { error: result, values };
  redirect("/panel/rehber?kaydedildi=1");
}

function formText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function toggleGuideForm(formData: FormData): Promise<void> {
  await toggleGuide({ id: formText(formData, "id") });
}

export async function moveGuideForm(formData: FormData): Promise<void> {
  const direction = formData.get("direction") === "down" ? "down" : "up";
  await moveGuide({ id: formText(formData, "id"), direction });
}
