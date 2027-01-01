/**
 * "Bilgilerimi bu cihazda hatırla" (REQ-032): the visitor's own contact details, only on their
 * device and only after they tick the box. Named in the cookie policy.
 */
export const DETAILS_KEY = "bilgilerim";

export const DETAIL_FIELDS = ["name", "phone", "email"] as const;
export type SavedDetails = Partial<Record<(typeof DETAIL_FIELDS)[number], string>>;

/** Anything can be in storage: only short texts under the known names are used. */
export function parseSavedDetails(raw: string | null): SavedDetails | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const found: SavedDetails = {};
    for (const field of DETAIL_FIELDS) {
      const text = (value as Record<string, unknown>)[field];
      if (typeof text === "string" && text.trim() && text.length <= 120) found[field] = text;
    }
    return Object.keys(found).length > 0 ? found : null;
  } catch {
    return null;
  }
}
