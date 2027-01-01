import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/common/panel-breadcrumbs";
import { defaultDesign, encodeDesign } from "@/features/designer";
import { GuideForm } from "@/features/guides/forms";
import { listServicesForPanel } from "@/features/services";

export const metadata: Metadata = { title: "Yeni yazı" };

export default async function NewGuidePage() {
  const services = await listServicesForPanel();
  return (
    <>
      <Breadcrumbs items={[{ label: "Rehber", href: "/panel/rehber" }]} current="Yeni yazı" />
      <h1 className="mt-4 text-3xl font-bold">Yeni yazı</h1>
      <div className="mt-8">
        <GuideForm
          services={services.map(({ id, name }) => ({ id, name }))}
          initial={{
            title: "",
            excerpt: "",
            body: "",
            category: "bakim",
            coverDesign: encodeDesign(defaultDesign),
            serviceId: "",
            isPublished: false,
          }}
        />
      </div>
    </>
  );
}
