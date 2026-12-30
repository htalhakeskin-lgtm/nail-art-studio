import type { COLOR_FAMILIES, COLOR_FINISHES } from "@/config/colors";

type SeedColor = {
  slug: string;
  name: string;
  hex: string;
  family: (typeof COLOR_FAMILIES)[number];
  finish: (typeof COLOR_FINISHES)[number];
};

/** Demo shelf (17-icerik-ve-demo-verisi): invented names, no real brand or product code. */
export const seedColors: SeedColor[] = [
  { slug: "kobalt", name: "Kobalt", hex: "#1f45d8", family: "mavi", finish: "parlak" },
  { slug: "murekkep", name: "Mürekkep", hex: "#14161c", family: "siyah-beyaz", finish: "parlak" },
  { slug: "alci", name: "Alçı", hex: "#f3f2ee", family: "siyah-beyaz", finish: "mat" },
  { slug: "beton", name: "Beton", hex: "#8d9096", family: "notr", finish: "mat" },
  { slug: "asfalt", name: "Asfalt", hex: "#3b3f4a", family: "siyah-beyaz", finish: "mat" },
  { slug: "ten", name: "Ten", hex: "#e7c4ae", family: "notr", finish: "parlak" },
  { slug: "kum", name: "Kum", hex: "#d9c9a3", family: "notr", finish: "mat" },
  { slug: "kahve", name: "Filtre kahve", hex: "#5b3a2b", family: "notr", finish: "parlak" },
  { slug: "karamel", name: "Karamel", hex: "#b4794a", family: "notr", finish: "parlak" },
  { slug: "sis", name: "Sis", hex: "#c9ced6", family: "notr", finish: "parlak" },
  { slug: "lacivert", name: "Gece vapuru", hex: "#16244f", family: "mavi", finish: "parlak" },
  { slug: "bogaz", name: "Boğaz", hex: "#2f7fb8", family: "mavi", finish: "parlak" },
  { slug: "buz", name: "Buz", hex: "#bcd6e8", family: "mavi", finish: "parlak" },
  { slug: "petrol", name: "Petrol", hex: "#0f5a66", family: "mavi", finish: "mat" },
  { slug: "orman", name: "Orman", hex: "#1d4a3a", family: "yesil", finish: "parlak" },
  { slug: "zeytin", name: "Zeytin", hex: "#6d7338", family: "yesil", finish: "mat" },
  { slug: "cimen", name: "Çimen", hex: "#3f9a4c", family: "yesil", finish: "parlak" },
  { slug: "adacayi", name: "Adaçayı", hex: "#a9b89b", family: "yesil", finish: "mat" },
  { slug: "taksi", name: "Taksi", hex: "#f2c317", family: "sari-turuncu", finish: "parlak" },
  { slug: "hardal", name: "Hardal", hex: "#c2912b", family: "sari-turuncu", finish: "mat" },
  {
    slug: "mandalina",
    name: "Mandalina",
    hex: "#ee7b2b",
    family: "sari-turuncu",
    finish: "parlak",
  },
  { slug: "pas", name: "Pas", hex: "#9c4a22", family: "sari-turuncu", finish: "mat" },
  { slug: "tugla", name: "Tuğla", hex: "#e5532d", family: "kirmizi", finish: "parlak" },
  { slug: "nar", name: "Nar", hex: "#c0152f", family: "kirmizi", finish: "parlak" },
  { slug: "bordo", name: "Bordo", hex: "#7a1f2b", family: "kirmizi", finish: "parlak" },
  { slug: "visne", name: "Vişne", hex: "#4c1020", family: "kirmizi", finish: "parlak" },
  { slug: "patlican", name: "Patlıcan", hex: "#3d2352", family: "mor-pembe", finish: "parlak" },
  { slug: "lavanta", name: "Lavanta", hex: "#a99ad0", family: "mor-pembe", finish: "mat" },
  { slug: "gul-kurusu", name: "Gül kurusu", hex: "#b5727a", family: "mor-pembe", finish: "mat" },
  { slug: "fusya", name: "Fuşya", hex: "#d41f72", family: "mor-pembe", finish: "parlak" },
  { slug: "celik", name: "Çelik", hex: "#6f7683", family: "metalik", finish: "krom" },
  { slug: "bakir", name: "Bakır", hex: "#a75f3d", family: "metalik", finish: "krom" },
  { slug: "altin", name: "Altın", hex: "#b8923f", family: "metalik", finish: "krom" },
  { slug: "gece-simi", name: "Gece simi", hex: "#23263a", family: "metalik", finish: "simli" },
  { slug: "gumus-simi", name: "Gümüş simi", hex: "#9aa0ab", family: "metalik", finish: "simli" },
];
