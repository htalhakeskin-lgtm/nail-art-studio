import type { Metadata } from "next";

import { PageHeader } from "@/components/common/page-header";
import { BoardView } from "@/components/sections/board-view";
import { listActiveColors } from "@/features/colors";
import { listPublishedGalleryItems, toCardData } from "@/features/gallery";
import { getSiteSettings } from "@/features/site";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "İlham panom",
  description:
    "Beğendiğiniz işleri, renkleri ve kendi tasarımlarınızı bir araya getirin, tek mesajla gönderin.",
  path: "/ilham-panom",
  noindex: true, // personal: its content exists only on the visitor's device
});

/** SCR-021 (REQ-026, BR-PNO-001): the server sends the catalogue, the device picks from it. */
export default async function BoardPage() {
  const [works, colours, settings] = await Promise.all([
    listPublishedGalleryItems(),
    listActiveColors(),
    getSiteSettings(),
  ]);
  return (
    <>
      <PageHeader
        title="İlham panom"
        crumbs={[{ label: "İlham panom", href: "/ilham-panom" }]}
        lead={
          <p>
            Beğendikleriniz burada toplanır. Pano yalnızca bu cihazda durur; siz göndermedikçe kimse
            görmez.
          </p>
        }
      />
      <div className="container-page pb-(--section-y)">
        <BoardView
          works={works.map(toCardData)}
          colours={colours}
          whatsapp={settings.contact.whatsapp}
          greeting={settings.contact.whatsappMessage}
          siteUrl={absoluteUrl("/")}
        />
      </div>
    </>
  );
}
