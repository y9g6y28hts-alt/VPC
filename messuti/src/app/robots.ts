import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib-site";

// Sin indexación hasta el lanzamiento: la identidad y los datos de MESSUTI ONE están pendientes.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }], sitemap: `${siteUrl()}/sitemap.xml` };
}
