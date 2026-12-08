import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { site } from "@/content/site";
import { dictionaries, dirOf, htmlLang, isLocale, locales, ogLocale, type Locale } from "@/content/i18n";
import { I18nProvider } from "@/lib/i18n";
import { SmoothScroll } from "@/lib/smooth-scroll";
import { Intro } from "@/components/chrome/Intro";
import { Header } from "@/components/chrome/Header";
import { Altimeter } from "@/components/chrome/Altimeter";
import { Magnetic } from "@/components/ui/Magnetic";
import "../globals.css";

const instrument = localFont({
  src: "../../fonts/instrument-sans-latin-wdth-normal.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
  preload: true,
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

/** Árabe: IBM Plex Sans Arabic. Solo se descarga si hay glifos árabes en pantalla. */
const arabic = localFont({
  src: [
    { path: "../../fonts/plex-arabic-400.woff2", weight: "400" },
    { path: "../../fonts/plex-arabic-500.woff2", weight: "500" },
    { path: "../../fonts/plex-arabic-600.woff2", weight: "600" },
  ],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200F" }],
  fallback: [],
  adjustFontFallback: false,
});

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = dictionaries[lang];
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: `%s · ${site.name}` },
    description: t.meta.description,
    applicationName: site.name,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(locales.map((l) => [htmlLang[l], `/${l}`])), "x-default": "/es" },
    },
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      url: `/${lang}`,
      siteName: site.name,
      title: t.meta.title,
      description: t.meta.description,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t.meta.ogAlt }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/og.png"] },
    icons: { icon: "/icon.svg" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#f3f2ee",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Antes del primer pintado: modo claro/oscuro (preferencia guardada o del sistema),
 * tipo de apertura, y una salida segura si el JS falla.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var m=localStorage.getItem('ovk-mode');if(m!=='dark'&&m!=='light'){m=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.mode=m;if(m==='dark'){var tc=document.querySelector('meta[name="theme-color"]');tc&&tc.setAttribute('content','#0a0a0b')}localStorage.setItem('ovk-lang',d.lang.slice(0,2))}catch(e){d.dataset.mode='light'}try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&!location.hash){d.classList.add(sessionStorage.getItem('ovk-intro')?'intro-short':'intro')}else{d.classList.add('hero-in')}}catch(e){d.classList.add('hero-in')}setTimeout(function(){if(!window.__ovk){d.classList.remove('intro','intro-short');d.classList.add('hero-in')}},6000)})();`;

export default async function LocaleLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const t = dictionaries[locale];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    description: `${site.descriptor}. ${t.meta.description}`,
    url: `${site.url}/${locale}`,
    telephone: site.whatsappDisplay.replace(/\s/g, ""),
    address: { "@type": "PostalAddress", addressLocality: "Ciudad del Este", addressCountry: "PY" },
    areaServed: "PY",
    sameAs: [site.instagram.url, site.linkedin.url],
  };

  return (
    <html
      lang={htmlLang[locale]}
      dir={dirOf(locale)}
      data-mode="light"
      className={`${instrument.variable} ${arabic.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a href="#contenido" className="sr-only-focusable micro fixed start-4 top-4 z-[200] bg-ink px-4 py-3 text-paper">
          {t.ui.skip}
        </a>
        <I18nProvider locale={locale} t={t}>
          <SmoothScroll>
            <Intro />
            <Header />
            <Altimeter />
            <Magnetic />
            <main id="contenido">{children}</main>
          </SmoothScroll>
        </I18nProvider>
      </body>
    </html>
  );
}
