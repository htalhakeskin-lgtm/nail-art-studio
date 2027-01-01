"use client";

import { useEffect, useRef, useState } from "react";

import {
  DETAIL_FIELDS,
  DETAILS_KEY,
  parseSavedDetails,
  type SavedDetails,
} from "@/lib/saved-details";

/**
 * Optional, unticked box under the contact fields (REQ-032). Ticked: the name, phone and e-mail
 * of this form are written to this device when it is sent, and fill the next form. Nothing is
 * stored, and nothing extra reaches the server, without the tick.
 */
export function RememberDetails() {
  const box = useRef<HTMLInputElement>(null);
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => {
    const form = box.current?.form;
    if (!form) return;
    const field = (name: string) => {
      const element = form.elements.namedItem(name);
      return element instanceof HTMLInputElement ? element : null;
    };

    let saved: SavedDetails | null = null;
    try {
      saved = parseSavedDetails(localStorage.getItem(DETAILS_KEY));
    } catch {
      // Storage is blocked: the form works as usual.
    }
    if (saved) {
      for (const name of DETAIL_FIELDS) {
        const input = field(name);
        if (input && !input.value && saved[name]) input.value = saved[name];
      }
      if (box.current) box.current.checked = true;
      setHasSaved(true);
    }

    function onSubmit() {
      if (!box.current?.checked) return;
      const details: SavedDetails = {};
      for (const name of DETAIL_FIELDS) {
        const value = field(name)?.value.trim();
        if (value) details[name] = value;
      }
      try {
        localStorage.setItem(DETAILS_KEY, JSON.stringify(details));
      } catch {
        // Not remembered; the form is still sent.
      }
    }
    form.addEventListener("submit", onSubmit);
    return () => {
      form.removeEventListener("submit", onSubmit);
    };
  }, []);

  function forget() {
    try {
      localStorage.removeItem(DETAILS_KEY);
    } catch {
      // Nothing was stored.
    }
    if (box.current) box.current.checked = false;
    setHasSaved(false);
  }

  return (
    <div>
      <label className="flex min-h-11 items-center gap-3">
        <input ref={box} type="checkbox" className="size-5 shrink-0 accent-primary" />
        <span className="text-sm">Bilgilerimi bu cihazda hatırla (yalnızca sizde kalır)</span>
      </label>
      {hasSaved && (
        <button
          type="button"
          onClick={forget}
          className="press inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-brand underline underline-offset-4"
        >
          Kayıtlı bilgilerimi sil
        </button>
      )}
    </div>
  );
}
