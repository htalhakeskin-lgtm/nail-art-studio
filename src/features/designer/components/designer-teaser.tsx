"use client";

import { ArrowRight, Shuffle } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { encodeDesign, presets } from "../domain/design";
import { Hand } from "./hand";

/** Ideas that stand out on the cobalt room; the studio's cobalt set would vanish there. */
const ideas = presets.slice(1);

/** Home: a hand that changes at every press, and the way into the designer (REQ-023). */
export function DesignerTeaser() {
  const [at, setAt] = useState(1);
  const idea = ideas[at % ideas.length] ?? ideas[0];
  if (!idea) return null;
  return (
    <div className="flex flex-col items-center gap-6">
      <Hand
        design={idea.design}
        id="vitrin"
        label={`${idea.name} tasarımı elde`}
        className="h-auto w-full max-w-[34rem]"
      />
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button
          type="button"
          size="lg"
          variant="outline"
          onClick={() => {
            setAt(at + 1);
          }}
        >
          <Shuffle aria-hidden="true" />
          Başka bir fikir
        </Button>
        <Button asChild size="lg" variant="contrast">
          <Link href={`/tasarla?t=${encodeDesign(idea.design)}` as Route}>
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
