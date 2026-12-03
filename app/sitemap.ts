import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/* ========================
   SITEMAP — served at /sitemap.xml
   one-page site, so a single entry
======================== */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
