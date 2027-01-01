import type { Metadata } from "next";

import { PageHeader } from "@/components/common/page-header";
import { GiftForm } from "@/features/leads/forms";
import { listActiveServices } from "@/features/services";
import { getSiteSettings } from "@/features/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Hediye kartı",
  description:
    "Nail art hediye edin: kartın rengini, mesajını ve hizmeti seçin, önizlemesini görün. Kadıköy Moda'daki stüdyo kartı sizin için hazırlasın.",
  path: "/hediye-karti",
});

const steps = [
  ["Kartı yazın", "Renk, isimler ve mesaj; önizleme anında değişir."],
  ["Biz size dönelim", "Hizmeti ve ödemeyi stüdyoda ya da mesajla konuşuruz."],
  ["Hediye edin", "Kart telefonunuza görsel olarak gelir ya da stüdyodan alırsınız."],
] as const;

/** SCR-023 (REQ-029, VR-11): a request, not a shop. No amount on the page (K-05). */
export default async function GiftCardPage() {
  const [services, settings] = await Promise.all([listActiveServices(), getSiteSettings()]);
  return (
    <>
      <PageHeader
        title="Hediye kartı"
        crumbs={[{ label: "Hediye kartı", href: "/hediye-karti" }]}
        lead={
          <p>
            Bir saatlik iyi bir ara, eve giden yeni eller. Kartı burada yazın, gerisini birlikte
            tamamlayalım.
          </p>
        }
      />
      <div className="container-page pb-(--section-y)">
        <GiftForm
          services={services.map(({ id, name }) => ({ id, name }))}
          companyName={settings.company.name}
        />
        <section aria-labelledby="sonra" className="mt-20">
          <h2 id="sonra" className="display-section">
            Sonra ne olur
          </h2>
          <ol data-stagger className="mt-8 grid border-t md:grid-cols-3 md:gap-x-10">
            {steps.map(([title, text], index) => (
              <li key={title} className="border-b py-6">
                <span className="font-display text-4xl font-extrabold text-brand tabular-nums">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-xl font-bold">{title}</h3>
                <p className="mt-1 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
