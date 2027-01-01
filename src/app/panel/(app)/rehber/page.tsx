import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { GuidePanelList, listGuidesForPanel } from "@/features/guides";

export const metadata: Metadata = { title: "Rehber" };

/** SCR-115 (REQ-031): guides in site order. Unpublished instead of deleted. */
export default async function GuidesPanelPage({ searchParams }: PageProps<"/panel/rehber">) {
  const [{ kaydedildi }, items] = await Promise.all([searchParams, listGuidesForPanel()]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Rehber</h1>
        <Button asChild size="sm">
          <Link href="/panel/rehber/yeni">
            <Plus aria-hidden="true" />
            Yeni yazı
          </Link>
        </Button>
      </div>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Bakım ve seçim yazıları. İlk sıradaki yazı rehber sayfasında büyük görünür.
      </p>
      {kaydedildi === "1" && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-success-muted px-4 py-3 font-semibold text-success"
        >
          Yazı kaydedildi. Site güncellendi.
        </p>
      )}
      <div className="mt-8">
        <GuidePanelList items={items} />
      </div>
    </>
  );
}
