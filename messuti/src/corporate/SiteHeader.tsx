"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Wordmark } from "@/design-system/Wordmark";
import { LangSwitch } from "@/design-system/LangSwitch";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

export function SiteHeader({ locale, t }: { locale: Locale; t: Dictionary }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `/${locale}#desarrollos`, label: t.nav.developments },
    { href: `/${locale}#principios`, label: t.nav.company },
    { href: `/${locale}#inversion`, label: t.nav.investment },
    { href: `/${locale}/contacto`, label: t.nav.contact },
  ];

  return (
    <header className="site-header" data-solid={solid || open} data-open={open}>
      <Link href={`/${locale}`} className="site-header__brand" aria-label="MESSUTI INVESTMENTS">
        <Wordmark sub="Investments" />
      </Link>
      <nav className="site-header__nav" aria-label={t.common.menu}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="link-underline" onClick={() => setOpen(false)}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="site-header__end">
        <LangSwitch current={locale} label={t.common.language} />
        <Link href={`/${locale}/messuti-one`} className="btn btn--ghost btn--sm site-header__cta">
          MESSUTI ONE
        </Link>
        <button className="site-header__toggle" aria-expanded={open} aria-controls="site-nav-mobile" onClick={() => setOpen((v) => !v)}>
          <span className="sr-only">{open ? t.common.close : t.common.menu}</span>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>
      <div id="site-nav-mobile" className="site-header__mobile" hidden={!open}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="display" onClick={() => setOpen(false)}>
            {l.label}
          </Link>
        ))}
        <Link href={`/${locale}/messuti-one`} className="display" onClick={() => setOpen(false)}>
          MESSUTI ONE
        </Link>
        <LangSwitch current={locale} label={t.common.language} />
      </div>
    </header>
  );
}
