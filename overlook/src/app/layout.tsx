import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { site } from "@/content/site";
import { SmoothScroll } from "@/lib/smooth-scroll";
import { Intro } from "@/components/chrome/Intro";
import { Header } from "@/components/chrome/Header";
import { Altimeter } from "@/components/chrome/Altimeter";
import { Magnetic } from "@/components/ui/Magnetic";
import "./globals.css";

const instrument = localFont({
  src: "../fonts/instrument-sans-latin-wdth-normal.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
  preload: true,
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const description =
  "Escalamos empresas. Estrategia, marketing, branding, webs y sistemas bajo una sola dirección. Para empresas que lideran su sector.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.descriptor}`, template: `%s · ${site.name}` },
  description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_PY",
    url: "/",
    siteName: site.name,
    title: `${site.name} — ${site.descriptor}`,
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Overlook — Escalamos empresas." }],
  },
  twitter: { card: "summary_large_image", title: `${site.name} — ${site.descriptor}`, description, images: ["/og.png"] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f3f2ee",
  width: "device-width",
  initialScale: 1,
};

/** Decide la apertura antes del primer pintado y deja una salida segura si el JS falla. */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&!location.hash){d.classList.add(sessionStorage.getItem('ovk-intro')?'intro-short':'intro')}else{d.classList.add('hero-in')}}catch(e){d.classList.add('hero-in')}setTimeout(function(){if(!window.__ovk){d.classList.remove('intro','intro-short');d.classList.add('hero-in')}},6000)})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  description: `${site.descriptor}. ${description}`,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "PY" },
  areaServed: "PY",
  sameAs: [site.instagram.url],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${instrument.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a href="#contenido" className="sr-only-focusable micro fixed left-4 top-4 z-[200] bg-ink px-4 py-3 text-paper">
          Saltar al contenido
        </a>
        <SmoothScroll>
          <Intro />
          <Header />
          <Altimeter />
          <Magnetic />
          <main id="contenido">{children}</main>
        </SmoothScroll>
      </body>
    </html>
  );
}
