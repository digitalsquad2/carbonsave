import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow other devices on the LAN (e.g. your phone) to load dev resources.
  allowedDevOrigins: ["10.110.223.2", "100.71.211.25"],
};

export default nextConfig;
