"use client";

import { Send } from "lucide-react";
import { useActionState } from "react";

import { FormField } from "@/components/common/form-field";
import { SpamGuard } from "@/components/common/spam-guard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useFormCheck } from "@/lib/use-form-check";

import { type ReviewFormState, submitReviewForm } from "../review-actions";
import { reviewValues } from "../review-fields";

export function ReviewThanks() {
  return (
    <p role="status" className="rounded-lg bg-success-muted px-4 py-3 font-semibold text-success">
      Yorumunuz bize ulaştı, teşekkür ederiz. Okuduktan sonra sitede yayımlarız.
    </p>
  );
}

/** REQ-028: one review from a completed appointment's own page. */
export function ReviewForm({ token, publicName }: { token: string; publicName: string }) {
  const [state, action, pending] = useActionState<ReviewFormState, FormData>(submitReviewForm, {});
  const { errors, formProps } = useFormCheck(
    () => import("../review-schema").then((module) => module.reviewSchema),
    reviewValues,
  );
  const errorFor = (name: string) => errors[name] ?? state.error?.fieldErrors?.[name]?.[0];
  const consentError = errorFor("consent");
  if (state.done) return <ReviewThanks />;

  return (
    <form action={action} {...formProps} className="relative space-y-4">
      <SpamGuard />
      <input type="hidden" name="token" value={token} />
      {state.error && state.error.code !== "validation" && (
        <p role="alert" className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger">
          {state.error.message}
        </p>
      )}
      <FormField
        name="body"
        label="Yorumunuz"
        hint="Neyi yaptırdınız, nasıl geçti, ne kadar dayandı? Sağlık bilgisi yazmayın."
        error={errorFor("body")}
      >
        {(control) => (
          <Textarea {...control} rows={4} maxLength={500} defaultValue={state.values?.body} />
        )}
      </FormField>
      <div>
        <label className="flex min-h-11 items-start gap-3 py-2">
          <input
            type="checkbox"
            name="consent"
            defaultChecked={state.values?.consent ?? false}
            aria-invalid={consentError ? true : undefined}
            aria-describedby={consentError ? "alan-consent-hata" : undefined}
            className="mt-0.5 size-5 shrink-0 accent-primary"
          />
          <span className="text-sm">
            Yorumumun “{publicName}” adıyla ve aldığım hizmetin adıyla sitede yayımlanmasına izin
            veriyorum. İznimi istediğim zaman geri alabilirim.
          </span>
        </label>
        {consentError && (
          <p id="alan-consent-hata" className="text-sm font-semibold text-danger">
            {consentError}
          </p>
        )}
      </div>
      <Button type="submit" disabled={pending}>
        <Send aria-hidden="true" />
        {pending ? "Gönderiliyor…" : "Yorumu gönder"}
      </Button>
    </form>
  );
}
