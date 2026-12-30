import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/common/panel-breadcrumbs";
import { ColorForm } from "@/features/colors/forms";

export const metadata: Metadata = { title: "Yeni renk" };

export default function NewColorPage() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Renkler", href: "/panel/renkler" }]} current="Yeni renk" />
      <h1 className="mt-4 text-3xl font-bold">Yeni renk</h1>
      <div className="mt-8">
        <ColorForm />
      </div>
    </>
  );
}
