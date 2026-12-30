"use client";

import { Bookmark } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import type { BoardKind } from "../domain/board";
import { toggleBoardItem, useBoard } from "../store";

/**
 * Sets a work, a colour or a drawn design aside on "İlham panom" (REQ-026). As an icon over a
 * picture or, with `text`, as a full button. The state is announced through aria-pressed.
 */
export function BoardButton({
  kind,
  id,
  label,
  text = false,
  className,
}: {
  kind: BoardKind;
  id: string;
  /** What is being kept, for screen readers: "Kobalt french". */
  label: string;
  text?: boolean;
  className?: string;
}) {
  const kept = useBoard()[kind].includes(id);
  const [refused, setRefused] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-pressed={kept}
        aria-label={text ? undefined : `Panoma ekle: ${label}`}
        onClick={() => {
          setRefused(!toggleBoardItem(kind, id));
        }}
        className={cn(
          "press inline-flex items-center justify-center rounded-md border font-semibold",
          text
            ? "h-12 gap-2 border-input bg-transparent px-6 text-base hover:border-foreground"
            : "size-11 border-transparent bg-surface text-foreground",
          kept && (text ? "border-brand text-brand" : "text-brand"),
          className,
        )}
      >
        <Bookmark
          aria-hidden="true"
          className={cn("size-5", kept && "fill-current")}
          strokeWidth={1.75}
        />
        {text && (kept ? "Panomda" : "Panoma ekle")}
      </button>
      {refused && (
        <span
          role="status"
          className={cn(
            "rounded-md bg-warning-muted px-3 py-2 text-sm font-semibold text-warning",
            !text && "absolute top-14 right-2 left-2",
          )}
        >
          Pano dolu ya da bu tarayıcı saklamaya izin vermiyor.
        </span>
      )}
    </>
  );
}
