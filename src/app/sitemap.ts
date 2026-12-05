import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

const PUBLIC_PATHS = ["", "/projet", "/demo", "/demo/jury", "/login", "/bank", "/keno-call", "/keno-link", "/keno-pause", "/ask"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  const lastModified = new Date();

  return routing.locales.flatMap((locale) =>
    PUBLIC_PATHS.map((subPath) => ({
      url: `${baseUrl}/${locale}${subPath}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: subPath === "" ? 1 : 0.8,
    })),
  );
}
