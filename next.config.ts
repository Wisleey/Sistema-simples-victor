import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const raiz = path.dirname(fileURLToPath(import.meta.url));

const politica =
  process.env.NODE_ENV === "production"
    ? [
        {
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data:",
            "font-src 'self'",
            "connect-src 'self'",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'",
          ].join("; "),
        },
      ]
    : [];

const nextConfig: NextConfig = {
  turbopack: { root: raiz },
  poweredByHeader: false,
  agentRules: false,
  serverExternalPackages: ["@prisma/adapter-neon", "@neondatabase/serverless"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          ...politica,
        ],
      },
    ];
  },
};

export default nextConfig;
