import { CalendarPlus, MessageCircle } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

import { PhoneLink } from "@/components/common/phone-link";
import { Button } from "@/components/ui/button";
import { dayPartLabels, type WaitlistStatus } from "@/config/waitlist";
import { formatDateTime } from "@/lib/format";
import { whatsappLink } from "@/lib/phone";

import { setWaitlistStatusForm } from "../actions";
import { describeWaitlistDay, waitlistMessage } from "../domain/messages";
import type { WaitlistItem } from "../queries";

const empty: Record<WaitlistStatus, string> = {
  open: "Bekleyen kayıt yok. Randevu sayfasında dolu bir güne dokunan ziyaretçiler buraya yazılır.",
  notified: "Haber verilen kayıt yok.",
  closed: "Kapanan kayıt yok.",
};

/** SCR-114 (REQ-027): who waits for which day, whether a time has opened, and what to do. */
export function WaitlistPanelList({
  items,
  view,
  companyName,
}: {
  items: WaitlistItem[];
  view: WaitlistStatus;
  companyName: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed bg-surface p-8 text-center">{empty[view]}</p>
    );
  }
  const move = (id: string, status: WaitlistStatus, label: string, who: string) => (
    <form action={setWaitlistStatusForm}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="view" value={view} />
      <Button type="submit" size="sm" variant="ghost" aria-label={`${label}: ${who}`}>
        {label}
      </Button>
    </form>
  );

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="rounded-xl border bg-surface p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="font-semibold tabular-nums">
              {describeWaitlistDay(item.date)}
              <span className="font-normal text-muted-foreground">
                {" "}
                · {dayPartLabels[item.dayPart]}
              </span>
            </p>
            {view !== "closed" &&
              (item.freeSlots.length > 0 ? (
                <p className="rounded-full bg-success-muted px-3 py-0.5 text-sm font-semibold text-success tabular-nums">
                  Boş saat: {item.freeSlots.slice(0, 3).join(", ")}
                  {item.freeSlots.length > 3 && ` +${String(item.freeSlots.length - 3)}`}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">Gün hâlâ dolu</p>
              ))}
          </div>
          <p className="mt-2 break-words">
            <span className="font-semibold">{item.customerName}</span> · {item.serviceName}
          </p>
          {item.note && (
            <p className="mt-1 text-sm break-words whitespace-pre-line text-muted-foreground">
              {item.note}
            </p>
          )}
          <p className="mt-1 text-sm text-muted-foreground">
            <PhoneLink e164={item.customerPhone} className="underline-offset-4 hover:underline" />
            {" · yazıldı: "}
            {formatDateTime(item.createdAt)}
            {item.notifiedAt && ` · haber verildi: ${formatDateTime(item.notifiedAt)}`}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {view !== "closed" && (
              <>
                <Button asChild size="sm" variant={view === "open" ? "default" : "outline"}>
                  <a
                    href={whatsappLink(
                      item.customerPhone,
                      waitlistMessage({ ...item, companyName }),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp'tan haber ver: ${item.customerName} (yeni sekmede açılır)`}
                  >
                    <MessageCircle aria-hidden="true" />
                    WhatsApp&apos;tan haber ver
                  </a>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link
                    href={
                      `/panel/randevular/yeni?hizmet=${item.serviceId}&tarih=${item.date}&bekleme=${item.id}` as Route
                    }
                    aria-label={`Randevuya çevir: ${item.customerName}`}
                  >
                    <CalendarPlus aria-hidden="true" />
                    Randevuya çevir
                  </Link>
                </Button>
              </>
            )}
            {view === "open" && move(item.id, "notified", "Haber verildi", item.customerName)}
            {view !== "closed" && move(item.id, "closed", "Kapat", item.customerName)}
            {view === "notified" && move(item.id, "open", "Yeniden beklet", item.customerName)}
          </div>
        </li>
      ))}
    </ul>
  );
}
