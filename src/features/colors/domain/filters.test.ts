import { describe, expect, it } from "vitest";

import { colorQuery, filterColors, parseColorFilters } from "./filters";

const shelf = [
  { slug: "a", name: "A", hex: "#000000", family: "mavi", finish: "mat" },
  { slug: "b", name: "B", hex: "#000000", family: "mavi", finish: "parlak" },
  { slug: "c", name: "C", hex: "#000000", family: "notr", finish: "mat" },
] as const;

describe("colour library filters (REQ-024)", () => {
  it("reads known values from the address and ignores the rest", () => {
    expect(parseColorFilters(new URLSearchParams("aile=mavi&bitis=cam&renk=a"))).toEqual({
      family: "mavi",
      color: "a",
    });
  });

  it("writes the same address back", () => {
    const query = "?aile=mavi&bitis=mat&renk=a";
    expect(colorQuery(parseColorFilters(new URLSearchParams(query)))).toBe(query);
    expect(colorQuery({})).toBe("");
  });

  it("combines family and finish", () => {
    expect(filterColors(shelf, { family: "mavi" }).map((c) => c.slug)).toEqual(["a", "b"]);
    expect(filterColors(shelf, { family: "mavi", finish: "mat" }).map((c) => c.slug)).toEqual([
      "a",
    ]);
  });
});
