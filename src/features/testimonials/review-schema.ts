import { z } from "zod";

/** The visitor's review (REQ-028). Same schema in the browser and in the action. */
export const reviewSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  body: z
    .string()
    .trim()
    .min(20, "Yorum en az 20 karakter olmalı.")
    .max(500, "Yorum en fazla 500 karakter olabilir."),
  consent: z
    .boolean()
    .refine((value) => value, "Yorumunuzu yayımlayabilmemiz için izniniz gerekiyor."),
});

export type ReviewValues = z.input<typeof reviewSchema>;
