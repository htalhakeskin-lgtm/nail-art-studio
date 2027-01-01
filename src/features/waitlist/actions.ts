"use server";

import { and, count, eq, gte, sql } from "drizzle-orm";
import { redirect } from "next/navigation";

import { MAX_OPEN_WAITLIST_PER_PHONE, rateLimits } from "@/config/limits";
import { type DayPart, dayPartLabels, type WaitlistStatus } from "@/config/waitlist";
import {
  addDays,
  bookingWindow,
  getAvailabilityContext,
  getBookableStaff,
  istanbulDate,
  istanbulDateTime,
  slotsForDay,
} from "@/features/booking";
import { getFormTexts, getLegalDocument } from "@/features/legal";
import { getSiteSettings } from "@/features/site";
import { type Fail, fail, ok } from "@/lib/result";
import { adminAction, publicAction } from "@/server/action";
import { recordAudit } from "@/server/audit";
import { send } from "@/server/channels";
import { db } from "@/server/db/client";
import { pgErrorCode, UNIQUE_VIOLATION } from "@/server/db/errors";
import { consentRecords, services, waitlistEntries } from "@/server/db/schema";
import { logger } from "@/server/logger";
import { hashIp } from "@/server/request";

import { describeWaitlistDay } from "./domain/messages";
import { waitlistValues } from "./fields";
import { waitlistSchema, waitlistStatusSchema, type WaitlistValues } from "./schemas";

/**
 * SCR-022 (REQ-027). Order: honeypot → validation → IP limit (P-10) → service → day
 * (BR-BKL-002: inside the booking window and a day the studio could take the service) → open
 * entries of the phone (BR-BKL-001, P-16) → entry → consent record → studio notification.
 */
export const joinWaitlist = publicAction({
  schema: waitlistSchema,
  rateLimit: rateLimits.publicForm,
  handler: async (input, ctx) => {
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, input.serviceId))
      .limit(1);
    const expert = await getBookableStaff();
    if (!service || !service.isActive || !service.isBookable || !expert) return fail("BR-RND-014");

    const settings = await getSiteSettings();
    const { first, last } = bookingWindow(ctx.now, settings.booking);
    const badDay = (message: string) => fail("BR-BKL-002", { fieldErrors: { date: [message] } });
    if (input.date < first || input.date > last) {
      return badDay("Bu tarih randevu alınabilen aralığın dışında.");
    }
    const context = await getAvailabilityContext(
      expert.id,
      istanbulDateTime(input.date, "00:00"),
      istanbulDateTime(addDays(input.date, 1), "00:00"),
      ctx.now,
    );
    if (slotsForDay({ ...context, busy: [] }, input.date, service.durationMinutes).length === 0) {
      return badDay("Stüdyo bu gün kapalı. Başka bir gün seçin.");
    }

    let created: { id: string } | undefined;
    try {
      created = await db.transaction(async (tx) => {
        // One phone at a time, so two parallel requests cannot both see "2 of 3".
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.phone}))`);
        const [open] = await tx
          .select({ value: count() })
          .from(waitlistEntries)
          .where(
            and(
              eq(waitlistEntries.customerPhone, input.phone),
              eq(waitlistEntries.status, "open"),
              gte(waitlistEntries.date, istanbulDate(ctx.now)),
            ),
          );
        if ((open?.value ?? 0) >= MAX_OPEN_WAITLIST_PER_PHONE) return undefined;
        const [row] = await tx
          .insert(waitlistEntries)
          .values({
            serviceId: service.id,
            date: input.date,
            dayPart: input.dayPart,
            customerName: input.name,
            customerPhone: input.phone,
            note: input.note || null,
          })
          .returning({ id: waitlistEntries.id });
        return row;
      });
    } catch (error) {
      if (pgErrorCode(error) !== UNIQUE_VIOLATION) throw error;
      return fail("BR-BKL-001", {
        message: "Bu hizmet ve gün için zaten sıradasınız. Yer açılırsa size yazacağız.",
      });
    }
    if (!created) return fail("BR-BKL-001");

    const [notice, forms] = await Promise.all([getLegalDocument("kvkk"), getFormTexts()]);
    await db.insert(consentRecords).values({
      kind: "information_notice",
      granted: true,
      textVersion: `kvkk-${notice.meta.surum}+form-${forms.meta.surum}`,
      source: "waitlistForm",
      subjectRef: created.id,
      ipHash: hashIp(ctx.ip),
    });

    const day = describeWaitlistDay(input.date);
    try {
      await send({
        channel: "email",
        to: settings.contact.email,
        template: "waitlistJoinedBusiness",
        data: { serviceName: service.name, day, dayPart: dayPartLabels[input.dayPart] },
        relatedId: created.id,
      });
    } catch (error) {
      logger.error("waitlist.notify_failed", { entryId: created.id, error: String(error) });
    }
    logger.info("waitlist.joined", { entryId: created.id });
    return ok({ serviceName: service.name, day, dayPart: input.dayPart });
  },
});

// ── Panel (SCR-114) ────────────────────────────────────────────────────────────────────────

/** BR-BKL-002: open → notified → closed; a mistaken tap can be taken back. */
export const setWaitlistStatus = adminAction({
  schema: waitlistStatusSchema,
  permission: "appointments.manage",
  handler: async ({ id, status }, ctx) => {
    const [before] = await db
      .select({ status: waitlistEntries.status })
      .from(waitlistEntries)
      .where(eq(waitlistEntries.id, id))
      .limit(1);
    if (!before) return fail("notFound");
    if (before.status === status) return ok({ status });
    try {
      await db
        .update(waitlistEntries)
        .set({ status, ...(status === "notified" ? { notifiedAt: ctx.now } : {}) })
        .where(eq(waitlistEntries.id, id));
    } catch (error) {
      // Reopened while the same person has joined again for that day.
      if (pgErrorCode(error) === UNIQUE_VIOLATION) return fail("conflict");
      throw error;
    }
    await recordAudit({
      actorId: ctx.session.user.id,
      action: `waitlist.${status}`,
      entity: "waitlist_entries",
      entityId: id,
      changes: { status: { from: before.status, to: status } },
      ip: ctx.ip,
    });
    return ok({ status });
  },
});

// ── Form adapters ──────────────────────────────────────────────────────────────────────────

export type WaitlistFormState = {
  error?: Fail;
  values?: WaitlistValues;
  done?: { serviceName: string; day: string; dayPart: DayPart };
};

export async function submitWaitlistForm(
  _previous: WaitlistFormState,
  formData: FormData,
): Promise<WaitlistFormState> {
  const values = waitlistValues(formData);
  const website = formData.get("website");
  const startedAt = formData.get("formStartedAt");
  const result = await joinWaitlist({
    ...values,
    website: typeof website === "string" ? website : undefined,
    formStartedAt: typeof startedAt === "string" && startedAt ? Number(startedAt) : undefined,
  });
  return result.ok ? { done: result.data } : { error: result, values };
}

export async function setWaitlistStatusForm(formData: FormData): Promise<void> {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  const result = await setWaitlistStatus({
    id: text("id"),
    status: text("status") as WaitlistStatus, // validated by the action's schema
  });
  const view = text("view");
  const query = new URLSearchParams({
    ...(view ? { durum: view } : {}),
    ...(result.ok ? { kaydedildi: result.data.status } : { hata: result.code }),
  });
  redirect(`/panel/bekleme?${query.toString()}`);
}
