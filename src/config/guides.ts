/** Guide categories (plan §9 `guides`, REQ-031): shared by the table's check and the forms. */
export const GUIDE_CATEGORIES = ["secim", "bakim", "randevu"] as const;
export type GuideCategory = (typeof GUIDE_CATEGORIES)[number];

export const guideCategoryLabels: Record<GuideCategory, string> = {
  secim: "Seçim",
  bakim: "Bakım",
  randevu: "Randevu",
};
