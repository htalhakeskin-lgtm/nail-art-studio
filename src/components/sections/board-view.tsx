"use client";

import { ArrowRight, CalendarCheck, MessageCircle, Trash2 } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  BoardButton,
  boardMessage,
  boardSize,
  clearBoard,
  useBoard,
} from "@/features/board/client";
import { ColorTip, type ShelfColor } from "@/features/colors/client";
import { decodeDesign, NailRow } from "@/features/designer/client";
import { formatWorkNumber, GalleryCard, type GalleryCardData } from "@/features/gallery/client";
import { whatsappLink } from "@/lib/phone";

const starts = [
  { href: "/galeri", label: "Galeriye bakın", hint: "Yer imine dokunduğunuz iş buraya gelir" },
  { href: "/tasarla", label: "Kendiniz tasarlayın", hint: "Elde deneyin, beğendiğinizi saklayın" },
  { href: "/renkler", label: "Renk seçin", hint: "Raftaki renkleri elde görün" },
] as const;

/** The board itself (REQ-026): works, own designs and colours this device has kept. */
export function BoardView({
  works,
  colours,
  whatsapp,
  greeting,
  siteUrl,
}: {
  works: readonly GalleryCardData[];
  colours: readonly ShelfColor[];
  whatsapp: string;
  greeting: string;
  siteUrl: string;
}) {
  const board = useBoard();
  const [asking, setAsking] = useState(false);
  // A work or colour taken off the site later simply does not show.
  const keptWorks = board.works.flatMap((slug) => works.find((item) => item.slug === slug) ?? []);
  const keptColours = board.colors.flatMap(
    (slug) => colours.find((item) => item.slug === slug) ?? [],
  );
  const designs = board.designs.flatMap((code) => {
    const design = decodeDesign(code);
    return design ? [{ code, design }] : [];
  });

  if (keptWorks.length + keptColours.length + designs.length === 0) {
    return (
      <div>
        <h2 className="text-2xl font-bold md:text-3xl">Pano henüz boş</h2>
        <ul className="mt-6 border-t">
          {starts.map((start) => (
            <li key={start.href} className="border-b">
              <Link
                href={start.href}
                className="row-fill flex min-h-18 items-center justify-between gap-4 py-4"
              >
                <span>
                  <span className="block font-display text-2xl leading-tight font-bold">
                    {start.label}
                  </span>{" "}
                  <span className="text-muted-foreground">{start.hint}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-6 shrink-0 text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const message = boardMessage(greeting, {
    works: keptWorks.map((work) => ({
      label: `${formatWorkNumber(work.number)} ${work.title}`,
      url: `${siteUrl}galeri/${work.slug}`,
    })),
    designs: designs.map(({ code }) => `${siteUrl}tasarla?t=${code}`),
    colors: keptColours.map(({ name }) => name),
  });

  return (
    <div className="space-y-14">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Button asChild size="lg">
          <a href={whatsappLink(whatsapp, message)}>
            <MessageCircle aria-hidden="true" />
            Panoyu WhatsApp&apos;tan gönder
          </a>
        </Button>
        {asking ? (
          <div role="group" aria-label="Pano temizlensin mi?" className="flex gap-2">
            <Button
              size="lg"
              variant="destructive"
              onClick={() => {
                clearBoard();
                setAsking(false);
              }}
            >
              {String(boardSize(board))} kaydı sil
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() => {
                setAsking(false);
              }}
            >
              Vazgeç
            </Button>
          </div>
        ) : (
          <Button
            size="lg"
            variant="ghost"
            onClick={() => {
              setAsking(true);
            }}
          >
            <Trash2 aria-hidden="true" />
            Panoyu temizle
          </Button>
        )}
      </div>

      {designs.length > 0 && (
        <section aria-labelledby="pano-tasarim">
          <h2 id="pano-tasarim" className="text-3xl font-bold">
            Tasarımlarım
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {designs.map(({ code, design }, index) => (
              <li key={code} className="relative rounded-lg border bg-surface p-4">
                <Link href={`/tasarla?t=${code}` as Route} className="block pr-12">
                  <NailRow design={design} id={`pano-${String(index)}`} className="h-auto w-full" />
                  <span className="mt-3 block font-semibold">Tasarım {index + 1}</span>
                </Link>
                <BoardButton
                  kind="designs"
                  id={code}
                  label={`Tasarım ${String(index + 1)}`}
                  className="absolute top-2 right-2"
                />
                <Button asChild size="sm" variant="outline" className="mt-3">
                  <Link
                    href={`/randevu?cizim=${code}#adim-gun` as Route}
                    aria-label={`Tasarım ${String(index + 1)} ile randevu al`}
                  >
                    <CalendarCheck aria-hidden="true" />
                    Randevu al
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {keptWorks.length > 0 && (
        <section aria-labelledby="pano-is">
          <h2 id="pano-is" className="text-3xl font-bold">
            Beğendiğim işler
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
            {keptWorks.map((work) => (
              <li key={work.slug}>
                <GalleryCard
                  item={work}
                  sizes="(min-width: 1280px) 18rem, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {keptColours.length > 0 && (
        <section aria-labelledby="pano-renk">
          <h2 id="pano-renk" className="text-3xl font-bold">
            Renklerim
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {keptColours.map((colour) => (
              <li key={colour.slug} className="relative rounded-lg border bg-surface p-3">
                <Link
                  href={`/renkler?renk=${colour.slug}` as Route}
                  className="block font-semibold"
                >
                  <ColorTip color={colour} className="h-24 w-auto" />
                  <span className="mt-2 block break-words">{colour.name}</span>
                </Link>
                <BoardButton
                  kind="colors"
                  id={colour.slug}
                  label={colour.name}
                  className="absolute top-1 right-1"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
