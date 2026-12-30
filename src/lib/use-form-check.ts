"use client";

import { type SubmitEvent, useRef, useState } from "react";
import type { z } from "zod";

import { focusFirstInvalid, issuesToFieldErrors } from "./form";

/**
 * Browser check with the server's own schema, without its weight on the first load (12 PF-06):
 * the schema (and Zod) arrives as a separate chunk when the visitor first touches the form. A
 * form sent before that waits for the chunk; if it cannot load, the server's check decides.
 */
export function useFormCheck(
  load: () => Promise<z.ZodType>,
  toValues: (formData: FormData) => unknown,
) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const schema = useRef<z.ZodType | "unavailable" | null>(null);
  const loading = useRef<Promise<void> | null>(null);

  function warmUp(): Promise<void> {
    loading.current ??= load().then(
      (loaded) => {
        schema.current = loaded;
      },
      () => {
        schema.current = "unavailable";
      },
    );
    return loading.current;
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    if (!schema.current) {
      event.preventDefault();
      void warmUp().then(() => {
        form.requestSubmit();
      });
      return;
    }
    const parsed =
      schema.current === "unavailable"
        ? null
        : schema.current.safeParse(toValues(new FormData(form)));
    if (!parsed || parsed.success) {
      setErrors({});
      return;
    }
    event.preventDefault();
    const found = issuesToFieldErrors(parsed.error);
    setErrors(found);
    focusFirstInvalid(form, found);
  }

  return {
    errors,
    formProps: {
      onFocus: () => {
        void warmUp();
      },
      onSubmit,
      noValidate: true,
    },
  };
}
