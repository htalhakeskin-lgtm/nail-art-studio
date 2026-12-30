import type { ContactFormValues } from "./schemas";

// Kept apart from schemas.ts so the form's first load comes without Zod (12 PF-06).
export const PREFERRED_CHANNELS = ["whatsapp", "telefon", "eposta"] as const;
export type PreferredChannel = (typeof PREFERRED_CHANNELS)[number];

export const preferredChannelLabels: Record<PreferredChannel, string> = {
  whatsapp: "WhatsApp",
  telefon: "Telefon",
  eposta: "E-posta",
};

/** Label for a stored channel value; unknown values are shown as they are. */
export function preferredChannelLabel(value: string): string {
  return (PREFERRED_CHANNELS as readonly string[]).includes(value)
    ? preferredChannelLabels[value as PreferredChannel]
    : value;
}

/** FormData → schema input; shared by the browser check and the server action. */
export function contactFormValues(formData: FormData): ContactFormValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    name: text("name"),
    phone: text("phone"),
    email: text("email"),
    message: text("message"),
    preferredChannel: text("preferredChannel") as PreferredChannel,
    sourcePath: text("sourcePath") || undefined,
  };
}
