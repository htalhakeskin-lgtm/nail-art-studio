import Link from "next/link";
import type { ReactNode } from "react";

/** The information notice under every public form: a sentence, never a box (10-yasal §3). */
export function PrivacyNote({ purpose, children }: { purpose: string; children?: ReactNode }) {
  return (
    <p className="text-sm text-muted-foreground">
      Gönderdiğiniz bilgiler {purpose} amacıyla işlenir. Ayrıntılar için{" "}
      <Link href="/kvkk" className="font-semibold text-brand underline underline-offset-2">
        KVKK Aydınlatma Metni
      </Link>
      &apos;ni{children} inceleyebilirsiniz.
    </p>
  );
}
