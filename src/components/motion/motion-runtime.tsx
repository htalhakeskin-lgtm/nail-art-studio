"use client";

import type Lenis from "lenis";
import { useEffect } from "react";

import { isCalm, useCalm } from "@/lib/motion";

/**
 * One listener for the whole page (21-hareket). Server components only carry data attributes:
 * - data-reveal, data-stagger: get `data-seen` when they come into view (motion.css animates)
 * - data-drift="0.2": moves slower than the page (wide screens)
 * - data-scroll-line: scaled along with the page's progress
 * - data-magnetic, data-tilt: lean towards the mouse
 */
const WAITING = ":is([data-reveal],[data-stagger]):not([data-seen])";

export function MotionRuntime({ smooth = false }: { smooth?: boolean }) {
  const calm = useCalm();

  useEffect(() => {
    document.documentElement.dataset.live = "1";
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.seen = "";
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -9% 0px" },
    );
    let queued = 0;
    const collect = () => {
      queued = 0;
      for (const element of document.querySelectorAll(WAITING)) seen.observe(element);
    };
    collect();
    // Pages and streamed parts arrive later.
    const added = new MutationObserver((records) => {
      if (!queued && records.some((record) => record.addedNodes.length > 0))
        queued = requestAnimationFrame(collect);
    });
    added.observe(document.body, { childList: true, subtree: true });

    let frame = 0;
    const wide = window.matchMedia("(min-width: 64rem)");
    const onScroll = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const share = room > 0 ? Math.min(1, window.scrollY / room) : 0;
      for (const line of document.querySelectorAll<HTMLElement>("[data-scroll-line]"))
        line.style.transform = `scaleX(${share.toFixed(4)})`;
      // The last lines of a page can never pass the 9 % mark.
      if (room - window.scrollY < 80)
        for (const element of document.querySelectorAll<HTMLElement>(WAITING))
          if (element.getClientRects().length > 0) element.dataset.seen = "";
      const still = !wide.matches || isCalm();
      for (const element of document.querySelectorAll<HTMLElement>("[data-drift]")) {
        const by = still ? 0 : Math.min(window.scrollY, 1200) * Number(element.dataset.drift);
        element.style.transform = by === 0 ? "" : `translate3d(0, ${by.toFixed(1)}px, 0)`;
      }
    };
    const queueScroll = () => {
      if (!frame) frame = requestAnimationFrame(onScroll);
    };
    onScroll();
    window.addEventListener("scroll", queueScroll, { passive: true });
    window.addEventListener("resize", queueScroll, { passive: true });
    return () => {
      seen.disconnect();
      added.disconnect();
      cancelAnimationFrame(queued);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queueScroll);
      window.removeEventListener("resize", queueScroll);
    };
  }, [calm]);

  // Mouse only: buttons lean towards the pointer, the sheet of paper tilts under it.
  useEffect(() => {
    if (calm || !window.matchMedia("(pointer: fine)").matches) return;
    let held: HTMLElement | null = null;
    const release = () => {
      if (held) held.style.transform = "";
      held = null;
    };
    const onMove = (event: PointerEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-magnetic],[data-tilt]")
          : null;
      if (target !== held) release();
      if (!target) return;
      held = target;
      const box = target.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      target.style.transform =
        target.dataset.tilt === undefined
          ? `translate3d(${(x * 14).toFixed(1)}px, ${(y * 10).toFixed(1)}px, 0)`
          : `perspective(1100px) rotateX(${(y * -5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      release();
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
    };
  }, [calm]);

  // Buttons, choices, tick boxes, lists and fields (lib/touch-motion.ts); after the page is ready.
  useEffect(() => {
    let stop: (() => void) | null = null;
    let gone = false;
    void import("@/lib/touch-motion").then(({ startTouchMotion }) => {
      if (!gone) stop = startTouchMotion();
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  // Smooth wheel scrolling; touch screens keep their own. Loaded after the page is ready.
  useEffect(() => {
    if (!smooth || calm || !window.matchMedia("(pointer: fine)").matches) return;
    let lenis: Lenis | null = null;
    let stopped = false;
    void import("lenis").then(({ default: Scroller }) => {
      if (stopped) return;
      lenis = new Scroller({ autoRaf: true, lerp: 0.12, allowNestedScroll: true, anchors: true });
    });
    return () => {
      stopped = true;
      lenis?.destroy();
    };
  }, [smooth, calm]);

  return null;
}
