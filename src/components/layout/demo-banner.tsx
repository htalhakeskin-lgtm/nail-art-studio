import { env } from "@/lib/env";

/**
 * Shown on every page while DEMO_MODE=true (02-mimari §5, Z-06). Server component: the flag
 * never reaches the browser bundle. Kept visible in portfolio screenshots (19-portfolyo §3).
 */
export function DemoBanner() {
  if (!env.DEMO_MODE) return null;
  return (
    <div role="note" className="px-4 py-2 text-center text-xs on-ink sm:text-sm">
      Gösterim amaçlı demo: adres, metinler, hizmet ayrıntıları, yorumlar, görseller ve randevular
      örnektir.
    </div>
  );
}
