import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/common/page-header";
import { GALLERY_PAGE_SIZE } from "@/config/gallery";
import { GalleryGrid, listPublishedGalleryItems, toCardData } from "@/features/gallery";
import { GalleryBrowser } from "@/features/gallery/client";
import { pageMetadata } from "@/lib/seo";

// Filtered views (?stil=…) share this canonical URL, so they never compete in search (09-seo §3).
export const metadata: Metadata = pageMetadata({
  title: "Galeri: nail art işleri",
  description:
    "Sade, french, simli, ombre, desenli ve rengârenk nail art işleri. Stile, renge ve uzunluğa göre süzün, beğendiğiniz tasarımı WhatsApp'tan isteyin.",
  path: "/galeri",
});

/**
 * SCR-004 (REQ-006, K-29): every published work with style chips and colour / length filters.
 * The grid is prerendered; the filters read the URL in the browser, so the unfiltered grid is
 * the fallback while they load.
 */
export default async function GalleryPage() {
  const items = (await listPublishedGalleryItems()).map(toCardData);

  return (
    <>
      <PageHeader
        title="Galeri"
        crumbs={[{ label: "Galeri", href: "/galeri" }]}
        lead={
          <p>
            Tek renkten el boyamasına bir seçki. Stile, renge ya da uzunluğa göre süzün;
            beğendiğiniz eserin sayfasından tasarımı doğrudan isteyin.
          </p>
        }
      />

      <div className="container-page pb-(--section-y)">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed bg-surface p-8 text-center">
            Galeri şu an yüklenemedi. İşleri Instagram hesabımızdan da görebilirsiniz.
          </p>
        ) : (
          <Suspense
            fallback={
              <>
                {/* Same height as the chip row, so nothing shifts when the filters arrive. */}
                <div aria-hidden="true" className="h-[3.25rem]" />
                <h2 className="sr-only">Eserler</h2>
                <GalleryGrid items={items.slice(0, GALLERY_PAGE_SIZE)} className="mt-14" />
              </>
            }
          >
            <GalleryBrowser items={items} />
          </Suspense>
        )}
      </div>
    </>
  );
}
