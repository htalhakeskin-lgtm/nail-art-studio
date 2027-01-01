"use client";

import { Gift } from "lucide-react";
import { type SyntheticEvent, useActionState, useState } from "react";

import { ChoiceChips } from "@/components/common/choice-chips";
import { FormField } from "@/components/common/form-field";
import { PrivacyNote } from "@/components/common/privacy-note";
import { RememberDetails } from "@/components/common/remember-details";
import { SpamGuard } from "@/components/common/spam-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormCheck } from "@/lib/use-form-check";

import { type GiftFormState, submitGiftForm } from "../actions";
import {
  GIFT_DELIVERIES,
  GIFT_MESSAGE_MAX,
  GIFT_NAME_MAX,
  GIFT_STYLES,
  giftDeliveryLabels,
  giftFormValues,
  giftStyleLabels,
} from "../request-fields";
import { GiftCard } from "./gift-card";
import { PersonFields } from "./person-fields";

const looks = GIFT_STYLES.map((value) => ({ value, label: giftStyleLabels[value] }));
const deliveries = GIFT_DELIVERIES.map((value) => ({ value, label: giftDeliveryLabels[value] }));

/** SCR-023 (REQ-029): the card answers while it is being written; nothing is paid here. */
export function GiftForm({
  services,
  companyName,
}: {
  services: readonly { id: string; name: string }[];
  companyName: string;
}) {
  const [state, action, pending] = useActionState<GiftFormState, FormData>(submitGiftForm, {});
  const { errors, formProps } = useFormCheck(
    () => import("../schemas").then((module) => module.giftFormSchema),
    giftFormValues,
  );
  const { values, error } = state;
  const [card, setCard] = useState({
    look: values?.cardStyle ?? GIFT_STYLES[0],
    recipient: values?.recipient ?? "",
    sender: values?.sender ?? "",
    message: values?.cardMessage ?? "",
    serviceId: values?.serviceId ?? "",
  });
  const errorFor = (name: string) => errors[name] ?? error?.fieldErrors?.[name]?.[0];

  function draw(event: SyntheticEvent<HTMLFormElement>) {
    const next = giftFormValues(new FormData(event.currentTarget));
    setCard({
      look: next.cardStyle,
      recipient: next.recipient,
      sender: next.sender,
      message: next.cardMessage,
      serviceId: next.serviceId,
    });
  }

  return (
    <form
      action={action}
      {...formProps}
      onInput={draw}
      className="relative grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16"
    >
      <SpamGuard />
      <div className="lg:order-last">
        <div className="lg:sticky lg:top-24">
          <GiftCard
            {...card}
            companyName={companyName}
            service={
              services.find((service) => service.id === card.serviceId)?.name ??
              "Hizmeti birlikte seçelim"
            }
          />
          <p className="mt-3 text-sm text-muted-foreground">
            Kart hazırlandığında üzerine bir kod ve son kullanma günü ekleriz.
          </p>
        </div>
      </div>

      <div className="space-y-10">
        {error && error.code !== "validation" && (
          <p
            role="alert"
            className="rounded-lg bg-danger-muted px-4 py-3 font-semibold text-danger"
          >
            {error.message}
          </p>
        )}
        <section aria-labelledby="kart-baslik" className="space-y-5">
          <h2 id="kart-baslik" className="text-2xl font-bold md:text-3xl">
            Kart
          </h2>
          <ChoiceChips
            name="cardStyle"
            legend="Kartın rengi"
            options={looks}
            defaultValue={values?.cardStyle ?? GIFT_STYLES[0]}
            error={errorFor("cardStyle")}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField name="recipient" label="Kime" error={errorFor("recipient")}>
              {(control) => (
                <Input
                  {...control}
                  defaultValue={values?.recipient}
                  maxLength={GIFT_NAME_MAX}
                  autoComplete="off"
                />
              )}
            </FormField>
            <FormField name="sender" label="Kimden" error={errorFor("sender")}>
              {(control) => (
                <Input
                  {...control}
                  defaultValue={values?.sender}
                  maxLength={GIFT_NAME_MAX}
                  autoComplete="off"
                />
              )}
            </FormField>
          </div>
          <FormField
            name="cardMessage"
            label="Kart mesajı"
            hint={`İsteğe bağlı, en fazla ${String(GIFT_MESSAGE_MAX)} karakter`}
            error={errorFor("cardMessage")}
          >
            {(control) => (
              <Textarea
                {...control}
                defaultValue={values?.cardMessage}
                rows={2}
                maxLength={GIFT_MESSAGE_MAX}
              />
            )}
          </FormField>
          <FormField name="serviceId" label="Hangi hizmet için" error={errorFor("serviceId")}>
            {(control) => (
              <select
                {...control}
                defaultValue={values?.serviceId ?? ""}
                className="h-12 w-full rounded-lg border border-input bg-surface px-3 text-base aria-invalid:border-2 aria-invalid:border-danger"
              >
                <option value="">Hizmeti birlikte seçelim</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <ChoiceChips
            name="delivery"
            legend="Kartı nasıl almak istersiniz?"
            options={deliveries}
            defaultValue={values?.delivery ?? GIFT_DELIVERIES[0]}
            error={errorFor("delivery")}
          />
        </section>

        <section aria-labelledby="siz-baslik" className="space-y-5">
          <h2 id="siz-baslik" className="text-2xl font-bold md:text-3xl">
            Siz
          </h2>
          <PersonFields values={values} errorFor={errorFor} />
          <FormField
            name="note"
            label="Bize notunuz"
            hint="İsteğe bağlı: hangi güne yetişsin, ne sever?"
            error={errorFor("note")}
          >
            {(control) => (
              <Textarea {...control} defaultValue={values?.note} rows={3} maxLength={500} />
            )}
          </FormField>
          <RememberDetails />
          <PrivacyNote purpose="kartınızı hazırlamak" />
          <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
            <Gift aria-hidden="true" />
            {pending ? "Gönderiliyor…" : "Kartı isteyin"}
          </Button>
        </section>
      </div>
    </form>
  );
}
