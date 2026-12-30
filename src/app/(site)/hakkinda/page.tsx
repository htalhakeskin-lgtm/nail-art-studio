import { Camera, MessageCircle } from "lucide-react";
import type { Metadata } from "next";

import { FramedImage } from "@/components/common/framed-image";
import { MarkdownContent } from "@/components/common/markdown";
import { PageHeader } from "@/components/common/page-header";
import { JsonLd } from "@/components/common/safe-html";
import { Button } from "@/components/ui/button";
import { demoImages } from "@/content/demo-images";
import { getContentBlock } from "@/features/content";
import { getSiteSettings, instagramHref, personData, whatsappHref } from "@/features/site";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { company } = await getSiteSettings();
  return pageMetadata({
    title: `Hakkında: ${company.owner}`,
    description:
      "Nail Art Studios'un çalışma yaklaşımı: tasarımı birlikte seçmek, tırnak sağlığını korumak ve temiz çalışmak. Kadıköy, Moda.",
    path: "/hakkinda",
  });
}

/** SCR-009 (Z-08): the operator and the studio's approach, copy from content_blocks.about. */
export default async function AboutPage() {
  const [settings, about] = await Promise.all([getSiteSettings(), getContentBlock("about")]);
  const instagram = instagramHref(settings);

  return (
    <article>
      <JsonLd
        json={jsonLd(
          personData(settings, {
            url: absoluteUrl("/hakkinda"),
            businessId: `${absoluteUrl("/")}#isletme`,
          }),
        )}
      />
      <PageHeader
        title={settings.company.owner}
        crumbs={[{ label: "Hakkında", href: "/hakkinda" }]}
        lead={
          <>
            {/* Editable text may hold English words: no CSS uppercase under lang="tr" ("NAİL"). */}
            <p className="font-semibold text-brand">{about.eyebrow}</p>
            <MarkdownContent>{about.intro}</MarkdownContent>
          </>
        }
      />
      <div className="container-page">
        <FramedImage
          image={demoImages.aboutTable}
          sizes="(min-width: 1024px) 60rem, 100vw"
          lcp
          className="-mx-4 rounded-none sm:mx-0 sm:rounded-md lg:ml-auto lg:max-w-[60rem]"
          imageClassName="aspect-[4/3] object-cover object-[50%_60%] lg:aspect-[2/1]"
        />
      </div>

      <section aria-labelledby="yaklasim" className="container-page section-y">
        <h2 id="yaklasim" className="display-section">
          Nasıl çalışıyoruz
        </h2>
        <ol data-stagger className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
          {about.sections.map((section) => (
            <li key={section.title} className="border-t pt-5">
              <h3 className="text-2xl font-bold">{section.title}</h3>
              <div className="text-muted-foreground">
                <MarkdownContent>{section.body}</MarkdownContent>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-label="İletişim"
        className="container-page grid items-center gap-10 pb-(--section-y) md:grid-cols-[1fr_1.2fr] md:gap-20"
      >
        <FramedImage image={demoImages.aboutBrush} sizes="(min-width: 768px) 40vw, 100vw" />
        <div>
          <div className="max-w-prose text-lg">
            <MarkdownContent>{about.closing}</MarkdownContent>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <a href={whatsappHref(settings)}>
                <MessageCircle aria-hidden="true" />
                WhatsApp&apos;tan yazın
              </a>
            </Button>
            {instagram && (
              <Button asChild size="lg" variant="outline">
                <a href={instagram} target="_blank" rel="noopener noreferrer">
                  <Camera aria-hidden="true" />
                  Instagram&apos;daki işler
                  <span className="sr-only"> (yeni sekmede açılır)</span>
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
