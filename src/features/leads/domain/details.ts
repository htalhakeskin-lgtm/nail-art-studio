import type { LEAD_KINDS } from "@/config/leads";
import { type DayPart, dayPartLabels } from "@/config/waitlist";
import { formatDate } from "@/lib/format";

import {
  type GiftDelivery,
  giftDeliveryLabels,
  type GiftStyle,
  giftStyleLabels,
  type GroupOccasion,
  groupOccasionLabels,
} from "../request-fields";

export type LeadKind = (typeof LEAD_KINDS)[number];

export const leadKindLabels: Record<LeadKind, string> = {
  contact: "Mesaj",
  callback: "Geri arama",
  gift: "Hediye kartı",
  group: "Grup randevusu",
};

/** Label for a stored kind; an unknown one is shown as it is. */
export const leadKindLabel = (kind: string): string =>
  kind in leadKindLabels ? leadKindLabels[kind as LeadKind] : kind;

const known = <T extends string>(labels: Record<T, string>, value: string): string =>
  value in labels ? labels[value as T] : value;

/** `leads.details` as readable rows for the panel (SCR-109, REQ-029); empty answers are left out. */
export function leadDetailRows(
  details: Record<string, string> | null,
): { label: string; value: string }[] {
  if (!details) return [];
  const read: [key: string, label: string, show?: (value: string) => string][] = [
    ["recipient", "Kime"],
    ["sender", "Kimden"],
    ["cardMessage", "Kart mesajı"],
    ["service", "Hizmet"],
    ["cardStyle", "Kart", (value) => known<GiftStyle>(giftStyleLabels, value)],
    ["delivery", "Teslim", (value) => known<GiftDelivery>(giftDeliveryLabels, value)],
    ["occasion", "Ne için", (value) => known<GroupOccasion>(groupOccasionLabels, value)],
    ["people", "Kişi sayısı"],
    ["date", "Gün", (value) => formatDate(new Date(`${value}T12:00:00Z`), "withWeekday")],
    ["dayPart", "Saat dilimi", (value) => known<DayPart>(dayPartLabels, value)],
  ];
  return read.flatMap(([key, label, show]) => {
    const value = details[key];
    return value ? [{ label, value: show ? show(value) : value }] : [];
  });
}
