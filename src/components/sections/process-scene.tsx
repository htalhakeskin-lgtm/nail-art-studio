"use client";

import { useEffect, useRef } from "react";

/**
 * The home page's own scene (plan §11.7, K-45): while the four steps scroll past, one nail is
 * shaped, sketched, painted and polished. Only `data-step` changes here; globals.css moves the
 * layers. Without JavaScript the finished nail stands there.
 */
export function ProcessScene({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = root.current;
    if (!scene) return;
    const steps = [...scene.querySelectorAll<HTMLElement>("[data-scene-step]")];
    scene.dataset.step = "0";
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting)
            scene.dataset.step = String(steps.indexOf(entry.target as HTMLElement));
      },
      // The step that crosses a line a little below the middle of the screen is the current one.
      { rootMargin: "-58% 0px -41% 0px" },
    );
    for (const step of steps) seen.observe(step);
    return () => {
      seen.disconnect();
    };
  }, []);

  return (
    <div
      ref={root}
      data-step="3"
      className="scene grid gap-x-16 lg:grid-cols-[1fr_1.1fr] lg:items-start"
    >
      <div className="sticky top-16 z-10 -mx-4 flex justify-center bg-background px-4 py-5 sm:mx-0 lg:top-24 lg:order-last lg:py-0">
        <SceneNail />
      </div>
      {children}
    </div>
  );
}

const NAIL =
  "M150 12C68 12 18 106 18 214v118a88 88 0 0 0 88 88h88a88 88 0 0 0 88-88V214C282 106 232 12 150 12z";
/** One line that turns around itself, like the work in the hero. */
const SWIRL =
  "M156 252c0-18 28-18 28 6 0 34-58 34-58-8 0-56 94-56 94 12 0 78-132 78-132-14 0-100 170-100 170 18 0 118-206 122-206-22";

function SceneNail() {
  return (
    <svg
      viewBox="0 0 300 432"
      role="img"
      aria-label="Adım adım hazırlanan tırnak çizimi: form, taslak, boya ve parlak üst kat"
      className="h-[30svh] w-auto lg:h-[min(34rem,68svh)]"
    >
      <clipPath id="sahne-tirnak">
        <path d={NAIL} />
      </clipPath>
      <g clipPath="url(#sahne-tirnak)">
        <rect width="300" height="432" className="fill-[oklch(0.85_0.045_50)]" />
        <ellipse cx="150" cy="424" rx="78" ry="58" className="fill-[oklch(0.93_0.025_55)]" />
        <rect width="300" height="432" className="scene-coat fill-primary" />
        <path
          d={SWIRL}
          pathLength={1}
          className="scene-sketch fill-none stroke-ink"
          strokeWidth="2"
        />
        <path
          d={SWIRL}
          pathLength={1}
          className="scene-paint fill-none stroke-white"
          strokeWidth="17"
          strokeLinecap="round"
        />
        <path
          d="M46 196c4-62 22-112 58-146"
          className="scene-gloss fill-none stroke-white/70"
          strokeWidth="13"
          strokeLinecap="round"
        />
      </g>
      <path d={NAIL} className="fill-none stroke-ink-foreground" strokeWidth="3" />
    </svg>
  );
}
