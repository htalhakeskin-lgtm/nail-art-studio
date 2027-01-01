import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { Breadcrumbs } from "@/components/common/panel-breadcrumbs";
import { getGuideForPanel } from "@/features/guides";
import { GuideForm } from "@/features/guides/forms";
import { listServicesForPanel } from "@/features/services";

export const metadata: Metadata = { title: "Yazıyı düzenle" };

export default async function EditGuidePage({ params }: PageProps<"/panel/rehber/[id]">) {
  const { id } = await params;
  // Unknown or malformed ids look the same: not found (11-guvenlik: no existence leaks).
  const [item, services] = await Promise.all([
    z.uuid().safeParse(id).success ? getGuideForPanel(id) : null,
    listServicesForPanel(),
  ]);
  if (!item) notFound();
  return (
    <>
      <Breadcrumbs items={[{ label: "Rehber", href: "/panel/rehber" }]} current="Yazıyı düzenle" />
      <h1 className="mt-4 text-3xl font-bold">Yazıyı düzenle</h1>
      {item.isPublished && (
        <p className="mt-2">
          <Link
            href={`/rehber/${item.slug}` as Route}
            className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
          >
            Sitede gör
          </Link>
        </p>
      )}
      <div className="mt-8">
        <GuideForm
          services={services.map(({ id: serviceId, name }) => ({ id: serviceId, name }))}
          initial={{
            id: item.id,
            title: item.title,
            excerpt: item.excerpt,
            body: item.body,
            category: item.category,
            coverDesign: item.coverDesign,
            serviceId: item.serviceId ?? "",
            isPublished: item.isPublished,
          }}
        />
      </div>
    </>
  );
}
