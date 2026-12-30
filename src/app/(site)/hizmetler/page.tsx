import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import {
  durationRange,
  listActiveServices,
  ServiceCard,
  serviceCategories,
  serviceCategoryHints,
  serviceCategoryLabels,
} from "@/features/services";
import { getSiteSettings, whatsappHref } from "@/features/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Hizmetler: kalıcı oje, jel, protez",
  description:
    "Kadıköy Moda'da kalıcı oje, jel güçlendirme, protez tırnak, el boyaması nail art, manikür ve pedikür. Süreler, dayanım ve bakım önerileri.",
  path: "/hizmetler",
});

/** SCR-002 (REQ-004): active services grouped by category, with jump links on top. */
export default async function ServicesPage() {
  const [items, settings] = await Promise.all([listActiveServices(), getSiteSettings()]);
  const groups = serviceCategories
    .map((category) => ({ category, items: items.filter((item) => item.category === category) }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <PageHeader
        title="Hizmetler"
        crumbs={[{ label: "Hizmetler", href: "/hizmetler" }]}
        lead={
          <p>
            Ojesiz bakımdan protez tırnağa, el boyaması tasarımdan çıkarmaya. Süreler yaklaşıktır;
            tasarıma göre birlikte netleştiririz.
          </p>
        }
      >
        {groups.length > 1 && (
          <nav aria-label="Kategoriler" className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {groups.map(({ category }) => (
                <li key={category}>
                  <a
                    href={`#${category}`}
                    className="inline-flex min-h-11 items-center rounded-md border border-input bg-surface px-4 text-sm font-semibold hover:border-brand hover:text-brand"
                  >
                    {serviceCategoryLabels[category]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </PageHeader>

      <div className="container-page space-y-20 pb-(--section-y)">
        {groups.length === 0 && (
          <p className="rounded-lg border border-dashed bg-surface p-8 text-center">
            Hizmetler şu an yüklenemedi. Bilgi için WhatsApp&apos;tan yazabilirsiniz.
          </p>
        )}
        {groups.map(({ category, items: group }) => (
          <section
            key={category}
            id={category}
            aria-labelledby={`baslik-${category}`}
            className="grid scroll-mt-24 gap-x-16 gap-y-7 border-t pt-8 lg:grid-cols-[1fr_2.3fr]"
          >
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 id={`baslik-${category}`} className="text-3xl font-bold md:text-4xl">
                {serviceCategoryLabels[category]}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {serviceCategoryHints[category]}
                <span className="mt-1 block text-sm font-semibold">{durationRange(group)}</span>
              </p>
            </div>
            <ul data-stagger className="grid gap-4 md:grid-cols-2">
              {group.map((service) => (
                <li key={service.id}>
                  <ServiceCard service={service} priceDisplay={settings.pricing.display} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="fiyat-bilgisi" className="rounded-md p-7 on-ink md:p-14">
          <h2 id="fiyat-bilgisi" className="display-section">
            Fiyat ve tasarım için yazın
          </h2>
          <p className="mt-2 max-w-prose text-muted-foreground">
            Fiyat tasarıma, uzunluğa ve uygulanan tekniğe göre değişir. Beğendiğiniz işin
            fotoğrafını gönderin, size net bilgi verelim.
          </p>
          <Button asChild size="lg" variant="contrast" className="mt-7">
            <a href={whatsappHref(settings)}>
              <MessageCircle aria-hidden="true" />
              WhatsApp&apos;tan yazın
            </a>
          </Button>
        </section>
      </div>
    </>
  );
}
