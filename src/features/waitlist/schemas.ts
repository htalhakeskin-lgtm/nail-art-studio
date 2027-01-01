import { z } from "zod";

import { DAY_PARTS, WAITLIST_STATUSES } from "@/config/waitlist";
import { toE164TR } from "@/lib/phone";

/** SCR-022 (REQ-027). Same schema in the browser and in the action. */
export const waitlistSchema = z.object({
  serviceId: z.uuid("Bir hizmet seçin."),
  date: z.iso.date("Bir gün seçin."),
  dayPart: z.enum(DAY_PARTS, "Size uyan saat dilimini seçin."),
  name: z
    .string()
    .trim()
    .min(2, "Lütfen adınızı yazın.")
    .max(80, "Ad en fazla 80 karakter olabilir."),
  phone: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const e164 = toE164TR(value);
      if (!e164) {
        ctx.addIssue({ code: "custom", message: "Telefonu 0532 123 45 67 biçiminde yazın." });
        return z.NEVER;
      }
      return e164;
    }),
  note: z.string().trim().max(300, "Not en fazla 300 karakter olabilir."),
});

export type WaitlistValues = z.input<typeof waitlistSchema>;

export const waitlistStatusSchema = z.object({ id: z.uuid(), status: z.enum(WAITLIST_STATUSES) });
