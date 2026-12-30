import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/common/page-header";
import { listActiveColors } from "@/features/colors";
import { defaultDesign, Hand } from "@/features/designer";
import { Designer } from "@/features/designer/client";
import { getSiteSettings } from "@/features/site";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Tırnağını tasarla",
  description:
    "Biçim, boy, renk ve deseni seçin, tasarımı elde görün. Beğendiğinizi randevunuza ekleyin ya da WhatsApp'tan gönderin. Kadıköy, Nail Art Studios.",
  path: "/tasarla",
});

/** SCR-018 (REQ-023). Static page; the design is read from the address in the browser. */
export default async function DesignerPage() {
  const [colours, settings] = await Promise.all([listActiveColors(), getSiteSettings()]);
  return (
    <>
      <PageHeader
        title="Tasarla"
        crumbs={[{ label: "Tasarla", href: "/tasarla" }]}
        lead={
          <p>
            Bir tırnağa dokunun, rengini ve desenini değiştirin. Ekrandaki el bir fikir verir; son
            hâlini tırnak yapınıza göre birlikte belirleriz.
          </p>
        }
      />
      <div className="container-page pb-(--section-y)">
        <Suspense
          fallback={
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
              <div className="rounded-lg bg-surface-muted">
                <Hand
                  design={defaultDesign}
                  id="el-bekleme"
                  className="mx-auto h-[36svh] w-auto pt-3 lg:h-[min(36rem,calc(100svh-15rem))] lg:pt-6"
                />
              </div>
              <noscript>
                Tasarım aracı JavaScript ile çalışır. Aklınızdaki tasarımı randevu notuna da
                yazabilirsiniz.
              </noscript>
            </div>
          }
        >
          <Designer
            colours={colours.map(({ slug, name, hex }) => ({ slug, name, hex }))}
            whatsapp={settings.contact.whatsapp}
            greeting={settings.contact.whatsappMessage}
            pageUrl={absoluteUrl("/tasarla")}
          />
        </Suspense>
      </div>
    </>
  );
}
