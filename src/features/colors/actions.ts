"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { nextSortOrder, planMove } from "@/features/faq";
import { type Fail, fail, ok } from "@/lib/result";
import { slugify } from "@/lib/text";
import { adminAction } from "@/server/action";
import { diffFields, recordAudit } from "@/server/audit";
import { db } from "@/server/db/client";
import { polishColors } from "@/server/db/schema";

import { COLORS_TAG } from "./queries";
import {
  colorFormSchema,
  type ColorFormValues,
  colorFormValues,
  colorIdSchema,
  colorMoveSchema,
} from "./schemas";

/** One order for the whole shelf (the shared helpers order per category). */
async function ordered() {
  const rows = await db
    .select({ id: polishColors.id, sortOrder: polishColors.sortOrder })
    .from(polishColors);
  return rows.map((row) => ({ ...row, category: "all" }));
}

/** Create or update a shelf colour (SCR-113, BR-RNK-001: hex format, unique short name). */
export const saveColor = adminAction({
  schema: colorFormSchema,
  permission: "services.edit",
  handler: async ({ id, ...input }, ctx) => {
    const values = { ...input, slug: slugify(input.name) };
    const [taken] = await db
      .select({ id: polishColors.id })
      .from(polishColors)
      .where(
        id
          ? and(eq(polishColors.slug, values.slug), ne(polishColors.id, id))
          : eq(polishColors.slug, values.slug),
      )
      .limit(1);
    if (taken) {
      return fail("BR-RNK-001", { fieldErrors: { name: ["Bu adda bir renk zaten var."] } });
    }

    if (id) {
      const [before] = await db.select().from(polishColors).where(eq(polishColors.id, id)).limit(1);
      if (!before) return fail("notFound");
      // The short name stays: shared links (/renkler?renk=…) keep working after a rename.
      const next = { ...values, slug: before.slug };
      await db.update(polishColors).set(next).where(eq(polishColors.id, id));
      const { name, hex, family, finish, isActive } = before;
      await recordAudit({
        actorId: ctx.session.user.id,
        action: "color.update",
        entity: "polish_colors",
        entityId: id,
        changes: diffFields({ name, hex, family, finish, isActive }, input),
        ip: ctx.ip,
      });
      updateTag(COLORS_TAG);
      return ok({ id });
    }

    const [created] = await db
      .insert(polishColors)
      .values({ ...values, sortOrder: nextSortOrder(await ordered(), "all") })
      .returning({ id: polishColors.id });
    if (!created) return fail("unexpected");
    await recordAudit({
      actorId: ctx.session.user.id,
      action: "color.create",
      entity: "polish_colors",
      entityId: created.id,
      ip: ctx.ip,
    });
    updateTag(COLORS_TAG);
    return ok({ id: created.id });
  },
});

export const toggleColor = adminAction({
  schema: colorIdSchema,
  permission: "services.edit",
  handler: async ({ id }, ctx) => {
    const [row] = await db
      .update(polishColors)
      // Flipped in SQL: two quick clicks can never both read the same old value.
      .set({ isActive: sql`not ${polishColors.isActive}` })
      .where(eq(polishColors.id, id))
      .returning({ isActive: polishColors.isActive });
    if (!row) return fail("notFound");
    await recordAudit({
      actorId: ctx.session.user.id,
      action: row.isActive ? "color.show" : "color.hide",
      entity: "polish_colors",
      entityId: id,
      changes: { isActive: { from: !row.isActive, to: row.isActive } },
      ip: ctx.ip,
    });
    updateTag(COLORS_TAG);
    return ok({ isActive: row.isActive });
  },
});

export const moveColor = adminAction({
  schema: colorMoveSchema,
  permission: "services.edit",
  handler: async ({ id, direction }) => {
    const updates = planMove(await ordered(), id, direction);
    if (!updates) return ok({ moved: false }); // already first / last: nothing to do
    await db.transaction(async (tx) => {
      for (const update of updates) {
        await tx
          .update(polishColors)
          .set({ sortOrder: update.sortOrder })
          .where(eq(polishColors.id, update.id));
      }
    });
    updateTag(COLORS_TAG);
    return ok({ moved: true });
  },
});

// ── Form adapters (useActionState / <form action>) ─────────────────────────────────────────

export type ColorFormState = { error?: Fail; values?: ColorFormValues };

export async function submitColorForm(
  _previous: ColorFormState,
  formData: FormData,
): Promise<ColorFormState> {
  const values = colorFormValues(formData);
  const result = await saveColor(values);
  if (!result.ok) return { error: result, values };
  redirect("/panel/renkler?kaydedildi=1");
}

function formText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function toggleColorForm(formData: FormData): Promise<void> {
  await toggleColor({ id: formText(formData, "id") });
}

export async function moveColorForm(formData: FormData): Promise<void> {
  const direction = formData.get("direction") === "down" ? "down" : "up";
  await moveColor({ id: formText(formData, "id"), direction });
}
