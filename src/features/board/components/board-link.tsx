"use client";

import { Bookmark } from "lucide-react";
import Link from "next/link";

import { boardSize } from "../domain/board";
import { useBoard } from "../store";

/**
 * Header shortcut to the board with the number of things on it. Not prefetched: it is on every
 * page, and the board's own scripts would then count for every page.
 */
export function BoardLink() {
  const size = boardSize(useBoard());
  return (
    <Link
      href="/ilham-panom"
      prefetch={false}
      className="press relative inline-flex size-11 items-center justify-center rounded-md hover:text-brand"
      aria-label={size > 0 ? `İlham panom, ${String(size)} kayıt` : "İlham panom"}
    >
      <Bookmark aria-hidden="true" className="size-5" strokeWidth={1.75} />
      {size > 0 && (
        <span
          key={size}
          aria-hidden="true"
          className="board-count absolute top-0.5 right-0 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground tabular-nums"
        >
          {size}
        </span>
      )}
    </Link>
  );
}
