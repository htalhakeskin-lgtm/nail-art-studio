import { COLOR_FAMILIES, COLOR_FINISHES } from "@/config/colors";

// Kept apart from schemas.ts so browser components can show labels without loading Zod.
export type ColorFamily = (typeof COLOR_FAMILIES)[number];
export type ColorFinish = (typeof COLOR_FINISHES)[number];

export const colorFamilyLabels: Record<ColorFamily, string> = {
  notr: "Nötr",
  "siyah-beyaz": "Siyah beyaz",
  mavi: "Mavi",
  yesil: "Yeşil",
  "sari-turuncu": "Sarı turuncu",
  kirmizi: "Kırmızı",
  "mor-pembe": "Mor pembe",
  metalik: "Metalik",
};

export const colorFinishLabels: Record<ColorFinish, string> = {
  parlak: "Parlak",
  mat: "Mat",
  krom: "Krom",
  simli: "Simli",
};

/** What the browser needs of a colour; plain data. */
export type ShelfColor = {
  slug: string;
  name: string;
  hex: `#${string}`;
  family: ColorFamily;
  finish: ColorFinish;
};
