import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Runs only on the user's machine; these stay server-side and unbundled.
  serverExternalPackages: ["playwright-core"],
  poweredByHeader: false,
  // The one-pager in public/ is the front page; the app's own start page is /start.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/index.html" }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

export default nextConfig;
