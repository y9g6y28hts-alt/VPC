import Link from "next/link";
import { Wordmark } from "@/design-system/Wordmark";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

export function SiteFooter({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <p className="display site-footer__tagline">{t.corporate.footerTagline}</p>
        <nav className="site-footer__nav" aria-label={t.nav.home}>
          <Link className="link-underline" href={`/${locale}#desarrollos`}>{t.nav.developments}</Link>
          <Link className="link-underline" href={`/${locale}#inversion`}>{t.nav.investment}</Link>
          <Link className="link-underline" href={`/${locale}/messuti-one`}>MESSUTI ONE</Link>
          <Link className="link-underline" href={`/${locale}/contacto`}>{t.nav.contact}</Link>
        </nav>
      </div>
      <div className="site-footer__bottom">
        <Wordmark sub="Investments" />
        <span className="muted">© {new Date().getFullYear()} MESSUTI INVESTMENTS. {t.corporate.rights}</span>
      </div>
    </footer>
  );
}
