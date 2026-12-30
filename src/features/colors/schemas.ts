import { z } from "zod";

import { COLOR_FAMILIES, COLOR_FINISHES } from "@/config/colors";
import { slugify } from "@/lib/text";

/** Same schema in the panel form and in the server action. The short name comes from the name. */
export const colorFormSchema = z.object({
  id: z.uuid().optional(),
  name: z
    .string()
    .trim()
    .min(2, "Renk adı en az 2 karakter olmalı.")
    .max(40, "Renk adı en fazla 40 karakter olabilir.")
    .refine((value) => slugify(value).length > 0, "Renk adında en az bir harf olmalı."),
  // BR-RNK-001
  hex: z
    .string()
    .trim()
    .transform((value) => value.replace(/[A-F]/g, (letter) => letter.toLowerCase()))
    .pipe(z.string().regex(/^#[0-9a-f]{6}$/, "Renk kodunu #1f45d8 biçiminde girin.")),
  family: z.enum(COLOR_FAMILIES, "Bir renk ailesi seçin."),
  finish: z.enum(COLOR_FINISHES, "Bir bitiş seçin."),
  isActive: z.boolean(),
});

export type ColorFormValues = z.input<typeof colorFormSchema>;

export function colorFormValues(formData: FormData): ColorFormValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  const id = text("id");
  return {
    ...(id ? { id } : {}),
    name: text("name"),
    hex: text("hex"),
    family: text("family") as ColorFormValues["family"],
    finish: text("finish") as ColorFormValues["finish"],
    isActive: formData.get("isActive") === "on",
  };
}

export const colorIdSchema = z.object({ id: z.uuid() });
export const colorMoveSchema = z.object({ id: z.uuid(), direction: z.enum(["up", "down"]) });
