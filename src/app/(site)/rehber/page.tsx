import type { Metadata } from "next";

import { PageHeader } from "@/components/common/page-header";
import { GuideList, listPublishedGuides } from "@/features/guides";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Tırnak rehberi",
  description:
    "Form ve uygulama seçimi, kalıcı ojenin bakımı, ilk randevuya hazırlık: Kadıköy Moda'daki nail art stüdyosundan kısa ve sade yazılar.",
  path: "/rehber",
});

/** SCR-025 (REQ-031): the guides, the newest advice first in the owner's order. */
export default async function GuidesPage() {
  const guides = await listPublishedGuides();
  return (
    <>
      <PageHeader
        title="Rehber"
        crumbs={[{ label: "Rehber", href: "/rehber" }]}
        lead={
          <p>
            Koltukta en çok konuştuklarımız: hangi uygulama kime uyar, form nasıl seçilir, evde ne
            yapmalı.
          </p>
        }
      />
      <div className="container-page pb-(--section-y)">
        {guides.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-surface p-8 text-center">
            Yazılar hazırlanıyor. Sorunuz varsa WhatsApp&apos;tan yazabilirsiniz.
          </p>
        ) : (
          <GuideList items={guides} lead />
        )}
      </div>
    </>
  );
}
