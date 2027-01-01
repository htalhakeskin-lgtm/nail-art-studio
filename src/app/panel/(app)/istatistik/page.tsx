import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import {
  Columns,
  Figure,
  getStats,
  percent,
  RankedBars,
  STATS_WEEKS,
  StatusBar,
} from "@/features/insights";
import { requirePanelUser } from "@/features/panel";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";

export const metadata: Metadata = { title: "İstatistik" };

const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;
const dayNames = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
] as const;

const at = (date: string) => new Date(`${date}T12:00:00Z`);
/** "02.11" from a calendar day; short enough for eight columns on a phone. */
const dayMonth = (date: string) => `${date.slice(8)}.${date.slice(5, 7)}`;
const share = (part: number, whole: number) => {
  const value = percent(part, whole);
  return value === null ? "yok" : formatPercent(value);
};

/** SCR-117 (REQ-033): how the last eight whole weeks went, in four short answers. */
export default async function StatsPage() {
  await requirePanelUser("appointments.view");
  await connection(); // the period ends with last week, counted from the request's day
  const stats = await getStats(new Date());
  const tiles = [
    { label: "Tamamlanan randevu", value: formatNumber(stats.completed) },
    {
      label: "Randevusuna gelen",
      value: stats.attendance === null ? "yok" : formatPercent(stats.attendance),
    },
    { label: "Gelen müşteri", value: formatNumber(stats.customers) },
    { label: "Birden çok gelen", value: formatNumber(stats.returning) },
  ];
  const busiest = stats.weekdays.indexOf(Math.max(...stats.weekdays));
  const leading = stats.services[0];

  return (
    <>
      <h1 className="text-3xl font-bold">İstatistik</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Son {STATS_WEEKS} tam hafta: {formatDate(at(stats.from))} – {formatDate(at(stats.to))}. Bu
        hafta bitince eklenir.
      </p>

      {stats.total === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed bg-surface p-8 text-center">
          <p className="font-semibold">Bu dönemde randevu yok</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Randevular tamamlandıkça haftalık sayılar burada görünür.
          </p>
          <Link
            href="/panel/randevular"
            className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
          >
            Randevulara gidin
          </Link>
        </div>
      ) : (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
            {tiles.map((tile) => (
              <div key={tile.label} className="rounded-xl border bg-surface p-4 sm:p-5">
                <dt className="text-sm text-muted-foreground">{tile.label}</dt>
                <dd className="mt-1 text-3xl font-semibold sm:text-4xl">{tile.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Figure
              id="haftalar"
              title="Haftalık tamamlanan randevu"
              note="Sütunun altında haftanın ilk günü yazar."
              head={["Hafta", "Tamamlanan", "Gelmeyen ve iptal"]}
              rows={stats.perWeek.map((week) => [
                `${dayMonth(week.start)} – ${dayMonth(week.end)}`,
                week.completed,
                week.missed,
              ])}
            >
              <Columns
                label="Haftalık tamamlanan randevu"
                items={stats.perWeek.map((week) => ({
                  label: dayMonth(week.start),
                  value: week.completed,
                  tipValue: `${formatNumber(week.completed)} randevu`,
                  tipLabel: `${dayMonth(week.start)} – ${dayMonth(week.end)}`,
                }))}
              />
            </Figure>

            <Figure
              id="gunler"
              title="Haftanın günleri"
              note={`En yoğun gün: ${dayNames[busiest] ?? "yok"}.`}
              head={["Gün", "Tamamlanan"]}
              rows={dayNames.map((name, index) => [name, stats.weekdays[index] ?? 0])}
            >
              <Columns
                label="Güne göre tamamlanan randevu"
                items={days.map((label, index) => ({
                  label,
                  value: stats.weekdays[index] ?? 0,
                  tipValue: `${formatNumber(stats.weekdays[index] ?? 0)} randevu`,
                  tipLabel: dayNames[index] ?? label,
                }))}
              />
            </Figure>

            <Figure
              id="hizmetler"
              title="Hangi hizmet, kaç randevu"
              {...(leading ? { note: `En çok yapılan: ${leading.label}.` } : {})}
              head={["Hizmet", "Tamamlanan", "Pay"]}
              rows={stats.services.map((service) => [
                service.label,
                service.value,
                share(service.value, stats.completed),
              ])}
            >
              <RankedBars
                items={stats.services.map((service) => ({
                  ...service,
                  share: `tamamlananların ${share(service.value, stats.completed)} kadarı`,
                }))}
              />
            </Figure>

            <Figure
              id="sonuclar"
              title="Randevular nasıl sonuçlandı"
              note={`Randevuların ${formatPercent(stats.online ?? 0)} kadarı siteden alındı.`}
              head={["Durum", "Randevu", "Pay"]}
              rows={[
                ["Tamamlandı", stats.completed, share(stats.completed, stats.total)],
                ["İptal edildi", stats.cancelled, share(stats.cancelled, stats.total)],
                ["Gelmedi", stats.noShow, share(stats.noShow, stats.total)],
              ]}
              className="self-start"
            >
              <StatusBar
                parts={[
                  {
                    label: "Tamamlandı",
                    value: stats.completed,
                    share: share(stats.completed, stats.total),
                    tone: "bg-success",
                  },
                  {
                    label: "İptal edildi",
                    value: stats.cancelled,
                    share: share(stats.cancelled, stats.total),
                    tone: "bg-input",
                  },
                  {
                    label: "Gelmedi",
                    value: stats.noShow,
                    share: share(stats.noShow, stats.total),
                    tone: "bg-danger",
                  },
                ]}
              />
            </Figure>
          </div>
        </>
      )}
    </>
  );
}
