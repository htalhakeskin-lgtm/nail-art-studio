import { NailArt, nailGeometry } from "@/features/designer/client";

import type { ShelfColor } from "../labels";

const geometry = nailGeometry("badem", "orta", 60);

/** A colour the way a salon shows it: painted on a sample tip, with its finish. */
export function ColorTip({ color, className }: { color: ShelfColor; className?: string }) {
  return (
    <svg viewBox="-34 -114 68 124" aria-hidden="true" className={className}>
      <NailArt
        id={`renk-${color.slug}`}
        nail={{ base: color.hex, pattern: "duz", accent: color.hex }}
        finish={color.finish}
        geometry={geometry}
        width={60}
      />
    </svg>
  );
}
