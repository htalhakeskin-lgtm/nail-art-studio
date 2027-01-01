"use client";

import { Minus, Plus, Users } from "lucide-react";
import { useActionState, useState } from "react";

import { ChoiceChips } from "@/components/common/choice-chips";
import { FormField } from "@/components/common/form-field";
import { LogoMark } from "@/components/common/logo-mark";
import { PrivacyNote } from "@/components/common/privacy-note";
import { RememberDetails } from "@/components/common/remember-details";
import { SpamGuard } from "@/components/common/spam-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DAY_PARTS, dayPartLabels } from "@/config/waitlist";
import { useFormCheck } from "@/lib/use-form-check";

import { type GroupFormState, submitGroupForm } from "../actions";
import {
  GROUP_MAX,
  GROUP_MIN,
  GROUP_OCCASIONS,
  groupFormValues,
  groupOccasionLabels,
} from "../request-fields";
import { PersonFields } from "./person-fields";

const occasions = GROUP_OCCASIONS.map((value) => ({ value, label: groupOccasionLabels[value] }));
const dayParts = DAY_PARTS.map((value) => ({ value, label: dayPartLabels[value] }));

/** SCR-024 (REQ-029): a visit for two to twelve people; one nail stands for each guest. */
export function GroupForm() {
  const [state, action, pending] = useActionState<GroupFormState, FormData>(submitGroupForm, {});
  const { errors, formProps } = useFormCheck(
    () => import("../schemas").then((module) => module.groupFormSchema),
    groupFormValues,
  );
  const { values, error } = state;
  const [people, setPeople] = useState(values?.people ?? "4");
  const count = Number(people) || 0;
  const errorFor = (name: string) => errors[name] ?? error?.fieldErrors?.[name]?.[0];
  const step = (by: number) => {
    setPeople(String(Math.min(GROUP_MAX, Math.max(GROUP_MIN, count + by))));
  };

  return (
    <form action={action} {...formProps} className="relative space-y-6">
      <SpamGuard />
      {error && error.code !== "validation" && (
        <p role="alert" className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger">
          {error.message}
        </p>
      )}
      <ChoiceChips
        name="occasion"
        legend="Ne için geliyorsunuz?"
        options={occasions}
        defaultValue={values?.occasion ?? "dogum-gunu"}
        error={errorFor("occasion")}
      />
      <FormField name="people" label="Kaç kişisiniz?" error={errorFor("people")}>
        {(control) => (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Bir kişi azalt"
              disabled={count <= GROUP_MIN}
              onClick={() => {
                step(-1);
              }}
            >
              <Minus aria-hidden="true" />
            </Button>
            <Input
              {...control}
              inputMode="numeric"
              value={people}
              maxLength={2}
              onChange={(event) => {
                setPeople(event.target.value.replace(/\D/g, ""));
              }}
              className="w-16 text-center text-lg font-bold tabular-nums"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Bir kişi artır"
              disabled={count >= GROUP_MAX}
              onClick={() => {
                step(1);
              }}
            >
              <Plus aria-hidden="true" />
            </Button>
            <span aria-hidden="true" className="ml-1 flex flex-wrap gap-1">
              {Array.from({ length: Math.min(count, GROUP_MAX) }, (_, index) => (
                <LogoMark key={index} className="enter h-6 w-4.5" />
              ))}
            </span>
          </div>
        )}
      </FormField>
      <FormField
        name="date"
        label="Düşündüğünüz gün"
        hint="İsteğe bağlı; birkaç gün varsa nota yazın"
        error={errorFor("date")}
      >
        {(control) => (
          <Input {...control} type="date" defaultValue={values?.date} className="sm:max-w-64" />
        )}
      </FormField>
      <ChoiceChips
        name="dayPart"
        legend="Saat dilimi"
        options={dayParts}
        defaultValue={values?.dayPart ?? "any"}
        error={errorFor("dayPart")}
      />
      <PersonFields values={values} errorFor={errorFor} />
      <FormField
        name="note"
        label="Aklınızdaki"
        hint="Kim ne yaptırmak istiyor, ortak bir tema var mı?"
        error={errorFor("note")}
      >
        {(control) => (
          <Textarea {...control} defaultValue={values?.note} rows={4} maxLength={1000} />
        )}
      </FormField>
      <RememberDetails />
      <PrivacyNote purpose="grup randevunuzu planlamak" />
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        <Users aria-hidden="true" />
        {pending ? "Gönderiliyor…" : "Grup için yer isteyin"}
      </Button>
    </form>
  );
}
