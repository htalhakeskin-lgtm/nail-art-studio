import { FramedImage } from "@/components/common/framed-image";
import { SplitText } from "@/components/motion/split-text";
import { demoImages } from "@/content/demo-images";
import type { ContentBlock } from "@/features/content";

import { ProcessScene } from "./process-scene";

/** Home §7 (plan §6, REQ-015, V-16): the visit in four steps beside the nail, text from the panel. */
export function HomeProcess({ block }: { block: ContentBlock<"process"> }) {
  return (
    <section aria-labelledby="surec-baslik" className="section-y on-ink">
      <div className="container-page">
        <SplitText id="surec-baslik" text={block.heading} className="display-section" />
        {block.intro && (
          <p className="mt-5 max-w-prose text-lg text-muted-foreground">{block.intro}</p>
        )}
        <div className="mt-6 lg:mt-0">
          <ProcessScene>
            <ol>
              {block.steps.map((step, index) => (
                <li
                  key={step.title}
                  data-scene-step
                  className="scene-step flex min-h-[46svh] flex-col justify-center py-8 lg:min-h-[66svh]"
                >
                  <h3 className="flex items-baseline gap-4 text-3xl font-bold md:text-5xl">
                    <span aria-hidden="true" className="text-brand tabular-nums">
                      {index + 1}
                    </span>
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-md text-lg text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </ProcessScene>
        </div>
        {block.note && <p className="mt-6 text-sm text-muted-foreground">{block.note}</p>}
      </div>
    </section>
  );
}

/** Home §8 (plan §6, REQ-013, V-15): sterilisation and single-use materials, from the panel. */
export function HomeHygiene({ block }: { block: ContentBlock<"hygiene"> }) {
  return (
    <section aria-labelledby="hijyen-baslik" className="container-page section-y">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <FramedImage
          image={demoImages.hygieneGloves}
          sizes="(min-width: 1024px) 34rem, 100vw"
          className="-mx-4 rounded-none sm:mx-0 sm:rounded-md"
          imageClassName="max-lg:aspect-square max-lg:object-cover"
        />
        <div className="lg:self-center">
          <SplitText id="hijyen-baslik" text={block.heading} className="display-section" />
          {block.intro && <p className="mt-5 max-w-prose text-lg">{block.intro}</p>}
          <dl data-stagger className="mt-8 grid gap-x-10 border-t sm:grid-cols-2">
            {block.steps.map((step) => (
              <div key={step.title} className="border-b py-5">
                <dt className="font-display text-xl font-bold tracking-tight">{step.title}</dt>
                <dd className="mt-1.5 text-muted-foreground">{step.body}</dd>
              </div>
            ))}
          </dl>
          {block.note && <p className="mt-5 text-sm font-semibold">{block.note}</p>}
        </div>
      </div>
    </section>
  );
}
