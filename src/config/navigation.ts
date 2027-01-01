import type { Route } from "next";

/**
 * Main navigation (Z-12). A page joins the menu in the slice that ships it
 * (15-git-ve-ci §2).
 */
export type NavItem = { href: Route; label: string };

export const siteNav: readonly NavItem[] = [
  { href: "/hizmetler", label: "Hizmetler" },
  { href: "/galeri", label: "Galeri" },
  { href: "/tasarla", label: "Tasarla" },
  { href: "/hakkinda", label: "Hakkında" },
  { href: "/iletisim", label: "İletişim" },
];

/** Second row of the phone menu and the footer: tools and help around the main pages. */
export const exploreNav: readonly NavItem[] = [
  { href: "/hizmet-bul", label: "Hizmet bul" },
  { href: "/renkler", label: "Renk kütüphanesi" },
  { href: "/ilham-panom", label: "İlham panom" },
  { href: "/rehber", label: "Rehber" },
  { href: "/hediye-karti", label: "Hediye kartı" },
  { href: "/grup-randevusu", label: "Grup randevusu" },
  { href: "/sss", label: "Sık sorulan sorular" },
];
