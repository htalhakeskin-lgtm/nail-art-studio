import { describe, expect, it } from "vitest";

import { publicName } from "./public-name";

describe("publicName (BR-YRM-001)", () => {
  it("keeps the first names and the surname's initial", () => {
    expect(publicName("Ayşe Kara")).toBe("Ayşe K.");
    expect(publicName("ayşe nur KARA")).toBe("Ayşe Nur K.");
    expect(publicName("  Deniz   T. ")).toBe("Deniz T.");
  });

  it("follows Turkish letter case and copes with a single name", () => {
    expect(publicName("ipek IŞIK")).toBe("İpek I.");
    expect(publicName("Ece")).toBe("Ece");
  });

  it("always fits the 40 characters of a review name", () => {
    expect(publicName(`${"Uzun ".repeat(15)}Soyad`).length).toBeLessThanOrEqual(40);
  });
});
