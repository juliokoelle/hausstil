import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Runs only on the user's machine; these stay server-side and unbundled.
  serverExternalPackages: ["playwright-core"],
  poweredByHeader: false,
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
