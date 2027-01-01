import { describe, expect, it } from "vitest";

import { parseSavedDetails } from "./saved-details";

describe("parseSavedDetails (REQ-032)", () => {
  it("reads only the known fields", () => {
    expect(
      parseSavedDetails(JSON.stringify({ name: "Ayşe K.", phone: "0532 000 12 34", other: "x" })),
    ).toEqual({ name: "Ayşe K.", phone: "0532 000 12 34" });
  });

  it("ignores broken, empty and oversized values", () => {
    expect(parseSavedDetails(null)).toBeNull();
    expect(parseSavedDetails("{")).toBeNull();
    expect(parseSavedDetails("null")).toBeNull();
    expect(parseSavedDetails('["a"]')).toBeNull();
    expect(parseSavedDetails(JSON.stringify({ name: " ", phone: 5 }))).toBeNull();
    expect(parseSavedDetails(JSON.stringify({ name: "a".repeat(121) }))).toBeNull();
  });
});
