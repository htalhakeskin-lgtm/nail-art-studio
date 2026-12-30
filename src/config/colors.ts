/**
 * Colour library taxonomy (plan §9 `polish_colors`, REQ-024): shared by the table's check
 * constraints, the filters and the seed, so this file has no dependencies. Values are URL slugs
 * (`?aile=mavi`); Turkish labels live in src/features/colors/labels.ts.
 */
export const COLOR_FAMILIES = [
  "notr",
  "siyah-beyaz",
  "mavi",
  "yesil",
  "sari-turuncu",
  "kirmizi",
  "mor-pembe",
  "metalik",
] as const;

export const COLOR_FINISHES = ["parlak", "mat", "krom", "simli"] as const;
