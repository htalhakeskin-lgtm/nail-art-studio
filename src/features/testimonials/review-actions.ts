"use server";

import { rateLimits } from "@/config/limits";
import { getAppointmentByTokenHash, hashManageToken } from "@/features/booking";
import { nextSortOrder } from "@/features/faq";
import { getFormTexts } from "@/features/legal";
import { getSiteSettings } from "@/features/site";
import { type Fail, fail, ok } from "@/lib/result";
import { publicAction } from "@/server/action";
import { send } from "@/server/channels";
import { db } from "@/server/db/client";
import { pgErrorCode, UNIQUE_VIOLATION } from "@/server/db/errors";
import { consentRecords, testimonials } from "@/server/db/schema";
import { logger } from "@/server/logger";
import { hashIp } from "@/server/request";

import { publicName } from "./domain/public-name";
import { reviewValues } from "./review-fields";
import { reviewSchema, type ReviewValues } from "./review-schema";

/**
 * REQ-028 (BR-YRM-001): only the holder of a completed appointment's manage link, once per
 * appointment (unique index), with consent to publish. It starts hidden; the owner shows it.
 */
export const submitReview = publicAction({
  schema: reviewSchema,
  rateLimit: rateLimits.publicForm,
  handler: async ({ token, body }, ctx) => {
    const appointment = await getAppointmentByTokenHash(hashManageToken(token), ctx.now);
    if (!appointment) return fail("BR-RND-009");
    if (appointment.status !== "completed") return fail("BR-YRM-001");

    const rows = await db.select({ sortOrder: testimonials.sortOrder }).from(testimonials);
    let created: { id: string } | undefined;
    try {
      [created] = await db
        .insert(testimonials)
        .values({
          displayName: publicName(appointment.customerName),
          body,
          serviceId: appointment.serviceId,
          appointmentId: appointment.id,
          isSample: false,
          isVisible: false,
          sortOrder: nextSortOrder(
            rows.map((row) => ({ ...row, id: "", category: "all" })),
            "all",
          ),
        })
        .returning({ id: testimonials.id });
    } catch (error) {
      if (pgErrorCode(error) === UNIQUE_VIOLATION) return fail("BR-YRM-001");
      throw error;
    }
    if (!created) return fail("unexpected");

    const forms = await getFormTexts();
    await db.insert(consentRecords).values({
      kind: "review_publication",
      granted: true,
      textVersion: `form-${forms.meta.surum}`,
      source: "reviewForm",
      subjectRef: created.id,
      ipHash: hashIp(ctx.ip),
    });
    try {
      const settings = await getSiteSettings();
      await send({
        channel: "email",
        to: settings.contact.email,
        template: "reviewReceivedBusiness",
        data: { code: appointment.code },
        relatedId: created.id,
      });
    } catch (error) {
      logger.error("review.notify_failed", { reviewId: created.id, error: String(error) });
    }
    logger.info("review.created", { reviewId: created.id });
    return ok({ id: created.id });
  },
});

export type ReviewFormState = { error?: Fail; values?: ReviewValues; done?: boolean };

export async function submitReviewForm(
  _previous: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const values = reviewValues(formData);
  const website = formData.get("website");
  const startedAt = formData.get("formStartedAt");
  const result = await submitReview({
    ...values,
    website: typeof website === "string" ? website : undefined,
    formStartedAt: typeof startedAt === "string" && startedAt ? Number(startedAt) : undefined,
  });
  return result.ok ? { done: true } : { error: result, values };
}
