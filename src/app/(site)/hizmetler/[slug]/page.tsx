import {
  CalendarCheck,
  ChevronDown,
  Clock,
  Hourglass,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import type { Metadata, Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { MarkdownContent } from "@/components/common/markdown";
import { JsonLd } from "@/components/common/safe-html";
import { Button } from "@/components/ui/button";
import { GuideCover, listPublishedGuides } from "@/features/guides";
import {
  CONTACT_FOR_PRICE,
  listActiveServices,
  serviceBookingMessage,
  ServiceCard,
  serviceCategoryLabels,
  servicePriceMessage,
  visiblePrice,
} from "@/features/services";
import { getSiteSettings, whatsappHref } from "@/features/site";
import { formatDuration } from "@/lib/format";
import { markdownToPlainText } from "@/lib/markdown";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";
import { truncateWords } from "@/lib/text";

/**
 * Every active service is prerendered; one added later renders on its first visit. Params are
 * read outside Suspense because the whole page depends on the service (see /galeri/[slug]).
 */
export const instant = false;

const NO_SERVICE = "hizmet-yok";

export async function generateStaticParams() {
  const items = await listActiveServices();
  return items.length > 0 ? items.map(({ slug }) => ({ slug })) : [{ slug: NO_SERVICE }];
}

async function findService(slug: string) {
  const items = await listActiveServices();
  const service = items.find((item) => item.slug === slug);
  return service ? { service, items } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/hizmetler/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [found, settings] = await Promise.all([findService(slug), getSiteSettings()]);
  if (!found) return { title: "Hizmet bulunamadı", robots: { index: false } };
  const { service } = found;
  return pageMetadata({
    title: `${service.name} Kadıköy`,
    titleTemplate: settings.seo.titleTemplate,
    description: truncateWords(markdownToPlainText(service.summary), 160),
    path: `/hizmetler/${service.slug}`,
    ...(service.coverImagePath ? { image: absoluteUrl(`${service.coverImagePath}-960.webp`) } : {}),
  });
}

/**
 * SCR-003 (REQ-004): what the service is, who it suits, how it goes, how long it lasts,
 * aftercare and questions. Bookable services open the online booking with the service chosen
 * (UC-02); a service that cannot be booked online sends people to WhatsApp (BR-RND-014). No amount anywhere while P-08 is "contact".
 */
export default async function ServicePage({ params }: PageProps<"/hizmetler/[slug]">) {
  const { slug } = await params;
  const [found, settings] = await Promise.all([findService(slug), getSiteSettings()]);
  if (!found) notFound();
  const { service, items } = found;
  const guide = (await listPublishedGuides()).find((item) => item.service?.slug === service.slug);
  const price = visiblePrice(service, settings.pricing.display);
  const greeting = settings.contact.whatsappMessage;
  const related = items
    .filter((item) => item.category === service.category && item.id !== service.id)
    .slice(0, 3);

  return (
    <article className="container-page pt-6 pb-(--section-y) md:pt-8">
      <JsonLd
        json={jsonLd({
          "@type": "Service",
          name: service.name,
          description: markdownToPlainText(service.summary),
          serviceType: serviceCategoryLabels[service.category],
          areaServed: "Kadıköy, İstanbul",
          provider: { "@id": `${absoluteUrl("/")}#isletme` },
          url: absoluteUrl(`/hizmetler/${service.slug}`),
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Hizmetler", href: "/hizmetler" },
          { label: service.name, href: `/hizmetler/${service.slug}` as Route },
        ]}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div>
          <p className="text-sm font-semibold text-brand">
            {serviceCategoryLabels[service.category]}
          </p>
          <h1 className="mt-2 display-page break-words">{service.name}</h1>
          <p className="mt-4 max-w-prose text-lg text-muted-foreground">{service.summary}</p>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-y py-6 sm:grid-cols-3">
            <div>
              <dt className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                <Clock aria-hidden="true" className="size-3.5" />
                Süre
              </dt>
              <dd className="mt-1 font-semibold">
                Yaklaşık {formatDuration(service.durationMinutes)}
              </dd>
            </div>
            {service.durabilityText && (
              <div>
                <dt className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <Hourglass aria-hidden="true" className="size-3.5" />
                  Dayanım
                </dt>
                <dd className="mt-1 font-semibold">{service.durabilityText}</dd>
              </div>
            )}
            {service.refillIntervalDays && (
              <div>
                <dt className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  Yenileme
                </dt>
                <dd className="mt-1 font-semibold">{service.refillIntervalDays} günde bir</dd>
              </div>
            )}
            <div className="col-span-2 sm:col-span-3">
              <dt className="text-xs font-bold text-muted-foreground">Fiyat</dt>
              <dd className="mt-1 font-semibold">{price ?? CONTACT_FOR_PRICE}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {service.isBookable ? (
              <Button asChild size="lg">
                <Link href={`/randevu?hizmet=${service.slug}#adim-gun` as Route}>
                  <CalendarCheck aria-hidden="true" />
                  Bu hizmet için randevu al
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg">
                <a href={whatsappHref(settings, serviceBookingMessage(greeting, service))}>
                  <MessageCircle aria-hidden="true" />
                  WhatsApp&apos;tan danışın
                </a>
              </Button>
            )}
            {!price && (
              <Button asChild size="lg" variant="outline">
                <a href={whatsappHref(settings, servicePriceMessage(greeting, service))}>
                  <MessageCircle aria-hidden="true" />
                  Fiyat için WhatsApp
                </a>
              </Button>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {service.isBookable
              ? "Boş günleri ve saatleri görüp online randevu alabilirsiniz."
              : "Bu hizmet online randevuyla değil, WhatsApp üzerinden planlanır."}
          </p>

          <div className="mt-10 space-y-10 text-lg">
            {service.suitableFor && (
              <section aria-labelledby="kime-uygun">
                <h2 id="kime-uygun" className="text-2xl font-bold md:text-3xl">
                  Kime uygun
                </h2>
                <MarkdownContent>{service.suitableFor}</MarkdownContent>
              </section>
            )}
            {service.body && (
              <section aria-labelledby="nasil-uygulaniyor">
                <h2 id="nasil-uygulaniyor" className="text-2xl font-bold md:text-3xl">
                  Nasıl uygulanıyor
                </h2>
                <MarkdownContent>{service.body}</MarkdownContent>
              </section>
            )}
            {service.aftercare && (
              <section aria-labelledby="bakim">
                <h2 id="bakim" className="text-2xl font-bold md:text-3xl">
                  Bakım önerileri
                </h2>
                <MarkdownContent>{service.aftercare}</MarkdownContent>
              </section>
            )}
            {guide && (
              <section aria-labelledby="ilgili-yazi" className="border-y py-6">
                <Link
                  href={`/rehber/${guide.slug}` as Route}
                  className="press group flex items-center gap-5"
                >
                  <GuideCover
                    code={guide.coverDesign}
                    id="ilgili-kapak"
                    className="w-28 shrink-0 sm:w-40"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm text-muted-foreground tabular-nums">
                      Rehber · {guide.minutes} dk okuma
                    </span>{" "}
                    <h2
                      id="ilgili-yazi"
                      className="mt-1 text-xl font-bold break-words underline-offset-4 group-hover:underline md:text-2xl"
                    >
                      {guide.title}
                    </h2>
                  </span>
                </Link>
              </section>
            )}
            {service.faqs.length > 0 && (
              <section aria-labelledby="hizmet-sss">
                <h2 id="hizmet-sss" className="text-2xl font-bold md:text-3xl">
                  Sık sorulanlar
                </h2>
                <div className="mt-4 divide-y border-y">
                  {service.faqs.map((faq) => (
                    <details key={faq.question} className="group">
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                        <span>{faq.question}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className="size-5 shrink-0 text-brand group-open:rotate-180"
                        />
                      </summary>
                      <div className="max-w-prose pb-5 text-base text-muted-foreground">
                        <MarkdownContent>{faq.answer}</MarkdownContent>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {service.coverImagePath && (
          <div className="order-first lg:order-none">
            <div className="overflow-hidden rounded-md lg:sticky lg:top-24">
              <Image
                src={service.coverImagePath}
                width={1600}
                height={2000}
                alt=""
                sizes="(min-width: 1024px) 34rem, 100vw"
                loading="eager"
                fetchPriority="high"
                className="aspect-[4/3] h-auto w-full object-cover sm:aspect-[16/10] lg:aspect-[4/5]"
              />
            </div>
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section aria-labelledby="ayni-kategori" className="mt-16">
          <h2 id="ayni-kategori" className="text-3xl font-bold">
            {serviceCategoryLabels[service.category]}: diğer hizmetler
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.id}>
                <ServiceCard service={item} priceDisplay={settings.pricing.display} />
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" size="lg" className="mt-6">
            <Link href="/hizmetler">Tüm hizmetler</Link>
          </Button>
        </section>
      )}
    </article>
  );
}
