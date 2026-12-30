import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { BoardButton } from "@/features/board/client";
import { cn } from "@/lib/utils";

import { formatWorkNumber } from "../domain/neighbours";
import { galleryLengthLabels, galleryStyleLabels } from "../labels";
import type { GalleryCardData } from "../types";
import { WorkImageTransition } from "./work-image-transition";

/**
 * Gallery card (plan §11 "eser etiketi"): the work itself and a museum-style label
 * underneath. The whole card is one link to the work's page; the board button (REQ-026) stands
 * beside the link, over the picture.
 */
export function GalleryCard({
  item,
  sizes,
  eager = false,
  className,
}: {
  item: GalleryCardData;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Link href={`/galeri/${item.slug}` as Route} className="group block">
        <div className="overflow-hidden rounded-md bg-surface-muted">
          <WorkImageTransition slug={item.slug}>
            <Image
              src={item.imagePath}
              width={item.imageWidth}
              height={item.imageHeight}
              alt={item.imageAlt}
              sizes={sizes}
              loading={eager ? "eager" : "lazy"}
              className="zoom-media h-auto w-full"
            />
          </WorkImageTransition>
        </div>
        <div className="flex items-baseline gap-3 pt-3">
          <span className="shrink-0 text-sm font-semibold text-brand tabular-nums">
            {formatWorkNumber(item.number)}
          </span>
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-lg leading-tight font-bold break-words sm:text-xl">
              {item.title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {galleryStyleLabels[item.style]}, {galleryLengthLabels[item.length]}
            </p>
          </div>
        </div>
      </Link>
      <BoardButton
        kind="works"
        id={item.slug}
        label={item.title}
        className="absolute top-2 right-2"
      />
    </div>
  );
}
