import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/common/page-header";
import { listActiveColors } from "@/features/colors";
import { ColorBrowser, ColorTip } from "@/features/colors/client";
import { pageMetadata } from "@/lib/seo";

// Filtered views (?aile=…) share this canonical URL (09-seo §3).
export const metadata: Metadata = pageMetadata({
  title: "Renk kütüphanesi",
  description:
    "Atölyenin rafındaki kalıcı oje renkleri: nötr, siyah beyaz, mavi, yeşil, kırmızı, metalik; parlak, mat, krom ve simli. Rengi elde görün, tasarıma başlayın.",
  path: "/renkler",
});

/** SCR-019 (REQ-024): every colour on the shelf; filters and the hand run in the browser. */
export default async function ColorsPage() {
  const items = await listActiveColors();
  return (
    <>
      <PageHeader
        title="Renkler"
        crumbs={[{ label: "Renk kütüphanesi", href: "/renkler" }]}
        lead={
          <p>
            Raftaki renklerin hepsi. Birine dokunun, elde nasıl durduğunu görün. Ekranlar renkleri
            biraz farklı gösterir; son kararı atölyede örnek tırnak üzerinde verirsiniz.
          </p>
        }
      />
      <div className="container-page pb-(--section-y)">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed bg-surface p-8 text-center">
            Renkler şu an yüklenemedi. Aradığınız rengi WhatsApp&apos;tan sorabilirsiniz.
          </p>
        ) : (
          <Suspense
            fallback={
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {items.map((item) => (
                  <li
                    key={item.slug}
                    className="flex flex-col items-center gap-2 rounded-lg border bg-surface px-2 pt-4 pb-3 text-center text-sm font-semibold"
                  >
                    <ColorTip color={item} className="h-24 w-auto" />
                    {item.name}
                  </li>
                ))}
              </ul>
            }
          >
            <ColorBrowser items={items} />
          </Suspense>
        )}
      </div>
    </>
  );
}
