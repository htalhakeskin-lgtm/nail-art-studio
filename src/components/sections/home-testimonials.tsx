import { SplitText } from "@/components/motion/split-text";
import type { PublicTestimonial } from "@/features/testimonials";

/**
 * Home §10 (plan §6, REQ-014, V-01): up to six reviews as plain quotes in columns, nothing to
 * swipe. Sample reviews are named once, in the heading's line; no Review / AggregateRating data.
 */
export function HomeTestimonials({ items }: { items: PublicTestimonial[] }) {
  const shown = items.slice(0, 6);
  if (shown.length === 0) return null;

  return (
    <section aria-labelledby="yorumlar-baslik" className="container-page section-y">
      <SplitText id="yorumlar-baslik" text="Müşterilerimiz ne diyor" className="display-section" />
      {shown.some((item) => item.isSample) && (
        <p className="mt-4 text-muted-foreground">
          Gösterim amaçlı demo: “örnek” notlu yorumlar kurgudur.
        </p>
      )}
      <ul
        aria-label="Müşteri yorumları"
        data-stagger
        className="mt-10 grid gap-x-12 border-t sm:grid-cols-2 lg:grid-cols-3"
      >
        {shown.map((item) => (
          <li key={item.id} className="flex flex-col border-b py-7 md:py-9">
            <blockquote className="flex-1 font-display text-xl leading-snug font-semibold tracking-tight break-words md:text-2xl">
              {item.body}
            </blockquote>
            <p className="mt-5 text-sm">
              <span className="font-bold">{item.displayName}</span>
              <span className="text-muted-foreground">
                {item.serviceName && <span> · Hizmet: {item.serviceName}</span>}
                {item.isSample && <span> · örnek</span>}
                {item.isVerified && <span> · Randevuyla doğrulandı</span>}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
