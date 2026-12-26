import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The pages of the site are static and are made anew after a save in the admin panel, so no cache components
  // are needed.
  poweredByHeader: false,
  // Next guesses the route of an address from those it has seen. Our addresses without a language are rewrites, so
  // after /abc or /ru it takes /work for a language, and asks for it without end.
  experimental: { optimisticRouting: false },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [96, 160, 256, 320],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Only pictures of the site and those uploaded in the admin panel
    localPatterns: ["/work/**", "/team/**", "/scene/**", "/partners/**", "/media/**"].map((pathname) => ({ pathname, search: "" })),
  },
  // Share cards are drawn from these files. A hosting service that packs each route by itself has to know that.
  outputFileTracingIncludes: { "/og/*": ["./public/work/**/*", "./src/components/brand/logo-on-dark.png"] },
  // Uzbek is the main language and has no prefix: / shows /uz. Russian is /ru, English is /en.
  async rewrites() {
    return [
      { source: "/", destination: "/uz" },
      { source: "/work", destination: "/uz/work" },
      { source: "/work/:slug", destination: "/uz/work/:slug" },
    ];
  },
  async redirects() {
    return [
      { source: "/uz", destination: "/", permanent: true },
      { source: "/uz/:path+", destination: "/:path+", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
