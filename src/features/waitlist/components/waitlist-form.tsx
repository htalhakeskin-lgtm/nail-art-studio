"use client";

import { CheckCircle2, ListPlus } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";

import { ChoiceChips } from "@/components/common/choice-chips";
import { FormField } from "@/components/common/form-field";
import { PrivacyNote } from "@/components/common/privacy-note";
import { RememberDetails } from "@/components/common/remember-details";
import { SpamGuard } from "@/components/common/spam-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DAY_PARTS, dayPartLabels } from "@/config/waitlist";
import { useFormCheck } from "@/lib/use-form-check";

import { submitWaitlistForm, type WaitlistFormState } from "../actions";
import { waitlistValues } from "../fields";

const dayParts = DAY_PARTS.map((value) => ({ value, label: dayPartLabels[value] }));

/** SCR-022 (REQ-027). The answer replaces the form, so nobody sends it twice. */
export function WaitlistForm({
  services,
  serviceId,
  date,
  first,
  last,
}: {
  services: readonly { id: string; name: string }[];
  serviceId?: string | undefined;
  date?: string | undefined;
  first: string;
  last: string;
}) {
  const [state, action, pending] = useActionState<WaitlistFormState, FormData>(
    submitWaitlistForm,
    {},
  );
  const { errors, formProps } = useFormCheck(
    () => import("../schemas").then((module) => module.waitlistSchema),
    waitlistValues,
  );
  const answer = useRef<HTMLHeadingElement>(null);
  const { done, values, error } = state;
  useEffect(() => {
    if (done) answer.current?.focus();
  }, [done]);
  const errorFor = (name: string) => errors[name] ?? error?.fieldErrors?.[name]?.[0];

  if (done) {
    return (
      <div role="status" className="enter">
        <CheckCircle2 aria-hidden="true" className="size-12 text-success" />
        <h2 ref={answer} tabIndex={-1} className="mt-4 text-3xl font-bold outline-none">
          Sıradasınız
        </h2>
        <dl className="mt-5 space-y-2">
          <div className="flex flex-wrap gap-x-3">
            <dt className="text-muted-foreground">Hizmet</dt>
            <dd className="font-semibold">{done.serviceName}</dd>
          </div>
          <div className="flex flex-wrap gap-x-3">
            <dt className="text-muted-foreground">Gün</dt>
            <dd className="font-semibold">{done.day}</dd>
          </div>
          <div className="flex flex-wrap gap-x-3">
            <dt className="text-muted-foreground">Saat dilimi</dt>
            <dd className="font-semibold">{dayPartLabels[done.dayPart]}</dd>
          </div>
        </dl>
        <p className="mt-5 max-w-prose text-muted-foreground">
          O gün yer açılırsa WhatsApp&apos;tan yazarız. Bu kayıt bir randevu değildir; saat birlikte
          kesinleşir.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/randevu">Boş günlere bakın</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/galeri">Galeriye göz atın</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={action} {...formProps} className="relative space-y-5">
      {error && error.code !== "validation" && (
        <p role="alert" className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger">
          {error.message}
        </p>
      )}
      <SpamGuard />
      <FormField name="serviceId" label="Hizmet" error={errorFor("serviceId")}>
        {(control) => (
          <select
            {...control}
            defaultValue={values?.serviceId ?? serviceId ?? ""}
            className="h-12 w-full rounded-lg border border-input bg-surface px-3 text-base aria-invalid:border-2 aria-invalid:border-danger"
          >
            <option value="">Seçin</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField name="date" label="Hangi gün" error={errorFor("date")}>
        {(control) => (
          <Input
            {...control}
            type="date"
            min={first}
            max={last}
            defaultValue={values?.date ?? date ?? ""}
          />
        )}
      </FormField>
      <ChoiceChips
        name="dayPart"
        legend="Size uyan saat dilimi"
        options={dayParts}
        defaultValue={values?.dayPart ?? "any"}
        error={errorFor("dayPart")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField name="name" label="Adınız" error={errorFor("name")}>
          {(control) => (
            <Input {...control} defaultValue={values?.name} autoComplete="name" maxLength={80} />
          )}
        </FormField>
        <FormField name="phone" label="WhatsApp numaranız" error={errorFor("phone")}>
          {(control) => (
            <Input
              {...control}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0532 123 45 67"
              defaultValue={values?.phone}
            />
          )}
        </FormField>
      </div>
      <FormField
        name="note"
        label="Notunuz"
        hint="İsteğe bağlı. Alerji gibi sağlık bilgilerinizi yazmayın."
        error={errorFor("note")}
      >
        {(control) => (
          <Textarea {...control} defaultValue={values?.note} rows={2} maxLength={300} />
        )}
      </FormField>
      <RememberDetails />
      <PrivacyNote purpose="yer açıldığında size haber vermek" />
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        <ListPlus aria-hidden="true" />
        {pending ? "Gönderiliyor…" : "Sıraya yazıl"}
      </Button>
    </form>
  );
}
