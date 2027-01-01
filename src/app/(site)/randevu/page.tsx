import { Check, MessageCircle } from "lucide-react";
import type { Metadata, Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import {
  addDays,
  DayStrip,
  daysWithAvailability,
  getAvailabilityContext,
  getBookableStaff,
  istanbulClock,
  istanbulDate,
  istanbulDateTime,
  serviceSlugForWork,
  slotsForDay,
  TimeGrid,
} from "@/features/booking";
import { AppointmentForm } from "@/features/booking/forms";
import { listActiveColors } from "@/features/colors";
import {
  decodeDesign,
  describeDesign,
  NailRow,
  nearestColourName,
  serviceSlugForDesign,
} from "@/features/designer";
import { formatWorkNumber, listPublishedGalleryItems } from "@/features/gallery";
import {
  listActiveServices,
  serviceBookingMessage,
  serviceCategories,
  serviceCategoryLabels,
} from "@/features/services";
import { getSiteSettings, whatsappHref } from "@/features/site";
import { formatDate, formatDuration } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

/** Live availability on every request; the whole page depends on the chosen service and day. */
export const instant = false;

export const metadata: Metadata = pageMetadata({
  title: "Online randevu",
  description:
    "Hizmeti seçin, boş günü ve saati görün, randevu talebinizi bir dakikada gönderin. Kadıköy Moda, Nail Art Studios.",
  path: "/randevu",
});

type Params = {
  hizmet?: string;
  tasarim?: string;
  cizim?: string;
  tarih?: string;
  saat?: string;
};

function href(params: Params, anchor?: string): Route {
  const query = new URLSearchParams(
    Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])),
  ).toString();
  return `/randevu${query ? `?${query}` : ""}${anchor ? `#${anchor}` : ""}` as Route;
}

const one = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

/**
 * SCR-006 (UC-01, UC-02, REQ-001, REQ-011): service → day → time → details, each step a plain
 * link that keeps the earlier choices in the URL, so the flow works without JavaScript and
 * every step is computed from live availability. Only free times are ever offered (K-35).
 */
export default async function BookingPage({ searchParams }: PageProps<"/randevu">) {
  const query = await searchParams;
  const [settings, allServices, works, expert, colours] = await Promise.all([
    getSiteSettings(),
    listActiveServices(),
    listPublishedGalleryItems(),
    getBookableStaff(),
    listActiveColors(),
  ]);
  const bookable = allServices.filter((service) => service.isBookable);
  const work = works.find((item) => item.slug === one(query.tasarim));
  // A drawn design (REQ-023) and a gallery work never travel together: the design wins.
  const designCode = one(query.cizim);
  const design = decodeDesign(designCode);
  const serviceSlug =
    one(query.hizmet) ??
    (design ? serviceSlugForDesign(design) : work ? serviceSlugForWork(work) : undefined);
  const service = bookable.find((item) => item.slug === serviceSlug);
  const reference: Params = design ? { cizim: designCode } : { tasarim: work?.slug };
  const base: Params = { hizmet: service?.slug, ...reference };

  const now = new Date();
  const today = istanbulDate(now);
  const context =
    service && expert
      ? await getAvailabilityContext(
          expert.id,
          now,
          istanbulDateTime(addDays(today, settings.booking.horizonDays + 1), "00:00"),
          now,
        )
      : null;
  const days = context && service ? daysWithAvailability(context, service.durationMinutes) : [];
  const chosenDate = days.find((day) => day.date === one(query.tarih) && day.slots > 0)?.date;
  const slots =
    context && service && chosenDate
      ? slotsForDay(context, chosenDate, service.durationMinutes).map((start) => ({
          start,
          clock: istanbulClock(start),
        }))
      : [];
  const chosenSlot = slots.find((slot) => slot.clock === one(query.saat));
  const asked = one(query.saat);

  return (
    <>
      <PageHeader
        title="Online randevu"
        crumbs={[{ label: "Randevu", href: "/randevu" }]}
        lead={
          <p>
            {settings.booking.mode === "request"
              ? "Hizmeti, günü ve saati seçin; talebinizi aldığımızda onaylayıp WhatsApp'tan haber veririz."
              : "Hizmeti, günü ve saati seçin; boş saat seçtiğinizde randevunuz hemen kesinleşir."}
          </p>
        }
      />

      <div className="container-page space-y-12 pb-(--section-y)">
        {design && (
          <aside
            aria-label="Kendi tasarımınız"
            className="flex items-center gap-4 rounded-lg border bg-surface p-3"
          >
            <NailRow design={design} id="cizim" className="h-auto w-28 shrink-0 sm:w-36" />
            <div className="min-w-0">
              <p className="font-display text-lg">Kendi tasarımınız</p>
              <p className="text-sm text-muted-foreground">
                {describeDesign(design, (hex) => nearestColourName(hex, colours))}
              </p>
              <p className="flex flex-wrap gap-x-5 text-sm font-semibold">
                <Link
                  href={`/tasarla?t=${designCode ?? ""}` as Route}
                  className="inline-flex min-h-11 items-center text-brand underline-offset-4 hover:underline"
                >
                  Tasarımı değiştir
                </Link>
                <Link
                  href={href({ hizmet: service?.slug })}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                >
                  Tasarımsız devam et
                </Link>
              </p>
            </div>
          </aside>
        )}
        {work && !design && (
          <aside
            aria-label="Referans tasarım"
            className="flex items-center gap-4 rounded-lg border bg-surface p-3"
          >
            <Image
              src={work.imagePath}
              width={work.imageWidth}
              height={work.imageHeight}
              alt=""
              sizes="5rem"
              className="h-24 w-20 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-brand tabular-nums">
                Referans tasarım · {formatWorkNumber(work.number)}
              </p>
              <p className="font-display text-lg break-words">{work.title}</p>
              <Link
                href={href({ ...base, tasarim: undefined })}
                className="inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline"
              >
                Referansı kaldır
              </Link>
            </div>
          </aside>
        )}

        {/* 1 · Service */}
        <section aria-labelledby="adim-hizmet">
          <h2 id="adim-hizmet" className="text-2xl font-bold md:text-3xl">
            1. Hizmet
          </h2>
          {service ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-muted p-4">
              <p>
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Check aria-hidden="true" className="size-4 text-success" />
                  {service.name}
                </span>
                <span className="block text-sm text-muted-foreground">
                  Yaklaşık {formatDuration(service.durationMinutes)}
                </span>
              </p>
              <Button asChild variant="outline" size="sm">
                {/* "sec" matches no service, so the list opens even when a reference work implies one. */}
                <Link href={href({ ...reference, hizmet: "sec" })}>Değiştir</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-4 space-y-6">
              {bookable.length === 0 && (
                <p className="rounded-lg border border-dashed bg-surface p-6 text-center">
                  Online randevu şu an kapalı. WhatsApp&apos;tan yazabilirsiniz.
                </p>
              )}
              {serviceCategories.map((category) => {
                const group = bookable.filter((item) => item.category === category);
                if (group.length === 0) return null;
                return (
                  <div key={category}>
                    <h3 className="font-sans text-sm font-bold">
                      {serviceCategoryLabels[category]}
                    </h3>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {group.map((item) => (
                        <li key={item.id}>
                          <Link
                            href={href({ ...base, hizmet: item.slug }, "adim-gun")}
                            className="flex min-h-14 items-center justify-between gap-3 rounded-lg border bg-surface px-4 py-3 hover:bg-surface-muted"
                          >
                            <span className="font-semibold break-words">{item.name}</span>
                            <span className="shrink-0 text-sm text-muted-foreground">
                              {formatDuration(item.durationMinutes)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
              <p className="text-sm text-muted-foreground">
                Özel tasarım danışmanlığı gibi bazı hizmetler online randevuya kapalıdır;{" "}
                <a
                  href={whatsappHref(settings)}
                  className="font-semibold text-brand underline underline-offset-2"
                >
                  WhatsApp&apos;tan yazın
                </a>
                .
              </p>
            </div>
          )}
        </section>

        {/* 2 · Day */}
        {service && (
          <section aria-labelledby="adim-gun" className="scroll-mt-24">
            <h2 id="adim-gun" className="text-2xl font-bold md:text-3xl">
              2. Gün
            </h2>
            {days.every((day) => day.slots === 0) ? (
              <div className="mt-4 rounded-lg border border-dashed bg-surface p-6 text-center">
                <p className="font-semibold">Önümüzdeki günlerde bu hizmet için boş saat yok.</p>
                <Button asChild className="mt-4">
                  <a
                    href={whatsappHref(
                      settings,
                      serviceBookingMessage(settings.contact.whatsappMessage, service),
                    )}
                  >
                    <MessageCircle aria-hidden="true" />
                    WhatsApp&apos;tan sorun
                  </a>
                </Button>
              </div>
            ) : (
              <DayStrip
                days={days}
                today={today}
                chosen={chosenDate}
                hrefFor={(date) => href({ ...base, tarih: date }, "adim-saat")}
                waitlistHrefFor={(date) =>
                  `/bekleme-listesi?hizmet=${service.slug}&tarih=${date}` as Route
                }
              />
            )}
            <p className="mt-2 text-sm text-muted-foreground">
              İstediğiniz gün dolu mu?{" "}
              <Link
                href={`/bekleme-listesi?hizmet=${service.slug}` as Route}
                prefetch={false}
                className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
              >
                Bekleme listesine yazılın
              </Link>
              , yer açılırsa haber verelim.
            </p>
          </section>
        )}

        {/* 3 · Time */}
        {service && chosenDate && (
          <section aria-labelledby="adim-saat" className="scroll-mt-24">
            <h2 id="adim-saat" className="text-2xl font-bold md:text-3xl">
              3. Saat
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatDate(new Date(`${chosenDate}T12:00:00Z`), "withWeekday")} · yalnızca boş
              saatler
            </p>
            {asked && !chosenSlot && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-warning-muted px-4 py-3 text-sm font-semibold text-warning"
              >
                Seçtiğiniz saat artık boş değil. Lütfen başka bir saat seçin.
              </p>
            )}
            <TimeGrid
              slots={slots}
              chosen={chosenSlot?.clock}
              hrefFor={(clock) => href({ ...base, tarih: chosenDate, saat: clock }, "adim-bilgi")}
            />
          </section>
        )}

        {/* 4 · Details */}
        {service && chosenSlot && (
          <section
            aria-labelledby="adim-bilgi"
            className="scroll-mt-24 rounded-lg border bg-surface p-5 md:p-8"
          >
            <h2 id="adim-bilgi" className="text-2xl font-bold md:text-3xl">
              4. Bilgileriniz
            </h2>
            <div className="mt-5">
              <AppointmentForm
                serviceId={service.id}
                serviceName={service.name}
                startsAt={chosenSlot.start.toISOString()}
                {...(design && designCode
                  ? { design: designCode }
                  : work
                    ? { referenceWork: work.slug }
                    : {})}
                instant={settings.booking.mode === "instant"}
              />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
