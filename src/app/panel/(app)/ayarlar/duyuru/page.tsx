import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/common/panel-breadcrumbs";
import { exploreNav, siteNav } from "@/config/navigation";
import { requirePanelUser } from "@/features/panel";
import { getSiteSettings } from "@/features/site";
import { AnnouncementForm } from "@/features/site/forms";

export const metadata: Metadata = { title: "Duyuru şeridi" };

/** SCR-110 (REQ-030): one dated sentence above the header. Owner and admin only. */
export default async function AnnouncementPage({
  searchParams,
}: PageProps<"/panel/ayarlar/duyuru">) {
  await requirePanelUser("settings.edit");
  const [{ kaydedildi }, settings] = await Promise.all([searchParams, getSiteSettings()]);
  return (
    <>
      <Breadcrumbs items={[{ label: "Ayarlar", href: "/panel/ayarlar" }]} current="Duyuru şeridi" />
      <h1 className="mt-4 text-3xl font-bold">Duyuru şeridi</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Tatil, saat değişikliği ya da yeni bir hizmet için sitenin en üstünde tek cümle. Ziyaretçi
        kapatabilir; metni değiştirirseniz yeniden görünür.
      </p>
      {kaydedildi === "1" && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-success-muted px-4 py-3 font-semibold text-success"
        >
          Duyuru kaydedildi. Site güncellendi.
        </p>
      )}
      <div className="mt-8">
        <AnnouncementForm
          initial={settings.announcement}
          pages={[{ href: "/randevu", label: "Randevu" }, ...siteNav, ...exploreNav]}
        />
      </div>
    </>
  );
}
