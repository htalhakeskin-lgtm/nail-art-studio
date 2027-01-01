import { CalendarCheck } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { MarkdownContent } from "@/components/common/markdown";
import { JsonLd } from "@/components/common/safe-html";
import { ShareButton } from "@/components/common/share-button";
import { SplitText } from "@/components/motion/split-text";
import { Button } from "@/components/ui/button";
import { guideCategoryLabels } from "@/config/guides";
import { GuideCover, GuideList, listPublishedGuides } from "@/features/guides";
import { getSiteSettings } from "@/features/site";
import { formatDate } from "@/lib/format";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

/** Prerendered per published guide; a new one renders on its first visit (see /galeri/[slug]). */
export const instant = false;

const NO_GUIDE = "yazi-yok";

export async function generateStaticParams() {
  const items = await listPublishedGuides();
  return items.length > 0 ? items.map(({ slug }) => ({ slug })) : [{ slug: NO_GUIDE }];
}

export async function generateMetadata({ params }: PageProps<"/rehber/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [items, settings] = await Promise.all([listPublishedGuides(), getSiteSettings()]);
  const guide = items.find((item) => item.slug === slug);
  if (!guide) return { title: "Yazı bulunamadı", robots: { index: false } };
  return pageMetadata({
    title: guide.title,
    titleTemplate: settings.seo.titleTemplate,
    description: guide.excerpt,
    path: `/rehber/${guide.slug}`,
  });
}

/** SCR-025 (REQ-031, BR-RHB-001): one guide; a draft is not found. */
export default async function GuidePage({ params }: PageProps<"/rehber/[slug]">) {
  const { slug } = await params;
  const [items, settings] = await Promise.all([listPublishedGuides(), getSiteSettings()]);
  const guide = items.find((item) => item.slug === slug);
  if (!guide) notFound();
  const others = items.filter((item) => item.slug !== guide.slug);
  const related = [
    ...others.filter((item) => item.category === guide.category),
    ...others.filter((item) => item.category !== guide.category),
  ].slice(0, 3);
  const url = absoluteUrl(`/rehber/${guide.slug}`);

  return (
    <>
      <article>
        <JsonLd
          json={jsonLd({
            "@type": "Article",
            headline: guide.title,
            description: guide.excerpt,
            datePublished: guide.publishedAt.toISOString(),
            dateModified: guide.updatedAt.toISOString(),
            inLanguage: "tr-TR",
            mainEntityOfPage: url,
            author: { "@type": "Organization", name: settings.company.name, url: absoluteUrl("/") },
            publisher: { "@id": `${absoluteUrl("/")}#isletme` },
          })}
        />
        <header className="container-page pt-6 md:pt-8">
          <Breadcrumbs
            items={[
              { label: "Rehber", href: "/rehber" },
              { label: guide.title, href: `/rehber/${guide.slug}` as Route },
            ]}
          />
          <div className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
            <div>
              <SplitText as="h1" now text={guide.title} className="display-page break-words" />
              <p className="enter-lead mt-5 max-w-prose text-lg text-muted-foreground">
                {guide.excerpt}
              </p>
              <p className="mt-5 text-sm font-semibold tabular-nums">
                {guideCategoryLabels[guide.category]} · {guide.minutes} dk okuma ·{" "}
                <time dateTime={guide.updatedAt.toISOString()}>
                  Güncelleme: {formatDate(guide.updatedAt)}
                </time>
              </p>
            </div>
            <GuideCover code={guide.coverDesign} id="kapak" className="on-cobalt" />
          </div>
        </header>
        <div className="container-page grid gap-12 py-(--section-y) lg:grid-cols-[minmax(0,42rem)_1fr] lg:gap-20">
          <div className="text-lg leading-relaxed [&>p:first-child]:mt-0">
            <MarkdownContent>{guide.body}</MarkdownContent>
          </div>
          <aside aria-label="Sonraki adım" className="lg:sticky lg:top-24 lg:self-start">
            <div className="border-t pt-6">
              <p className="font-display text-2xl font-bold">
                {guide.service ? guide.service.name : "Aklınızda bir gün mü var?"}
              </p>
              <p className="mt-2 text-muted-foreground">
                {guide.service
                  ? "Süresini, kime uyduğunu ve bakımını hizmet sayfasında bulursunuz."
                  : "Boş günleri ve saatleri görüp randevu alabilirsiniz."}
              </p>
              <div className="mt-5 flex flex-col items-start gap-3">
                <Button asChild size="lg">
                  <Link
                    href={
                      guide.service ? `/randevu?hizmet=${guide.service.slug}#adim-gun` : "/randevu"
                    }
                  >
                    <CalendarCheck aria-hidden="true" />
                    Randevu al
                  </Link>
                </Button>
                {guide.service && (
                  <Button asChild size="lg" variant="outline">
                    <Link href={`/hizmetler/${guide.service.slug}` as Route}>
                      Hizmeti inceleyin
                    </Link>
                  </Button>
                )}
                <ShareButton title={guide.title} path={`/rehber/${guide.slug}`} variant="ghost" />
              </div>
            </div>
          </aside>
        </div>
      </article>
      {related.length > 0 && (
        <section
          aria-labelledby="diger-yazilar"
          className="container-page border-t pt-12 pb-(--section-y)"
        >
          <h2 id="diger-yazilar" className="text-3xl font-bold">
            Diğer yazılar
          </h2>
          <GuideList items={related} heading="h3" className="mt-8" />
        </section>
      )}
    </>
  );
}
