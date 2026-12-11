import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { siteUrl } from "@/lib-site";
import { explorerData } from "@/content/messuti-one";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/contacto", "/messuti-one", "/messuti-one/edificio", "/messuti-one/unidades", "/messuti-one/ubicacion", "/messuti-one/contacto", ...explorerData().levels.map((l) => `/messuti-one/pisos/${l.id}`)];
  const base = siteUrl();
  return paths.map((p) => ({
    url: `${base}/es${p}`,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${p}`])) },
  }));
}
