"use client";

import { X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { chooseMotion, useCalm } from "@/lib/motion";
import { MOTION_KEY } from "@/lib/motion-key";

const never = () => () => undefined;

/** Footer switch: stops everything that moves, or starts it again (WCAG 2.2.2). */
export function MotionSwitch({ className }: { className?: string }) {
  const calm = useCalm();
  return (
    <button
      type="button"
      aria-pressed={!calm}
      className={className}
      onClick={() => {
        chooseMotion(calm);
      }}
    >
      <span className="link-line">Animasyonlar: {calm ? "kapalı" : "açık"}</span>
    </button>
  );
}

const deviceAsksCalm = () => {
  try {
    return (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      localStorage.getItem(MOTION_KEY) === null
    );
  } catch {
    return false;
  }
};

/** The device has animations off (often without its owner knowing): offer them once, calmly. */
export function MotionOffer() {
  const asks = useSyncExternalStore(never, deviceAsksCalm, () => false);
  const calm = useCalm();
  const [closed, setClosed] = useState(false);
  if (!asks || !calm || closed) return null;
  return (
    <div
      role="region"
      aria-label="Animasyon ayarı"
      className="fixed right-4 bottom-[calc(var(--action-bar-h)+env(safe-area-inset-bottom)+1rem)] left-4 z-40 flex items-center gap-2 rounded-md border bg-surface p-2 pl-4 text-sm shadow-lg sm:left-auto md:bottom-4 print:hidden"
    >
      <p className="min-w-0 flex-1">Cihazınızda animasyonlar kapalı.</p>
      <button
        type="button"
        className="press min-h-11 rounded-md bg-primary px-4 font-semibold text-primary-foreground"
        onClick={() => {
          chooseMotion(true);
        }}
      >
        Sitede aç
      </button>
      <button
        type="button"
        aria-label="Kapat"
        className="press inline-flex size-11 items-center justify-center"
        onClick={() => {
          chooseMotion(false);
          setClosed(true);
        }}
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
