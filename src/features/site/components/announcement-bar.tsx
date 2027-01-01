"use client";

import { X } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ANNOUNCEMENT_KEY } from "@/lib/motion-key";

/**
 * Dated notice above the header (V-38, REQ-030). Closing it holds for this visit only
 * (sessionStorage); the head script hides a closed one before the first paint, so nothing jumps.
 */
export function AnnouncementBar({
  id,
  text,
  href,
  linkLabel,
}: {
  id: string;
  text: string;
  href: string;
  linkLabel: string;
}) {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    // The closed one was an older notice: this one may show.
    const root = document.documentElement;
    if (root.dataset.duyuru && root.dataset.duyuru !== id) delete root.dataset.duyuru;
  }, [id]);
  if (closed) return null;

  function close() {
    try {
      sessionStorage.setItem(ANNOUNCEMENT_KEY, id);
    } catch {
      // Storage is blocked: it comes back with the next page load.
    }
    setClosed(true);
  }

  return (
    <aside aria-label="Duyuru" className="announcement on-cobalt">
      <div className="container-page flex items-center gap-2">
        <p className="min-w-0 flex-1 py-2 text-sm font-semibold break-words">
          {text}
          {href && linkLabel && (
            <>
              {" "}
              <Link
                href={href as Route}
                prefetch={false}
                className="inline-flex min-h-11 items-center underline underline-offset-4 sm:min-h-0"
              >
                {linkLabel}
              </Link>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={close}
          aria-label="Duyuruyu kapat"
          className="-mr-2 grid size-11 shrink-0 place-items-center rounded-md hover:bg-muted"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
    </aside>
  );
}
