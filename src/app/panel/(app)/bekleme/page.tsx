import type { Metadata, Route } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { ruleMessages } from "@/config/rules";
import { WAITLIST_STATUSES, type WaitlistStatus } from "@/config/waitlist";
import { getSiteSettings } from "@/features/site";
import { countWaitlist, listWaitlistForPanel, WaitlistPanelList } from "@/features/waitlist";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Bekleme listesi" };

const viewLabels: Record<WaitlistStatus, string> = {
  open: "Bekleyen",
  notified: "Haber verilen",
  closed: "Kapanan",
};

const savedMessages: Record<WaitlistStatus, string> = {
  open: "Kayıt yeniden beklemede.",
  notified: "Haber verildi olarak işaretlendi.",
  closed: "Kayıt kapatıldı.",
};

/** SCR-114 (REQ-027): the queue for full days, first come first. */
export default async function WaitlistPanelPage({ searchParams }: PageProps<"/panel/bekleme">) {
  const query = await searchParams;
  await connection();
  const now = new Date();
  const view = WAITLIST_STATUSES.find((value) => value === query.durum) ?? "open";
  const [items, counts, settings] = await Promise.all([
    listWaitlistForPanel(view, now),
    countWaitlist(now),
    getSiteSettings(),
  ]);
  const saved = WAITLIST_STATUSES.find((value) => value === query.kaydedildi);
  const failed = typeof query.hata === "string" ? query.hata : undefined;

  return (
    <>
      <h1 className="text-3xl font-bold">Bekleme listesi</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Dolu günler için sıraya yazılanlar. Bir randevu iptal olunca o günün boş saatleri burada
        görünür.
      </p>
      {saved && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-success-muted px-4 py-3 font-semibold text-success"
        >
          {savedMessages[saved]}
        </p>
      )}
      {failed && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger"
        >
          {failed in ruleMessages
            ? ruleMessages[failed as keyof typeof ruleMessages]
            : "İşlem tamamlanamadı. Sayfayı yenileyip tekrar deneyin."}
        </p>
      )}
      <nav aria-label="Durum" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {WAITLIST_STATUSES.map((value) => (
            <li key={value}>
              <Link
                href={`/panel/bekleme?durum=${value}` as Route}
                aria-current={value === view ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold",
                  value === view
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "bg-surface hover:bg-surface-muted",
                )}
              >
                {viewLabels[value]}
                <span className="tabular-nums">{counts[value]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-6">
        <WaitlistPanelList items={items} view={view} companyName={settings.company.name} />
      </div>
    </>
  );
}
