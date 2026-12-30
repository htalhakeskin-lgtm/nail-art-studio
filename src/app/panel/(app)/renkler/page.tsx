import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ColorPanelList, listColorsForPanel } from "@/features/colors";

export const metadata: Metadata = { title: "Renkler" };

/** SCR-113 (REQ-024): the polish shelf. Hidden instead of deleted; order = site order. */
export default async function ColorsPanelPage({ searchParams }: PageProps<"/panel/renkler">) {
  const [{ kaydedildi }, items] = await Promise.all([searchParams, listColorsForPanel()]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Renkler</h1>
        <Button asChild size="sm">
          <Link href="/panel/renkler/yeni">
            <Plus aria-hidden="true" />
            Yeni renk
          </Link>
        </Button>
      </div>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Renk kütüphanesinde ve tırnak tasarlama aracında bu sırayla görünür. Biten bir rengi silmek
        yerine gizleyin.
      </p>
      {kaydedildi === "1" && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-success-muted px-4 py-3 font-semibold text-success"
        >
          Renk kaydedildi. Site güncellendi.
        </p>
      )}
      <div className="mt-8">
        <ColorPanelList items={items} />
      </div>
    </>
  );
}
