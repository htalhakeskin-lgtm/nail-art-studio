import { CalendarPlus, MessageCircle } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";

import { Breadcrumbs } from "@/components/common/panel-breadcrumbs";
import { PhoneLink } from "@/components/common/phone-link";
import { Button } from "@/components/ui/button";
import { PanelAppointmentList } from "@/features/booking";
import { getCustomer } from "@/features/insights";
import { requirePanelUser } from "@/features/panel";
import { formatDate, formatNumber } from "@/lib/format";
import { whatsappLink } from "@/lib/phone";

export const metadata: Metadata = { title: "Müşteri" };

/** SCR-116 (REQ-033, BR-MST-001): one person's visits; the address never carries the phone. */
export default async function CustomerPage({ params }: PageProps<"/panel/musteriler/[id]">) {
  await requirePanelUser("appointments.view");
  const { id } = await params;
  await connection();
  const customer = z.uuid().safeParse(id).success ? await getCustomer(id, new Date()) : null;
  if (!customer) notFound();
  const facts = [
    { label: "Ziyaret", value: formatNumber(customer.completed) },
    { label: "Yaklaşan", value: formatNumber(customer.upcoming) },
    { label: "Gelmedi", value: formatNumber(customer.noShow) },
    { label: "İptal", value: formatNumber(customer.cancelled) },
  ];
  const notes = customer.history.filter((item) => item.note);

  return (
    <>
      <Breadcrumbs
        items={[{ label: "Müşteriler", href: "/panel/musteriler" }]}
        current={customer.name}
      />
      <h1 className="mt-4 text-3xl font-bold break-words">{customer.name}</h1>
      <p className="mt-1 text-muted-foreground">
        <PhoneLink
          e164={customer.phone}
          className="inline-flex min-h-11 items-center font-semibold text-brand underline-offset-4 hover:underline"
        />
        {customer.email && <span className="break-words"> · {customer.email}</span>}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link href={`/panel/randevular/yeni?musteri=${customer.id}` as Route}>
            <CalendarPlus aria-hidden="true" />
            Yeni randevu
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <a
            href={whatsappLink(customer.phone, `Merhaba ${customer.name},`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle aria-hidden="true" />
            WhatsApp
            <span className="sr-only"> (yeni sekmede açılır)</span>
          </a>
        </Button>
      </div>

      <dl className="mt-6 grid grid-cols-4 gap-2 sm:max-w-xl">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-xl border bg-surface p-3">
            <dt className="text-xs text-muted-foreground sm:text-sm">{fact.label}</dt>
            <dd className="text-2xl font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">
        İlk randevu: {formatDate(customer.firstVisit)}
        {customer.favourite && ` · En çok: ${customer.favourite}`}
      </p>

      {notes.length > 0 && (
        <section aria-labelledby="notlar" className="mt-8">
          <h2 id="notlar" className="text-xl font-semibold">
            Notları
          </h2>
          <ul className="mt-3 max-w-prose space-y-2">
            {notes.slice(0, 5).map((item) => (
              <li key={item.id} className="border-l-2 border-primary pl-4">
                <span className="break-words whitespace-pre-line">{item.note}</span>{" "}
                <span className="block text-sm text-muted-foreground">
                  {formatDate(item.startsAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="gecmis" className="mt-8">
        <h2 id="gecmis" className="text-xl font-semibold">
          Randevuları
        </h2>
        <div className="mt-3">
          <PanelAppointmentList items={customer.history} showDate empty="Randevu yok." />
        </div>
      </section>
    </>
  );
}
