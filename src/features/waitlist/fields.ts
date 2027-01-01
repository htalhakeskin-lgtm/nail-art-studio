import type { DayPart } from "@/config/waitlist";

import type { WaitlistValues } from "./schemas";

// Kept apart from schemas.ts so the form's first load comes without Zod (12 PF-06).
export function waitlistValues(formData: FormData): WaitlistValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    serviceId: text("serviceId"),
    date: text("date"),
    dayPart: text("dayPart") as DayPart,
    name: text("name"),
    phone: text("phone"),
    note: text("note"),
  };
}
