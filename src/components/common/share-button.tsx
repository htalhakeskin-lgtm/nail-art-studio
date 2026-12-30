"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

/**
 * Shares an address: the phone's own share sheet where there is one, the clipboard elsewhere
 * (REQ-032). `path` is resolved against the page, so previews share themselves.
 */
export function ShareButton({
  title,
  path,
  label = "Paylaş",
  size = "lg",
  variant = "outline",
  className,
}: {
  title: string;
  path: string;
  label?: string;
  size?: "sm" | "default" | "lg";
  variant?: "outline" | "ghost";
  className?: string;
}) {
  const [note, setNote] = useState<"copied" | "failed" | null>(null);
  async function share() {
    const url = new URL(path, window.location.href).toString();
    // The share sheet is for touch devices; on a desktop people expect a copied link.
    if ("share" in navigator && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote("copied");
    } catch {
      setNote("failed");
    }
    setTimeout(() => {
      setNote(null);
    }, 4000);
  }
  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        onClick={() => {
          void share();
        }}
      >
        {note === "copied" ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
        {note === "copied" ? "Bağlantı kopyalandı" : label}
      </Button>
      <span role="status" className={note === "failed" ? "text-sm font-semibold" : "sr-only"}>
        {note === "copied" && "Bağlantı kopyalandı."}
        {note === "failed" && "Kopyalanamadı. Adres çubuğundaki bağlantıyı kullanabilirsiniz."}
      </span>
    </>
  );
}
