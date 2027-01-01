"use client";

import { type SubmitEvent, useActionState, useState } from "react";

import { FormField } from "@/components/common/form-field";
import { UnsavedChangesGuard } from "@/components/common/unsaved-changes-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { focusFirstInvalid, issuesToFieldErrors } from "@/lib/form";

import { type AnnouncementState, submitAnnouncement } from "../actions";
import {
  ANNOUNCEMENT_TEXT_MAX,
  announcementFormSchema,
  type AnnouncementValues,
  announcementValues,
} from "../settings-schemas";

/** SCR-110 "Duyuru şeridi" (REQ-030). */
export function AnnouncementForm({
  initial,
  pages,
}: {
  initial: AnnouncementValues;
  pages: readonly { href: string; label: string }[];
}) {
  const [state, action, pending] = useActionState<AnnouncementState, FormData>(
    submitAnnouncement,
    {},
  );
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const values = state.values ?? initial;
  const errorFor = (name: string) => clientErrors[name] ?? state.error?.fieldErrors?.[name]?.[0];

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    const parsed = announcementFormSchema.safeParse(
      announcementValues(new FormData(event.currentTarget)),
    );
    if (parsed.success) {
      setClientErrors({});
      return;
    }
    event.preventDefault();
    const errors = issuesToFieldErrors(parsed.error);
    setClientErrors(errors);
    focusFirstInvalid(event.currentTarget, errors);
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="max-w-2xl space-y-6">
      <UnsavedChangesGuard />
      {state.error && state.error.code !== "validation" && (
        <p role="alert" className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger">
          {state.error.message}
        </p>
      )}
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="enabled"
          defaultChecked={values.enabled}
          className="size-5 accent-primary"
        />
        Duyuruyu göster
      </label>
      <FormField
        name="text"
        label="Duyuru metni"
        hint={`Tek cümle, en fazla ${String(ANNOUNCEMENT_TEXT_MAX)} karakter. Örneğin: “Bayramın ilk günü kapalıyız.”`}
        error={errorFor("text")}
      >
        {(control) => (
          <Input {...control} defaultValue={values.text} maxLength={ANNOUNCEMENT_TEXT_MAX} />
        )}
      </FormField>
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField
          name="startsOn"
          label="İlk gün"
          hint="Boşsa hemen başlar."
          error={errorFor("startsOn")}
        >
          {(control) => <Input {...control} type="date" defaultValue={values.startsOn} />}
        </FormField>
        <FormField
          name="endsOn"
          label="Son gün"
          hint="Boşsa siz kapatana kadar kalır."
          error={errorFor("endsOn")}
        >
          {(control) => <Input {...control} type="date" defaultValue={values.endsOn} />}
        </FormField>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField
          name="href"
          label="Bağlantı"
          hint="İsteğe bağlı: duyuru hangi sayfaya götürsün?"
          error={errorFor("href")}
        >
          {(control) => (
            <select
              {...control}
              defaultValue={values.href}
              className="h-11 w-full rounded-lg border border-input bg-surface px-3 text-base aria-invalid:border-2 aria-invalid:border-danger"
            >
              <option value="">Bağlantı yok</option>
              {pages.map((page) => (
                <option key={page.href} value={page.href}>
                  {page.label}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField
          name="linkLabel"
          label="Bağlantı yazısı"
          hint="Örneğin: “Boş günlere bakın”"
          error={errorFor("linkLabel")}
        >
          {(control) => <Input {...control} defaultValue={values.linkLabel} maxLength={30} />}
        </FormField>
      </div>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Kaydediliyor…" : "Kaydet"}
      </Button>
    </form>
  );
}
