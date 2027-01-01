/**
 * Waiting list sets (plan §9 `waitlist_entries`, REQ-027): shared by the table's check
 * constraints, the form and the panel, so this file has no dependencies.
 */
export const WAITLIST_STATUSES = ["open", "notified", "closed"] as const;
export const DAY_PARTS = ["any", "morning", "afternoon", "evening"] as const;
export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number];
export type DayPart = (typeof DAY_PARTS)[number];

export const dayPartLabels: Record<DayPart, string> = {
  any: "Fark etmez",
  morning: "Sabah",
  afternoon: "Öğleden sonra",
  evening: "Akşam",
};
