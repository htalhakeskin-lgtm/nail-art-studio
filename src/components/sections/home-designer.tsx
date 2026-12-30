import Link from "next/link";

import { SplitText } from "@/components/motion/split-text";
import { TeaserHand, teaserIdea } from "@/features/designer";
import { DesignerTeaser } from "@/features/designer/client";

/** Home §5b (REQ-023): the designer in one picture, in the cobalt room. */
export function HomeDesigner() {
  return (
    <section aria-labelledby="tasarla-baslik" className="overflow-hidden on-cobalt">
      <div className="container-page grid items-center gap-10 section-y lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <SplitText id="tasarla-baslik" text="Önce ekranda deneyin." className="display-section" />
          <p className="mt-6 max-w-prose text-lg" data-reveal="">
            Biçimi, boyu, rengi ve deseni seçin; tırnak tırnak değiştirin. Beğendiğiniz tasarım
            randevunuza eklenir, geldiğinizde önümüzde hazır olur.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-semibold" data-reveal="">
            <li>
              <Link
                href="/renkler"
                className="inline-flex min-h-11 items-center underline underline-offset-4"
              >
                Raftaki renkler
              </Link>
            </li>
            <li>
              <Link
                href="/hizmet-bul"
                className="inline-flex min-h-11 items-center underline underline-offset-4"
              >
                Hangi hizmet bana uygun?
              </Link>
            </li>
          </ul>
        </div>
        <DesignerTeaser first={teaserIdea(0)}>
          <TeaserHand at={0} />
        </DesignerTeaser>
      </div>
    </section>
  );
}
