import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import { demoImages } from "@/content/demo-images";

/**
 * Home §6 (K-45): the studio is for every hand. The photo runs across the whole page; its grey
 * wall carries the text, so nothing has to be laid over the hand.
 */
export function HomeEveryone() {
  const image = demoImages.everyone;
  return (
    <section
      aria-labelledby="herkes-baslik"
      className="relative overflow-hidden bg-[oklch(0.86_0.004_170)] text-ink"
    >
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt}
        sizes="(min-width: 1024px) 66vw, 100vw"
        className="h-auto w-full lg:absolute lg:bottom-0 lg:left-0 lg:h-full lg:w-[64%] lg:object-cover lg:object-[40%_60%]"
      />
      {/* The photo's own wall goes on to the right edge. */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-[38%] hidden w-[26.1%] bg-linear-to-r from-transparent to-[oklch(0.86_0.004_170)] lg:block"
      />
      <div className="relative container-page pt-9 pb-16 lg:flex lg:min-h-[40rem] lg:items-center lg:justify-end lg:py-24">
        <div className="lg:w-[43%]">
          <SplitText
            id="herkes-baslik"
            text="Tırnağın cinsiyeti yok."
            className="display-section"
          />
          <p className="mt-6 max-w-prose text-lg" data-reveal="">
            Mat siyah isteyen de gelir, yalnızca bakım isteyen de, on parmağına on ayrı desen
            isteyen de. Menümüzde kadın ve erkek diye iki sütun yok: aynı hizmet, aynı süre, aynı
            fiyat bilgisi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3" data-reveal="">
            <Button asChild size="lg">
              <Link href="/hizmetler/ojesiz-bakim-manikuru">
                Ojesiz bakım manikürü
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
