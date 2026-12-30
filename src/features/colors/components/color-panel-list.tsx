import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { moveColorForm, toggleColorForm } from "../actions";
import { colorFamilyLabels, colorFinishLabels } from "../labels";
import type { PolishColor } from "../queries";

/** SCR-113: the shelf in site order. Plain forms, so every action works before hydration. */
export function ColorPanelList({ items }: { items: PolishColor[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-surface p-8 text-center">
        <p className="font-semibold">Henüz renk eklenmedi</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Raftaki ilk rengi ekleyin; Tasarla sayfasında da kullanılabilir olur.
        </p>
      </div>
    );
  }
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {items.map((color, index) => (
        <li
          key={color.id}
          className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-surface p-3"
        >
          <span
            aria-hidden="true"
            className="h-14 w-11 shrink-0 rounded-md ring-1 ring-foreground/15"
            style={{ background: color.hex }}
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold break-words">{color.name}</p>
            <p className="text-sm text-muted-foreground">
              {colorFamilyLabels[color.family]}, {colorFinishLabels[color.finish]}
              {!color.isActive && <span className="font-semibold text-warning"> · Gizli</span>}
            </p>
          </div>
          <div className="flex w-full items-center gap-1 sm:w-auto">
            {(["up", "down"] as const).map((direction) => (
              <form key={direction} action={moveColorForm}>
                <input type="hidden" name="id" value={color.id} />
                <input type="hidden" name="direction" value={direction} />
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon-sm"
                  disabled={direction === "up" ? index === 0 : index === items.length - 1}
                  aria-label={`${direction === "up" ? "Yukarı" : "Aşağı"} taşı: ${color.name}`}
                >
                  {direction === "up" ? (
                    <ArrowUp aria-hidden="true" />
                  ) : (
                    <ArrowDown aria-hidden="true" />
                  )}
                </Button>
              </form>
            ))}
            <form action={toggleColorForm}>
              <input type="hidden" name="id" value={color.id} />
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                aria-label={`${color.isActive ? "Gizle" : "Göster"}: ${color.name}`}
              >
                {color.isActive ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                {color.isActive ? "Gizle" : "Göster"}
              </Button>
            </form>
            <Button asChild variant="outline" size="icon-sm">
              <Link
                href={`/panel/renkler/${color.id}` as Route}
                aria-label={`Düzenle: ${color.name}`}
              >
                <Pencil aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
