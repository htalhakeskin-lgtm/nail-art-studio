import { DESIGN_CODE } from "@/config/design";

/**
 * A nail design drawn by a visitor (PRJ-04, REQ-023). The whole design fits in a short code
 * that travels in the address, in the WhatsApp message and on the appointment, so nothing has
 * to be stored for a visitor who only plays with it.
 *
 *   1 b o 3 p - 1748e0f-ffffff - …        (written without spaces)
 *   │ │ │ │ └ finish   └ base colour, pattern letter, pattern colour; five nails, thumb first
 *   │ │ │ └ skin tone 1–6
 *   │ │ └ length
 *   │ └ shape
 *   └ version
 */
export const SHAPES = ["kare", "oval", "badem", "balerin", "stiletto"] as const;
export const LENGTHS = ["kisa", "orta", "uzun"] as const;
export const FINISHES = ["parlak", "mat", "krom", "simli"] as const;
export const PATTERNS = [
  "duz",
  "french",
  "yarimay",
  "ombre",
  "cizgi",
  "puan",
  "dama",
  "dalga",
  "blok",
  "cicek",
] as const;
export const SKIN_TONES = [1, 2, 3, 4, 5, 6] as const;

export type Shape = (typeof SHAPES)[number];
export type Length = (typeof LENGTHS)[number];
export type Finish = (typeof FINISHES)[number];
export type Pattern = (typeof PATTERNS)[number];
export type SkinTone = (typeof SKIN_TONES)[number];
/** Lowercase "#rrggbb". */
export type Hex = `#${string}`;

export type Nail = { base: Hex; pattern: Pattern; accent: Hex };
export type Design = {
  shape: Shape;
  length: Length;
  skin: SkinTone;
  finish: Finish;
  nails: [Nail, Nail, Nail, Nail, Nail];
};

export const FINGERS = ["Başparmak", "İşaret", "Orta", "Yüzük", "Serçe"] as const;

export const shapeLabels: Record<Shape, string> = {
  kare: "Kare",
  oval: "Oval",
  badem: "Badem",
  balerin: "Balerin",
  stiletto: "Stiletto",
};
export const lengthLabels: Record<Length, string> = { kisa: "Kısa", orta: "Orta", uzun: "Uzun" };
export const finishLabels: Record<Finish, string> = {
  parlak: "Parlak",
  mat: "Mat",
  krom: "Krom",
  simli: "Simli",
};
export const patternLabels: Record<Pattern, string> = {
  duz: "Düz renk",
  french: "French",
  yarimay: "Yarım ay",
  ombre: "Ombre",
  cizgi: "Çizgi",
  puan: "Puantiye",
  dama: "Dama",
  dalga: "Dalga",
  blok: "Renk bloğu",
  cicek: "Çiçek",
};

const shapeCode: Record<Shape, string> = {
  kare: "k",
  oval: "o",
  badem: "b",
  balerin: "r",
  stiletto: "s",
};
const lengthCode: Record<Length, string> = { kisa: "k", orta: "o", uzun: "u" };
const finishCode: Record<Finish, string> = { parlak: "p", mat: "m", krom: "k", simli: "s" };
const patternCode: Record<Pattern, string> = {
  duz: "d",
  french: "f",
  yarimay: "y",
  ombre: "o",
  cizgi: "c",
  puan: "p",
  dama: "a",
  dalga: "w",
  blok: "b",
  cicek: "i",
};

const fromCode = <K extends string>(map: Record<K, string>, code: string): K | undefined =>
  (Object.keys(map) as K[]).find((key) => map[key] === code);

export function encodeDesign(design: Design): string {
  const nails = design.nails.map(
    (nail) => `${nail.base.slice(1)}${patternCode[nail.pattern]}${nail.accent.slice(1)}`,
  );
  return [
    `1${shapeCode[design.shape]}${lengthCode[design.length]}${String(design.skin)}${finishCode[design.finish]}`,
    ...nails,
  ].join("-");
}

/** BR-TSR-001: anything but a complete, known code is not a design. */
export function decodeDesign(code: string | null | undefined): Design | null {
  if (!code || !DESIGN_CODE.test(code)) return null;
  const [head = "", ...parts] = code.split("-");
  const shape = fromCode(shapeCode, head.charAt(1));
  const length = fromCode(lengthCode, head.charAt(2));
  const finish = fromCode(finishCode, head.charAt(4));
  if (!shape || !length || !finish) return null;
  const nails = parts.map((part): Nail => ({
    base: `#${part.slice(0, 6)}`,
    pattern: fromCode(patternCode, part.charAt(6)) ?? "duz",
    accent: `#${part.slice(7)}`,
  }));
  return {
    shape,
    length,
    skin: Number(head.charAt(3)) as SkinTone,
    finish,
    nails: nails as Design["nails"],
  };
}

const nail = (base: Hex, pattern: Pattern = "duz", accent: Hex = "#ffffff"): Nail => ({
  base,
  pattern,
  accent,
});

const COBALT: Hex = "#1f45d8";
const INK: Hex = "#14161c";
const PLASTER: Hex = "#f3f2ee";
const BARE: Hex = "#e7c4ae";

/** What the tool opens with: the studio's own colour. */
export const defaultDesign: Design = {
  shape: "oval",
  length: "orta",
  skin: 3,
  finish: "parlak",
  nails: [
    nail(COBALT),
    nail(BARE, "french", COBALT),
    nail(COBALT, "dalga", PLASTER),
    nail(BARE, "french", COBALT),
    nail(INK),
  ],
};

export type Preset = { name: string; design: Design };

/** Starting points; each one is a finished idea that can be changed from there. */
export const presets: readonly [Preset, ...Preset[]] = [
  { name: "Kobalt atölye", design: defaultDesign },
  {
    name: "Satranç",
    design: {
      shape: "kare",
      length: "kisa",
      skin: 5,
      finish: "mat",
      nails: [
        nail(INK),
        nail(PLASTER, "dama", INK),
        nail(INK),
        nail(PLASTER, "dama", INK),
        nail(INK),
      ],
    },
  },
  {
    name: "Beton ve sarı",
    design: {
      shape: "kare",
      length: "kisa",
      skin: 2,
      finish: "mat",
      nails: [
        nail("#8d9096"),
        nail("#8d9096", "blok", "#f2c317"),
        nail("#8d9096"),
        nail("#f2c317", "cizgi", INK),
        nail("#8d9096"),
      ],
    },
  },
  {
    name: "Gece kromu",
    design: {
      shape: "badem",
      length: "orta",
      skin: 4,
      finish: "krom",
      nails: [nail("#3b3f4a"), nail("#3b3f4a"), nail("#6f7683"), nail("#3b3f4a"), nail("#3b3f4a")],
    },
  },
  {
    name: "Orman",
    design: {
      shape: "oval",
      length: "kisa",
      skin: 6,
      finish: "parlak",
      nails: [
        nail("#1d4a3a"),
        nail("#d9c9a3", "yarimay", "#1d4a3a"),
        nail("#1d4a3a"),
        nail("#1d4a3a", "cicek", "#d9c9a3"),
        nail("#d9c9a3"),
      ],
    },
  },
  {
    name: "Gün batımı",
    design: {
      shape: "balerin",
      length: "uzun",
      skin: 1,
      finish: "parlak",
      nails: [
        nail("#e5532d"),
        nail("#e5532d", "ombre", "#f2c317"),
        nail("#7a1f2b", "ombre", "#e5532d"),
        nail("#e5532d", "ombre", "#f2c317"),
        nail("#7a1f2b"),
      ],
    },
  },
];

/** One colour on every nail (colour library → designer). */
export function singleColour(base: Hex, finish: Finish = "parlak"): Design {
  const one = nail(base, "duz", contrastingAccent(base));
  return { ...defaultDesign, finish, nails: [one, one, one, one, one] };
}

/** Black or plaster, whichever shows up on the base colour. */
export function contrastingAccent(base: Hex): Hex {
  const channel = (at: number) => Number.parseInt(base.slice(at, at + 2), 16);
  const light = 0.299 * channel(1) + 0.587 * channel(3) + 0.114 * channel(5);
  return light > 150 ? INK : PLASTER;
}

/**
 * "Karıştır": two or three colours from the shelf, one or two decorated nails. `random` returns
 * [0, 1), so a test can fix the outcome.
 */
export function shuffleDesign(
  current: Design,
  colours: readonly Hex[],
  random: () => number,
): Design {
  if (colours.length === 0) return current;
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)] as T;
  const main = pick(colours);
  const rest = colours.filter((colour) => colour !== main);
  const second = rest.length > 0 ? pick(rest) : contrastingAccent(main);
  const pattern = pick(PATTERNS.slice(1));
  const starts = Math.floor(random() * 5);
  const decorated = new Set([starts, (starts + 2) % 5]);
  const nails = current.nails.map((_, index) =>
    decorated.has(index)
      ? nail(main, pattern, second)
      : nail(index === (starts + 1) % 5 ? second : main, "duz", contrastingAccent(main)),
  );
  return { ...current, nails: nails as Design["nails"] };
}

/** Service a booking starts with: long shapes need an extension, drawing needs the artist. */
export function serviceSlugForDesign(design: Design): string {
  if (design.length === "uzun" || design.shape === "stiletto") return "protez-tirnak";
  if (design.nails.some((one) => one.pattern !== "duz")) return "el-boyamasi-nail-art";
  return "kalici-oje";
}

/** Words for screen readers, WhatsApp and the panel. `nameOf` knows the studio's colours. */
export function describeDesign(design: Design, nameOf: (hex: Hex) => string): string {
  const groups = new Map<string, string[]>();
  design.nails.forEach((one, index) => {
    const text =
      one.pattern === "duz"
        ? nameOf(one.base)
        : `${nameOf(one.base)} üzerine ${nameOf(one.accent)} ${patternLabels[one.pattern].toLocaleLowerCase("tr-TR")}`;
    groups.set(text, [...(groups.get(text) ?? []), FINGERS[index] ?? ""]);
  });
  const form = `${shapeLabels[design.shape]} form, ${lengthLabels[design.length].toLocaleLowerCase("tr-TR")} boy, ${finishLabels[design.finish].toLocaleLowerCase("tr-TR")} bitiş.`;
  if (groups.size === 1) return `${form} Tüm tırnaklar: ${[...groups.keys()].join("")}.`;
  return `${form} ${[...groups].map(([text, fingers]) => `${fingers.join(", ")}: ${text}.`).join(" ")}`;
}

/** Name of the closest shelf colour (weighted RGB distance); the hex itself for an empty shelf. */
export function nearestColourName(
  hex: Hex,
  shelf: readonly { name: string; hex: string }[],
): string {
  const rgb = (value: string) =>
    [1, 3, 5].map((at) => Number.parseInt(value.slice(at, at + 2), 16)) as [number, number, number];
  const [r, g, b] = rgb(hex);
  let best: { name: string; distance: number } | null = null;
  for (const colour of shelf) {
    const [r2, g2, b2] = rgb(colour.hex);
    const distance = 2 * (r - r2) ** 2 + 4 * (g - g2) ** 2 + 3 * (b - b2) ** 2;
    if (!best || distance < best.distance) best = { name: colour.name, distance };
  }
  return best?.name ?? hex;
}
