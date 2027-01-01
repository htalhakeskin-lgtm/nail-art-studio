import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { guideCategoryLabels } from "@/config/guides";

import { moveGuideForm, toggleGuideForm } from "../actions";
import type { Guide } from "../queries";
import { GuideCover } from "./guide-cover";

/** SCR-115: every guide with its state; plain forms, so they work before hydration. */
export function GuidePanelList({ items }: { items: Guide[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-surface p-8 text-center">
        <p className="font-semibold">Henüz yazı yok</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Müşterilerinizin en çok sorduğu soruyu yazarak başlayın.
        </p>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={item.id}
          className="flex flex-col gap-3 rounded-xl border bg-surface p-4 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <GuideCover
              code={item.coverDesign}
              id={`panel-${item.slug}`}
              className="w-24 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-semibold break-words">{item.title}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                {guideCategoryLabels[item.category]}
                {!item.isPublished && (
                  <span className="rounded-full bg-warning-muted px-2.5 py-0.5 text-xs font-semibold text-warning">
                    Taslak: sitede yok
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {(["up", "down"] as const).map((direction) => (
              <form key={direction} action={moveGuideForm}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="direction" value={direction} />
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon-sm"
                  disabled={direction === "up" ? index === 0 : index === items.length - 1}
                  aria-label={`${direction === "up" ? "Yukarı" : "Aşağı"} taşı: ${item.title}`}
                >
                  {direction === "up" ? (
                    <ArrowUp aria-hidden="true" />
                  ) : (
                    <ArrowDown aria-hidden="true" />
                  )}
                </Button>
              </form>
            ))}
            <form action={toggleGuideForm}>
              <input type="hidden" name="id" value={item.id} />
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                aria-label={`${item.isPublished ? "Yayından kaldır" : "Yayımla"}: ${item.title}`}
              >
                {item.isPublished ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                {item.isPublished ? "Yayından kaldır" : "Yayımla"}
              </Button>
            </form>
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/panel/rehber/${item.id}` as Route}
                aria-label={`Düzenle: ${item.title}`}
              >
                <Pencil aria-hidden="true" />
                Düzenle
              </Link>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
