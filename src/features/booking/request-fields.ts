import type { AppointmentRequestValues } from "./request-schema";

// Kept apart from request-schema.ts so the form's first load comes without Zod (12 PF-06).
export const BOOKING_CHANNELS = ["whatsapp", "telefon"] as const;
export const bookingChannelLabels: Record<(typeof BOOKING_CHANNELS)[number], string> = {
  whatsapp: "WhatsApp",
  telefon: "Telefon",
};

export function appointmentRequestValues(formData: FormData): AppointmentRequestValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  const referenceWork = text("referenceWork");
  const design = text("design");
  return {
    serviceId: text("serviceId"),
    startsAt: text("startsAt"),
    ...(referenceWork ? { referenceWork } : {}),
    ...(design ? { design } : {}),
    name: text("name"),
    phone: text("phone"),
    email: text("email"),
    note: text("note"),
    preferredChannel: text("preferredChannel") as AppointmentRequestValues["preferredChannel"],
  };
}
