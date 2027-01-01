import type { DayPart } from "@/config/waitlist";

import { personValues, reader } from "./contact-fields";
import type { GiftFormValues, GroupFormValues } from "./schemas";

// Kept apart from schemas.ts so the forms' first load comes without Zod (12 PF-06).

export const GIFT_STYLES = ["kobalt", "gece", "kagit"] as const;
export type GiftStyle = (typeof GIFT_STYLES)[number];
export const giftStyleLabels: Record<GiftStyle, string> = {
  kobalt: "Kobalt",
  gece: "Gece",
  kagit: "Kâğıt",
};

export const GIFT_DELIVERIES = ["dijital", "studyo"] as const;
export type GiftDelivery = (typeof GIFT_DELIVERIES)[number];
export const giftDeliveryLabels: Record<GiftDelivery, string> = {
  dijital: "WhatsApp'tan görsel olarak",
  studyo: "Basılı, stüdyodan alırım",
};
export const GIFT_NAME_MAX = 30;
export const GIFT_MESSAGE_MAX = 120;

export const GROUP_OCCASIONS = ["dugun", "dogum-gunu", "ekip", "cekim", "diger"] as const;
export type GroupOccasion = (typeof GROUP_OCCASIONS)[number];
export const groupOccasionLabels: Record<GroupOccasion, string> = {
  dugun: "Düğün, nişan",
  "dogum-gunu": "Doğum günü",
  ekip: "Ekip buluşması",
  cekim: "Çekim, sahne",
  diger: "Başka bir gün",
};
export const GROUP_MIN = 2;
export const GROUP_MAX = 12;

export function giftFormValues(formData: FormData): GiftFormValues {
  const text = reader(formData);
  return {
    ...personValues(formData),
    recipient: text("recipient"),
    sender: text("sender"),
    cardMessage: text("cardMessage"),
    serviceId: text("serviceId"),
    cardStyle: text("cardStyle") as GiftStyle,
    delivery: text("delivery") as GiftDelivery,
    note: text("note"),
  };
}

export function groupFormValues(formData: FormData): GroupFormValues {
  const text = reader(formData);
  return {
    ...personValues(formData),
    occasion: text("occasion") as GroupOccasion,
    people: text("people"),
    date: text("date"),
    dayPart: text("dayPart") as DayPart,
    note: text("note"),
  };
}
