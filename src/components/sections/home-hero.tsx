import { ArrowRight, CalendarCheck } from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import { demoImages } from "@/content/demo-images";
import { formatWorkNumber, type GalleryItem } from "@/features/gallery";
import type { SiteSettings } from "@/features/site";

/**
 * Home §1 (plan §6, K-45): one photo and one sentence. The cobalt wall meets the blue of the
 * picture; the label in the corner is the museum tag of that work.
 */
export function HomeHero({ settings, works }: { settings: SiteSettings; works: GalleryItem[] }) {
  const image = demoImages.gallerySwirlBanana;
  const work = works.find((item) => item.imagePath === image.src);

  return (
    <section
      aria-label="Karşılama"
      className="on-cobalt lg:grid lg:min-h-[min(46rem,calc(100svh-6.5rem))] lg:grid-cols-[1.02fr_1fr]"
    >
      <div className="relative h-[46svh] min-h-72 overflow-hidden lg:order-last lg:h-auto">
        <Image
          src={image.src}
          fill
          alt={image.alt}
          sizes="(min-width: 1024px) 50vw, 100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover object-[50%_72%] lg:object-[50%_80%]"
        />
        {work && (
          <Link
            href={`/galeri/${work.slug}` as Route}
            className="absolute bottom-4 left-4 inline-flex min-h-11 items-center gap-2 rounded-sm bg-primary-foreground px-3.5 text-sm font-semibold text-ink [--tap:var(--primary)] lg:bottom-6 lg:left-6"
          >
            <span className="tabular-nums">{formatWorkNumber(work.number)}</span>
            {work.title}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>

      <div className="container-page flex flex-col justify-end pt-9 pb-11 lg:mr-0 lg:max-w-[40rem] lg:pt-16 lg:pr-12 lg:pb-16">
        <SplitText as="h1" now text="Her el bir tuval." className="display-hero" />
        <p className="enter-lead mt-6 max-w-[34rem] text-lg text-muted-foreground lg:text-xl">
          Tek renk siyah, kobalt uçlar ya da baştan sona el boyaması. {settings.company.district}
          &nbsp;Moda&apos;da {settings.company.owner} ile tasarımı birlikte seçersiniz.
        </p>
        <div className="enter mt-8 flex flex-wrap gap-3" style={{ animationDelay: "90ms" }}>
          <Button asChild size="lg" variant="contrast" data-magnetic>
            <Link href="/randevu">
              <CalendarCheck aria-hidden="true" />
              Randevu al
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="hidden [--fill:var(--primary-foreground)] hover:text-primary sm:inline-flex"
          >
            <Link href="/galeri">İşleri görün</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
