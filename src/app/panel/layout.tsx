import type { Metadata } from "next";
import { headers } from "next/headers";

import { MotionRuntime } from "@/components/motion/motion-runtime";
import { MotionScript } from "@/components/motion/motion-script";

/** The whole panel is private: never indexed (G-01), strict nonce CSP from src/proxy.ts. */
export const metadata: Metadata = {
  title: { template: "%s · Panel · Nail Art Studios", default: "Panel · Nail Art Studios" },
  robots: { index: false, follow: false },
};

// The nonce is read on every request (11-guvenlik §8).
export const instant = false;

export default async function PanelRootLayout({ children }: LayoutProps<"/panel">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <div className="flex flex-1 flex-col bg-background">
      <MotionScript nonce={nonce} />
      {children}
      <MotionRuntime />
    </div>
  );
}
