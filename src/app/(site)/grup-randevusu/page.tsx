import type { Metadata } from "next";

import { PageHeader } from "@/components/common/page-header";
import { GroupForm } from "@/features/leads/forms";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Grup randevusu",
  description:
    "Düğün, doğum günü, ekip buluşması ya da çekim için 2–12 kişilik nail art randevusu. Kadıköy Moda'da stüdyoyu sizin için planlayalım.",
  path: "/grup-randevusu",
});

const facts = [
  ["2–12 kişi", "Stüdyoda tek uzman çalışır; sırayı sizin için biz kurarız."],
  ["Herkes ayrı", "Biri sade bakım, öbürü el boyaması isteyebilir. Süreler buna göre ayrılır."],
  ["Ortak tema", "Aynı renkler, her elde başka bir desen: tasarımı önceden birlikte çizeriz."],
  ["Önceden yazın", "Düğün ve çekim için en az üç hafta önce yazmanız iyi olur."],
] as const;

/** SCR-024 (REQ-029): several people in one visit; a request the studio plans by hand. */
export default function GroupVisitPage() {
  return (
    <>
      <PageHeader
        title="Grup randevusu"
        crumbs={[
          { label: "Randevu", href: "/randevu" },
          { label: "Grup randevusu", href: "/grup-randevusu" },
        ]}
        lead={
          <p>
            Birlikte gelin: düğün sabahı, doğum günü, ekip buluşması ya da çekim. Kaç kişi
            olduğunuzu yazın, günü sizin için planlayalım.
          </p>
        }
      />
      <div className="container-page grid gap-12 pb-(--section-y) lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <section aria-label="Grup bilgileri" className="rounded-lg border bg-surface p-5 md:p-8">
          <GroupForm />
        </section>
        <section aria-labelledby="nasil-olur" className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="nasil-olur" className="text-2xl font-bold md:text-3xl">
            Nasıl olur
          </h2>
          <dl data-stagger className="mt-5 border-t">
            {facts.map(([title, text]) => (
              <div key={title} className="border-b py-4">
                <dt className="font-display text-xl font-bold">{title}</dt>
                <dd className="mt-1 text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
