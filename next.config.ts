import type { NextConfig } from "next";

// Language routing (every route lives under app/[lang]/). These are static CDN
// rules on purpose: a proxy.ts/middleware would run (and bill) code for every
// request, including crawlers and prefetches.
//   /bn/…  → served as is (Bangla).
//   /en/…  → 308 to the unprefixed URL, except metadata images (Next builds
//            their URLs from the route, so they really live under /en/…).
//   /…     → served from /en/… (English stays at clean URLs). A visitor who
//            chose Bangla (lang=bn cookie, set by the toggle) is sent to /bn/…
//            first. Crawlers send no cookie, so every URL has one language.
const METADATA_IMAGE = "(?:.*/)?(?:opengraph-image|twitter-image|icon|apple-icon)(?:-[\\w-]+)?(?:/|$)";
// Not pages: Next internals, already-prefixed URLs, root metadata files (sitemap, robots, icons) and static files.
const NOT_A_PAGE =
  "(?:en|bn)(?:/|$)|_next/|api/|sitemap\\.xml|robots\\.txt|favicon\\.ico|icon\\.svg|apple-icon|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|txt|xml|webmanifest|js|css|map)$";

const PAGE = `/:path((?!${NOT_A_PAGE}).+)`;

// Only full page loads follow the saved language (not prefetches or RSC fetches).
const savedBangla = {
  has: [{ type: "cookie" as const, key: "lang", value: "bn" }],
  missing: [
    { type: "header" as const, key: "rsc" },
    { type: "header" as const, key: "next-router-prefetch" },
  ],
  permanent: false,
};

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image. Vercel ignores this.
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,

  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: `/en/:path((?!${METADATA_IMAGE}).+)`, destination: "/:path", permanent: true },
      { source: "/", destination: "/bn", ...savedBangla },
      { source: `/:path((?!${NOT_A_PAGE}|${METADATA_IMAGE}).+)`, destination: "/bn/:path", ...savedBangla },
    ];
  },

  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en" },
        { source: PAGE, destination: "/en/:path" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
