import type { Metadata } from "next";
import { locales, ogLocale, type Locale } from "@/i18n/config";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100").replace(/\/$/, "");

/** Metadatos con alternativas por idioma y canónica. `path` sin idioma, p. ej. "/messuti-one". */
export function pageMetadata(locale: Locale, path: string, title: string, description: string): Metadata {
  const languages = Object.fromEntries(locales.map((l) => [l, `/${l}${path}`]));
  return {
    title,
    description,
    alternates: { canonical: `/${locale}${path}`, languages: { ...languages, "x-default": `/es${path}` } },
    openGraph: { title, description, locale: ogLocale[locale], type: "website", url: `/${locale}${path}`, siteName: "MESSUTI INVESTMENTS" },
    twitter: { card: "summary_large_image", title, description },
  };
}
