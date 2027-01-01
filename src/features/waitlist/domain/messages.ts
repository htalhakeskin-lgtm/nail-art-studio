import { type DayPart, dayPartLabels } from "@/config/waitlist";
import { formatDate } from "@/lib/format";

/** "15 Ocak Perşembe" for a calendar date. */
export const describeWaitlistDay = (date: string) =>
  formatDate(new Date(`${date}T12:00:00Z`), "withWeekday");

/**
 * WhatsApp text for "yer açıldı" (REQ-027). Transactional only: the service and the day the
 * visitor asked for — no price (BR-HZM-001), no promotion (İYS).
 */
export function waitlistMessage(input: {
  customerName: string;
  companyName: string;
  serviceName: string;
  date: string;
  dayPart: DayPart;
}): string {
  const first = input.customerName.trim().split(/\s+/)[0] ?? input.customerName;
  return [
    `Merhaba ${first},`,
    `${input.companyName} bekleme listesine yazıldığınız gün için yer açıldı.`,
    `Hizmet: ${input.serviceName}`,
    `Gün: ${describeWaitlistDay(input.date)}`,
    ...(input.dayPart === "any" ? [] : [`Saat dilimi: ${dayPartLabels[input.dayPart]}`]),
    "Hâlâ uygunsa bu mesaja yanıt verin, saati birlikte netleştirelim.",
  ].join("\n");
}
