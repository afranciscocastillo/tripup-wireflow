import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Turbopack's persistent filesystem cache has been repeatedly corrupting
    // itself in this environment ("Failed to restore task data (corrupted
    // database or bug)"), crashing the dev server on every request. Disabling
    // it trades a bit of rebuild speed for reliability.
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
