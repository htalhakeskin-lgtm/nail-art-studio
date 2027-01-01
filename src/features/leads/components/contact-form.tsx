"use client";

import { Send } from "lucide-react";
import { useActionState } from "react";

import { FormField } from "@/components/common/form-field";
import { PrivacyNote } from "@/components/common/privacy-note";
import { RememberDetails } from "@/components/common/remember-details";
import { SpamGuard } from "@/components/common/spam-guard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useFormCheck } from "@/lib/use-form-check";

import { type ContactFormState, submitContactForm } from "../actions";
import { contactFormValues } from "../contact-fields";
import { PersonFields } from "./person-fields";

/**
 * UC-07 contact form (SCR-010). Checked with the server's schema before sending; typed text
 * survives validation and server errors. The information notice is a sentence with a link,
 * never a "read it" checkbox (10-yasal §3). No health details are asked for (K-11).
 */
export function ContactForm({ sourcePath = "/iletisim" }: { sourcePath?: string }) {
  const [state, action, pending] = useActionState<ContactFormState, FormData>(
    submitContactForm,
    {},
  );
  const { errors: clientErrors, formProps } = useFormCheck(
    () => import("../schemas").then((module) => module.contactFormSchema),
    contactFormValues,
  );
  const values = state.values;
  const serverErrors = state.error?.fieldErrors;
  const errorFor = (name: string) => clientErrors[name] ?? serverErrors?.[name]?.[0];

  return (
    <form action={action} {...formProps} className="relative space-y-5">
      {state.error && state.error.code !== "validation" && (
        <p role="alert" className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger">
          {state.error.message}
        </p>
      )}
      <SpamGuard />
      <input type="hidden" name="sourcePath" value={sourcePath} />

      <PersonFields values={values} errorFor={errorFor} />

      <FormField
        name="message"
        label="Mesajınız"
        hint="Alerji gibi sağlık bilgilerinizi buraya yazmayın; uygulamadan önce yüz yüze konuşuruz."
        error={errorFor("message")}
      >
        {(control) => (
          <Textarea {...control} defaultValue={values?.message} rows={5} maxLength={1500} />
        )}
      </FormField>

      <RememberDetails />
      <PrivacyNote purpose="talebinizi yönetmek" />

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        <Send aria-hidden="true" />
        {pending ? "Gönderiliyor…" : "Mesajı gönder"}
      </Button>
    </form>
  );
}
