import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // `npm run dev` only: lets the dev server be opened from other devices on the local network
  // (e.g. a phone at http://192.168.0.x:3000). Each `*` is one part of the address.
  // No effect on production.
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
