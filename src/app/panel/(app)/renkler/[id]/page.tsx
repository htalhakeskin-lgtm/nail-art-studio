import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";

import { Breadcrumbs } from "@/components/common/panel-breadcrumbs";
import { getColorForPanel } from "@/features/colors";
import { ColorForm } from "@/features/colors/forms";

export const metadata: Metadata = { title: "Rengi düzenle" };

export default async function EditColorPage({ params }: PageProps<"/panel/renkler/[id]">) {
  const { id } = await params;
  // Unknown or malformed ids look the same: not found (11-guvenlik: no existence leaks).
  const item = z.uuid().safeParse(id).success ? await getColorForPanel(id) : null;
  if (!item) notFound();

  return (
    <>
      <Breadcrumbs items={[{ label: "Renkler", href: "/panel/renkler" }]} current="Rengi düzenle" />
      <h1 className="mt-4 text-3xl font-bold">Rengi düzenle</h1>
      <div className="mt-8">
        <ColorForm
          initial={{
            id: item.id,
            name: item.name,
            hex: item.hex,
            family: item.family,
            finish: item.finish,
            isActive: item.isActive,
          }}
        />
      </div>
    </>
  );
}
