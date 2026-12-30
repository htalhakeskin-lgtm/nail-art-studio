import { describe, expect, it } from "vitest";

import { seedColors } from "@/content/colors";
import { seedServices } from "@/content/services";

import {
  decodeDesign,
  defaultDesign,
  describeDesign,
  encodeDesign,
  FINISHES,
  LENGTHS,
  nearestColourName,
  PATTERNS,
  presets,
  serviceSlugForDesign,
  SHAPES,
  shuffleDesign,
  singleColour,
  SKIN_TONES,
} from "./design";
import { nailGeometry } from "./shapes";

const nameOf = (hex: string) => nearestColourName(hex as `#${string}`, seedColors);

describe("design code (REQ-023, BR-TSR-001)", () => {
  it("survives the way into the address and back", () => {
    for (const { design } of presets) expect(decodeDesign(encodeDesign(design))).toEqual(design);
    for (const shape of SHAPES)
      for (const length of LENGTHS)
        for (const finish of FINISHES)
          for (const skin of SKIN_TONES) {
            const design = { ...defaultDesign, shape, length, finish, skin };
            expect(decodeDesign(encodeDesign(design))).toEqual(design);
          }
    for (const pattern of PATTERNS) {
      const design = { ...defaultDesign };
      const [, index, middle, ring, little] = design.nails;
      design.nails = [{ base: "#000000", pattern, accent: "#ffffff" }, index, middle, ring, little];
      expect(decodeDesign(encodeDesign(design))).toEqual(design);
    }
  });

  it.each([
    null,
    undefined,
    "",
    "1bo3p",
    encodeDesign(defaultDesign).slice(0, -1),
    `${encodeDesign(defaultDesign)}-`,
    encodeDesign(defaultDesign).replace("1o", "2o"),
    encodeDesign(defaultDesign).replace("1f45d8", "1f45dg"),
    `${encodeDesign(defaultDesign)}<script>`,
  ])("refuses %s", (code) => {
    expect(decodeDesign(code)).toBeNull();
  });
});

describe("designer helpers", () => {
  it("shuffles with shelf colours only and keeps form and skin", () => {
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const shelf = seedColors.map(({ hex }) => hex as `#${string}`);
    for (let round = 0; round < 50; round += 1) {
      const next = shuffleDesign(defaultDesign, shelf, random);
      expect(decodeDesign(encodeDesign(next))).toEqual(next);
      expect([next.shape, next.skin]).toEqual([defaultDesign.shape, defaultDesign.skin]);
      expect(next.nails.every(({ base }) => shelf.includes(base))).toBe(true);
      expect(next.nails.filter(({ pattern }) => pattern !== "duz")).toHaveLength(2);
    }
    expect(shuffleDesign(defaultDesign, [], random)).toBe(defaultDesign);
  });

  it("starts the booking with a service that exists", () => {
    const slugs = seedServices.map(({ slug }) => slug);
    expect(serviceSlugForDesign(singleColour("#1f45d8"))).toBe("kalici-oje");
    expect(serviceSlugForDesign(defaultDesign)).toBe("el-boyamasi-nail-art");
    expect(serviceSlugForDesign({ ...defaultDesign, length: "uzun" })).toBe("protez-tirnak");
    for (const { design } of presets) expect(slugs).toContain(serviceSlugForDesign(design));
  });

  it("describes the design in words, with the studio's colour names", () => {
    expect(describeDesign(singleColour("#1f45d8", "mat"), nameOf)).toBe(
      "Oval form, orta boy, mat bitiş. Tüm tırnaklar: Kobalt.",
    );
    expect(describeDesign(defaultDesign, nameOf)).toContain(
      "İşaret, Yüzük: Ten üzerine Kobalt french.",
    );
  });

  it("draws every form without broken numbers", () => {
    for (const shape of SHAPES)
      for (const length of LENGTHS)
        expect(nailGeometry(shape, length, 60).path).not.toMatch(/NaN|undefined|Infinity/);
  });
});
