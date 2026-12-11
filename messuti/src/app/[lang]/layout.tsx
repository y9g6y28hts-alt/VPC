import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { hasLocale, htmlLang, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { siteUrl } from "@/lib-site";
import "@/design-system/globals.css";

// Tipografías PROVISIONALES hasta recibir las oficiales de MESSUTI.
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
const sans = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-inter-tight", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-jetbrains", display: "swap" });

export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#0c0c0b", colorScheme: "dark" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.meta.homeTitle, template: `%s · MESSUTI` },
    description: t.meta.homeDescription,
    // Sin indexación hasta el lanzamiento oficial (contenido de marca y datos pendientes).
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <html lang={htmlLang[lang]} className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#contenido">
          {t.common.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
