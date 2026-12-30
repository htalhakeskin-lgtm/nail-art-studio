"use client";

import { ArrowRight, Shuffle } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";

import type { TeaserIdea } from "./teaser-ideas";

type Ideas = typeof import("./teaser-ideas");

/**
 * Home: a hand that changes at every press, and the way into the designer (REQ-023). The first
 * hand comes drawn from the server; the drawing code follows only when another idea is asked for.
 */
export function DesignerTeaser({ first, children }: { first: TeaserIdea; children: ReactNode }) {
  const [shown, setShown] = useState<{ at: number; ideas: Ideas } | null>(null);
  const [pending, setPending] = useState(false);
  const idea = shown ? shown.ideas.teaserIdea(shown.at) : first;

  async function next() {
    setPending(true);
    try {
      const ideas = shown?.ideas ?? (await import("./teaser-ideas"));
      setShown({ at: (shown?.at ?? 0) + 1, ideas });
    } catch {
      // Offline: the hand on the page and the link to the designer stay as they are.
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {shown ? <shown.ideas.TeaserHand at={shown.at} /> : children}
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button
          type="button"
          size="lg"
          variant="outline"
          data-pending={pending || undefined}
          onClick={() => {
            void next();
          }}
        >
          <Shuffle aria-hidden="true" />
          Başka bir fikir
        </Button>
        <Button asChild size="lg" variant="contrast">
          <Link href={`/tasarla?t=${idea.code}` as Route}>
            Bundan başla
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <p aria-live="polite" className="text-sm font-semibold">
        {idea.name}
      </p>
    </div>
  );
}
