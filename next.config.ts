import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app has no server-only features (no API routes, no server actions, every screen is a
  // client component reading from in-memory data) — a static export is the simplest, most reliable
  // way to host it on Cloudflare (or anywhere else), with no server runtime required. Doesn't affect
  // `next dev` (Ship Studio's own live preview), only `next build`.
  output: "export",
  experimental: {
    // Turbopack's persistent filesystem cache has been repeatedly corrupting
    // itself in this environment ("Failed to restore task data (corrupted
    // database or bug)"), crashing the dev server on every request. Disabling
    // it trades a bit of rebuild speed for reliability.
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
