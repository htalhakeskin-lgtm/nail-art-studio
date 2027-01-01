import { z } from "zod";

import { DESIGN_CODE } from "@/config/design";
import { GUIDE_CATEGORIES } from "@/config/guides";
import { slugify } from "@/lib/text";

/** The designer's address can be pasted whole: the code inside it is what counts. */
const codeIn = (value: string) => /1[a-z]{2}\d[a-z](?:-[0-9a-z]{13}){5}/.exec(value)?.[0] ?? value;

/** Same schema in the panel form and in the server action. The short name comes from the title. */
export const guideFormSchema = z.object({
  id: z.uuid().optional(),
  title: z
    .string()
    .trim()
    .min(8, "Başlık en az 8 karakter olmalı.")
    .max(80, "Başlık en fazla 80 karakter olabilir.")
    .refine((value) => slugify(value).length > 0, "Başlıkta en az bir harf olmalı."),
  excerpt: z
    .string()
    .trim()
    .min(50, "Özet en az 50 karakter olmalı.")
    .max(160, "Özet en fazla 160 karakter olabilir (arama sonuçlarında kesilir)."),
  body: z
    .string()
    .trim()
    .min(200, "Yazı en az 200 karakter olmalı.")
    .max(20_000, "Yazı en fazla 20.000 karakter olabilir."),
  category: z.enum(GUIDE_CATEGORIES, "Bir bölüm seçin."),
  coverDesign: z
    .string()
    .trim()
    .transform(codeIn)
    .pipe(
      z
        .string()
        .regex(DESIGN_CODE, "Tasarla sayfasındaki “Paylaş” bağlantısını olduğu gibi yapıştırın."),
    ),
  serviceId: z.union([z.uuid(), z.literal("")]),
  isPublished: z.boolean(),
});

export type GuideFormValues = z.input<typeof guideFormSchema>;

export function guideFormValues(formData: FormData): GuideFormValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  const id = text("id");
  return {
    ...(id ? { id } : {}),
    title: text("title"),
    excerpt: text("excerpt"),
    body: text("body"),
    category: text("category") as GuideFormValues["category"],
    coverDesign: text("coverDesign"),
    serviceId: text("serviceId"),
    isPublished: formData.get("isPublished") === "on",
  };
}

export const guideIdSchema = z.object({ id: z.uuid() });
export const guideMoveSchema = z.object({ id: z.uuid(), direction: z.enum(["up", "down"]) });
