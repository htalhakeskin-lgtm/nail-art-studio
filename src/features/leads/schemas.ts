import { z } from "zod";

import { LEAD_STATUSES } from "@/config/leads";
import { ruleMessages } from "@/config/rules";
import { DAY_PARTS } from "@/config/waitlist";
import { toE164TR } from "@/lib/phone";

import { PREFERRED_CHANNELS, type PreferredChannel } from "./contact-fields";
import {
  GIFT_DELIVERIES,
  GIFT_MESSAGE_MAX,
  GIFT_NAME_MAX,
  GIFT_STYLES,
  GROUP_MAX,
  GROUP_MIN,
  GROUP_OCCASIONS,
} from "./request-fields";

export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** Panel labels (plan §12 "Talepler": okundu / yanıtlandı / spam). */
export const leadStatusLabels: Record<LeadStatus, string> = {
  new: "Yeni",
  contacted: "Yanıtlandı",
  closed: "Tamamlandı",
  lost: "Sonuçsuz",
  spam: "Spam",
};

export const leadStatuses = LEAD_STATUSES;

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || undefined);

/** Who asks and how to answer; shared by the contact, gift card and group forms. */
const personShape = {
  name: z
    .string()
    .trim()
    .min(2, "Lütfen adınızı yazın.")
    .max(80, "Ad en fazla 80 karakter olabilir."),
  phone: optionalText.pipe(
    z
      .string()
      .transform((value, ctx) => {
        const e164 = toE164TR(value);
        if (!e164) {
          ctx.addIssue({
            code: "custom",
            message: "Telefonu 0532 123 45 67 biçiminde yazın.",
          });
          return z.NEVER;
        }
        return e164;
      })
      .optional(),
  ),
  email: optionalText.pipe(z.email("Geçerli bir e-posta adresi yazın.").optional()),
  preferredChannel: z.enum(PREFERRED_CHANNELS, "Size nasıl dönelim? Bir seçenek işaretleyin."),
};

type Person = {
  phone?: string | undefined;
  email?: string | undefined;
  preferredChannel: PreferredChannel;
};

/**
 * BR-TLP-001: a name and at least one way to reach the visitor; the preferred channel must be
 * one they gave.
 */
function checkReachable(value: Person, ctx: z.RefinementCtx) {
  if (!value.phone && !value.email) {
    ctx.addIssue({ code: "custom", path: ["phone"], message: ruleMessages["BR-TLP-001"] });
    return;
  }
  if (value.preferredChannel === "eposta" && !value.email) {
    ctx.addIssue({
      code: "custom",
      path: ["email"],
      message: "E-postayla dönüş için e-posta adresinizi yazın.",
    });
  }
  if (value.preferredChannel !== "eposta" && !value.phone) {
    ctx.addIssue({
      code: "custom",
      path: ["phone"],
      message: "WhatsApp ya da telefonla dönüş için numaranızı yazın.",
    });
  }
}

/** UC-07 contact form. Same schema in the browser (before submit) and in the server action. */
export const contactFormSchema = z
  .object({
    ...personShape,
    message: z
      .string()
      .trim()
      .min(10, "Mesajınız en az 10 karakter olmalı.")
      .max(1500, "Mesajınız en fazla 1500 karakter olabilir."),
    sourcePath: z.string().max(200).optional(),
  })
  .superRefine(checkReachable);

/** SCR-023 (REQ-029): what goes on the gift card. No amount is asked for or shown (K-05). */
export const giftFormSchema = z
  .object({
    ...personShape,
    recipient: z
      .string()
      .trim()
      .min(2, "Kartın kime olduğunu yazın.")
      .max(GIFT_NAME_MAX, "En fazla 30 karakter olabilir."),
    sender: z
      .string()
      .trim()
      .min(2, "Karttaki adınızı yazın.")
      .max(GIFT_NAME_MAX, "En fazla 30 karakter olabilir."),
    cardMessage: z
      .string()
      .trim()
      .max(GIFT_MESSAGE_MAX, "Kart mesajı en fazla 120 karakter olabilir."),
    serviceId: z.union([z.uuid(), z.literal("")]),
    cardStyle: z.enum(GIFT_STYLES, "Bir kart rengi seçin."),
    delivery: z.enum(GIFT_DELIVERIES, "Kartı nasıl alacağınızı seçin."),
    note: z.string().trim().max(500, "Not en fazla 500 karakter olabilir."),
  })
  .superRefine(checkReachable);

/** SCR-024 (REQ-029): a booking for several people, planned by hand. */
export const groupFormSchema = z
  .object({
    ...personShape,
    occasion: z.enum(GROUP_OCCASIONS, "Ne için geldiğinizi seçin."),
    people: z
      .string()
      .trim()
      .regex(/^\d{1,2}$/, "Kişi sayısını rakamla yazın.")
      .refine(
        (value) => Number(value) >= GROUP_MIN && Number(value) <= GROUP_MAX,
        "Grup randevusu 2 ile 12 kişi arasındadır.",
      ),
    date: z.union([z.iso.date("Geçerli bir gün seçin."), z.literal("")]),
    dayPart: z.enum(DAY_PARTS, "Size uyan saat dilimini seçin."),
    note: z.string().trim().max(1000, "Not en fazla 1000 karakter olabilir."),
  })
  .superRefine(checkReachable);

export type GiftFormValues = z.input<typeof giftFormSchema>;
export type GroupFormValues = z.input<typeof groupFormSchema>;
export type ContactFormValues = z.input<typeof contactFormSchema>;

export const leadStatusSchema = z.object({ id: z.uuid(), status: z.enum(LEAD_STATUSES) });
export const leadNoteSchema = z.object({
  id: z.uuid(),
  note: z.string().trim().max(2000, "Not en fazla 2000 karakter olabilir."),
});
