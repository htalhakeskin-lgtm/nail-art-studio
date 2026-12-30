import { CalendarCheck, MessageCircle } from "lucide-react";
import Link from "next/link";

import { LogoMark } from "@/components/common/logo-mark";
import { Button } from "@/components/ui/button";
import { exploreNav, siteNav } from "@/config/navigation";
import { BoardLink } from "@/features/board/client";
import { getSiteSettings, instagramHref, phoneHref, whatsappHref } from "@/features/site";

import { MobileMenu } from "./mobile-menu";
import { SiteNav } from "./site-nav";

/**
 * Sticky header (Z-12, 07-mobil §4). Phone: logo + menu button (contact actions also live in
 * the bottom action bar). Desktop: logo, navigation, "Randevu al" and (wide screens) WhatsApp.
 */
export async function SiteHeader() {
  const settings = await getSiteSettings();
  return (
    <header className="site-header sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        {/* Not prefetched: every page would pay for the home page's own scripts. */}
        <Link
          href="/"
          prefetch={false}
          className="group flex min-h-11 items-center gap-3 leading-none"
        >
          <LogoMark className="h-9 w-7 shrink-0" />
          <span>
            <span className="block font-display text-lg font-bold tracking-tight">
              {settings.company.name}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {settings.company.owner}
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-1 md:gap-2">
          <SiteNav items={siteNav} />
          <BoardLink />
          <Button asChild variant="outline" className="hidden xl:inline-flex">
            <a href={whatsappHref(settings)}>
              <MessageCircle aria-hidden="true" />
              WhatsApp
            </a>
          </Button>
          <Button asChild className="hidden md:inline-flex">
            <Link href="/randevu">
              <CalendarCheck aria-hidden="true" />
              Randevu al
            </Link>
          </Button>
          <MobileMenu
            items={siteNav}
            more={exploreNav}
            whatsappHref={whatsappHref(settings)}
            phoneHref={phoneHref(settings)}
            instagramHref={instagramHref(settings)}
          />
        </div>
      </div>
    </header>
  );
}
