"use client";

import Link from "next/link";
import { type SubmitEvent, useActionState, useState } from "react";

import { FormField } from "@/components/common/form-field";
import { UnsavedChangesGuard } from "@/components/common/unsaved-changes-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { GUIDE_CATEGORIES, guideCategoryLabels } from "@/config/guides";
import { decodeDesign, NailRow } from "@/features/designer/client";
import { focusFirstInvalid, issuesToFieldErrors } from "@/lib/form";

import { type GuideFormState, submitGuideForm } from "../actions";
import { guideFormSchema, type GuideFormValues, guideFormValues } from "../schemas";

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-surface px-3 text-base aria-invalid:border-2 aria-invalid:border-danger";

/** SCR-115: write / edit a guide. The cover is a drawing pasted from the designer. */
export function GuideForm({
  services,
  initial,
}: {
  services: readonly { id: string; name: string }[];
  initial: GuideFormValues;
}) {
  const [state, action, pending] = useActionState<GuideFormState, FormData>(submitGuideForm, {});
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const values = state.values ?? initial;
  const [cover, setCover] = useState(values.coverDesign);
  const design = decodeDesign(guideFormSchema.shape.coverDesign.safeParse(cover).data);
  const errorFor = (name: string) => clientErrors[name] ?? state.error?.fieldErrors?.[name]?.[0];

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    const parsed = guideFormSchema.safeParse(guideFormValues(new FormData(event.currentTarget)));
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
    <form action={action} onSubmit={onSubmit} noValidate className="max-w-3xl space-y-6">
      <UnsavedChangesGuard />
      {state.error && state.error.code !== "validation" && (
        <p role="alert" className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger">
          {state.error.message}
        </p>
      )}
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <FormField name="title" label="Başlık" error={errorFor("title")}>
        {(control) => <Input {...control} defaultValue={values.title} maxLength={80} />}
      </FormField>
      <FormField
        name="excerpt"
        label="Özet"
        hint="50–160 karakter. Listede ve arama sonuçlarında görünür."
        error={errorFor("excerpt")}
      >
        {(control) => (
          <Textarea {...control} defaultValue={values.excerpt} rows={2} maxLength={160} />
        )}
      </FormField>
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField name="category" label="Bölüm" error={errorFor("category")}>
          {(control) => (
            <select {...control} defaultValue={values.category} className={selectClass}>
              {GUIDE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {guideCategoryLabels[category]}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField name="serviceId" label="İlgili hizmet" error={errorFor("serviceId")}>
          {(control) => (
            <select {...control} defaultValue={values.serviceId} className={selectClass}>
              <option value="">Belirtme</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>
      <FormField
        name="coverDesign"
        label="Kapak çizimi"
        hint="Tasarla sayfasında çizin, “Paylaş” ile kopyalanan bağlantıyı buraya yapıştırın."
        error={errorFor("coverDesign")}
      >
        {(control) => (
          <Input
            {...control}
            value={cover}
            spellCheck={false}
            autoCapitalize="none"
            onChange={(event) => {
              setCover(event.target.value);
            }}
          />
        )}
      </FormField>
      {design && (
        <NailRow
          design={design}
          id="kapak"
          label="Kapak önizlemesi"
          className="h-auto w-56 rounded-md bg-surface-muted p-5"
        />
      )}
      <FormField
        name="body"
        label="Yazı"
        hint="Boş satır yeni paragraf açar. “## Başlık” ara başlık, “- ” madde, “**kalın**” vurgu yapar."
        error={errorFor("body")}
      >
        {(control) => (
          <Textarea {...control} defaultValue={values.body} rows={18} maxLength={20_000} />
        )}
      </FormField>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked={values.isPublished}
          className="size-5 accent-primary"
        />
        Sitede yayımla
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
        <Button asChild size="lg" variant="ghost">
          <Link href="/panel/rehber">Vazgeç</Link>
        </Button>
      </div>
    </form>
  );
}
