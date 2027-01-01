import { ChoiceChips } from "@/components/common/choice-chips";
import { FormField } from "@/components/common/form-field";
import { Input } from "@/components/ui/input";

import { PREFERRED_CHANNELS, preferredChannelLabels } from "../contact-fields";

const channels = PREFERRED_CHANNELS.map((value) => ({
  value,
  label: preferredChannelLabels[value],
}));

type PersonValues = {
  name?: string | undefined;
  phone?: string | undefined;
  email?: string | undefined;
  preferredChannel?: string | undefined;
};

/** Name, phone, e-mail and reply channel (BR-TLP-001): the same on every request form. */
export function PersonFields({
  values,
  errorFor,
}: {
  values: PersonValues | undefined;
  errorFor: (name: string) => string | undefined;
}) {
  return (
    <>
      <FormField name="name" label="Adınız" error={errorFor("name")}>
        {(control) => (
          <Input {...control} defaultValue={values?.name} autoComplete="name" maxLength={80} />
        )}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          name="phone"
          label="Telefon"
          hint="WhatsApp ya da telefonla dönüş için"
          error={errorFor("phone")}
        >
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
        <FormField name="email" label="E-posta" hint="İsteğe bağlı" error={errorFor("email")}>
          {(control) => (
            <Input
              {...control}
              type="email"
              inputMode="email"
              autoComplete="email"
              defaultValue={values?.email}
            />
          )}
        </FormField>
      </div>
      <ChoiceChips
        name="preferredChannel"
        legend="Size nasıl dönelim?"
        options={channels}
        defaultValue={values?.preferredChannel ?? "whatsapp"}
        error={errorFor("preferredChannel")}
      />
    </>
  );
}
