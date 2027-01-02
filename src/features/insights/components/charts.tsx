import type { ReactNode } from "react";

import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

import { axisTop } from "../domain/stats";

/**
 * Charts for the statistics page (SCR-117), drawn by the server as HTML: no script, readable on
 * 360 px. One measure per chart in the studio's cobalt; the exact figures also stand in a table
 * under each chart, so nothing depends on colour or on hovering.
 */

/** Title, one-line reading, the drawing and the same numbers as a table. */
export function Figure({
  id,
  title,
  note,
  head,
  rows,
  className,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  head: readonly string[];
  rows: readonly (readonly (string | number)[])[];
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn("rounded-xl border bg-surface p-5", className)}>
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
      <div className="mt-6">{children}</div>
      <details className="mt-4 border-t">
        <summary className="press flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand">
          Tablo olarak göster
        </summary>
        <table className="w-full text-sm tabular-nums">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b text-left">
              {head.map((cell, index) => (
                <th key={cell} scope="col" className={cn("py-2", index > 0 && "pl-3 text-right")}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...cells]) => (
              <tr key={label} className="border-b last:border-0">
                <th scope="row" className="py-2 text-left font-normal break-words">
                  {label}
                </th>
                {cells.map((cell, index) => (
                  <td key={index} className="py-2 pl-3 text-right whitespace-nowrap">
                    {typeof cell === "number" ? formatNumber(cell) : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

/** Small card over a mark on hover; without a mouse the table below says the same. */
function Tip({ value, label, className }: { value: string; label: string; className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute z-10 rounded-md px-3 py-2 text-left text-sm whitespace-nowrap on-ink opacity-0 group-hover:opacity-100",
        className,
      )}
    >
      <span className="block font-bold tabular-nums">{value}</span>{" "}
      <span className="block text-muted-foreground">{label}</span>
    </span>
  );
}

export type Column = { label: string; value: number; tipValue: string; tipLabel: string };

/** Columns from one baseline; only the highest one carries its number, the rest have the axis. */
export function Columns({ items, label }: { items: readonly Column[]; label: string }) {
  const top = axisTop(items.map((item) => item.value));
  const highest = Math.max(...items.map((item) => item.value));
  const marked = items.findIndex((item) => item.value === highest && highest > 0);
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3">
      <div
        aria-hidden="true"
        className="flex h-48 flex-col justify-between text-right text-xs leading-none text-muted-foreground tabular-nums"
      >
        {[top, top / 2, 0].map((tick) => (
          <span key={tick} className="h-0 -translate-y-1.5">
            {formatNumber(tick)}
          </span>
        ))}
      </div>
      <div className="relative h-48">
        <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2].map((line) => (
            <span key={line} className="block h-px bg-border" />
          ))}
        </div>
        <ul aria-label={label} className="absolute inset-0 flex">
          {items.map((item, index) => (
            <li key={item.label} className="h-full flex-1">
              <span
                role="img"
                aria-label={`${item.tipLabel}: ${item.tipValue}`}
                className="group relative flex h-full items-end justify-center rounded-sm"
              >
                {index === marked && (
                  <span
                    className="absolute text-sm font-bold tabular-nums group-hover:opacity-0"
                    style={{ bottom: `calc(${String((item.value / top) * 100)}% + 0.25rem)` }}
                  >
                    {formatNumber(item.value)}
                  </span>
                )}
                <span
                  className="chart-column block w-[62%] max-w-6 rounded-t bg-primary group-hover:opacity-80"
                  style={{ height: `${String((item.value / top) * 100)}%` }}
                />
                <Tip
                  value={item.tipValue}
                  label={item.tipLabel}
                  className={cn(
                    "bottom-[calc(100%+0.25rem)]",
                    index < items.length / 3 && "left-0",
                    index >= (items.length * 2) / 3 && "right-0",
                  )}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <span />
      <ul
        aria-hidden="true"
        className="mt-2 flex text-center text-xs text-muted-foreground tabular-nums"
      >
        {items.map((item) => (
          <li key={item.label} className="min-w-0 flex-1">
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked horizontal bars with the value at the tip; names stay whole on a phone. */
export function RankedBars({
  items,
}: {
  items: readonly { label: string; value: number; share: string }[];
}) {
  const top = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.label}>
          <p className="text-sm break-words">{item.label}</p>
          <div
            role="img"
            aria-label={`${item.label}: ${formatNumber(item.value)} randevu, ${item.share}`}
            className="group relative mt-1 flex items-center gap-2 rounded-sm"
          >
            <span
              className="chart-bar block h-4 min-w-1 rounded-r bg-primary group-hover:opacity-80"
              style={{ width: `${String((item.value / top) * 82)}%` }}
            />
            <span className="text-sm font-bold tabular-nums">{formatNumber(item.value)}</span>
            <Tip
              value={`${formatNumber(item.value)} randevu`}
              label={item.share}
              className="bottom-full left-0 mb-1"
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** One whole in parts: what became of the appointments. Names and figures stand in the legend. */
export function StatusBar({
  parts,
}: {
  parts: readonly { label: string; value: number; share: string; tone: string }[];
}) {
  return (
    <div>
      <div
        role="img"
        aria-label={parts.map((part) => `${part.label}: ${part.share}`).join(", ")}
        className="flex h-7 gap-0.5"
      >
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <span
              key={part.label}
              className={cn("block rounded-sm", part.tone)}
              style={{ flexGrow: part.value, flexBasis: 0 }}
            />
          ))}
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
        {parts.map((part) => (
          <div key={part.label}>
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <span aria-hidden="true" className={cn("size-3 rounded-sm", part.tone)} />
              {part.label}
            </dt>
            <dd className="text-lg font-bold tabular-nums">
              {part.share}
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                · {formatNumber(part.value)}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
