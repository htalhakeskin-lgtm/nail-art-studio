import type { ReviewValues } from "./review-schema";

// Kept apart from review-schema.ts so the manage page loads without Zod (12 PF-06).
export function reviewValues(formData: FormData): ReviewValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    token: text("token"),
    body: text("body"),
    consent: formData.get("consent") === "on",
  };
}
