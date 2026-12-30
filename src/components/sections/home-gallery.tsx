import { ArrowRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import { GALLERY_STYLES } from "@/config/gallery";
import { demoImages } from "@/content/demo-images";
import {
  GalleryCard,
  type GalleryItem,
  galleryQuery,
  galleryStyleLabels,
  toCardData,
} from "@/features/gallery";
import { cn } from "@/lib/utils";

/** Six works hang at different sizes: one large, the others around it (no even card grid). */
const PLACES = [
  "col-span-2 md:col-span-3 md:row-span-2",
  "md:col-span-2",
  "md:col-span-1 md:self-end",
  "md:col-span-1",
  "md:col-span-2",
  "hidden",
] as const;

/**
 * Home §3 "Seçki" (plan §6): featured works hung like an exhibition, then every style as one
 * large word that opens the gallery already filtered (K-29). Styles without a work are left out.
 */
export function HomeGallery({ items }: { items: GalleryItem[] }) {
  if (items.length === 0) return null;
  const featured = items
    .filter((item) => item.isFeatured && item.imagePath !== demoImages.gallerySwirlBanana.src)
    .slice(0, 5)
    .map(toCardData);
  const styles = GALLERY_STYLES.flatMap((style) => {
    const total = items.filter((item) => item.style === style).length;
    return total > 0 ? [{ style, total }] : [];
  });

  return (
    <section aria-labelledby="secki-baslik" className="container-page section-y">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SplitText id="secki-baslik" text="Son işlerden seçki" className="display-section" />
        <Button asChild variant="outline" size="lg" className="hidden sm:inline-flex">
          <Link href="/galeri">
            Tüm galeri
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {featured.length > 0 && (
        <ul
          data-stagger
          className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-14 md:grid-cols-6 md:gap-x-6 md:gap-y-12"
        >
          {featured.map((item, index) => (
            <li key={item.slug} className={cn(PLACES[index])}>
              <GalleryCard
                item={item}
                sizes={
                  index === 0
                    ? "(min-width: 1280px) 38rem, (min-width: 768px) 50vw, 100vw"
                    : "(min-width: 1280px) 25rem, (min-width: 768px) 33vw, 50vw"
                }
              />
            </li>
          ))}
        </ul>
      )}

      <nav aria-labelledby="stil-baslik" className="mt-16 border-t pt-8 md:mt-24">
        <h3 id="stil-baslik" className="text-lg font-bold">
          Stile göre
        </h3>
        <ul data-stagger className="mt-3 flex flex-wrap gap-x-7 gap-y-1 md:gap-x-12">
          {styles.map(({ style, total }) => (
            <li key={style}>
              <Link
                href={`/galeri${galleryQuery({ style })}` as Route}
                className="inline-flex min-h-14 items-start font-display text-[clamp(2.1rem,1.4rem+3.2vw,4.25rem)] leading-none font-bold tracking-tight hover:text-brand"
              >
                {galleryStyleLabels[style]}
                <sup className="mt-1 ml-1.5 font-sans text-sm font-semibold tracking-normal text-muted-foreground tabular-nums">
                  {total}
                  <span className="sr-only"> iş</span>
                </sup>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Button asChild variant="outline" size="lg" className="mt-8 w-full sm:hidden">
        <Link href="/galeri">Tüm galeri</Link>
      </Button>
    </section>
  );
}
