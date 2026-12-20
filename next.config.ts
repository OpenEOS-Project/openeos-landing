import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Security headers for every page. X-Frame-Options SAMEORIGIN blocks
// framing by other sites but keeps same-origin framing possible. No
// Content-Security-Policy yet (would need a Report-Only phase first).
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  /* Die Rechtstexte stehen unter ihren deutschen Adressen (/agb, /avv,
     /datenschutz, /impressum) — andere Teile von OpenEOS verlinken
     darauf. Die frueheren englischen Routen leiten dauerhaft weiter,
     auch mit Sprache (/en/terms) und Fassung (/terms/2026-11-04). */
  async redirects() {
    const moved: [string, string][] = [
      ["terms", "agb"],
      ["privacy", "datenschutz"],
      ["imprint", "impressum"],
    ];
    return moved.flatMap(([from, to]) => [
      { source: `/${from}/:path*`, destination: `/${to}/:path*`, permanent: true },
      { source: `/en/${from}/:path*`, destination: `/en/${to}/:path*`, permanent: true },
    ]);
  },

  output: "standalone",
  /* Die Rechtstexte werden zur Laufzeit gelesen (Neuerzeugung der Seiten,
     /rechtstexte/<doc>.pdf): Welche Fassung aktuell ist, haengt vom Datum
     ab. Deshalb gehoeren die Markdown-Dateien ins Standalone-Paket —
     ebenso die Ratgeber-Artikel, die die Sitemap beim Neuerzeugen liest. */
  outputFileTracingIncludes: {
    "/**": ["./content/legal/**/*", "./content/ratgeber/**/*"],
  },
  // @openeos/ui liefert das Font-Modul als TypeScript-Quelle aus; die
  // next/font/local-Aufrufe darin muessen von Next selbst kompiliert werden.
  transpilePackages: ["@openeos/ui"],
};

export default withNextIntl(nextConfig);
