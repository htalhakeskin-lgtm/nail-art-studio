import { describe, expect, it } from "vitest";

import { readingMinutes } from "./reading-time";

describe("readingMinutes (REQ-031)", () => {
  it("counts words, not markup, and never says zero", () => {
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes("Kısa bir not.")).toBe(1);
    expect(readingMinutes("kelime ".repeat(540))).toBe(3);
    expect(readingMinutes(`## Başlık\n\n${"[kelime](/uzun/bir/adres) ".repeat(359)}`)).toBe(2);
  });
});
