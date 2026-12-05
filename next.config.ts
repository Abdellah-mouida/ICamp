import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: cspHeader },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  turbopack: {},
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [
      { pathname: "/logos/**" },
      { pathname: "/api/team/*/photo" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:locale(fr|en|ar)/shield",
        destination: "/:locale/keno-link",
        permanent: true,
      },
      {
        source: "/:locale(fr|en|ar)/link-checker",
        destination: "/:locale/keno-link",
        permanent: true,
      },
      {
        source: "/:locale(fr|en|ar)/call-guardian",
        destination: "/:locale/keno-call",
        permanent: true,
      },
      {
        source: "/:locale(fr|en|ar)/coach",
        destination: "/:locale/ask",
        permanent: true,
      },
      {
        source: "/:locale(fr|en|ar)/dashboard",
        destination: "/:locale/bank",
        permanent: true,
      },
      {
        source: "/shield",
        destination: "/fr/keno-link",
        permanent: true,
      },
      {
        source: "/link-checker",
        destination: "/fr/keno-link",
        permanent: true,
      },
      {
        source: "/call-guardian",
        destination: "/fr/keno-call",
        permanent: true,
      },
      {
        source: "/coach",
        destination: "/fr/ask",
        permanent: true,
      },
      {
        source: "/dashboard",
        destination: "/fr/bank",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/logos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/:path*.(svg|png|jpg|jpeg|webp|avif|ico|woff2)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
