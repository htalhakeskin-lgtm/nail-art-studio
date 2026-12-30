"use client";

import { useEffect, useRef, useState } from "react";

import { isCalm } from "./motion";

/** Numbers that glide to their new values instead of jumping (a curve changing shape). */
export function useTween(target: readonly number[], ms = 650): readonly number[] {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  const key = target.join(",");
  useEffect(() => {
    const to = key === "" ? [] : key.split(",").map(Number);
    const from = current.current;
    let frame = 0;
    const put = (values: readonly number[]) => {
      current.current = values;
      setShown(values);
    };
    const begin = performance.now();
    const step = (now: number) => {
      const t =
        isCalm() || from.length !== to.length ? 1 : Math.min(1, Math.max(0, (now - begin) / ms));
      const eased = 1 - (1 - t) ** 4;
      put(t === 1 ? to : to.map((value, i) => (from[i] ?? value) * (1 - eased) + value * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    if (from.join(",") !== key) frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [key, ms]);
  return shown.length === target.length ? shown : target;
}
