"use client";

import { CalendarCheck, MessageCircle, RotateCcw, Shuffle, Undo2 } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, useState } from "react";

import { ShareButton } from "@/components/common/share-button";
import { Button } from "@/components/ui/button";
import { BoardButton } from "@/features/board/client";
import { whatsappLink } from "@/lib/phone";
import { cn } from "@/lib/utils";

import {
  decodeDesign,
  defaultDesign,
  describeDesign,
  type Design,
  encodeDesign,
  FINGERS,
  FINISHES,
  finishLabels,
  type Hex,
  lengthLabels,
  LENGTHS,
  type Nail,
  nearestColourName,
  patternLabels,
  PATTERNS,
  presets,
  shapeLabels,
  SHAPES,
  shuffleDesign,
  SKIN_TONES,
} from "../domain/design";
import { Hand, NailRow, skinColours } from "./hand";

export type DesignerColour = { slug: string; name: string; hex: Hex };

const TABS = [
  { id: "renk", label: "Renk" },
  { id: "desen", label: "Desen" },
  { id: "form", label: "Form" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const chip =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold";
const chipState = (active: boolean) =>
  active
    ? "border-transparent bg-primary text-primary-foreground [--tap:var(--primary-foreground)]"
    : "border-border bg-surface hover:border-foreground";

/**
 * The nail designer (SCR-018, REQ-023). The whole design is in the address (`?t=`), so a link
 * opens the same hand; undo keeps the last codes of this visit. Fingers can be chosen on the
 * drawing or with the buttons, which carry the keyboard and screen reader use.
 */
export function Designer({
  colours,
  whatsapp,
  greeting,
  pageUrl,
}: {
  colours: readonly DesignerColour[];
  whatsapp: string;
  greeting: string;
  /** Absolute address of this page, for the WhatsApp message. */
  pageUrl: string;
}) {
  const pathname = usePathname();
  const design = decodeDesign(useSearchParams().get("t")) ?? defaultDesign;
  const code = encodeDesign(design);
  const [history, setHistory] = useState<string[]>([]);
  const [finger, setFinger] = useState<number | null>(null);
  const [target, setTarget] = useState<"base" | "accent">("base");
  const [tab, setTab] = useState<Tab>("renk");

  const show = (next: string) => {
    window.history.replaceState(null, "", `${pathname}?t=${next}`);
  };
  const change = (next: Design) => {
    const nextCode = encodeDesign(next);
    if (nextCode === code) return;
    setHistory([...history.slice(-29), code]);
    show(nextCode);
  };
  const undo = () => {
    const last = history.at(-1);
    if (!last) return;
    setHistory(history.slice(0, -1));
    show(last);
  };

  const chosen = finger === null ? design.nails : [design.nails[finger] ?? design.nails[0]];
  const common = <K extends keyof Nail>(key: K): Nail[K] | null => {
    const [first] = chosen;
    return first && chosen.every((nail) => nail[key] === first[key]) ? first[key] : null;
  };
  const paint = (patch: Partial<Nail>) => {
    change({
      ...design,
      nails: design.nails.map((nail, index) =>
        finger === null || finger === index ? { ...nail, ...patch } : nail,
      ) as Design["nails"],
    });
  };
  const hasPattern = chosen.some((nail) => nail.pattern !== "duz");
  const painting = target === "accent" && hasPattern ? "accent" : "base";
  const nameOf = (hex: Hex) => nearestColourName(hex, colours);
  const description = describeDesign(design, nameOf);
  const message = `${greeting} Bu tasarımı istiyorum:\n${description}\n${pageUrl}?t=${code}`;

  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
      <div className="sticky top-16 z-10 -mx-4 bg-background px-4 pb-3 sm:mx-0 sm:px-0 lg:top-24">
        <div className="relative overflow-hidden rounded-lg bg-surface-muted">
          <Hand
            design={design}
            id="el"
            label={`Elde görünüm. ${description}`}
            selected={finger}
            onPick={(index) => {
              setFinger(finger === index ? null : index);
            }}
            className="mx-auto h-[36svh] w-auto max-w-full pt-3 lg:h-[min(36rem,calc(100svh-15rem))] lg:pt-6"
          />
          <div className="absolute top-2 right-2 flex flex-col gap-2 lg:top-3 lg:right-3">
            <button
              type="button"
              className="press inline-flex size-11 items-center justify-center rounded-md bg-surface disabled:text-muted-foreground"
              aria-label="Geri al"
              disabled={history.length === 0}
              onClick={undo}
            >
              <Undo2 aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              className="press inline-flex size-11 items-center justify-center rounded-md bg-surface"
              aria-label="Baştan başla"
              onClick={() => {
                setFinger(null);
                change(defaultDesign);
              }}
            >
              <RotateCcw aria-hidden="true" className="size-5" />
            </button>
          </div>
          <Button
            type="button"
            size="sm"
            className="absolute bottom-2 left-2 lg:bottom-3 lg:left-3"
            onClick={() => {
              setFinger(null);
              change(
                shuffleDesign(
                  design,
                  colours.map(({ hex }) => hex),
                  Math.random,
                ),
              );
            }}
          >
            <Shuffle aria-hidden="true" />
            Karıştır
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        <Choice label="Hangi tırnak?">
          <Option
            active={finger === null}
            onClick={() => {
              setFinger(null);
            }}
          >
            Hepsi
          </Option>
          {FINGERS.map((name, index) => (
            <Option
              key={name}
              active={finger === index}
              onClick={() => {
                setFinger(index);
              }}
            >
              {name}
            </Option>
          ))}
        </Choice>

        <div role="group" aria-label="Araç" className="grid grid-cols-3 border-b lg:hidden">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => {
                setTab(id);
              }}
              className={cn(
                "press min-h-12 border-b-2 font-semibold",
                tab === id ? "border-brand text-brand" : "border-transparent",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className={cn("space-y-5", tab !== "renk" && "hidden lg:block")}>
          <Choice label="Neyi boyuyoruz?">
            <Option
              active={painting === "base"}
              onClick={() => {
                setTarget("base");
              }}
            >
              Zemin
            </Option>
            <Option
              active={painting === "accent"}
              disabled={!hasPattern}
              onClick={() => {
                setTarget("accent");
              }}
            >
              Desen
            </Option>
          </Choice>
          <div role="group" aria-label="Renk" className="flex flex-wrap gap-2">
            {colours.map(({ slug, name, hex }) => {
              const active = common(painting) === hex;
              return (
                <button
                  key={slug}
                  type="button"
                  aria-pressed={active}
                  aria-label={name}
                  title={name}
                  onClick={() => {
                    paint({ [painting]: hex });
                  }}
                  className={cn(
                    "press size-11 rounded-md ring-1 ring-foreground/15 ring-inset",
                    active && "outline-3 outline-offset-2 outline-brand",
                  )}
                  style={{ background: hex }}
                />
              );
            })}
            {colours.length === 0 && (
              <p className="rounded-md border border-dashed p-4">
                Renkler yüklenemedi. Desen ve formu yine de deneyebilirsiniz.
              </p>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {(() => {
              const colour = common(painting);
              return colour ? `Seçili renk: ${nameOf(colour)}` : "Tırnaklarda farklı renkler var.";
            })()}
          </p>
        </div>

        <div className={cn(tab !== "desen" && "hidden lg:block")}>
          <Choice label="Desen">
            {PATTERNS.map((pattern) => (
              <Option
                key={pattern}
                active={common("pattern") === pattern}
                onClick={() => {
                  paint({ pattern });
                }}
              >
                {patternLabels[pattern]}
              </Option>
            ))}
          </Choice>
        </div>

        <div className={cn("space-y-6", tab !== "form" && "hidden lg:block")}>
          <Choice label="Biçim">
            {SHAPES.map((shape) => (
              <Option
                key={shape}
                active={design.shape === shape}
                onClick={() => {
                  change({ ...design, shape });
                }}
              >
                {shapeLabels[shape]}
              </Option>
            ))}
          </Choice>
          <div className="grid gap-6 sm:grid-cols-2">
            <Choice label="Uzunluk">
              {LENGTHS.map((length) => (
                <Option
                  key={length}
                  active={design.length === length}
                  onClick={() => {
                    change({ ...design, length });
                  }}
                >
                  {lengthLabels[length]}
                </Option>
              ))}
            </Choice>
            <Choice label="Bitiş">
              {FINISHES.map((finish) => (
                <Option
                  key={finish}
                  active={design.finish === finish}
                  onClick={() => {
                    change({ ...design, finish });
                  }}
                >
                  {finishLabels[finish]}
                </Option>
              ))}
            </Choice>
          </div>
          <Choice label="Ten tonu">
            {SKIN_TONES.map((skin) => (
              <button
                key={skin}
                type="button"
                aria-pressed={design.skin === skin}
                aria-label={`Ten tonu ${String(skin)}`}
                onClick={() => {
                  change({ ...design, skin });
                }}
                className={cn(
                  "press size-11 rounded-md ring-1 ring-foreground/15 ring-inset",
                  design.skin === skin && "outline-3 outline-offset-2 outline-brand",
                )}
                style={{ background: skinColours[skin].fill }}
              />
            ))}
          </Choice>
        </div>

        <div className="border-t pt-6">
          <h2 className="text-2xl font-bold">Tasarımınızın tarifi</h2>
          <p className="mt-2 max-w-prose text-muted-foreground" data-testid="tarif">
            {description}
          </p>
          <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
            <Button asChild size="lg">
              <Link href={`/randevu?cizim=${code}#adim-gun` as Route}>
                <CalendarCheck aria-hidden="true" />
                Bu tasarımla randevu al
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={whatsappLink(whatsapp, message)}>
                <MessageCircle aria-hidden="true" />
                WhatsApp&apos;tan gönder
              </a>
            </Button>
            <ShareButton title="Tırnak tasarımım" path={`/tasarla?t=${code}`} />
            <BoardButton kind="designs" id={code} label="bu tasarım" text />
          </div>
        </div>
      </div>

      <section aria-labelledby="hazir" className="pt-10 lg:col-span-2 lg:pt-16">
        <h2 id="hazir" className="display-section">
          Buradan başlayın
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6" data-stagger="">
          {presets.map((preset, index) => {
            const active = encodeDesign(preset.design) === code;
            return (
              <li key={preset.name}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFinger(null);
                    change(preset.design);
                    window.scrollTo({ top: 0 });
                  }}
                  className={cn(
                    "press w-full rounded-lg border bg-surface px-3 pt-4 pb-3 text-left font-semibold hover:border-foreground",
                    active && "border-brand",
                  )}
                >
                  <NailRow design={preset.design} id={`hazir-${String(index)}`} />
                  <span className="mt-3 block">{preset.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Choice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p aria-hidden="true" className="text-sm font-bold">
        {label}
      </p>
      <div role="group" aria-label={label} className="mt-2 flex flex-wrap gap-2">
        {children}
      </div>
    </div>
  );
}

function Option({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(chip, chipState(active), "disabled:opacity-50")}
    >
      {children}
    </button>
  );
}
