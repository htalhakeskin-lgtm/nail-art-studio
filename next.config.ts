import type { NextConfig } from "next";

/**
 * Live preview in the portfolio (talha-keskin-site → docs/onizleme-izinleri.md): public pages may
 * be framed only by the origins in PORTFOLIO_ORIGINS (space separated, plain https origins).
 * Empty or unset → 'none', exactly as before. Changing the list needs a redeploy, not a code change.
 */
const portfolioOrigins = (process.env.PORTFOLIO_ORIGINS ?? "")
  .split(/\s+/)
  .filter((origin) => /^https:\/\/[a-z0-9.-]+$/i.test(origin));
const frameAncestors = portfolioOrigins.length > 0 ? portfolioOrigins.join(" ") : "'none'";

/**
 * Security headers for every response (11-guvenlik §8). The panel and account area get a
 * stricter nonce-based CSP from src/proxy.ts, so the static CSP below skips those paths
 * (two CSP headers would be combined into the stricter intersection).
 * Add every third party you embed (analytics, maps, video, Turnstile) to the lists below
 * in the same PR, trying it first with Content-Security-Policy-Report-Only.
 */
const publicCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'", // static pages cannot carry a per-request nonce (GV-03)
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https:",
  "font-src 'self'",
  "connect-src 'self' https://tiles.openfreemap.org",
  "frame-src 'self'",
  "worker-src 'self' blob:", // MapLibre
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  `frame-ancestors ${frameAncestors}`,
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  // Keep what create-next-app generated (React Compiler, Tailwind's Turbopack loader) and add below.
  reactCompiler: true,
  // plan §10: true for public-content-heavy sites (static shell + streamed dynamic parts), false
  // when most screens are behind login. create-next-app turns it on by default.
  cacheComponents: true,
  // Off (K-42): with it on, a client navigation to a page whose cache tag was just updated got
  // the runtime prerender with its metadata holes unfilled → "Connection closed" (React #412)
  // and the global error page. Reproduced on 16.4.2 by hiding a work in the panel, then
  // following "Sonraki eser".
  partialPrefetching: false,
  typedRoutes: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // output: "standalone", // only for the Docker / VPS hosting variant (16-ortamlar-ve-yayin §6)
  // Pre-encoded WebP variants (480 / 960 / 1600) chosen by a custom loader: no runtime image
  // optimisation, so the Vercel Hobby transformation quota is never used (plan §10, U-21, K-21).
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [480, 960, 1600],
    imageSizes: [320],
  },
  // Gallery uploads (K-39): the browser shrinks photos to ≤ 2560 px JPEG before sending; Vercel
  // functions accept ~4.5 MB per request, so actions stay just under it.
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
    agentUpgrade: false, // `next dev` must not rewrite AGENTS.md; Dependabot tracks versions
  },
  poweredByHeader: false,
  headers() {
    return Promise.resolve([
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/((?!panel|hesabim|api).*)",
        headers: [{ key: "Content-Security-Policy", value: publicCsp }],
      },
    ]);
  },
};

export default nextConfig;
