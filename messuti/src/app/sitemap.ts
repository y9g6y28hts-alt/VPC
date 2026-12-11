import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { siteUrl } from "@/lib-site";
import { catalog, levelSlug } from "@/content/messuti-one";

export default function sitemap(): MetadataRoute.Sitemap {
  const { levels, units } = catalog();
  const paths = [
    "",
    "/contacto",
    "/messuti-one",
    "/messuti-one/edificio",
    "/messuti-one/unidades",
    "/messuti-one/unidad-modelo",
    "/messuti-one/ubicacion",
    "/messuti-one/contacto",
    ...levels.map((l) => `/messuti-one/pisos/${levelSlug(l)}`),
    ...units.map((u) => `/messuti-one/unidades/${u.code}`),
  ];
  const base = siteUrl();
  return paths.map((p) => ({
    url: `${base}/es${p}`,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${p}`])) },
  }));
}
