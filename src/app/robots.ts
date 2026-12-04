import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/fr", "/en", "/ar", "/fr/projet", "/en/projet", "/ar/projet", "/fr/demo", "/en/demo", "/ar/demo"],
        disallow: ["/api/", "/*/team/manage"],
      },
    ],
    sitemap: `${baseUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
