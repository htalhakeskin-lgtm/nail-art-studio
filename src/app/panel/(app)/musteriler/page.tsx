import { Search } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CUSTOMERS_PAGE_SIZE, listCustomers } from "@/features/insights";
import { requirePanelUser } from "@/features/panel";
import { formatDate, formatNumber, formatPhone } from "@/lib/format";

export const metadata: Metadata = { title: "Müşteriler" };

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

/** SCR-116 (REQ-033, BR-MST-001): people, put together from their appointments by phone. */
export default async function CustomersPage({ searchParams }: PageProps<"/panel/musteriler">) {
  await requirePanelUser("appointments.view");
  const query = await searchParams;
  await connection();
  const search = one(query.ara).trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(one(query.sayfa) || "1", 10) || 1);
  const { items, total } = await listCustomers(new Date(), search, page);
  const pages = Math.max(1, Math.ceil(total / CUSTOMERS_PAGE_SIZE));
  const href = (to: number) =>
    `/panel/musteriler?${new URLSearchParams({
      ...(search ? { ara: search } : {}),
      sayfa: String(to),
    }).toString()}` as Route;

  return (
    <>
      <h1 className="text-3xl font-bold">Müşteriler</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Aynı telefonla alınan randevular tek kişide toplanır. Ayrıca kayıt açmanız gerekmez.
      </p>
      <form role="search" className="mt-6 flex max-w-xl gap-2">
        <Input
          type="search"
          name="ara"
          defaultValue={search}
          aria-label="Ad ya da telefonla ara"
          placeholder="Ad ya da telefon"
          maxLength={60}
        />
        <Button type="submit" variant="outline">
          <Search aria-hidden="true" />
          Ara
        </Button>
      </form>
      <p role="status" className="mt-4 text-sm text-muted-foreground">
        {search ? `“${search}” için ${formatNumber(total)} kişi` : `${formatNumber(total)} kişi`}
      </p>

      {items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed bg-surface p-8 text-center">
          <p className="font-semibold">{search ? "Eşleşen kişi yok" : "Henüz müşteri yok"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {search
              ? "Adın bir bölümünü ya da telefonun son hanelerini deneyin."
              : "İlk randevuyla birlikte burada görünür."}
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/panel/musteriler/${item.id}` as Route}
                className="press block h-full rounded-xl border bg-surface p-4 hover:bg-surface-muted"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-lg font-semibold break-words">{item.name}</span>{" "}
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {formatPhone(item.phone)}
                  </span>
                </span>
                <span className="mt-2 block text-sm">
                  {formatNumber(item.completed)} ziyaret
                  {item.lastVisit && ` · son: ${formatDate(item.lastVisit)}`}
                </span>
                {(item.upcoming > 0 || item.noShow > 0) && (
                  <span className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    {item.upcoming > 0 && (
                      <span className="rounded-full bg-success-muted px-2.5 py-0.5 text-success">
                        Yaklaşan: {item.upcoming}
                      </span>
                    )}
                    {item.noShow > 0 && (
                      <span className="rounded-full bg-danger-muted px-2.5 py-0.5 text-danger">
                        Gelmedi: {item.noShow}
                      </span>
                    )}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Sayfalar" className="mt-6 flex items-center gap-3">
          {page > 1 && (
            <Button asChild variant="outline" size="sm">
              <Link href={href(page - 1)}>Önceki</Link>
            </Button>
          )}
          <span className="text-sm text-muted-foreground tabular-nums">
            {page} / {pages}
          </span>
          {page < pages && (
            <Button asChild variant="outline" size="sm">
              <Link href={href(page + 1)}>Sonraki</Link>
            </Button>
          )}
        </nav>
      )}
    </>
  );
}
