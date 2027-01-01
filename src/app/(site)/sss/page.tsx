import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/common/page-header";
import { JsonLd } from "@/components/common/safe-html";
import { Button } from "@/components/ui/button";
import { FaqList, getVisibleFaqGroups } from "@/features/faq";
import { getSiteSettings, whatsappHref } from "@/features/site";
import { markdownToPlainText } from "@/lib/markdown";
import { jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sık sorulan sorular",
  description:
    "Randevu ve iptal, kalıcı oje, jel ve protez tırnak farkı, dayanım, bakım ve hijyen hakkında en çok sorulan sorular ve cevapları.",
  path: "/sss",
});

/** SCR-011 (Z-10): questions grouped by category; FAQPage data mirrors the visible answers. */
export default async function FaqPage() {
  const [groups, settings] = await Promise.all([getVisibleFaqGroups(), getSiteSettings()]);
  const questions = groups.flatMap((group) => group.items);

  return (
    <article>
      <PageHeader
        title="Sık sorulan sorular"
        crumbs={[{ label: "SSS", href: "/sss" }]}
        lead={
          <p>
            Randevu, uygulamalar, bakım ve hijyen hakkında en çok sorulanlar. Cevabını bulamadığınız
            soruyu WhatsApp&apos;tan sorabilir, uzun cevaplar için{" "}
            <Link href="/rehber" className="font-semibold text-brand underline underline-offset-4">
              rehbere
            </Link>{" "}
            bakabilirsiniz.
          </p>
        }
      />
      <div className="container-page pb-(--section-y)">
        <div>
          {questions.length === 0 ? (
            <p className="rounded-xl border border-dashed bg-surface p-8 text-center">
              Sorular şu an yüklenemedi. Sorunuzu WhatsApp&apos;tan iletebilirsiniz.
            </p>
          ) : (
            <FaqList groups={groups} />
          )}
        </div>

        <section aria-labelledby="sss-iletisim" className="mt-16 rounded-md p-7 on-ink md:p-12">
          <h2 id="sss-iletisim" className="text-2xl font-bold">
            Sorunuz listede yok mu?
          </h2>
          <p className="mt-2 text-muted-foreground">
            Aklınızdaki tasarımın fotoğrafını da ekleyerek yazabilirsiniz.
          </p>
          <Button asChild size="lg" variant="contrast" className="mt-6">
            <a href={whatsappHref(settings, "[Demo site] Merhaba, bir sorum var: ")}>
              <MessageCircle aria-hidden="true" />
              WhatsApp&apos;tan sorun
            </a>
          </Button>
        </section>
      </div>

      {questions.length > 0 && (
        <JsonLd
          json={jsonLd({
            "@type": "FAQPage",
            mainEntity: questions.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: markdownToPlainText(item.answer) },
            })),
          })}
        />
      )}
    </article>
  );
}
