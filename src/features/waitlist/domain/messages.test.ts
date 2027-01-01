import { describe, expect, it } from "vitest";

import { waitlistMessage } from "./messages";

const input = {
  customerName: "Ayşe Örnek",
  companyName: "Nail Art Studios",
  serviceName: "Kalıcı oje",
  date: "2027-01-15",
  dayPart: "evening" as const,
};

describe("waitlistMessage (REQ-027)", () => {
  it("names the service, the day and the part of day the visitor asked for", () => {
    const text = waitlistMessage(input);
    expect(text).toContain("Merhaba Ayşe,");
    expect(text).toContain("Hizmet: Kalıcı oje");
    expect(text).toMatch(/Gün: .*15 Ocak/);
    expect(text).toContain("Saat dilimi: Akşam");
  });

  it("leaves the part of day out when any time suits, and never names a price", () => {
    const text = waitlistMessage({ ...input, dayPart: "any" });
    expect(text).not.toContain("Saat dilimi");
    expect(text).not.toMatch(/₺|\bTL\b|fiyat|indirim/i);
  });
});
