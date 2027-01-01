import { describe, expect, it } from "vitest";

import { leadDetailRows, leadKindLabel } from "./details";

describe("leadDetailRows (REQ-029)", () => {
  it("names a gift card's answers and leaves the empty ones out", () => {
    expect(
      leadDetailRows({
        recipient: "Deniz",
        sender: "Ece",
        cardMessage: "",
        cardStyle: "gece",
        delivery: "studyo",
      }),
    ).toEqual([
      { label: "Kime", value: "Deniz" },
      { label: "Kimden", value: "Ece" },
      { label: "Kart", value: "Gece" },
      { label: "Teslim", value: "Basılı, stüdyodan alırım" },
    ]);
  });

  it("names a group's answers with the day in Turkish", () => {
    const rows = leadDetailRows({
      occasion: "dugun",
      people: "5",
      date: "2027-05-14",
      dayPart: "morning",
    });
    expect(rows.map((row) => row.label)).toEqual(["Ne için", "Kişi sayısı", "Gün", "Saat dilimi"]);
    expect(rows[2]?.value).toMatch(/14 Mayıs/);
  });

  it("copes with a plain message and unknown values", () => {
    expect(leadDetailRows(null)).toEqual([]);
    expect(leadDetailRows({ cardStyle: "eski", secret: "x" })).toEqual([
      { label: "Kart", value: "eski" },
    ]);
    expect(leadKindLabel("gift")).toBe("Hediye kartı");
    expect(leadKindLabel("quote")).toBe("quote");
  });
});
