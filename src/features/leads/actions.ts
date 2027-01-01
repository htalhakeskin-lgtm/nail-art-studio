"use server";

import { and, desc, eq, like } from "drizzle-orm";
import { redirect } from "next/navigation";

import type { LeadKind } from "@/config/leads";
import { rateLimits } from "@/config/limits";
import { getFormTexts, getLegalDocument } from "@/features/legal";
import { getSiteSettings } from "@/features/site";
import { type Fail, fail, ok } from "@/lib/result";
import { adminAction, type BaseContext, publicAction } from "@/server/action";
import { diffFields, recordAudit } from "@/server/audit";
import { send } from "@/server/channels";
import { db } from "@/server/db/client";
import { pgErrorCode, UNIQUE_VIOLATION } from "@/server/db/errors";
import { consentRecords, leads, services } from "@/server/db/schema";
import { logger } from "@/server/logger";
import { hashIp } from "@/server/request";

import { contactFormValues } from "./contact-fields";
import { nextLeadCode } from "./domain/lead-code";
import { giftFormValues, groupFormValues } from "./request-fields";
import {
  contactFormSchema,
  type ContactFormValues,
  giftFormSchema,
  type GiftFormValues,
  groupFormSchema,
  type GroupFormValues,
  leadNoteSchema,
  type LeadStatus,
  leadStatusSchema,
} from "./schemas";

/** Istanbul calendar day (YYYY-MM-DD) of an instant. */
const istanbulDay = (at: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(at);

/** Inserts with the next yearly code; a parallel submission that took it makes us retry. */
async function insertLead(values: Omit<typeof leads.$inferInsert, "code">, now: Date) {
  const year = Number(
    new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" }).format(now),
  );
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const latest = await db
      .select({ code: leads.code })
      .from(leads)
      .where(like(leads.code, `TLP-${String(year)}-%`))
      .orderBy(desc(leads.code))
      .limit(1);
    const code = nextLeadCode(
      latest.map((row) => row.code),
      year,
    );
    try {
      const [row] = await db
        .insert(leads)
        .values({ ...values, code })
        .returning({ id: leads.id, code: leads.code });
      if (row) return row;
    } catch (error) {
      if (pgErrorCode(error) !== UNIQUE_VIOLATION) throw error;
    }
  }
  throw new Error("Could not allocate a lead code");
}

type Person = {
  name: string;
  phone?: string | undefined;
  email?: string | undefined;
  preferredChannel: string;
};

/**
 * What every request form does after its checks: lead → consent record (information notice
 * version) → notifications (demo outbox while DEMO_MODE=true). A notification failure never
 * loses the lead.
 */
async function receiveLead(
  person: Person,
  lead: { kind: LeadKind; message: string; sourcePath: string; details?: Record<string, string> },
  form: { source: string; label: string },
  ctx: BaseContext,
) {
  const created = await insertLead(
    {
      kind: lead.kind,
      name: person.name,
      phone: person.phone ?? null,
      email: person.email ?? null,
      message: lead.message || null,
      details: lead.details ?? null,
      preferredChannel: person.preferredChannel,
      sourcePath: lead.sourcePath,
    },
    ctx.now,
  );

  const [notice, forms] = await Promise.all([getLegalDocument("kvkk"), getFormTexts()]);
  await db.insert(consentRecords).values({
    kind: "information_notice",
    granted: true,
    textVersion: `kvkk-${notice.meta.surum}+form-${forms.meta.surum}`,
    source: form.source,
    subjectRef: created.id,
    ipHash: hashIp(ctx.ip),
  });

  try {
    const settings = await getSiteSettings();
    await send({
      channel: "email",
      to: settings.contact.email,
      template: "leadReceivedBusiness",
      data: { code: created.code, kind: form.label },
      relatedId: created.id,
    });
    if (person.email) {
      await send({
        channel: "email",
        to: person.email,
        template: "leadReceivedVisitor",
        data: { code: created.code, companyName: settings.company.name },
        relatedId: created.id,
      });
    }
  } catch (error) {
    logger.error("lead.notify_failed", { leadId: created.id, error: String(error) });
  }

  logger.info("lead.created", { leadId: created.id, kind: lead.kind });
  return ok({ code: created.code });
}

/**
 * UC-07 contact form (SCR-010, Z-29). Order: honeypot → validation (BR-TLP-001) → rate limit
 * (P-10) → receiveLead.
 */
export const sendContactMessage = publicAction({
  schema: contactFormSchema,
  rateLimit: rateLimits.publicForm,
  handler: (input, ctx) =>
    receiveLead(
      input,
      {
        kind: "contact",
        message: input.message,
        sourcePath: input.sourcePath ?? "/iletisim",
      },
      { source: "contactForm", label: "iletişim formu" },
      ctx,
    ),
});

/** SCR-023 (REQ-029): a gift card request. Nothing is sold here: the studio answers by hand. */
export const requestGiftCard = publicAction({
  schema: giftFormSchema,
  rateLimit: rateLimits.publicForm,
  handler: async (input, ctx) => {
    const [service] = input.serviceId
      ? await db
          .select({ name: services.name })
          .from(services)
          .where(and(eq(services.id, input.serviceId), eq(services.isActive, true)))
          .limit(1)
      : [];
    if (input.serviceId && !service) return fail("BR-RND-014");
    return receiveLead(
      input,
      {
        kind: "gift",
        message: input.note,
        sourcePath: "/hediye-karti",
        details: {
          recipient: input.recipient,
          sender: input.sender,
          cardMessage: input.cardMessage,
          service: service?.name ?? "Birlikte seçelim",
          cardStyle: input.cardStyle,
          delivery: input.delivery,
        },
      },
      { source: "giftForm", label: "hediye kartı" },
      ctx,
    );
  },
});

/** SCR-024 (REQ-029): a visit for several people; the times are arranged by hand. */
export const requestGroupVisit = publicAction({
  schema: groupFormSchema,
  rateLimit: rateLimits.publicForm,
  handler: async (input, ctx) => {
    if (input.date && input.date < istanbulDay(ctx.now)) {
      return fail("validation", { fieldErrors: { date: ["Geçmiş bir gün seçilemez."] } });
    }
    return receiveLead(
      input,
      {
        kind: "group",
        message: input.note,
        sourcePath: "/grup-randevusu",
        details: {
          occasion: input.occasion,
          people: input.people,
          date: input.date,
          dayPart: input.dayPart,
        },
      },
      { source: "groupForm", label: "grup randevusu" },
      ctx,
    );
  },
});

/** Hidden fields of <SpamGuard>; empty when the form was sent before the page finished loading. */
function guardValues(formData: FormData) {
  const website = formData.get("website");
  const startedAt = formData.get("formStartedAt");
  return {
    website: typeof website === "string" ? website : undefined,
    formStartedAt: typeof startedAt === "string" && startedAt ? Number(startedAt) : undefined,
  };
}

export type ContactFormState = { error?: Fail; values?: ContactFormValues };

/** Redirects to the thank-you page on success; on failure keeps what was typed. */
export async function submitContactForm(
  _previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const values = contactFormValues(formData);
  const result = await sendContactMessage({ ...values, ...guardValues(formData) });
  if (!result.ok) return { error: result, values };
  redirect(`/iletisim/tesekkurler?kod=${result.data.code}`);
}

export type GiftFormState = { error?: Fail; values?: GiftFormValues };

export async function submitGiftForm(
  _previous: GiftFormState,
  formData: FormData,
): Promise<GiftFormState> {
  const values = giftFormValues(formData);
  const result = await requestGiftCard({ ...values, ...guardValues(formData) });
  if (!result.ok) return { error: result, values };
  redirect(`/iletisim/tesekkurler?kod=${result.data.code}`);
}

export type GroupFormState = { error?: Fail; values?: GroupFormValues };

export async function submitGroupForm(
  _previous: GroupFormState,
  formData: FormData,
): Promise<GroupFormState> {
  const values = groupFormValues(formData);
  const result = await requestGroupVisit({ ...values, ...guardValues(formData) });
  if (!result.ok) return { error: result, values };
  redirect(`/iletisim/tesekkurler?kod=${result.data.code}`);
}

// ── Panel ("Talepler", plan §12) ───────────────────────────────────────────────────────────

export const updateLeadStatus = adminAction({
  schema: leadStatusSchema,
  permission: "leads.edit",
  handler: async ({ id, status }, ctx) => {
    const [before] = await db
      .select({ status: leads.status })
      .from(leads)
      .where(eq(leads.id, id))
      .limit(1);
    if (!before) return fail("notFound");
    await db.update(leads).set({ status, readAt: ctx.now }).where(eq(leads.id, id));
    await recordAudit({
      actorId: ctx.session.user.id,
      action: "lead.status",
      entity: "leads",
      entityId: id,
      changes: diffFields({ status: before.status }, { status }),
      ip: ctx.ip,
    });
    return ok({ status });
  },
});

export const saveLeadNote = adminAction({
  schema: leadNoteSchema,
  permission: "leads.edit",
  handler: async ({ id, note }, ctx) => {
    const [row] = await db
      .update(leads)
      .set({ note: note || null })
      .where(eq(leads.id, id))
      .returning({ id: leads.id });
    if (!row) return fail("notFound");
    await recordAudit({
      actorId: ctx.session.user.id,
      action: "lead.note",
      entity: "leads",
      entityId: id,
      ip: ctx.ip,
    });
    return ok({ id });
  },
});

function formText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function updateLeadStatusForm(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  const result = await updateLeadStatus({
    id,
    status: formText(formData, "status") as LeadStatus, // validated by the action's schema
  });
  redirect(`/panel/talepler/${id}?${result.ok ? "kaydedildi=durum" : `hata=${result.code}`}`);
}

export async function saveLeadNoteForm(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  const result = await saveLeadNote({ id, note: formText(formData, "note") });
  redirect(`/panel/talepler/${id}?${result.ok ? "kaydedildi=not" : `hata=${result.code}`}`);
}
