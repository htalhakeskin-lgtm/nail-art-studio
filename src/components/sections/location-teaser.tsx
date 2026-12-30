import { Navigation } from "lucide-react";
import Link from "next/link";

import { OpenNow } from "@/components/common/open-now";
import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import { directionsHref, type SiteSettings } from "@/features/site";

/**
 * Home §12 (plan §6): address, the live "open now" line and directions. The map itself stays on
 * /iletisim so the home page never loads the map library.
 */
export function LocationTeaser({ settings }: { settings: SiteSettings }) {
  return (
    <section aria-labelledby="konum-ozet" className="on-cobalt">
      <div className="container-page grid gap-10 section-y lg:grid-cols-[1.6fr_1fr] lg:items-end">
        <SplitText
          id="konum-ozet"
          text="Moda'da, iskeleye yürüme mesafesinde"
          className="display-section"
        />
        <div>
          <OpenNow hours={settings.openingHours} />
          <p className="mt-3 text-lg">{settings.company.address}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="contrast">
              <a href={directionsHref(settings)} target="_blank" rel="noopener noreferrer">
                <Navigation aria-hidden="true" />
                Yol tarifi
                <span className="sr-only"> (yeni sekmede açılır)</span>
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="[--fill:var(--primary-foreground)] hover:text-primary"
            >
              <Link href="/iletisim">Harita ve ulaşım</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
