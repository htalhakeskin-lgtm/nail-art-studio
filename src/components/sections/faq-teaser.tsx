import Link from "next/link";

import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import { type FaqGroup, FaqList } from "@/features/faq";

/** Home §11 (plan §6): four common questions beside their heading. */
export function FaqTeaser({ groups }: { groups: FaqGroup[] }) {
  const first = groups.flatMap((group) => group.items).slice(0, 4);
  if (first.length === 0) return null;
  const teaser: FaqGroup[] = [{ category: "randevu", items: first }];

  return (
    <section aria-labelledby="sss-ozet" className="border-t">
      <div className="container-page grid gap-6 section-y lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <div>
          <SplitText id="sss-ozet" text="Sık sorulan sorular" className="display-section" />
          <Button asChild variant="outline" size="lg" className="mt-7 hidden lg:inline-flex">
            <Link href="/sss">Tüm soruları görün</Link>
          </Button>
        </div>
        <div>
          <FaqList groups={teaser} showCategories={false} />
          <Button asChild variant="outline" size="lg" className="mt-7 w-full sm:w-auto lg:hidden">
            <Link href="/sss">Tüm soruları görün</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
