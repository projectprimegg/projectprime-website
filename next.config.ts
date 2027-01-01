import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return process.env.LEGACY_MAPS_ENABLED === "true" &&
      process.env.NEXT_PUBLIC_MAP_SERVICE_URL
      ? []
      : [
          {
            source: "/maps/:legacy((?!archive$)[^/]+)",
            destination: "/maps/archive",
            permanent: false,
          },
          {
            source: "/maps/upload/pk3",
            destination: "/maps/archive",
            permanent: false,
          },
        ];
  },
  reactStrictMode: true,
};

export default nextConfig;
