import { ArrowLeft, ArrowRight, CalendarCheck, MessageCircle, RotateCcw } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import {
  type Answers,
  nextQuestion,
  parseAnswers,
  type QuestionKey,
  questionsFor,
  recommend,
} from "@/features/finder";
import { listActiveServices, serviceBookingMessage } from "@/features/services";
import { getSiteSettings, whatsappHref } from "@/features/site";
import { formatDuration } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

/** Every step is another address; the page is drawn for the answers in it. */
export const instant = false;

export const metadata: Metadata = pageMetadata({
  title: "Hangi hizmet bana uygun?",
  description:
    "En fazla dört soruyla size uygun tırnak hizmetini bulun: kalıcı oje, bakım, jel, protez ya da el boyaması. Nedeniyle birlikte öneririz.",
  path: "/hizmet-bul",
});

function href(answers: Answers): Route {
  const query = new URLSearchParams(answers).toString();
  return `/hizmet-bul${query ? `?${query}` : ""}#soru` as Route;
}

const without = (answers: Answers, key: QuestionKey): Answers =>
  Object.fromEntries(Object.entries(answers).filter(([name]) => name !== key));

/**
 * SCR-020 (REQ-025): one question per screen, each answer a plain link, so it works without
 * JavaScript, the browser's back button undoes a step and a result can be shared.
 */
export default async function FinderPage({ searchParams }: PageProps<"/hizmet-bul">) {
  const query = await searchParams;
  const answers = parseAnswers(
    Object.fromEntries(
      Object.entries(query).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    ),
  );
  const asked = questionsFor(answers);
  const question = nextQuestion(answers);
  const answered = asked.filter(({ key }) => answers[key]);
  const last = answered.at(-1);
  const step = answered.length + 1;

  return (
    <>
      <PageHeader
        title="Hizmet bul"
        crumbs={[{ label: "Hizmet bul", href: "/hizmet-bul" }]}
        lead={
          <p>
            Hizmet adları size bir şey söylemiyorsa sorun değil. Birkaç soruya yanıt verin, doğru
            olanı nedeniyle birlikte gösterelim.
          </p>
        }
      />
      <div id="soru" className="container-page scroll-mt-20 pb-(--section-y)">
        {answered.length > 0 && (
          <ul aria-label="Yanıtlarınız" className="mb-8 flex flex-wrap gap-2">
            {answered.map(({ key, title, options }) => {
              const label = options.find((option) => option.value === answers[key])?.label;
              return (
                <li key={key}>
                  <Link
                    href={href(without(answers, key))}
                    aria-label={`${title} ${label ?? ""}. Değiştir`}
                    className="press inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold hover:text-brand"
                  >
                    {label}
                    <RotateCcw aria-hidden="true" className="size-3.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {question ? (
          <section aria-labelledby="soru-baslik">
            <p className="text-sm font-semibold text-brand tabular-nums">
              Soru {step} / {asked.length}
            </p>
            <div
              aria-hidden="true"
              className="mt-3 h-1 overflow-hidden rounded-full bg-surface-muted"
            >
              <div
                className="h-full origin-left bg-primary"
                style={{ transform: `scaleX(${String(step / asked.length)})` }}
              />
            </div>
            <h2 id="soru-baslik" className="mt-8 display-section">
              {question.title}
            </h2>
            <ul className="mt-8 border-t" data-stagger="">
              {question.options.map((option) => (
                <li key={option.value} className="border-b">
                  <Link
                    href={href({ ...answers, [question.key]: option.value })}
                    className="row-fill group flex min-h-18 items-center justify-between gap-4 py-4"
                  >
                    <span>
                      <span className="block font-display text-2xl leading-tight font-bold md:text-3xl">
                        {option.label}
                      </span>{" "}
                      {option.hint && <span className="text-muted-foreground">{option.hint}</span>}
                    </span>
                    <ArrowRight aria-hidden="true" className="size-6 shrink-0 text-brand" />
                  </Link>
                </li>
              ))}
            </ul>
            {last && (
              <Button asChild variant="ghost" className="mt-6 -ml-4">
                <Link href={href(without(answers, last.key))}>
                  <ArrowLeft aria-hidden="true" />
                  Önceki soru
                </Link>
              </Button>
            )}
          </section>
        ) : (
          <Result answers={answers} />
        )}
      </div>
    </>
  );
}

async function Result({ answers }: { answers: Answers }) {
  const [services, settings] = await Promise.all([listActiveServices(), getSiteSettings()]);
  const [main, ...others] = recommend(answers, services);
  if (!main) {
    return (
      <div className="rounded-lg border border-dashed bg-surface p-8 text-center">
        <p className="font-semibold">Hizmet listesi şu an yüklenemedi.</p>
        <Button asChild className="mt-4">
          <a href={whatsappHref(settings)}>
            <MessageCircle aria-hidden="true" />
            WhatsApp&apos;tan sorun
          </a>
        </Button>
      </div>
    );
  }
  const { service, reason } = main;
  return (
    <section aria-labelledby="oneri">
      <div className="rounded-lg p-6 on-ink md:p-12">
        <p className="text-sm font-semibold text-brand">Size önerimiz</p>
        <h2 id="oneri" className="mt-3 display-section break-words">
          {service.name}
        </h2>
        <p className="mt-5 max-w-prose text-lg">{reason}</p>
        <p className="mt-2 text-muted-foreground">
          Yaklaşık {formatDuration(service.durationMinutes)}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {service.isBookable ? (
            <Button asChild size="lg" variant="contrast">
              <Link href={`/randevu?hizmet=${service.slug}#adim-gun` as Route}>
                <CalendarCheck aria-hidden="true" />
                Boş saatleri gör
              </Link>
            </Button>
          ) : (
            <Button asChild size="lg" variant="contrast">
              <a
                href={whatsappHref(
                  settings,
                  serviceBookingMessage(settings.contact.whatsappMessage, service),
                )}
              >
                <MessageCircle aria-hidden="true" />
                WhatsApp&apos;tan yazın
              </a>
            </Button>
          )}
          <Button asChild size="lg" variant="outline">
            <Link href={`/hizmetler/${service.slug}` as Route}>Hizmeti inceleyin</Link>
          </Button>
        </div>
      </div>
      {others.length > 0 && (
        <>
          <h2 className="mt-14 text-3xl font-bold">Bunlar da olabilir</h2>
          <ul className="mt-6 border-t" data-stagger="">
            {others.map((other) => (
              <li key={other.service.slug} className="border-b">
                <Link
                  href={`/hizmetler/${other.service.slug}` as Route}
                  className="row-fill flex min-h-18 items-center justify-between gap-4 py-5"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-2xl leading-tight font-bold break-words">
                      {other.service.name}
                    </span>{" "}
                    <span className="text-muted-foreground">{other.reason}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="size-6 shrink-0 text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <Button asChild variant="ghost" className="mt-6 -ml-4">
        <Link href={"/hizmet-bul#soru"}>
          <RotateCcw aria-hidden="true" />
          Baştan başla
        </Link>
      </Button>
    </section>
  );
}
