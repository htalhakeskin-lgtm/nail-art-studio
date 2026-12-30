import { ArrowRight, MessageCircle } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import {
  durationRange,
  type Service,
  serviceCategories,
  serviceCategoryHints,
  serviceCategoryLabels,
} from "@/features/services";
import { type SiteSettings, whatsappHref } from "@/features/site";

/**
 * Home §5 (plan §6): the menu as a list, one line per category with its duration range, linking
 * to the category on /hizmetler; prices are asked on WhatsApp (K-05).
 */
export function HomeServices({ items, settings }: { items: Service[]; settings: SiteSettings }) {
  const groups = serviceCategories
    .map((category) => ({ category, items: items.filter((item) => item.category === category) }))
    .filter((group) => group.items.length > 0);
  if (groups.length === 0) return null;

  return (
    <section aria-labelledby="hizmetler-ozet" className="border-t bg-surface section-y">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SplitText id="hizmetler-ozet" text="Hizmetler" className="display-section" />
          <p className="mt-5 max-w-sm text-lg text-muted-foreground">
            Fiyat tasarıma ve uzunluğa göre değişir. Beğendiğiniz işin fotoğrafını gönderin, net
            bilgi verelim.
          </p>
          <Button asChild size="lg" className="mt-7">
            <a href={whatsappHref(settings)}>
              <MessageCircle aria-hidden="true" />
              Fiyat için WhatsApp
            </a>
          </Button>
        </div>
        <ul data-stagger className="border-t">
          {groups.map(({ category, items: group }) => (
            <li key={category} className="border-b">
              <Link
                href={`/hizmetler#${category}` as Route}
                className="row-fill group flex min-h-24 items-center gap-4 py-5 md:gap-8 md:py-7"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl leading-tight font-bold tracking-tight md:text-4xl">
                    {serviceCategoryLabels[category]}
                  </span>
                  <span className="mt-1.5 block text-muted-foreground">
                    {serviceCategoryHints[category]}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm font-semibold tabular-nums">
                  {durationRange(group)}
                </span>
                <ArrowRight aria-hidden="true" className="size-6 shrink-0 text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
