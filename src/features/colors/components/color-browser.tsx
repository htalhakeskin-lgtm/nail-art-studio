"use client";

import { Paintbrush, X } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { COLOR_FAMILIES, COLOR_FINISHES } from "@/config/colors";
import { BoardButton } from "@/features/board/client";
import { encodeDesign, Hand, singleColour } from "@/features/designer/client";
import { cn } from "@/lib/utils";

import { type ColorFilters, colorQuery, filterColors, parseColorFilters } from "../domain/filters";
import { colorFamilyLabels, colorFinishLabels, type ShelfColor } from "../labels";
import { ColorTip } from "./color-tip";

const chip = "press inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold";
const chipState = (active: boolean) =>
  active
    ? "border-transparent bg-primary text-primary-foreground [--tap:var(--primary-foreground)]"
    : "border-border bg-surface hover:border-foreground";

/**
 * Colour library (SCR-019, REQ-024): family and finish filters and the chosen colour live in
 * the address; the chosen one is tried on the hand at once.
 */
export function ColorBrowser({ items }: { items: readonly ShelfColor[] }) {
  const pathname = usePathname();
  const filters = parseColorFilters(useSearchParams());
  const visible = filterColors(items, filters);
  const chosen = items.find((item) => item.slug === filters.color) ?? visible[0] ?? items[0];
  const apply = (next: ColorFilters) => {
    window.history.replaceState(null, "", `${pathname}${colorQuery(next)}`);
  };
  const { family, finish, color } = filters;
  const keep = color ? { color } : {};
  if (!chosen) return null;
  const design = singleColour(chosen.hex, chosen.finish);

  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
      <section
        aria-label="Seçili renk"
        className="sticky top-16 z-10 -mx-4 grid grid-cols-[6rem_1fr] items-center gap-3 border-b bg-background px-4 py-3 sm:mx-0 sm:px-0 lg:top-24 lg:order-2 lg:block lg:border-0 lg:py-0"
      >
        <div className="overflow-hidden rounded-lg bg-surface-muted">
          <Hand
            design={design}
            id="renk-el"
            label={`${chosen.name} rengi elde`}
            className="mx-auto h-32 w-auto pt-2 lg:h-[min(28rem,calc(100svh-22rem))] lg:pt-6"
          />
        </div>
        <div className="min-w-0 lg:mt-5">
          <p aria-live="polite">
            <span className="block font-display text-2xl leading-tight font-bold break-words lg:text-4xl">
              {chosen.name}
            </span>{" "}
            <span className="text-sm text-muted-foreground">
              {colorFamilyLabels[chosen.family]} · {colorFinishLabels[chosen.finish]}
            </span>
          </p>
          <div className="relative mt-2 flex flex-wrap items-center gap-2 lg:mt-5">
            <Button asChild className="px-3 sm:px-5">
              <Link href={`/tasarla?t=${encodeDesign(design)}` as Route}>
                <Paintbrush aria-hidden="true" />
                Bu renkle tasarla
              </Link>
            </Button>
            <BoardButton
              kind="colors"
              id={chosen.slug}
              label={chosen.name}
              className="border-input bg-transparent"
            />
          </div>
        </div>
      </section>

      <div>
        <div role="group" aria-label="Renk ailesi" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!family}
            onClick={() => {
              apply({ ...(finish ? { finish } : {}), ...keep });
            }}
            className={cn(chip, chipState(!family))}
          >
            Tümü
          </button>
          {COLOR_FAMILIES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={family === value}
              onClick={() => {
                apply({
                  ...(family === value ? {} : { family: value }),
                  ...(finish ? { finish } : {}),
                  ...keep,
                });
              }}
              className={cn(chip, chipState(family === value))}
            >
              {colorFamilyLabels[value]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Bitiş" className="mt-3 flex flex-wrap gap-2">
          {COLOR_FINISHES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={finish === value}
              onClick={() => {
                apply({
                  ...(family ? { family } : {}),
                  ...(finish === value ? {} : { finish: value }),
                  ...keep,
                });
              }}
              className={cn(chip, chipState(finish === value))}
            >
              {colorFinishLabels[value]}
            </button>
          ))}
        </div>

        <div className="mt-5 flex min-h-11 flex-wrap items-center justify-between gap-2">
          <p aria-live="polite" className="text-sm font-semibold text-muted-foreground">
            {String(visible.length)} renk gösteriliyor
          </p>
          {(family ?? finish) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                apply(keep);
              }}
            >
              <X aria-hidden="true" />
              Filtreleri temizle
            </Button>
          )}
        </div>

        {visible.length > 0 ? (
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 xl:grid-cols-5">
            {visible.map((item) => {
              const active = item.slug === chosen.slug;
              return (
                <li key={item.slug}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      apply({
                        ...(family ? { family } : {}),
                        ...(finish ? { finish } : {}),
                        color: item.slug,
                      });
                    }}
                    className={cn(
                      "press flex h-full w-full flex-col items-center gap-2 rounded-lg border bg-surface px-2 pt-4 pb-3 text-center text-sm leading-tight font-semibold hover:border-foreground",
                      active && "border-brand text-brand",
                    )}
                  >
                    <ColorTip color={item} className="h-24 w-auto sm:h-28" />
                    <span className="max-w-full break-words">{item.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 rounded-lg border border-dashed bg-surface p-8 text-center font-semibold">
            Bu seçime uyan renk yok. Aileyi ya da bitişi değiştirin.
          </p>
        )}
      </div>
    </div>
  );
}
