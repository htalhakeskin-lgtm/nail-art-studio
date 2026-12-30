import { Camera } from "lucide-react";
import Link from "next/link";

import { PhoneLink } from "@/components/common/phone-link";
import { MotionSwitch } from "@/components/motion/motion-switch";
import { exploreNav, siteNav } from "@/config/navigation";
import {
  getSiteSettings,
  instagramHref,
  summarizeWeeklyHours,
  whatsappHref,
} from "@/features/site";
import { env } from "@/lib/env";

import { SiteCredit } from "./site-credit";

const legalLinks = [
  { href: "/kvkk", label: "KVKK Aydınlatma Metni" },
  { href: "/gizlilik", label: "Gizlilik Politikası" },
  { href: "/cerez-politikasi", label: "Çerez Politikası" },
  { href: "/randevu-kosullari", label: "Randevu ve İptal Koşulları" },
] as const;

const linkClass =
  "inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline lg:min-h-8";

export async function SiteFooter() {
  const settings = await getSiteSettings();
  const { company, contact } = settings;
  const instagram = instagramHref(settings);
  const hours = summarizeWeeklyHours(settings.openingHours.weekly);
  const [emailUser, emailDomain] = contact.email.split("@");

  return (
    <footer className="on-ink">
      <div className="container-page pt-16 md:pt-24">
        <p
          lang="en"
          data-reveal="wipe"
          className="font-display text-[clamp(2.9rem,12.4vw,10rem)] leading-[0.85] font-extrabold tracking-[-0.045em]"
        >
          {company.name}
        </p>
      </div>
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.1fr_1.2fr_1fr_1fr_1.1fr]">
        <div>
          <p className="max-w-xs text-lg">{company.tagline}</p>
          {instagram && (
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} mt-4 gap-2 font-semibold`}
            >
              <Camera aria-hidden="true" className="size-5" />
              Instagram: @{settings.social.instagram}
              <span className="sr-only"> (yeni sekmede açılır)</span>
            </a>
          )}
        </div>

        <div>
          <h2 className="text-lg font-bold">İletişim</h2>
          <address className="mt-3 not-italic">
            <p>{company.address}</p>
            <ul className="mt-2">
              <li>
                <PhoneLink e164={contact.phone} className={linkClass} />
              </li>
              <li>
                <a href={whatsappHref(settings)} className={linkClass}>
                  WhatsApp&apos;tan yazın
                </a>
              </li>
              <li>
                {/* Line break opportunity after "@" instead of break-all ("…exampl / e.com"). */}
                <a href={`mailto:${contact.email}`} className={linkClass}>
                  <span>
                    {emailUser}@
                    <wbr />
                    <span className="whitespace-nowrap">{emailDomain}</span>
                  </span>
                </a>
              </li>
            </ul>
          </address>
        </div>

        <div>
          <h2 className="text-lg font-bold">Çalışma saatleri</h2>
          <dl className="mt-3 space-y-2">
            {hours.map((row) => (
              <div key={row.days}>
                <dt className="font-semibold">{row.days}</dt>
                <dd className="text-muted-foreground tabular-nums">{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        <nav aria-label="Site haritası">
          <h2 className="text-lg font-bold">Keşfedin</h2>
          <ul className="mt-2">
            {[...siteNav.slice(0, 3), ...exploreNav].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Yasal">
          <h2 className="text-lg font-bold">Yasal</h2>
          <ul className="mt-2">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col items-start gap-3 py-6 sm:flex-row sm:items-center">
          {env.DEMO_MODE && (
            <p className="max-w-prose text-sm text-muted-foreground">
              Bu site gösterim amaçlı bir demodur. İşletmeci adı, Instagram hesabı ve telefon
              numarası gerçektir; adres, hizmet ayrıntıları, yorumlar, görseller ve randevu
              kayıtları örnektir.
            </p>
          )}
          <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-1 sm:ml-auto sm:w-auto">
            <MotionSwitch className="min-h-11 text-sm text-muted-foreground" />
            <SiteCredit className="text-sm text-muted-foreground" />
          </div>
        </div>
      </div>
    </footer>
  );
}
