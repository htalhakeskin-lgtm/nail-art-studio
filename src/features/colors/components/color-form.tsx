"use client";

import Link from "next/link";
import { type SubmitEvent, useActionState, useState } from "react";

import { FormField } from "@/components/common/form-field";
import { UnsavedChangesGuard } from "@/components/common/unsaved-changes-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COLOR_FAMILIES, COLOR_FINISHES } from "@/config/colors";
import { focusFirstInvalid, issuesToFieldErrors } from "@/lib/form";

import { type ColorFormState, submitColorForm } from "../actions";
import { colorFamilyLabels, colorFinishLabels } from "../labels";
import { colorFormSchema, type ColorFormValues, colorFormValues } from "../schemas";

const empty: ColorFormValues = {
  name: "",
  hex: "#1f45d8",
  family: "mavi",
  finish: "parlak",
  isActive: true,
};

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-surface px-3 text-base aria-invalid:border-2 aria-invalid:border-danger";

/** SCR-113: add / edit a shelf colour. The picker and the code field always hold one value. */
export function ColorForm({ initial }: { initial?: ColorFormValues & { id: string } }) {
  const [state, action, pending] = useActionState<ColorFormState, FormData>(submitColorForm, {});
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const values = state.values ?? initial ?? empty;
  const [hex, setHex] = useState(values.hex);
  const errorFor = (name: string) => clientErrors[name] ?? state.error?.fieldErrors?.[name]?.[0];

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    const parsed = colorFormSchema.safeParse(colorFormValues(new FormData(event.currentTarget)));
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
    <form action={action} onSubmit={onSubmit} noValidate className="max-w-xl space-y-6">
      <UnsavedChangesGuard />
      {state.error && state.error.code !== "validation" && (
        <p role="alert" className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger">
          {state.error.message}
        </p>
      )}
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <FormField name="name" label="Renk adı" error={errorFor("name")}>
        {(control) => <Input {...control} defaultValue={values.name} maxLength={40} />}
      </FormField>

      <FormField
        name="hex"
        label="Renk kodu"
        hint="Şişeye en yakın tonu renk kutusundan seçin ya da kodu yazın."
        error={errorFor("hex")}
      >
        {(control) => (
          <div className="flex gap-2">
            <input
              type="color"
              aria-label="Renk kutusu"
              value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#000000"}
              onChange={(event) => {
                setHex(event.target.value);
              }}
              className="h-11 w-16 shrink-0 rounded-lg border border-input bg-surface p-1"
            />
            <Input
              {...control}
              value={hex}
              maxLength={7}
              spellCheck={false}
              autoCapitalize="none"
              onChange={(event) => {
                setHex(event.target.value);
              }}
            />
          </div>
        )}
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField name="family" label="Renk ailesi" error={errorFor("family")}>
          {(control) => (
            <select {...control} defaultValue={values.family} className={selectClass}>
              {COLOR_FAMILIES.map((family) => (
                <option key={family} value={family}>
                  {colorFamilyLabels[family]}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField name="finish" label="Bitiş" error={errorFor("finish")}>
          {(control) => (
            <select {...control} defaultValue={values.finish} className={selectClass}>
              {COLOR_FINISHES.map((finish) => (
                <option key={finish} value={finish}>
                  {colorFinishLabels[finish]}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={values.isActive}
          className="size-5 accent-primary"
        />
        Sitede göster
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
        <Button asChild size="lg" variant="ghost">
          <Link href="/panel/renkler">Vazgeç</Link>
        </Button>
      </div>
    </form>
  );
}
