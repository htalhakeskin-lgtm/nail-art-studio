import Image from "next/image";

import type { DemoImage } from "@/content/demo-images";
import { cn } from "@/lib/utils";

type FramedImageProps = {
  image: DemoImage;
  /** Rendered width hint for the srcset (06-arayuz §10, 12-performans). */
  sizes: string;
  className?: string;
  imageClassName?: string;
  /** Above the fold: load immediately with a high fetch priority (Next 16: no `priority`). */
  lcp?: boolean;
};

/**
 * A photo on the wall (K-45): no frame, small even corners. Below the first screen it is brushed
 * in from the left, the site's own gesture; the first picture of a page never waits (LCP).
 */
export function FramedImage({
  image,
  sizes,
  className,
  imageClassName,
  lcp = false,
}: FramedImageProps) {
  return (
    <div
      className={cn("overflow-hidden rounded-md bg-surface-muted", className)}
      {...(!lcp && { "data-reveal": "wipe" })}
    >
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt}
        sizes={sizes}
        loading={lcp ? "eager" : "lazy"}
        fetchPriority={lcp ? "high" : undefined}
        className={cn("h-auto w-full", imageClassName)}
      />
    </div>
  );
}
