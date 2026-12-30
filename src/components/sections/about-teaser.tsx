import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { FramedImage } from "@/components/common/framed-image";
import { MarkdownContent } from "@/components/common/markdown";
import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import { demoImages } from "@/content/demo-images";
import type { ContentBlock } from "@/features/content";
import type { SiteSettings } from "@/features/site";

/** Home §9 (plan §6): the person behind the studio, linking to the about page. */
export function AboutTeaser({
  settings,
  about,
}: {
  settings: SiteSettings;
  about: ContentBlock<"about">;
}) {
  return (
    <section aria-labelledby="studyo-baslik" className="bg-surface-muted">
      <div className="container-page grid lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <div className="section-y lg:self-center">
          <SplitText id="studyo-baslik" text={settings.company.owner} className="display-section" />
          <p className="mt-3 font-semibold text-brand">{about.eyebrow}</p>
          <div className="mt-2 max-w-prose text-lg">
            <MarkdownContent>{about.intro}</MarkdownContent>
          </div>
          <Button asChild variant="outline" size="lg" className="mt-8">
            <Link href="/hakkinda">
              Çalışma yaklaşımımızı okuyun
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <FramedImage
          image={demoImages.aboutTable}
          sizes="(min-width: 1024px) 34rem, 100vw"
          className="-mx-4 rounded-none sm:-mx-6 lg:mx-0"
          imageClassName="h-full object-cover max-lg:aspect-[4/3]"
        />
      </div>
    </section>
  );
}
