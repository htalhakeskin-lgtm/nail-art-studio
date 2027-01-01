import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/common/page-header";
import { bookingWindow } from "@/features/booking";
import { listActiveServices } from "@/features/services";
import { getSiteSettings } from "@/features/site";
import { WaitlistForm } from "@/features/waitlist/forms";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Bekleme listesi",
  description:
    "İstediğiniz gün dolu mu? Hizmeti ve günü seçin, sıraya yazılın; yer açılırsa Nail Art Studios size WhatsApp'tan haber versin.",
  path: "/bekleme-listesi",
  noindex: true,
});

const one = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

/** The chosen service and day come from the booking page's full day (`?hizmet=&tarih=`). */
async function Entry({ searchParams }: Pick<PageProps<"/bekleme-listesi">, "searchParams">) {
  const [query, services, settings] = await Promise.all([
    searchParams,
    listActiveServices(),
    getSiteSettings(),
  ]);
  await connection(); // "today" is the request's day, never the build's
  const { first, last } = bookingWindow(new Date(), settings.booking);
  const bookable = services.filter((service) => service.isBookable);
  const date = one(query.tarih);
  return (
    <WaitlistForm
      services={bookable.map(({ id, name }) => ({ id, name }))}
      serviceId={bookable.find((service) => service.slug === one(query.hizmet))?.id}
      date={date && date >= first && date <= last ? date : undefined}
      first={first}
      last={last}
    />
  );
}

/** SCR-022 (REQ-027): the waiting list for a full day. */
export default function WaitlistPage({ searchParams }: PageProps<"/bekleme-listesi">) {
  return (
    <>
      <PageHeader
        title="Bekleme listesi"
        crumbs={[
          { label: "Randevu", href: "/randevu" },
          { label: "Bekleme listesi", href: "/bekleme-listesi" },
        ]}
        lead={
          <p>
            İstediğiniz gün doluysa sıraya yazılın. İptal olursa ilk size yazarız; başka bir gün de
            uyuyorsa randevu sayfasındaki boş günlere bakabilirsiniz.
          </p>
        }
      />
      <div className="container-page grid gap-10 pb-(--section-y) lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <section aria-label="Sıraya yazılın" className="rounded-lg border bg-surface p-5 md:p-8">
          <Suspense
            fallback={
              <div className="h-[40rem]" role="status">
                <span className="sr-only">Form yükleniyor</span>
              </div>
            }
          >
            <Entry searchParams={searchParams} />
          </Suspense>
        </section>
        <section aria-labelledby="nasil-isler">
          <h2 id="nasil-isler" className="text-2xl font-bold md:text-3xl">
            Nasıl işler
          </h2>
          <ol data-stagger className="mt-5 border-t">
            {[
              ["Yazılırsınız", "Hizmet, gün ve size uyan saat dilimi yeterli."],
              ["Yer açılır", "O güne ait bir randevu iptal olur ya da kayar."],
              ["Size yazarız", "Yazılma sırasına göre WhatsApp'tan haber veririz."],
              ["Saati netleştiririz", "Yanıt verdiğinizde randevunuzu biz oluştururuz."],
            ].map(([title, text], index) => (
              <li key={title} className="flex gap-4 border-b py-4">
                <span className="font-display text-2xl font-bold text-brand tabular-nums">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
