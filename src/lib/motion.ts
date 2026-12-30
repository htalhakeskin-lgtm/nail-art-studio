import { useSyncExternalStore } from "react";

import { MOTION_KEY } from "./motion-key";

/**
 * How much the site moves. `html[data-motion]` is written before the first paint by
 * components/motion/motion-script.tsx: "full", or "calm" when the device asks for less motion.
 * The visitor's own choice (footer switch) wins over the device and is remembered.
 */
const EVENT = "site:hareket";

export const isCalm = () => document.documentElement.dataset.motion !== "full";

export function chooseMotion(full: boolean) {
  document.documentElement.dataset.motion = full ? "full" : "calm";
  try {
    localStorage.setItem(MOTION_KEY, full ? "acik" : "kapali");
  } catch {
    // Storage may be blocked: the choice then lasts until the page is closed.
  }
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify);
  return () => {
    window.removeEventListener(EVENT, notify);
  };
};

/** Follows the switch. The server (and hydration) assumes motion is on. */
export const useCalm = () => useSyncExternalStore(subscribe, isCalm, () => false);
